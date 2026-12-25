import SwiftUI

private struct ToolKind: Identifiable { var id: String; var ar, en, icon: String; var name: String { T(ar, en) } }
private let TOOLS = [
    ToolKind(id: "tpl", ar: "القوالب", en: "Templates", icon: "square.grid.2x2"), ToolKind(id: "media", ar: "الوسائط", en: "Media", icon: "photo.on.rectangle"),
    ToolKind(id: "text", ar: "النص", en: "Text", icon: "textformat"), ToolKind(id: "color", ar: "اللون", en: "Color", icon: "paintpalette"),
    ToolKind(id: "logo", ar: "الشعار", en: "Logo", icon: "seal"), ToolKind(id: "scene", ar: "التكوين", en: "Scene", icon: "rectangle.inset.filled"),
    ToolKind(id: "motion", ar: "الحركة", en: "Motion", icon: "figure.run"), ToolKind(id: "sound", ar: "الصوت", en: "Sound", icon: "music.note")]

struct EditorView: View {
    @EnvironmentObject var app: AppModel
    @EnvironmentObject var engine: Engine
    @StateObject private var picks = Picks()
    @State private var tool: String?
    @State private var exporting = false
    @State private var renaming = false
    @State private var resetting = false
    @State private var text = ""

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                ZStack {
                    Artboard(engine: engine).padding(12).environment(\.layoutDirection, .leftToRight)
                    if !engine.opened { ZStack { Color(.systemGroupedBackground); ProgressView().controlSize(.large) }.accessibilityIdentifier("loading") }
                    if engine.opened && engine.state.count == 0 && engine.state.need != 0 { empty }
                }
                .frame(maxHeight: .infinity)
                .overlay(alignment: .bottom) { if engine.selected != nil { elementBar } }
                transport
                if let t = tool {
                    Divider()
                    Group {
                        switch t {
                        case "tpl": TemplatesTool()
                        case "media": MediaTool()
                        default: PanelTool(tool: t)
                        }
                    }
                    .frame(height: UIScreen.main.bounds.height * 0.34)
                }
                Divider()
                toolBar
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle(engine.opened ? (engine.state.name.isEmpty ? engine.state.title : engine.state.name) : (app.template(app.poster)?.name ?? ""))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button(T("إغلاق", "Close"), systemImage: "xmark") { engine.close(); app.editing = false }.accessibilityIdentifier("close")
                }
                ToolbarItemGroup(placement: .topBarTrailing) {
                    Button(T("تراجع", "Undo"), systemImage: "arrow.uturn.backward") { engine.js("NAT.undo()") }.disabled(!engine.state.undo)
                    Menu {
                        Button(T("إعادة", "Redo"), systemImage: "arrow.uturn.forward") { engine.js("NAT.redo()") }.disabled(!engine.state.redo)
                        Button(T("إعادة تسمية", "Rename"), systemImage: "pencil") { text = engine.state.name; renaming = true }
                        Button(T("إعادة الضبط", "Reset all"), systemImage: "arrow.counterclockwise", role: .destructive) { resetting = true }
                    } label: { Image(systemName: "ellipsis.circle") }
                    Button(T("تصدير", "Export")) { engine.clearExport(); exporting = true }.disabled(!engine.opened).accessibilityIdentifier("export")
                }
            }
        }
        .environmentObject(picks)
        .modifier(Pickers(picks: picks))
        .onChange(of: engine.opened) { _, o in if o, let t = tool, t != "tpl", t != "media" { engine.tool(t) } }
        .sheet(isPresented: $exporting) { ExportView().environmentObject(engine).environmentObject(picks).presentationDetents([.large]) }
        .sheet(item: $engine.sheet, onDismiss: { engine.js("NAT.sheetDone()") }) { _ in PhotoSheet().environmentObject(engine).environmentObject(picks).presentationDetents([.medium, .large]) }
        .alert(T("تعديل النص", "Edit text"), isPresented: Binding(get: { engine.edit != nil }, set: { if !$0 { engine.edit = nil } }), presenting: engine.edit) { e in
            TextField("", text: $text)
            Button(T("حفظ", "Save")) { engine.js("NAT.elText(\(q(e.id)),\(q(text)),\(q(e.orig)))") }
            Button(T("إلغاء", "Cancel"), role: .cancel) {}
        }
        .onChange(of: engine.edit?.id) { _, _ in if let e = engine.edit { text = e.text } }
        .alert(T("اسم المشروع", "Project name"), isPresented: $renaming) {
            TextField("", text: $text)
            Button(T("حفظ", "Save")) { if !text.isEmpty { engine.js("NAT.rename(\(q(text)))") } }
            Button(T("إلغاء", "Cancel"), role: .cancel) {}
        }
        .confirmationDialog(T("إعادة ضبط المشروع؟", "Reset this project?"), isPresented: $resetting, titleVisibility: .visible) {
            Button(T("إعادة الضبط", "Reset"), role: .destructive) { engine.js("NAT.reset()") }
        }
        .overlay(alignment: .top) {
            if let m = engine.message {
                Text(m).font(.subheadline).padding(.horizontal, 16).padding(.vertical, 10)
                    .background(Color(.secondarySystemGroupedBackground), in: Capsule()).shadow(radius: 6, y: 2)
                    .padding(.top, 52).allowsHitTesting(false)
                    .task(id: m) { try? await Task.sleep(for: .seconds(2.5)); if !Task.isCancelled { engine.message = nil } }
            }
        }
    }

    private var empty: some View {
        VStack(spacing: 12) {
            Image(systemName: "photo").font(.largeTitle).foregroundStyle(.secondary)
            Text(T("أضف صورك إلى القالب", "Add your photos")).font(.headline)
            Button(T("إضافة وسائط", "Add media")) { picks.photo(multi: true, video: true) { engine.js("NAT.addMedia(\(q($0)))") } }.buttonStyle(.borderedProminent)
            Button(T("استخدم الصور التجريبية", "Use sample photos")) { engine.js("NAT.demo()") }.buttonStyle(.bordered)
        }
        .padding(20).background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 16))
    }

    private var transport: some View {
        HStack(spacing: 10) {
            Button { engine.js("NAT.play(\(!engine.state.playing))") } label: { Image(systemName: engine.state.playing ? "pause.fill" : "play.fill").frame(width: 30, height: 30) }
                .accessibilityIdentifier("play")
            Slider(value: Binding(get: { Double(engine.frame) }, set: { engine.js("NAT.seek(\(Int($0)))") }), in: 0...Double(max(engine.total - 1, 1)))
            Text(String(format: "%.1f / %.1f", Double(engine.frame) / Double(engine.state.fps), Double(engine.total) / Double(engine.state.fps)))
                .font(.caption).monospacedDigit().foregroundStyle(.secondary)
            if !engine.state.logoOnly {
                Button { engine.js("NAT.mute(\(!engine.state.muted))") } label: { Image(systemName: engine.state.muted ? "speaker.slash.fill" : "speaker.wave.2.fill").frame(width: 30, height: 30) }
            }
        }
        .padding(.horizontal, 14).padding(.vertical, 6)
        .environment(\.layoutDirection, .leftToRight)
    }

    private var elementBar: some View {
        HStack(spacing: 18) {
            if engine.selected?.image == false { el("ed", "pencil") }
            el("sm", "minus.magnifyingglass"); el("bg", "plus.magnifyingglass")
            el("ch", "align.horizontal.center"); el("cv", "align.vertical.center")
            el("rs", "arrow.counterclockwise"); el("x", "checkmark")
        }
        .padding(.horizontal, 16).padding(.vertical, 10)
        .background(Color(.secondarySystemGroupedBackground), in: Capsule()).shadow(radius: 6, y: 2)
        .padding(.bottom, 4)
    }
    private func el(_ a: String, _ icon: String) -> some View { Button { engine.js("NAT.el(\(q(a)))") } label: { Image(systemName: icon).imageScale(.large) } }

    private var toolBar: some View {
        HStack(spacing: 0) {
            ForEach(TOOLS.filter { $0.id == "tpl" || $0.id == "media" || engine.state.tools.isEmpty || engine.state.tools.contains($0.id) }) { t in
                Button {
                    tool = tool == t.id ? nil : t.id
                    if let x = tool, x != "tpl", x != "media" { engine.tool(x) }
                } label: {
                    VStack(spacing: 4) {
                        Image(systemName: t.icon).font(.system(size: 20)).frame(height: 24)
                        Text(t.name).font(.caption2).lineLimit(1).minimumScaleFactor(0.8)
                    }
                    .frame(maxWidth: .infinity, minHeight: 50)
                    .contentShape(Rectangle())
                    .foregroundStyle(tool == t.id ? Color.accentColor : .secondary)
                }
                .buttonStyle(.plain)
                .accessibilityIdentifier("tool_" + t.id)
            }
        }
        .padding(.horizontal, 4).padding(.vertical, 4)
        .background(Color(.systemBackground))
    }
}

