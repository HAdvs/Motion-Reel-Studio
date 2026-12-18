package sa.yourmark.motionreel.core

import android.os.SystemClock
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.ProcessLifecycleOwner
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

/**
 * Locks the app on cold start, after a set time in the background, and after a set idle time
 * in the foreground. Unlocking takes the device biometric (fingerprint or face) or the app PIN.
 */
class AppLock(private val store: SecureStore) : DefaultLifecycleObserver {
    private val _locked = MutableStateFlow(store.lockEnabled)
    val locked: StateFlow<Boolean> = _locked
    private var backgroundAt = 0L
    @Volatile private var lastTouch = SystemClock.elapsedRealtime()

    fun attach() = ProcessLifecycleOwner.get().lifecycle.addObserver(this)

    override fun onStop(owner: LifecycleOwner) { backgroundAt = SystemClock.elapsedRealtime() }

    override fun onStart(owner: LifecycleOwner) {
        if (!store.lockEnabled || backgroundAt == 0L) return
        if (SystemClock.elapsedRealtime() - backgroundAt >= store.lockAfterSec * 1000L) _locked.value = true
        touch()
    }

    fun touch() { lastTouch = SystemClock.elapsedRealtime() }

    /** Called every few seconds while the app is open. */
    fun checkIdle() {
        val m = store.idleLockMin
        if (store.lockEnabled && m > 0 && !_locked.value && SystemClock.elapsedRealtime() - lastTouch >= m * 60_000L) _locked.value = true
    }

    fun lockNow() { if (store.lockEnabled) _locked.value = true }
    fun unlocked() { _locked.value = false; store.failedUnlocks = 0; touch() }
    fun disable() { store.lockEnabled = false; _locked.value = false }
}
