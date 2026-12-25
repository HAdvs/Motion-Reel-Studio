package sa.yourmark.motionreel.ui.editor

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.conflate
import kotlinx.coroutines.flow.drop
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.engine.Engine
import sa.yourmark.motionreel.engine.Node
import sa.yourmark.motionreel.engine.Opt
import sa.yourmark.motionreel.engine.Sec
import sa.yourmark.motionreel.ui.components.Btn
import sa.yourmark.motionreel.ui.components.Chip
import sa.yourmark.motionreel.ui.components.Field
import sa.yourmark.motionreel.ui.components.Ico
import sa.yourmark.motionreel.ui.components.Kind
import sa.yourmark.motionreel.ui.components.Line
import sa.yourmark.motionreel.ui.components.PlainBtn
import sa.yourmark.motionreel.ui.components.Seg
import sa.yourmark.motionreel.ui.components.Sheet
import sa.yourmark.motionreel.ui.components.ThinSlider
import sa.yourmark.motionreel.ui.components.Toggle
import sa.yourmark.motionreel.ui.components.Tx
import sa.yourmark.motionreel.ui.components.ltr
import sa.yourmark.motionreel.ui.components.press
import sa.yourmark.motionreel.ui.theme.tone
import android.graphics.Color as AColor

private val LABEL = 116.dp

