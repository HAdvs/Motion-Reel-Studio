package sa.yourmark.motionreel.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.fragment.app.FragmentActivity
import kotlinx.coroutines.launch
import sa.yourmark.motionreel.BuildConfig
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.core.Biometric
import sa.yourmark.motionreel.data.model.ActivityItem
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.Ask
import sa.yourmark.motionreel.ui.components.Btn
import sa.yourmark.motionreel.ui.components.Caption
import sa.yourmark.motionreel.ui.components.Field
import sa.yourmark.motionreel.ui.components.FloatBtn
import sa.yourmark.motionreel.ui.components.Group
import sa.yourmark.motionreel.ui.components.Hair
import sa.yourmark.motionreel.ui.components.Ico
import sa.yourmark.motionreel.ui.components.Kind
import sa.yourmark.motionreel.ui.components.Line
import sa.yourmark.motionreel.ui.components.Panel
import sa.yourmark.motionreel.ui.components.Seg
import sa.yourmark.motionreel.ui.components.Sheet
import sa.yourmark.motionreel.ui.components.Title
import sa.yourmark.motionreel.ui.components.Toggle
import sa.yourmark.motionreel.ui.components.Tx
import sa.yourmark.motionreel.ui.components.ago
import sa.yourmark.motionreel.ui.components.bytes
import sa.yourmark.motionreel.ui.components.ltr
import sa.yourmark.motionreel.update.AppRelease
import sa.yourmark.motionreel.update.UpdateStep
import androidx.compose.ui.platform.testTag
import sa.yourmark.motionreel.ui.components.press
import sa.yourmark.motionreel.ui.theme.tone

private fun pads(pad: PaddingValues) = PaddingValues(start = 14.dp, end = 14.dp, top = pad.calculateTopPadding() + 8.dp, bottom = pad.calculateBottomPadding() + 16.dp)

