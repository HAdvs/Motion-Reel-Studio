package sa.yourmark.motionreel.ui.editor

import android.app.Activity
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.isImeVisible
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LifecycleEventEffect
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.engine.Engine
import sa.yourmark.motionreel.engine.ExportState
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.Ask
import sa.yourmark.motionreel.ui.components.AskText
import sa.yourmark.motionreel.ui.components.Btn
import sa.yourmark.motionreel.ui.components.FloatBtn
import sa.yourmark.motionreel.ui.components.Hair
import sa.yourmark.motionreel.ui.components.Ico
import sa.yourmark.motionreel.ui.components.Kind
import sa.yourmark.motionreel.ui.components.Line
import sa.yourmark.motionreel.ui.components.PlainBtn
import sa.yourmark.motionreel.ui.components.Sheet
import sa.yourmark.motionreel.ui.components.Spinner
import sa.yourmark.motionreel.ui.components.TemplatePreview
import sa.yourmark.motionreel.ui.components.ThinSlider
import sa.yourmark.motionreel.ui.components.Tx
import sa.yourmark.motionreel.ui.components.lift
import sa.yourmark.motionreel.ui.components.ltr
import sa.yourmark.motionreel.ui.components.press
import sa.yourmark.motionreel.ui.theme.tone
import kotlin.math.roundToInt

private data class Tool(val key: String, val label: Int, val icon: ImageVector)
private val TOOLS = listOf(Tool("tpl", R.string.t_templates, Ico.Templates), Tool("media", R.string.t_media, Ico.Image), Tool("text", R.string.t_text, Ico.Text), Tool("color", R.string.t_color, Ico.Palette),
    Tool("logo", R.string.t_logo, Ico.Mark), Tool("scene", R.string.t_scene, Ico.Frame), Tool("motion", R.string.t_motion, Ico.Motion), Tool("sound", R.string.t_sound, Ico.Music))

