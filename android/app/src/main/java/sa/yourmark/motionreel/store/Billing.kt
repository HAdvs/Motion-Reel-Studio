package sa.yourmark.motionreel.store

import android.app.Activity
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow

/** A purchase as the phone sees it. Only the server decides what it opens. */
data class Bought(val token: String, val plan: Boolean, val acknowledged: Boolean, val pending: Boolean)

/** Something that can be bought here: a plan for a period ("pro:monthly") or a product ("p123"), with Google's own price text. */
data class Offer(val key: String, val price: String)

enum class BuyResult { STARTED, CANCELLED, UNAVAILABLE, OWNED, FAILED }

/** Buying inside the app. Google Play is the only real implementation; a debug build under test has a stand-in. */
interface Billing {
    /** null until Google Play has answered; empty when nothing can be bought on this phone */
    val offers: StateFlow<Map<String, Offer>?>
    /** finished and pending purchases, as they happen */
    val bought: SharedFlow<Bought>
    val cancelled: SharedFlow<Boolean>
    fun load(plans: List<String>, products: List<String>)
    suspend fun buy(activity: Activity, key: String, accountTag: String, replaces: String?): BuyResult
    /** everything this Google account owns in the app; null when Google Play could not be asked */
    suspend fun owned(): List<Bought>?
}
