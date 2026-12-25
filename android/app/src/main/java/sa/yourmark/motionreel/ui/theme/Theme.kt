package sa.yourmark.motionreel.ui.theme

import android.app.Activity
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.PlatformTextStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDirection
import androidx.compose.ui.unit.sp
import androidx.core.view.WindowCompat
import sa.yourmark.motionreel.R

/**
 * The tool's own design tokens: soft grey ground, white floating panels, small confident type
 * and one pale blue for the main action. Same values as the web tool, day and night.
 */
@Immutable
data class Tone(
    val dark: Boolean,
    val app: Color, val panel: Color, val canvas: Color, val track: Color, val hover: Color,
    val line: Color, val line2: Color, val t1: Color, val t2: Color, val t3: Color,
    val acc: Color, val accT: Color, val accL: Color,
    val good: Color, val warn: Color, val bad: Color,
)

val Day = Tone(false,
    Color(0xFFEBECEE), Color(0xFFFFFFFF), Color(0xFFF4F5F6), Color(0xFFE2E4E6), Color(0xFFD5D7DA),
    Color(0xFFE8EAEC), Color(0xFFD5D7DA), Color(0xFF17181B), Color(0xFF585C63), Color(0xFF8A8D94),
    Color(0xFFC8E0FF), Color(0xFF17181B), Color(0xFF2F6BF6), Color(0xFF1F9D63), Color(0xFFB7791F), Color(0xFFD13B3B))

val Night = Tone(true,
    Color(0xFF121212), Color(0xFF1A1A1D), Color(0xFF242428), Color(0xFF303237), Color(0xFF3B3E44),
    Color(0xFF292B2F), Color(0xFF3F4247), Color(0xFFF4F5F6), Color(0xFFA5A8AF), Color(0xFF7B7F87),
    Color(0xFFC8E0FF), Color(0xFF17181B), Color(0xFF5FA8FF), Color(0xFF4CC38A), Color(0xFFE2A63B), Color(0xFFFF6B6B))

val LocalTone = staticCompositionLocalOf { Day }
val tone: Tone @Composable get() = LocalTone.current

private val Plex = FontFamily(Font(R.font.plex_arabic_regular, FontWeight.Normal), Font(R.font.plex_arabic_medium, FontWeight.Medium), Font(R.font.plex_arabic_semibold, FontWeight.SemiBold))
val InterFont = FontFamily(Font(R.font.inter_regular, FontWeight.Normal), Font(R.font.inter_medium, FontWeight.Medium), Font(R.font.inter_semibold, FontWeight.SemiBold))

@Composable
fun MotionTheme(mode: String, content: @Composable () -> Unit) {
    val dark = when (mode) { "dark" -> true; "light" -> false; else -> isSystemInDarkTheme() }
    val t = if (dark) Night else Day
    val ar = LocalConfiguration.current.locales[0].language == "ar"
    val base = TextStyle(fontFamily = if (ar) Plex else InterFont, fontSize = 14.sp, lineHeight = if (ar) 22.sp else 20.sp, color = t.t1,
        textDirection = if (ar) TextDirection.ContentOrRtl else TextDirection.ContentOrLtr, platformStyle = PlatformTextStyle(includeFontPadding = false))
    val scheme = (if (dark) darkColorScheme() else lightColorScheme()).copy(primary = t.accL, onPrimary = Color.White, background = t.app, onBackground = t.t1,
        surface = t.panel, onSurface = t.t1, surfaceVariant = t.canvas, onSurfaceVariant = t.t2, outline = t.line2, error = t.bad, surfaceTint = Color.Transparent)
    val view = LocalView.current
    if (!view.isInEditMode) SideEffect {
        val w = (view.context as? Activity)?.window ?: return@SideEffect
        w.decorView.setBackgroundColor(t.app.toArgb())
        WindowCompat.getInsetsController(w, view).apply { isAppearanceLightStatusBars = !dark; isAppearanceLightNavigationBars = !dark }
    }
    MaterialTheme(colorScheme = scheme) {
        CompositionLocalProvider(LocalTone provides t, LocalTextStyle provides base, content = content)
    }
}
