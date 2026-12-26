package sa.yourmark.motionreel.ui

import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.ExperimentalComposeUiApi
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.testTagsAsResourceId
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.chrisbanes.haze.HazeState
import dev.chrisbanes.haze.HazeStyle
import dev.chrisbanes.haze.HazeTint
import dev.chrisbanes.haze.haze
import dev.chrisbanes.haze.hazeChild
import kotlinx.coroutines.delay
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.ui.components.Ask
import sa.yourmark.motionreel.ui.components.Btn
import sa.yourmark.motionreel.ui.components.Chip
import sa.yourmark.motionreel.ui.components.Field
import sa.yourmark.motionreel.ui.components.Ico
import sa.yourmark.motionreel.ui.components.Line
import sa.yourmark.motionreel.ui.components.Seg
import sa.yourmark.motionreel.ui.components.Sheet
import sa.yourmark.motionreel.ui.components.ThinSlider
import sa.yourmark.motionreel.ui.components.Tx
import sa.yourmark.motionreel.ui.components.ambient
import sa.yourmark.motionreel.ui.components.glass
import sa.yourmark.motionreel.ui.components.glassShadow
import sa.yourmark.motionreel.ui.components.sheen
import sa.yourmark.motionreel.ui.components.press
import sa.yourmark.motionreel.ui.editor.EditorScreen
import sa.yourmark.motionreel.ui.screens.AccountScreen
import sa.yourmark.motionreel.ui.screens.ActivityScreen
import sa.yourmark.motionreel.ui.screens.AuthScreen
import sa.yourmark.motionreel.ui.screens.DevicesScreen
import sa.yourmark.motionreel.ui.screens.LibraryScreen
import sa.yourmark.motionreel.ui.screens.LockScreen
import sa.yourmark.motionreel.ui.screens.ProjectsScreen
import sa.yourmark.motionreel.ui.screens.SecurityScreen
import sa.yourmark.motionreel.ui.screens.TemplateScreen
import sa.yourmark.motionreel.ui.screens.UpdatesScreen
import sa.yourmark.motionreel.ui.store.PlansScreen
import sa.yourmark.motionreel.ui.store.ProductScreen
import sa.yourmark.motionreel.ui.store.PurchasesScreen
import sa.yourmark.motionreel.ui.store.StoreScreen
import sa.yourmark.motionreel.ui.store.shopWords
import sa.yourmark.motionreel.ui.theme.tone
import kotlin.math.roundToInt

