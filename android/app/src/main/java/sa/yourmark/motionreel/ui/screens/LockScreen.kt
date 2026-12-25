package sa.yourmark.motionreel.ui.screens

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.fragment.app.FragmentActivity
import kotlinx.coroutines.launch
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.core.Biometric
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.Btn
import sa.yourmark.motionreel.ui.components.Ico
import sa.yourmark.motionreel.ui.components.Tx
import sa.yourmark.motionreel.ui.components.lift
import sa.yourmark.motionreel.ui.components.press
import sa.yourmark.motionreel.ui.theme.tone
import kotlin.math.roundToInt

@Composable
fun LockScreen(st: AppState) {
    val ctx = LocalContext.current; val act = ctx as FragmentActivity
    val bioOk = st.secure.biometricEnabled && Biometric.available(ctx)
    var pin by remember { mutableStateOf("") }; var err by remember { mutableStateOf<String?>(null) }
    val shake = remember { Animatable(0f) }; val scope = rememberCoroutineScope()
    val titleBio = stringResource(R.string.bio_title); val subBio = stringResource(R.string.bio_sub); val wrong = stringResource(R.string.pin_wrong); val lockedFmt = stringResource(R.string.pin_locked)

    fun bio() = Biometric.prompt(act, titleBio, subBio) { ok, _ -> if (ok) st.lock.unlocked() }
    LaunchedEffect(Unit) { if (bioOk || !st.secure.hasPin) bio() }
    fun submit() {
        val now = System.currentTimeMillis()
        if (st.secure.lockoutUntil > now) { err = lockedFmt.format(((st.secure.lockoutUntil - now) / 1000 + 1).toString()); pin = ""; return }
        if (st.secure.verifyPin(pin)) { st.lock.unlocked(); return }
        val n = st.secure.failedUnlocks + 1; st.secure.failedUnlocks = n
        if (n >= 5) st.secure.lockoutUntil = now + 30_000L * (1 shl minOf(n - 5, 6))
        st.log("unlock_failed", n.toString()); err = wrong; pin = ""
        scope.launch { for (x in listOf(18f, -16f, 12f, -8f, 4f, 0f)) shake.animateTo(x, spring(stiffness = 3000f)) }
    }

    Column(Modifier.fillMaxSize().systemBarsPadding().padding(28.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
        Logo(Modifier.height(44.dp))
        Tx(stringResource(R.string.lock_title), Modifier.padding(top = 26.dp), 20.sp, FontWeight.SemiBold)
        Tx(stringResource(R.string.lock_sub), size = 13.sp, color = tone.t2)
        Spacer(Modifier.height(26.dp))
        if (st.secure.hasPin) CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
            Row(Modifier.offset { IntOffset(shake.value.roundToInt(), 0) }, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                repeat(6) { i -> val c by animateColorAsState(if (i < pin.length) tone.t1 else tone.line2, label = "d"); Box(Modifier.size(12.dp).clip(CircleShape).background(c)) }
            }
            Tx(err ?: " ", Modifier.padding(top = 10.dp, bottom = 10.dp), 13.sp, color = tone.bad)
            listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "bio", "0", "del").chunked(3).forEach { row ->
                Row(Modifier.padding(vertical = 7.dp), horizontalArrangement = Arrangement.spacedBy(18.dp)) {
                    row.forEach { k ->
                        if (k == "bio" && !bioOk) Spacer(Modifier.size(70.dp)) else {
                            val num = k.length == 1
                            Box(Modifier.size(70.dp).press(when (k) { "bio" -> titleBio; "del" -> "⌫"; else -> k }, scale = .92f) {
                                when (k) { "del" -> pin = pin.dropLast(1); "bio" -> bio(); else -> if (pin.length < 6) { pin += k; err = null; if (pin.length == 6) submit() } }
                            }.lift(CircleShape, num && !tone.dark, 6.dp).clip(CircleShape).background(if (num) tone.panel else Color.Transparent), contentAlignment = Alignment.Center) {
                                when (k) { "del" -> Icon(Ico.Back, null, tint = tone.t2, modifier = Modifier.size(24.dp)); "bio" -> Icon(Ico.Finger, null, tint = tone.accL, modifier = Modifier.size(30.dp)); else -> Tx(k, size = 25.sp, num = true) }
                            }
                        }
                    }
                }
            }
        } else Btn(stringResource(R.string.unlock), icon = Ico.Finger) { bio() }
    }
}
