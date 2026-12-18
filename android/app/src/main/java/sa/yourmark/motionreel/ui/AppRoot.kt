package sa.yourmark.motionreel.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.GridView
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.activity.compose.BackHandler
import org.json.JSONObject
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.data.model.CloudProject
import sa.yourmark.motionreel.engine.EditorScreen
import sa.yourmark.motionreel.ui.components.Aurora
import sa.yourmark.motionreel.ui.components.GlassPanel
import sa.yourmark.motionreel.ui.screens.AccountScreen
import sa.yourmark.motionreel.ui.screens.ActivityScreen
import sa.yourmark.motionreel.ui.screens.AuthScreen
import sa.yourmark.motionreel.ui.screens.HomeScreen
import sa.yourmark.motionreel.ui.screens.LockScreen
import sa.yourmark.motionreel.ui.screens.ProjectsScreen
import sa.yourmark.motionreel.ui.screens.SettingsScreen
import sa.yourmark.motionreel.ui.screens.UpdatesScreen
import sa.yourmark.motionreel.ui.theme.LocalGlass

private val TABS = listOf("home", "projects", "account", "settings")

@Composable
fun AppRoot(st: AppState) {
    val locked by st.lock.locked.collectAsState()
    val user by st.user.collectAsState()
    val ended by st.endedRemotely.collectAsState()
    val stack = remember { mutableStateListOf("home") }
    val route = stack.last()
    fun go(r: String) { if (r in TABS) { stack.clear(); stack.add(r) } else stack.add(r) }
    fun open(p: CloudProject?) {
        st.openJson = if (p == null) "" else JSONObject().apply { put("id", p.id); put("name", p.name); put("state", p.state); put("rev", p.rev); put("tpl", p.tpl); put("files", p.files) }.toString()
        go("editor")
    }
    BackHandler(stack.size > 1) { stack.removeAt(stack.lastIndex) }

    val screen = when { locked -> "lock"; st.cloudReady && user == null -> "auth"; else -> route }
    AnimatedContent(screen, transitionSpec = {
        if (targetState == "editor" || initialState == "editor") (fadeIn(tween(380)) + scaleIn(initialScale = .96f, animationSpec = tween(420))) togetherWith (fadeOut(tween(220)) + scaleOut(targetScale = 1.02f))
        else (fadeIn(tween(320)) + slideInHorizontally(tween(360)) { it / 12 }) togetherWith (fadeOut(tween(200)) + slideOutHorizontally(tween(260)) { -it / 16 })
    }, label = "root") { s ->
        when (s) {
            "lock" -> LockScreen(st)
            "auth" -> AuthScreen(st)
            "editor" -> EditorScreen(st) { stack.removeAt(stack.lastIndex).let { if (stack.isEmpty()) stack.add("home") } }
            else -> Shell(s, ::go, { open(null) }) { pad ->
                when (s) {
                    "home" -> HomeScreen(st, pad, { open(it) }, { go("projects") }, { go("updates") }, { go("activity") })
                    "projects" -> ProjectsScreen(st, pad) { open(it) }
                    "account" -> AccountScreen(st, pad)
                    "settings" -> SettingsScreen(st, pad, { go("updates") }, { go("activity") })
                    "updates" -> UpdatesScreen(st, pad)
                    "activity" -> ActivityScreen(st, pad)
                }
            }
        }
    }
    if (ended) AlertDialog({ st.clearEnded() }, confirmButton = { TextButton({ st.clearEnded() }) { Text(stringResource(R.string.ok)) } },
        title = { Text(stringResource(R.string.ended_title)) }, text = { Text(stringResource(R.string.ended_remote)) })
}

@Composable
private fun Shell(route: String, go: (String) -> Unit, create: () -> Unit, content: @Composable (PaddingValues) -> Unit) {
    val g = LocalGlass.current
    val top = WindowInsets.statusBars.asPaddingValues().calculateTopPadding()
    val bottom = WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding()
    Box(Modifier.fillMaxSize()) {
        Aurora()
        content(PaddingValues(top = top, bottom = bottom + 96.dp))
        Row(Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(bottom = 14.dp, start = 18.dp, end = 18.dp).widthIn(max = 520.dp).fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            GlassPanel(Modifier.weight(1f), corner = 30.dp, padding = 6.dp, strong = true) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                    Tab(Icons.Outlined.Home, stringResource(R.string.nav_home), route == "home") { go("home") }
                    Tab(Icons.Outlined.GridView, stringResource(R.string.nav_projects), route == "projects") { go("projects") }
                    Tab(Icons.Outlined.Person, stringResource(R.string.nav_account), route == "account") { go("account") }
                    Tab(Icons.Outlined.Settings, stringResource(R.string.settings), route == "settings" || route == "updates" || route == "activity") { go("settings") }
                }
            }
            Box(Modifier.size(62.dp).clip(CircleShape).background(Brush.linearGradient(listOf(g.accent, g.accent2))), contentAlignment = Alignment.Center) {
                GlassPanel(Modifier.fillMaxSize(), corner = 31.dp, padding = 0.dp, onClick = create) {
                    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Icon(Icons.Outlined.Add, stringResource(R.string.nav_create), tint = Color.White, modifier = Modifier.size(28.dp)) }
                }
            }
        }
    }
}

@Composable
private fun Tab(icon: ImageVector, label: String, on: Boolean, click: () -> Unit) {
    val g = LocalGlass.current
    Box(Modifier.clip(RoundedCornerShape(24.dp)).background(if (on) g.fillHi else Color.Transparent)) {
        GlassPanel(corner = 24.dp, padding = 0.dp, onClick = click, modifier = Modifier.background(Color.Transparent)) {
            Column(Modifier.padding(horizontal = 14.dp, vertical = 8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Icon(icon, label, tint = if (on) g.ink else g.ink3, modifier = Modifier.size(22.dp))
                Text(label, color = if (on) g.ink else g.ink3, fontSize = 10.sp)
            }
        }
    }
}
