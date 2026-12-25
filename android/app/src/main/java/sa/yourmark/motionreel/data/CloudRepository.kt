package sa.yourmark.motionreel.data

import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.ListenerRegistration
import com.google.firebase.firestore.MetadataChanges
import com.google.firebase.firestore.Query
import com.google.firebase.firestore.SetOptions
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await
import kotlinx.coroutines.withTimeoutOrNull
import org.json.JSONObject
import sa.yourmark.motionreel.core.FirebaseBoot
import sa.yourmark.motionreel.data.model.ActivityItem
import sa.yourmark.motionreel.data.model.CloudProject
import sa.yourmark.motionreel.data.model.DeviceSession
import sa.yourmark.motionreel.data.model.SyncInfo
import sa.yourmark.motionreel.data.model.SyncPhase

/**
 * Everything the signed-in user has in Firestore, under users/{uid}/ only (the security rules
 * refuse any other path). Firestore keeps a local copy on the phone, so the app works offline
 * and sends queued writes as soon as it is back online.
 */
class CloudRepository(private val scope: CoroutineScope, private val deviceId: String, private val deviceLabel: String, private val appVersion: String) {
    private val db: FirebaseFirestore? get() = if (FirebaseBoot.ready) FirebaseFirestore.getInstance() else null

    private val _projects = MutableStateFlow<List<CloudProject>>(emptyList())
    val projects: StateFlow<List<CloudProject>> = _projects
    private val _sync = MutableStateFlow(SyncInfo())
    val sync: StateFlow<SyncInfo> = _sync
    private val _devices = MutableStateFlow<List<DeviceSession>>(emptyList())
    val devices: StateFlow<List<DeviceSession>> = _devices
    private val _activity = MutableStateFlow<List<ActivityItem>>(emptyList())
    val activity: StateFlow<List<ActivityItem>> = _activity
    /** projects deleted on another device, so the copy on this phone goes too */
    private val _gone = MutableStateFlow<Set<String>>(emptySet())
    val gone: StateFlow<Set<String>> = _gone
    /** fires when this session was ended from another device */
    private val _revoked = MutableStateFlow(false)
    val revoked: StateFlow<Boolean> = _revoked

    @Volatile private var online = true
    private val regs = mutableListOf<ListenerRegistration>()
    private var uid: String? = null

    fun start(uid: String, signedInAt: Long, isOnline: Boolean) {
        online = isOnline
        if (this.uid == uid) return
        stop(); this.uid = uid
        val d = db ?: return
        val base = d.collection("users").document(uid)
        _sync.value = SyncInfo(if (online) SyncPhase.SYNCING else SyncPhase.OFFLINE)

        regs += base.collection("projects").orderBy("updated", Query.Direction.DESCENDING)
            .addSnapshotListener(MetadataChanges.INCLUDE) { snap, err ->
                if (err != null) { _sync.value = _sync.value.copy(phase = SyncPhase.ERROR); return@addSnapshotListener }
                if (snap == null) return@addSnapshotListener
                val every = snap.documents.mapNotNull { toProject(it) }
                _projects.value = every.filter { !it.deleted }
                _gone.value = every.filter { it.deleted }.map { it.id }.toSet()
                val pending = snap.documents.count { it.metadata.hasPendingWrites() }
                val phase = when {
                    pending > 0 && !online -> SyncPhase.OFFLINE
                    pending > 0 -> SyncPhase.SYNCING
                    snap.metadata.isFromCache && !online -> SyncPhase.OFFLINE
                    snap.metadata.isFromCache -> SyncPhase.SYNCING
                    else -> SyncPhase.SYNCED
                }
                _sync.value = SyncInfo(phase, if (phase == SyncPhase.SYNCED) System.currentTimeMillis() else _sync.value.lastSynced, pending)
            }

        regs += base.collection("devices").addSnapshotListener { snap, _ ->
            snap ?: return@addSnapshotListener
            _devices.value = snap.documents.map {
                DeviceSession(it.id, it.getString("platform") ?: "", it.getString("model") ?: "", it.getString("appVersion") ?: "",
                    millis(it, "createdAt"), millis(it, "lastSeen"), it.getBoolean("revoked") == true, it.id == deviceId)
            }.sortedByDescending { it.lastSeen }
            if (snap.documents.any { it.id == deviceId && it.getBoolean("revoked") == true }) _revoked.value = true
        }

        regs += base.addSnapshotListener { s, _ ->
            val at = s?.getTimestamp("signOutAllAt")?.toDate()?.time ?: 0L
            if (at > signedInAt && signedInAt > 0) _revoked.value = true
        }

        regs += base.collection("activity").orderBy("at", Query.Direction.DESCENDING).limit(60).addSnapshotListener { snap, _ ->
            snap ?: return@addSnapshotListener
            _activity.value = snap.documents.map { ActivityItem(it.id, it.getString("type") ?: "", it.getString("detail") ?: "", it.getString("device") ?: "", millis(it, "at")) }
        }
    }

    fun setOnline(isOnline: Boolean) {
        online = isOnline
        val s = _sync.value
        if (!isOnline && s.phase != SyncPhase.OFF) _sync.value = s.copy(phase = SyncPhase.OFFLINE)
        if (isOnline && s.phase == SyncPhase.OFFLINE) _sync.value = s.copy(phase = if (s.pendingCount > 0) SyncPhase.SYNCING else SyncPhase.SYNCED)
    }

    fun stop() {
        regs.forEach { it.remove() }; regs.clear(); uid = null
        _projects.value = emptyList(); _gone.value = emptySet(); _devices.value = emptyList(); _activity.value = emptyList()
        _sync.value = SyncInfo(); _revoked.value = false
    }

