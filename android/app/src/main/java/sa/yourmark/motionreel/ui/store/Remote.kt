package sa.yourmark.motionreel.ui.store

import android.content.Context
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.graphics.SurfaceTexture
import android.media.MediaPlayer
import android.util.LruCache
import android.view.Surface
import android.view.TextureView
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import sa.yourmark.motionreel.data.sha
import sa.yourmark.motionreel.ui.theme.tone
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import kotlin.math.max

private val memory = object : LruCache<String, ImageBitmap>(24 * 1024) { override fun sizeOf(k: String, v: ImageBitmap) = v.width * v.height / 256 }

private fun fetch(ctx: Context, url: String, maxW: Int): ImageBitmap? {
    val dir = File(ctx.cacheDir, "store").apply { mkdirs() }; val f = File(dir, sha(url))
    if (!f.exists()) {
        val c = URL(url).openConnection() as HttpURLConnection; c.connectTimeout = 8000; c.readTimeout = 15000
        try { if (c.responseCode != 200) return null; val t = File.createTempFile("img", null, dir); c.inputStream.use { i -> t.outputStream().use { o -> i.copyTo(o) } }; t.renameTo(f) } finally { c.disconnect() }
    }
    val b = BitmapFactory.Options().apply { inJustDecodeBounds = true }; BitmapFactory.decodeFile(f.path, b)
    var s = 1; while (b.outWidth / (s * 2) >= maxW) s *= 2
    return BitmapFactory.decodeFile(f.path, BitmapFactory.Options().apply { inSampleSize = s })?.asImageBitmap()
}

/** A picture from the store, kept on the phone after the first look. */
@Composable
fun RemoteImage(url: String, modifier: Modifier = Modifier, maxW: Int = 400) {
    val ctx = LocalContext.current; val key = "$url@$maxW"
    var bmp by remember(key) { mutableStateOf(memory.get(key)) }
    val a = remember(key) { Animatable(if (bmp != null) 1f else 0f) }
    LaunchedEffect(key) { if (bmp == null && url.isNotBlank()) { bmp = withContext(Dispatchers.IO) { runCatching { fetch(ctx, url, maxW) }.getOrNull() }?.also { memory.put(key, it) }; a.animateTo(1f, tween(220)) } }
    Box(modifier.background(tone.track)) { bmp?.let { Image(it, null, Modifier.fillMaxSize().graphicsLayer { alpha = a.value }, contentScale = ContentScale.Crop) } }
}

/** A short, silent, looping preview that fills its frame. */
@Composable
fun LoopVideo(url: String, modifier: Modifier = Modifier) = AndroidView({ ctx ->
    TextureView(ctx).apply {
        var mp: MediaPlayer? = null
        surfaceTextureListener = object : TextureView.SurfaceTextureListener {
            override fun onSurfaceTextureAvailable(st: SurfaceTexture, w: Int, h: Int) {
                mp = MediaPlayer().apply {
                    setSurface(Surface(st)); setVolume(0f, 0f); isLooping = true
                    setOnVideoSizeChangedListener { _, vw, vh -> if (vw > 0 && vh > 0) { val k = max(width / vw.toFloat(), height / vh.toFloat()); setTransform(Matrix().apply { setScale(vw * k / width, vh * k / height, width / 2f, height / 2f) }) } }
                    setOnPreparedListener { it.start() }; setOnErrorListener { _, _, _ -> true }
                    runCatching { setDataSource(url); prepareAsync() }
                }
            }
            override fun onSurfaceTextureSizeChanged(st: SurfaceTexture, w: Int, h: Int) = Unit
            override fun onSurfaceTextureUpdated(st: SurfaceTexture) = Unit
            override fun onSurfaceTextureDestroyed(st: SurfaceTexture): Boolean { mp?.release(); mp = null; return true }
        }
        isOpaque = false
    }
}, modifier.clipToBounds())
