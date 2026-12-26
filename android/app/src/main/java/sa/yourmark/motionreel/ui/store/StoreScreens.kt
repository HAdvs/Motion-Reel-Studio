package sa.yourmark.motionreel.ui.store

import android.app.Activity
import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.staggeredgrid.LazyVerticalStaggeredGrid
import androidx.compose.foundation.lazy.staggeredgrid.StaggeredGridCells
import androidx.compose.foundation.lazy.staggeredgrid.StaggeredGridItemSpan
import androidx.compose.foundation.lazy.staggeredgrid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import sa.yourmark.motionreel.BuildConfig
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.store.News
import sa.yourmark.motionreel.store.Offer
import sa.yourmark.motionreel.store.Plan
import sa.yourmark.motionreel.store.Product
import sa.yourmark.motionreel.store.Rights
import sa.yourmark.motionreel.store.Shop
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.Btn
import sa.yourmark.motionreel.ui.components.Caption
import sa.yourmark.motionreel.ui.components.Chip
import sa.yourmark.motionreel.ui.components.Field
import sa.yourmark.motionreel.ui.components.FloatBtn
import sa.yourmark.motionreel.ui.components.Group
import sa.yourmark.motionreel.ui.components.Hair
import sa.yourmark.motionreel.ui.components.Ico
import sa.yourmark.motionreel.ui.components.Kind
import sa.yourmark.motionreel.ui.components.Line
import sa.yourmark.motionreel.ui.components.Panel
import sa.yourmark.motionreel.ui.components.Seg
import sa.yourmark.motionreel.ui.components.Title
import sa.yourmark.motionreel.ui.components.Tx
import sa.yourmark.motionreel.ui.components.bytes
import sa.yourmark.motionreel.ui.components.ltr
import sa.yourmark.motionreel.ui.components.press
import sa.yourmark.motionreel.ui.theme.tone
import java.text.NumberFormat
import java.util.Currency
import java.util.Locale

private val KINDS = linkedMapOf("template" to R.string.k_template, "logo" to R.string.k_logo, "video-template" to R.string.k_video_template, "reel" to R.string.k_reel, "ad" to R.string.k_ad, "type" to R.string.k_type, "transition" to R.string.k_transition,
    "background" to R.string.k_background, "video" to R.string.k_video, "photo" to R.string.k_photo, "sfx" to R.string.k_sfx, "music" to R.string.k_music, "pack" to R.string.k_pack)

/** The words for what the server or Google Play answered. */
fun shopWords(code: String): Int = when (code) {
    "bought" -> R.string.s_bought; "checking" -> R.string.s_checking; "restored" -> R.string.s_restored; "downloading" -> R.string.s_downloading; "payment_pending" -> R.string.s_pending
    "trial_on" -> R.string.s_trial_on; "trial_used", "trial_unavailable" -> R.string.s_trial_used
    "already_owned" -> R.string.s_owned; "no_play" -> R.string.s_no_play; "nothing_to_restore" -> R.string.s_nothing; "offline" -> R.string.err_network; "purchase_of_other_account" -> R.string.s_other_account
    "has_other_subscription" -> R.string.s_has_other; "needs_plan" -> R.string.s_needs_plan; "needs_purchase" -> R.string.s_needs_purchase; "download_limit" -> R.string.s_limit; "file_missing" -> R.string.s_no_file; "product_unavailable", "plan_unavailable" -> R.string.s_gone
    else -> R.string.err_generic
}

private fun date(ms: Long) = if (ms <= 0) "—" else ltr(java.text.SimpleDateFormat("yyyy/MM/dd", Locale.US).format(java.util.Date(ms)))
@Composable private fun money(minor: Long, cur: String, ar: Boolean): String {
    val n = NumberFormat.getNumberInstance(Locale.US).apply { minimumFractionDigits = if (minor % 100 == 0L) 0 else 2; maximumFractionDigits = 2 }.format(minor / 100.0)
    return if (cur == "SAR") stringResource(R.string.sar, n) else runCatching { ltr("$n " + Currency.getInstance(cur).currencyCode) }.getOrDefault("$n $cur")
}
@Composable private fun per(p: String) = when (p) { "monthly" -> stringResource(R.string.p_monthly); "yearly" -> stringResource(R.string.p_yearly); else -> "" }
private fun planName(l: List<Plan>, id: String, ar: Boolean) = l.firstOrNull { it.id == id }?.name?.of(ar)?.ifBlank { null } ?: id