@OptIn(ExperimentalComposeUiApi::class)
@Composable
fun AppRoot(st: AppState) {
    val locked by st.lock.locked.collectAsState()
    val ended by st.endedRemotely.collectAsState()
    var adding by remember { mutableStateOf(false) }
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    val screen = if (locked) "lock" else st.stack.last()
    var depth by remember { mutableIntStateOf(st.stack.size) }
    val forward = st.stack.size >= depth
    LaunchedEffect(st.stack.size) { depth = st.stack.size }
    val ctx = androidx.compose.ui.platform.LocalContext.current
    LaunchedEffect(ctx) { st.shop.said.collect { st.toast(ctx.getString(shopWords(it))) } }
    /* the store has a tab once there is something in it */
    val shelf by st.shop.products.collectAsState(); val plans by st.shop.plans.collectAsState(); val store = shelf.isNotEmpty() || plans.any { it.id != "free" }
    LaunchedEffect(Unit) { delay(700); st.engine.warm(st.language) }
    BackHandler(st.stack.size > 1 && screen != "editor") { st.back() }
    BackHandler(st.stack.size == 1 && screen in listOf("store", "projects", "account")) { st.go("library") }

    Box(Modifier.fillMaxSize().ambient(tone).semantics { testTagsAsResourceId = true }) {
        AnimatedContent(screen, transitionSpec = {
            val tabs = initialState in AppState.TABS && targetState in AppState.TABS
            val dir = (if (forward) 1 else -1) * (if (rtl) -1 else 1)
            when {
                tabs || targetState == "lock" || initialState == "lock" -> fadeIn(tween(220)) togetherWith fadeOut(tween(140))
                targetState == "editor" || initialState == "editor" -> (fadeIn(tween(260)) + scaleIn(tween(300), if (forward) .95f else 1.03f)) togetherWith (fadeOut(tween(180)) + scaleOut(tween(220), if (forward) 1.03f else .95f))
                else -> (fadeIn(tween(240)) + slideInHorizontally(tween(300)) { dir * it / 7 }) togetherWith (fadeOut(tween(160)) + slideOutHorizontally(tween(260)) { -dir * it / 12 })
            }
        }, label = "root", contentKey = { it }) { s ->
            when {
                s == "lock" -> LockScreen(st)
                s == "editor" -> EditorScreen(st)
                s == "auth" -> AuthScreen(st)
                s.startsWith("template:") -> TemplateScreen(st, s.substringAfter(':'), st::back)
                s in AppState.TABS -> Shell(s, store, st::go) { pad ->
                    when (s) {
                        "store" -> StoreScreen(st, pad)
                        "projects" -> ProjectsScreen(st, pad, st::openProject) { adding = true }
                        "account" -> AccountScreen(st, pad)
                        else -> LibraryScreen(st, pad, { st.go("template:$it") }, st::openProject) { adding = true }
                    }
                }
                else -> {
                    val pad = PaddingValues(top = WindowInsets.statusBars.asPaddingValues().calculateTopPadding(), bottom = WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding())
                    if (s.startsWith("product:")) ProductScreen(st, pad, s.substringAfter(':'))
                    else when (s) { "plans" -> PlansScreen(st, pad); "purchases" -> PurchasesScreen(st, pad); "security" -> SecurityScreen(st, pad); "devices" -> DevicesScreen(st, pad); "activity" -> ActivityScreen(st, pad); else -> UpdatesScreen(st, pad) }
                }
            }
        }
        Toasts(st, Modifier.align(Alignment.TopCenter))
    }
    if (adding) NewSheet(st) { adding = false }
    /* Android wants one yes before an app may install its own updates. Asked once, then never again. */
    var setup by remember { mutableStateOf(sa.yourmark.motionreel.BuildConfig.SELF_UPDATE && st.prefs.autoUpdate && !st.prefs.askedInstall && !st.updater.allowed) }
    val here = androidx.compose.ui.platform.LocalContext.current
    if (setup && screen in AppState.TABS && !adding) { Ask(stringResource(R.string.auto_ask), stringResource(R.string.auto_ask_b), stringResource(R.string.auto_ask_yes), stringResource(R.string.app_later),
        onNo = { setup = false; st.prefs.askedInstall = true }) { setup = false; st.prefs.askedInstall = true; (here as? android.app.Activity)?.let { st.updater.askPermission(it) } }; return }
    /* someone without notifications hears about a new app here, once per version */
    val fresh by st.updater.release.collectAsState(); var later by remember { mutableIntStateOf(st.prefs.laterApp) }
    fresh?.let { r -> if (r.code > later && !(st.prefs.autoUpdate && st.updater.allowed && st.updater.silent) && screen in AppState.TABS && !adding) Ask(stringResource(R.string.n_app_title, r.name), stringResource(R.string.app_keep), stringResource(R.string.app_update_now), stringResource(R.string.app_later),
        onNo = { st.prefs.laterApp = r.code; later = r.code }) { st.prefs.laterApp = r.code; later = r.code; st.openUpdates(true) } }
    if (ended) Sheet({ st.clearEnded() }, stringResource(R.string.ended_title)) { Column(Modifier.padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) { Tx(stringResource(R.string.ended_remote), color = tone.t2); Btn(stringResource(R.string.ok), Modifier.fillMaxWidth()) { st.clearEnded() } } }
}

@Composable
private fun Shell(route: String, store: Boolean, go: (String) -> Unit, content: @Composable (PaddingValues) -> Unit) {
    val top = WindowInsets.statusBars.asPaddingValues().calculateTopPadding(); val bottom = WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding()
    val haze = remember { HazeState() }
    Box(Modifier.fillMaxSize()) {
        /* everything that scrolls is what the glass above it blurs; older phones get the tint alone */
        Box(Modifier.fillMaxSize().haze(haze).ambient(tone)) { content(PaddingValues(top = top, bottom = bottom + 86.dp)) }
        val glassy = HazeStyle(backgroundColor = tone.app, tints = listOf(HazeTint(tone.app.copy(alpha = if (tone.dark) .64f else .62f))), blurRadius = 26.dp, noiseFactor = .04f)
        /* pictures pass under the status bar, its icons stay readable */
        Box(Modifier.fillMaxWidth().height(top + 10.dp).background(Brush.verticalGradient(0f to tone.app.copy(alpha = .94f), .7f to tone.app.copy(alpha = .7f), 1f to tone.app.copy(alpha = 0f))))
        val sh = RoundedCornerShape(32.dp)
        Row(Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(bottom = 10.dp, start = 18.dp, end = 18.dp).widthIn(max = 420.dp).fillMaxWidth().glassShadow(sh, true, 18.dp).clip(sh).hazeChild(haze, glassy).sheen(sh).padding(5.dp), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            Tab(Ico.Templates, stringResource(R.string.nav_templates), route == "library", "tab_library", Modifier.weight(1f)) { go("library") }
            if (store) Tab(Ico.Bag, stringResource(R.string.nav_store), route == "store", "tab_store", Modifier.weight(1f)) { go("store") }
            Tab(Ico.Folder, stringResource(R.string.nav_projects), route == "projects", "tab_projects", Modifier.weight(1f)) { go("projects") }
            Tab(Ico.User, stringResource(R.string.nav_account), route == "account", "tab_account", Modifier.weight(1f)) { go("account") }
        }
    }
}

