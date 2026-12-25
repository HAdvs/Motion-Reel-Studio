package sa.yourmark.motionreel.engine

import android.util.Base64
import android.webkit.JavascriptInterface
import sa.yourmark.motionreel.BuildConfig
import java.io.File
import java.io.FileOutputStream

/**
 * The page-side API, seen by the engine as window.MRSNative. Only the engine page bundled with
 * the app is loaded in the WebView (no other origin can reach this object), and each call only
 * moves data the person is working on: state, project saves and finished exports.
 */
class EngineBridge(private val e: Engine) {
    private var out: FileOutputStream? = null
    private var file: File? = null

    @JavascriptInterface fun platform(): String = "android"
    @JavascriptInterface fun appVersion(): String = BuildConfig.VERSION_NAME
    @JavascriptInterface fun lang(): String = e.lang
    @JavascriptInterface fun openProject(): String = ""

    /** State, controls, progress and messages of the engine. */
    @JavascriptInterface fun emit(type: String, json: String) = e.onEvent(type, json)

    /** The project record after each change (debounced on the page). */
    @JavascriptInterface fun saveProject(json: String) { if (json.length < 950_000) e.onSave(json) }

    /** A finished export, in base64 chunks. */
    @JavascriptInterface fun fileBegin(name: String): Boolean {
        val safe = name.replace(Regex("[^\\p{L}\\p{N} ._-]"), "_").take(120)
        val d = File(e.ctx.cacheDir, "exports").apply { mkdirs() }
        d.listFiles()?.filter { System.currentTimeMillis() - it.lastModified() > 86_400_000 }?.forEach { it.delete() }
        file = File(d, safe); out = FileOutputStream(file!!); return true
    }
    @JavascriptInterface fun fileChunk(b64: String): Boolean { (out ?: return false).write(Base64.decode(b64, Base64.DEFAULT)); return true }
    /** The phone's own encoder, for exports the page cannot encode itself. */
    private var enc: PhoneEncoder? = null
    @JavascriptInterface fun encBegin(w: Int, h: Int, fps: Int, bitrate: Int): Boolean { enc?.abort(); enc = runCatching { PhoneEncoder(File(File(e.ctx.cacheDir, "exports").apply { mkdirs() }, "encode.mp4"), w, h, fps, bitrate) }.getOrNull(); return enc != null }
    @JavascriptInterface fun encAudio(b64: String): Boolean = runCatching { enc!!.sound(Base64.decode(b64, Base64.DEFAULT)); true }.getOrDefault(false)
    @JavascriptInterface fun encFrame(b64: String): Boolean = runCatching { enc!!.frame(Base64.decode(b64, Base64.DEFAULT)); true }.getOrDefault(false)
    @JavascriptInterface fun encEnd(): String = runCatching { val f = enc!!.finish(); enc = null; "https://${EngineServer.HOST}/out/${f.name}" }.getOrDefault("")
    @JavascriptInterface fun encAbort() { enc?.abort(); enc = null }

    @JavascriptInterface fun fileEnd(mime: String): Boolean { val f = file ?: return false; out?.close(); out = null; e.onFile(f, mime); return true }
}