/** Account, look and security on one calm page. */
@Composable
fun AccountScreen(st: AppState, pad: PaddingValues) {
    val user by st.user.collectAsState(); val sync by st.sync.collectAsState(); val online by st.online.collectAsState()
    val theme by st.theme.collectAsState(); val tool by st.toolActive.collectAsState(); val devices by st.devices.collectAsState()
    val act = LocalContext.current as FragmentActivity
    var out by remember { mutableStateOf(false) }
    val shelf by st.shop.products.collectAsState(); val plans by st.shop.plans.collectAsState(); val sub by st.shop.sub.collectAsState(); val news by st.shop.news.collectAsState(); val owned by st.shop.owned.collectAsState()
    LazyColumn(Modifier.fillMaxSize(), contentPadding = pads(pad), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item { Row(Modifier.fillMaxWidth().height(52.dp).padding(start = 4.dp), verticalAlignment = Alignment.CenterVertically) { Title(stringResource(R.string.account_title), Modifier.weight(1f)); if (user != null) SyncPill(sync, online) } }
        item {
            val u = user
            if (u == null) Panel(Modifier.fillMaxWidth(), radius = 20.dp, pad = 20.dp) {
                Column {
                    Icon(Ico.Cloud, null, tint = tone.accL, modifier = Modifier.size(28.dp))
                    Tx(stringResource(R.string.cloud_card_t), Modifier.padding(top = 10.dp), 17.sp, FontWeight.SemiBold)
                    Tx(stringResource(if (st.cloudReady) R.string.cloud_card_b else R.string.cloud_off_body), Modifier.padding(top = 4.dp, bottom = 16.dp), 13.sp, color = tone.t2)
                    if (st.cloudReady) Btn(stringResource(R.string.sign_in), Modifier.fillMaxWidth()) { st.go("auth") }
                }
            } else Panel(Modifier.fillMaxWidth(), radius = 20.dp, pad = 16.dp) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    val n = u.displayName?.ifBlank { null } ?: u.email?.substringBefore('@') ?: "—"
                    Box(Modifier.size(48.dp).clip(CircleShape).background(tone.acc), contentAlignment = Alignment.Center) { Tx(n.take(1).uppercase(), size = 19.sp, weight = FontWeight.SemiBold, color = tone.accT) }
                    Column(Modifier.padding(start = 14.dp).weight(1f)) { Tx(n, size = 16.sp, weight = FontWeight.SemiBold, lines = 1); Tx(u.email ?: "", size = 12.sp, color = tone.t3, lines = 1) }
                }
            }
        }
        if (user != null && (shelf.isNotEmpty() || plans.any { it.id != "free" } || sub != null || owned.isNotEmpty())) item { Group { Line(stringResource(R.string.my_store), icon = Ico.Bag, value = news.count { !it.read }.takeIf { it > 0 }?.toString(), arrow = true, onClick = { st.go("purchases") }) } }
        item { Panel(Modifier.fillMaxWidth()) { Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Tx(stringResource(R.string.appearance), size = 13.sp, weight = FontWeight.Medium, color = tone.t2)
            Seg(listOf("light" to stringResource(R.string.theme_light), "dark" to stringResource(R.string.theme_dark), "system" to stringResource(R.string.theme_system)), theme) { st.setTheme(it) }
            Tx(stringResource(R.string.language), size = 13.sp, weight = FontWeight.Medium, color = tone.t2)
            Seg(listOf("ar" to "العربية", "en" to "English"), st.language) { st.setLanguage(it) }
        } } }
        item { Group {
            Line(stringResource(R.string.security), icon = Ico.Lock, value = stringResource(if (st.secure.lockEnabled) R.string.on else R.string.off), arrow = true, onClick = { st.go("security") }); Hair()
            if (user != null) {
                Line(stringResource(R.string.devices), icon = Ico.Phone, value = devices.count { !it.revoked }.takeIf { it > 0 }?.toString(), arrow = true, onClick = { st.go("devices") }); Hair()
                Line(stringResource(R.string.activity), icon = Ico.Clock, arrow = true, onClick = { st.go("activity") }); Hair()
            }
            Line(stringResource(R.string.updates), icon = Ico.Swap, value = tool.version, arrow = true, onClick = { st.go("updates") }); Hair()
            Line(stringResource(R.string.contact), icon = Ico.Globe, arrow = true, onClick = { runCatching { act.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://bio.site/H_Advs"))) } })
        } }
        if (user != null) item { Group { Line(stringResource(R.string.signout), icon = Ico.Out, tint = tone.bad, onClick = { out = true }) } }
        item { Column(Modifier.fillMaxWidth().padding(top = 14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Logo(Modifier.height(24.dp)); Tx(stringResource(R.string.app_version, BuildConfig.VERSION_NAME), Modifier.padding(top = 8.dp), 11.sp, color = tone.t3)
            Tx(stringResource(R.string.credit), size = 11.sp, color = tone.t3, align = TextAlign.Center)
        } }
    }
    if (out) Ask(stringResource(R.string.signout), stringResource(R.string.signout_b), stringResource(R.string.signout), stringResource(R.string.cancel), true, { out = false }) { out = false; st.signOut() }
}

@Composable
fun SubPage(title: String, pad: PaddingValues, onBack: () -> Unit, content: androidx.compose.foundation.lazy.LazyListScope.() -> Unit) {
    LazyColumn(Modifier.fillMaxSize().imePadding(), contentPadding = pads(pad), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item { Row(Modifier.fillMaxWidth().height(56.dp), verticalAlignment = Alignment.CenterVertically) { FloatBtn(Ico.Back, stringResource(R.string.back), onClick = onBack); Tx(title, Modifier.padding(start = 14.dp), 20.sp, FontWeight.SemiBold) } }
        content()
    }
}

@Composable
fun SecurityScreen(st: AppState, pad: PaddingValues) {
    val act = LocalContext.current as FragmentActivity
    var lockOn by remember { mutableStateOf(st.secure.lockEnabled) }; var bioOn by remember { mutableStateOf(st.secure.biometricEnabled) }; var hasPin by remember { mutableStateOf(st.secure.hasPin) }
    var after by remember { mutableIntStateOf(st.secure.lockAfterSec) }; var idle by remember { mutableIntStateOf(st.secure.idleLockMin) }
    var pinDlg by remember { mutableStateOf(false) }; var enableAfterPin by remember { mutableStateOf(false) }
    val km = act.getSystemService(android.app.KeyguardManager::class.java); val bioAvail = remember { Biometric.available(act) }
    SubPage(stringResource(R.string.security), pad, st::back) {
        item { Group {
            Line(stringResource(R.string.lock_app), stringResource(R.string.lock_app_sub), Ico.Lock) { Toggle(lockOn, stringResource(R.string.lock_app)) { v ->
                if (v && !hasPin && km?.isDeviceSecure != true) { enableAfterPin = true; pinDlg = true } else verifyThen(act) { st.secure.lockEnabled = v; lockOn = v; if (!v) st.lock.disable() } } }
            if (bioAvail) { Hair(); Line(stringResource(R.string.lock_bio), stringResource(R.string.lock_bio_sub), Ico.Finger) { Toggle(bioOn, stringResource(R.string.lock_bio)) { st.secure.biometricEnabled = it; bioOn = it } } }
            Hair(); Line(stringResource(if (hasPin) R.string.lock_pin_change else R.string.lock_pin_set), stringResource(R.string.lock_pin_sub), Ico.Grid, arrow = true, onClick = { verifyThen(act) { pinDlg = true } })
            if (hasPin) { Hair(); Line(stringResource(R.string.lock_pin_remove), icon = Ico.Trash, tint = tone.bad, onClick = { verifyThen(act) { st.secure.clearPin(); hasPin = false } }) }
        } }
        if (lockOn) {
            item { Panel(Modifier.fillMaxWidth()) { Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Tx(stringResource(R.string.lock_after), size = 13.sp, weight = FontWeight.Medium, color = tone.t2)
                Seg(listOf(0 to stringResource(R.string.immediately), 30 to stringResource(R.string.sec_30), 60 to stringResource(R.string.min_1), 300 to stringResource(R.string.min_5)), after) { after = it; st.secure.lockAfterSec = it }
                Tx(stringResource(R.string.lock_idle), size = 13.sp, weight = FontWeight.Medium, color = tone.t2)
                Seg(listOf(1 to stringResource(R.string.min_1), 5 to stringResource(R.string.min_5), 15 to stringResource(R.string.min_15), 0 to stringResource(R.string.never)), idle) { idle = it; st.secure.idleLockMin = it }
            } } }
        }
    }
    if (pinDlg) Sheet({ pinDlg = false }, stringResource(R.string.lock_pin_set)) {
        var a by remember { mutableStateOf("") }; var b by remember { mutableStateOf("") }; var e by remember { mutableStateOf(false) }
        Column(Modifier.padding(horizontal = 20.dp).imePadding(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Field(a, { if (it.length <= 6 && it.all(Char::isDigit)) a = it }, hint = stringResource(R.string.pin_new), password = true, keyboard = KeyboardType.NumberPassword)
            Field(b, { if (it.length <= 6 && it.all(Char::isDigit)) b = it }, hint = stringResource(R.string.pin_confirm), password = true, keyboard = KeyboardType.NumberPassword)
            if (e) Tx(stringResource(R.string.pin_mismatch), size = 13.sp, color = tone.bad)
            Btn(stringResource(R.string.save), Modifier.fillMaxWidth()) {
                if (a.length == 6 && a == b) { st.secure.setPin(a); hasPin = true; pinDlg = false; if (enableAfterPin) { st.secure.lockEnabled = true; lockOn = true; enableAfterPin = false } } else e = true
            }
        }
    }
}

@Composable
fun DevicesScreen(st: AppState, pad: PaddingValues) {
    val act = LocalContext.current as FragmentActivity
    val devices by st.devices.collectAsState(); var all by remember { mutableStateOf(false) }
    SubPage(stringResource(R.string.devices), pad, st::back) {
        item { Group {
            if (devices.isEmpty()) Line(stringResource(R.string.devices_empty), icon = Ico.Phone)
            devices.forEachIndexed { i, d ->
                if (i > 0) Hair()
                Line(d.model.ifBlank { d.platform }, if (d.revoked) stringResource(R.string.revoked) else if (d.current) stringResource(R.string.this_device) else stringResource(R.string.last_seen, ago(d.lastSeen)), if (d.platform == "android") Ico.Phone else Ico.Laptop) {
                    if (!d.current && !d.revoked) Tx(stringResource(R.string.revoke), Modifier.press(d.model + " " + stringResource(R.string.revoke)) { verifyThen(act) { st.revoke(d.id) } }.padding(8.dp), 13.sp, FontWeight.Medium, tone.bad)
                }
            }
        } }
        item { Btn(stringResource(R.string.signout_all), Modifier.fillMaxWidth(), Kind.Danger) { all = true } }
    }
    if (all) Ask(stringResource(R.string.signout_all), stringResource(R.string.signout_all_confirm), stringResource(R.string.signout), stringResource(R.string.cancel), true, { all = false }) { all = false; verifyThen(act) { st.signOutEverywhere() } }
}

@Composable
fun UpdatesScreen(st: AppState, pad: PaddingValues) {
    val tool by st.toolActive.collectAsState(); val remote by st.toolRemote.collectAsState()
    var busy by remember { mutableStateOf(false) }; var msg by remember { mutableStateOf<Int?>(null) }; val scope = rememberCoroutineScope()
    var alerts by remember { mutableStateOf(st.prefs.updateAlerts) }; var auto by remember { mutableStateOf(st.prefs.autoUpdate) }
    val ar = st.language == "ar"; val r = remote; val upd = r != null && st.toolUpdate; val notes = r?.notes ?: tool.notes
    val fresh by st.updater.release.collectAsState(); val step by st.updater.step.collectAsState(); val act = LocalContext.current as FragmentActivity
    SubPage(stringResource(R.string.updates), pad, st::back) {
        if (BuildConfig.SELF_UPDATE) item { AppUpdatePanel(st, fresh, step, act) }
        item { Panel(Modifier.fillMaxWidth(), radius = 20.dp, pad = 18.dp) { Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Tx(stringResource(R.string.tool_version, tool.version), size = 17.sp, weight = FontWeight.SemiBold)
            Tx(stringResource(if (upd) R.string.update_available else R.string.up_to_date, r?.version ?: tool.version), size = 13.sp, color = tone.t2)
            val needsApp = upd && r!!.minApp > BuildConfig.VERSION_CODE
            if (upd) Tx(stringResource(if (r!!.notes.firstOrNull { it.version == r.version }?.mandatory == true) R.string.n_update_mandatory else R.string.n_update_optional), size = 13.sp, weight = FontWeight.Medium, color = tone.t2)
            if (needsApp) Tx(stringResource(R.string.needs_app_update), size = 13.sp, color = tone.warn)
            msg?.let { Tx(stringResource(it), size = 13.sp, color = tone.t2) }
            if (!needsApp) Btn(stringResource(if (upd) R.string.install_update else R.string.check_updates), Modifier.fillMaxWidth().padding(top = 8.dp), if (upd) Kind.Primary else Kind.Soft, busy = busy) {
                busy = true; scope.launch { if (upd) msg = if (st.installTool()) R.string.update_done else R.string.update_failed else { st.checkTool(); msg = null }; busy = false }
            }
        } } }
        item { Group { Line(stringResource(R.string.auto_update), stringResource(R.string.auto_update_sub)) { Toggle(auto, stringResource(R.string.auto_update)) { auto = it; st.setAutoUpdate(it) } }; Hair(); Line(stringResource(R.string.update_alerts), stringResource(R.string.update_alerts_sub)) { Toggle(alerts, stringResource(R.string.update_alerts)) { alerts = it; st.setUpdateAlerts(it) } } } }
        if (notes.isNotEmpty()) item { Caption(stringResource(R.string.changelog), Modifier.padding(top = 8.dp)) }
        items(notes) { n -> Panel(Modifier.fillMaxWidth()) { Column { Row { Tx(n.version, size = 13.sp, weight = FontWeight.SemiBold, num = true); Tx("   " + n.date, size = 12.sp, color = tone.t3, num = true) }; Tx(if (ar) n.ar.ifBlank { n.en } else n.en, Modifier.padding(top = 4.dp), 13.sp, color = tone.t2) } } }
    }
}

/** The app itself: one press downloads the new build and hands it to Android to install. */
@Composable
private fun AppUpdatePanel(st: AppState, fresh: AppRelease?, step: UpdateStep, act: FragmentActivity) = Panel(Modifier.fillMaxWidth(), radius = 20.dp, pad = 18.dp) { Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
    Tx(stringResource(R.string.app_name_v, ltr(BuildConfig.VERSION_NAME)), size = 17.sp, weight = FontWeight.SemiBold)
    if (fresh == null) Tx(stringResource(R.string.app_latest), size = 13.sp, color = tone.t2)
    else {
        Tx(stringResource(R.string.app_new, ltr(fresh.name), ltr(bytes(fresh.size))), size = 13.sp, color = tone.t2)
        when (step) {
            is UpdateStep.Downloading -> {
                Tx(stringResource(R.string.app_downloading, ltr("${step.percent}%")), Modifier.padding(top = 6.dp).testTag("update_progress"), 13.sp, FontWeight.Medium)
                Box(Modifier.fillMaxWidth().height(6.dp).clip(CircleShape).background(tone.track)) { Box(Modifier.fillMaxWidth(step.percent / 100f).height(6.dp).clip(CircleShape).background(tone.accL)) }
            }
            UpdateStep.Ready -> { Tx(stringResource(R.string.app_ready), Modifier.padding(top = 6.dp).testTag("update_ready"), 13.sp, FontWeight.Medium); Btn(stringResource(R.string.app_install_now), Modifier.fillMaxWidth().padding(top = 8.dp).testTag("update_app")) { st.updater.start() } }
            UpdateStep.Installing -> Tx(stringResource(R.string.app_installing), Modifier.padding(top = 6.dp), 13.sp, FontWeight.Medium)
            UpdateStep.NeedsPermission -> { Tx(stringResource(R.string.app_allow_why), Modifier.padding(top = 6.dp), 13.sp); Btn(stringResource(R.string.app_allow), Modifier.fillMaxWidth().padding(top = 8.dp).testTag("update_allow")) { st.updater.askPermission(act) } }
            else -> {
                if (step is UpdateStep.Failed) Tx(stringResource(when (step.why) { "network" -> R.string.app_e_network; "damaged" -> R.string.app_e_damaged; "storage" -> R.string.app_e_storage; "cancelled" -> R.string.app_e_cancelled; else -> R.string.update_failed }), Modifier.testTag("update_error"), 13.sp, color = tone.warn)
                Btn(stringResource(R.string.app_update_now), Modifier.fillMaxWidth().padding(top = 8.dp).testTag("update_app"), icon = Ico.Download) { st.updater.start() }
            }
        }
    }
} }

