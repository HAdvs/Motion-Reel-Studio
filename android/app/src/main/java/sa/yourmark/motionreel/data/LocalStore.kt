package sa.yourmark.motionreel.data

import android.content.Context
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import org.json.JSONObject
import sa.yourmark.motionreel.data.model.CloudProject
import java.io.File

/** Every project is kept on the phone, signed in or not. [owner] is the account it belongs to ("" = none yet). */
data class LocalProject(val p: CloudProject, val owner: String)

class LocalStore(ctx: Context, private val scope: CoroutineScope) {
    private val dir = File(ctx.filesDir, "projects").apply { mkdirs() }
    private val lock = Mutex()
    private val _all = MutableStateFlow<List<LocalProject>>(emptyList()); val all: StateFlow<List<LocalProject>> = _all

    init { scope.launch(Dispatchers.IO) { lock.withLock { _all.value = (dir.listFiles() ?: emptyArray()).filter { it.name.endsWith(".json") }.mapNotNull { f -> runCatching { read(f.readText()) }.getOrNull() }.sortedByDescending { it.p.updated } } } }

    fun put(p: CloudProject, owner: String) = write { l -> file(p.id).writeText(json(p, owner)); (listOf(LocalProject(p, owner)) + l.filter { it.p.id != p.id }).sortedByDescending { it.p.updated } }
    fun remove(ids: Collection<String>) = write { l -> ids.forEach { file(it).delete() }; l.filter { it.p.id !in ids } }
    fun get(id: String) = _all.value.firstOrNull { it.p.id == id }?.p

    private fun write(f: (List<LocalProject>) -> List<LocalProject>) { scope.launch(Dispatchers.IO) { lock.withLock { runCatching { _all.value = f(_all.value) } } } }
    private fun file(id: String) = File(dir, id.replace(Regex("[^A-Za-z0-9_-]"), "_") + ".json")

    companion object {
        fun json(p: CloudProject, owner: String): String = JSONObject().put("id", p.id).put("name", p.name).put("tpl", p.tpl).put("tplName", p.tplName).put("updated", p.updated).put("created", p.created)
            .put("thumb", p.thumb).put("state", p.state).put("bytes", p.bytes).put("rev", p.rev).put("files", p.files).put("owner", owner).toString()
        fun read(s: String): LocalProject { val o = JSONObject(s)
            return LocalProject(CloudProject(id = o.getString("id"), name = o.optString("name"), tpl = o.optString("tpl"), tplName = o.optString("tplName"), updated = o.optLong("updated"), created = o.optLong("created"),
                thumb = o.optString("thumb"), state = o.optString("state"), bytes = o.optLong("bytes"), rev = o.optLong("rev"), files = o.optString("files")), o.optString("owner")) }
    }
}
