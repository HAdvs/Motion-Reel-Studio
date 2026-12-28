package sa.yourmark.motionreel

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

/** The app, its build number and the site all follow src/version.json. */
class ReleaseTest {
    @Test fun one_version_everywhere() {
        val v = Regex("\"version\":\\s*\"([^\"]+)\"").find(File("../../src/version.json").readText())!!.groupValues[1]
        assertEquals(v, BuildConfig.VERSION_NAME.removeSuffix("-debug"))
        assertTrue(Regex("\\d+\\.\\d{1,2}").matches(v))
        if (System.getenv("MRS_VERSION_CODE").isNullOrBlank()) assertEquals(v.split(".").let { it[0].toInt() * 100 + it[1].toInt() }, BuildConfig.VERSION_CODE)
        /* builds before 1.0 went up to 38: Android only replaces a lower number */
        assertTrue(BuildConfig.VERSION_CODE >= 100)
    }
}
