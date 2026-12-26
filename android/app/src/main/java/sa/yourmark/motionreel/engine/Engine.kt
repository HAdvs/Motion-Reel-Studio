package sa.yourmark.motionreel.engine

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.MutableContextWrapper
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.provider.MediaStore
import android.view.ViewGroup
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.core.content.FileProvider
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import org.json.JSONObject
import sa.yourmark.motionreel.data.ToolRepository
import java.io.File

/**
 * The template engine, run as a drawing surface. It is one long-lived view that only shows the
 * artboard; every button, list and panel around it is the app's own. The app sends commands
 * (NAT.*) and receives the engine's state through [EngineBridge].
 */
class Engine(val ctx: Context, private val tool: ToolRepository) {
    private val main = Handler(Looper.getMainLooper())
    private val host = MutableContextWrapper(ctx)
    private val server = EngineServer(ctx, { tool.overrideIndex() }, tool.remoteAssetUrl(""))
    private var web: WebView? = null
    private var pending: String? = null
    @Volatile var lang: String = "ar"; private set

    var onSave: (String) -> Unit = {}
    var onCatalog: (String) -> Unit = {}
    var onExported: (String) -> Unit = {}

    private val _ready = MutableStateFlow(false); val ready: StateFlow<Boolean> = _ready
    /** true once the project the app asked for is on the artboard */
    private val _opened = MutableStateFlow(false); val opened: StateFlow<Boolean> = _opened
    private val _state = MutableStateFlow(EngineState()); val state: StateFlow<EngineState> = _state
    private val _media = MutableStateFlow(MediaData(true, 0, emptyList())); val media: StateFlow<MediaData> = _media
    private val _images = MutableStateFlow<List<TplImage>>(emptyList()); val images: StateFlow<List<TplImage>> = _images
    private val _panel = MutableStateFlow<PanelData?>(null); val panel: StateFlow<PanelData?> = _panel
    private val _sheet = MutableStateFlow<SheetData?>(null); val sheet: StateFlow<SheetData?> = _sheet
    private val _selected = MutableStateFlow<Selected?>(null); val selected: StateFlow<Selected?> = _selected
    private val _edit = MutableStateFlow<EditText?>(null); val edit: StateFlow<EditText?> = _edit
    private val _head = MutableStateFlow(Playhead()); val head: StateFlow<Playhead> = _head
    private val _export = MutableStateFlow<ExportState>(ExportState.Idle); val export: StateFlow<ExportState> = _export
    private val _messages = MutableSharedFlow<String>(extraBufferCapacity = 8); val messages: SharedFlow<String> = _messages
    private val _generation = MutableStateFlow(0)
    /** changes when the view had to be created again */
    val generation: StateFlow<Int> = _generation

