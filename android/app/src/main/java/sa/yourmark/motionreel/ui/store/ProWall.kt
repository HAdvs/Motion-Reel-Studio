package sa.yourmark.motionreel.ui.store

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.engine.EngineState
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.Btn
import sa.yourmark.motionreel.ui.components.Kind
import sa.yourmark.motionreel.ui.components.Seg
import sa.yourmark.motionreel.ui.components.Tx
import sa.yourmark.motionreel.ui.components.ltr
import sa.yourmark.motionreel.ui.theme.tone

/** A sheet lives in its own window, whose context only wraps the screen's. */
private tailrec fun Context.activity(): Activity? = when (this) { is Activity -> this; is ContextWrapper -> baseContext.activity(); else -> null }

@Composable
private fun Mark(modifier: Modifier = Modifier) = Box(modifier.clip(CircleShape).background(Color(0xFF17181B)).padding(horizontal = 8.dp, vertical = 1.dp)) { Tx("Pro", size = 11.sp, weight = FontWeight.SemiBold, color = Color.White, num = true) }

/** The mark on a template that needs a plan when it is saved. */
@Composable
fun ProMark(st: AppState, tpl: String, modifier: Modifier = Modifier) { val pro by st.shop.pro.collectAsState(); if (pro.marks(tpl)) Mark(modifier) }

/** Why saving the open design needs a plan, or nothing. */
@Composable
fun proNeeds(st: AppState, s: EngineState, kind: String): List<String> {
    val pro by st.shop.pro.collectAsState(); val r by st.shop.rights.collectAsState(); val plans by st.shop.plans.collectAsState()
    return pro.needs(s.tpl, s.res, kind, r, plans)
}

/** Asked at the moment of saving. The design stays open behind it, and saving goes on once the plan starts. */
@Composable
fun ProWall(st: AppState, s: EngineState, why: List<String>, kind: String) {
    val shop = st.shop; val plans by shop.plans.collectAsState(); val offers by shop.billing.offers.collectAsState(); val busy by shop.busy.collectAsState(); val user by st.user.collectAsState(); val sub by shop.sub.collectAsState()
    val ar = st.language == "ar"; val act = LocalContext.current.activity(); var period by rememberSaveable { mutableStateOf("monthly") }
    val paid = plans.filter { it.id != "free" }; val trial = paid.firstOrNull { it.trialDays > 0 }.takeIf { sub == null }
    /* with an account the button acts; without one, signing in comes first and brings them back here */
    fun go(f: () -> Unit) { if (user == null) { st.resume = kind; st.go("auth") } else f() }
    Column(Modifier.fillMaxWidth().testTag("pro_wall"), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Tx(stringResource(R.string.pro_title), size = 19.sp, weight = FontWeight.SemiBold)
        why.forEach { w -> Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) { Mark(); Tx(if (w == "tpl") stringResource(R.string.pro_tpl, s.title) else stringResource(R.string.pro_hd), size = 14.sp) } }
        Tx(stringResource(R.string.pro_why), size = 13.sp, color = tone.t2)
        if (trial != null) {
            Btn(androidx.compose.ui.res.pluralStringResource(R.plurals.pro_try, trial.trialDays, "${trial.trialDays}"), Modifier.fillMaxWidth().testTag("pro_trial"), busy = busy == "trial", height = 52.dp) { go { shop.trial(trial.id) } }
            Tx(stringResource(R.string.pro_try_note), size = 12.sp, color = tone.t3)
        }
        Seg(listOf("monthly" to stringResource(R.string.p_monthly), "yearly" to stringResource(R.string.p_yearly)), period, height = 42.dp) { period = it }
        paid.forEach { p -> val key = p.id + ":" + period; val o = offers?.get(key)
            if (o != null) Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) { Tx(p.name.of(ar), size = 15.sp, weight = FontWeight.SemiBold); Tx(ltr(o.price) + " " + stringResource(if (period == "yearly") R.string.each_year else R.string.each_month), size = 13.sp, color = tone.t2) }
                Btn(stringResource(R.string.b_subscribe), Modifier.testTag("pro_buy_" + p.id), if (trial == null && p == paid.first()) Kind.Primary else Kind.Soft, busy = busy == key, height = 44.dp) { go { act?.let { shop.buy(it, key) } } }
            }
        }
        if (offers != null && paid.none { offers!!.containsKey(it.id + ":" + period) }) Tx(stringResource(R.string.not_here), size = 13.sp, color = tone.t3)
        if (why == listOf("hd")) Btn(stringResource(R.string.pro_1080), Modifier.fillMaxWidth().testTag("pro_1080"), Kind.Soft) { st.engine.js("NAT.set('res','1080')"); st.engine.startExport(kind) }
        Tx(stringResource(R.string.plans_terms), size = 11.sp, color = tone.t3)
    }
}
