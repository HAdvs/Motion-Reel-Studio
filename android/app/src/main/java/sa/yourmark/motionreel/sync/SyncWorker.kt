package sa.yourmark.motionreel.sync

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import sa.yourmark.motionreel.App
import sa.yourmark.motionreel.BuildConfig
import sa.yourmark.motionreel.data.ToolRepository
import sa.yourmark.motionreel.push.UpdateAlerts

/**
 * Hourly, and some minutes after the app was left: marks this device as active and brings in what is new.
 * With automatic updates on nothing needs a press; otherwise a notification says there is something new.
 */
class SyncWorker(ctx: Context, p: WorkerParameters) : CoroutineWorker(ctx, p) {
    override suspend fun doWork(): Result {
        val app = App.instance; val up = app.updater
        app.cloud.heartbeat()
        val answered = up.check(); val fresh = up.release.value
        if (fresh != null) {
            /* a new app brings the newest templates with it */
            if (up.fetchQuietly()) { when { app.inFront || app.engine.busy -> Unit; up.silent -> up.installQuietly(); else -> UpdateAlerts.readyApp(applicationContext, fresh) } }
            else if (!app.prefs.autoUpdate || !up.allowed || !app.inFront) UpdateAlerts.announceApp(applicationContext, fresh)
            return Result.success()
        }
        /* no answer: try again soon, with growing pauses, then leave it to the next hour */
        val remote = app.tool.fetchRemote().takeIf { answered || it != null } ?: return if (runAttemptCount < 5) Result.retry() else Result.success()
        if (!ToolRepository.newer(remote.version, app.tool.active().version) || remote.minApp > BuildConfig.VERSION_CODE) return Result.success()
        if (!app.prefs.autoUpdate) UpdateAlerts.announce(applicationContext, remote)
        else if (!app.inFront && !app.engine.opened.value && !app.engine.busy && app.tool.install(remote)) {
            withContext(Dispatchers.Main) { if (!app.engine.opened.value) app.engine.refresh() }
            UpdateAlerts.templates(applicationContext, remote.version)
        }
        return Result.success()
    }
}
