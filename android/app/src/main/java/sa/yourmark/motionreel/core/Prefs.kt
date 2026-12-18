package sa.yourmark.motionreel.core

import android.content.Context

/** Ordinary, non-sensitive display preferences. */
class Prefs(ctx: Context) {
    private val p = ctx.getSharedPreferences("mrs_ui", Context.MODE_PRIVATE)
    /** "system", "dark" or "light" */
    var theme: String
        get() = p.getString("theme", "dark") ?: "dark"
        set(v) = p.edit().putString("theme", v).apply()
    var notifiedToolVersion: String
        get() = p.getString("notified_tool", "") ?: ""
        set(v) = p.edit().putString("notified_tool", v).apply()
    var engineOverride: String
        get() = p.getString("engine_override", "") ?: ""
        set(v) = p.edit().putString("engine_override", v).apply()
}
