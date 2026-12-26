package sa.yourmark.motionreel.ui

import android.app.Activity
import android.net.Uri
import androidx.appcompat.app.AppCompatDelegate
import androidx.compose.runtime.mutableStateListOf
import androidx.core.os.LocaleListCompat
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.google.firebase.messaging.FirebaseMessaging
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await
import org.json.JSONObject
import sa.yourmark.motionreel.App
import sa.yourmark.motionreel.push.UpdateAlerts
import sa.yourmark.motionreel.core.FirebaseBoot
import sa.yourmark.motionreel.data.ToolRepository
import sa.yourmark.motionreel.data.model.CloudProject
import sa.yourmark.motionreel.data.model.ToolInfo
import sa.yourmark.motionreel.engine.Inbox
import java.util.Locale

class AppState : ViewModel() {
    private val app = App.instance
    val secure = app.secure
    val prefs = app.prefs
    val lock = app.lock
    val engine = app.engine
    val library = app.library
    val cloudReady = FirebaseBoot.ready
    val user = app.auth.user
    val sync = app.cloud.sync
    val devices = app.cloud.devices
    val activity = app.cloud.activity
    val online = app.net.online
    val shop = app.shop
    val updater = app.updater

    /** the phone's copies and the account's projects, as one list */
    val projects: StateFlow<List<CloudProject>> = combine(user, app.cloud.projects, app.local.all) { u, cloud, local ->
        val byId = LinkedHashMap<String, CloudProject>(); cloud.forEach { byId[it.id] = it }
        local.filter { it.owner.isEmpty() || it.owner == u?.uid }.forEach { l -> val c = byId[l.p.id]
            if (c == null) byId[l.p.id] = l.p else if (l.p.updated > c.updated) byId[l.p.id] = l.p.copy(rev = c.rev, files = c.files, pending = c.pending) }
        byId.values.sortedByDescending { it.updated }
    }.stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    /** screens, last one on top */
    /** the format to go on saving after a visit to the sign-in screen */
    var resume: String? = null
    val stack = mutableStateListOf("library")
    fun go(r: String) { if (r in TABS) { stack.clear(); stack.add(r) } else if (stack.last() != r) stack.add(r) }
    fun back() { if (stack.size > 1) stack.removeAt(stack.lastIndex) }

    private val _theme = MutableStateFlow(prefs.theme); val theme: StateFlow<String> = _theme
    private val _toolActive = MutableStateFlow(app.tool.active()); val toolActive: StateFlow<ToolInfo> = _toolActive
    private val _toolRemote = MutableStateFlow<ToolInfo?>(null); val toolRemote: StateFlow<ToolInfo?> = _toolRemote
    private val _toast = MutableStateFlow<String?>(null); val toast: StateFlow<String?> = _toast
    private val _endedRemotely = MutableStateFlow(false); val endedRemotely: StateFlow<Boolean> = _endedRemotely
    /** the template whose poster stands in while the engine opens the project */
    private val _opening = MutableStateFlow(""); val opening: StateFlow<String> = _opening

    init {
        engine.onSave = { saveFromEditor(it) }
        viewModelScope.launch {
            user.map { it?.uid }.distinctUntilChanged().collect { uid ->
                shop.account(uid)
                if (uid == null) { app.cloud.stop(); return@collect }
                if (secure.signedInAt == 0L) secure.signedInAt = System.currentTimeMillis()
                app.cloud.start(uid, secure.signedInAt, online.value)
                adopt(uid)
                val token = runCatching { FirebaseMessaging.getInstance().token.await() }.getOrNull()
                app.cloud.registerDevice(token)
                if (secure.pendingFailedSignIns > 0) { app.cloud.log("signin_failed", secure.pendingFailedSignIns.toString()); secure.pendingFailedSignIns = 0 }
                app.cloud.log("signin", "android")
            }
        }
        viewModelScope.launch { app.cloud.gone.collect { g -> val here = app.local.all.value.map { it.p.id }.filter { it in g }; if (here.isNotEmpty()) app.local.remove(here) } }
        viewModelScope.launch { online.collect { app.cloud.setOnline(it) } }
        viewModelScope.launch {
            app.cloud.revoked.collect { if (it && user.value != null) { app.auth.signOut(); secure.signedInAt = 0; _endedRemotely.value = true } }
        }
        viewModelScope.launch { while (true) { lock.checkIdle(); delay(10_000) } }
        viewModelScope.launch { checkTool(); bringNew() }
    }

    /** Projects made before signing in move into the account. */
    private fun adopt(uid: String) { app.local.all.value.filter { it.owner.isEmpty() }.forEach { app.cloud.put(it.p); app.local.put(it.p, uid) } }

    /* ---------- look and language ---------- */
    val language: String get() = AppCompatDelegate.getApplicationLocales().toLanguageTags().ifBlank { Locale.getDefault().language }.let { if (it.startsWith("ar")) "ar" else "en" }
    fun setLanguage(l: String) { prefs.languageSet = true; engine.setLang(l); AppCompatDelegate.setApplicationLocales(LocaleListCompat.forLanguageTags(l)) }
    fun setTheme(m: String) { prefs.theme = m; _theme.value = m }
    fun toast(s: String?) { _toast.value = s }
    fun clearEnded() { _endedRemotely.value = false }

