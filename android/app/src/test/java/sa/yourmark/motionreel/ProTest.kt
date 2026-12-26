package sa.yourmark.motionreel

import org.junit.Assert.assertEquals
import org.junit.Test
import sa.yourmark.motionreel.store.Bi
import sa.yourmark.motionreel.store.Plan
import sa.yourmark.motionreel.store.Pro
import sa.yourmark.motionreel.store.Rights

class ProTest {
    private fun plan(id: String, rank: Int, sold: Boolean) = Plan(id, Bi(), Bi(), rank, 0, false, sold, false)
    private val plans = listOf(plan("free", 0, false), plan("pro", 1, true)); private val pro = Pro(true, true, setOf("a")); private val free = Rights()

    @Test fun asks_only_for_what_is_pro() {
        assertEquals(listOf("tpl"), pro.needs("a", 1080, "png", free, plans)); assertEquals(emptyList<String>(), pro.needs("b", 1080, "mp4", free, plans))
        assertEquals(listOf("tpl", "hd"), pro.needs("a", 1440, "mp4", free, plans)); assertEquals(emptyList<String>(), pro.needs("b", 1440, "gif", free, plans))
    }
    @Test fun a_live_plan_opens_it_and_an_ended_one_does_not() {
        val now = System.currentTimeMillis()
        assertEquals(emptyList<String>(), pro.needs("a", 2160, "mp4", Rights("pro", 1, now + 60_000), plans)); assertEquals(listOf("tpl"), pro.needs("a", 1080, "mp4", Rights("pro", 1, now - 1), plans))
    }
    @Test fun never_asks_when_off_or_when_there_is_nothing_to_buy() {
        assertEquals(emptyList<String>(), Pro(false, true, setOf("a")).needs("a", 2160, "mp4", free, plans)); assertEquals(emptyList<String>(), pro.needs("a", 2160, "mp4", free, plans.take(1)))
    }
}
