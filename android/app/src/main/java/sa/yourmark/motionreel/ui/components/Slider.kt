package sa.yourmark.motionreel.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.setProgress
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import sa.yourmark.motionreel.ui.theme.tone
import kotlin.math.roundToInt

/** The tool's timeline as a control: a hairline rail, a blue fill and a small dark grip. */
@Composable
fun ThinSlider(value: Float, min: Float, max: Float, step: Float, modifier: Modifier = Modifier, label: String = "", announce: Boolean = true, onStart: () -> Unit = {}, onEnd: () -> Unit = {}, onChange: (Float) -> Unit) {
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    var w by remember { mutableIntStateOf(1) }; var x by remember { mutableFloatStateOf(0f) }; var drag by remember { mutableStateOf(false) }
    val change by rememberUpdatedState(onChange); val start by rememberUpdatedState(onStart); val end by rememberUpdatedState(onEnd); val lo by rememberUpdatedState(min); val hi by rememberUpdatedState(max); val st by rememberUpdatedState(step)
    fun put(px: Float) { val k = (px / w).coerceIn(0f, 1f).let { if (rtl) 1 - it else it }; val raw = lo + k * (hi - lo); change((if (st > 0) lo + ((raw - lo) / st).roundToInt() * st else raw).coerceIn(lo, hi)) }
    val grip by animateFloatAsState(if (drag) 1f else 0f, label = "g")
    val told = if (announce) value else 0f
    val sem = remember(label, announce, told, min, max) { Modifier.semantics { if (label.isNotEmpty()) contentDescription = label; if (announce) progressBarRangeInfo = ProgressBarRangeInfo(told, min..maxOf(max, min + .0001f)); setProgress { change(it.coerceIn(lo, hi)); true } } }
    val rail = tone.line2; val fill = tone.accL; val knob = tone.t1
    Canvas(modifier.fillMaxWidth().height(40.dp).onSizeChanged { w = it.width.coerceAtLeast(1) }
        .then(sem)
        .pointerInput(rtl) { detectTapGestures { start(); put(it.x); end() } }
        .draggable(rememberDraggableState { d -> x += d; put(x) }, Orientation.Horizontal, startDragImmediately = false, onDragStarted = { drag = true; x = it.x; start(); put(x) }, onDragStopped = { drag = false; end() })) {
        val k = if (max > min) ((value - min) / (max - min)).coerceIn(0f, 1f) else 0f; val y = size.height / 2; val px = size.width * (if (rtl) 1 - k else k)
        drawLine(rail, Offset(0f, y), Offset(size.width, y), 2.dp.toPx(), StrokeCap.Round)
        drawLine(fill, Offset(if (rtl) size.width else 0f, y), Offset(px, y), 2.5.dp.toPx(), StrokeCap.Round)
        val gw = 5.dp.toPx(); val gh = (16 + 5 * grip).dp.toPx(); drawRoundRect(knob, Offset((px - gw / 2).coerceIn(0f, size.width - gw), y - gh / 2), Size(gw, gh), CornerRadius(gw / 2))
    }
}
