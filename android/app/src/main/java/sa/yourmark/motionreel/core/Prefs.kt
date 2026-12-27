package sa.yourmark.motionreel.core

import android.content.Context

/** Ordinary, non-sensitive display preferences. */
class Prefs(ctx: Context) {
    private val p = ctx.getSharedPreferences("mrs_ui", Context.MODE_PRIVATE)
    /** "system", "dark" or "light" — light first, like the tool */
    var theme: String
        get() = p.getString("theme", "light") ?: "light"
        set(v) = p.edit().putString("theme", v).apply()
    var notifiedToolVersion: String
        get() = p.getString("notified_tool", "") ?: ""
        set(v) = p.edit().putString("notified_tool", v).apply()
    /** newest build of the app that was announced, and the one the person put off */
    var notifiedApp: Int
        get() = p.getInt("notified_app", 0)
        set(v) = p.edit().putInt("notified_app", v).apply()
    var laterApp: Int
        get() = p.getInt("later_app", 0)
        set(v) = p.edit().putInt("later_app", v).apply()
    var autoUpdate: Boolean
        get() = p.getBoolean("auto_update", true)
        set(v) = p.edit().putBoolean("auto_update", v).apply()
    /** the one-time question about installing updates was shown */
    var askedInstall: Boolean
        get() = p.getBoolean("asked_install", false)
        set(v) = p.edit().putBoolean("asked_install", v).apply()
    var updateAlerts: Boolean
        get() = p.getBoolean("update_alerts", true)
        set(v) = p.edit().putBoolean("update_alerts", v).apply()
    /** the app opens in Arabic the first time, then keeps whatever language is chosen */
    var languageSet: Boolean
        get() = p.getBoolean("lang_set", false)
        set(v) = p.edit().putBoolean("lang_set", v).apply()
    var askedNotifications: Boolean
        get() = p.getBoolean("asked_notif", false)
        set(v) = p.edit().putBoolean("asked_notif", v).apply()
}
