package sa.yourmark.motionreel.store

import android.content.Context
import kotlinx.coroutines.CoroutineScope

fun billing(ctx: Context, scope: CoroutineScope): Billing = PlayBilling(ctx, scope)
