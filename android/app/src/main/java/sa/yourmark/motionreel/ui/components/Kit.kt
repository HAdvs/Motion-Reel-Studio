package sa.yourmark.motionreel.ui.components

import android.text.format.DateUtils
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.ExperimentalComposeUiApi
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.testTagsAsResourceId
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.res.stringResource
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.ui.theme.InterFont
import sa.yourmark.motionreel.ui.theme.tone

/* ---------- text ---------- */
/** Keeps a number, ratio or file name in its own order inside an Arabic line. */
fun ltr(s: String) = "\u2066$s\u2069"

@Composable
fun Tx(s: String, modifier: Modifier = Modifier, size: TextUnit = 14.sp, weight: FontWeight = FontWeight.Normal, color: Color = tone.t1, lines: Int = Int.MAX_VALUE,
       align: TextAlign? = null, num: Boolean = false) {
    Text(s, modifier, color = color, fontSize = size, fontWeight = weight, maxLines = lines, overflow = TextOverflow.Ellipsis, textAlign = align ?: if (LocalLayoutDirection.current == LayoutDirection.Rtl) TextAlign.Right else TextAlign.Left,
        fontFamily = if (num) InterFont else LocalTextStyle.current.fontFamily, lineHeight = (size.value * 1.5f).sp)
}
@Composable fun Title(s: String, modifier: Modifier = Modifier) = Tx(s, modifier, 24.sp, FontWeight.SemiBold)
@Composable fun Note(s: String, modifier: Modifier = Modifier) = Tx(s, modifier, 12.sp, color = tone.t3)

/* ---------- touch ---------- */
/** Presses in slightly instead of rippling. */
fun Modifier.press(label: String? = null, enabled: Boolean = true, role: Role = Role.Button, scale: Float = .96f, onClick: () -> Unit): Modifier = composed {
    val src = remember { MutableInteractionSource() }
    val down by src.collectIsPressedAsState()
    val k by animateFloatAsState(if (down) scale else 1f, spring(dampingRatio = .7f, stiffness = 900f), label = "press")
    this.graphicsLayer { scaleX = k; scaleY = k }.clickable(src, null, enabled, label, role, onClick)
        .then(if (label != null) Modifier.semantics { contentDescription = label } else Modifier)
}

fun Modifier.lift(shape: Shape, on: Boolean = true, e: Dp = 10.dp): Modifier =
    if (on) shadow(e, shape, clip = false, ambientColor = Color(0x12000000), spotColor = Color(0x1C000000)) else this

/* ---------- surfaces ---------- */
@Composable
fun Panel(modifier: Modifier = Modifier, radius: Dp = 16.dp, pad: Dp = 14.dp, lift: Boolean = true, color: Color = tone.panel, onClick: (() -> Unit)? = null, content: @Composable BoxScope.() -> Unit) {
    val sh = RoundedCornerShape(radius)
    Box((if (onClick != null) modifier.press(onClick = onClick, scale = .985f) else modifier).lift(sh, lift && !tone.dark).clip(sh).background(color).padding(pad), content = content)
}

/** A white square button that floats on the grey ground, as in the tool's top bar. */
@Composable
fun FloatBtn(icon: ImageVector, label: String, modifier: Modifier = Modifier, size: Dp = 42.dp, tint: Color = tone.t1, bg: Color = tone.panel, enabled: Boolean = true, onClick: () -> Unit) {
    val sh = RoundedCornerShape(12.dp)
    Box(modifier.size(size).press(label, enabled, onClick = onClick).lift(sh, !tone.dark, 6.dp).clip(sh).background(bg), contentAlignment = Alignment.Center) {
        Icon(icon, null, tint = if (enabled) tint else tone.line2, modifier = Modifier.size(size * .5f))
    }
}

@Composable
fun PlainBtn(icon: ImageVector, label: String, modifier: Modifier = Modifier, size: Dp = 40.dp, icon2: Dp = 21.dp, tint: Color = tone.t1, enabled: Boolean = true, onClick: () -> Unit) {
    Box(modifier.size(size).press(label, enabled, onClick = onClick), contentAlignment = Alignment.Center) { Icon(icon, null, tint = if (enabled) tint else tone.line2, modifier = Modifier.size(icon2)) }
}

/** Soft sits on a white panel, Soft2 on the grey ground. */
enum class Kind { Primary, Soft, Soft2, Ghost, Danger }

