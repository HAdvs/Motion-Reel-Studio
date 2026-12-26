package sa.yourmark.motionreel.store

import android.app.Activity
import android.content.Context
import com.android.billingclient.api.BillingClient
import com.android.billingclient.api.BillingClient.BillingResponseCode
import com.android.billingclient.api.BillingClient.ProductType
import com.android.billingclient.api.BillingClientStateListener
import com.android.billingclient.api.BillingFlowParams
import com.android.billingclient.api.BillingResult
import com.android.billingclient.api.PendingPurchasesParams
import com.android.billingclient.api.ProductDetails
import com.android.billingclient.api.Purchase
import com.android.billingclient.api.PurchasesUpdatedListener
import com.android.billingclient.api.QueryProductDetailsParams
import com.android.billingclient.api.QueryPurchasesParams
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlin.coroutines.resume

/**
 * Google Play Billing. A plan in the dashboard is a subscription in Play Console with the same id and
 * the base plans "monthly" and "yearly"; a product in the dashboard is a one-time product with the same id.
 */
class PlayBilling(ctx: Context, private val scope: CoroutineScope) : Billing, PurchasesUpdatedListener {
    override val offers = MutableStateFlow<Map<String, Offer>?>(null)
    override val bought = MutableSharedFlow<Bought>(extraBufferCapacity = 16)
    override val cancelled = MutableSharedFlow<Boolean>(extraBufferCapacity = 4)

    private class Item(val details: ProductDetails, val token: String)
    @Volatile private var items: Map<String, Item> = emptyMap()
    private val lock = Mutex()
    private val client = BillingClient.newBuilder(ctx).setListener(this)
        .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
        .enableAutoServiceReconnection().build()

    private suspend fun connect(): Boolean = lock.withLock {
        if (client.isReady) return true
        suspendCancellableCoroutine { c ->
            client.startConnection(object : BillingClientStateListener {
                override fun onBillingSetupFinished(r: BillingResult) { if (c.isActive) c.resume(r.responseCode == BillingResponseCode.OK) }
                override fun onBillingServiceDisconnected() { if (c.isActive) c.resume(false) }
            })
        }
    }

    override fun load(plans: List<String>, products: List<String>) {
        scope.launch {
            if (!connect()) { if (offers.value == null) offers.value = emptyMap(); return@launch }
            val found = HashMap<String, Item>(); val prices = HashMap<String, Offer>()
            details(plans, ProductType.SUBS).forEach { d ->
                /* the base plan itself, not a promotional offer: what is shown is what renews */
                d.subscriptionOfferDetails.orEmpty().filter { it.offerId == null }.forEach { o ->
                    val key = d.productId + ":" + o.basePlanId; val p = o.pricingPhases.pricingPhaseList.lastOrNull()?.formattedPrice ?: return@forEach
                    found[key] = Item(d, o.offerToken); prices[key] = Offer(key, p)
                }
            }
            products.chunked(50).forEach { part -> details(part, ProductType.INAPP).forEach { d ->
                val o = d.oneTimePurchaseOfferDetailsList?.firstOrNull() ?: return@forEach
                found[d.productId] = Item(d, o.offerToken.orEmpty()); prices[d.productId] = Offer(d.productId, o.formattedPrice)
            } }
            items = found; offers.value = prices
        }
    }

    private suspend fun details(ids: List<String>, type: String): List<ProductDetails> {
        if (ids.isEmpty()) return emptyList()
        val q = QueryProductDetailsParams.newBuilder().setProductList(ids.map { QueryProductDetailsParams.Product.newBuilder().setProductId(it).setProductType(type).build() }).build()
        return suspendCancellableCoroutine { c -> client.queryProductDetailsAsync(q) { r, found -> if (c.isActive) c.resume(if (r.responseCode == BillingResponseCode.OK) found.productDetailsList else emptyList()) } }
    }

    override suspend fun buy(activity: Activity, key: String, accountTag: String, replaces: String?): BuyResult {
        val it = items[key] ?: return BuyResult.UNAVAILABLE
        if (!connect()) return BuyResult.UNAVAILABLE
        val line = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(it.details).apply { if (it.token.isNotEmpty()) setOfferToken(it.token) }.build()
        val b = BillingFlowParams.newBuilder().setProductDetailsParamsList(listOf(line)).setObfuscatedAccountId(accountTag)
        if (replaces != null) b.setSubscriptionUpdateParams(BillingFlowParams.SubscriptionUpdateParams.newBuilder().setOldPurchaseToken(replaces)
            .setSubscriptionReplacementMode(BillingFlowParams.SubscriptionUpdateParams.ReplacementMode.WITH_TIME_PRORATION).build())
        return when (client.launchBillingFlow(activity, b.build()).responseCode) {
            BillingResponseCode.OK -> BuyResult.STARTED
            BillingResponseCode.USER_CANCELED -> BuyResult.CANCELLED
            BillingResponseCode.ITEM_ALREADY_OWNED -> BuyResult.OWNED
            BillingResponseCode.BILLING_UNAVAILABLE, BillingResponseCode.ITEM_UNAVAILABLE -> BuyResult.UNAVAILABLE
            else -> BuyResult.FAILED
        }
    }

    override suspend fun owned(): List<Bought>? {
        if (!connect()) return null
        return listOf(ProductType.SUBS, ProductType.INAPP).flatMap { type ->
            val l = suspendCancellableCoroutine<List<Purchase>?> { c ->
                client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(type).build()) { r, l -> if (c.isActive) c.resume(if (r.responseCode == BillingResponseCode.OK) l else null) }
            } ?: return null
            l.map { bought(it, type == ProductType.SUBS) }
        }
    }

    override fun onPurchasesUpdated(r: BillingResult, l: MutableList<Purchase>?) {
        if (r.responseCode == BillingResponseCode.OK && l != null) l.forEach { p -> bought.tryEmit(bought(p, p.products.any { id -> items.keys.any { it.startsWith("$id:") } })) }
        else cancelled.tryEmit(r.responseCode == BillingResponseCode.USER_CANCELED)
    }

    private fun bought(p: Purchase, plan: Boolean) = Bought(p.purchaseToken, plan, p.isAcknowledged, p.purchaseState != Purchase.PurchaseState.PURCHASED)
}
