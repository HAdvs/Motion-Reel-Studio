package sa.yourmark.motionreel.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ContentCopy
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.PlayArrow
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.fragment.app.FragmentActivity
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.data.model.CloudProject
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.GlassField
import sa.yourmark.motionreel.ui.theme.LocalGlass

@Composable
fun ProjectsScreen(st: AppState, pad: PaddingValues, onOpen: (CloudProject) -> Unit) {
    val g = LocalGlass.current
    val act = LocalContext.current as FragmentActivity
    val all by st.projects.collectAsState()
    var q by remember { mutableStateOf("") }
    var menu by remember { mutableStateOf<String?>(null) }
    var renaming by remember { mutableStateOf<CloudProject?>(null) }
    var deleting by remember { mutableStateOf<CloudProject?>(null) }
    val list = all.filter { q.isBlank() || it.name.contains(q, true) || it.tplName.contains(q, true) }

    LazyVerticalGrid(GridCells.Adaptive(150.dp), Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = pad.calculateTopPadding() + 12.dp, bottom = pad.calculateBottomPadding() + 24.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item(span = { GridItemSpan(maxLineSpan) }) {
            Column {
                Text(stringResource(R.string.projects_title), style = MaterialTheme.typography.displaySmall, modifier = Modifier.padding(bottom = 14.dp))
                GlassField(q, { q = it }, stringResource(R.string.search))
            }
        }
        if (list.isEmpty()) item(span = { GridItemSpan(maxLineSpan) }) {
            Text(stringResource(R.string.projects_empty), color = g.ink3, fontSize = 14.sp, modifier = Modifier.padding(top = 30.dp))
        }
        items(list, key = { it.id }) { p ->
            Box {
                ProjectCard(p, Modifier.fillMaxWidth()) { menu = p.id }
                DropdownMenu(menu == p.id, { menu = null }) {
                    DropdownMenuItem({ Text(stringResource(R.string.open)) }, { menu = null; onOpen(p) }, leadingIcon = { Icon(Icons.Outlined.PlayArrow, null) })
                    DropdownMenuItem({ Text(stringResource(R.string.rename)) }, { menu = null; renaming = p }, leadingIcon = { Icon(Icons.Outlined.Edit, null) })
                    DropdownMenuItem({ Text(stringResource(R.string.duplicate)) }, { menu = null; st.duplicate(p) }, leadingIcon = { Icon(Icons.Outlined.ContentCopy, null) })
                    DropdownMenuItem({ Text(stringResource(R.string.delete), color = g.bad) }, { menu = null; deleting = p }, leadingIcon = { Icon(Icons.Outlined.Delete, null, tint = g.bad) })
                }
            }
        }
    }

    renaming?.let { p ->
        var n by remember(p.id) { mutableStateOf(p.name) }
        AlertDialog({ renaming = null }, confirmButton = { TextButton({ st.rename(p, n.trim()); renaming = null }) { Text(stringResource(R.string.save)) } },
            dismissButton = { TextButton({ renaming = null }) { Text(stringResource(R.string.cancel)) } },
            title = { Text(stringResource(R.string.rename)) }, text = { GlassField(n, { n = it }, stringResource(R.string.name)) })
    }
    deleting?.let { p ->
        AlertDialog({ deleting = null }, confirmButton = { TextButton({ deleting = null; verifyThen(act) { st.delete(p) } }) { Text(stringResource(R.string.delete), color = g.bad) } },
            dismissButton = { TextButton({ deleting = null }) { Text(stringResource(R.string.cancel)) } },
            title = { Text(stringResource(R.string.delete)) }, text = { Text(stringResource(R.string.confirm_delete, p.name)) })
    }
}
