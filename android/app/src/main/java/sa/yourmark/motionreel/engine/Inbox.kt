package sa.yourmark.motionreel.engine

import android.content.Context
import android.net.Uri
import android.provider.OpenableColumns
import android.webkit.MimeTypeMap
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.UUID

/** Copies the files a person picks into the app's cache, where the engine can read them. */
object Inbox {
    fun dir(ctx: Context) = File(ctx.cacheDir, "in").apply { mkdirs() }

    suspend fun take(ctx: Context, uris: List<Uri>): JSONArray = withContext(Dispatchers.IO) {
        dir(ctx).listFiles()?.filter { System.currentTimeMillis() - it.lastModified() > 3_600_000 }?.forEach { it.delete() }
        val out = JSONArray()
        uris.forEach { u ->
            runCatching {
                val mime = ctx.contentResolver.getType(u) ?: ""
                var name = "file"
                ctx.contentResolver.query(u, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { c -> if (c.moveToFirst()) name = c.getString(0) ?: name }
                val ext = name.substringAfterLast('.', "").ifBlank { MimeTypeMap.getSingleton().getExtensionFromMimeType(mime) ?: "bin" }.lowercase()
                val f = File(dir(ctx), UUID.randomUUID().toString().take(12) + "." + ext)
                ctx.contentResolver.openInputStream(u)!!.use { i -> f.outputStream().use { i.copyTo(it) } }
                out.put(JSONObject().put("u", "https://${EngineServer.HOST}/in/${f.name}").put("n", if (name.contains('.')) name else "$name.$ext").put("t", mime))
            }
        }
        out
    }
}
