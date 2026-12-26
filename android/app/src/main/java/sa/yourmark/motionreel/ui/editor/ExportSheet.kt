package sa.yourmark.motionreel.ui.editor

import android.media.MediaPlayer
import android.widget.VideoView
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.engine.Engine
import sa.yourmark.motionreel.engine.ExportState
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.Btn
import sa.yourmark.motionreel.ui.components.Ico
import sa.yourmark.motionreel.ui.components.Kind
import sa.yourmark.motionreel.ui.components.Seg
import sa.yourmark.motionreel.ui.components.Sheet
import sa.yourmark.motionreel.ui.components.Tx
import sa.yourmark.motionreel.ui.components.bytes
import sa.yourmark.motionreel.ui.components.ltr
import sa.yourmark.motionreel.ui.store.ProWall
import sa.yourmark.motionreel.ui.store.proNeeds
import sa.yourmark.motionreel.ui.theme.tone
import java.io.File
import kotlin.math.roundToInt

/** Format, progress and result, in one sheet. */
@Composable
fun ExportSheet(st: AppState, onClose: () -> Unit) {
    val e = st.engine; val x by e.export.collectAsState(); val s by e.state.collectAsState(); val p by e.panel.collectAsState()
    var kind by remember { mutableStateOf(st.resume ?: "mp4") }; val why = proNeeds(st, s, kind); var wall by remember { mutableStateOf(st.resume != null) }
    LaunchedEffect(Unit) { st.resume = null }
    /* a plan or trial that starts while the question is open carries on with the save */
    LaunchedEffect(wall, why.isEmpty()) { if (wall && why.isEmpty() && s.tpl.isNotEmpty() && x !is ExportState.Running) { wall = false; e.startExport(kind) } }
    LaunchedEffect(Unit) { e.tool("out") }
    DisposableEffect(Unit) { onDispose { e.keepAwake(false) } }
    LaunchedEffect(x is ExportState.Running) { e.keepAwake(x is ExportState.Running) }
    Sheet({ if (x is ExportState.Running) e.cancelExport(); e.clearExport(); onClose() }, stringResource(R.string.export)) {
        AnimatedContent(x, transitionSpec = { fadeIn(tween(200)) togetherWith fadeOut(tween(120)) }, contentKey = { it::class }, label = "x") { v ->
            Column(Modifier.fillMaxWidth().padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                when (v) {
                    is ExportState.Idle, is ExportState.Failed -> if (wall && why.isNotEmpty()) ProWall(st, s, why, kind) else {
                        Seg(listOf("mp4" to stringResource(R.string.x_video), "gif" to "GIF", "png" to stringResource(R.string.x_still), "batch" to stringResource(R.string.x_sizes)), kind, height = 42.dp) { kind = it }
                        val want = when (kind) { "mp4" -> listOf("fmt"); "gif" -> listOf("gifs"); "batch" -> listOf("batch", "fmt"); else -> emptyList() }
                        val nodes = p?.takeIf { it.tool == "out" }?.secs?.filter { it.k in want }?.sortedBy { want.indexOf(it.k) }?.flatMap { it.n }?.filter { it.y != "btn" }.orEmpty()
                        Column(Modifier.fillMaxWidth().heightIn(max = 300.dp).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(8.dp)) { nodes.forEach { NodeView(e, it) } }
                        Tx(stringResource(when (kind) { "mp4" -> if (s.logoOnly) R.string.x_video_silent else R.string.x_video_s; "gif" -> R.string.x_gif_s; "png" -> R.string.x_still_s; else -> R.string.x_sizes_s }), size = 12.sp, color = tone.t3)
                        if (v is ExportState.Failed) Tx(v.message.ifBlank { stringResource(R.string.x_failed) }, size = 13.sp, color = tone.bad)
                        Btn(stringResource(when (kind) { "png" -> R.string.x_save_still; else -> R.string.x_start }), Modifier.fillMaxWidth().testTag("export_go"), height = 52.dp) { if (why.isEmpty()) e.startExport(kind) else wall = true }
                    }
                    is ExportState.Running -> Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                        val a by animateFloatAsState(v.progress, tween(300), label = "p"); val rail = tone.canvas; val fill = tone.accL
                        Box(Modifier.padding(top = 18.dp).size(148.dp), contentAlignment = Alignment.Center) {
                            Canvas(Modifier.fillMaxSize().padding(6.dp)) { val w = Stroke(7.dp.toPx(), cap = StrokeCap.Round); drawArc(rail, 0f, 360f, false, style = w); drawArc(fill, -90f, 360f * a, false, style = w) }
                            Tx("${(a * 100).roundToInt()}%", size = 27.sp, weight = FontWeight.SemiBold, num = true)
                        }
                        Tx(v.message.ifBlank { stringResource(R.string.x_working) }, Modifier.padding(top = 14.dp), 13.sp, color = tone.t2, align = TextAlign.Center, lines = 2)
                        Tx(stringResource(R.string.x_keep_open), Modifier.padding(top = 2.dp, bottom = 16.dp), 12.sp, color = tone.t3, align = TextAlign.Center)
                        Btn(stringResource(R.string.cancel), Modifier.fillMaxWidth(), Kind.Soft) { e.cancelExport() }
                    }
                    is ExportState.Done -> Result(e, v, s.w / s.h.toFloat()) { e.clearExport(); onClose() }
                }
            }
        }
    }
}