    /* ---------- account ---------- */
    suspend fun signIn(email: String, pass: String): String? = app.auth.signIn(email, pass).also { onAuthResult(it) }
    suspend fun signUp(name: String, email: String, pass: String): String? = app.auth.signUp(name, email, pass).also { onAuthResult(it) }
    suspend fun google(a: Activity): String? = app.auth.google(a).also { if (it != "cancelled") onAuthResult(it) }
    suspend fun reset(email: String): String? = app.auth.reset(email)
    private fun onAuthResult(err: String?) {
        if (err == null) secure.signedInAt = System.currentTimeMillis()
        else if (err != "network" && err != "not-configured") secure.pendingFailedSignIns = secure.pendingFailedSignIns + 1
    }
    fun signOut() { app.cloud.log("signout", "android"); app.auth.signOut(); secure.signedInAt = 0 }
    fun signOutEverywhere() { app.cloud.signOutEverywhere() }
    fun revoke(id: String) = app.cloud.revokeDevice(id)
    fun log(type: String, detail: String) = app.cloud.log(type, detail)

    /* ---------- projects ---------- */
    fun openTemplate(id: String, photos: List<Uri> = emptyList()) = launchEditor(id) {
        JSONObject().put("tpl", id).apply { if (photos.isNotEmpty()) put("media", Inbox.take(app, photos)) }
    }
    fun openProject(p: CloudProject) = launchEditor(p.tpl) { JSONObject().put("id", p.id).put("name", p.name).put("state", p.state).put("rev", p.rev).put("tpl", p.tpl).put("files", p.files) }
    fun newTemplate(name: String, size: String, slides: Int, style: String) {
        viewModelScope.launch { _opening.value = ""; go("editor"); engine.open(JSONObject().put("name", name)); awaitOpen(); engine.js("NAT.newTpl(${engine.q(name)},${engine.q(size)},$slides,${engine.q(style)});NAT.tool('scene')") }
    }
    fun importProject(file: Uri) {
        viewModelScope.launch { val l = Inbox.take(app, listOf(file)); _opening.value = ""; go("editor"); engine.open(JSONObject()); awaitOpen(); engine.js("NAT.projImport($l)") }
    }
    private suspend fun awaitOpen() { while (!engine.opened.value) delay(60) }
    private fun launchEditor(poster: String, request: suspend () -> JSONObject) { viewModelScope.launch { _opening.value = poster; engine.warm(language); go("editor"); engine.open(request()) } }

    private fun saveFromEditor(json: String) {
        val o = runCatching { JSONObject(json) }.getOrNull() ?: return
        val id = o.optString("id").ifBlank { return }; val old = app.local.get(id) ?: projects.value.firstOrNull { it.id == id }
        app.local.put(CloudProject(id = id, name = o.optString("name"), tpl = o.optString("tpl"), tplName = o.optString("tplName"), updated = System.currentTimeMillis(), created = old?.created ?: o.optLong("created", System.currentTimeMillis()),
            thumb = o.optString("thumb"), state = o.optString("state"), bytes = o.optLong("bytes"), rev = (old?.rev ?: 0) + 1, files = old?.files ?: ""), user.value?.uid ?: "")
        app.cloud.saveFromEditor(json)
    }
    fun rename(p: CloudProject, n: String) { app.cloud.rename(p.id, n); app.local.put(p.copy(name = n, updated = System.currentTimeMillis()), user.value?.uid ?: "") }
    fun delete(p: CloudProject) { app.cloud.delete(p.id); app.local.remove(listOf(p.id)); engine.js("NAT.projDel(${engine.q(p.id)})") }
    fun duplicate(p: CloudProject, suffix: String) {
        val now = System.currentTimeMillis(); val c = p.copy(id = "p" + now.toString(36) + (100..999).random(), name = p.name + " " + suffix, updated = now, created = now, rev = 1, pending = false)
        app.cloud.put(c); app.local.put(c, user.value?.uid ?: ""); engine.js("NAT.projDup(${engine.q(p.id)},${engine.q(c.id)},${engine.q(c.name)})")
    }

    /* ---------- the engine's own updates ---------- */
    /** With automatic updates on, what is new arrives by itself: the app in the background, templates while no project is open. */
    private suspend fun bringNew() {
        if (!prefs.autoUpdate) return
        if (updater.release.value != null) { updater.fetchQuietly(); return }
        if (toolUpdate && "editor" !in stack && !engine.opened.value && (_toolRemote.value?.minApp ?: 0) <= sa.yourmark.motionreel.BuildConfig.VERSION_CODE) installTool()
    }
    /** back in the app, perhaps from granting the permission */
    fun returned() { if (updater.release.value != null) viewModelScope.launch { bringNew() } }
    fun setAutoUpdate(on: Boolean) { prefs.autoUpdate = on; if (on) viewModelScope.launch { bringNew() } }

    suspend fun checkTool() { updater.check(); _toolRemote.value = app.tool.fetchRemote(); _toolActive.value = app.tool.active() }
    val toolUpdate: Boolean get() = _toolRemote.value?.let { ToolRepository.newer(it.version, _toolActive.value.version) } == true
    suspend fun installTool(): Boolean {
        val r = _toolRemote.value ?: return false
        val ok = app.tool.install(r)
        if (ok) { UpdateAlerts.dismiss(app); _toolActive.value = app.tool.active(); app.cloud.log("tool_updated", r.version); engine.restart() }
        return ok
    }

    fun setUpdateAlerts(on: Boolean) { prefs.updateAlerts = on; UpdateAlerts.subscribe(on) }

    /** Opened from an update notification. An open project is closed (and saved) first, and then
     *  the person starts the update, so that nothing is lost by restarting the engine under it. */
    fun openUpdates(install: Boolean) {
        val editing = "editor" in stack
        if (editing) { engine.close(); stack.remove("editor") }
        go("updates")
        viewModelScope.launch { checkTool(); if (install && updater.release.value != null) { if (editing) delay(1500); updater.start() } else if (install && !editing && toolUpdate) installTool() }
    }

    companion object { val TABS = listOf("library", "store", "projects", "account") }
}
