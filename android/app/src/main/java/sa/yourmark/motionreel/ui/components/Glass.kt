package sa.yourmark.motionreel.ui.components

import android.os.Build
import android.view.WindowManager
import androidx.compose.foundation.background
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.ClipOp
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.Paint
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.drawOutline
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.DialogWindowProvider
import sa.yourmark.motionreel.ui.theme.Tone
import sa.yourmark.motionreel.ui.theme.tone

/*
 * Liquid glass: a tinted translucent body, light catching the upper edge, a soft shadow that
 * stays outside the shape (the platform's own elevation shadow would show through the glass).
 */

/** The floating shadow, drawn only around the shape. Android 9 and later; older versions go without. */
fun Modifier.glassShadow(shape: Shape, on: Boolean = true, e: Dp = 10.dp): Modifier = if (!on || Build.VERSION.SDK_INT < 28) this else composed {
    val dark = tone.dark
    drawBehind {
        val path = Path().apply {
            when (val o = shape.createOutline(size, layoutDirection, this@drawBehind)) {
                is Outline.Rectangle -> addRect(o.rect)
                is Outline.Rounded -> addRoundRect(o.roundRect)
                is Outline.Generic -> addPath(o.path)
            }
        }
        val paint = Paint().apply {
            color = Color.Black
            asFrameworkPaint().setShadowLayer(e.toPx() * 1.4f, 0f, e.toPx() * .45f, Color(0xFF10142A).copy(alpha = if (dark) .42f else .13f).toArgb())
        }
        clipPath(path, ClipOp.Difference) { drawIntoCanvas { it.drawPath(path, paint) } }
    }
}

/** The reflections of a pane: a sheen falling from the top and a thin bright rim. */
fun Modifier.sheen(shape: Shape, strength: Float = 1f): Modifier = composed {
    val dark = tone.dark
    drawWithContent {
        drawContent()
        val o = shape.createOutline(size, layoutDirection, this)
        val top = (if (dark) .07f else .34f) * strength
        drawOutline(o, Brush.verticalGradient(0f to Color.White.copy(alpha = top), .5f to Color.Transparent))
        val rim = Brush.linearGradient(
            0f to Color.White.copy(alpha = (if (dark) .26f else .95f) * strength),
            .45f to Color.White.copy(alpha = (if (dark) .06f else .35f) * strength),
            1f to Color.White.copy(alpha = (if (dark) .13f else .70f) * strength),
            start = Offset.Zero, end = Offset(size.width, size.height))
        drawOutline(o, rim, style = Stroke(1.dp.toPx()))
    }
}

/** A pane of glass: shadow, body and reflections in one. */
fun Modifier.glass(shape: Shape, color: Color, lifted: Boolean = true, e: Dp = 10.dp, strength: Float = 1f): Modifier =
    glassShadow(shape, lifted, e).clip(shape).background(color).sheen(shape, strength)

/** The ground the glass floats on: a calm base with three slow pools of colour to refract. */
fun Modifier.ambient(t: Tone): Modifier = drawBehind {
    drawRect(t.app)
    fun pool(c: Color, x: Float, y: Float, r: Float) {
        val at = Offset(size.width * x, size.height * y); val rad = size.width * r
        drawCircle(Brush.radialGradient(listOf(c, c.copy(alpha = 0f)), at, rad), rad, at)
    }
    val a = if (t.dark) .24f else .55f
    pool(Color(0xFF5B8CFF).copy(alpha = a), .02f, .06f, .95f)
    pool(Color(0xFFA77BFF).copy(alpha = a * .75f), 1.05f, .42f, .9f)
    pool((if (t.dark) Color(0xFF1FB7A6) else Color(0xFFFFB48A)).copy(alpha = a * .7f), .1f, .96f, 1.0f)
}

/** Softens what lies behind a sheet (Android 12 and later, when the device allows window blur). */
@Composable
fun BlurBehindWindow(radius: Int = 48) {
    val view = LocalView.current
    SideEffect {
        if (Build.VERSION.SDK_INT >= 31) {
            val w = generateSequence(view.parent) { it.parent }.filterIsInstance<DialogWindowProvider>().firstOrNull()?.window ?: return@SideEffect
            w.addFlags(WindowManager.LayoutParams.FLAG_BLUR_BEHIND)
            w.attributes = w.attributes.also { it.blurBehindRadius = radius }
        }
    }
}