    /* ---------- this device ---------- */
    suspend fun registerDevice(fcmToken: String?) {
        val u = uid ?: return; val d = db ?: return
        val ref = d.collection("users").document(u).collection("devices").document(deviceId)
        val exists = withTimeoutOrNull(4000) { runCatching { ref.get().await().exists() }.getOrNull() } ?: true
        val m = hashMapOf<String, Any>("platform" to "android", "model" to deviceLabel, "appVersion" to appVersion,
            "lastSeen" to FieldValue.serverTimestamp(), "revoked" to false)
        if (!exists) m["createdAt"] = FieldValue.serverTimestamp()
        if (!fcmToken.isNullOrBlank()) m["fcmToken"] = fcmToken
        ref.set(m, SetOptions.merge())
        if (!exists) log("device_new", deviceLabel)
    }

    fun heartbeat() {
        val u = uid ?: return
        db?.collection("users")?.document(u)?.collection("devices")?.document(deviceId)
            ?.set(mapOf("lastSeen" to FieldValue.serverTimestamp(), "appVersion" to appVersion), SetOptions.merge())
    }

    fun updateToken(token: String) {
        val u = uid ?: return
        db?.collection("users")?.document(u)?.collection("devices")?.document(deviceId)?.set(mapOf("fcmToken" to token), SetOptions.merge())
    }

    fun revokeDevice(id: String) {
        val u = uid ?: return
        db?.collection("users")?.document(u)?.collection("devices")?.document(id)?.set(mapOf("revoked" to true), SetOptions.merge())
        log("device_revoked", id)
    }

    /** Ends every session of this account, this one included (a Cloud Function also revokes the tokens). */
    fun signOutEverywhere() {
        val u = uid ?: return; val d = db ?: return
        log("signout_all", deviceLabel)
        d.collection("users").document(u).set(mapOf("signOutAllAt" to FieldValue.serverTimestamp()), SetOptions.merge())
    }

    /* ---------- projects ---------- */
    fun rename(id: String, name: String) = touch(id, mapOf("name" to name))
    fun delete(id: String) { touch(id, mapOf("deleted" to true)); log("project_deleted", id) }

    /** Stores a whole project (a copy, or one made before signing in). */
    fun put(p: CloudProject) {
        val u = uid ?: return; val d = db ?: return
        d.collection("users").document(u).collection("projects").document(p.id).set(projectMap(p.copy(rev = p.rev.coerceAtLeast(1), device = deviceId)))
    }

    /**
     * Saves a project sent by the editor. If someone else changed the same project since this
     * device last read it, both versions are kept: the incoming one is saved as a conflict copy.
     */
    fun saveFromEditor(json: String) {
        val u = uid ?: return; val d = db ?: return
        scope.launch {
            val o = runCatching { JSONObject(json) }.getOrNull() ?: return@launch
            val id = o.optString("id").ifBlank { return@launch }
            val baseRev = o.optLong("baseRev", -1)
            val col = d.collection("users").document(u).collection("projects")
            val incoming = CloudProject(id = id, name = o.optString("name"), tpl = o.optString("tpl"), tplName = o.optString("tplName"),
                updated = System.currentTimeMillis(), created = o.optLong("created", System.currentTimeMillis()), thumb = o.optString("thumb"),
                state = o.optString("state"), bytes = o.optLong("bytes"), device = deviceId)
            val cur = withTimeoutOrNull(3500) { runCatching { col.document(id).get().await() }.getOrNull() }
            val curRev = cur?.getLong("rev") ?: 0L
            val curDev = cur?.getString("device") ?: ""
            if (cur != null && cur.exists() && baseRev >= 0 && curRev > baseRev && curDev != deviceId) {
                val copy = col.document()
                copy.set(projectMap(incoming.copy(id = copy.id, name = incoming.name + " (conflict)", rev = 1)))
                log("sync_conflict", incoming.name)
            } else {
                col.document(id).set(projectMap(incoming.copy(rev = curRev + 1)), SetOptions.merge())
            }
        }
    }

    fun log(type: String, detail: String) {
        val u = uid ?: return
        db?.collection("users")?.document(u)?.collection("activity")
            ?.add(mapOf("type" to type, "detail" to detail, "device" to deviceLabel, "at" to FieldValue.serverTimestamp()))
    }

    private fun touch(id: String, m: Map<String, Any>) {
        val u = uid ?: return
        db?.collection("users")?.document(u)?.collection("projects")?.document(id)
            ?.set(m + mapOf("updated" to System.currentTimeMillis(), "device" to deviceId, "rev" to FieldValue.increment(1)), SetOptions.merge())
    }

    private fun projectMap(p: CloudProject): Map<String, Any> = mapOf(
        "name" to p.name, "tpl" to p.tpl, "tplName" to p.tplName, "updated" to p.updated, "created" to p.created,
        "thumb" to p.thumb, "state" to p.state, "bytes" to p.bytes, "rev" to p.rev, "device" to p.device, "deleted" to p.deleted)

    private fun toProject(s: DocumentSnapshot): CloudProject? = runCatching {
        CloudProject(s.id, s.getString("name") ?: "", s.getString("tpl") ?: "", s.getString("tplName") ?: "",
            s.getLong("updated") ?: 0L, s.getLong("created") ?: 0L, s.getString("thumb") ?: "", s.getString("state") ?: "",
            s.getLong("bytes") ?: 0L, (s.get("files") as? Map<*, *>)?.let { runCatching { JSONObject(it).toString() }.getOrNull() } ?: "",
            s.getLong("rev") ?: 0L, s.getString("device") ?: "", s.getBoolean("deleted") == true, s.metadata.hasPendingWrites())
    }.getOrNull()

    private fun millis(s: DocumentSnapshot, f: String): Long = s.getTimestamp(f)?.toDate()?.time ?: 0L
}