@Composable
fun Btn(text: String, modifier: Modifier = Modifier, kind: Kind = Kind.Primary, icon: ImageVector? = null, enabled: Boolean = true, busy: Boolean = false, height: Dp = 48.dp, onClick: () -> Unit) {
    val bg = when (kind) { Kind.Primary -> tone.acc; Kind.Soft -> tone.canvas; Kind.Soft2 -> tone.panel; else -> Color.Transparent }
    val fg = when (kind) { Kind.Primary -> tone.accT; Kind.Danger -> tone.bad; else -> tone.t1 }
    val sh = RoundedCornerShape(13.dp)
    Row(modifier.height(height).press(text, enabled && !busy, scale = .97f, onClick = onClick).clip(sh).background(bg).graphicsLayer { alpha = if (enabled) 1f else .45f }.padding(horizontal = 16.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.Center) {
        if (busy) { Spinner(fg, 18.dp); Spacer(Modifier.width(10.dp)) } else if (icon != null) { Icon(icon, null, tint = fg, modifier = Modifier.size(19.dp)); Spacer(Modifier.width(8.dp)) }
        Tx(text, size = 14.sp, weight = FontWeight.Medium, color = fg, lines = 1)
    }
}

@Composable
fun Spinner(color: Color = tone.t2, size: Dp = 20.dp) {
    val a by rememberInfiniteTransition(label = "spin").animateFloat(0f, 360f, infiniteRepeatable(tween(900, easing = LinearEasing), RepeatMode.Restart), label = "a")
    androidx.compose.foundation.Canvas(Modifier.size(size).graphicsLayer { rotationZ = a }) {
        drawArc(color.copy(alpha = .22f), 0f, 360f, false, style = androidx.compose.ui.graphics.drawscope.Stroke(2.dp.toPx()))
        drawArc(color, 0f, 90f, false, style = androidx.compose.ui.graphics.drawscope.Stroke(2.dp.toPx(), cap = androidx.compose.ui.graphics.StrokeCap.Round))
    }
}

/* ---------- choices ---------- */
/** The tool's segmented control: a grey tray with a darker chip on the chosen item. */
@Composable
fun <K> Seg(items: List<Pair<K, String>>, value: K?, modifier: Modifier = Modifier, height: Dp = 38.dp, tray: Color = tone.canvas, onPick: (K) -> Unit) {
    Row(modifier.fillMaxWidth().height(height).clip(RoundedCornerShape(11.dp)).background(tray).padding(3.dp), horizontalArrangement = Arrangement.spacedBy(2.dp)) {
        items.forEach { (k, l) ->
            val on = k == value
            val bg by animateColorAsState(if (on) tone.track else Color.Transparent, tween(180), label = "seg")
            Box(Modifier.weight(1f).height(height - 6.dp).press(l, scale = .97f) { onPick(k) }.semantics { selected = on; role = Role.Tab }.clip(RoundedCornerShape(9.dp)).background(bg).padding(horizontal = 6.dp), contentAlignment = Alignment.Center) {
                Tx(l, size = 13.sp, weight = FontWeight.Medium, color = if (on) tone.t1 else tone.t3, lines = 1)
            }
        }
    }
}

@Composable
fun Chip(text: String, on: Boolean, modifier: Modifier = Modifier, count: Int? = null, ground: Boolean = false, onClick: () -> Unit) {
    val bg by animateColorAsState(when { on && ground -> tone.panel; on -> tone.track; ground -> Color.Transparent; else -> tone.canvas }, tween(180), label = "chip")
    val sh = RoundedCornerShape(11.dp)
    Row(modifier.defaultMinSize(minHeight = 36.dp).press(text, scale = .96f, onClick = onClick).semantics { selected = on }.lift(sh, on && ground && !tone.dark, 5.dp).clip(sh).background(bg).padding(horizontal = 13.dp, vertical = 7.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        Tx(text, size = 13.sp, weight = FontWeight.Medium, color = if (on) tone.t1 else tone.t3, lines = 1)
        if (count != null && on) Tx("$count", size = 11.sp, color = tone.t3, num = true)
    }
}

@Composable
fun Toggle(on: Boolean, label: String? = null, onChange: (Boolean) -> Unit) {
    val bg by animateColorAsState(if (on) tone.accL else tone.track, tween(200), label = "tg")
    val x by animateDpAsState(if (on) 20.dp else 2.dp, spring(dampingRatio = .75f, stiffness = 700f), label = "tx")
    Box(Modifier.size(46.dp, 28.dp).press(label, role = Role.Switch, scale = .95f) { onChange(!on) }.semantics { selected = on }.clip(CircleShape).background(bg)) {
        Box(Modifier.offset(x = x, y = 2.dp).size(24.dp).lift(CircleShape, true, 3.dp).clip(CircleShape).background(Color.White))
    }
}

/* ---------- typing ---------- */
@Composable
fun Field(value: String, onChange: (String) -> Unit, modifier: Modifier = Modifier, hint: String = "", icon: ImageVector? = null, password: Boolean = false, keyboard: KeyboardType = KeyboardType.Text,
          bg: Color = tone.canvas, height: Dp = 46.dp, clear: Boolean = false, ime: ImeAction = ImeAction.Done, onDone: () -> Unit = {}) {
    val src = remember { MutableInteractionSource() }
    val focus by src.collectIsFocusedAsState()
    val bd by animateColorAsState(if (focus) tone.accL.copy(alpha = .55f) else Color.Transparent, label = "bd")
    val sh = RoundedCornerShape(12.dp)
    BasicTextField(value, onChange, modifier.fillMaxWidth(), singleLine = true, interactionSource = src, cursorBrush = SolidColor(tone.accL),
        textStyle = LocalTextStyle.current.copy(color = tone.t1, fontSize = 15.sp, textAlign = if (LocalLayoutDirection.current == LayoutDirection.Rtl) TextAlign.Right else TextAlign.Left), visualTransformation = if (password) PasswordVisualTransformation() else VisualTransformation.None,
        keyboardOptions = KeyboardOptions(keyboardType = if (password && keyboard == KeyboardType.Text) KeyboardType.Password else keyboard, imeAction = ime),
        keyboardActions = KeyboardActions(onDone = { onDone(); defaultKeyboardAction(ImeAction.Done) }),
        decorationBox = { inner ->
            Row(Modifier.height(height).clip(sh).background(bg).border(1.2.dp, bd, sh).padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically) {
                if (icon != null) { Icon(icon, null, tint = tone.t3, modifier = Modifier.size(19.dp)); Spacer(Modifier.width(10.dp)) }
                Box(Modifier.weight(1f), propagateMinConstraints = true) { if (value.isEmpty()) Tx(hint, size = 14.sp, color = tone.t3, lines = 1); inner() }
                if (clear && value.isNotEmpty()) PlainBtn(Ico.Close, "×", size = 30.dp, icon2 = 16.dp, tint = tone.t3) { onChange("") }
            }
        })
}

/* ---------- lists ---------- */
@Composable
fun Caption(text: String, modifier: Modifier = Modifier) = Tx(text, modifier.padding(start = 4.dp, end = 4.dp, bottom = 8.dp), 12.sp, FontWeight.Medium, tone.t3)

/** Rows that share one white panel, split by hairlines. */
@Composable
fun Group(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) = Panel(modifier.fillMaxWidth(), pad = 0.dp) { Column(Modifier.fillMaxWidth(), content = content) }

@Composable fun Hair() = Box(Modifier.fillMaxWidth().padding(horizontal = 16.dp).height(1.dp).background(tone.line))

@Composable
fun Line(title: String, sub: String? = null, icon: ImageVector? = null, tint: Color = tone.t1, value: String? = null, arrow: Boolean = false, onClick: (() -> Unit)? = null, trailing: @Composable (RowScope.() -> Unit)? = null) {
    Row((if (onClick != null) Modifier.press(title, scale = .985f, onClick = onClick) else Modifier).fillMaxWidth().defaultMinSize(minHeight = 54.dp).padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
        if (icon != null) { Icon(icon, null, tint = if (tint == tone.t1) tone.t2 else tint, modifier = Modifier.size(21.dp)); Spacer(Modifier.width(14.dp)) }
        Column(Modifier.weight(1f)) { Tx(title, size = 14.sp, weight = FontWeight.Medium, color = tint); if (!sub.isNullOrBlank()) Tx(sub, size = 12.sp, color = tone.t3) }
        if (value != null) Tx(value, Modifier.padding(start = 10.dp), 13.sp, color = tone.t3, lines = 1)
        trailing?.invoke(this)
        if (arrow) Icon(Ico.Next, null, tint = tone.t3, modifier = Modifier.padding(start = 6.dp).size(16.dp))
    }
}

/* ---------- sheets ---------- */
@OptIn(ExperimentalMaterial3Api::class, ExperimentalComposeUiApi::class)
@Composable
fun Sheet(onClose: () -> Unit, title: String? = null, full: Boolean = false, scrim: Color = Color(0x66000000), content: @Composable ColumnScope.() -> Unit) {
    ModalBottomSheet(onClose, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true), containerColor = tone.panel, contentColor = tone.t1, tonalElevation = 0.dp, scrimColor = scrim,
        shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp), contentWindowInsets = { WindowInsets(0, 0, 0, 0) },
        dragHandle = { Box(Modifier.fillMaxWidth().padding(top = 10.dp, bottom = 6.dp), contentAlignment = Alignment.Center) { Box(Modifier.size(36.dp, 4.dp).clip(CircleShape).background(tone.line2)) } }) {
        Column(Modifier.fillMaxWidth().semantics { testTagsAsResourceId = true }.navigationBarsPadding().padding(bottom = 14.dp)) {
            if (title != null) Tx(title, Modifier.padding(horizontal = 20.dp, vertical = 8.dp), 17.sp, FontWeight.SemiBold)
            content()
        }
    }
}

