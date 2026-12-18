package sa.yourmark.motionreel.ui.screens

import android.graphics.BitmapFactory
import android.util.Base64
import androidx.compose.animation.core.animateIntAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.CloudDone
import androidx.compose.material.icons.outlined.Folder
import androidx.compose.material.icons.outlined.NewReleases
import androidx.compose.material.icons.outlined.Storage
import androidx.compose.material.icons.outlined.Wifi
import androidx.compose.material.icons.outlined.WifiOff
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.data.model.ActivityItem
import sa.yourmark.motionreel.data.model.CloudProject
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.GlassPanel
import sa.yourmark.motionreel.ui.components.SectionTitle
import sa.yourmark.motionreel.ui.components.SyncPill
import sa.yourmark.motionreel.ui.components.ago
import sa.yourmark.motionreel.ui.components.bytes
import sa.yourmark.motionreel.ui.theme.LocalGlass

fun thumbOf(p: CloudProject): ImageBitmap? = runCatching {
    val b64 = p.thumb.substringAfter("base64,", "")
    if (b64.isEmpty()) null else Base64.decode(b64, Base64.DEFAULT).let { BitmapFactory.decodeByteArray(it, 0, it.size)?.asImageBitmap() }
}.getOrNull()

@Composable
fun HomeScreen(st: AppState, pad: androidx.compose.foundation.layout.PaddingValues, onOpen: (CloudProject) -> Unit, onAll: () -> Unit, onUpdates: () -> Unit, onActivity: () -> Unit) {
    val g = LocalGlass.current
    val user by st.user.collectAsState()
    val projects by st.projects.collectAsState()
    val sync by st.sync.collectAsState()
    val online by st.online.collectAsState()
    val storage by st.storageBytes.collectAsState(0L)
    val saved by st.cloudSaved.collectAsState(0)
    val tool by st.toolActive.collectAsState()
    val remote by st.toolRemote.collectAsState()
    val acts by st.activity.collectAsState()
    val count by animateIntAsState(projects.size, tween(900), label = "n")

    LazyColumn(Modifier.fillMaxSize(), contentPadding = androidx.compose.foundation.layout.PaddingValues(start = 20.dp, end = 20.dp, top = pad.calculateTopPadding() + 12.dp, bottom = pad.calculateBottomPadding() + 24.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(stringResource(R.string.home_hello), color = g.ink3, fontSize = 14.sp)
                    Text(user?.displayName?.takeIf { it.isNotBlank() } ?: user?.email?.substringBefore('@') ?: stringResource(R.string.app_name),
                        style = MaterialTheme.typography.displaySmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
                SyncPill(sync, online)
            }
        }
        item {
            GlassPanel(Modifier.fillMaxWidth(), corner = 30.dp, strong = true, padding = 22.dp) {
                Column {
                    Text(stringResource(R.string.home_projects), color = g.ink3, fontSize = 13.sp)
                    Row(verticalAlignment = Alignment.Bottom) {
                        Text("$count", color = g.ink, fontSize = 56.sp, fontWeight = FontWeight.Light, letterSpacing = (-2).sp)
                        Spacer(Modifier.width(10.dp))
                        Text(stringResource(R.string.home_cloud_n, saved), color = g.ink2, fontSize = 14.sp, modifier = Modifier.padding(bottom = 12.dp))
                    }
                    Text(if (sync.lastSynced > 0) stringResource(R.string.last_sync, ago(sync.lastSynced)) else " ", color = g.ink3, fontSize = 12.sp)
                }
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Stat(Modifier.weight(1f), if (online) Icons.Outlined.Wifi else Icons.Outlined.WifiOff, stringResource(R.string.home_conn), stringResource(if (online) R.string.online else R.string.offline))
                Stat(Modifier.weight(1f), Icons.Outlined.Storage, stringResource(R.string.home_storage), bytes(storage))
            }
        }
        item {
            val upd = remote != null && st.toolUpdate
            GlassPanel(Modifier.fillMaxWidth(), onClick = onUpdates) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Outlined.NewReleases, null, tint = if (upd) g.accent3 else g.accent); Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(stringResource(R.string.home_tool), color = g.ink, fontSize = 15.sp, fontWeight = FontWeight.Medium)
                        Text(if (upd) stringResource(R.string.update_available, remote!!.version) else stringResource(R.string.tool_version, tool.version), color = g.ink3, fontSize = 13.sp)
                    }
                }
            }
        }
        if (projects.isNotEmpty()) {
            item { Row(verticalAlignment = Alignment.CenterVertically) { SectionTitle(stringResource(R.string.home_recent), Modifier.weight(1f)); Text(stringResource(R.string.see_all), color = g.accent, fontSize = 13.sp, modifier = Modifier.padding(bottom = 8.dp).clickableNoRipple(onAll)) } }
            item {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    items(projects.take(10), key = { it.id }) { p -> ProjectCard(p, Modifier.width(150.dp)) { onOpen(p) } }
                }
            }
        }
        item { Row(verticalAlignment = Alignment.CenterVertically) { SectionTitle(stringResource(R.string.home_activity), Modifier.weight(1f)); Text(stringResource(R.string.see_all), color = g.accent, fontSize = 13.sp, modifier = Modifier.padding(bottom = 8.dp).clickableNoRipple(onActivity)) } }
        if (acts.isEmpty()) item { Text(stringResource(R.string.activity_empty), color = g.ink3, fontSize = 13.sp, modifier = Modifier.padding(start = 6.dp)) }
        items(acts.take(5), key = { it.id }) { ActivityRow(it) }
    }
}

