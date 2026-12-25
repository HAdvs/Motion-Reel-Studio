package sa.yourmark.motionreel.ui.components

import android.content.Context
import android.graphics.BitmapFactory
import android.graphics.ImageDecoder
import android.graphics.drawable.AnimatedImageDrawable
import android.graphics.drawable.Drawable
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.util.Base64
import android.util.LruCache
import androidx.annotation.RequiresApi
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import sa.yourmark.motionreel.ui.theme.tone
import kotlin.math.max
import kotlin.math.roundToInt

private val cache = object : LruCache<String, ImageBitmap>(48 * 1024 * 1024) { override fun sizeOf(key: String, value: ImageBitmap) = value.width * value.height * 4 }

private fun asset(ctx: Context, path: String, maxW: Int): ImageBitmap? = runCatching {
    val o = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    ctx.assets.open(path).use { BitmapFactory.decodeStream(it, null, o) }
    var s = 1; while (o.outWidth / (s * 2) >= maxW) s *= 2
    ctx.assets.open(path).use { BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inSampleSize = s })!!.asImageBitmap() }
}.getOrNull()

/** A picture from the app's assets, decoded off the main thread and kept while it is useful. */
@Composable
fun AssetImage(path: String, modifier: Modifier = Modifier, maxW: Int = 400, scale: ContentScale = ContentScale.Crop) {
    val ctx = LocalContext.current; val key = "$path@$maxW"
    var bmp by remember(key) { mutableStateOf(cache.get(key)) }
    val a = remember(key) { Animatable(if (bmp != null) 1f else 0f) }
    LaunchedEffect(key) { if (bmp == null) { bmp = withContext(Dispatchers.IO) { asset(ctx, path, maxW) }?.also { cache.put(key, it) }; a.animateTo(1f, tween(220)) } }
    Box(modifier.background(tone.canvas)) { bmp?.let { Image(it, null, Modifier.fillMaxSize().graphicsLayer { alpha = a.value }, contentScale = scale, alignment = Alignment.Center) } }
}

/** A project's own thumbnail (stored with it as a data URL). */
@Composable
fun DataImage(data: String, modifier: Modifier = Modifier, scale: ContentScale = ContentScale.Crop, empty: @Composable () -> Unit = {}) {
    var bmp by remember(data) { mutableStateOf<ImageBitmap?>(null) }
    LaunchedEffect(data) { if (data.startsWith("data:")) bmp = withContext(Dispatchers.IO) { runCatching { val b = Base64.decode(data.substring(data.indexOf(',') + 1), Base64.DEFAULT); BitmapFactory.decodeByteArray(b, 0, b.size)?.asImageBitmap() }.getOrNull() } }
    Box(modifier.background(tone.canvas)) { val b = bmp; if (b != null) Image(b, null, Modifier.fillMaxSize(), contentScale = scale) else empty() }
}

fun motionAllowed(ctx: Context) = Settings.Global.getFloat(ctx.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) > 0f

/** A template's preview: its poster, and its real motion once the card is on screen. */
@Composable
fun TemplatePreview(id: String, name: String, known: Boolean, modifier: Modifier = Modifier, play: Boolean = true, maxW: Int = 400) {
    if (!known) { Box(modifier.background(tone.track), contentAlignment = Alignment.Center) { Tx(name, size = 15.sp, weight = FontWeight.SemiBold, color = tone.t3) }; return }
    val ctx = LocalContext.current
    Box(modifier.clipToBounds()) {
        AssetImage("library/$id.jpg", Modifier.fillMaxSize(), maxW)
        if (play && Build.VERSION.SDK_INT >= 28 && remember { motionAllowed(ctx) }) Moving("library/$id.webp")
    }
}

@RequiresApi(28)
@Composable
private fun Moving(path: String) {
    val ctx = LocalContext.current
    var d by remember(path) { mutableStateOf<AnimatedImageDrawable?>(null) }
    var tick by remember(path) { mutableIntStateOf(0) }
    LaunchedEffect(path) { delay(180); d = withContext(Dispatchers.IO) { runCatching { ImageDecoder.decodeDrawable(ImageDecoder.createSource(ctx.assets, path)) as? AnimatedImageDrawable }.getOrNull() } }
    val cur = d ?: return
    DisposableEffect(cur) {
        val h = Handler(Looper.getMainLooper())
        cur.callback = object : Drawable.Callback {
            override fun invalidateDrawable(who: Drawable) { tick++ }
            override fun scheduleDrawable(who: Drawable, what: Runnable, t: Long) { h.postAtTime(what, t) }
            override fun unscheduleDrawable(who: Drawable, what: Runnable) { h.removeCallbacks(what) }
        }
        cur.repeatCount = AnimatedImageDrawable.REPEAT_INFINITE; cur.start()
        onDispose { cur.stop(); cur.callback = null }
    }
    val a = remember(cur) { Animatable(0f) }
    LaunchedEffect(cur) { a.animateTo(1f, tween(240)) }
    Box(Modifier.fillMaxSize().graphicsLayer { alpha = a.value }.drawBehind {
        tick
        val k = max(size.width / cur.intrinsicWidth, size.height / cur.intrinsicHeight); val w = (cur.intrinsicWidth * k).roundToInt(); val h = (cur.intrinsicHeight * k).roundToInt()
        val x = ((size.width - w) / 2).roundToInt(); val y = ((size.height - h) / 2).roundToInt()
        drawIntoCanvas { cur.setBounds(x, y, x + w, y + h); cur.draw(it.nativeCanvas) }
    })
}