private struct PanelTool: View {
    @EnvironmentObject var engine: Engine
    let tool: String
    var body: some View {
        if let p = engine.panel, p.tool == tool {
            List {
                if p.sections.isEmpty { Text(p.note.isEmpty ? T("لا يوجد ما يُعدّل هنا", "Nothing to adjust here") : p.note).foregroundStyle(.secondary) }
                ForEach(p.sections) { s in
                    SwiftUI.Section {
                        if s.open { ForEach(s.nodes) { NodeView(n: $0).id("\(tool).\(s.id).\($0.id).\($0.y).\($0.l)") } }
                    } header: {
                        Button { engine.js("NAT.fold(\(q(s.id)),\(!s.open))") } label: {
                            HStack { Text(s.title); Spacer(); Image(systemName: s.open ? "chevron.down" : "chevron.forward") }
                        }.buttonStyle(.plain)
                    }
                }
            }
            .listStyle(.insetGrouped)
            .accessibilityIdentifier("panel_" + tool)
        } else {
            ProgressView().frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }
}

/// Changes the template while keeping the photos.
private struct TemplatesTool: View {
    @EnvironmentObject var app: AppModel
    @EnvironmentObject var engine: Engine
    @State private var cat = ""
    var body: some View {
        VStack(spacing: 0) {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack { ForEach(app.cats) { c in Button(c.name) { cat = c.id }.buttonStyle(.bordered).buttonBorderShape(.capsule).controlSize(.small).tint(cat == c.id ? .accentColor : .secondary) } }.padding(10)
            }
            ScrollView {
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 78), spacing: 10)], spacing: 10) {
                    ForEach(app.templates.filter { $0.cat == cat }) { t in
                        Button { engine.js("NAT.pick(\(q(t.id)))") } label: {
                            VStack(spacing: 4) {
                                Color.clear.aspectRatio(0.72, contentMode: .fit).overlay(Poster(id: t.id).scaledToFill()).clipShape(RoundedRectangle(cornerRadius: 10))
                                    .overlay(RoundedRectangle(cornerRadius: 10).strokeBorder(t.id == engine.state.tpl ? Color.accentColor : .clear, lineWidth: 2))
                                Text(t.name).font(.caption2).lineLimit(1).foregroundStyle(t.id == engine.state.tpl ? Color.accentColor : .secondary)
                            }
                        }.buttonStyle(.plain)
                    }
                }.padding(.horizontal, 12)
            }
        }
        .onAppear { if cat.isEmpty { cat = app.template(engine.state.tpl)?.cat ?? app.cats.first?.id ?? "" } }
    }
}

