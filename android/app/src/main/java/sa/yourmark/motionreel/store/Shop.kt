package sa.yourmark.motionreel.store

import android.app.Activity
import android.app.DownloadManager
import android.content.Context
import android.net.Uri
import android.os.Environment
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.ListenerRegistration
import com.google.firebase.firestore.Query
import com.google.firebase.functions.FirebaseFunctions
import com.google.firebase.functions.FirebaseFunctionsException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.tasks.await
import sa.yourmark.motionreel.core.FirebaseBoot
import sa.yourmark.motionreel.data.sha

data class Bi(val ar: String = "", val en: String = "") { fun of(arabic: Boolean) = if (arabic) ar.ifBlank { en } else en.ifBlank { ar } }
data class Plan(val id: String, val name: Bi, val about: Bi, val rank: Int, val downloads: Int, val commercial: Boolean, val monthly: Boolean, val yearly: Boolean, val trialDays: Int = 0)
data class Product(val id: String, val name: Bi, val about: Bi, val kind: String, val access: String, val minRank: Int, val priced: Boolean, val commercial: Boolean, val items: List<String>,
                   val poster: String, val preview: String, val format: String, val size: Long, val added: Long, val downloads: Long)
data class Rights(val plan: String = "free", val rank: Int = 0, val until: Long = 0, val products: Set<String> = emptySet()) { val live get() = until > System.currentTimeMillis() }
data class Subscription(val plan: String, val period: String, val status: String, val source: String, val periodEnd: Long, val until: Long, val renews: Boolean) {
    val live get() = status in listOf("active", "trial", "past_due") && until > System.currentTimeMillis()
}
data class Order(val id: String, val name: Bi, val item: String, val period: String, val method: String, val amount: Long, val currency: String, val status: String, val at: Long)
data class Owned(val id: String, val name: Bi, val commercial: Boolean, val at: Long)
data class News(val id: String, val type: String, val title: Bi, val body: Bi, val amount: Long, val currency: String, val date: Long, val at: Long, val read: Boolean)

/** What the owner marked as Pro: free to try, a plan is needed to save it. */
data class Pro(val on: Boolean = false, val hd: Boolean = false, val templates: Set<String> = emptySet()) {
    fun marks(tpl: String) = on && tpl in templates
    /** why saving this needs a plan ("tpl", "hd"), or nothing; never when there is no plan to buy */
    fun needs(tpl: String, res: Int, kind: String, r: Rights, plans: List<Plan>): List<String> =
        if (!on || r.live && r.rank > 0 || plans.none { it.id != "free" && (it.monthly || it.yearly) }) emptyList()
        else listOfNotNull("tpl".takeIf { marks(tpl) }, "hd".takeIf { hd && res > 1080 && kind in listOf("mp4", "batch") })
}

/**
 * The store: the same products, plans and rights as on the web, read live from Firestore.
 * Prices come from Google Play, rights from the server; the phone never grants itself anything.
 */
class Shop(private val ctx: Context, private val scope: CoroutineScope, val billing: Billing) {
    private val db get() = FirebaseFirestore.getInstance()
    private val fn get() = FirebaseFunctions.getInstance()

    private val _products = MutableStateFlow<List<Product>>(emptyList()); val products: StateFlow<List<Product>> = _products
    private val _plans = MutableStateFlow<List<Plan>>(emptyList()); val plans: StateFlow<List<Plan>> = _plans
    private val _pro = MutableStateFlow(Pro()); val pro: StateFlow<Pro> = _pro
    private val _rights = MutableStateFlow(Rights()); val rights: StateFlow<Rights> = _rights
    private val _sub = MutableStateFlow<Subscription?>(null); val sub: StateFlow<Subscription?> = _sub
    private val _owned = MutableStateFlow<List<Owned>>(emptyList()); val owned: StateFlow<List<Owned>> = _owned
    private val _orders = MutableStateFlow<List<Order>>(emptyList()); val orders: StateFlow<List<Order>> = _orders
    private val _news = MutableStateFlow<List<News>>(emptyList()); val news: StateFlow<List<News>> = _news
    /** the item being bought or fetched, so its button waits */
    private val _busy = MutableStateFlow(""); val busy: StateFlow<String> = _busy
    /** what happened, as a code the screen turns into words */
    private val _said = MutableSharedFlow<String>(extraBufferCapacity = 8); val said: SharedFlow<String> = _said

    private val open = mutableListOf<ListenerRegistration>(); private val mine = mutableListOf<ListenerRegistration>()
    private var uid: String? = null; private val claiming = Mutex(); private val done = HashSet<String>()

    init {
        scope.launch { billing.bought.collect { b -> if (b.pending) { _busy.value = ""; _said.emit("payment_pending") } else claim(b, true) } }
        scope.launch { billing.cancelled.collect { user -> _busy.value = ""; if (!user) _said.emit("try_again") } }
    }

