package sa.yourmark.motionreel

import android.Manifest
import android.app.LocaleManager
import android.content.Intent
import android.content.pm.ActivityInfo
import android.os.Build
import android.os.Bundle
import android.os.LocaleList
import android.view.KeyEvent
import android.view.WindowManager
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.appcompat.app.AppCompatActivity
import androidx.appcompat.app.AppCompatDelegate
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.core.os.LocaleListCompat
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import sa.yourmark.motionreel.push.UpdateAlerts
import sa.yourmark.motionreel.sync.SyncWorker
import sa.yourmark.motionreel.ui.AppRoot
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.theme.MotionTheme

class MainActivity : AppCompatActivity() {
    private val st: AppState by viewModels()
    /* a version found before notifications were allowed is announced as soon as they are */
    private val notifPerm = registerForActivityResult(ActivityResultContracts.RequestPermission()) { ok ->
        if (ok) WorkManager.getInstance(this).enqueue(OneTimeWorkRequestBuilder<SyncWorker>().build())
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        /* phones stay upright: the artboard is upright too. Tablets turn freely. */
        if (resources.configuration.smallestScreenWidthDp < 600) requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
        startInArabic(3)
        if (savedInstanceState == null) fromNotification(intent)
        setContent {
            val theme by st.theme.collectAsState()
            /* new versions and, with an account, new sign-ins are announced, so ask once */
            LaunchedEffect(Unit) { if (Build.VERSION.SDK_INT >= 33 && !App.instance.prefs.askedNotifications) { App.instance.prefs.askedNotifications = true; notifPerm.launch(Manifest.permission.POST_NOTIFICATIONS) } }
            MotionTheme(theme) { AppRoot(st) }
        }
    }

    override fun onNewIntent(intent: Intent) { super.onNewIntent(intent); fromNotification(intent) }

    private fun fromNotification(i: Intent) {
        val what = i.getStringExtra(UpdateAlerts.EXTRA) ?: return
        i.removeExtra(UpdateAlerts.EXTRA)
        st.openUpdates(install = what == "install")
    }

    /** Like the tool, the app opens in Arabic the first time. The system can drop the request right after an install, so check that it held. */
    private fun startInArabic(tries: Int) {
        val prefs = App.instance.prefs
        if (prefs.languageSet || isDestroyed) return
        if (Build.VERSION.SDK_INT >= 33) {
            val lm = getSystemService(LocaleManager::class.java)
            if (!lm.applicationLocales.isEmpty) { prefs.languageSet = true; return }
            lm.applicationLocales = LocaleList.forLanguageTags("ar")
        } else {
            if (!AppCompatDelegate.getApplicationLocales().isEmpty) { prefs.languageSet = true; return }
            AppCompatDelegate.setApplicationLocales(LocaleListCompat.forLanguageTags("ar"))
        }
        if (tries > 0) window.decorView.postDelayed({ startInArabic(tries - 1) }, 1200)
    }

    /* with the app lock on, projects and the PIN pad stay out of screenshots and the recent-apps preview */
    override fun onResume() {
        super.onResume()
        App.instance.shop.check()
        App.instance.updater.resumed(); st.returned()
        if (App.instance.secure.lockEnabled) window.addFlags(WindowManager.LayoutParams.FLAG_SECURE) else window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
    }

    /** A headset or keyboard media key plays and pauses the artboard. */
    override fun onKeyDown(code: Int, event: KeyEvent?): Boolean {
        val e = App.instance.engine
        if (st.stack.last() == "editor" && e.opened.value) when (code) {
            KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE, KeyEvent.KEYCODE_HEADSETHOOK -> { e.js("NAT.play(${!e.state.value.playing})"); return true }
            KeyEvent.KEYCODE_MEDIA_PLAY -> { e.js("NAT.play(true)"); return true }
            KeyEvent.KEYCODE_MEDIA_PAUSE -> { e.js("NAT.play(false)"); return true }
        }
        return super.onKeyDown(code, event)
    }

    override fun onUserInteraction() { super.onUserInteraction(); App.instance.lock.touch() }
}