@Composable
fun ActivityScreen(st: AppState, pad: PaddingValues) {
    val acts by st.activity.collectAsState()
    SubPage(stringResource(R.string.activity), pad, st::back) {
        if (acts.isEmpty()) item { Tx(stringResource(R.string.activity_empty), Modifier.padding(8.dp), color = tone.t3) }
        else item { Group { acts.forEachIndexed { i, a -> if (i > 0) Hair(); ActivityLine(a) } } }
    }
}

@Composable
private fun ActivityLine(a: ActivityItem) {
    val (l, ic) = when (a.type) {
        "signin" -> R.string.act_signin to Ico.User; "signout" -> R.string.act_signout to Ico.Out; "signout_all" -> R.string.act_signout_all to Ico.Out; "signin_failed" -> R.string.act_signin_failed to Ico.Lock
        "unlock_failed" -> R.string.act_unlock_failed to Ico.Lock; "device_new" -> R.string.act_device_new to Ico.Phone; "device_revoked" -> R.string.act_device_revoked to Ico.Phone
        "project_saved" -> R.string.act_project_saved to Ico.Folder; "project_deleted" -> R.string.act_project_deleted to Ico.Trash; "sync_conflict" -> R.string.act_sync_conflict to Ico.Copy
        "export" -> R.string.act_export to Ico.Download; "tool_updated" -> R.string.act_tool_updated to Ico.Swap; else -> R.string.act_other to Ico.Clock
    }
    Line(stringResource(l), listOf(a.detail.takeIf { it.length > 1 && it != "android" }, a.device).filterNotNull().filter { it.isNotBlank() }.distinct().joinToString("  ·  "), ic, value = ago(a.at))
}
