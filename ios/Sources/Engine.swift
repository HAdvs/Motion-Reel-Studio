import SwiftUI
import WebKit
import Photos

/// The template engine, run as a drawing surface. One long-lived web view shows only the artboard;
/// every button, list and panel around it is native. The app sends commands (NAT.*) and receives
/// the engine's state through `window.MRSNative`, injected below.
final class Engine: NSObject, ObservableObject, WKScriptMessageHandler, WKUIDelegate, WKNavigationDelegate {
    @Published var ready = false
    @Published var opened = false
    @Published var state = EngineState()
    @Published var media: [MediaItem] = []
    @Published var mediaCap = 0
    @Published var images: [TplImage] = []
    @Published var panel: PanelData?
    @Published var sheet: SheetData?
    @Published var selected: Selected?
    @Published var edit: EditText?
    @Published var frame = 0
    @Published var total = 1
    @Published var export: ExportState = .idle
    @Published var message: String?

    var onSave: (JSON) -> Void = { _ in }
    private var pending: String?
    private var out: FileHandle?
    private var outURL: URL?
    private var encoder: VideoWriter?
    private(set) lazy var web: WKWebView = makeWeb()

    static let scheme = "mrs"
    static let start = URL(string: "mrs://app/engine/index.html")!

    private static let shim = """
    (function(){
      var send=function(k,a){try{window.webkit.messageHandlers.mrs.postMessage({k:k,a:a||[]})}catch(e){}};
      var ask=function(k,a){return window.prompt('mrs:'+k,JSON.stringify(a||[]))};
      var yes=function(k,a){return ask(k,a)==='1'};
      /* the phone's own H.264/AAC encoder is used for video, so every iPhone behaves the same */
      try{Object.defineProperty(window,'VideoEncoder',{configurable:true,writable:true,value:{isConfigSupported:async function(){return{supported:false}}}})}catch(e){}
      var warn=console.warn;console.warn=function(){try{send('log',[Array.prototype.map.call(arguments,function(a){return String(a&&a.message||a)}).join(' ')])}catch(e){}return warn.apply(console,arguments)};
      window.MRSNative={
        platform:function(){return 'ios'},
        appVersion:function(){return '\(appVersion)'},
        lang:function(){return ask('lang')},
        openProject:function(){return ''},
        emit:function(t,j){send('emit',[t,j])},
        saveProject:function(j){send('save',[j])},
        fileBegin:function(n){return yes('fileBegin',[n])},
        fileChunk:function(b){return yes('fileChunk',[b])},
        fileEnd:function(m){return yes('fileEnd',[m])},
        encBegin:function(w,h,f,b){return yes('encBegin',[w,h,f,b])},
        encAudio:function(b){return yes('encAudio',[b])},
        encFrame:function(b){return yes('encFrame',[b])},
        encEnd:function(){return ask('encEnd')},
        encAbort:function(){send('encAbort')}
      };
    })();
    """

    static var inbox: URL { folder(FileManager.default.temporaryDirectory.appendingPathComponent("in")) }
    static var exports: URL { folder(FileManager.default.temporaryDirectory.appendingPathComponent("exports")) }
    static func folder(_ u: URL) -> URL { try? FileManager.default.createDirectory(at: u, withIntermediateDirectories: true); return u }

    static func log(_ line: String) {
        let u = exports.appendingPathComponent("engine.log")
        if !FileManager.default.fileExists(atPath: u.path) { FileManager.default.createFile(atPath: u.path, contents: nil) }
        if let h = try? FileHandle(forWritingTo: u) { _ = try? h.seekToEnd(); try? h.write(contentsOf: Data((line.prefix(500) + "\n").utf8)); try? h.close() }
    }

