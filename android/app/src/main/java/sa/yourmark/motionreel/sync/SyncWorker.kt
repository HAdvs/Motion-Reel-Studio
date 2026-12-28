package sa.yourmark.motionreel.sync

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import sa.yourmark.motionreel.App
import sa.yourmark.motionreel.push.UpdateAlerts

/**
 * Hourly, and some minutes after the app was left: marks this device as active and looks for a new version.
 * With automatic updates on it goes in without a press; otherwise a notification says it is out.
 */
class SyncWorker(ctx: Context, p: WorkerParameters) : CoroutineWorker(ctx, p) {
    override suspend fun doWork(): Result {
        val app = App.instance; val up = app.updater
        app.cloud.heartbeat()
        /* no answer: try again soon, with growing pauses, then leave it to the next hour */
        if (!up.check()) return if (runAttemptCount < 5) Result.retry() else Result.success()
        val fresh = up.release.value ?: return Result.success()
        if (up.needsYou) UpdateAlerts.available(applicationContext, fresh)
        else if (up.fetchQuietly() && !app.inFront && !app.engine.busy) { if (up.silent) up.installQuietly() else UpdateAlerts.ready(applicationContext, fresh) }
        return Result.success()
    }
}