/** A short question with two answers. */
@Composable
fun Ask(title: String, body: String?, yes: String, no: String, danger: Boolean = false, onNo: () -> Unit, onYes: () -> Unit) = Sheet(onNo) {
    Column(Modifier.padding(horizontal = 20.dp)) {
        Tx(title, Modifier.padding(top = 6.dp), 18.sp, FontWeight.SemiBold)
        if (body != null) Tx(body, Modifier.padding(top = 6.dp), 14.sp, color = tone.t2)
        Row(Modifier.padding(top = 20.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Btn(no, Modifier.weight(1f), Kind.Soft, onClick = onNo)
            Box(Modifier.weight(1f)) { if (danger) Row(Modifier.fillMaxWidth().height(48.dp).press(yes, onClick = onYes).clip(RoundedCornerShape(13.dp)).background(tone.bad.copy(alpha = .12f)), Arrangement.Center, Alignment.CenterVertically) { Tx(yes, weight = FontWeight.Medium, color = tone.bad) } else Btn(yes, Modifier.fillMaxWidth(), onClick = onYes) }
        }
    }
}

/** Edits one line of text in a sheet. */
@Composable
fun AskText(title: String, value: String, ok: String, onClose: () -> Unit, onOk: (String) -> Unit) = Sheet(onClose, title) {
    var v by remember { mutableStateOf(value) }
    val fr = remember { androidx.compose.ui.focus.FocusRequester() }
    androidx.compose.runtime.LaunchedEffect(Unit) { kotlinx.coroutines.delay(260); runCatching { fr.requestFocus() } }
    Column(Modifier.padding(horizontal = 20.dp).imePadding(), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Field(v, { v = it }, Modifier.focusRequester(fr), height = 50.dp, clear = true, onDone = { onOk(v) })
        Btn(ok, Modifier.fillMaxWidth()) { onOk(v) }
    }
}

@Composable
fun Dot(c: Color, size: Dp = 8.dp, pulse: Boolean = false) {
    val a by rememberInfiniteTransition(label = "dot").animateFloat(1f, if (pulse) .3f else 1f, infiniteRepeatable(tween(700), RepeatMode.Reverse), label = "a")
    Box(Modifier.size(size).graphicsLayer { alpha = a }.clip(CircleShape).background(c))
}

@Composable
fun ago(t: Long): String = if (t <= 0) "—" else if (System.currentTimeMillis() - t < 60_000) stringResource(R.string.now) else DateUtils.getRelativeTimeSpanString(t, System.currentTimeMillis(), DateUtils.MINUTE_IN_MILLIS).toString().map { if (it in '٠'..'٩') '0' + (it - '٠') else it }.joinToString("")

fun bytes(b: Long): String = when {
    b >= 1L shl 30 -> "%.1f GB".format(java.util.Locale.US, b / (1L shl 30).toDouble())
    b >= 1L shl 20 -> "%.1f MB".format(java.util.Locale.US, b / (1L shl 20).toDouble())
    b >= 1L shl 10 -> "%.0f KB".format(java.util.Locale.US, b / 1024.0)
    else -> "$b B"
}