@Composable
private fun label(shop: Shop, p: Product, r: Rights, offers: Map<String, Offer>?, plans: List<Plan>, ar: Boolean): String = when {
    shop.owns(p, r) -> stringResource(R.string.l_yours); p.access == "free" -> stringResource(R.string.l_free); shop.canGet(p, r) -> stringResource(R.string.l_in_plan)
    offers?.get(p.id) != null -> ltr(offers.getValue(p.id).price)
    p.access == "plan" -> plans.filter { it.id != "free" && it.rank >= p.minRank }.minByOrNull { it.rank }?.let { stringResource(R.string.l_plan, it.name.of(ar)) } ?: ""
    else -> ""
}

private fun pads(pad: PaddingValues) = PaddingValues(start = 14.dp, end = 14.dp, top = pad.calculateTopPadding() + 8.dp, bottom = pad.calculateBottomPadding() + 16.dp)

/** What can be bought or fetched, picture first. */
@Composable
fun StoreScreen(st: AppState, pad: PaddingValues) {
    val shop = st.shop; val all by shop.products.collectAsState(); val plans by shop.plans.collectAsState(); val r by shop.rights.collectAsState(); val offers by shop.billing.offers.collectAsState(); val sub by shop.sub.collectAsState()
    val ar = st.language == "ar"; var kind by rememberSaveable { mutableStateOf("") }; var q by rememberSaveable { mutableStateOf("") }; var searching by rememberSaveable { mutableStateOf(false) }
    val s = q.trim().lowercase(); val shown = all.filter { p -> (kind.isEmpty() || p.kind == kind) && (s.isEmpty() || listOf(p.name.ar, p.name.en, p.about.ar, p.about.en).any { it.lowercase().contains(s) }) }
    val sells = plans.any { it.id != "free" }
    LazyVerticalStaggeredGrid(StaggeredGridCells.Adaptive(152.dp), Modifier.fillMaxSize().testTag("store"), contentPadding = pads(pad), verticalItemSpacing = 16.dp, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        item(key = "top", span = StaggeredGridItemSpan.FullLine) { Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(Modifier.fillMaxWidth().height(52.dp).padding(start = 4.dp), verticalAlignment = Alignment.CenterVertically) { Title(stringResource(R.string.nav_store), Modifier.weight(1f)); FloatBtn(if (searching) Ico.Close else Ico.Search, stringResource(R.string.search)) { searching = !searching; if (!searching) q = "" } }
            if (searching) Field(q, { q = it }, hint = stringResource(R.string.search_store), icon = Ico.Search, bg = tone.panel, clear = true)
            if (sells) { val x = sub?.takeIf { it.live }; Group { Line(if (x != null) planName(plans, x.plan, ar) else stringResource(R.string.plans_t), if (x != null) stringResource(R.string.plan_yours) else stringResource(R.string.plans_s), Ico.Mark, arrow = true, onClick = { st.go("plans") }) } }
            val kinds = KINDS.keys.filter { k -> all.any { it.kind == k } }
            if (kinds.size > 1) LazyRow(horizontalArrangement = Arrangement.spacedBy(2.dp)) { item { Chip(stringResource(R.string.all), kind.isEmpty(), ground = true) { kind = "" } }; items(kinds) { k -> Chip(stringResource(KINDS.getValue(k)), kind == k, ground = true) { kind = k } } }
        } }
        if (shown.isEmpty()) item(key = "none", span = StaggeredGridItemSpan.FullLine) { Tx(stringResource(if (all.isEmpty()) R.string.store_empty else R.string.none_found), Modifier.padding(vertical = 40.dp, horizontal = 8.dp), color = tone.t3) }
        items(shown, key = { it.id }) { p -> Column(Modifier.testTag("product_" + p.id).press(p.name.of(ar), scale = .975f) { st.go("product:" + p.id) }) {
            RemoteImage(p.poster, Modifier.fillMaxWidth().aspectRatio(9f / 16f).clip(RoundedCornerShape(16.dp)))
            Tx(p.name.of(ar), Modifier.padding(top = 9.dp, start = 4.dp), 14.sp, FontWeight.Medium, lines = 1)
            Tx(label(shop, p, r, offers, plans, ar), Modifier.padding(start = 4.dp), 12.sp, color = tone.t2, lines = 1)
        } }
    }
}