@Composable
private fun Result(e: Engine, d: ExportState.Done, ratio: Float, onDone: () -> Unit) {
    val ctx = LocalContext.current
    Column(Modifier.fillMaxWidth().testTag("export_done"), horizontalAlignment = Alignment.CenterHorizontally) {
        val m = Modifier.height(290.dp).aspectRatio(ratio.coerceIn(.5f, 1.1f)).clip(RoundedCornerShape(16.dp)).background(tone.canvas)
        when {
            d.mime.startsWith("video") -> AndroidView({ c -> VideoView(c).apply { setVideoPath(d.file.path); setOnPreparedListener { p: MediaPlayer -> p.isLooping = true; start() }; setOnErrorListener { _, _, _ -> true } } }, m)
            d.mime.startsWith("image") -> FileImage(d.file, m)
            else -> Box(m.height(130.dp), contentAlignment = Alignment.Center) { Icon(Ico.Folder, null, tint = tone.t3, modifier = Modifier.size(40.dp)) }
        }
        Row(Modifier.padding(top = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) { Icon(Ico.Check, null, tint = tone.good, modifier = Modifier.size(19.dp)); Tx(stringResource(if (d.saved) (if (d.mime.startsWith("video") || d.mime.startsWith("image")) R.string.x_saved else R.string.x_saved_dl) else R.string.x_ready), size = 15.sp, weight = FontWeight.SemiBold) }
        Tx(ltr(d.file.name + "  ·  " + bytes(d.file.length())), Modifier.padding(bottom = 16.dp), 11.sp, color = tone.t3, lines = 1)
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Btn(stringResource(R.string.done), Modifier.weight(1f), Kind.Soft, onClick = onDone)
            Btn(stringResource(R.string.share), Modifier.weight(1f), icon = Ico.Share) { ctx.startActivity(Engine.shareIntent(ctx, d.file, d.mime)) }
        }
    }
}

@Composable
private fun FileImage(f: File, modifier: Modifier) {
    var b by remember(f) { mutableStateOf<ImageBitmap?>(null) }
    LaunchedEffect(f) { b = withContext(Dispatchers.IO) { runCatching { android.graphics.BitmapFactory.decodeFile(f.path, android.graphics.BitmapFactory.Options().apply { inSampleSize = 2 })?.asImageBitmap() }.getOrNull() } }
    Box(modifier) { b?.let { Image(it, null, Modifier.fillMaxSize(), contentScale = ContentScale.Fit) } }
}
