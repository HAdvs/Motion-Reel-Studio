package sa.yourmark.motionreel.store

import android.app.Activity
import android.app.AlertDialog
import android.content.Context
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import sa.yourmark.motionreel.BuildConfig

/** Debug builds use Google Play too, except in CI, where the phone emulator has no Google Play to buy from. */
fun billing(ctx: Context, scope: CoroutineScope): Billing = if (BuildConfig.EMULATOR_HOST.isBlank()) PlayBilling(ctx, scope) else TestBilling()

/** Asks yes or no and hands back a token that only the test server understands. It does not exist in release builds. */
private class TestBilling : Billing {
    override val offers = MutableStateFlow<Map<String, Offer>?>(null)
    override val bought = MutableSharedFlow<Bought>(extraBufferCapacity = 16)
    override val cancelled = MutableSharedFlow<Boolean>(extraBufferCapacity = 4)
    private val mine = ArrayList<Bought>()
    override fun load(plans: List<String>, products: List<String>) {
        offers.value = (plans.flatMap { listOf("$it:monthly" to if (it == "pro") "59.99" else "119.99", "$it:yearly" to if (it == "pro") "599.99" else "1199.99") } + products.map { it to "29.99" }).associate { (k, p) -> k to Offer(k, "$p SAR") }
    }
    override suspend fun buy(activity: Activity, key: String, accountTag: String, replaces: String?): BuyResult {
        AlertDialog.Builder(activity).setMessage("TEST PURCHASE $key").setPositiveButton("TEST BUY") { _, _ ->
            val b = Bought("test.${key.replace(':', '~')}.$accountTag.${System.currentTimeMillis()}.${replaces.orEmpty().hashCode()}", ':' in key, false, false); mine += b; bought.tryEmit(b)
        }.setNegativeButton("TEST CANCEL") { _, _ -> cancelled.tryEmit(true) }.setCancelable(false).show()
        return BuyResult.STARTED
    }
    override suspend fun owned(): List<Bought> = mine.toList()
}
