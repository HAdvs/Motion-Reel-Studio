package sa.yourmark.motionreel.ui.screens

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
import androidx.compose.material.icons.automirrored.outlined.Logout
import androidx.compose.material.icons.outlined.Devices
import androidx.compose.material.icons.outlined.Fingerprint
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.Password
import androidx.compose.material.icons.outlined.PhoneAndroid
import androidx.compose.material.icons.outlined.Laptop
import androidx.compose.material.icons.outlined.Timer
import androidx.compose.material.icons.outlined.TouchApp
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.fragment.app.FragmentActivity
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.core.Biometric
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.GlassButton
import sa.yourmark.motionreel.ui.components.GlassField
import sa.yourmark.motionreel.ui.components.SectionTitle
import sa.yourmark.motionreel.ui.components.SettingRow
import sa.yourmark.motionreel.ui.components.ago
import sa.yourmark.motionreel.ui.theme.LocalGlass

@Composable
fun AccountScreen(st: AppState, pad: PaddingValues) {
    val g = LocalGlass.current
    val act = LocalContext.current as FragmentActivity
    val user by st.user.collectAsState()
    val devices by st.devices.collectAsState()
    var lockOn by remember { mutableStateOf(st.secure.lockEnabled) }
    var bioOn by remember { mutableStateOf(st.secure.biometricEnabled) }
    var hasPin by remember { mutableStateOf(st.secure.hasPin) }
    var after by remember { mutableIntStateOf(st.secure.lockAfterSec) }
    var idle by remember { mutableIntStateOf(st.secure.idleLockMin) }
    var pinDlg by remember { mutableStateOf(false) }
    var allDlg by remember { mutableStateOf(false) }
    var enableAfterPin by remember { mutableStateOf(false) }
    val km = act.getSystemService(android.app.KeyguardManager::class.java)
    val bioAvail = Biometric.available(act)
    val sw = SwitchDefaults.colors(checkedTrackColor = g.accent, checkedThumbColor = androidx.compose.ui.graphics.Color.White, uncheckedTrackColor = g.fillHi, uncheckedBorderColor = g.edgeHi)
    val afterOpts = listOf(0 to R.string.immediately, 30 to R.string.sec_30, 60 to R.string.min_1, 300 to R.string.min_5)
    val idleOpts = listOf(1 to R.string.min_1, 5 to R.string.min_5, 15 to R.string.min_15, 0 to R.string.never)

    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = pad.calculateTopPadding() + 12.dp, bottom = pad.calculateBottomPadding() + 24.dp)) {
        item {
            Text(stringResource(R.string.account_title), style = MaterialTheme.typography.displaySmall)
            Text(user?.email ?: "", color = g.ink3, fontSize = 14.sp, modifier = Modifier.padding(bottom = 18.dp))
            SectionTitle(stringResource(R.string.security))
            SettingRow(Icons.Outlined.Lock, stringResource(R.string.lock_app), stringResource(R.string.lock_app_sub), trailing = {
                Switch(lockOn, { v -> if (v && !hasPin && km?.isDeviceSecure != true) { enableAfterPin = true; pinDlg = true } else verifyThen(act) { st.secure.lockEnabled = v; lockOn = v; if (!v) st.lock.disable() } }, colors = sw)
            })
            if (bioAvail) SettingRow(Icons.Outlined.Fingerprint, stringResource(R.string.lock_bio), stringResource(R.string.lock_bio_sub), trailing = {
                Switch(bioOn, { v -> st.secure.biometricEnabled = v; bioOn = v }, colors = sw)
            })
            SettingRow(Icons.Outlined.Password, stringResource(if (hasPin) R.string.lock_pin_change else R.string.lock_pin_set), stringResource(R.string.lock_pin_sub)) { verifyThen(act) { pinDlg = true } }
            if (hasPin) SettingRow(Icons.Outlined.Password, stringResource(R.string.lock_pin_remove)) { verifyThen(act) { st.secure.clearPin(); hasPin = false } }
            SettingRow(Icons.Outlined.Timer, stringResource(R.string.lock_after), stringResource(afterOpts.first { it.first == after }.second)) {
                val i = afterOpts.indexOfFirst { it.first == after }; after = afterOpts[(i + 1) % afterOpts.size].first; st.secure.lockAfterSec = after
            }
            SettingRow(Icons.Outlined.TouchApp, stringResource(R.string.lock_idle), stringResource((idleOpts.firstOrNull { it.first == idle } ?: idleOpts[1]).second)) {
                val i = idleOpts.indexOfFirst { it.first == idle }; idle = idleOpts[(i + 1) % idleOpts.size].first; st.secure.idleLockMin = idle
            }
            SectionTitle(stringResource(R.string.devices), Modifier.padding(top = 14.dp))
        }
        items(devices, key = { it.id }) { d ->
            SettingRow(if (d.platform == "android") Icons.Outlined.PhoneAndroid else Icons.Outlined.Laptop,
                d.model.ifBlank { d.platform } + if (d.current) " · " + stringResource(R.string.this_device) else "",
                if (d.revoked) stringResource(R.string.revoked) else stringResource(R.string.last_seen, ago(d.lastSeen)),
                trailing = { if (!d.current && !d.revoked) TextButton({ verifyThen(act) { st.revoke(d.id) } }) { Text(stringResource(R.string.revoke), color = g.bad) } })
        }
        item {
            if (devices.isEmpty()) SettingRow(Icons.Outlined.Devices, stringResource(R.string.devices_empty))
            Column(Modifier.padding(top = 18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                GlassButton(stringResource(R.string.signout), Modifier.fillMaxWidth(), icon = Icons.AutoMirrored.Outlined.Logout, primary = false) { st.signOut() }
                TextButton({ allDlg = true }, Modifier.fillMaxWidth()) { Text(stringResource(R.string.signout_all), color = g.bad) }
            }
        }
    }

    if (pinDlg) {
        var a by remember { mutableStateOf("") }; var b by remember { mutableStateOf("") }; var e by remember { mutableStateOf(false) }
        AlertDialog({ pinDlg = false }, title = { Text(stringResource(R.string.lock_pin_set)) },
            text = { Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                GlassField(a, { if (it.length <= 6 && it.all(Char::isDigit)) a = it }, stringResource(R.string.pin_new), password = true, keyboard = KeyboardType.NumberPassword)
                GlassField(b, { if (it.length <= 6 && it.all(Char::isDigit)) b = it }, stringResource(R.string.pin_confirm), password = true, keyboard = KeyboardType.NumberPassword)
                if (e) Text(stringResource(R.string.pin_mismatch), color = g.bad, fontSize = 13.sp)
            } },
            confirmButton = { TextButton({ if (a.length == 6 && a == b) { st.secure.setPin(a); hasPin = true; pinDlg = false; if (enableAfterPin) { st.secure.lockEnabled = true; lockOn = true; enableAfterPin = false } } else e = true }) { Text(stringResource(R.string.save)) } },
            dismissButton = { TextButton({ pinDlg = false }) { Text(stringResource(R.string.cancel)) } })
    }
    if (allDlg) AlertDialog({ allDlg = false }, title = { Text(stringResource(R.string.signout_all)) }, text = { Text(stringResource(R.string.signout_all_confirm)) },
        confirmButton = { TextButton({ allDlg = false; verifyThen(act) { st.signOutEverywhere() } }) { Text(stringResource(R.string.signout_all), color = g.bad) } },
        dismissButton = { TextButton({ allDlg = false }) { Text(stringResource(R.string.cancel)) } })
}
