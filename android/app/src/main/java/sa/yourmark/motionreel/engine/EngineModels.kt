package sa.yourmark.motionreel.engine

import android.graphics.BitmapFactory
import android.util.Base64
import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

/* What the engine tells the app, as plain values. */

@Immutable
data class EngineState(
    val id: String = "", val name: String = "", val tpl: String = "", val title: String = "", val about: String = "", val custom: Boolean = false,
    val playing: Boolean = false, val frames: Int = 1, val fps: Int = 30, val ratio: String = "9:16", val w: Int = 1080, val h: Int = 1920,
    val muted: Boolean = false, val logoOnly: Boolean = false, val undo: Boolean = false, val redo: Boolean = false,
    val need: Int = -1, val own: Int = 0, val count: Int = 0, val sample: Boolean = true, val info: String = "", val tools: Set<String> = emptySet(), val res: Int = 1080,
) { val seconds: Float get() = frames / fps.coerceAtLeast(1).toFloat() }

@Immutable data class Opt(val r: String, val l: String, val on: Boolean = false, val acc: Boolean = false, val s: String = "", val c: String = "", val w: Int = 0, val h: Int = 0,
    val sg: Boolean = false, val v: String = "", val acts: Map<String, String> = emptyMap(), val sub: List<Opt> = emptyList())

/** One control of the open tool. [y] is its kind: range, toggle, seg, select, text, color, file, note… */
@Immutable data class Node(val y: String, val l: String = "", val hint: String = "", val r: String = "", val x: String = "", val v: String = "", val num: Float = 0f, val on: Boolean = false,
    val min: Float = 0f, val max: Float = 1f, val st: Float = 1f, val tx: String = "", val ph: String = "", val acc: String = "", val multi: Boolean = false, val b: String = "", val main: Boolean = false,
    val thumb: ImageBitmap? = null, val o: List<Opt> = emptyList())

@Immutable data class Sec(val k: String, val t: String, val open: Boolean, val n: List<Node>)
@Immutable data class PanelData(val tool: String, val note: String, val secs: List<Sec>)
@Immutable data class MediaItem(val i: Int, val thumb: ImageBitmap?, val video: Boolean, val blur: Boolean)
@Immutable data class MediaData(val sample: Boolean, val cap: Int, val items: List<MediaItem>)
@Immutable data class TplImage(val k: String, val thumb: ImageBitmap?, val own: Boolean, val off: Boolean, val m: Int)
@Immutable data class SheetData(val kind: String, val title: String, val n: List<Node>, val preview: ImageBitmap?)
@Immutable data class Selected(val key: String, val text: String, val image: Boolean)
@Immutable data class EditText(val key: String, val text: String, val orig: String)
@Immutable data class Playhead(val f: Int = 0, val n: Int = 1)

sealed interface ExportState {
    data object Idle : ExportState
    data class Running(val kind: String, val progress: Float = 0f, val message: String = "") : ExportState
    data class Done(val file: File, val mime: String, val saved: Boolean) : ExportState
    data class Failed(val message: String) : ExportState
}

fun dataImage(s: String): ImageBitmap? = runCatching {
    if (!s.startsWith("data:")) return null
    val b = Base64.decode(s.substring(s.indexOf(',') + 1), Base64.DEFAULT); BitmapFactory.decodeByteArray(b, 0, b.size)?.asImageBitmap()
}.getOrNull()

internal inline fun <T> JSONArray?.list(f: (JSONObject) -> T): List<T> = if (this == null) emptyList() else (0 until length()).mapNotNull { optJSONObject(it)?.let(f) }

object Parse {
    fun state(s: String): EngineState { val o = JSONObject(s); val t = o.optJSONArray("tools")
        return EngineState(o.optString("id"), o.optString("name"), o.optString("tpl"), o.optString("tn"), o.optString("td"), o.optBoolean("cust"), o.optBoolean("playing"), o.optInt("n", 1), o.optInt("fps", 30),
            o.optString("r"), o.optInt("w", 1080), o.optInt("h", 1920), o.optBoolean("muted"), o.optBoolean("lg"), o.optBoolean("undo"), o.optBoolean("redo"), o.optInt("need", -1), o.optInt("own"), o.optInt("cnt"),
            o.optBoolean("sample"), o.optString("info"), if (t == null) emptySet() else (0 until t.length()).map { t.optString(it) }.toSet(), o.optInt("res", 1080)) }

    fun media(s: String): MediaData { val o = JSONObject(s)
        return MediaData(o.optBoolean("sample"), o.optInt("cap"), o.optJSONArray("items").list { MediaItem(it.optInt("i"), dataImage(it.optString("th")), it.optBoolean("vid"), it.optBoolean("mb")) }) }

    fun images(s: String): List<TplImage> = JSONArray(s).list { TplImage(it.optString("k"), dataImage(it.optString("th")), it.optBoolean("own"), it.optBoolean("off"), it.optInt("m", -1)) }

    fun panel(s: String): PanelData { val o = JSONObject(s); return PanelData(o.optString("tool"), o.optString("lg"), o.optJSONArray("secs").list { Sec(it.optString("k"), it.optString("t"), it.optBoolean("open"), nodes(it.optJSONArray("n"))) }) }

    fun sheet(s: String): SheetData? { if (s == "null" || s.isBlank()) return null; val o = JSONObject(s); return SheetData(o.optString("kind"), o.optString("t"), nodes(o.optJSONArray("n")), dataImage(o.optString("pv"))) }

    fun nodes(a: JSONArray?): List<Node> = a.list { n ->
        val y = n.optString("y"); val raw = n.optJSONArray("o")
        val opts = if (raw == null) emptyList() else if (y == "select") (0 until raw.length()).map { i -> val p = raw.getJSONArray(i); Opt(p.optString(0), p.optString(1)) }
        else raw.list { q -> Opt(q.optString("r"), q.optString("l"), q.optBoolean("on"), q.optBoolean("acc"), q.optString("s"), q.optString("c"), q.optInt("w"), q.optInt("h"), q.optBoolean("sg") || q.optBoolean("cur"), q.optString("v"),
            q.optJSONArray("a")?.list { it.optString("k") to it.optString("r") }?.toMap() ?: listOf("t", "up", "dn").filter { q.has(it) }.associateWith { q.optString(it) },
            q.optJSONArray("w").list { Opt(it.optString("x"), it.optString("l")) }) }
        val v = n.opt("v")
        Node(y, n.optString("l"), n.optString("hint"), n.optString("r"), n.optString("x"), v?.toString() ?: "", (v as? Number)?.toFloat() ?: 0f, n.optBoolean("on"),
            n.optDouble("min", 0.0).toFloat(), n.optDouble("max", 1.0).toFloat(), n.optDouble("st", 1.0).toFloat(), n.optString("tx"), n.optString("ph"), if (y == "file") n.optString("acc") else "", n.optBoolean("multi"),
            n.optString("b"), n.optBoolean("pri") || (y == "btn" && n.optBoolean("acc")), dataImage(n.optString("th")), opts)
    }
}
