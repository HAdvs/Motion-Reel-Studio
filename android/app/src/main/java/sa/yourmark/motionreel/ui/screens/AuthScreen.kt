package sa.yourmark.motionreel.ui.screens

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.CloudOff
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import android.app.Activity
import kotlinx.coroutines.launch
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.Aurora
import sa.yourmark.motionreel.ui.components.GlassButton
import sa.yourmark.motionreel.ui.components.GlassField
import sa.yourmark.motionreel.ui.components.GlassPanel
import sa.yourmark.motionreel.ui.theme.LocalGlass

@Composable
fun authError(code: String?): String? = when (code) {
    null, "cancelled" -> null
    "ERROR_INVALID_EMAIL", "ERROR_WRONG_PASSWORD", "ERROR_USER_NOT_FOUND", "ERROR_INVALID_CREDENTIAL" -> stringResource(R.string.err_invalid)
    "ERROR_EMAIL_ALREADY_IN_USE" -> stringResource(R.string.err_exists)
    "ERROR_WEAK_PASSWORD" -> stringResource(R.string.err_weak)
    "ERROR_TOO_MANY_REQUESTS" -> stringResource(R.string.err_too_many)
    "ERROR_USER_DISABLED" -> stringResource(R.string.err_disabled)
    "network" -> stringResource(R.string.err_network)
    "not-configured", "google-not-configured" -> stringResource(R.string.err_not_configured)
    "google-failed" -> stringResource(R.string.err_google)
    else -> stringResource(R.string.err_generic)
}

@Composable
fun AuthScreen(st: AppState) {
    val g = LocalGlass.current
    val act = LocalContext.current as Activity
    var mode by remember { mutableStateOf("in") }
    var name by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var pass by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var code by remember { mutableStateOf<String?>(null) }
    var info by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
    val sent = stringResource(R.string.reset_sent)

    Box(Modifier.fillMaxSize()) {
        Aurora()
        Column(Modifier.fillMaxSize().statusBarsPadding().imePadding().verticalScroll(rememberScrollState()).padding(24.dp),
            verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
            Spacer(Modifier.height(40.dp))
            GlassPanel(corner = 30.dp, padding = 14.dp, strong = true) { Icon(painterResource(R.drawable.ic_mark), null, tint = g.ink, modifier = Modifier.size(58.dp)) }
            Spacer(Modifier.height(18.dp))
            Text(stringResource(R.string.app_name), style = MaterialTheme.typography.displaySmall)
            Text(stringResource(R.string.auth_sub), color = g.ink3, fontSize = 15.sp, modifier = Modifier.padding(top = 4.dp, bottom = 26.dp))

            if (!st.cloudReady) {
                GlassPanel(Modifier.fillMaxWidth(), strong = true) {
                    Column {
                        Icon(Icons.Outlined.CloudOff, null, tint = g.warn)
                        Text(stringResource(R.string.cloud_off_title), style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 8.dp))
                        Text(stringResource(R.string.cloud_off_body), style = MaterialTheme.typography.bodyMedium)
                    }
                }
                return@Column
            }

            GlassPanel(Modifier.fillMaxWidth(), corner = 28.dp, padding = 20.dp, strong = true) {
                AnimatedContent(mode, transitionSpec = { (fadeIn() + slideInVertically { it / 8 }) togetherWith fadeOut() }, label = "mode") { m ->
                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        if (m == "up") GlassField(name, { name = it }, stringResource(R.string.name))
                        GlassField(email, { email = it }, stringResource(R.string.email), keyboard = KeyboardType.Email)
                        if (m != "reset") GlassField(pass, { pass = it }, stringResource(R.string.password), password = true)
                        val e = authError(code)
                        if (e != null) Text(e, color = g.bad, fontSize = 13.sp)
                        if (info != null) Text(info!!, color = g.good, fontSize = 13.sp)
                        GlassButton(stringResource(when (m) { "up" -> R.string.sign_up; "reset" -> R.string.send_reset; else -> R.string.sign_in }), Modifier.fillMaxWidth(), enabled = !busy) {
                            busy = true; code = null; info = null
                            scope.launch {
                                code = when (m) { "up" -> st.signUp(name, email, pass); "reset" -> st.reset(email).also { if (it == null) info = sent }; else -> st.signIn(email, pass) }
                                busy = false
                            }
                        }
                        if (m != "reset") GlassButton(stringResource(R.string.with_google), Modifier.fillMaxWidth(), primary = false, enabled = !busy) {
                            busy = true; code = null; scope.launch { code = st.google(act); busy = false }
                        }
                    }
                }
            }
            Spacer(Modifier.height(10.dp))
            TextButton({ mode = if (mode == "in") "up" else "in"; code = null; info = null }) {
                Text(stringResource(if (mode == "in") R.string.no_account else R.string.have_account), color = g.ink2)
            }
            if (mode == "in") TextButton({ mode = "reset"; code = null }) { Text(stringResource(R.string.forgot), color = g.ink3) }
        }
    }
}
