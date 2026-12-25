import SwiftUI

/// The app's own wording. Engine text arrives already translated.
enum Lang {
    static var code: String { UserDefaults.standard.string(forKey: "lang") ?? "ar" }
    static var isAr: Bool { code == "ar" }
}
func T(_ ar: String, _ en: String) -> String { Lang.isAr ? ar : en }

typealias JSON = [String: Any]
extension Dictionary where Key == String, Value == Any {
    func s(_ k: String) -> String { if let v = self[k] as? String { return v }; if let n = self[k] as? NSNumber { return n.stringValue }; return "" }
    func d(_ k: String, _ def: Double = 0) -> Double { (self[k] as? NSNumber)?.doubleValue ?? Double(self[k] as? String ?? "") ?? def }
    func i(_ k: String, _ def: Int = 0) -> Int { Int(d(k, Double(def))) }
    func b(_ k: String) -> Bool { (self[k] as? NSNumber)?.boolValue ?? false }
    func list(_ k: String) -> [JSON] { (self[k] as? [Any])?.compactMap { $0 as? JSON } ?? [] }
}
func parseJSON(_ s: String) -> Any? { try? JSONSerialization.jsonObject(with: Data(s.utf8), options: [.fragmentsAllowed]) }
func jsonString(_ v: Any) -> String { (try? JSONSerialization.data(withJSONObject: v, options: [.fragmentsAllowed])).flatMap { String(data: $0, encoding: .utf8) } ?? "null" }
/// A value written as a JavaScript literal.
func q(_ v: Any) -> String { jsonString(v) }

func dataImage(_ s: String) -> UIImage? {
    guard s.hasPrefix("data:"), let c = s.firstIndex(of: ","), let d = Data(base64Encoded: String(s[s.index(after: c)...])) else { return nil }
    return UIImage(data: d)
}

extension Color {
    init?(hex: String) {
        let h = hex.hasPrefix("#") ? String(hex.dropFirst()) : hex
        guard h.count == 6, let v = UInt32(h, radix: 16) else { return nil }
        self.init(red: Double(v >> 16 & 255) / 255, green: Double(v >> 8 & 255) / 255, blue: Double(v & 255) / 255)
    }
    var hexString: String {
        var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
        UIColor(self).getRed(&r, green: &g, blue: &b, alpha: &a)
        func c(_ x: CGFloat) -> Int { Int((min(max(x, 0), 1) * 255).rounded()) }
        return String(format: "#%02x%02x%02x", c(r), c(g), c(b))
    }
}

struct EngineState {
    var id = "", name = "", tpl = "", title = "", ratio = "9:16", info = ""
    var playing = false, muted = false, logoOnly = false, undo = false, redo = false
    var frames = 1, fps = 30, w = 1080, h = 1920, need = -1, count = 0
    var tools: Set<String> = []
    init() {}
    init(_ o: JSON) {
        id = o.s("id"); name = o.s("name"); tpl = o.s("tpl"); title = o.s("tn"); ratio = o.s("r"); info = o.s("info")
        playing = o.b("playing"); muted = o.b("muted"); logoOnly = o.b("lg"); undo = o.b("undo"); redo = o.b("redo")
        frames = o.i("n", 1); fps = max(o.i("fps", 30), 1); w = o.i("w", 1080); h = o.i("h", 1920); need = o.i("need", -1); count = o.i("cnt")
        tools = Set((o["tools"] as? [String]) ?? [])
    }
}

struct Opt: Identifiable {
    let id: Int
    var r = "", l = "", s = "", c = "", v = ""
    var on = false, acc = false, current = false
    var w = 0, h = 0
    var acts: [String: String] = [:]
    var sub: [Opt] = []
}

/// One control of the open tool; `y` is its kind.
struct Node: Identifiable {
    let id: Int
    var y = "", l = "", hint = "", r = "", x = "", v = "", tx = "", ph = "", acc = "", b = ""
    var num = 0.0, min = 0.0, max = 1.0, step = 1.0
    var on = false, multi = false, main = false
    var thumb: UIImage?
    var o: [Opt] = []

    static func list(_ a: [JSON]) -> [Node] {
        a.enumerated().map { i, n in
            var m = Node(id: i)
            m.y = n.s("y"); m.l = n.s("l"); m.hint = n.s("hint"); m.r = n.s("r"); m.x = n.s("x"); m.v = n.s("v"); m.tx = n.s("tx"); m.ph = n.s("ph"); m.b = n.s("b")
            m.num = n.d("v"); m.min = n.d("min"); m.max = n.d("max", 1); m.step = n.d("st", 1)
            m.on = n.b("on"); m.multi = n.b("multi"); m.main = n.b("pri") || (m.y == "btn" && n.b("acc"))
            if m.y == "file" { m.acc = n.s("acc") }
            m.thumb = dataImage(n.s("th"))
            if m.y == "select" {
                m.o = ((n["o"] as? [Any]) ?? []).enumerated().compactMap { j, p in
                    guard let p = p as? [Any], p.count >= 2 else { return nil }
                    return Opt(id: j, r: "\(p[0])", l: "\(p[1])")
                }
            } else {
                m.o = n.list("o").enumerated().map { j, p in
                    var o = Opt(id: j)
                    o.r = p.s("r"); o.l = p.s("l"); o.s = p.s("s"); o.c = p.s("c"); o.v = p.s("v")
                    o.on = p.b("on"); o.acc = p.b("acc"); o.current = p.b("sg") || p.b("cur"); o.w = p.i("w"); o.h = p.i("h")
                    for a in p.list("a") { o.acts[a.s("k")] = a.s("r") }
                    for k in ["t", "up", "dn"] where p[k] != nil { o.acts[k] = p.s(k) }
                    o.sub = p.list("w").enumerated().map { z, w in Opt(id: z, r: w.s("x"), l: w.s("l")) }
                    return o
                }
            }
            return m
        }
    }
}

struct Section_: Identifiable { var id: String; var title: String; var open: Bool; var nodes: [Node] }
struct PanelData { var tool: String; var note: String; var sections: [Section_] }
struct MediaItem: Identifiable { var id: Int; var thumb: UIImage?; var video: Bool; var blur: Bool }
struct TplImage: Identifiable { var id: String; var thumb: UIImage?; var own: Bool; var off: Bool }
struct SheetData: Identifiable { var id: String; var title: String; var nodes: [Node]; var preview: UIImage? }
struct Selected: Equatable { var key: String; var text: String; var image: Bool }
struct EditText: Identifiable { var id: String; var text: String; var orig: String }
struct ExportDone { var url: URL; var mime: String; var saved: Bool }
enum ExportState {
    case idle, running(Double, String), done(ExportDone), failed(String)
    var isRunning: Bool { if case .running = self { return true }; return false }
}
