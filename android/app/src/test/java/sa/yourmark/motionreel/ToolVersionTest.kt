package sa.yourmark.motionreel

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import sa.yourmark.motionreel.data.ToolRepository

class ToolVersionTest {
    @Test fun compares_versions() {
        assertTrue(ToolRepository.newer("1.0.1", "1.0.0"))
        assertTrue(ToolRepository.newer("1.10.0", "1.9.9"))
        assertFalse(ToolRepository.newer("1.0.0", "1.0.0"))
        assertFalse(ToolRepository.newer("0.9", "1.0.0"))
    }
}
