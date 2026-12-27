package sa.yourmark.motionreel.update

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import androidx.core.content.IntentCompat
import sa.yourmark.motionreel.App
import sa.yourmark.motionreel.push.UpdateAlerts

/** Hears from Android's installer, and says so when the new version is in place. */
class InstallReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, i: Intent) {
        if (i.action == Intent.ACTION_MY_PACKAGE_REPLACED) { UpdateAlerts.installed(ctx); return }
        if (i.action != STATUS) return
        when (i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)) {
            PackageInstaller.STATUS_PENDING_USER_ACTION -> if (!App.instance.inFront) { App.instance.updater.waiting(); App.instance.updater.release.value?.let { UpdateAlerts.readyApp(ctx, it) } } else IntentCompat.getParcelableExtra(i, Intent.EXTRA_INTENT, Intent::class.java)?.let { ask -> runCatching { ctx.startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }.onFailure { App.instance.updater.failed("failed") } }
            PackageInstaller.STATUS_SUCCESS -> Unit
            PackageInstaller.STATUS_FAILURE_ABORTED -> App.instance.updater.failed("cancelled")
            PackageInstaller.STATUS_FAILURE_STORAGE -> App.instance.updater.failed("storage")
            else -> App.instance.updater.failed("failed")
        }
    }
    companion object { const val STATUS = "sa.yourmark.motionreel.INSTALL_STATUS" }
}
