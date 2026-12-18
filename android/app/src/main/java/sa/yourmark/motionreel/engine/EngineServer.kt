package sa.yourmark.motionreel.engine

import android.content.Context
import android.webkit.WebResourceResponse
import androidx.webkit.WebViewAssetLoader
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

/**
 * Serves the engine at https://appassets.androidplatform.net/engine/ — from a downloaded newer
 * index.html if there is one, otherwise from the bundled assets. A file the bundle lacks (a
 * sound or image added on the web after this build) is fetched once from the web tool and cached.
 */
class EngineServer(private val ctx: Context, private val override: File?, private val remoteBase: String) : WebViewAssetLoader.PathHandler {
    private val cache = File(ctx.filesDir, "engine/cache").apply { mkdirs() }

    override fun handle(path: String): WebResourceResponse? {
        val p = path.ifEmpty { "index.html" }.substringBefore('?')
        if (p.contains("..")) return null
        val mime = mime(p)
        if (p == "index.html" && override != null) return WebResourceResponse(mime, "utf-8", override.inputStream())
        runCatching { return WebResourceResponse(mime, null, ctx.assets.open("engine/$p")) }
        val c = File(cache, p)
        if (c.exists()) return WebResourceResponse(mime, null, c.inputStream())
        return runCatching {
            val con = URL(remoteBase + p).openConnection() as HttpURLConnection
            con.connectTimeout = 6000; con.readTimeout = 15000
            if (con.responseCode != 200) null else {
                c.parentFile?.mkdirs(); con.inputStream.use { i -> c.outputStream().use { i.copyTo(it) } }
                WebResourceResponse(mime, null, c.inputStream())
            }
        }.getOrNull()
    }

    private fun mime(p: String) = when (p.substringAfterLast('.').lowercase()) {
        "html" -> "text/html"; "js" -> "application/javascript"; "css" -> "text/css"; "json" -> "application/json"
        "mp3" -> "audio/mpeg"; "jpg", "jpeg" -> "image/jpeg"; "png" -> "image/png"; "webp" -> "image/webp"; "svg" -> "image/svg+xml"
        "woff2" -> "font/woff2"; else -> "application/octet-stream"
    }
}
