package sa.yourmark.motionreel.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

/** The app's own palette: deep ink, frosted glass layers, and a soft iris-to-ice accent. */
@Immutable
data class Glass(
    val dark: Boolean,
    val bg: Color, val bg2: Color,
    val ink: Color, val ink2: Color, val ink3: Color,
    val fill: Color, val fillHi: Color, val edge: Color, val edgeHi: Color,
    val accent: Color, val accent2: Color, val accent3: Color,
    val good: Color, val warn: Color, val bad: Color,
    val aura1: Color, val aura2: Color, val aura3: Color,
)

val DarkGlass = Glass(true,
    Color(0xFF07080B), Color(0xFF0E1016),
    Color(0xFFF3F5FA), Color(0xB3E6E9F2), Color(0x73C9CDD8),
    Color(0x14FFFFFF), Color(0x24FFFFFF), Color(0x1FFFFFFF), Color(0x47FFFFFF),
    Color(0xFF9D8CFF), Color(0xFF6FD6FF), Color(0xFFFFC38A),
    Color(0xFF63E6A8), Color(0xFFFFC56B), Color(0xFFFF6B7A),
    Color(0xFF3B2F8F), Color(0xFF0F4E6E), Color(0xFF6B3A2E))

val LightGlass = Glass(false,
    Color(0xFFF4F5F8), Color(0xFFE9EBF1),
    Color(0xFF0D0F14), Color(0xB31B1E27), Color(0x80434858),
    Color(0x9EFFFFFF), Color(0xD9FFFFFF), Color(0x14000000), Color(0x26000000),
    Color(0xFF5B48E8), Color(0xFF1C8FD6), Color(0xFFE07B2E),
    Color(0xFF16A86A), Color(0xFFC98510), Color(0xFFD93446),
    Color(0xFFC9C1FF), Color(0xFFB9E6FF), Color(0xFFFFD9BF))

val LocalGlass = staticCompositionLocalOf { DarkGlass }

@Composable
fun MotionTheme(mode: String, content: @Composable () -> Unit) {
    val dark = when (mode) { "light" -> false; "dark" -> true; else -> isSystemInDarkTheme() }
    val g = if (dark) DarkGlass else LightGlass
    val scheme = if (dark) darkColorScheme(primary = g.accent, secondary = g.accent2, background = g.bg, surface = g.bg2, onBackground = g.ink, onSurface = g.ink, error = g.bad)
                 else lightColorScheme(primary = g.accent, secondary = g.accent2, background = g.bg, surface = g.bg2, onBackground = g.ink, onSurface = g.ink, error = g.bad)
    val t = Typography(
        displaySmall = TextStyle(fontSize = 34.sp, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.6).sp, color = g.ink),
        headlineSmall = TextStyle(fontSize = 24.sp, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.3).sp, color = g.ink),
        titleMedium = TextStyle(fontSize = 17.sp, fontWeight = FontWeight.SemiBold, color = g.ink),
        bodyLarge = TextStyle(fontSize = 16.sp, color = g.ink2, lineHeight = 22.sp),
        bodyMedium = TextStyle(fontSize = 14.sp, color = g.ink2, lineHeight = 20.sp),
        labelMedium = TextStyle(fontSize = 12.sp, fontWeight = FontWeight.Medium, letterSpacing = 0.2.sp, color = g.ink3),
    )
    CompositionLocalProvider(LocalGlass provides g) { MaterialTheme(colorScheme = scheme, typography = t, content = content) }
}