@Composable
private fun Bar(st: AppState, title: String) = Row(Modifier.fillMaxWidth().height(52.dp), verticalAlignment = Alignment.CenterVertically) { FloatBtn(Ico.Back, stringResource(R.string.back)) { st.back() }; Tx(title, Modifier.padding(start = 12.dp).weight(1f), 17.sp, FontWeight.SemiBold, lines = 1) }

@Composable
fun ProductScreen(st: AppState, pad: PaddingValues, id: String) {
    val shop = st.shop; val all by shop.products.collectAsState(); val plans by shop.plans.collectAsState(); val r by shop.rights.collectAsState(); val offers by shop.billing.offers.collectAsState(); val busy by shop.busy.collectAsState(); val user by st.user.collectAsState()
    val ar = st.language == "ar"; val act = LocalContext.current as Activity; val p = all.firstOrNull { it.id == id }
    LazyColumn(Modifier.fillMaxSize(), contentPadding = pads(pad), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item { Bar(st, p?.let { stringResource(KINDS[it.kind] ?: R.string.nav_store) } ?: stringResource(R.string.nav_store)) }
        if (p == null) { item { Tx(stringResource(R.string.s_gone), Modifier.padding(8.dp), color = tone.t3) }; return@LazyColumn }
        item { Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { Box(Modifier.fillMaxWidth(.68f).aspectRatio(9f / 16f).clip(RoundedCornerShape(20.dp))) { RemoteImage(p.poster, Modifier.fillMaxSize(), 720); if (p.preview.isNotBlank()) LoopVideo(p.preview, Modifier.fillMaxSize()) } } }
        item { Column(Modifier.fillMaxWidth().padding(horizontal = 6.dp)) { Tx(p.name.of(ar), size = 21.sp, weight = FontWeight.SemiBold); if (p.about.of(ar).isNotBlank()) Tx(p.about.of(ar), Modifier.padding(top = 4.dp), 14.sp, color = tone.t2) } }
        item { Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            val offer = offers?.get(p.id); val get = shop.canGet(p, r); val signIn = { st.go("auth") }
            when {
                get -> Btn(stringResource(R.string.b_download), Modifier.fillMaxWidth().testTag("get"), icon = Ico.Download, busy = busy == p.id, height = 52.dp) { if (user == null) signIn() else shop.download(p.id, p.name.of(ar)) }
                offer != null -> Btn(stringResource(R.string.b_buy, ltr(offer.price)), Modifier.fillMaxWidth().testTag("buy"), busy = busy == p.id, height = 52.dp) { if (user == null) signIn() else shop.buy(act, p.id) }
                p.access == "purchase" && offers != null -> Tx(stringResource(R.string.not_here), Modifier.padding(horizontal = 6.dp), 13.sp, color = tone.t2)
            }
            if (!get && p.access == "plan" && plans.any { it.id != "free" }) Btn(stringResource(R.string.b_with_plan), Modifier.fillMaxWidth(), if (offer != null) Kind.Soft2 else Kind.Primary, height = 52.dp) { st.go("plans") }
        } }
        item { Group {
            val rows = listOfNotNull(R.string.f_license to stringResource(if (p.commercial) R.string.f_commercial else R.string.f_personal), p.format.takeIf { it.isNotBlank() }?.let { R.string.f_format to ltr(it) }, p.size.takeIf { it > 0 }?.let { R.string.f_size to ltr(bytes(it)) }, R.string.f_added to date(p.added))
            rows.forEachIndexed { i, (k, v) -> if (i > 0) Hair(); Line(stringResource(k), value = v) }
        } }
        val inside = p.items.mapNotNull { i -> all.firstOrNull { it.id == i } }
        if (inside.isNotEmpty()) item { Column { Caption(stringResource(R.string.in_pack)); Group { inside.forEachIndexed { i, x -> if (i > 0) Hair(); Line(x.name.of(ar), arrow = true, onClick = { st.go("product:" + x.id) }) } } } }
    }
}

