package sa.yourmark.motionreel.push

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.google.firebase.messaging.FirebaseMessaging
import sa.yourmark.motionreel.App
import sa.yourmark.motionreel.BuildConfig
import sa.yourmark.motionreel.MainActivity
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.core.FirebaseBoot
import sa.yourmark.motionreel.update.AppRelease

/**
 * The notifications of the one update there is: "a new version is out" when it needs a press, or
 * "updated" when it went in by itself. Once per version, and each replaces the one before.
 */
object UpdateAlerts {
    const val TOPIC = "updates"
    const val EXTRA = "update"
    private const val ID = 7001

    /** Joins or leaves the server's update channel. Firebase keeps retrying until it gets through. */
    fun subscribe(on: Boolean) {
        if (!FirebaseBoot.ready) return
        runCatching { FirebaseMessaging.getInstance().run { if (on) subscribeToTopic(TOPIC) else unsubscribeFromTopic(TOPIC) } }
    }

    private fun screen(ctx: Context, what: String?, code: Int): PendingIntent = PendingIntent.getActivity(ctx, code,
        Intent(ctx, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP).apply { if (what != null) putExtra(EXTRA, what) }, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    private fun note(ctx: Context, title: String, body: String) = NotificationCompat.Builder(ctx, App.CH_UPDATES).setSmallIcon(R.drawable.ic_mark_mono).setContentTitle(title).setContentText(body)
        .setAutoCancel(true).setPriority(NotificationCompat.PRIORITY_DEFAULT)

    /** A new build of the app itself. "Update now" downloads and installs it. */
    @Synchronized
    fun available(ctx: Context, r: AppRelease) {
        val prefs = App.instance.prefs; val m = NotificationManagerCompat.from(ctx)
        if (!prefs.updateAlerts || r.code <= prefs.notifiedApp || !m.areNotificationsEnabled()) return
        val n = note(ctx, ctx.getString(R.string.n_app_title, r.name), ctx.getString(R.string.n_app_body)).setContentIntent(screen(ctx, "open", 4)).addAction(0, ctx.getString(R.string.n_update_now), screen(ctx, "install", 5)).build()
        if (runCatching { m.notify(ID, n) }.isSuccess) prefs.notifiedApp = r.code
    }

    /** Already downloaded, but this Android wants a yes: one press installs it. */
    @Synchronized
    fun ready(ctx: Context, r: AppRelease) {
        val prefs = App.instance.prefs; val m = NotificationManagerCompat.from(ctx); if (r.code <= prefs.notifiedApp || !m.areNotificationsEnabled()) return
        val n = note(ctx, ctx.getString(R.string.n_app_ready, r.name), ctx.getString(R.string.n_app_ready_b)).setContentIntent(screen(ctx, "install", 5)).build()
        if (runCatching { m.notify(ID, n) }.isSuccess) prefs.notifiedApp = r.code
    }

    /** Android closes the app to replace it; this is the way back in. */
    fun installed(ctx: Context) {
        val m = NotificationManagerCompat.from(ctx); if (!m.areNotificationsEnabled()) return
        runCatching { m.notify(ID, note(ctx, ctx.getString(R.string.n_app_done, BuildConfig.VERSION_NAME), ctx.getString(R.string.n_app_open)).setContentIntent(screen(ctx, null, 6)).build()) }
    }

    fun dismiss(ctx: Context) = NotificationManagerCompat.from(ctx).cancel(ID)
}