@Composable
fun Stat(modifier: Modifier, icon: ImageVector, label: String, value: String) {
    val g = LocalGlass.current
    GlassPanel(modifier, corner = 24.dp) {
        Column {
            Icon(icon, null, tint = g.accent2, modifier = Modifier.size(20.dp))
            Spacer(Modifier.height(10.dp))
            Text(value, color = g.ink, fontSize = 20.sp, fontWeight = FontWeight.SemiBold)
            Text(label, color = g.ink3, fontSize = 12.sp)
        }
    }
}

@Composable
fun ProjectCard(p: CloudProject, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val g = LocalGlass.current
    val img = remember(p.thumb) { thumbOf(p) }
    GlassPanel(modifier, corner = 22.dp, padding = 8.dp, onClick = onClick) {
        Column {
            Box(Modifier.fillMaxWidth().aspectRatio(.8f).clip(RoundedCornerShape(16.dp)).background(g.fillHi), contentAlignment = Alignment.Center) {
                if (img != null) Image(img, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                else Icon(Icons.Outlined.Folder, null, tint = g.ink3)
                if (!p.pending) Icon(Icons.Outlined.CloudDone, null, tint = androidx.compose.ui.graphics.Color.White.copy(.9f), modifier = Modifier.align(Alignment.TopEnd).padding(8.dp).size(16.dp))
            }
            Text(p.name.ifBlank { "—" }, color = g.ink, fontSize = 14.sp, fontWeight = FontWeight.Medium, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(start = 4.dp, top = 8.dp))
            Text(p.tplName.ifBlank { p.tpl } + " · " + ago(p.updated), color = g.ink3, fontSize = 11.sp, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(start = 4.dp, bottom = 4.dp))
        }
    }
}

@Composable
fun activityLabel(t: String): String = stringResource(when (t) {
    "signin" -> R.string.act_signin; "signout" -> R.string.act_signout; "signin_failed" -> R.string.act_signin_failed
    "device_new" -> R.string.act_device_new; "device_revoked" -> R.string.act_device_revoked; "signout_all" -> R.string.act_signout_all
    "project_deleted" -> R.string.act_project_deleted; "sync_conflict" -> R.string.act_sync_conflict; "tool_updated" -> R.string.act_tool_updated
    "export" -> R.string.act_export; "unlock_failed" -> R.string.act_unlock_failed; "project_saved" -> R.string.act_project_saved
    else -> R.string.act_other
})

@Composable
fun ActivityRow(a: ActivityItem) {
    val g = LocalGlass.current
    GlassPanel(Modifier.fillMaxWidth(), corner = 18.dp, padding = 14.dp) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(activityLabel(a.type), color = g.ink, fontSize = 14.sp, fontWeight = FontWeight.Medium)
                Text(listOf(a.detail, a.device).filter { it.isNotBlank() }.distinct().joinToString(" · "), color = g.ink3, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
            Text(ago(a.at), color = g.ink3, fontSize = 12.sp)
        }
    }
}

@Composable
fun Modifier.clickableNoRipple(onClick: () -> Unit): Modifier {
    val src = remember { androidx.compose.foundation.interaction.MutableInteractionSource() }
    return this.clickable(src, null, onClick = onClick)
}