    /** Products and plans are public. Until the store is open there are none, and the app shows no store. */
    fun start() {
        if (!FirebaseBoot.ready || open.isNotEmpty()) return
        open += db.collection("products").whereEqualTo("status", "published").limit(1000).addSnapshotListener { s, _ -> if (s != null) { _products.value = s.documents.mapNotNull(::product).sortedByDescending { it.added }; ask() } }
        open += db.document("config/pro").addSnapshotListener { d, _ -> if (d != null) _pro.value = Pro(d.getBoolean("on") == true, d.getBoolean("hd") == true, (d.get("templates") as? List<*>)?.filterIsInstance<String>()?.toSet().orEmpty()) }
        open += db.collection("plans").whereEqualTo("active", true).addSnapshotListener { s, _ -> if (s != null) { _plans.value = s.documents.mapNotNull(::plan).sortedBy { it.rank }; ask() } }
    }
    private fun ask() = billing.load(_plans.value.filter { it.id != "free" }.map { it.id }, _products.value.filter { it.priced }.map { it.id })

    fun account(id: String?) {
        if (uid == id) return
        uid = id; mine.forEach { it.remove() }; mine.clear(); done.clear(); _rights.value = Rights(); _sub.value = null; _owned.value = emptyList(); _orders.value = emptyList(); _news.value = emptyList()
        if (id == null || !FirebaseBoot.ready) return
        mine += db.document("entitlements/$id").addSnapshotListener { d, _ -> if (d != null) _rights.value = if (!d.exists()) Rights() else Rights(d.getString("plan") ?: "free", int(d, "rank"), long(d, "validUntil"), (d.get("products") as? List<*>)?.filterIsInstance<String>()?.toSet().orEmpty()) }
        mine += db.document("subscriptions/$id").addSnapshotListener { d, _ -> if (d != null) _sub.value = if (!d.exists()) null else Subscription(d.getString("plan") ?: "", d.getString("period") ?: "", d.getString("status") ?: "", d.getString("source") ?: "", long(d, "periodEnd"), long(d, "validUntil"), d.getBoolean("autoRenew") == true) }
        mine += db.collection("purchases").whereEqualTo("uid", id).addSnapshotListener { s, _ -> if (s != null) _owned.value = s.documents.filter { it.getString("status") == "owned" }.map { Owned(it.getString("productId") ?: "", bi(it, "name"), it.getString("license") == "commercial", long(it, "at")) }.sortedByDescending { it.at } }
        mine += db.collection("orders").whereEqualTo("uid", id).addSnapshotListener { s, _ -> if (s != null) _orders.value = s.documents.map { Order(it.id, bi(it, "name"), it.getString("itemId") ?: "", it.getString("period") ?: "", it.getString("method") ?: "", long(it, "amount"), it.getString("currency") ?: "SAR", it.getString("status") ?: "", long(it, "createdAt")) }.sortedByDescending { it.at } }
        mine += db.collection("users/$id/notifications").orderBy("at", Query.Direction.DESCENDING).limit(50).addSnapshotListener { s, _ -> if (s != null) _news.value = s.documents.map { d ->
            val x = d.get("data") as? Map<*, *> ?: emptyMap<String, Any>(); val n = { k: String -> (x[k] as? Number)?.toLong() ?: 0L }
            News(d.id, d.getString("type") ?: "", bi(x["title"]), bi(x["body"]), n("amount"), x["currency"] as? String ?: "SAR", maxOf(n("at"), n("until")), long(d, "at"), d.getBoolean("read") == true) } }
        check()
    }

    /** Purchases that Google finished while the app was closed, or whose answer was lost, are brought to the server. */
    fun check() { if (uid != null && FirebaseBoot.ready) scope.launch { billing.owned()?.filter { !it.acknowledged && !it.pending }?.forEach { claim(it, false) } } }

    fun restore() {
        if (_busy.value.isNotEmpty()) return
        _busy.value = "restore"
        scope.launch {
            val l = billing.owned()?.filter { !it.pending }
            when { l == null -> _said.emit("no_play"); l.isEmpty() -> _said.emit("nothing_to_restore"); else -> { done.clear(); val ok = l.count { claim(it, false) }; _said.emit(if (ok > 0) "restored" else "purchase_of_other_account") } }
            _busy.value = ""
        }
    }

    fun buy(activity: Activity, key: String) {
        val u = uid ?: return; if (_busy.value.isNotEmpty()) return
        _busy.value = key
        scope.launch {
            /* moving between plans replaces the subscription bought here, so there are never two */
            val old = if (':' in key && _sub.value?.let { it.live && it.source == "play" } == true) billing.owned()?.firstOrNull { it.plan && !it.pending }?.token else null
            val r = billing.buy(activity, key, tag(u), old)
            if (r != BuyResult.STARTED) { _busy.value = ""; when (r) { BuyResult.OWNED -> { check(); _said.emit("already_owned") }; BuyResult.UNAVAILABLE -> _said.emit("no_play"); BuyResult.FAILED -> _said.emit("try_again"); else -> Unit } }
        }
    }

