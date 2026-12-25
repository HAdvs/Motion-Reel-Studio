package sa.yourmark.motionreel.data.model

/** A project as stored in the cloud: users/{uid}/projects/{id}. The full editor state is a JSON string. */
data class CloudProject(
    val id: String = "",
    val name: String = "",
    val tpl: String = "",
    val tplName: String = "",
    val updated: Long = 0L,
    val created: Long = 0L,
    val thumb: String = "",
    val state: String = "",
    val bytes: Long = 0L,
    /** photos, videos, logo and audio stored by the web tool (JSON with download URLs) */
    val files: String = "",
    val rev: Long = 0L,
    val device: String = "",
    val deleted: Boolean = false,
    /** set by the client when the server copy has not caught up yet */
    val pending: Boolean = false,
)

data class DeviceSession(
    val id: String = "",
    val platform: String = "",
    val model: String = "",
    val appVersion: String = "",
    val createdAt: Long = 0L,
    val lastSeen: Long = 0L,
    val revoked: Boolean = false,
    val current: Boolean = false,
)

data class ActivityItem(
    val id: String = "",
    val type: String = "",
    val detail: String = "",
    val device: String = "",
    val at: Long = 0L,
)

data class ToolRelease(val version: String, val date: String, val en: String, val ar: String, val important: Boolean, val mandatory: Boolean = false)

data class ToolInfo(
    val version: String = "",
    val date: String = "",
    val minApp: Int = 0,
    val notes: List<ToolRelease> = emptyList(),
)

enum class SyncPhase { OFF, OFFLINE, SYNCING, SYNCED, ERROR }

data class SyncInfo(val phase: SyncPhase = SyncPhase.OFF, val lastSynced: Long = 0L, val pendingCount: Int = 0)
