package sa.yourmark.motionreel.data

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import sa.yourmark.motionreel.BuildConfig
import sa.yourmark.motionreel.data.model.ToolInfo
import sa.yourmark.motionreel.data.model.ToolRelease
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

/**
 * Keeps the editor engine in step with the web tool. Each web build publishes version.json;
 * when a newer engine is out and this app version can run it (minApp), the app downloads the
 * new index.html into private storage and the editor uses it. Projects are untouched.
 */
class ToolRepository(private val ctx: Context) {
    val bundled: ToolInfo by lazy { parse(ctx.assets.open("engine/version.json").bufferedReader().use { it.readText() }) }
    private val dir get() = File(ctx.filesDir, "engine").apply { mkdirs() }
    private val localInfo get() = File(dir, "version.json")

    /** The engine the editor runs now: a downloaded one if it is newer than the bundled one. */
    fun active(): ToolInfo {
        val f = localInfo
        if (f.exists() && File(dir, "index.html").exists()) {
            val i = runCatching { parse(f.readText()) }.getOrNull()
            if (i != null && newer(i.version, bundled.version) && i.minApp <= BuildConfig.VERSION_CODE) return i
        }
        return bundled
    }

    fun overrideIndex(): File? {
        val a = active(); return if (a.version != bundled.version) File(dir, "index.html").takeIf { it.exists() } else null
    }

    suspend fun fetchRemote(): ToolInfo? = withContext(Dispatchers.IO) {
        runCatching { parse(get(BuildConfig.WEB_TOOL_URL + "version.json?t=" + System.currentTimeMillis())) }.getOrNull()
    }

    /** Downloads and switches to the remote engine. Returns false if it is not compatible or the download fails. */
    suspend fun install(remote: ToolInfo): Boolean = withContext(Dispatchers.IO) {
        if (remote.minApp > BuildConfig.VERSION_CODE) return@withContext false
        runCatching {
            val html = get(BuildConfig.WEB_TOOL_URL + "index.html?v=" + remote.version)
            if (!html.contains("<canvas") || html.length < 100_000) error("bad engine")
            val tmp = File(dir, "index.tmp"); tmp.writeText(html); tmp.renameTo(File(dir, "index.html"))
            localInfo.writeText(toJson(remote)); true
        }.getOrDefault(false)
    }

    fun remoteAssetUrl(path: String) = BuildConfig.WEB_TOOL_URL + path

    private fun get(url: String): String {
        val c = URL(url).openConnection() as HttpURLConnection
        c.connectTimeout = 8000; c.readTimeout = 20000; c.useCaches = false
        return try { if (c.responseCode != 200) error("http ${c.responseCode}"); c.inputStream.bufferedReader().use { it.readText() } } finally { c.disconnect() }
    }

    companion object {
        fun newer(a: String, b: String): Boolean {
            val x = a.split('.').map { it.toIntOrNull() ?: 0 }; val y = b.split('.').map { it.toIntOrNull() ?: 0 }
            for (i in 0 until maxOf(x.size, y.size)) { val p = x.getOrElse(i) { 0 }; val q = y.getOrElse(i) { 0 }; if (p != q) return p > q }
            return false
        }

        fun parse(s: String): ToolInfo {
            val o = JSONObject(s); val n = o.optJSONArray("notes")
            val notes = (0 until (n?.length() ?: 0)).map { i -> val r = n!!.getJSONObject(i)
                ToolRelease(r.optString("v"), r.optString("date"), r.optString("en"), r.optString("ar"), r.optBoolean("important"), r.optBoolean("mandatory")) }
            return ToolInfo(o.optString("version"), o.optString("date"), o.optInt("minApp", 0), notes)
        }

        fun toJson(i: ToolInfo): String = JSONObject().apply {
            put("version", i.version); put("date", i.date); put("minApp", i.minApp)
            put("notes", org.json.JSONArray().apply { i.notes.forEach { r -> put(JSONObject().apply { put("v", r.version); put("date", r.date); put("en", r.en); put("ar", r.ar); put("important", r.important); put("mandatory", r.mandatory) }) } })
        }.toString()
    }
}