    /* ---------- the view ---------- */
    @SuppressLint("SetJavaScriptEnabled")
    private fun create(): WebView = WebView(host).apply {
        layoutParams = ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        setBackgroundColor(Color.TRANSPARENT)
        isVerticalScrollBarEnabled = false; isHorizontalScrollBarEnabled = false; overScrollMode = WebView.OVER_SCROLL_NEVER
        isLongClickable = false; setOnLongClickListener { true }; isHapticFeedbackEnabled = false
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.allowFileAccess = false
        settings.allowContentAccess = false
        settings.setSupportZoom(false)
        settings.textZoom = 100
        addJavascriptInterface(EngineBridge(this@Engine), "MRSNative")
        webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, req: WebResourceRequest): WebResourceResponse? = server.handle(req.url)
            override fun shouldOverrideUrlLoading(view: WebView, req: WebResourceRequest): Boolean = req.url.host != EngineServer.HOST
            override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean { main.post { restart() }; return true }
        }
        loadUrl(EngineServer.START)
    }

    /** Starts the engine ahead of time, so the editor opens at once. */
    fun warm(language: String) { lang = language; if (web == null) web = create() }

    fun view(activity: Activity): WebView {
        host.baseContext = activity
        return (web ?: create().also { web = it }).also { (it.parent as? ViewGroup)?.removeView(it); it.onResume() }
    }

    fun detach() { web?.let { (it.parent as? ViewGroup)?.removeView(it); it.onPause() }; host.baseContext = ctx }
    fun pause() { js("NAT.play(false)"); }
    fun keepAwake(on: Boolean) { web?.keepScreenOn = on }

    /** Loads the page again, after an engine update or if the system closed it. */
    fun restart() {
        web?.let { (it.parent as? ViewGroup)?.removeView(it); it.destroy() }
        web = null; _ready.value = false; _opened.value = false
        if (_export.value is ExportState.Running) _export.value = ExportState.Failed("")
        _generation.value++; web = create()
    }

    /* ---------- commands ---------- */
    fun js(code: String) { main.post { if (_ready.value) web?.evaluateJavascript("try{$code}catch(e){console.warn(e)}", null) } }
    /** Asks the engine for a value (a function that returns a JSON string). */
    fun ask(code: String, then: (String) -> Unit) { main.post { if (_ready.value) web?.evaluateJavascript(code) { r -> val v = runCatching { org.json.JSONTokener(r).nextValue() }.getOrNull(); if (v is String) then(v) } } }
    fun q(s: String): String = JSONObject.quote(s)

    fun open(request: JSONObject) {
        _opened.value = false; _panel.value = null; _sheet.value = null; _selected.value = null; _edit.value = null; _images.value = emptyList(); _export.value = ExportState.Idle; _head.value = Playhead()
        val s = request.toString()
        if (_ready.value) js("NAT.open($s)") else { pending = s; main.post { if (web == null) web = create() } }
    }
    /** an export is being written */
    val busy get() = _export.value is ExportState.Running
    /** After new templates were stored: the next opening uses them. Nothing is started for it. */
    fun refresh() { if (web != null) restart() }
    fun close() { js("NAT.close()"); _opened.value = false }
    fun setLang(l: String) { lang = l; js("NAT.lang(${q(l)})") }

    fun tool(t: String) { if (_panel.value?.tool != t) _panel.value = null; js("NAT.tool(${q(t)})") }
    fun input(r: String, v: String) = js("NAT.input(${q(r)},${q(v)})")
    fun check(r: String, on: Boolean) = js("NAT.input(${q(r)},$on)")
    fun click(r: String) = js("NAT.click(${q(r)})")
    fun fold(k: String, open: Boolean) = js("NAT.fold(${q(k)},$open)")
    fun files(r: String, list: Any) = js("NAT.files(${q(r)},$list)")
    fun clearEdit() { _edit.value = null }
    fun clearSheet() { _sheet.value = null }
    fun clearExport() { _export.value = ExportState.Idle }

    fun startExport(kind: String) { _export.value = ExportState.Running(kind); js("NAT.export(${q(kind)})") }
    fun exportProject() { _export.value = ExportState.Running("zip", 1f); js("NAT.projExport()") }
    fun cancelExport() = js("NAT.cancel()")

    /* ---------- events (they arrive on the page's own thread) ---------- */
    internal fun onEvent(type: String, json: String) { runCatching {
        when (type) {
            "f" -> { val i = json.indexOf('/'); _head.value = Playhead(json.substring(0, i).toInt(), json.substring(i + 1).toInt().coerceAtLeast(1)) }
            "state" -> _state.value = Parse.state(json)
            "media" -> _media.value = Parse.media(json)
            "imgs" -> _images.value = Parse.images(json)
            "panel" -> _panel.value = Parse.panel(json)
            "sheet" -> _sheet.value = Parse.sheet(json)
            "sel" -> _selected.value = JSONObject(json).let { if (it.has("key")) Selected(it.getString("key"), it.optString("t"), it.optBoolean("img")) else null }
            "edit" -> _edit.value = JSONObject(json).let { EditText(it.getString("key"), it.optString("t"), it.optString("orig")) }
            "prog" -> (_export.value as? ExportState.Running)?.let { _export.value = it.copy(progress = (JSONObject(json).optDouble("p", 0.0) / 100).toFloat().coerceIn(0f, 1f)) }
            "msg" -> { val t = JSONObject(json).optString("t"); val x = _export.value; if (x is ExportState.Running) _export.value = x.copy(message = t) else _messages.tryEmit(t) }
            "failed" -> { _messages.tryEmit(JSONObject(json).optString("t")) }
            "export" -> { val o = JSONObject(json); when (o.optString("s")) { "fail" -> _export.value = ExportState.Failed(o.optString("m")); "cancel" -> _export.value = ExportState.Idle } }
            "catalog" -> onCatalog(json)
            "opened" -> _opened.value = true
            "ready" -> main.post { _ready.value = true; pending?.let { p -> pending = null; js("NAT.open($p)") } }
        }
    } }

    /** A finished file: kept in the gallery (or Downloads for project files) and shown in the app. */
    internal fun onFile(f: File, mime: String) { val ok = save(f, mime); onExported(f.name); _export.value = ExportState.Done(f, mime, ok) }

    private fun save(f: File, mime: String): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return false
        return runCatching {
            val (where, dir) = when {
                mime.startsWith("video") -> MediaStore.Video.Media.EXTERNAL_CONTENT_URI to Environment.DIRECTORY_MOVIES
                mime.startsWith("image") -> MediaStore.Images.Media.EXTERNAL_CONTENT_URI to Environment.DIRECTORY_PICTURES
                else -> MediaStore.Downloads.EXTERNAL_CONTENT_URI to Environment.DIRECTORY_DOWNLOADS
            }
            val r = ctx.contentResolver
            val v = ContentValues().apply {
                put(MediaStore.MediaColumns.DISPLAY_NAME, f.name); put(MediaStore.MediaColumns.MIME_TYPE, mime)
                put(MediaStore.MediaColumns.RELATIVE_PATH, "$dir/Motion Reel Studio"); put(MediaStore.MediaColumns.IS_PENDING, 1)
            }
            val uri = r.insert(where, v) ?: return false
            r.openOutputStream(uri)!!.use { o -> f.inputStream().use { it.copyTo(o) } }
            r.update(uri, ContentValues().apply { put(MediaStore.MediaColumns.IS_PENDING, 0) }, null, null); true
        }.getOrDefault(false)
    }

    companion object {
        fun shareIntent(ctx: Context, f: File, mime: String): Intent {
            val uri: Uri = FileProvider.getUriForFile(ctx, ctx.packageName + ".files", f)
            return Intent.createChooser(Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), null)
        }
    }
}
