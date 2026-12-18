package sa.yourmark.motionreel.sync

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import sa.yourmark.motionreel.App
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.data.ToolRepository
import sa.yourmark.motionreel.push.PushService

/** Hourly background pass: marks this device as active and announces important tool updates. */
class SyncWorker(ctx: Context, p: WorkerParameters) : CoroutineWorker(ctx, p) {
    override suspend fun doWork(): Result {
        val app = App.instance
        app.cloud.heartbeat()
        val remote = app.tool.fetchRemote() ?: return Result.success()
        val active = app.tool.active()
        if (ToolRepository.newer(remote.version, active.version) && remote.version != app.prefs.notifiedToolVersion) {
            val important = remote.notes.firstOrNull { it.version == remote.version }?.important == true
            if (important) PushService.notify(applicationContext, "update", applicationContext.getString(R.string.n_update_title),
                applicationContext.getString(R.string.n_update_body, remote.version))
            app.prefs.notifiedToolVersion = remote.version
        }
        return Result.success()
    }
}