private struct MediaTool: View {
    @EnvironmentObject var engine: Engine
    @EnvironmentObject var picks: Picks
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    Button { picks.photo(multi: true, video: true) { engine.js("NAT.addMedia(\(q($0)))") } } label: { Label(T("إضافة وسائط", "Add media"), systemImage: "plus").frame(maxWidth: .infinity) }
                        .buttonStyle(.borderedProminent)
                    Menu {
                        Button(T("خلط الترتيب", "Shuffle"), systemImage: "shuffle") { engine.js("NAT.shuffle()") }
                        Button(T("الصور التجريبية", "Sample photos"), systemImage: "arrow.counterclockwise") { engine.js("NAT.demo()") }
                        Button(T("استعادة صور القالب", "Restore template images"), systemImage: "arrow.uturn.backward") { engine.click("#lkImgsReset") }
                        Button(T("حذف كل الوسائط", "Clear media"), systemImage: "trash", role: .destructive) { engine.js("NAT.clearMedia()") }
                    } label: { Image(systemName: "ellipsis.circle").font(.title2) }
                }
                if !engine.state.info.isEmpty { Text(engine.state.info).font(.caption).foregroundStyle(.secondary) }
                if !engine.images.isEmpty {
                    Text(T("صور القالب", "Template images")).font(.headline)
                    grid {
                        ForEach(Array(engine.images.enumerated()), id: \.element.id) { i, t in
                            Menu {
                                if !t.off { Button(T("قص وتعديل", "Edit"), systemImage: "crop") { engine.js("NAT.sheet('image',\(q(t.id)))") } }
                                Button(T("استبدال", "Replace"), systemImage: "arrow.triangle.2.circlepath") { picks.photo(multi: false, video: false) { engine.js("NAT.setImg(\(q(t.id)),\(q($0)))") } }
                                if t.own || t.off { Button(T("استعادة", "Restore"), systemImage: "arrow.uturn.backward") { engine.js("NAT.imgBack(\(q(t.id)))") } }
                                if !t.off { Button(T("إخفاء", "Hide"), systemImage: "eye.slash", role: .destructive) { engine.js("NAT.imgOff(\(q(t.id)))") } }
                            } label: { thumb(t.thumb, i + 1, dim: t.off) }
                        }
                    }
                }
                if !engine.media.isEmpty && (engine.state.need != 0 || engine.images.isEmpty) {
                    Text(T("وسائطك", "Your media")).font(.headline)
                    grid {
                        ForEach(engine.media) { m in
                            Menu {
                                Button(T("قص وتعديل", "Edit"), systemImage: "crop") { engine.js("NAT.sheet('media',\(m.id))") }
                                Button(T("استبدال", "Replace"), systemImage: "arrow.triangle.2.circlepath") { picks.photo(multi: false, video: false) { engine.js("NAT.repMedia(\(m.id),\(q($0)))") } }
                                Button(m.blur ? T("إلغاء ضبابية الحركة", "Remove motion blur") : T("ضبابية الحركة", "Motion blur"), systemImage: "wind") { engine.js("NAT.act('b',\(m.id))") }
                                if m.id > 0 { Button(T("تقديم", "Move earlier"), systemImage: "arrow.up") { engine.js("NAT.move(\(m.id),\(m.id - 1))") } }
                                if m.id < engine.media.count - 1 { Button(T("تأخير", "Move later"), systemImage: "arrow.down") { engine.js("NAT.move(\(m.id),\(m.id + 1))") } }
                                Button(T("حذف", "Remove"), systemImage: "trash", role: .destructive) { engine.js("NAT.act('x',\(m.id))") }
                            } label: { thumb(m.thumb, m.id + 1, dim: engine.mediaCap > 0 && m.id >= engine.mediaCap, video: m.video) }
                        }
                    }
                }
            }.padding(12)
        }
    }
    private func grid<C: View>(@ViewBuilder _ c: () -> C) -> some View { LazyVGrid(columns: [GridItem(.adaptive(minimum: 78), spacing: 8)], spacing: 8, content: c) }
    private func thumb(_ img: UIImage?, _ n: Int, dim: Bool, video: Bool = false) -> some View {
        Color(.secondarySystemFill).aspectRatio(0.8, contentMode: .fit)
            .overlay { if let img { Image(uiImage: img).resizable().scaledToFill().opacity(dim ? 0.35 : 1) } }
            .clipShape(RoundedRectangle(cornerRadius: 10))
            .overlay(alignment: .topLeading) { Text("\(n)").font(.caption2.bold()).foregroundStyle(.white).padding(.horizontal, 6).background(.black.opacity(0.6), in: Capsule()).padding(5) }
            .overlay(alignment: .bottomTrailing) { if video { Image(systemName: "video.fill").font(.caption2).foregroundStyle(.white).padding(5) } }
    }
}