@Composable
fun PlansScreen(st: AppState, pad: PaddingValues) {
    val shop = st.shop; val plans by shop.plans.collectAsState(); val offers by shop.billing.offers.collectAsState(); val sub by shop.sub.collectAsState(); val busy by shop.busy.collectAsState(); val user by st.user.collectAsState(); val pro by shop.pro.collectAsState()
    val ar = st.language == "ar"; val act = LocalContext.current as Activity; var period by rememberSaveable { mutableStateOf("monthly") }; val cur = sub?.takeIf { it.live }; val elsewhere = cur != null && cur.source != "play" && cur.source != "trial"
    LazyColumn(Modifier.fillMaxSize(), contentPadding = pads(pad), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item { Bar(st, stringResource(R.string.plans_t)) }
        item { Seg(listOf("monthly" to stringResource(R.string.p_monthly), "yearly" to stringResource(R.string.p_yearly)), period, height = 44.dp) { period = it } }
        items(plans, key = { it.id }) { p ->
            val key = p.id + ":" + period; val offer = offers?.get(key); val here = if (cur == null) p.id == "free" && user != null else cur.plan == p.id
            Panel(Modifier.fillMaxWidth().testTag("plan_" + p.id), pad = 18.dp) { Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) { Tx(p.name.of(ar), Modifier.weight(1f), 18.sp, FontWeight.SemiBold); if (here) Tx(stringResource(R.string.plan_yours), size = 12.sp, weight = FontWeight.Medium, color = tone.good) }
                if (p.about.of(ar).isNotBlank()) Tx(p.about.of(ar), size = 13.sp, color = tone.t2)
                if (p.id == "free") Tx(stringResource(R.string.l_free), size = 22.sp, weight = FontWeight.SemiBold) else if (offer != null) Row(verticalAlignment = Alignment.Bottom) { Tx(ltr(offer.price), size = 22.sp, weight = FontWeight.SemiBold); Tx("  " + stringResource(if (period == "yearly") R.string.each_year else R.string.each_month), size = 13.sp, color = tone.t2) }
                Tx("•  " + if (p.downloads < 0) stringResource(R.string.dl_unlimited) else stringResource(R.string.dl_month, ltr("${p.downloads}")), size = 13.sp, color = tone.t2)
                Tx("•  " + stringResource(if (p.commercial) R.string.use_commercial else R.string.use_personal), size = 13.sp, color = tone.t2)
                Tx("•  " + stringResource(if (!pro.on) R.string.all_studio else if (p.id == "free") R.string.pro_free else R.string.pro_all), size = 13.sp, color = tone.t2)
                if (p.id != "free" && !elsewhere && !(here && cur?.period == period)) {
                    if (offer != null) Btn(stringResource(if (cur?.source == "play") R.string.b_move else R.string.b_subscribe), Modifier.fillMaxWidth().padding(top = 6.dp).testTag("subscribe_" + p.id), busy = busy == key, height = 50.dp) { if (user == null) st.go("auth") else shop.buy(act, key) }
                    else if (offers != null) Tx(stringResource(R.string.not_here), Modifier.padding(top = 4.dp), 13.sp, color = tone.t3)
                }
            } }
        }
        item { Column(Modifier.padding(horizontal = 6.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            if (elsewhere) Tx(stringResource(R.string.sub_elsewhere), size = 13.sp, color = tone.t2)
            Tx(stringResource(R.string.plans_terms), size = 12.sp, color = tone.t3)
        } }
        item { Btn(stringResource(R.string.restore_buys), Modifier.fillMaxWidth(), Kind.Soft2, busy = busy == "restore") { if (user == null) st.go("auth") else shop.restore() } }
    }
}

