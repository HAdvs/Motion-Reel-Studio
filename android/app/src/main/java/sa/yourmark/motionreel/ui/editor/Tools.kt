package sa.yourmark.motionreel.ui.editor

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.grid.rememberLazyGridState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.json.JSONArray
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.engine.Engine
import sa.yourmark.motionreel.engine.MediaItem
import sa.yourmark.motionreel.engine.SheetData
import sa.yourmark.motionreel.engine.TplImage
import sa.yourmark.motionreel.engine.list
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.AssetImage
import sa.yourmark.motionreel.ui.components.Btn
import sa.yourmark.motionreel.ui.components.Chip
import sa.yourmark.motionreel.ui.components.Ico
import sa.yourmark.motionreel.ui.components.Kind
import sa.yourmark.motionreel.ui.components.Line
import sa.yourmark.motionreel.ui.components.PlainBtn
import sa.yourmark.motionreel.ui.components.Sheet
import sa.yourmark.motionreel.ui.components.TemplatePreview
import sa.yourmark.motionreel.ui.components.Tx
import sa.yourmark.motionreel.ui.components.press
import sa.yourmark.motionreel.ui.store.ProMark
import sa.yourmark.motionreel.ui.theme.tone

/* ---------- templates: change the template, keep the photos ---------- */
@Composable
fun TemplatesTool(st: AppState) {
    val s by st.engine.state.collectAsState(); val lib by st.library.data.collectAsState(); val ar = st.language == "ar"
    var cat by remember { mutableStateOf(lib.of(s.tpl)?.cat ?: lib.cats.firstOrNull()?.key ?: "cuts") }
    val list = remember(lib, cat) { lib.items.filter { it.cat == cat } }; val grid = rememberLazyGridState()
    LaunchedEffect(cat) { val i = list.indexOfFirst { it.id == s.tpl }; grid.scrollToItem(if (i > 3) i else 0) }
    Column(Modifier.fillMaxSize()) {
        LazyRow(Modifier.fillMaxWidth().padding(top = 12.dp), contentPadding = PaddingValues(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            if (lib.items.any { it.cat == "mine" }) item { Chip(stringResource(R.string.mine), cat == "mine") { cat = "mine" } }
            items(lib.cats, key = { it.key }) { c -> Chip(c.name(ar), cat == c.key) { cat = c.key } }
        }
        LazyVerticalGrid(GridCells.Adaptive(76.dp), Modifier.fillMaxSize().testTag("tpl_grid"), grid, contentPadding = PaddingValues(16.dp), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            items(list, key = { it.id }) { t -> val on = t.id == s.tpl
                Column(Modifier.testTag("pick_" + t.id).press(t.name(ar), scale = .95f) { st.engine.js("NAT.pick(${st.engine.q(t.id)})") }, horizontalAlignment = Alignment.CenterHorizontally) {
                    Box(Modifier.fillMaxWidth().aspectRatio(.72f).border(if (on) 2.dp else 0.dp, if (on) tone.accL else Color.Transparent, RoundedCornerShape(13.dp)).padding(if (on) 3.5.dp else 0.dp)) { TemplatePreview(t.id, t.name(ar), st.library.hasPreview(t.id), Modifier.fillMaxSize().clip(RoundedCornerShape(if (on) 10.dp else 12.dp)), play = on, maxW = 200); ProMark(st, t.id, Modifier.align(Alignment.TopStart).padding(5.dp)) }
                    Tx(t.name(ar), Modifier.padding(top = 5.dp), 11.sp, FontWeight.Medium, if (on) tone.t1 else tone.t2, 1, TextAlign.Center)
                }
            }
        }
    }
}

/* ---------- media ---------- */
@Composable
private fun Thumb(img: ImageBitmap?, modifier: Modifier = Modifier, dim: Boolean = false, content: @Composable BoxScope.() -> Unit = {}) = Box(modifier.clip(RoundedCornerShape(12.dp)).background(tone.canvas)) {
    if (img != null) Image(img, null, Modifier.fillMaxSize().graphicsLayer { alpha = if (dim) .35f else 1f }, contentScale = ContentScale.Crop); content()
}
@Composable private fun Tag(s: String, modifier: Modifier = Modifier) = Box(modifier.padding(5.dp).clip(RoundedCornerShape(6.dp)).background(Color(0x99000000)).padding(horizontal = 6.dp, vertical = 1.dp)) { Tx(s, size = 10.sp, weight = FontWeight.Medium, color = Color.White, num = true) }

@Composable
fun MediaTool(st: AppState) {
    val e = st.engine; val m by e.media.collectAsState(); val imgs by e.images.collectAsState(); val s by e.state.collectAsState(); val picks = LocalPicks.current
    var item by remember { mutableStateOf<MediaItem?>(null) }; var img by remember { mutableStateOf<TplImage?>(null) }; var library by remember { mutableStateOf(false) }; var more by remember { mutableStateOf(false) }
    val add = { picks.photo(true, true) { l: JSONArray -> e.js("NAT.addMedia($l)") } }
    LazyVerticalGrid(GridCells.Adaptive(78.dp), Modifier.fillMaxSize().testTag("media_grid"), contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        item(span = { GridItemSpan(maxLineSpan) }) {
            Column {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Btn(stringResource(R.string.add_media), Modifier.weight(1f), icon = Ico.Plus, height = 42.dp, onClick = add); Btn(stringResource(R.string.photo_library), Modifier.weight(1f), Kind.Soft, Ico.Image, height = 42.dp) { library = true }
                    PlainBtn(Ico.More, stringResource(R.string.more), size = 36.dp) { more = true }
                }
                Tx(s.info, Modifier.padding(top = 8.dp), 12.sp, color = tone.t3)
            }
        }
        if (imgs.isNotEmpty()) {
            item(span = { GridItemSpan(maxLineSpan) }) { Row(Modifier.fillMaxWidth().padding(top = 4.dp), verticalAlignment = Alignment.CenterVertically) { Tx(stringResource(R.string.tpl_images), Modifier.weight(1f), 13.sp, FontWeight.SemiBold); if (imgs.any { it.own || it.off }) Tx(stringResource(R.string.restore_all), Modifier.press { e.click("#lkImgsReset") }.padding(6.dp), 12.sp, FontWeight.Medium, tone.accL) } }
            items(imgs, key = { "t" + it.k }) { t -> Thumb(t.thumb, Modifier.aspectRatio(.8f).press(stringResource(R.string.tpl_images)) { img = t }, t.off) { Tag("${imgs.indexOf(t) + 1}", Modifier.align(Alignment.TopStart)); if (t.off) Icon(Ico.Hide, null, tint = tone.t2, modifier = Modifier.align(Alignment.Center).size(22.dp)) } }
        }
        if (s.need != 0 || m.items.isNotEmpty() && imgs.isEmpty()) {
            if (imgs.isNotEmpty()) item(span = { GridItemSpan(maxLineSpan) }) { Tx(stringResource(R.string.your_media), Modifier.padding(top = 4.dp), 13.sp, FontWeight.SemiBold) }
            items(m.items, key = { "m" + it.i }) { x -> Thumb(x.thumb, Modifier.aspectRatio(.8f).press(stringResource(R.string.media_n, "${x.i + 1}")) { item = x }, x.i >= m.cap && m.cap > 0) {
                Tag("${x.i + 1}", Modifier.align(Alignment.TopStart)); Row(Modifier.align(Alignment.BottomEnd)) { if (x.blur) Tag("Blur"); if (x.video) Box(Modifier.padding(5.dp).size(20.dp).clip(CircleShape).background(Color(0x99000000)), contentAlignment = Alignment.Center) { Icon(Ico.Play, null, tint = Color.White, modifier = Modifier.size(11.dp)) } }
            } }
        }
    }
    item?.let { x -> val close = { item = null }; val n = m.items.size
        Sheet(close, stringResource(R.string.media_n, "${x.i + 1}")) {
            Line(stringResource(R.string.edit), stringResource(if (x.video) R.string.edit_video_s else R.string.edit_photo_s), Ico.Edit, onClick = { close(); e.js("NAT.sheet('media',${x.i})") })
            Line(stringResource(R.string.replace), icon = Ico.Swap, onClick = { close(); picks.photo(false, false) { e.js("NAT.repMedia(${x.i},$it)") } })
            Line(stringResource(R.string.motion_blur), icon = Ico.Blur, onClick = { close(); e.js("NAT.act('b',${x.i})") }) { if (x.blur) Icon(Ico.Check, null, tint = tone.accL, modifier = Modifier.size(19.dp)) }
            if (x.i > 0) Line(stringResource(R.string.move_earlier), icon = Ico.Up, onClick = { close(); e.js("NAT.move(${x.i},${x.i - 1})") })
            if (x.i < n - 1) Line(stringResource(R.string.move_later), icon = Ico.Down, onClick = { close(); e.js("NAT.move(${x.i},${x.i + 1})") })
            Line(stringResource(R.string.remove), icon = Ico.Trash, tint = tone.bad, onClick = { close(); e.js("NAT.act('x',${x.i})") })
        }
    }
    img?.let { t -> val close = { img = null }; val k = e.q(t.k)
        Sheet(close, stringResource(R.string.tpl_image_n, "${imgs.indexOfFirst { it.k == t.k } + 1}")) {
            if (!t.off) Line(stringResource(R.string.edit), stringResource(R.string.edit_photo_s), Ico.Edit, onClick = { close(); e.js("NAT.sheet('image',$k)") })
            Line(stringResource(R.string.replace), icon = Ico.Swap, onClick = { close(); picks.photo(false, false) { e.js("NAT.setImg($k,$it)") } })
            if (t.own || t.off) Line(stringResource(R.string.restore), icon = Ico.Reset, onClick = { close(); e.js("NAT.imgBack($k)") })
            if (!t.off) Line(stringResource(R.string.hide), icon = Ico.Hide, tint = tone.bad, onClick = { close(); e.js("NAT.imgOff($k)") })
        }
    }
    if (more) Sheet({ more = false }) {
        Line(stringResource(R.string.shuffle), icon = Ico.Shuffle, onClick = { more = false; e.js("NAT.shuffle()") })
        Line(stringResource(R.string.use_samples), icon = Ico.Reset, onClick = { more = false; e.js("NAT.demo()") })
        Line(stringResource(R.string.clear_media), icon = Ico.Trash, tint = tone.bad, onClick = { more = false; e.js("NAT.clearMedia()") })
    }
    if (library) PhotoLibrary(e) { library = false }
}

