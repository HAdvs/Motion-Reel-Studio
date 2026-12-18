package sa.yourmark.motionreel.ui.screens

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.offset
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Backspace
import androidx.compose.material.icons.outlined.Fingerprint
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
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
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.fragment.app.FragmentActivity
import kotlinx.coroutines.launch
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.core.Biometric
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.Aurora
import sa.yourmark.motionreel.ui.components.GlassButton
import sa.yourmark.motionreel.ui.components.GlassPanel
import sa.yourmark.motionreel.ui.theme.LocalGlass
import kotlin.math.roundToInt

@Composable
fun LockScreen(st: AppState) {
    val g = LocalGlass.current
    val ctx = LocalContext.current
    val act = ctx as FragmentActivity
    val bioOk = st.secure.biometricEnabled && Biometric.available(ctx)
    var pin by remember { mutableStateOf("") }
    var err by remember { mutableStateOf<String?>(null) }
    val shake = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()
    val titleBio = stringResource(R.string.bio_title); val subBio = stringResource(R.string.bio_sub)
    val wrong = stringResource(R.string.pin_wrong)
    val lockedFmt = stringResource(R.string.pin_locked)

    fun bio() = Biometric.prompt(act, titleBio, subBio) { ok, _ -> if (ok) st.lock.unlocked() }
    LaunchedEffect(Unit) { if (bioOk) bio() }

    fun submit() {
        val now = System.currentTimeMillis()
        if (st.secure.lockoutUntil > now) { err = lockedFmt.format(((st.secure.lockoutUntil - now) / 1000).toInt() + 1); pin = ""; return }
        if (st.secure.verifyPin(pin)) { st.lock.unlocked(); return }
        val n = st.secure.failedUnlocks + 1; st.secure.failedUnlocks = n
        if (n >= 5) st.secure.lockoutUntil = now + 30_000L * (1 shl minOf(n - 5, 6))
        st.log("unlock_failed", n.toString())
        err = wrong; pin = ""
        scope.launch { for (x in listOf(18f, -16f, 12f, -8f, 4f, 0f)) shake.animateTo(x, spring(stiffness = 3000f)) }
    }

    Box(Modifier.fillMaxSize()) {
        Aurora()
        Column(Modifier.fillMaxSize().padding(28.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
            GlassPanel(corner = 40.dp, padding = 22.dp, strong = true) { Icon(Icons.Outlined.Lock, null, tint = g.ink, modifier = Modifier.size(34.dp)) }
            Spacer(Modifier.height(22.dp))
            Text(stringResource(R.string.lock_title), style = androidx.compose.material3.MaterialTheme.typography.headlineSmall)
            Text(stringResource(R.string.lock_sub), color = g.ink3, fontSize = 14.sp)
            Spacer(Modifier.height(28.dp))
            if (st.secure.hasPin) {
                Row(Modifier.offset { IntOffset(shake.value.roundToInt(), 0) }, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    repeat(6) { i -> Box(Modifier.size(14.dp).clip(CircleShape).background(if (i < pin.length) g.ink else g.edgeHi)) }
                }
                Text(err ?: " ", color = g.bad, fontSize = 13.sp, modifier = Modifier.padding(top = 12.dp))
                Spacer(Modifier.height(10.dp))
                val keys = listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "bio", "0", "del")
                keys.chunked(3).forEach { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(18.dp), modifier = Modifier.padding(vertical = 8.dp)) {
                        row.forEach { k ->
                            GlassPanel(Modifier.size(74.dp), corner = 37.dp, padding = 0.dp, onClick = {
                                when (k) { "del" -> pin = pin.dropLast(1); "bio" -> if (bioOk) bio()
                                    else -> if (pin.length < 6) { pin += k; err = null; if (pin.length == 6) submit() } }
                            }) {
                                Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                                    when (k) {
                                        "del" -> Icon(Icons.Outlined.Backspace, null, tint = g.ink2)
                                        "bio" -> if (bioOk) Icon(Icons.Outlined.Fingerprint, null, tint = g.accent, modifier = Modifier.size(30.dp))
                                        else -> Text(k, color = g.ink, fontSize = 28.sp, fontWeight = FontWeight.Light)
                                    }
                                }
                            }
                        }
                    }
                }
            } else {
                GlassButton(stringResource(R.string.unlock), Modifier.fillMaxWidth(), icon = Icons.Outlined.Fingerprint) { bio() }
            }
        }
    }
}
