package sa.yourmark.motionreel.update

import android.app.Activity
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.net.Uri
import android.os.Build
import android.provider.Settings
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import sa.yourmark.motionreel.BuildConfig
import java.io.File
import java.io.FileInputStream
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import kotlin.coroutines.coroutineContext

/** A published build of the app, as described by app.json next to it. */
data class AppRelease(val code: Int, val name: String, val url: String, val sha256: String, val size: Long, val minSdk: Int) {
    val isNew get() = code > BuildConfig.VERSION_CODE && Build.VERSION.SDK_INT >= minSdk
}

sealed interface UpdateStep {
    data object Idle : UpdateStep
    data class Downloading(val percent: Int) : UpdateStep
    data object NeedsPermission : UpdateStep
    data object Installing : UpdateStep
    /** "network", "damaged", "storage", "cancelled" or "failed" */
    data class Failed(val why: String) : UpdateStep
}

/**
 * Updates the app from inside the app: finds the newest build, downloads it, checks it, and hands it to
 * Android's installer. The file must match the published SHA-256, and Android itself refuses anything not
 * signed with the key of the installed app. Projects and settings stay, because it installs over the app.
 */
class Updater(private val ctx: Context, private val scope: CoroutineScope) {
    private val _release = MutableStateFlow<AppRelease?>(null)
    /** the newest build, only when it is newer than this one */
    val release: StateFlow<AppRelease?> = _release
    private val _step = MutableStateFlow<UpdateStep>(UpdateStep.Idle); val step: StateFlow<UpdateStep> = _step
    private val dir get() = File(ctx.filesDir, "updates").apply { mkdirs() }
    private var job: Job? = null

    /** Asks for the newest build. False means there was no answer. */
    suspend fun check(): Boolean {
        if (!BuildConfig.SELF_UPDATE) return true
        val r = withContext(Dispatchers.IO) { runCatching { parse(text(BuildConfig.UPDATE_URL + "?t=" + System.currentTimeMillis())) }.getOrNull() } ?: return false
        _release.value = r.takeIf { it.isNew }
        /* files of versions already installed, or replaced by a newer one */
        withContext(Dispatchers.IO) { dir.listFiles()?.filter { !r.isNew || !it.name.startsWith("${r.code}.") }?.forEach { it.delete() } }
        return true
    }

    /** Downloads and installs. Pressing again after a failure carries on where the download stopped. */
    fun start() {
        val r = _release.value ?: return
        if (job?.isActive == true || _step.value == UpdateStep.Installing) return
        job = scope.launch {
            _step.value = UpdateStep.Downloading(0)
            val apk = try { download(r) } catch (e: Refused) { _step.value = UpdateStep.Failed(e.why); return@launch } catch (e: java.io.IOException) { _step.value = UpdateStep.Failed(if (dir.usableSpace < r.size + (20L shl 20)) "storage" else "network"); return@launch }
            if (!ctx.packageManager.canRequestPackageInstalls()) { _step.value = UpdateStep.NeedsPermission; return@launch }
            install(apk)
        }
    }

    /** Android asks once whether this app may install updates. */
    fun askPermission(a: Activity) { runCatching { a.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + ctx.packageName))) } }
    /** Back from that question, or from Android's own install window. */
    fun resumed() { if (_step.value == UpdateStep.NeedsPermission && ctx.packageManager.canRequestPackageInstalls()) start() }
    internal fun failed(why: String) { _step.value = UpdateStep.Failed(why) }

    private class Refused(val why: String) : Exception()

    private suspend fun download(r: AppRelease): File = withContext(Dispatchers.IO) {
        val done = File(dir, "${r.code}.apk"); if (done.exists() && sha(done) == r.sha256) return@withContext done
        val part = File(dir, "${r.code}.part"); if (part.length() > r.size) part.delete()
        if (dir.usableSpace < r.size - part.length() + (20L shl 20)) throw Refused("storage")
        if (part.length() < r.size) {
            val c = URL(r.url).openConnection() as HttpURLConnection; c.connectTimeout = 15000; c.readTimeout = 30000
            if (part.length() > 0) c.setRequestProperty("Range", "bytes=${part.length()}-")
            try {
                val more = when (c.responseCode) { 206 -> true; 200 -> false; else -> throw java.io.IOException("http ${c.responseCode}") }
                var got = if (more) part.length() else 0L
                c.inputStream.use { i -> java.io.FileOutputStream(part, more).use { o -> val b = ByteArray(1 shl 16)
                    while (true) { coroutineContext.ensureActive(); val n = i.read(b); if (n < 0) break; got += n; if (got > r.size) { part.delete(); throw Refused("damaged") }; o.write(b, 0, n); _step.value = UpdateStep.Downloading((got * 100 / r.size).toInt()) } } }
            } finally { c.disconnect() }
        }
        if (part.length() < r.size) throw java.io.IOException("cut off")
        if (sha(part) != r.sha256) { part.delete(); throw Refused("damaged") }
        val i = ctx.packageManager.getPackageArchiveInfo(part.path, 0)
        if (i == null || i.packageName != ctx.packageName || i.longVersionCode <= BuildConfig.VERSION_CODE) { part.delete(); throw Refused("damaged") }
        part.renameTo(done); done
    }

    private suspend fun install(apk: File) {
        _step.value = UpdateStep.Installing
        withContext(Dispatchers.IO) { runCatching {
            val pi = ctx.packageManager.packageInstaller; pi.mySessions.forEach { runCatching { pi.abandonSession(it.sessionId) } }
            val p = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL).apply {
                setAppPackageName(ctx.packageName); setSize(apk.length())
                /* after the first update made this way, newer Androids need no further question */
                if (Build.VERSION.SDK_INT >= 31) setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED)
            }
            val id = pi.createSession(p)
            pi.openSession(id).use { s ->
                s.openWrite("app", 0, apk.length()).use { o -> FileInputStream(apk).use { it.copyTo(o, 1 shl 16) }; s.fsync(o) }
                val back = PendingIntent.getBroadcast(ctx, id, Intent(ctx, InstallReceiver::class.java).setAction(InstallReceiver.STATUS), PendingIntent.FLAG_UPDATE_CURRENT or if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0)
                s.commit(back.intentSender)
            }
        } }.onFailure { _step.value = UpdateStep.Failed("failed") }
    }

    private fun sha(f: File): String { val d = MessageDigest.getInstance("SHA-256"); FileInputStream(f).use { i -> val b = ByteArray(1 shl 16); while (true) { val n = i.read(b); if (n < 0) break; d.update(b, 0, n) } }; return d.digest().joinToString("") { "%02x".format(it) } }

    private fun text(url: String): String {
        val c = URL(url).openConnection() as HttpURLConnection; c.connectTimeout = 8000; c.readTimeout = 15000; c.useCaches = false
        return try { if (c.responseCode != 200) throw java.io.IOException("http ${c.responseCode}"); c.inputStream.bufferedReader().use { it.readText() } } finally { c.disconnect() }
    }

    companion object {
        fun parse(s: String): AppRelease { val o = JSONObject(s); val r = AppRelease(o.getInt("code"), o.getString("name"), o.getString("url"), o.getString("sha256").lowercase(), o.getLong("size"), o.optInt("minSdk", 26))
            require(r.sha256.length == 64 && r.size > 0); return r }
    }
}
