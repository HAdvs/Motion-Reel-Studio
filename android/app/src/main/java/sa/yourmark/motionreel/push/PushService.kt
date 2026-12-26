package sa.yourmark.motionreel.push

import android.app.PendingIntent
import android.content.Intent
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import sa.yourmark.motionreel.sync.SyncWorker
import sa.yourmark.motionreel.App
import sa.yourmark.motionreel.MainActivity
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.data.model.ToolInfo
import sa.yourmark.motionreel.data.model.ToolRelease

/** Push from the server: new-device sign-ins, sync notices and tool updates. */
class PushService : FirebaseMessagingService() {
    override fun onNewToken(token: String) { App.instance.cloud.updateToken(token) }

    override fun onMessageReceived(msg: RemoteMessage) {
        val kind = msg.data["kind"] ?: "sync"
        /* the push only says "look": what is new, and where, comes from the release itself */
        if (kind == "app") { WorkManager.getInstance(this).enqueue(OneTimeWorkRequestBuilder<SyncWorker>().build()); return }
        if (kind == "update") { announceUpdate(msg.data); return }
        val title = msg.notification?.title ?: msg.data["title"] ?: getString(R.string.app_name)
        val body = msg.notification?.body ?: msg.data["body"] ?: return
        notify(this, kind, title, body)
    }

    private fun announceUpdate(d: Map<String, String>) {
        val version = d["version"] ?: return
        val date = d["date"].orEmpty()
        UpdateAlerts.announce(this, ToolInfo(version, date, d["minApp"]?.toIntOrNull() ?: 1,
            listOf(ToolRelease(version, date, d["en"].orEmpty(), d["ar"].orEmpty(), d["important"] == "true", d["mandatory"] == "true"))))
    }

    companion object {
        fun notify(svc: android.content.Context, kind: String, title: String, body: String) {
            val ch = when (kind) { "security" -> App.CH_SECURITY; else -> App.CH_SYNC }
            val pi = PendingIntent.getActivity(svc, kind.hashCode(), Intent(svc, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
                PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
            val n = NotificationCompat.Builder(svc, ch).setSmallIcon(R.drawable.ic_mark_mono).setContentTitle(title).setContentText(body)
                .setStyle(NotificationCompat.BigTextStyle().bigText(body)).setAutoCancel(true).setContentIntent(pi)
                .setPriority(if (kind == "security") NotificationCompat.PRIORITY_HIGH else NotificationCompat.PRIORITY_DEFAULT).build()
            runCatching { NotificationManagerCompat.from(svc).notify(System.currentTimeMillis().toInt(), n) }
        }
    }
}