    private func makeWeb() -> WKWebView {
        let c = WKWebViewConfiguration()
        c.setURLSchemeHandler(FileServer(), forURLScheme: Engine.scheme)
        c.allowsInlineMediaPlayback = true
        c.mediaTypesRequiringUserActionForPlayback = []
        c.userContentController.addUserScript(WKUserScript(source: Engine.shim, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        c.userContentController.add(self, name: "mrs")
        let w = WKWebView(frame: CGRect(x: 0, y: 0, width: 360, height: 640), configuration: c)
        w.uiDelegate = self
        w.navigationDelegate = self
        w.isOpaque = false
        w.backgroundColor = .clear
        w.scrollView.backgroundColor = .clear
        w.scrollView.isScrollEnabled = false
        w.scrollView.contentInsetAdjustmentBehavior = .never
        w.allowsLinkPreview = false
        w.load(URLRequest(url: Engine.start))
        return w
    }

    func warm() { _ = web }

    /* ---------- commands ---------- */
    func js(_ code: String) { guard ready else { return }; web.evaluateJavaScript("try{\(code)}catch(e){console.warn(e)};0") { _, _ in } }
    func ask(_ code: String, _ then: @escaping (String) -> Void) { web.evaluateJavaScript(code) { r, _ in if let s = r as? String { then(s) } } }

    func open(_ request: JSON) {
        opened = false; panel = nil; sheet = nil; selected = nil; edit = nil; images = []; media = []; export = .idle; frame = 0; total = 1; state = EngineState()
        let s = jsonString(request)
        if ready { js("NAT.open(\(s))") } else { pending = s; warm() }
    }
    func close() { js("NAT.close()"); opened = false }
    func tool(_ t: String) { if panel?.tool != t { panel = nil }; js("NAT.tool(\(q(t)))") }
    func input(_ r: String, _ v: Any) { js("NAT.input(\(q(r)),\(q(v)))") }
    func click(_ r: String) { js("NAT.click(\(q(r)))") }
    func startExport(_ kind: String) { export = .running(0, ""); UIApplication.shared.isIdleTimerDisabled = true; js("NAT.export(\(q(kind)))") }
    func cancelExport() { js("NAT.cancel()") }
    func clearExport() { export = .idle; UIApplication.shared.isIdleTimerDisabled = false }

    /* ---------- the page talks back ---------- */
    func userContentController(_ uc: WKUserContentController, didReceive m: WKScriptMessage) {
        guard m.frameInfo.securityOrigin.protocol == Engine.scheme, let o = m.body as? JSON, let a = o["a"] as? [Any] else { return }
        switch o.s("k") {
        case "emit" where a.count == 2: event(a[0] as? String ?? "", a[1] as? String ?? "")
        case "save": if let s = a.first as? String, let v = parseJSON(s) as? JSON { onSave(v) }
        case "log": NSLog("engine: %@", a.first as? String ?? ""); Engine.log(a.first as? String ?? "")
        case "encAbort": encoder?.abort(); encoder = nil
        default: break
        }
    }

    /// Calls that need an answer at once arrive as a text prompt.
    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        guard frame.securityOrigin.protocol == Engine.scheme, prompt.hasPrefix("mrs:") else { completionHandler(nil); return }
        let a = (parseJSON(defaultText ?? "[]") as? [Any]) ?? []
        completionHandler(call(String(prompt.dropFirst(4)), a))
    }

    private func call(_ name: String, _ a: [Any]) -> String {
        func str() -> String { a.first as? String ?? "" }
        func data() -> Data { Data(base64Encoded: str()) ?? Data() }
        func num(_ i: Int) -> Int { i < a.count ? (a[i] as? NSNumber)?.intValue ?? 0 : 0 }
        switch name {
        case "lang": return Lang.code
        case "fileBegin":
            let safe = String(str().map { $0.isLetter || $0.isNumber || " ._-".contains($0) ? $0 : "_" }.suffix(100))
            let u = Engine.exports.appendingPathComponent(safe.isEmpty ? "export" : safe)
            FileManager.default.createFile(atPath: u.path, contents: nil)
            out = try? FileHandle(forWritingTo: u); outURL = u
            return out == nil ? "0" : "1"
        case "fileChunk":
            guard let out else { return "0" }
            do { try out.write(contentsOf: data()); return "1" } catch { return "0" }
        case "fileEnd":
            guard let u = outURL else { return "0" }
            try? out?.close(); out = nil; outURL = nil
            let mime = str(); DispatchQueue.main.async { self.finished(u, mime) }
            return "1"
        case "encBegin":
            encoder?.abort()
            encoder = try? VideoWriter(url: Engine.exports.appendingPathComponent("encode.mp4"), width: num(0), height: num(1), fps: num(2), bitrate: num(3))
            return encoder == nil ? "0" : "1"
        case "encAudio": encoder?.addSound(data()); return encoder == nil ? "0" : "1"
        case "encFrame": return (encoder?.addFrame(data()) ?? false) ? "1" : "0"
        case "encEnd":
            let ok = encoder?.finish() ?? false; encoder = nil
            return ok ? "mrs://app/out/encode.mp4" : ""
        default: return ""
        }
    }

    private func event(_ type: String, _ json: String) {
        let o = parseJSON(json) as? JSON ?? [:]
        switch type {
        case "f":
            let p = json.split(separator: "/")
            if p.count == 2 { frame = Int(p[0]) ?? 0; total = max(Int(p[1]) ?? 1, 1) }
        case "state": state = EngineState(o)
        case "media":
            mediaCap = o.i("cap")
            media = o.list("items").map { MediaItem(id: $0.i("i"), thumb: dataImage($0.s("th")), video: $0.b("vid"), blur: $0.b("mb")) }
        case "imgs":
            images = ((parseJSON(json) as? [JSON]) ?? []).map { TplImage(id: $0.s("k"), thumb: dataImage($0.s("th")), own: $0.b("own"), off: $0.b("off")) }
        case "panel":
            panel = PanelData(tool: o.s("tool"), note: o.s("lg"), sections: o.list("secs").map { Section_(id: $0.s("k"), title: $0.s("t"), open: $0.b("open"), nodes: Node.list($0.list("n"))) })
        case "sheet":
            if o.isEmpty { sheet = nil }
            else { sheet = SheetData(id: o.s("kind"), title: o.s("t"), nodes: Node.list(o.list("n")), preview: dataImage(o.s("pv"))) }
        case "sel": selected = o["key"] == nil ? nil : Selected(key: o.s("key"), text: o.s("t"), image: o.b("img"))
        case "edit": edit = EditText(id: o.s("key"), text: o.s("t"), orig: o.s("orig"))
        case "prog": if case .running(_, let m) = export { export = .running(min(max(o.d("p") / 100, 0), 1), m) }
        case "msg":
            if case .running(let p, _) = export { export = .running(p, o.s("t")) } else { message = o.s("t") }
        case "failed": message = o.s("t")
        case "export":
            if o.s("s") == "fail" { export = .failed(o.s("m")) }
            if o.s("s") == "cancel" { export = .idle }
        case "opened": opened = true
        case "ready":
            ready = true
            if let p = pending { pending = nil; js("NAT.open(\(p))") }
        default: break
        }
    }

    /// A finished export: videos and pictures go to Photos, project files are shared by hand.
    private func finished(_ url: URL, _ mime: String) {
        UIApplication.shared.isIdleTimerDisabled = false
        let video = mime.hasPrefix("video"), image = mime.hasPrefix("image")
        export = .done(ExportDone(url: url, mime: mime, saved: false))
        guard video || image, !ProcessInfo.processInfo.arguments.contains("-uitest") else { return }
        PHPhotoLibrary.requestAuthorization(for: .addOnly) { status in
            guard status == .authorized || status == .limited else { return }
            PHPhotoLibrary.shared().performChanges({
                PHAssetCreationRequest.forAsset().addResource(with: video ? .video : .photo, fileURL: url, options: nil)
            }) { ok, _ in DispatchQueue.main.async { if ok { self.export = .done(ExportDone(url: url, mime: mime, saved: true)) } } }
        }
    }

    /* ---------- housekeeping ---------- */
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        ready = false; opened = false
        if export.isRunning { export = .failed("") }
        webView.load(URLRequest(url: Engine.start))
    }
    func webView(_ webView: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let s = a.request.url?.scheme
        decisionHandler(s == Engine.scheme || s == "blob" || s == "about" ? .allow : .cancel)
    }
}

