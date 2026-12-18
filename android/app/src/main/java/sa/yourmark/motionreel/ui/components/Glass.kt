package sa.yourmark.motionreel.ui.components

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import sa.yourmark.motionreel.ui.theme.LocalGlass
import kotlin.math.cos
import kotlin.math.sin

/** Slow-moving light behind every screen: three soft colour fields drifting on separate orbits. */
@Composable
fun Aurora(modifier: Modifier = Modifier) {
    val g = LocalGlass.current
    val t by rememberInfiniteTransition(label = "aurora").animateFloat(0f, 6.2832f, infiniteRepeatable(tween(26000, easing = LinearEasing), RepeatMode.Restart), label = "t")
    Canvas(modifier.fillMaxSize().background(g.bg)) {
        val w = size.width; val h = size.height; val r = maxOf(w, h)
        fun blob(c: Color, cx: Float, cy: Float, rad: Float) = drawCircle(Brush.radialGradient(listOf(c.copy(alpha = if (g.dark) .55f else .7f), Color.Transparent), Offset(cx, cy), rad), rad, Offset(cx, cy))
        blob(g.aura1, w * (.25f + .12f * cos(t)), h * (.18f + .06f * sin(t * 1.3f)), r * .62f)
        blob(g.aura2, w * (.85f + .1f * sin(t * .8f)), h * (.48f + .08f * cos(t)), r * .55f)
        blob(g.aura3, w * (.35f + .15f * sin(t * .6f)), h * (.95f + .05f * cos(t * 1.1f)), r * .5f)
    }
}

/** A frosted panel: translucent fill, a light top-left edge fading to nothing, rounded corners. */
@Composable
fun GlassPanel(modifier: Modifier = Modifier, corner: Dp = 24.dp, strong: Boolean = false, padding: Dp = 18.dp, onClick: (() -> Unit)? = null, content: @Composable BoxScope.() -> Unit) {
    val g = LocalGlass.current
    val shape = RoundedCornerShape(corner)
    val src = remember { MutableInteractionSource() }
    val pressed by src.collectIsPressedAsState()
    val s by animateFloatAsState(if (pressed) .975f else 1f, spring(dampingRatio = .6f, stiffness = 500f), label = "press")
    var m = modifier.scale(s).clip(shape)
        .background(Brush.linearGradient(listOf(if (strong) g.fillHi else g.fill, g.fill.copy(alpha = g.fill.alpha * .45f))))
        .border(1.dp, Brush.linearGradient(listOf(g.edgeHi, g.edge.copy(alpha = .02f), g.edge)), shape)
    if (onClick != null) m = m.clickable(src, null, onClick = onClick)
    Box(m.padding(padding), content = content)
}

@Composable
fun GlassButton(text: String, modifier: Modifier = Modifier, icon: ImageVector? = null, primary: Boolean = true, enabled: Boolean = true, onClick: () -> Unit) {
    val g = LocalGlass.current
    val src = remember { MutableInteractionSource() }
    val pressed by src.collectIsPressedAsState()
    val s by animateFloatAsState(if (pressed) .96f else 1f, spring(dampingRatio = .55f, stiffness = 600f), label = "btn")
    val shape = RoundedCornerShape(18.dp)
    val bg = if (primary) Brush.linearGradient(listOf(g.accent, g.accent2)) else Brush.linearGradient(listOf(g.fillHi, g.fill))
    Box(modifier.scale(s).height(54.dp).clip(shape).background(bg).border(1.dp, if (primary) Brush.linearGradient(listOf(Color.White.copy(.45f), Color.Transparent)) else Brush.linearGradient(listOf(g.edgeHi, g.edge)), shape)
        .clickable(src, null, enabled = enabled, onClick = onClick).padding(horizontal = 20.dp), contentAlignment = Alignment.Center) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            if (icon != null) { Icon(icon, null, tint = if (primary) Color.White else g.ink, modifier = Modifier.size(20.dp)); Spacer(Modifier.width(10.dp)) }
            Text(text, color = if (primary) Color.White else g.ink, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
        }
    }
}

@Composable
fun Dot(color: Color, size: Dp = 8.dp, pulse: Boolean = false) {
    val a by rememberInfiniteTransition(label = "dot").animateFloat(1f, if (pulse) .25f else 1f, infiniteRepeatable(tween(900), RepeatMode.Reverse), label = "a")
    Box(Modifier.size(size).clip(CircleShape).background(color.copy(alpha = a)))
}