@Composable
private fun Tab(icon: ImageVector, label: String, on: Boolean, tag: String, modifier: Modifier, click: () -> Unit) {
    val bg by animateColorAsState(if (on) (if (tone.dark) Color(0x29FFFFFF) else Color(0xC7FFFFFF)) else Color.Transparent, label = "tab")
    val fg = if (on) tone.t1 else tone.t2
    Column(modifier.testTag(tag).height(54.dp).press(label, scale = .95f, onClick = click).semantics { selected = on }.clip(RoundedCornerShape(27.dp)).background(bg).then(if (on) Modifier.sheen(RoundedCornerShape(27.dp)) else Modifier), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
        Icon(icon, null, tint = fg, modifier = Modifier.size(21.dp)); Tx(label, size = 11.sp, weight = FontWeight.Medium, color = fg, lines = 1)
    }
}

/** Short messages from the engine and the app, at the top, gone after a moment. */
@Composable
private fun Toasts(st: AppState, modifier: Modifier) {
    var text by remember { mutableStateOf("") }; var on by remember { mutableStateOf(false) }; var n by remember { mutableIntStateOf(0) }
    LaunchedEffect(Unit) { st.engine.messages.collect { if (it.isNotBlank() && st.stack.last() == "editor" && st.engine.opened.value) { text = it; n++ } } }
    val own by st.toast.collectAsState()
    LaunchedEffect(own) { own?.let { text = it; n++; st.toast(null) } }
    LaunchedEffect(n) { if (n > 0) { on = true; delay(2400); on = false } }
    AnimatedVisibility(on, modifier.statusBarsPadding().padding(top = 60.dp, start = 24.dp, end = 24.dp), enter = fadeIn() + slideInVertically { -it / 2 }, exit = fadeOut() + slideOutVertically { -it / 2 }) {
        val sh = RoundedCornerShape(22.dp)
        Box(Modifier.glass(sh, if (tone.dark) Color(0xE02A2D3A) else Color(0xDB15161C), e = 12.dp, strength = .25f).padding(horizontal = 16.dp, vertical = 10.dp)) { Tx(text, size = 13.sp, weight = FontWeight.Medium, color = Color(0xFFF4F5F6), lines = 2) }
    }
}

/** "+": start from photos, build a template from scenes, or bring back a project file. */
@Composable
private fun NewSheet(st: AppState, onClose: () -> Unit) {
    var build by remember { mutableStateOf(false) }
    val import = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { u -> if (u != null) { onClose(); st.importProject(u) } }
    Sheet(onClose, stringResource(if (build) R.string.new_template else R.string.nav_create)) {
        if (!build) {
            Line(stringResource(R.string.new_from_tpl), stringResource(R.string.new_from_tpl_s), Ico.Templates, arrow = true, onClick = { onClose(); st.go("library") })
            Line(stringResource(R.string.new_template), stringResource(R.string.new_template_s), Ico.Plus, arrow = true, onClick = { build = true })
            Line(stringResource(R.string.new_import), stringResource(R.string.new_import_s), Ico.Download, arrow = true, onClick = { import.launch(arrayOf("application/zip", "application/octet-stream", "application/x-zip-compressed")) })
        } else {
            val lib by st.library.data.collectAsState(); val ar = st.language == "ar"
            val def = stringResource(R.string.my_template)
            var name by remember { mutableStateOf("") }; var size by remember { mutableStateOf("916") }; var n by remember { mutableStateOf(5f) }; var style by remember { mutableStateOf(lib.styles.firstOrNull()?.key ?: "editorial") }
            Column(Modifier.padding(horizontal = 20.dp).imePadding(), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Field(name, { name = it }, hint = def)
                Seg(lib.sizes, size) { size = it }
                Row(verticalAlignment = Alignment.CenterVertically) { Tx(stringResource(R.string.slides), Modifier.padding(end = 14.dp), 13.sp, color = tone.t2); ThinSlider(n, 1f, 12f, 1f, Modifier.weight(1f)) { n = it }; Tx("${n.roundToInt()}", Modifier.padding(start = 12.dp), 13.sp, FontWeight.Medium, num = true) }
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) { lib.styles.forEach { s -> Chip(s.name(ar), s.key == style) { style = s.key } } }
                Btn(stringResource(R.string.create), Modifier.fillMaxWidth()) { onClose(); st.newTemplate(name.ifBlank { def }, size, n.roundToInt(), style) }
            }
        }
    }
}