@Composable
private fun words(n: News, ar: Boolean): String = when (n.type) {
    "message" -> n.title.of(ar) + "\n" + n.body.of(ar); "payment_paid" -> stringResource(R.string.n_paid, money(n.amount, n.currency, ar)); "payment_failed" -> stringResource(R.string.n_failed); "refunded" -> stringResource(R.string.n_refunded, money(n.amount, n.currency, ar))
    "bank_accepted" -> stringResource(R.string.n_bank_ok); "bank_rejected" -> stringResource(R.string.n_bank_no); "renewal_failed" -> stringResource(R.string.n_renew_failed, date(n.date)); "subscription_ended" -> stringResource(R.string.n_ended)
    "renews_soon" -> stringResource(R.string.n_renews, date(n.date)); "ends_soon" -> stringResource(R.string.n_ends, date(n.date)); else -> n.type
}

/** The subscription, what was bought, orders and store messages, in one place. */
@Composable
fun PurchasesScreen(st: AppState, pad: PaddingValues) {
    val shop = st.shop; val sub by shop.sub.collectAsState(); val owned by shop.owned.collectAsState(); val orders by shop.orders.collectAsState(); val news by shop.news.collectAsState(); val plans by shop.plans.collectAsState(); val busy by shop.busy.collectAsState()
    val ar = st.language == "ar"; val ctx = LocalContext.current
    LaunchedEffect(news.size) { shop.read() }
    LazyColumn(Modifier.fillMaxSize().testTag("purchases"), contentPadding = pads(pad), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item { Bar(st, stringResource(R.string.my_store)) }
        item { val s = sub?.takeIf { it.live }; Panel(Modifier.fillMaxWidth(), pad = 18.dp) { Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            if (s == null) { Tx(stringResource(R.string.no_sub), size = 15.sp, color = tone.t2); Btn(stringResource(R.string.plans_t), Modifier.fillMaxWidth(), Kind.Soft) { st.go("plans") } } else {
                Tx(planName(plans, s.plan, ar) + "  " + per(s.period), size = 18.sp, weight = FontWeight.SemiBold)
                Tx(stringResource(if (s.status == "past_due") R.string.sub_late else if (s.renews) R.string.sub_renews else R.string.sub_ends, date(s.periodEnd)), size = 13.sp, color = if (s.status == "past_due") tone.warn else tone.t2)
                if (s.source == "play") Btn(stringResource(R.string.manage_play), Modifier.fillMaxWidth(), Kind.Soft) { runCatching { ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/account/subscriptions?sku=${s.plan}&package=${BuildConfig.APPLICATION_ID}"))) } }
                else if (s.source != "trial") Tx(stringResource(R.string.sub_elsewhere), size = 13.sp, color = tone.t2)
            }
        } } }
        item { Column { Caption(stringResource(R.string.my_items)); Group {
            if (owned.isEmpty()) Tx(stringResource(R.string.no_items), Modifier.padding(16.dp), 13.sp, color = tone.t3)
            owned.forEachIndexed { i, o -> if (i > 0) Hair(); Line(o.name.of(ar).ifBlank { o.id }, stringResource(if (o.commercial) R.string.use_commercial else R.string.use_personal)) { Btn(stringResource(R.string.b_download), kind = Kind.Soft, busy = busy == o.id, height = 38.dp) { shop.download(o.id, o.name.of(ar)) } } }
        } } }
        if (orders.isNotEmpty()) item { Column { Caption(stringResource(R.string.my_orders)); Group { orders.filter { it.status in listOf("paid", "refunding", "refunded") }.forEachIndexed { i, o -> if (i > 0) Hair()
            Line((o.name.of(ar).ifBlank { o.item }) + " " + per(o.period), date(o.at) + if (o.status == "paid") "" else "  ·  " + stringResource(R.string.o_refunded), value = money(o.amount, o.currency, ar)) } } } }
        if (news.isNotEmpty()) item { Column { Caption(stringResource(R.string.my_news)); Group { news.forEachIndexed { i, n -> if (i > 0) Hair(); Column(Modifier.fillMaxWidth().padding(16.dp, 12.dp)) { Tx(words(n, ar), size = 13.sp); Tx(date(n.at), size = 11.sp, color = tone.t3) } } } } }
        item { Btn(stringResource(R.string.restore_buys), Modifier.fillMaxWidth(), Kind.Soft2, busy = busy == "restore") { shop.restore() } }
        item { Tx(stringResource(R.string.keep_note), Modifier.fillMaxWidth(), 12.sp, color = tone.t3, align = TextAlign.Center) }
    }
}
