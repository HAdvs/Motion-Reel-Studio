package sa.yourmark.motionreel.engine

import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.util.Base64
import android.webkit.JavascriptInterface
import androidx.core.content.FileProvider
import sa.yourmark.motionreel.BuildConfig
import java.io.File
import java.io.FileOutputStream

/**
 * The page-side API the engine calls as window.MRSNative. Only the bundled engine page is
 * loaded in this WebView (no other origin can reach this bridge), and every call only moves
 * data the user is working on: project saves and finished exports.
 */
class EngineBridge(
    private val ctx: Context,
    private val onSave: (String) -> Unit,
    private val openProject: () -> String,
    private val onExported: (String) -> Unit,
) {
    private var out: FileOutputStream? = null
    private var outFile: File? = null

    @JavascriptInterface fun platform(): String = "android"
    @JavascriptInterface fun appVersion(): String = BuildConfig.VERSION_NAME

    /** The project the user opened from the app (JSON), or "" for a new one. */
    @JavascriptInterface fun openProject(): String = openProject.invoke()

    /** The engine sends its project record here after each change (debounced on the page). */
    @JavascriptInterface fun saveProject(json: String) { if (json.length < 950_000) onSave(json) }

    /** Exports arrive in base64 chunks, then are saved to Downloads and offered to share. */
    @JavascriptInterface fun fileBegin(name: String): Boolean {
        val safe = name.replace(Regex("[^\\p{L}\\p{N} ._-]"), "_").take(120)
        val d = File(ctx.cacheDir, "exports").apply { mkdirs() }
        outFile = File(d, safe); out = FileOutputStream(outFile!!); return true
    }
    @JavascriptInterface fun fileChunk(b64: String): Boolean { out?.write(Base64.decode(b64, Base64.DEFAULT)) ?: return false; return true }
    @JavascriptInterface fun fileEnd(mime: String): Boolean {
        val f = outFile ?: return false; out?.close(); out = null
        copyToDownloads(f, mime); onExported(f.name)
        val uri = FileProvider.getUriForFile(ctx, ctx.packageName + ".files", f)
        val share = Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        ctx.startActivity(Intent.createChooser(share, f.name).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        return true
    }

    private fun copyToDownloads(f: File, mime: String) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return
        runCatching {
            val v = ContentValues().apply {
                put(MediaStore.Downloads.DISPLAY_NAME, f.name); put(MediaStore.Downloads.MIME_TYPE, mime)
                put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Motion Reel Studio")
            }
            val uri = ctx.contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v) ?: return
            ctx.contentResolver.openOutputStream(uri)?.use { o -> f.inputStream().use { it.copyTo(o) } }
        }
    }
}
