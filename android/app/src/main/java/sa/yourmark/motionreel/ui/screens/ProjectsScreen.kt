package sa.yourmark.motionreel.ui.screens

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.fragment.app.FragmentActivity
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.data.model.CloudProject
import sa.yourmark.motionreel.data.model.SyncInfo
import sa.yourmark.motionreel.data.model.SyncPhase
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.Ask
import sa.yourmark.motionreel.ui.components.AskText
import sa.yourmark.motionreel.ui.components.Btn
import sa.yourmark.motionreel.ui.components.DataImage
import sa.yourmark.motionreel.ui.components.Dot
import sa.yourmark.motionreel.ui.components.Field
import sa.yourmark.motionreel.ui.components.Ico
import sa.yourmark.motionreel.ui.components.Line
import sa.yourmark.motionreel.ui.components.Panel
import sa.yourmark.motionreel.ui.components.PlainBtn
import sa.yourmark.motionreel.ui.components.Sheet
import sa.yourmark.motionreel.ui.components.Title
import sa.yourmark.motionreel.ui.components.Tx
import sa.yourmark.motionreel.ui.components.ago
import sa.yourmark.motionreel.ui.components.press
import sa.yourmark.motionreel.ui.theme.tone

@Composable
fun SyncPill(s: SyncInfo, online: Boolean) {
    val (c, l) = when (if (!online && s.phase != SyncPhase.OFF) SyncPhase.OFFLINE else s.phase) {
        SyncPhase.OFF -> tone.t3 to R.string.sync_off
        SyncPhase.OFFLINE -> tone.warn to R.string.sync_offline
        SyncPhase.SYNCING -> tone.accL to R.string.sync_syncing
        SyncPhase.SYNCED -> tone.good to R.string.sync_synced
        SyncPhase.ERROR -> tone.bad to R.string.sync_error
    }
    Panel(radius = 12.dp, pad = 0.dp) { Row(Modifier.padding(horizontal = 12.dp, vertical = 7.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(7.dp)) {
        Dot(c, 7.dp, s.phase == SyncPhase.SYNCING && online); Tx(stringResource(l), size = 12.sp, weight = FontWeight.Medium, color = tone.t2)
    } }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun ProjectsScreen(st: AppState, pad: PaddingValues, onOpen: (CloudProject) -> Unit, onNew: () -> Unit) {
    val act = LocalContext.current as FragmentActivity
    val all by st.projects.collectAsState(); val sync by st.sync.collectAsState(); val online by st.online.collectAsState(); val lib by st.library.data.collectAsState()
    val ar = st.language == "ar"
    var q by remember { mutableStateOf("") }
    var menu by remember { mutableStateOf<CloudProject?>(null) }
    var renaming by remember { mutableStateOf<CloudProject?>(null) }
    var deleting by remember { mutableStateOf<CloudProject?>(null) }
    fun tplName(p: CloudProject) = lib.of(p.tpl)?.name(ar) ?: p.tplName
    val list = all.filter { q.isBlank() || it.name.contains(q, true) || tplName(it).contains(q, true) }

    LazyVerticalGrid(GridCells.Adaptive(152.dp), Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 14.dp, end = 14.dp, top = pad.calculateTopPadding() + 8.dp, bottom = pad.calculateBottomPadding() + 16.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item(span = { GridItemSpan(maxLineSpan) }) {
            Column {
                Row(Modifier.fillMaxWidth().height(52.dp).padding(start = 4.dp), verticalAlignment = Alignment.CenterVertically) { Title(stringResource(R.string.projects_title), Modifier.weight(1f)); SyncPill(sync, online) }
                if (all.size > 4) Field(q, { q = it }, Modifier.padding(top = 10.dp), stringResource(R.string.search_projects), Ico.Search, bg = tone.panel, clear = true)
            }
        }
        if (list.isEmpty()) item(span = { GridItemSpan(maxLineSpan) }) {
            Panel(Modifier.fillMaxWidth().padding(top = 24.dp), radius = 20.dp, pad = 28.dp) {
                Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                    Box(Modifier.size(56.dp).clip(RoundedCornerShape(16.dp)).background(tone.canvas), contentAlignment = Alignment.Center) { Icon(Ico.Folder, null, tint = tone.t3, modifier = Modifier.size(26.dp)) }
                    Tx(stringResource(R.string.projects_empty_t), Modifier.padding(top = 14.dp), 16.sp, FontWeight.SemiBold)
                    Tx(stringResource(R.string.projects_empty), Modifier.padding(top = 4.dp, bottom = 18.dp), 13.sp, color = tone.t2, align = TextAlign.Center)
                    Btn(stringResource(R.string.nav_create), icon = Ico.Plus, onClick = onNew)
                }
            }
        }
        items(list, key = { it.id }) { p ->
            Column(Modifier.testTag("project").press(p.name, scale = .975f) { onOpen(p) }) {
                DataImage(p.thumb, Modifier.fillMaxWidth().aspectRatio(.8f).clip(RoundedCornerShape(16.dp)))
                Row(Modifier.padding(top = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f).padding(start = 4.dp)) { Tx(p.name, size = 14.sp, weight = FontWeight.Medium, lines = 1); Tx(tplName(p) + "  ·  " + ago(p.updated), size = 11.sp, color = tone.t3, lines = 1) }
                    PlainBtn(Ico.More, stringResource(R.string.more), size = 34.dp, icon2 = 20.dp, tint = tone.t2) { menu = p }
                }
            }
        }
    }

    menu?.let { p -> Sheet({ menu = null }, p.name) {
        Line(stringResource(R.string.open), icon = Ico.Play, onClick = { menu = null; onOpen(p) })
        Line(stringResource(R.string.rename), icon = Ico.Edit, onClick = { menu = null; renaming = p })
        val copy = stringResource(R.string.copy_suffix); Line(stringResource(R.string.duplicate), icon = Ico.Copy, onClick = { menu = null; st.duplicate(p, copy) })
        Line(stringResource(R.string.delete), icon = Ico.Trash, tint = tone.bad, onClick = { menu = null; deleting = p })
    } }
    renaming?.let { p -> AskText(stringResource(R.string.rename), p.name, stringResource(R.string.save), { renaming = null }) { n -> if (n.isNotBlank()) st.rename(p, n.trim()); renaming = null } }
    deleting?.let { p -> Ask(stringResource(R.string.delete_t), stringResource(R.string.confirm_delete, p.name), stringResource(R.string.delete), stringResource(R.string.cancel), true, { deleting = null }) { deleting = null; verifyThen(act) { st.delete(p) } } }
}
