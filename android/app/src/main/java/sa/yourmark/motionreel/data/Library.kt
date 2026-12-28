package sa.yourmark.motionreel.data

import android.content.Context
import androidx.compose.runtime.Immutable
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import org.json.JSONObject
import sa.yourmark.motionreel.BuildConfig
import sa.yourmark.motionreel.engine.list
import java.io.File

@Immutable data class Template(val id: String, val cat: String, val en: String, val enLine: String, val ar: String, val arLine: String, val ratio: String, val w: Int, val h: Int, val need: Int, val scene: Boolean, val logo: Boolean) {
    fun name(isAr: Boolean) = if (isAr) ar else en
    fun line(isAr: Boolean) = if (isAr) arLine else enLine
}
@Immutable data class Category(val key: String, val en: String, val ar: String) { fun name(isAr: Boolean) = if (isAr) ar else en }
@Immutable data class LibraryData(val cats: List<Category> = emptyList(), val items: List<Template> = emptyList(), val sizes: List<Pair<String, String>> = emptyList(), val styles: List<Category> = emptyList()) {
    fun of(id: String) = items.firstOrNull { it.id == id }
}

/** The template library: bundled with the app, then kept in step with the engine (new or own templates). */
class Library(private val ctx: Context) {
    /* kept per version: a new version starts from its own list, so removed templates go and new ones show at once */
    private val saved = File(ctx.filesDir, "library-${BuildConfig.VERSION_CODE}.json").also { s -> ctx.filesDir.listFiles()?.forEach { if (it.name.startsWith("library") && it.name.endsWith(".json") && it.name != s.name) it.delete() } }
    private val previews: Set<String> = runCatching { ctx.assets.list("library")!!.filter { it.endsWith(".webp") }.map { it.removeSuffix(".webp") }.toSet() }.getOrDefault(emptySet())
    private val _data = MutableStateFlow(load()); val data: StateFlow<LibraryData> = _data

    fun hasPreview(id: String) = id in previews

    private fun load(): LibraryData = runCatching { parse(saved.readText()) }.getOrNull()?.takeIf { it.items.size >= 60 }
        ?: runCatching { parse(ctx.assets.open("library/library.json").bufferedReader().use { it.readText() }) }.getOrDefault(LibraryData())

    fun update(json: String) { runCatching { val d = parse(json); if (d.items.size >= 60) { _data.value = d; saved.writeText(json) } } }

    companion object {
        fun parse(s: String): LibraryData { val o = JSONObject(s)
            fun cats(k: String) = o.optJSONArray(k).list { Category(it.optString("k"), it.optString("en"), it.optString("ar")) }
            return LibraryData(cats("cats"), o.optJSONArray("items").list { t -> val e = t.getJSONArray("en"); val a = t.getJSONArray("ar")
                Template(t.getString("id"), t.optString("c"), e.optString(0), e.optString(1), a.optString(0), a.optString(1), t.optString("r"), t.optInt("w", 1080), t.optInt("h", 1920), t.optInt("need", -1), t.optBoolean("scene"), t.optBoolean("logo")) },
                o.optJSONArray("sizes").list { it.optString("k") to it.optString("n") }, cats("dirs")) }
    }
}