/** One foldable group of controls. */
@Composable
fun SectionBlock(e: Engine, s: Sec) {
    val turn by animateFloatAsState(if (s.open) 0f else 90f, label = "chev")
    Column(Modifier.fillMaxWidth()) {
        Row(Modifier.fillMaxWidth().press(s.t, scale = .99f) { e.fold(s.k, !s.open) }.height(46.dp).padding(horizontal = 18.dp), verticalAlignment = Alignment.CenterVertically) {
            Tx(s.t, Modifier.weight(1f), 14.sp, FontWeight.SemiBold); Icon(Ico.Down, null, tint = tone.t3, modifier = Modifier.size(17.dp).graphicsLayer { rotationZ = turn })
        }
        AnimatedVisibility(s.open) { Column(Modifier.fillMaxWidth().padding(start = 18.dp, end = 18.dp, bottom = 14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) { s.n.forEach { NodeView(e, it) } } }
    }
}

@Composable
private fun Labeled(n: Node, content: @Composable () -> Unit) = Row(Modifier.fillMaxWidth().defaultMinSize(minHeight = 40.dp), verticalAlignment = Alignment.CenterVertically) {
    if (n.l.isNotEmpty()) Tx(n.l, Modifier.width(LABEL).padding(end = 10.dp), 13.sp, color = tone.t2, lines = 2)
    Box(Modifier.weight(1f)) { content() }
}

/** Draws one engine control with the app's own widgets. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun NodeView(e: Engine, n: Node) {
    val picks = LocalPicks.current
    when (n.y) {
        "range" -> RangeRow(e, n)
        "toggle" -> Row(Modifier.fillMaxWidth().defaultMinSize(minHeight = 40.dp), verticalAlignment = Alignment.CenterVertically) { Tx(n.l, Modifier.weight(1f).padding(end = 12.dp), 13.sp, color = tone.t2); Toggle(n.on, n.l) { e.click(if (it) n.r else n.x) } }
        "check" -> Row(Modifier.fillMaxWidth().defaultMinSize(minHeight = 40.dp), verticalAlignment = Alignment.CenterVertically) { Tx(n.l, Modifier.weight(1f).padding(end = 12.dp), 13.sp, color = tone.t2); Toggle(n.on, n.l) { e.check(n.r, it) } }
        "seg" -> if (n.l.isEmpty()) Seg(n.o.map { it.r to it.l }, n.o.firstOrNull { it.on }?.r) { e.click(it) } else Labeled(n) { Seg(n.o.map { it.r to it.l }, n.o.firstOrNull { it.on }?.r) { e.click(it) } }
        "chips" -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) { if (n.l.isNotEmpty()) Tx(n.l, size = 13.sp, color = tone.t2)
            FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) { n.o.forEach { o -> Chip(if (o.l.firstOrNull()?.isDigit() == true) ltr(o.l) else o.l, o.on) { e.click(o.r) } } } }
        "acts" -> Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) { n.o.forEach { o -> Chip(o.l, o.on) { e.click(o.r) } } }
        "select" -> SelectRow(e, n)
        "text" -> TextRow(e, n)
        "color" -> ColorRow(e, n)
        "sw" -> Swatches(n.o.map { it.c }, n.o.firstOrNull { it.on }?.c) { c -> n.o.firstOrNull { it.c == c }?.let { e.click(it.r) } }
        "ratio" -> Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) { n.o.forEach { o -> RatioCell(o, Modifier.weight(1f)) { e.click(o.r) } } }
        "file" -> Row(Modifier.fillMaxWidth().defaultMinSize(minHeight = 42.dp), verticalAlignment = Alignment.CenterVertically) {
            Tx(n.l, Modifier.weight(1f).padding(end = 10.dp), 13.sp, color = tone.t2, lines = 2)
            n.thumb?.let { Image(it, null, Modifier.padding(end = 8.dp).size(48.dp, 36.dp).clip(RoundedCornerShape(8.dp)).background(tone.canvas), contentScale = ContentScale.Fit) }
            if (n.x.isNotEmpty()) PlainBtn(Ico.Close, stringResource(R.string.remove), size = 34.dp, icon2 = 16.dp, tint = tone.t3) { e.click(n.x) }
            Btn(n.b.ifEmpty { stringResource(R.string.choose) }, kind = if (n.main) Kind.Primary else Kind.Soft, height = 38.dp) { picks.byAccept(n.acc, n.multi) { e.files(n.r, it) } }
        }
        "logo" -> Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            val pale = remember(n.thumb) { n.thumb?.let(::isPale) == true }
            Box(Modifier.size(84.dp, 56.dp).clip(RoundedCornerShape(12.dp)).background(if (pale) Color(0xFF17181B) else if (tone.dark) Color(0xFFF4F5F6) else tone.canvas), contentAlignment = Alignment.Center) { n.thumb?.let { Image(it, null, Modifier.padding(8.dp), contentScale = ContentScale.Fit) } ?: Icon(Ico.Mark, null, tint = tone.t3) }
            Tx(n.l, Modifier.weight(1f).padding(horizontal = 12.dp), 13.sp, FontWeight.Medium, lines = 2)
            if (n.x.isNotEmpty()) PlainBtn(Ico.Close, stringResource(R.string.remove), size = 34.dp, icon2 = 16.dp, tint = tone.t3) { e.click(n.x) }
            Btn(n.b, height = 40.dp) { picks.file(arrayOf("image/*"), false) { e.files(n.r, it) } }
        }
        "btn" -> Btn((if (n.l.isNotEmpty() && n.l != n.b) n.l + " — " else "") + n.b, Modifier.fillMaxWidth(), if (n.main) Kind.Primary else Kind.Soft, height = 42.dp) { e.click(n.r) }
        "btns" -> Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { n.o.forEach { o -> Btn(o.l, Modifier.weight(1f), if (o.acc) Kind.Primary else Kind.Soft, height = 42.dp) { e.click(o.r) } } }
        "link" -> Tx(n.b.ifEmpty { n.l }, Modifier.press(n.b) { e.click(n.r) }.padding(vertical = 6.dp), 13.sp, FontWeight.Medium, tone.accL)
        "head" -> Row(Modifier.fillMaxWidth().padding(top = 6.dp), verticalAlignment = Alignment.CenterVertically) { Tx(n.l, Modifier.weight(1f), 13.sp, FontWeight.SemiBold); if (n.r.isNotEmpty()) PlainBtn(Ico.Trash, stringResource(R.string.delete), size = 32.dp, icon2 = 17.dp, tint = tone.t3) { e.click(n.r) } }
        "note" -> Tx(n.l, size = 12.sp, color = tone.t3)
        "snd" -> Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(tone.canvas).padding(horizontal = 12.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) { Icon(Ico.Music, null, tint = tone.t2, modifier = Modifier.size(18.dp)); Tx(n.l, Modifier.weight(1f).padding(horizontal = 10.dp), 13.sp, FontWeight.Medium, lines = 1); Tx(n.tx, size = 12.sp, color = tone.t3, num = true) }
        "sug" -> Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) { Tx(n.l, Modifier.weight(1f).padding(end = 10.dp), 13.sp, color = tone.t2); Btn(n.b, height = 38.dp) { e.click(n.r) } }
        "libs" -> Column(verticalArrangement = Arrangement.spacedBy(6.dp)) { n.o.chunked(2).forEach { r -> Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) { r.forEach { o -> SoundCell(o, Modifier.weight(1f)) { e.click(o.r) } }; if (r.size == 1) Box(Modifier.weight(1f)) } } }
        "stats" -> Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) { n.o.forEach { o -> Column(Modifier.weight(1f).clip(RoundedCornerShape(11.dp)).background(tone.canvas).padding(8.dp), horizontalAlignment = Alignment.CenterHorizontally) { Tx(o.v, size = 16.sp, weight = FontWeight.SemiBold, num = true); Tx(o.l, size = 10.sp, color = tone.t3, lines = 1) } } }
        "scenes" -> Column(verticalArrangement = Arrangement.spacedBy(6.dp)) { n.o.forEachIndexed { i, o -> SceneRow(e, i, o) } }
        "boards" -> Column(verticalArrangement = Arrangement.spacedBy(6.dp)) { n.o.forEach { o -> Row(Modifier.fillMaxWidth().press(o.l, scale = .985f) { e.click(o.r) }.clip(RoundedCornerShape(12.dp)).background(if (o.sg) tone.track else tone.canvas).padding(horizontal = 12.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            Tx(o.l.substringAfter("/ "), Modifier.weight(1f), 13.sp, FontWeight.Medium, lines = 1); PlainBtn(Ico.Up, "↑", size = 32.dp, icon2 = 17.dp, tint = tone.t2) { o.acts["up"]?.let(e::click) }; PlainBtn(Ico.Down, "↓", size = 32.dp, icon2 = 17.dp, tint = tone.t2) { o.acts["dn"]?.let(e::click) }; Box(Modifier.width(8.dp)); Toggle(o.on, o.l) { o.acts["t"]?.let(e::click) } } } }
        "fonts" -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) { n.o.forEach { f -> Column { Tx(f.l, size = 13.sp, weight = FontWeight.Medium); FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) { f.sub.forEach { w -> Chip(w.l + "  ×", false) { e.click(w.r) } } } } } }
        "imgs" -> Unit
    }
}

/** Sends the newest value at most every 40 ms while a finger is moving. */
@Composable
fun Throttled(value: () -> Any, send: (Any) -> Unit) { val go by rememberUpdatedState(send); LaunchedEffect(Unit) { snapshotFlow(value).drop(1).conflate().collect { go(it); delay(40) } } }

@Composable
private fun RangeRow(e: Engine, n: Node) {
    var v by remember(n.r) { mutableFloatStateOf(n.num) }; var held by remember(n.r) { mutableStateOf(false) }
    LaunchedEffect(n.num, held) { if (!held) { delay(400); v = n.num } }
    Throttled({ v }) { if (held || it != n.num) e.input(n.r, trim(it as Float)) }
    Row(Modifier.fillMaxWidth().height(40.dp), verticalAlignment = Alignment.CenterVertically) {
        Tx(n.l, Modifier.width(LABEL).padding(end = 10.dp), 13.sp, color = tone.t2, lines = 2)
        ThinSlider(v, n.min, n.max, n.st, Modifier.weight(1f), n.l, true, { held = true }, { held = false }) { v = it }
        Tx(ltr(if (held) trim(v) else n.tx), Modifier.padding(start = 12.dp).widthIn(min = 40.dp), 12.sp, FontWeight.Medium, num = true, lines = 1)
    }
}
private fun trim(f: Float): String = "%.3f".format(java.util.Locale.US, f).trimEnd('0').trimEnd('.')

@Composable
private fun SelectRow(e: Engine, n: Node) {
    var open by remember { mutableStateOf(false) }; val cur = n.o.firstOrNull { it.r == n.v }
    Labeled(n) {
        if (n.o.size in 2..4 && n.o.sumOf { it.l.length } <= 24) Seg(n.o.map { it.r to it.l }, n.v) { e.input(n.r, it) }
        else Row(Modifier.fillMaxWidth().press(n.l + " " + (cur?.l ?: ""), scale = .98f) { open = true }.height(40.dp).clip(RoundedCornerShape(11.dp)).background(tone.canvas).padding(horizontal = 13.dp), verticalAlignment = Alignment.CenterVertically) {
            Tx(cur?.l ?: "", Modifier.weight(1f), 13.sp, FontWeight.Medium, lines = 1); Icon(Ico.Down, null, tint = tone.t3, modifier = Modifier.size(15.dp))
        }
    }
    if (open) Sheet({ open = false }, n.l) { LazyColumn(Modifier.heightIn(max = 440.dp)) { items(n.o) { o -> Line(o.l, tint = tone.t1, onClick = { e.input(n.r, o.r); open = false }) { if (o.r == n.v) Icon(Ico.Check, null, tint = tone.accL, modifier = Modifier.size(19.dp)) } } } }
}

@Composable
private fun TextRow(e: Engine, n: Node) {
    var v by remember(n.r) { mutableStateOf(n.v) }; var sent by remember(n.r) { mutableStateOf(n.v) }; var at by remember(n.r) { mutableLongStateOf(0L) }
    /* an echo of what was just typed must not overwrite what is being typed now */
    LaunchedEffect(n.v) { if (n.v != sent && System.currentTimeMillis() - at > 900) { v = n.v; sent = n.v } }
    LaunchedEffect(n.r) { snapshotFlow { v }.collectLatest { if (it != sent) { delay(140); sent = it; e.input(n.r, it) } } }
    Column { Row { Tx(n.l, size = 12.sp, color = tone.t2); if (n.hint.isNotEmpty()) Tx("  " + n.hint, size = 12.sp, color = tone.t3, lines = 1) }; Field(v, { v = it; at = System.currentTimeMillis() }, Modifier.padding(top = 5.dp), n.ph, height = 44.dp) }
}

@Composable
private fun RatioCell(o: Opt, modifier: Modifier, onClick: () -> Unit) {
    val k = 20f / maxOf(o.w, o.h)
    Column(modifier.press(o.l, onClick = onClick).height(62.dp).clip(RoundedCornerShape(12.dp)).background(if (o.on) tone.track else tone.canvas), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
        Box(Modifier.height(24.dp), contentAlignment = Alignment.Center) { Box(Modifier.size((o.w * k).dp, (o.h * k).dp).clip(RoundedCornerShape(3.dp)).then(if (o.on) Modifier.background(tone.t1) else Modifier.border(1.4.dp, tone.t3, RoundedCornerShape(3.dp)))) }
        Tx(ltr(o.l), Modifier.padding(top = 3.dp), 11.sp, FontWeight.Medium, if (o.on) tone.t1 else tone.t3, num = true)
    }
}

@Composable
private fun SoundCell(o: Opt, modifier: Modifier, onClick: () -> Unit) = Row(modifier.press(o.l, scale = .97f, onClick = onClick).clip(RoundedCornerShape(12.dp)).background(if (o.on) tone.track else tone.canvas).padding(horizontal = 12.dp, vertical = 9.dp), verticalAlignment = Alignment.CenterVertically) {
    Column(Modifier.weight(1f)) { Tx(o.l, size = 13.sp, weight = FontWeight.Medium, lines = 1); Tx(o.s.ifEmpty { " " }, size = 11.sp, color = tone.t3, lines = 1) }
    if (o.on) Icon(Ico.Check, null, tint = tone.accL, modifier = Modifier.size(17.dp))
}

@Composable
private fun SceneRow(e: Engine, i: Int, o: Opt) = Row(Modifier.fillMaxWidth().press(o.l, scale = .985f) { e.click(o.r) }.clip(RoundedCornerShape(12.dp)).background(if (o.on) tone.track else tone.canvas).padding(start = 12.dp, top = 4.dp, bottom = 4.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
    Tx("${i + 1}", Modifier.width(20.dp), 12.sp, FontWeight.SemiBold, tone.t3, num = true); Tx(o.l, Modifier.weight(1f), 13.sp, FontWeight.Medium, lines = 1); Tx(o.s, Modifier.padding(horizontal = 4.dp), 11.sp, color = tone.t3, num = true)
    listOf("up" to Ico.Up, "down" to Ico.Down, "dup" to Ico.Copy, "del" to Ico.Trash).forEach { (k, ic) -> PlainBtn(ic, k, size = 32.dp, icon2 = 16.dp, tint = tone.t2) { o.acts[k]?.let(e::click) } }
}

/** A light logo needs a dark tile behind it. */
private fun isPale(b: ImageBitmap): Boolean { val a = b.asAndroidBitmap(); var sum = 0.0; var n = 0; val sx = (a.width / 24).coerceAtLeast(1); val sy = (a.height / 24).coerceAtLeast(1)
    for (y in 0 until a.height step sy) for (x in 0 until a.width step sx) { val p = a.getPixel(x, y); if (AColor.alpha(p) > 120) { sum += .3 * AColor.red(p) + .59 * AColor.green(p) + .11 * AColor.blue(p); n++ } }
    return n > 0 && sum / n > 165 }

/* ---------- colour ---------- */
fun parseHex(s: String): Color? = runCatching { Color(AColor.parseColor(if (s.startsWith("#")) s else "#$s")) }.getOrNull()
fun hex(c: Color): String = "#%06x".format(c.toArgb() and 0xFFFFFF)

@Composable
private fun ColorRow(e: Engine, n: Node) {
    var open by remember { mutableStateOf(false) }
    Row(Modifier.fillMaxWidth().press(n.l + " " + n.v, scale = .985f) { open = true }.height(42.dp), verticalAlignment = Alignment.CenterVertically) {
        Tx(n.l, Modifier.weight(1f), 13.sp, color = tone.t2, lines = 1); Tx(ltr(n.tx.ifEmpty { n.v }.lowercase()), Modifier.padding(horizontal = 10.dp), 12.sp, color = tone.t3, num = true)
        Box(Modifier.size(30.dp).clip(RoundedCornerShape(9.dp)).background(parseHex(n.v) ?: tone.canvas).border(1.dp, tone.line2, RoundedCornerShape(9.dp)))
    }
    if (open) ColorSheet(n.l, n.v, { open = false }) { e.input(n.r, it) }
}

@Composable
fun Swatches(list: List<String>, on: String?, pick: (String) -> Unit) = Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(9.dp)) {
    list.forEach { c -> Box(Modifier.size(34.dp).press(c, scale = .9f) { pick(c) }.border(if (c == on) 2.dp else 0.dp, if (c == on) tone.accL else Color.Transparent, CircleShape).padding(if (c == on) 4.dp else 0.dp).clip(CircleShape).background(parseHex(c) ?: tone.canvas).border(1.dp, tone.line2, CircleShape)) }
}

private val QUICK = listOf("#000000", "#ffffff", "#f3efe7", "#e8e4dc", "#d8c3a5", "#1c2b4a", "#2f4a3a", "#5b1f2a", "#e9c9c4", "#c8e0ff", "#ff7a3d", "#2f6bf6")

@Composable
fun ColorSheet(title: String, value: String, onClose: () -> Unit, onPick: (String) -> Unit) = Sheet(onClose, title, scrim = Color(0x22000000)) {
    val hsv0 = remember { FloatArray(3).also { AColor.colorToHSV((parseHex(value) ?: Color.White).toArgb(), it) } }
    var h by remember { mutableFloatStateOf(hsv0[0]) }; var s by remember { mutableFloatStateOf(hsv0[1]) }; var b by remember { mutableFloatStateOf(hsv0[2]) }; var typed by remember { mutableStateOf(value.removePrefix("#")) }
    fun cur() = hex(Color(AColor.HSVToColor(floatArrayOf(h, s, b))))
    fun set(c: Color) { val a = FloatArray(3); AColor.colorToHSV(c.toArgb(), a); if (a[1] > 0f) h = a[0]; s = a[1]; b = a[2] }
    var out by remember { mutableStateOf(value) }
    Throttled({ out }) { onPick(it as String) }
    fun moved() { out = cur(); typed = out.removePrefix("#") }
    Column(Modifier.padding(horizontal = 20.dp).imePadding(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        val pure = Color(AColor.HSVToColor(floatArrayOf(h, 1f, 1f)))
        Canvas(Modifier.fillMaxWidth().height(180.dp).clip(RoundedCornerShape(16.dp)).pointerInput(Unit) { fun at(o: Offset) { s = (o.x / size.width).coerceIn(0f, 1f); b = 1 - (o.y / size.height).coerceIn(0f, 1f); moved() }; detectDragGestures({ at(it) }) { c, _ -> c.consume(); at(c.position) } }
            .pointerInput(Unit) { detectTapGestures { o -> s = (o.x / size.width).coerceIn(0f, 1f); b = 1 - (o.y / size.height).coerceIn(0f, 1f); moved() } }) {
            drawRect(Brush.horizontalGradient(listOf(Color.White, pure))); drawRect(Brush.verticalGradient(listOf(Color.Transparent, Color.Black)))
            val o = Offset(s * size.width, (1 - b) * size.height); drawCircle(Color.White, 11.dp.toPx(), o, style = Stroke(3.dp.toPx())); drawCircle(Color(0x44000000), 13.dp.toPx(), o, style = Stroke(1.dp.toPx()))
        }
        Canvas(Modifier.fillMaxWidth().height(26.dp).pointerInput(Unit) { fun at(x: Float) { h = (x / size.width).coerceIn(0f, 1f) * 359.9f; moved() }; detectDragGestures({ at(it.x) }) { c, _ -> c.consume(); at(c.position.x) } }.pointerInput(Unit) { detectTapGestures { h = (it.x / size.width).coerceIn(0f, 1f) * 359.9f; moved() } }) {
            val r = 7.dp.toPx(); drawRoundRect(Brush.horizontalGradient((0..6).map { Color(AColor.HSVToColor(floatArrayOf(it * 60f, 1f, 1f))) }), Offset(0f, size.height / 2 - r), Size(size.width, r * 2), CornerRadius(r))
            val x = (h / 360f * size.width).coerceIn(r, size.width - r); drawCircle(Color.White, 12.dp.toPx(), Offset(x, size.height / 2)); drawCircle(pure, 9.dp.toPx(), Offset(x, size.height / 2)); drawCircle(Color(0x33000000), 12.dp.toPx(), Offset(x, size.height / 2), style = Stroke(1.dp.toPx()))
        }
        Swatches(QUICK, out) { c -> parseHex(c)?.let { set(it); out = c; typed = c.removePrefix("#") } }
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Box(Modifier.size(46.dp).clip(RoundedCornerShape(12.dp)).background(parseHex(out) ?: Color.White).border(1.dp, tone.line2, RoundedCornerShape(12.dp)))
            Field(typed, { t -> val c = t.removePrefix("#").filter { it.isLetterOrDigit() }.take(6); typed = c; if (c.length == 6) parseHex(c)?.let { set(it); out = "#" + c.lowercase() } }, Modifier.weight(1f), "ffffff", keyboard = KeyboardType.Ascii)
            Btn(stringResource(R.string.done), onClick = onClose)
        }
    }
}
