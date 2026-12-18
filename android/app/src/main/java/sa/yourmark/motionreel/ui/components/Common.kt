package sa.yourmark.motionreel.ui.components

import android.text.format.DateUtils
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.data.model.SyncInfo
import sa.yourmark.motionreel.data.model.SyncPhase
import sa.yourmark.motionreel.ui.theme.LocalGlass

@Composable
fun GlassField(value: String, onChange: (String) -> Unit, label: String, modifier: Modifier = Modifier, password: Boolean = false, keyboard: KeyboardType = KeyboardType.Text) {
    val g = LocalGlass.current
    OutlinedTextField(value, onChange, modifier.fillMaxWidth(), label = { Text(label) }, singleLine = true,
        visualTransformation = if (password) PasswordVisualTransformation() else VisualTransformation.None,
        keyboardOptions = KeyboardOptions(keyboardType = if (password && keyboard == KeyboardType.Text) KeyboardType.Password else keyboard),
        shape = RoundedCornerShape(16.dp),
        colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = g.accent, unfocusedBorderColor = g.edgeHi, focusedContainerColor = g.fill,
            unfocusedContainerColor = g.fill, focusedTextColor = g.ink, unfocusedTextColor = g.ink, focusedLabelColor = g.accent, unfocusedLabelColor = g.ink3, cursorColor = g.accent))
}

@Composable
fun SectionTitle(text: String, modifier: Modifier = Modifier) {
    Text(text.uppercase(), modifier.padding(start = 6.dp, bottom = 8.dp, top = 6.dp), color = LocalGlass.current.ink3, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, letterSpacing = 1.2.sp)
}

@Composable
fun SettingRow(icon: ImageVector, title: String, sub: String? = null, trailing: @Composable (() -> Unit)? = null, onClick: (() -> Unit)? = null) {
    val g = LocalGlass.current
    GlassPanel(Modifier.fillMaxWidth().padding(bottom = 10.dp), corner = 20.dp, padding = 16.dp, onClick = onClick) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(icon, null, tint = g.accent, modifier = Modifier.size(22.dp)); Spacer(Modifier.width(14.dp))
            Column(Modifier.weight(1f)) {
                Text(title, color = g.ink, fontSize = 16.sp, fontWeight = FontWeight.Medium)
                if (sub != null) Text(sub, color = g.ink3, fontSize = 13.sp)
            }
            trailing?.invoke()
        }
    }
}

@Composable
fun SyncPill(s: SyncInfo, online: Boolean) {
    val g = LocalGlass.current
    val (c, label, pulse) = when (if (!online && s.phase != SyncPhase.OFF) SyncPhase.OFFLINE else s.phase) {
        SyncPhase.OFF -> Triple(g.ink3, stringResource(R.string.sync_off), false)
        SyncPhase.OFFLINE -> Triple(g.warn, stringResource(R.string.sync_offline), false)
        SyncPhase.SYNCING -> Triple(g.accent2, stringResource(R.string.sync_syncing), true)
        SyncPhase.SYNCED -> Triple(g.good, stringResource(R.string.sync_synced), false)
        SyncPhase.ERROR -> Triple(g.bad, stringResource(R.string.sync_error), false)
    }
    GlassPanel(corner = 50.dp, padding = 0.dp) {
        Row(Modifier.padding(horizontal = 12.dp, vertical = 7.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Dot(c, 8.dp, pulse); Text(label, color = g.ink, fontSize = 13.sp, fontWeight = FontWeight.Medium)
        }
    }
}

fun ago(t: Long): String = if (t <= 0) "—" else DateUtils.getRelativeTimeSpanString(t, System.currentTimeMillis(), DateUtils.MINUTE_IN_MILLIS).toString()

fun bytes(b: Long): String = when {
    b >= 1L shl 30 -> "%.1f GB".format(b / (1L shl 30).toDouble())
    b >= 1L shl 20 -> "%.1f MB".format(b / (1L shl 20).toDouble())
    b >= 1L shl 10 -> "%.0f KB".format(b / 1024.0)
    else -> "$b B"
}
