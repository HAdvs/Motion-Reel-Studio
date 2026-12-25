package sa.yourmark.motionreel.ui.screens

import android.app.Activity
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.Btn
import sa.yourmark.motionreel.ui.components.Field
import sa.yourmark.motionreel.ui.components.FloatBtn
import sa.yourmark.motionreel.ui.components.Ico
import sa.yourmark.motionreel.ui.components.Kind
import sa.yourmark.motionreel.ui.components.Panel
import sa.yourmark.motionreel.ui.components.Seg
import sa.yourmark.motionreel.ui.components.Tx
import sa.yourmark.motionreel.ui.components.press
import sa.yourmark.motionreel.ui.theme.tone

@Composable
private fun authError(code: String?): String? = when (code) {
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

/** Optional: the app works without an account; signing in adds sync. */
@Composable
fun AuthScreen(st: AppState) {
    val act = LocalContext.current as Activity
    val user by st.user.collectAsState()
    var mode by remember { mutableStateOf("in") }
    var name by remember { mutableStateOf("") }; var email by remember { mutableStateOf("") }; var pass by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf("") }; var code by remember { mutableStateOf<String?>(null) }; var info by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope(); val sent = stringResource(R.string.reset_sent)
    LaunchedEffect(user) { if (user != null) st.back() }
    fun submit() { if (busy.isNotEmpty()) return; busy = "mail"; code = null; info = null
        scope.launch { code = when (mode) { "up" -> st.signUp(name, email, pass); "reset" -> st.reset(email).also { if (it == null) info = sent }; else -> st.signIn(email, pass) }; busy = "" } }

    Column(Modifier.fillMaxSize().systemBarsPadding().imePadding()) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 8.dp)) { FloatBtn(Ico.Back, stringResource(R.string.back)) { if (mode == "reset") mode = "in" else st.back() } }
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Spacer(Modifier.height(24.dp))
            Logo(Modifier.height(48.dp))
            Tx(stringResource(R.string.auth_sub), Modifier.padding(top = 12.dp, bottom = 26.dp), 14.sp, color = tone.t2, align = TextAlign.Center)
            Panel(Modifier.fillMaxWidth(), radius = 22.dp, pad = 18.dp) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    if (mode != "reset") Seg(listOf("in" to stringResource(R.string.sign_in), "up" to stringResource(R.string.sign_up)), mode, height = 42.dp) { mode = it; code = null; info = null }
                    else Tx(stringResource(R.string.forgot), size = 16.sp, weight = FontWeight.SemiBold)
                    AnimatedContent(mode, transitionSpec = { fadeIn() togetherWith fadeOut() }, label = "m") { m ->
                        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            if (m == "up") Field(name, { name = it }, hint = stringResource(R.string.name), ime = ImeAction.Next)
                            Field(email, { email = it.trim() }, hint = stringResource(R.string.email), keyboard = KeyboardType.Email, ime = if (m == "reset") ImeAction.Done else ImeAction.Next, onDone = ::submit)
                            if (m != "reset") Field(pass, { pass = it }, hint = stringResource(R.string.password), password = true, onDone = ::submit)
                        }
                    }
                    authError(code)?.let { Tx(it, size = 13.sp, color = tone.bad) }
                    info?.let { Tx(it, size = 13.sp, color = tone.good) }
                    Btn(stringResource(when (mode) { "up" -> R.string.sign_up; "reset" -> R.string.send_reset; else -> R.string.sign_in }), Modifier.fillMaxWidth(), busy = busy == "mail", enabled = email.isNotBlank() && (mode == "reset" || pass.isNotEmpty()), onClick = ::submit)
                    if (mode != "reset") Btn(stringResource(R.string.with_google), Modifier.fillMaxWidth(), Kind.Soft, busy = busy == "google") { busy = "google"; code = null; scope.launch { code = st.google(act); busy = "" } }
                }
            }
            if (mode == "in") Tx(stringResource(R.string.forgot), Modifier.padding(top = 10.dp).press { mode = "reset"; code = null }.padding(10.dp), 13.sp, color = tone.t2)
            Tx(stringResource(R.string.auth_optional), Modifier.padding(top = 10.dp, bottom = 24.dp), 12.sp, color = tone.t3, align = TextAlign.Center)
        }
    }
}
