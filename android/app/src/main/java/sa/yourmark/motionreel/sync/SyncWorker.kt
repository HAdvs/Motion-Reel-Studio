package sa.yourmark.motionreel.sync

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import sa.yourmark.motionreel.App
import sa.yourmark.motionreel.push.UpdateAlerts

/** Hourly background pass: marks this device as active and announces a new version once. */
class SyncWorker(ctx: Context, p: WorkerParameters) : CoroutineWorker(ctx, p) {
    override suspend fun doWork(): Result {
        val app = App.instance
        app.cloud.heartbeat()
        /* a new app brings the newest editor with it, so it is announced alone */
        app.updater.check()
        app.updater.release.value?.let { UpdateAlerts.announceApp(applicationContext, it); return Result.success() }
        /* no answer: try again soon, with growing pauses, then leave it to the next hour */
        val remote = app.tool.fetchRemote() ?: return if (runAttemptCount < 5) Result.retry() else Result.success()
        UpdateAlerts.announce(applicationContext, remote)
        return Result.success()
    }
}