/// Crop and colour of one photo.
private struct PhotoSheet: View {
    @EnvironmentObject var engine: Engine
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        NavigationStack {
            List {
                if let d = engine.sheet {
                    if let p = d.preview { Image(uiImage: p).resizable().scaledToFit().frame(maxWidth: .infinity, maxHeight: 220) }
                    ForEach(d.nodes) { NodeView(n: $0).id("\($0.id).\($0.y).\($0.l)") }
                }
            }
            .navigationTitle(engine.sheet?.title ?? "")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { Button(T("تم", "Done")) { dismiss() } }
        }
    }
}

private struct ExportView: View {
    @EnvironmentObject var engine: Engine
    @Environment(\.dismiss) private var dismiss
    @State private var kind = "mp4"

    var body: some View {
        NavigationStack {
            Group {
                switch engine.export {
                case .idle, .failed: options
                case .running(let p, let m): running(p, m)
                case .done(let d): done(d)
                }
            }
            .navigationTitle(T("تصدير", "Export"))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { Button(T("إغلاق", "Close")) { if engine.export.isRunning { engine.cancelExport() }; engine.clearExport(); dismiss() }.accessibilityIdentifier("x_close") }
        }
        .interactiveDismissDisabled(engine.export.isRunning)
        .onAppear { engine.tool("out") }
    }

