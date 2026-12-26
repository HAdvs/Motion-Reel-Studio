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
import sa.yourmark.motionreel.data.ToolRepository
import sa.yourmark.motionreel.data.model.ToolInfo
import sa.yourmark.motionreel.update.AppRelease
import java.util.Locale

/**
 * One notification per new version, whichever path found it first: the server's push or the
 * background check.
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

    @Synchronized
    fun announce(ctx: Context, info: ToolInfo) {
        val app = App.instance
        if (!app.prefs.updateAlerts || !ToolRepository.newer(info.version, app.tool.active().version)) return
        val told = app.prefs.notifiedToolVersion
        if (told.isNotEmpty() && !ToolRepository.newer(info.version, told)) return
        val manager = NotificationManagerCompat.from(ctx)
        /* not allowed yet: leave the version unmarked, so it is announced once it is */
        if (!manager.areNotificationsEnabled()) return

        val note = info.notes.firstOrNull { it.version == info.version }
        val arabic = (ctx.resources.configuration.locales[0] ?: Locale.getDefault()).language == "ar"
        val summary = note?.let { if (arabic) it.ar.ifBlank { it.en } else it.en.ifBlank { it.ar } }.orEmpty()
        val kind = ctx.getString(if (note?.mandatory == true) R.string.n_update_mandatory else R.string.n_update_optional)
        val body = listOf((note?.date ?: info.date), summary).filter { it.isNotBlank() }.joinToString("\n")

        fun open(what: String, code: Int): PendingIntent = PendingIntent.getActivity(ctx, code,
            Intent(ctx, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP).putExtra(EXTRA, what),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val action = open("install", 3)

        val n = NotificationCompat.Builder(ctx, App.CH_UPDATES).setSmallIcon(R.drawable.ic_mark_mono)
            .setContentTitle(ctx.getString(R.string.n_update_title, info.version, kind)).setContentText(summary.ifBlank { kind })
            .setStyle(NotificationCompat.BigTextStyle().bigText(body)).setAutoCancel(true).setContentIntent(open("open", 1))
            .addAction(0, ctx.getString(R.string.n_update_now), action)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT).build()
        if (runCatching { manager.notify(ID, n) }.isSuccess) app.prefs.notifiedToolVersion = info.version
    }

    private fun screen(ctx: Context, what: String?, code: Int): PendingIntent = PendingIntent.getActivity(ctx, code,
        Intent(ctx, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP).apply { if (what != null) putExtra(EXTRA, what) }, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    private fun note(ctx: Context, title: String, body: String) = NotificationCompat.Builder(ctx, App.CH_UPDATES).setSmallIcon(R.drawable.ic_mark_mono).setContentTitle(title).setContentText(body)
        .setAutoCancel(true).setPriority(NotificationCompat.PRIORITY_DEFAULT)

    /** A new build of the app itself. "Update now" downloads and installs it. */
    @Synchronized
    fun announceApp(ctx: Context, r: AppRelease) {
        val prefs = App.instance.prefs; val m = NotificationManagerCompat.from(ctx)
        if (!prefs.updateAlerts || r.code <= prefs.notifiedApp || !m.areNotificationsEnabled()) return
        val n = note(ctx, ctx.getString(R.string.n_app_title, r.name), ctx.getString(R.string.n_app_body)).setContentIntent(screen(ctx, "open", 4)).addAction(0, ctx.getString(R.string.n_update_now), screen(ctx, "install", 5)).build()
        if (runCatching { m.notify(ID, n) }.isSuccess) prefs.notifiedApp = r.code
    }

    /** Already downloaded, but this Android wants a yes: one press installs it. */
    @Synchronized
    fun readyApp(ctx: Context, r: AppRelease) {
        val prefs = App.instance.prefs; val m = NotificationManagerCompat.from(ctx); if (r.code <= prefs.notifiedApp || !m.areNotificationsEnabled()) return
        val n = note(ctx, ctx.getString(R.string.n_app_ready, r.name), ctx.getString(R.string.n_app_ready_b)).setContentIntent(screen(ctx, "install", 5)).build()
        if (runCatching { m.notify(ID, n) }.isSuccess) prefs.notifiedApp = r.code
    }

    /** New templates arrived by themselves. */
    fun templates(ctx: Context, version: String) {
        val m = NotificationManagerCompat.from(ctx); if (!App.instance.prefs.updateAlerts || !m.areNotificationsEnabled()) return
        runCatching { m.notify(ID, note(ctx, ctx.getString(R.string.n_tpl_done, version), ctx.getString(R.string.n_app_open)).setContentIntent(screen(ctx, null, 6)).build()) }
    }

    /** Android closes the app to replace it; this is the way back in. */
    fun installed(ctx: Context) {
        val m = NotificationManagerCompat.from(ctx); if (!m.areNotificationsEnabled()) return
        runCatching { m.notify(ID, note(ctx, ctx.getString(R.string.n_app_done, BuildConfig.VERSION_NAME), ctx.getString(R.string.n_app_open)).setContentIntent(screen(ctx, null, 6)).build()) }
    }

    fun dismiss(ctx: Context) = NotificationManagerCompat.from(ctx).cancel(ID)
}
