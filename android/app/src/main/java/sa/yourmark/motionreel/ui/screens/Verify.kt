package sa.yourmark.motionreel.ui.screens

import android.app.KeyguardManager
import androidx.fragment.app.FragmentActivity
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.core.Biometric

/** Asks for the phone's biometric or screen lock before a sensitive action, when the phone has one. */
fun verifyThen(act: FragmentActivity, onOk: () -> Unit) {
    val km = act.getSystemService(KeyguardManager::class.java)
    if (km?.isDeviceSecure != true) { onOk(); return }
    Biometric.prompt(act, act.getString(R.string.verify_title), act.getString(R.string.verify_sub)) { ok, _ -> if (ok) onOk() }
}
