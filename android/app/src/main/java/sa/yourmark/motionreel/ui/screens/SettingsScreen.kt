package sa.yourmark.motionreel.ui.screens

import androidx.appcompat.app.AppCompatDelegate
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.DarkMode
import androidx.compose.material.icons.outlined.History
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.Language
import androidx.compose.material.icons.outlined.NewReleases
import androidx.compose.material.icons.outlined.SystemUpdate
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.os.LocaleListCompat
import kotlinx.coroutines.launch
import sa.yourmark.motionreel.BuildConfig
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.GlassButton
import sa.yourmark.motionreel.ui.components.GlassPanel
import sa.yourmark.motionreel.ui.components.SectionTitle
import sa.yourmark.motionreel.ui.components.SettingRow
import sa.yourmark.motionreel.ui.theme.LocalGlass

@Composable
fun SettingsScreen(st: AppState, pad: PaddingValues, onUpdates: () -> Unit, onActivity: () -> Unit) {
    val theme by st.theme.collectAsState()
    val tool by st.toolActive.collectAsState()
    val cur = AppCompatDelegate.getApplicationLocales().toLanguageTags().ifBlank { java.util.Locale.getDefault().language }
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = pad.calculateTopPadding() + 12.dp, bottom = pad.calculateBottomPadding() + 24.dp)) {
        item {
            Text(stringResource(R.string.settings), style = MaterialTheme.typography.displaySmall, modifier = Modifier.padding(bottom = 18.dp))
            SectionTitle(stringResource(R.string.appearance))
            val tl = mapOf("dark" to R.string.theme_dark, "light" to R.string.theme_light, "system" to R.string.theme_system)
            SettingRow(Icons.Outlined.DarkMode, stringResource(R.string.theme), stringResource(tl[theme] ?: R.string.theme_dark)) {
                st.setTheme(when (theme) { "dark" -> "light"; "light" -> "system"; else -> "dark" })
            }
            SettingRow(Icons.Outlined.Language, stringResource(R.string.language), stringResource(if (cur.startsWith("ar")) R.string.lang_ar else R.string.lang_en)) {
                AppCompatDelegate.setApplicationLocales(LocaleListCompat.forLanguageTags(if (cur.startsWith("ar")) "en" else "ar"))
            }
            SectionTitle(stringResource(R.string.updates), Modifier.padding(top = 14.dp))
            SettingRow(Icons.Outlined.NewReleases, stringResource(R.string.changelog), stringResource(R.string.tool_version, tool.version), onClick = onUpdates)
            SettingRow(Icons.Outlined.History, stringResource(R.string.activity), onClick = onActivity)
            SettingRow(Icons.Outlined.Info, stringResource(R.string.about), stringResource(R.string.app_version, BuildConfig.VERSION_NAME))
        }
    }
}

@Composable
fun UpdatesScreen(st: AppState, pad: PaddingValues) {
    val g = LocalGlass.current
    val tool by st.toolActive.collectAsState()
    val remote by st.toolRemote.collectAsState()
    var busy by remember { mutableStateOf(false) }
    var msg by remember { mutableStateOf<Int?>(null) }
    val scope = rememberCoroutineScope()
    val ar = AppCompatDelegate.getApplicationLocales().toLanguageTags().ifBlank { java.util.Locale.getDefault().language }.startsWith("ar")
    val notes = (remote?.notes ?: tool.notes)
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = pad.calculateTopPadding() + 12.dp, bottom = pad.calculateBottomPadding() + 24.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item {
            Text(stringResource(R.string.updates), style = MaterialTheme.typography.displaySmall, modifier = Modifier.padding(bottom = 8.dp))
            GlassPanel(Modifier.fillMaxWidth(), strong = true) {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(stringResource(R.string.tool_version, tool.version), color = g.ink, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
                    val upd = remote != null && st.toolUpdate
                    Text(stringResource(if (upd) R.string.update_available else R.string.up_to_date, remote?.version ?: tool.version), color = g.ink3, fontSize = 13.sp)
                    if (remote != null && upd && remote!!.minApp > BuildConfig.VERSION_CODE) Text(stringResource(R.string.needs_app_update), color = g.warn, fontSize = 13.sp)
                    msg?.let { Text(stringResource(it), color = g.ink2, fontSize = 13.sp) }
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        GlassButton(stringResource(R.string.check_updates), Modifier.weight(1f), icon = Icons.Outlined.SystemUpdate, primary = !upd, enabled = !busy) {
                            busy = true; scope.launch { st.checkTool(); busy = false; msg = null }
                        }
                        if (upd) GlassButton(stringResource(R.string.install_update), Modifier.weight(1f), enabled = !busy) {
                            busy = true; scope.launch { msg = if (st.installTool()) R.string.update_done else R.string.update_failed; busy = false }
                        }
                    }
                }
            }
            SectionTitle(stringResource(R.string.changelog), Modifier.padding(top = 10.dp))
        }
        items(notes) { r ->
            GlassPanel(Modifier.fillMaxWidth(), corner = 20.dp) {
                Column {
                    Text(r.version + "  ·  " + r.date, color = if (r.important) g.accent3 else g.accent, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    Text(if (ar) r.ar.ifBlank { r.en } else r.en, color = g.ink2, fontSize = 14.sp, modifier = Modifier.padding(top = 4.dp))
                }
            }
        }
    }
}

@Composable
fun ActivityScreen(st: AppState, pad: PaddingValues) {
    val acts by st.activity.collectAsState()
    val g = LocalGlass.current
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = pad.calculateTopPadding() + 12.dp, bottom = pad.calculateBottomPadding() + 24.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item { Text(stringResource(R.string.activity), style = MaterialTheme.typography.displaySmall, modifier = Modifier.padding(bottom = 8.dp)) }
        if (acts.isEmpty()) item { Text(stringResource(R.string.activity_empty), color = g.ink3) }
        items(acts, key = { it.id }) { ActivityRow(it) }
    }
}
