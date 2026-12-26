package sa.yourmark.motionreel.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.Image
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.staggeredgrid.LazyVerticalStaggeredGrid
import androidx.compose.foundation.lazy.staggeredgrid.StaggeredGridCells
import androidx.compose.foundation.lazy.staggeredgrid.StaggeredGridItemSpan
import androidx.compose.foundation.lazy.staggeredgrid.items
import androidx.compose.foundation.lazy.staggeredgrid.rememberLazyStaggeredGridState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.data.LibraryData
import sa.yourmark.motionreel.data.Template
import sa.yourmark.motionreel.data.model.CloudProject
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.Caption
import sa.yourmark.motionreel.ui.components.Chip
import sa.yourmark.motionreel.ui.components.DataImage
import sa.yourmark.motionreel.ui.components.Field
import sa.yourmark.motionreel.ui.components.FloatBtn
import sa.yourmark.motionreel.ui.components.Ico
import sa.yourmark.motionreel.ui.components.TemplatePreview
import sa.yourmark.motionreel.ui.components.Tx
import sa.yourmark.motionreel.ui.components.ltr
import sa.yourmark.motionreel.ui.components.press
import sa.yourmark.motionreel.ui.store.ProMark
import sa.yourmark.motionreel.ui.theme.tone

@Composable
fun tags(t: Template): String {
    val n = when { t.logo -> stringResource(R.string.tag_logo); t.scene -> stringResource(R.string.tag_scene); t.need == 1 -> stringResource(R.string.tag_photo1); t.need > 1 -> pluralStringResource(R.plurals.tag_photos, t.need, "${t.need}"); else -> stringResource(R.string.tag_media) }
    return ltr(t.ratio) + "  ·  " + n
}

@Composable
fun Logo(modifier: Modifier = Modifier) = Image(painterResource(if (tone.dark) R.drawable.logo_night else R.drawable.logo_day), stringResource(R.string.app_name), modifier)

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun LibraryScreen(st: AppState, pad: PaddingValues, onTemplate: (String) -> Unit, onProject: (CloudProject) -> Unit, onNew: () -> Unit) {
    val lib by st.library.data.collectAsState()
    val projects by st.projects.collectAsState()
    val ar = st.language == "ar"
    var q by rememberSaveable { mutableStateOf("") }
    var cat by rememberSaveable { mutableStateOf("all") }
    var searching by rememberSaveable { mutableStateOf(false) }
    val grid = rememberLazyStaggeredGridState()
    val query = q.trim().lowercase()
    val shown = remember(lib, query, cat) { lib.items.filter { t -> (query.isNotEmpty() || cat == "all" && t.cat != "logo" || t.cat == cat) && (query.isEmpty() || listOf(t.ar, t.en, t.arLine, t.enLine).any { it.lowercase().contains(query) }) } }
    LaunchedEffect(cat) { if (grid.firstVisibleItemIndex > 1) grid.scrollToItem(0) }

    LazyVerticalStaggeredGrid(StaggeredGridCells.Adaptive(152.dp), Modifier.fillMaxSize().testTag("library"), grid,
        contentPadding = PaddingValues(start = 14.dp, end = 14.dp, top = pad.calculateTopPadding() + 8.dp, bottom = pad.calculateBottomPadding() + 16.dp),
        verticalItemSpacing = 16.dp, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        item(key = "top", span = StaggeredGridItemSpan.FullLine) {
            Column {
                Row(Modifier.fillMaxWidth().height(52.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Logo(Modifier.height(30.dp).padding(start = 2.dp))
                    Spacer(Modifier.weight(1f))
                    FloatBtn(if (searching) Ico.Close else Ico.Search, stringResource(R.string.search)) { searching = !searching; if (!searching) q = "" }
                    FloatBtn(Ico.Plus, stringResource(R.string.nav_create), bg = tone.acc, tint = tone.accT, onClick = onNew)
                }
                AnimatedVisibility(searching) { Field(q, { q = it }, Modifier.padding(top = 8.dp), stringResource(R.string.search_templates), Ico.Search, bg = tone.panel, clear = true) }
                if (projects.isNotEmpty() && query.isEmpty() && cat == "all") {
                    Caption(stringResource(R.string.continue_work), Modifier.padding(top = 18.dp))
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        items(projects.take(8), key = { it.id }) { p ->
                            Column(Modifier.width(92.dp).press(p.name) { onProject(p) }) {
                                DataImage(p.thumb, Modifier.size(92.dp, 122.dp).clip(RoundedCornerShape(12.dp)))
                                Tx(p.name, Modifier.padding(top = 6.dp, start = 2.dp), 12.sp, FontWeight.Medium, lines = 1)
                            }
                        }
                    }
                }
                LazyRow(Modifier.padding(top = 16.dp), horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                    item { Chip(stringResource(R.string.all), cat == "all", count = lib.items.count { it.cat != "logo" }, ground = true) { cat = "all"; q = "" } }
                    if (lib.items.any { it.cat == "mine" }) item { Chip(stringResource(R.string.mine), cat == "mine", ground = true) { cat = "mine"; q = "" } }
                    items(lib.cats, key = { it.key }) { c -> Chip(c.name(ar), cat == c.key, count = lib.items.count { it.cat == c.key }, ground = true) { cat = c.key; q = "" } }
                }
            }
        }
        if (shown.isEmpty()) item(key = "none", span = StaggeredGridItemSpan.FullLine) { Tx(stringResource(R.string.none_found), Modifier.padding(vertical = 40.dp, horizontal = 8.dp), color = tone.t3) }
        val groups = if (query.isNotEmpty() || cat != "all") listOf(null to shown) else (listOf("mine" to stringResourceOr(ar)) + lib.cats.map { it.key to it.name(ar) }).mapNotNull { (k, n) -> shown.filter { it.cat == k }.takeIf { it.isNotEmpty() }?.let { n to it } }
        groups.forEach { (title, list) ->
            if (title != null) item(key = "h$title", span = StaggeredGridItemSpan.FullLine) {
                Row(Modifier.padding(top = 10.dp, start = 4.dp), verticalAlignment = Alignment.CenterVertically) { Tx(title, size = 16.sp, weight = FontWeight.SemiBold); Tx("  ${list.size}", size = 12.sp, color = tone.t3, num = true) }
            }
            items(list, key = { it.id }) { t -> TemplateCard(st, t, ar) { onTemplate(t.id) } }
        }
    }
}

private fun stringResourceOr(ar: Boolean) = if (ar) "قوالبي" else "My templates"

@Composable
private fun TemplateCard(st: AppState, t: Template, ar: Boolean, onClick: () -> Unit) {
    Column(Modifier.testTag("tpl_" + t.id).press(t.name(ar), scale = .975f, onClick = onClick)) {
        Box { TemplatePreview(t.id, t.name(ar), st.library.hasPreview(t.id), Modifier.fillMaxWidth().aspectRatio(t.w / t.h.toFloat()).clip(RoundedCornerShape(16.dp))); ProMark(st, t.id, Modifier.align(Alignment.TopStart).padding(8.dp)) }
        Tx(t.name(ar), Modifier.padding(top = 9.dp, start = 4.dp), 14.sp, FontWeight.Medium, lines = 1)
        Tx(tags(t), Modifier.padding(start = 4.dp), 11.sp, color = tone.t3, lines = 1)
    }
}