/// Serves the page, its pictures, sounds and fonts from inside the app, and the files the person picked.
final class FileServer: NSObject, WKURLSchemeHandler {
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return }
        let path = String(url.path.drop(while: { $0 == "/" }))
        let parts = path.split(separator: "/", maxSplits: 1).map(String.init)
        var file: URL?
        if parts.count == 2, !path.contains("..") {
            switch parts[0] {
            case "engine", "fonts": file = Bundle.main.resourceURL?.appendingPathComponent(path)
            case "in": file = Engine.inbox.appendingPathComponent(parts[1])
            case "out": file = Engine.exports.appendingPathComponent(parts[1])
            default: break
            }
        }
        let data = file.flatMap { try? Data(contentsOf: $0, options: .mappedIfSafe) }
        let headers = ["Content-Type": mime(url.pathExtension), "Content-Length": String(data?.count ?? 0), "Cache-Control": "no-cache"]
        let res = HTTPURLResponse(url: url, statusCode: data == nil ? 404 : 200, httpVersion: "HTTP/1.1", headerFields: headers)!
        task.didReceive(res)
        task.didReceive(data ?? Data())
        task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
    private func mime(_ e: String) -> String {
        ["html": "text/html; charset=utf-8", "js": "application/javascript", "css": "text/css", "json": "application/json", "mp3": "audio/mpeg",
         "jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "webp": "image/webp", "svg": "image/svg+xml", "mp4": "video/mp4", "m4v": "video/mp4",
         "mov": "video/quicktime", "woff2": "font/woff2", "m4a": "audio/mp4", "wav": "audio/wav"][e.lowercased()] ?? "application/octet-stream"
    }
}

struct Artboard: UIViewRepresentable {
    let engine: Engine
    func makeUIView(context: Context) -> UIView { UIView() }
    func updateUIView(_ host: UIView, context: Context) {
        let w = engine.web
        guard w.superview !== host else { return }
        w.removeFromSuperview()
        w.frame = host.bounds
        w.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        host.addSubview(w)
    }
}