    /** The free days are given by the server, once per account; nothing is charged and nothing renews. */
    fun trial(plan: String) {
        if (uid == null || _busy.value.isNotEmpty()) return
        _busy.value = "trial"
        scope.launch { val err = call("startTrial", mapOf("plan" to plan)).second; _busy.value = ""; _said.emit(err ?: "trial_on") }
    }

    private suspend fun claim(b: Bought, say: Boolean): Boolean = claiming.withLock {
        if (uid == null) { _busy.value = ""; return false }
        if (b.token in done) return true
        if (say) _said.emit("checking")
        val err = call("claimPlayPurchase", mapOf("token" to b.token, "kind" to if (b.plan) "plan" else "product")).second
        if (err == null) done += b.token
        if (say) { _busy.value = ""; _said.emit(err ?: "bought") }
        err == null
    }

    fun download(p: String, name: String) {
        if (_busy.value.isNotEmpty()) return
        _busy.value = p
        scope.launch {
            val (r, err) = call("getDownload", mapOf("productId" to p)); val url = r?.get("url") as? String
            if (err != null || url == null) _said.emit(err ?: "try_again") else runCatching {
                val u = Uri.parse(url); val ext = u.lastPathSegment.orEmpty().substringAfterLast('.', "").takeIf { it.length in 1..8 }?.let { ".$it" }.orEmpty()
                val file = name.replace(Regex("[^\\p{L}\\p{N} ._-]"), "").trim().ifBlank { p } + ext
                ctx.getSystemService(DownloadManager::class.java).enqueue(DownloadManager.Request(u).setTitle(file).setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED).setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, file))
            }.fold({ _said.emit("downloading") }, { _said.emit("try_again") })
            _busy.value = ""
        }
    }

    fun read() { val u = uid ?: return; _news.value.filter { !it.read }.forEach { db.document("users/$u/notifications/${it.id}").update("read", true) } }

    /** The server's answer, or the code of its refusal. */
    private suspend fun call(name: String, data: Map<String, Any>): Pair<Map<*, *>?, String?> = try { fn.getHttpsCallable(name).call(data).await().getData() as? Map<*, *> to null }
    catch (e: FirebaseFunctionsException) { null to if (e.code == FirebaseFunctionsException.Code.FAILED_PRECONDITION) e.message.orEmpty() else if (e.code == FirebaseFunctionsException.Code.UNAVAILABLE) "offline" else "try_again" }
    catch (e: kotlinx.coroutines.CancellationException) { throw e } catch (e: Exception) { null to "offline" }

    /* ---------- what an item means to this account ---------- */
    fun owns(p: Product, r: Rights) = p.id in r.products || _products.value.any { k -> k.id in r.products && p.id in k.items }
    fun canGet(p: Product, r: Rights) = owns(p, r) || p.access == "free" || p.access == "plan" && r.live && r.rank >= p.minRank

    companion object {
        /** the same mark the server expects on a purchase made for this account */
        fun tag(uid: String) = sha("mrs:$uid")
        private fun long(d: DocumentSnapshot, k: String) = (d.get(k) as? Number)?.toLong() ?: 0L
        private fun int(d: DocumentSnapshot, k: String) = long(d, k).toInt()
        private fun bi(v: Any?) = (v as? Map<*, *>)?.let { Bi(it["ar"] as? String ?: "", it["en"] as? String ?: "") } ?: Bi()
        private fun bi(d: DocumentSnapshot, k: String) = bi(d.get(k))
        private fun plan(d: DocumentSnapshot): Plan { val l = d.get("limits") as? Map<*, *>
            return Plan(d.id, bi(d, "name"), bi(d, "about"), int(d, "rank"), (l?.get("downloadsPerMonth") as? Number)?.toInt() ?: 0, d.getBoolean("commercial") == true, long(d, "monthly") > 0, long(d, "yearly") > 0, int(d, "trialDays")) }
        private fun product(d: DocumentSnapshot) = Product(d.id, bi(d, "name"), bi(d, "about"), d.getString("kind") ?: "", d.getString("access") ?: "", int(d, "minRank"), long(d, "price") > 0, d.getString("license") == "commercial",
            (d.get("items") as? List<*>)?.filterIsInstance<String>().orEmpty(), d.getString("poster") ?: "", d.getString("preview") ?: "", d.getString("format") ?: "", long(d, "size"), long(d, "addedAt"), long(d, "downloads"))
    }
}
