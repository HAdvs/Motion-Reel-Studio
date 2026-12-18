package sa.yourmark.motionreel.ui

import android.app.Activity
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.google.firebase.messaging.FirebaseMessaging
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await
import sa.yourmark.motionreel.App
import sa.yourmark.motionreel.core.FirebaseBoot
import sa.yourmark.motionreel.data.ToolRepository
import sa.yourmark.motionreel.data.model.CloudProject
import sa.yourmark.motionreel.data.model.ToolInfo

class AppState : ViewModel() {
    private val app = App.instance
    val secure = app.secure
    val prefs = app.prefs
    val lock = app.lock
    val cloudReady = FirebaseBoot.ready
    val user = app.auth.user
    val projects = app.cloud.projects
    val sync = app.cloud.sync
    val devices = app.cloud.devices
    val activity = app.cloud.activity
    val online = app.net.online
    val deviceId = secure.installId

    private val _theme = MutableStateFlow(prefs.theme); val theme: StateFlow<String> = _theme
    private val _toolActive = MutableStateFlow(app.tool.active()); val toolActive: StateFlow<ToolInfo> = _toolActive
    private val _toolRemote = MutableStateFlow<ToolInfo?>(null); val toolRemote: StateFlow<ToolInfo?> = _toolRemote
    private val _toast = MutableStateFlow<String?>(null); val toast: StateFlow<String?> = _toast
    private val _endedRemotely = MutableStateFlow(false); val endedRemotely: StateFlow<Boolean> = _endedRemotely

    /** the project the editor should open next ("" = new) */
    var openJson: String = ""

    init {
        viewModelScope.launch {
            user.map { it?.uid }.distinctUntilChanged().collect { uid ->
                if (uid == null) { app.cloud.stop(); return@collect }
                if (secure.signedInAt == 0L) secure.signedInAt = System.currentTimeMillis()
                app.cloud.start(uid, secure.signedInAt, online.value)
                val token = runCatching { FirebaseMessaging.getInstance().token.await() }.getOrNull()
                app.cloud.registerDevice(token)
                if (secure.pendingFailedSignIns > 0) { app.cloud.log("signin_failed", secure.pendingFailedSignIns.toString()); secure.pendingFailedSignIns = 0 }
                app.cloud.log("signin", "android")
            }
        }
        viewModelScope.launch { online.collect { app.cloud.setOnline(it) } }
        viewModelScope.launch {
            app.cloud.revoked.collect { if (it && user.value != null) { app.auth.signOut(); secure.signedInAt = 0; _endedRemotely.value = true } }
        }
        viewModelScope.launch { while (true) { lock.checkIdle(); delay(10_000) } }
        viewModelScope.launch { checkTool() }
    }

    fun setTheme(m: String) { prefs.theme = m; _theme.value = m }
    fun toast(s: String?) { _toast.value = s }
    fun clearEnded() { _endedRemotely.value = false }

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
    fun rename(p: CloudProject, n: String) = app.cloud.rename(p.id, n)
    fun delete(p: CloudProject) = app.cloud.delete(p.id)
    fun duplicate(p: CloudProject) = app.cloud.duplicate(p)
    fun saveFromEditor(json: String) = app.cloud.saveFromEditor(json)
    fun log(type: String, detail: String) = app.cloud.log(type, detail)

    suspend fun checkTool() {
        _toolRemote.value = app.tool.fetchRemote()
        _toolActive.value = app.tool.active()
    }

    val toolUpdate: Boolean get() = _toolRemote.value?.let { ToolRepository.newer(it.version, _toolActive.value.version) } == true

    suspend fun installTool(): Boolean {
        val r = _toolRemote.value ?: return false
        val ok = app.tool.install(r)
        if (ok) { _toolActive.value = app.tool.active(); app.cloud.log("tool_updated", r.version) }
        return ok
    }

    val storageBytes = projects.map { l -> l.sumOf { it.bytes } }
    val cloudSaved = combine(projects, sync) { l, _ -> l.count { !it.pending } }
}