/* ---------- the built-in photo library ---------- */
private data class LibPhoto(val k: String, val g: String, val u: String, val have: Boolean)

@Composable
private fun PhotoLibrary(e: Engine, onClose: () -> Unit) {
    var all by remember { mutableStateOf<List<LibPhoto>>(emptyList()) }; var mine by remember { mutableStateOf<Set<String>>(emptySet()) }; var group by remember { mutableStateOf("ph") }; var chosen by remember { mutableStateOf(setOf<String>()) }
    LaunchedEffect(Unit) {
        e.ask("NAT.lib()") { s -> all = JSONArray(s).list { LibPhoto(it.getString("k"), it.getString("g"), it.getString("u"), it.optBoolean("have")) } }
        e.ask("NAT.libThis()") { s -> val a = JSONArray(s); mine = (0 until a.length()).map { a.getString(it) }.toSet() }
    }
    val list = all.filter { if (group == "this") it.k in mine else it.g == group }
    Sheet(onClose, stringResource(R.string.photo_library)) {
        Row(Modifier.padding(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Chip(stringResource(R.string.lib_samples), group == "ph") { group = "ph" }; Chip(stringResource(R.string.lib_scenes), group == "lk") { group = "lk" }; Chip(stringResource(R.string.lib_refs), group == "rf") { group = "rf" }
            if (mine.isNotEmpty()) Chip(stringResource(R.string.lib_this), group == "this") { group = "this" }
        }
        LazyVerticalGrid(GridCells.Adaptive(92.dp), Modifier.fillMaxWidth().padding(top = 10.dp).height(430.dp), contentPadding = PaddingValues(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(list, key = { it.k }) { p -> val on = p.k in chosen
                Box(Modifier.aspectRatio(.8f).press(p.k, !p.have, scale = .96f) { chosen = if (on) chosen - p.k else chosen + p.k }.clip(RoundedCornerShape(12.dp))) {
                    AssetImage("engine/" + p.u, Modifier.fillMaxSize().graphicsLayer { alpha = if (p.have) .35f else 1f }, 240)
                    if (on) Box(Modifier.fillMaxSize().border(3.dp, tone.accL, RoundedCornerShape(12.dp)))
                    if (on || p.have) Box(Modifier.padding(6.dp).align(Alignment.TopEnd).size(22.dp).clip(CircleShape).background(if (on) tone.accL else Color(0x99000000)), contentAlignment = Alignment.Center) { Icon(Ico.Check, null, tint = Color.White, modifier = Modifier.size(13.dp)) }
                }
            }
        }
        Btn(if (chosen.isEmpty()) stringResource(R.string.pick_photos) else stringResource(R.string.add_n, "${chosen.size}"), Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 10.dp), enabled = chosen.isNotEmpty()) { e.js("NAT.libAdd(${JSONArray(chosen.toList())})"); onClose() }
    }
}

/* ---------- crop and colour of one photo ---------- */
@Composable
fun SheetEditor(e: Engine, d: SheetData) {
    val done = { e.js("NAT.sheetDone()"); e.clearSheet() }
    Sheet(done, d.title, scrim = Color(0x33000000)) {
        d.preview?.let { Box(Modifier.fillMaxWidth().padding(vertical = 6.dp), contentAlignment = Alignment.Center) { Image(it, null, Modifier.height(210.dp).aspectRatio(it.width / it.height.toFloat()).clip(RoundedCornerShape(14.dp)), contentScale = ContentScale.Crop) } }
        LazyColumn(Modifier.heightIn(max = 330.dp), contentPadding = PaddingValues(horizontal = 20.dp, vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) { items(d.n, key = { it.y + it.r + it.l }) { NodeView(e, it) } }
        Btn(stringResource(R.string.done), Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 6.dp), onClick = done)
    }
}