/** The editor: artboard on the grey ground, one white desk below it with the tools. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun EditorScreen(st: AppState) {
    val e = st.engine; val act = LocalContext.current as Activity
    val s by e.state.collectAsState(); val opened by e.opened.collectAsState(); val gen by e.generation.collectAsState(); val sel by e.selected.collectAsState(); val edit by e.edit.collectAsState(); val sheet by e.sheet.collectAsState()
    val poster by st.opening.collectAsState(); val lib by st.library.data.collectAsState()
    var tool by remember { mutableStateOf<String?>(null) }; var exporting by remember { mutableStateOf(false) }; var menu by remember { mutableStateOf(false) }; var naming by remember { mutableStateOf(false) }; var resetting by remember { mutableStateOf(false) }
    /* a tablet on its side keeps the tools beside the artboard */
    val conf = LocalConfiguration.current; val wide = conf.screenWidthDp >= 840 && conf.screenWidthDp > conf.screenHeightDp
    val ime = WindowInsets.isImeVisible; val picks = rememberPicks()
    fun leave() { e.close(); st.back() }
    BackHandler { when { sel != null -> e.js("NAT.el('x')"); tool != null -> tool = null; else -> leave() } }
    LaunchedEffect(tool, opened) { val t = tool; if (opened && t != null && t != "tpl" && t != "media") e.tool(t) }
    LaunchedEffect(opened) { if (opened && poster.isEmpty()) tool = "scene" }
    LifecycleEventEffect(Lifecycle.Event.ON_PAUSE) { if (e.export.value !is ExportState.Running) e.js("NAT.play(false);NAT.save()") }
    DisposableEffect(Unit) { onDispose { e.detach() } }

    CompositionLocalProvider(LocalPicks provides picks) {
        Column(Modifier.fillMaxSize().statusBarsPadding().imePadding().testTag("editor")) {
            Row(Modifier.fillMaxWidth().padding(start = 14.dp, end = 14.dp, top = 8.dp, bottom = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                FloatBtn(Ico.Back, stringResource(R.string.back), onClick = ::leave)
                Column(Modifier.weight(1f).padding(horizontal = 12.dp).press(stringResource(R.string.project_menu), opened, scale = .98f) { menu = true }) {
                    Row(verticalAlignment = Alignment.CenterVertically) { Tx(s.name.ifBlank { s.title }.takeIf { opened } ?: lib.of(poster)?.name(st.language == "ar") ?: "", Modifier.weight(1f, false), 14.sp, FontWeight.SemiBold, lines = 1); Icon(Ico.Down, null, tint = tone.t3, modifier = Modifier.padding(start = 4.dp).size(13.dp)) }
                    Tx(if (opened) ltr(s.ratio) + "  ·  " + stringResource(R.string.seconds, "%.1f".format(java.util.Locale.US, s.seconds)) else " ", size = 11.sp, color = tone.t3, lines = 1)
                }
                PlainBtn(Ico.Undo, stringResource(R.string.undo), Modifier.testTag("undo"), enabled = s.undo) { e.js("NAT.undo()") }
                PlainBtn(Ico.Redo, stringResource(R.string.redo), enabled = s.redo) { e.js("NAT.redo()") }
                Btn(stringResource(R.string.export), Modifier.padding(start = 6.dp).testTag("export"), height = 42.dp, enabled = opened) { e.clearExport(); exporting = true }
            }
            val stage: @Composable (Modifier) -> Unit = { m ->
                Box(m.padding(horizontal = 14.dp, vertical = 6.dp), contentAlignment = Alignment.Center) {
                    key(gen) { AndroidView({ e.view(act) }, Modifier.fillMaxSize().testTag("artboard")) }
                    androidx.compose.animation.AnimatedVisibility(!opened, enter = fadeIn(tween(0)), exit = fadeOut(tween(320))) {
                        Box(Modifier.fillMaxSize().background(tone.app), contentAlignment = Alignment.Center) {
                            val t = lib.of(poster)
                            if (t != null) BoxWithConstraints(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { val r = t.w / t.h.toFloat(); TemplatePreview(t.id, "", st.library.hasPreview(t.id), Modifier.aspectRatio(r, maxWidth / maxHeight > r).clip(RoundedCornerShape(14.dp)), play = false, maxW = 720) }
                            Box(Modifier.size(52.dp).lift(RoundedCornerShape(16.dp), !tone.dark).clip(RoundedCornerShape(16.dp)).background(tone.panel), contentAlignment = Alignment.Center) { Spinner(tone.t1, 22.dp) }
                        }
                    }
                    androidx.compose.animation.AnimatedVisibility(opened && s.count == 0 && s.need != 0, enter = fadeIn(), exit = fadeOut()) { EmptyArt(e) }
                    androidx.compose.animation.AnimatedVisibility(sel != null, Modifier.align(Alignment.BottomCenter), enter = fadeIn() + slideInVertically { it / 2 }, exit = fadeOut() + slideOutVertically { it / 2 }) { ElementBar(e, sel?.text ?: "", sel?.image == true) }
                }
            }
            val strip: @Composable () -> Unit = {
                AnimatedVisibility(!ime, enter = expandVertically() + fadeIn(), exit = shrinkVertically() + fadeOut()) { Transport(st, s.playing, s.muted, s.logoOnly, s.fps) }
            }
            if (wide) Row(Modifier.weight(1f).fillMaxWidth()) {
                Column(Modifier.weight(1f).fillMaxHeight().navigationBarsPadding().padding(bottom = 8.dp)) { stage(Modifier.weight(1f).fillMaxWidth()); strip() }
                Desk(st, tool ?: "tpl", s.tools, ime, Modifier.width(400.dp).fillMaxHeight(), true) { tool = it }
            } else {
                stage(Modifier.weight(1f).fillMaxWidth()); strip()
                Desk(st, tool, s.tools, ime, Modifier.fillMaxWidth()) { tool = if (tool == it) null else it }
            }
        }
        if (exporting) ExportSheet(st) { exporting = false }
        sheet?.let { SheetEditor(e, it) }
        edit?.let { t -> AskText(stringResource(R.string.edit_text), t.text, stringResource(R.string.save), { e.clearEdit() }) { v -> e.js("NAT.elText(${e.q(t.key)},${e.q(v)},${e.q(t.orig)})"); e.clearEdit() } }
        if (naming) AskText(stringResource(R.string.rename), s.name, stringResource(R.string.save), { naming = false }) { n -> if (n.isNotBlank()) e.js("NAT.rename(${e.q(n.trim())})"); naming = false }
        if (menu) Sheet({ menu = false }, s.name.ifBlank { s.title }) {
            Line(stringResource(R.string.rename), icon = Ico.Edit, onClick = { menu = false; naming = true })
            Line(stringResource(R.string.save_file), stringResource(R.string.save_file_s), Ico.Download, onClick = { menu = false; e.exportProject(); exporting = true })
            Line(stringResource(R.string.reset_all), stringResource(R.string.reset_all_s), Ico.Reset, tone.bad, onClick = { menu = false; resetting = true })
        }
        if (resetting) Ask(stringResource(R.string.reset_all), stringResource(R.string.reset_all_b), stringResource(R.string.reset), stringResource(R.string.cancel), true, { resetting = false }) { resetting = false; e.js("NAT.reset()") }
    }
}

@Composable
private fun EmptyArt(e: Engine) {
    val picks = LocalPicks.current
    Column(Modifier.widthIn(max = 280.dp).clip(RoundedCornerShape(20.dp)).background(tone.panel).padding(22.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Icon(Ico.Image, null, tint = tone.t3, modifier = Modifier.size(30.dp)); Tx(stringResource(R.string.empty_t), Modifier.padding(top = 10.dp, bottom = 14.dp), 15.sp, FontWeight.SemiBold)
        Btn(stringResource(R.string.add_media), Modifier.fillMaxWidth(), icon = Ico.Plus) { picks.photo(true, true) { e.js("NAT.addMedia($it)") } }
        Btn(stringResource(R.string.use_samples), Modifier.fillMaxWidth().padding(top = 8.dp), Kind.Soft) { e.js("NAT.demo()") }
    }
}

/** Play, scrub, time and sound on one slim white strip. */
@Composable
private fun Transport(st: AppState, playing: Boolean, muted: Boolean, silent: Boolean, fps: Int) {
    val e = st.engine; val head by e.head.collectAsState(); var drag by remember { mutableStateOf(false) }; var v by remember { mutableFloatStateOf(0f) }; val sh = RoundedCornerShape(15.dp)
    Throttled({ v }) { if (drag) e.js("NAT.seek(${(it as Float).roundToInt()})") }
    val f = if (drag) v else head.f.toFloat(); val t = { x: Float -> "%.1f".format(java.util.Locale.US, x / fps.coerceAtLeast(1)) }
    Row(Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 4.dp).lift(sh, !tone.dark, 6.dp).clip(sh).background(tone.panel).height(48.dp).padding(horizontal = 6.dp), verticalAlignment = Alignment.CenterVertically) {
        PlainBtn(if (playing) Ico.Pause else Ico.Play, stringResource(if (playing) R.string.pause else R.string.play), Modifier.testTag("play"), icon2 = 22.dp) { e.js("NAT.play(${!playing})") }
        ThinSlider(f, 0f, (head.n - 1).coerceAtLeast(1).toFloat(), 1f, Modifier.weight(1f).padding(horizontal = 8.dp), stringResource(R.string.timeline), !playing, { v = head.f.toFloat(); drag = true }, { drag = false; e.js("NAT.seek(${v.roundToInt()})") }) { v = it }
        Tx(ltr("${t(f)} / ${t(head.n.toFloat())}"), remember(playing) { if (playing) Modifier.clearAndSetSemantics { } else Modifier }.padding(horizontal = 6.dp), 11.sp, color = tone.t2, num = true, lines = 1)
        if (!silent) PlainBtn(if (muted) Ico.Mute else Ico.Sound, stringResource(if (muted) R.string.unmute else R.string.mute), tint = if (muted) tone.t3 else tone.t1) { e.js("NAT.mute(${!muted})") }
    }
}

/** What can be done with the text or photo picked on the artboard. */
@Composable
private fun ElementBar(e: Engine, name: String, image: Boolean) {
    val sh = RoundedCornerShape(15.dp); fun a(x: String): () -> Unit = { e.js("NAT.el('$x')") }
    Row(Modifier.padding(bottom = 6.dp).lift(sh, true, 14.dp).clip(sh).background(tone.panel).padding(horizontal = 4.dp, vertical = 3.dp).horizontalScroll(rememberScrollState()), verticalAlignment = Alignment.CenterVertically) {
        Tx(name, Modifier.padding(horizontal = 10.dp).widthIn(max = 92.dp), 12.sp, FontWeight.Medium, tone.t2, 1)
        if (!image) PlainBtn(Ico.Edit, stringResource(R.string.edit_text), size = 38.dp, icon2 = 19.dp, onClick = a("ed"))
        PlainBtn(Ico.Smaller, stringResource(R.string.smaller), size = 38.dp, icon2 = 20.dp, onClick = a("sm")); PlainBtn(Ico.Bigger, stringResource(R.string.bigger), size = 38.dp, icon2 = 20.dp, onClick = a("bg"))
        PlainBtn(Ico.CenterH, stringResource(R.string.center_h), size = 38.dp, icon2 = 19.dp, onClick = a("ch")); PlainBtn(Ico.CenterV, stringResource(R.string.center_v), size = 38.dp, icon2 = 19.dp, onClick = a("cv"))
        PlainBtn(Ico.Reset, stringResource(R.string.reset), size = 38.dp, icon2 = 18.dp, onClick = a("rs")); PlainBtn(Ico.Check, stringResource(R.string.done), size = 38.dp, icon2 = 20.dp, tint = tone.accL, onClick = a("x"))
    }
}

/** The white desk: the open tool on top, the row of tools under it. */
@Composable
private fun Desk(st: AppState, tool: String?, available: Set<String>, ime: Boolean, modifier: Modifier, tall: Boolean = false, pick: (String) -> Unit) {
    val sh = if (tall) RoundedCornerShape(topStart = 22.dp) else RoundedCornerShape(topStart = 22.dp, topEnd = 22.dp); val h = (LocalConfiguration.current.screenHeightDp * .4f).coerceIn(250f, 430f)
    Column(modifier.padding(top = 6.dp).lift(sh, !tone.dark, 14.dp).clip(sh).background(tone.panel).navigationBarsPadding()) {
        AnimatedVisibility(tool != null, if (tall) Modifier.weight(1f) else Modifier, enter = expandVertically(tween(260), Alignment.Top) + fadeIn(), exit = shrinkVertically(tween(220), Alignment.Top) + fadeOut()) {
            var last by remember { mutableStateOf(tool ?: "tpl") }; if (tool != null) last = tool
            Column(if (tall) Modifier.fillMaxSize() else Modifier.fillMaxWidth().height((if (ime) 230f else h).dp)) {
                AnimatedContent(last, Modifier.weight(1f), transitionSpec = { fadeIn(tween(180)) togetherWith fadeOut(tween(110)) }, label = "tool") { t ->
                    when (t) { "tpl" -> TemplatesTool(st); "media" -> MediaTool(st); else -> PanelTool(st, t) }
                }
                Hair()
            }
        }
        AnimatedVisibility(!ime || tool == null) {
            Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(horizontal = 8.dp, vertical = 6.dp), horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                TOOLS.filter { it.key in listOf("tpl", "media") || available.isEmpty() || it.key in available }.forEach { t ->
                    val on = t.key == tool; val bg by animateColorAsState(if (on) tone.canvas else Color.Transparent, label = "tool"); val fg = if (on) tone.t1 else tone.t2; val l = stringResource(t.label)
                    Column(Modifier.testTag("tool_" + t.key).width(66.dp).height(56.dp).press(l, scale = .94f) { pick(t.key) }.semantics { selected = on }.clip(RoundedCornerShape(14.dp)).background(bg), Arrangement.Center, Alignment.CenterHorizontally) {
                        Icon(t.icon, null, tint = fg, modifier = Modifier.size(21.dp)); Tx(l, Modifier.padding(top = 1.dp), 11.sp, FontWeight.Medium, fg, 1)
                    }
                }
            }
        }
    }
}

@Composable
private fun PanelTool(st: AppState, tool: String) {
    val p by st.engine.panel.collectAsState(); val cur = p
    if (cur == null || cur.tool != tool) { Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Spinner() }; return }
    LazyColumn(Modifier.fillMaxSize().testTag("panel_$tool"), contentPadding = androidx.compose.foundation.layout.PaddingValues(top = 6.dp, bottom = 16.dp)) {
        if (cur.secs.isEmpty()) item { Tx(cur.note.ifEmpty { stringResource(R.string.nothing_here) }, Modifier.padding(22.dp), 13.sp, color = tone.t3) }
        itemsIndexed(cur.secs, key = { _, s -> s.k }) { i, s -> if (i > 0) Hair(); SectionBlock(st.engine, s) }
    }
}