    private var options: some View {
        let want = ["mp4": ["fmt"], "gif": ["gifs"], "batch": ["batch", "fmt"]][kind] ?? []
        let secs = engine.panel?.tool == "out" ? engine.panel!.sections : []
        let nodes = want.compactMap { k in secs.first { $0.id == k } }.flatMap { s in s.nodes.filter { $0.y != "btn" }.map { (s.id, $0) } }
        return List {
            Picker(T("الصيغة", "Format"), selection: $kind) {
                Text(T("فيديو", "Video")).tag("mp4"); Text("GIF").tag("gif"); Text(T("صورة", "Still")).tag("png"); Text(T("مقاسات", "Sizes")).tag("batch")
            }.pickerStyle(.segmented)
            if !nodes.isEmpty { SwiftUI.Section { ForEach(nodes, id: \.1.id) { s, n in NodeView(n: n).id("\(s).\(n.id).\(n.y)") } } }
            if case .failed(let m) = engine.export { Text(m.isEmpty ? T("تعذّر التصدير", "Export failed") : m).foregroundStyle(.red) }
            SwiftUI.Section {
                Button { engine.startExport(kind) } label: { Text(T("ابدأ التصدير", "Start export")).frame(maxWidth: .infinity) }
                    .buttonStyle(.borderedProminent).controlSize(.large).listRowBackground(Color.clear).listRowInsets(EdgeInsets())
                    .accessibilityIdentifier("export_go")
            }
        }
    }

    private func running(_ p: Double, _ m: String) -> some View {
        VStack(spacing: 18) {
            ProgressView(value: p).padding(.horizontal, 40)
            Text("\(Int(p * 100))%").font(.largeTitle.weight(.semibold)).monospacedDigit()
            Text(m.isEmpty ? T("جارٍ التصدير…", "Exporting…") : m).foregroundStyle(.secondary)
            Text(T("أبقِ التطبيق مفتوحاً حتى ينتهي.", "Keep the app open until it finishes.")).font(.footnote).foregroundStyle(.secondary)
            Button(T("إلغاء", "Cancel"), role: .destructive) { engine.cancelExport() }.buttonStyle(.bordered)
        }.padding()
    }

    private func done(_ d: ExportDone) -> some View {
        VStack(spacing: 16) {
            Group {
                if d.mime.hasPrefix("video") { LoopingVideo(url: d.url) }
                else if d.mime.hasPrefix("image"), let i = UIImage(contentsOfFile: d.url.path) { Image(uiImage: i).resizable().scaledToFit() }
                else { Image(systemName: "doc.zipper").font(.system(size: 60)).foregroundStyle(.secondary) }
            }.frame(maxHeight: .infinity)
            Label(d.saved ? T("حُفظ في تطبيق الصور", "Saved to Photos") : T("الملف جاهز", "File ready"), systemImage: "checkmark.circle.fill")
                .font(.headline).foregroundStyle(.green).accessibilityIdentifier("export_done")
            Text(d.url.lastPathComponent).font(.caption).foregroundStyle(.secondary).environment(\.layoutDirection, .leftToRight)
            ShareLink(item: d.url) { Label(T("مشاركة", "Share"), systemImage: "square.and.arrow.up").frame(maxWidth: .infinity) }
                .buttonStyle(.borderedProminent).controlSize(.large)
        }.padding()
    }
}
