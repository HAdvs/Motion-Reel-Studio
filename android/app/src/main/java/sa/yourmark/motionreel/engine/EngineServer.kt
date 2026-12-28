package sa.yourmark.motionreel.engine

import android.content.Context
import android.net.Uri
import android.webkit.WebResourceResponse
import java.io.File

/**
 * Serves the template engine from inside the app: the page itself, its pictures and sounds, the
 * template fonts, and the files the person picked. New templates come with a new version of the app.
 */
class EngineServer(private val ctx: Context) {
    /* before 1.0 templates were downloaded apart from the app */
    init { File(ctx.filesDir, "engine").deleteRecursively() }
    private val cors = mapOf("Access-Control-Allow-Origin" to "*")

    /** null = not ours, let the WebView decide (it is told to load nothing else). */
    fun handle(u: Uri): WebResourceResponse? {
        if (u.host == "fonts.googleapis.com") return asset("fonts/fonts.css", "text/css")
        if (u.host != HOST) return null
        val path = (u.path ?: "").trimStart('/')
        if (path.contains("..")) return missing()
        return when {
            path.startsWith("fonts/") -> asset(path, "font/woff2")
            path.startsWith("in/") -> File(Inbox.dir(ctx), path.removePrefix("in/")).takeIf { it.exists() }?.let { WebResourceResponse(mime(path), null, 200, "OK", cors, it.inputStream()) }
            path.startsWith("out/") -> File(ctx.cacheDir, "exports/" + path.removePrefix("out/")).takeIf { it.exists() }?.let { WebResourceResponse(mime(path), null, 200, "OK", cors, it.inputStream()) }
            path.startsWith("engine/") -> engine(path.removePrefix("engine/").ifEmpty { "index.html" })
            else -> null
        } ?: missing()
    }

    private fun asset(p: String, mime: String) = runCatching { WebResourceResponse(mime, "utf-8", 200, "OK", cors, ctx.assets.open(p)) }.getOrNull()
    private fun missing() = WebResourceResponse("text/plain", "utf-8", 404, "Not found", cors, ByteArray(0).inputStream())

    private fun engine(p: String): WebResourceResponse? {
        val mime = mime(p)
        runCatching { return WebResourceResponse(mime, if (mime.startsWith("text")) "utf-8" else null, ctx.assets.open("engine/$p")) }
        return null
    }

    private fun mime(p: String) = when (p.substringAfterLast('.').lowercase()) {
        "html" -> "text/html"; "js" -> "application/javascript"; "css" -> "text/css"; "json" -> "application/json"
        "mp3" -> "audio/mpeg"; "jpg", "jpeg" -> "image/jpeg"; "png" -> "image/png"; "webp" -> "image/webp"; "svg" -> "image/svg+xml"
        "mp4", "m4v" -> "video/mp4"; "mov" -> "video/quicktime"; "webm" -> "video/webm"; "heic" -> "image/heic"
        "woff2" -> "font/woff2"; else -> "application/octet-stream"
    }

    companion object { const val HOST = "appassets.androidplatform.net"; const val START = "https://$HOST/engine/index.html" }
}
