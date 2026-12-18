package sa.yourmark.motionreel.engine

import android.annotation.SuppressLint
import android.net.Uri
import android.view.ViewGroup
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.webkit.WebViewAssetLoader
import sa.yourmark.motionreel.App
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.GlassPanel
import sa.yourmark.motionreel.ui.theme.LocalGlass

private const val HOST = "appassets.androidplatform.net"

/** The full Motion Reel Studio engine — every template, editor and export — running on the phone. */
@SuppressLint("SetJavaScriptEnabled")
@Composable
fun EditorScreen(st: AppState, onBack: () -> Unit) {
    val ctx = LocalContext.current
    val g = LocalGlass.current
    val holder = remember { arrayOfNulls<ValueCallback<Array<Uri>>>(1) }
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { uris ->
        holder[0]?.onReceiveValue(uris.toTypedArray()); holder[0] = null
    }
    val web = remember {
        val tool = App.instance.tool
        val loader = WebViewAssetLoader.Builder().setDomain(HOST)
            .addPathHandler("/engine/", EngineServer(ctx, tool.overrideIndex(), tool.remoteAssetUrl(""))).build()
        WebView(ctx).apply {
            layoutParams = ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
            setBackgroundColor(g.bg.toArgb())
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            settings.allowFileAccess = false
            settings.allowContentAccess = true
            settings.setSupportZoom(false)
            addJavascriptInterface(EngineBridge(ctx, { st.saveFromEditor(it) }, { st.openJson }, { st.log("export", it) }), "MRSNative")
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(view: WebView, req: WebResourceRequest): WebResourceResponse? = loader.shouldInterceptRequest(req.url)
                override fun shouldOverrideUrlLoading(view: WebView, req: WebResourceRequest): Boolean = req.url.host != HOST
            }
            webChromeClient = object : WebChromeClient() {
                override fun onShowFileChooser(w: WebView, cb: ValueCallback<Array<Uri>>, p: FileChooserParams): Boolean {
                    holder[0]?.onReceiveValue(null); holder[0] = cb
                    val types = p.acceptTypes.filter { it.isNotBlank() }.flatMap { it.split(',') }.map { it.trim() }
                        .map { if (it.startsWith(".")) "*/*" else it }.ifEmpty { listOf("image/*", "video/*", "audio/*") }
                    pick.launch(types.distinct().toTypedArray()); return true
                }
            }
            loadUrl("https://$HOST/engine/index.html")
        }
    }
    DisposableEffect(Unit) { onDispose { web.destroy() } }
    BackHandler { onBack() }
    Box(Modifier.fillMaxSize()) {
        AndroidView({ web }, Modifier.fillMaxSize())
        GlassPanel(Modifier.statusBarsPadding().padding(10.dp).align(Alignment.TopStart).size(44.dp), corner = 22.dp, padding = 10.dp, strong = true, onClick = onBack) {
            Icon(Icons.AutoMirrored.Outlined.ArrowBack, null, tint = g.ink)
        }
    }
}
