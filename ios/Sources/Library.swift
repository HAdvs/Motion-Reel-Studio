import SwiftUI

struct Template: Identifiable, Hashable {
    var id, cat, en, enLine, ar, arLine, ratio: String
    var w, h, need: Int
    var name: String { Lang.isAr ? ar : en }
    var line: String { Lang.isAr ? arLine : enLine }
}
struct Cat: Identifiable { var id, en, ar: String; var name: String { Lang.isAr ? ar : en } }

struct Project: Identifiable {
    var id, name, tpl, tplName, state, thumb: String
    var updated: Double
    var rev: Int
    var json: JSON { ["id": id, "name": name, "tpl": tpl, "tplName": tplName, "state": state, "thumb": thumb, "updated": updated, "rev": rev] }
    init(_ o: JSON) { id = o.s("id"); name = o.s("name"); tpl = o.s("tpl"); tplName = o.s("tplName"); state = o.s("state"); thumb = o.s("thumb"); updated = o.d("updated"); rev = o.i("rev") }
}

final class AppModel: ObservableObject {
    let engine = Engine()
    @Published var editing = false
    @Published var projects: [Project] = []
    @Published var poster = ""
    private(set) var cats: [Cat] = []
    private(set) var templates: [Template] = []
    var count: Int { templates.count }
    private let dir = Engine.folder(FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("projects"))

    init() {
        if let u = Bundle.main.url(forResource: "library", withExtension: "json", subdirectory: "library"),
           let s = try? String(contentsOf: u, encoding: .utf8), let o = parseJSON(s) as? JSON {
            cats = o.list("cats").map { Cat(id: $0.s("k"), en: $0.s("en"), ar: $0.s("ar")) }
            templates = o.list("items").map { t in
                let en = (t["en"] as? [String]) ?? [], ar = (t["ar"] as? [String]) ?? []
                return Template(id: t.s("id"), cat: t.s("c"), en: en.first ?? "", enLine: en.dropFirst().first ?? "", ar: ar.first ?? "", arLine: ar.dropFirst().first ?? "",
                                ratio: t.s("r"), w: t.i("w", 1080), h: t.i("h", 1920), need: t.i("need", -1))
            }
        }
        load()
        engine.onSave = { [weak self] in self?.save($0) }
    }

    func template(_ id: String) -> Template? { templates.first { $0.id == id } }

    private func load() {
        let files = (try? FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil)) ?? []
        projects = files.compactMap { u in (try? String(contentsOf: u, encoding: .utf8)).flatMap { parseJSON($0) as? JSON }.map(Project.init) }
            .filter { !$0.id.isEmpty }.sorted { $0.updated > $1.updated }
    }
    private func file(_ id: String) -> URL { dir.appendingPathComponent(String(id.filter { $0.isLetter || $0.isNumber || $0 == "-" || $0 == "_" }) + ".json") }
    private func store(_ p: Project) {
        try? jsonString(p.json).write(to: file(p.id), atomically: true, encoding: .utf8)
        projects.removeAll { $0.id == p.id }; projects.insert(p, at: 0)
    }
    private func save(_ o: JSON) {
        guard !o.s("id").isEmpty else { return }
        var p = Project(o)
        p.updated = Date().timeIntervalSince1970
        p.rev = (projects.first { $0.id == p.id }?.rev ?? 0) + 1
        store(p)
    }
    func rename(_ p: Project, _ name: String) { var n = p; n.name = name; n.updated = Date().timeIntervalSince1970; store(n) }
    func delete(_ p: Project) {
        try? FileManager.default.removeItem(at: file(p.id))
        projects.removeAll { $0.id == p.id }
        engine.js("NAT.projDel(\(q(p.id)))")
    }

    func open(template id: String) { poster = id; editing = true; engine.open(["tpl": id]) }
    func open(_ p: Project) { poster = p.tpl; editing = true; engine.open(["id": p.id, "name": p.name, "state": p.state, "rev": p.rev, "tpl": p.tpl]) }
}

struct Poster: View {
    let id: String
    var body: some View {
        if let u = Bundle.main.url(forResource: id, withExtension: "jpg", subdirectory: "library"), let img = UIImage(contentsOfFile: u.path) {
            Image(uiImage: img).resizable()
        } else {
            ZStack { Color(.secondarySystemBackground); Image(systemName: "film").foregroundStyle(.secondary) }
        }
    }
}

struct LibraryView: View {
    @EnvironmentObject var app: AppModel
    @State private var cat = ""
    @State private var search = ""

    private var shown: [Template] {
        app.templates.filter { (cat.isEmpty || $0.cat == cat) && (search.isEmpty || $0.ar.localizedStandardContains(search) || $0.en.localizedStandardContains(search)) }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        chip(T("الكل", "All"), "")
                        ForEach(app.cats) { chip($0.name, $0.id) }
                    }.padding(.horizontal)
                }.padding(.vertical, 6)
                LazyVGrid(columns: [GridItem(.flexible(), spacing: 14), GridItem(.flexible(), spacing: 14)], spacing: 20) {
                    ForEach(shown) { t in
                        NavigationLink(value: t) {
                            VStack(alignment: .leading, spacing: 6) {
                                Color.clear.aspectRatio(0.72, contentMode: .fit)
                                    .overlay(Poster(id: t.id).scaledToFill())
                                    .clipShape(RoundedRectangle(cornerRadius: 12))
                                Text(t.name).font(.subheadline.weight(.semibold)).foregroundStyle(.primary).lineLimit(1)
                                Text(t.ratio).font(.caption).foregroundStyle(.secondary).environment(\.layoutDirection, .leftToRight)
                            }
                        }
                        .buttonStyle(.plain)
                        .accessibilityIdentifier("tpl_" + t.id)
                    }
                }.padding(.horizontal)
            }
            .navigationTitle(T("القوالب", "Templates"))
            .searchable(text: $search, prompt: T("ابحث عن قالب", "Search templates"))
            .navigationDestination(for: Template.self) { TemplateView(t: $0) }
        }
    }

    @ViewBuilder private func chip(_ name: String, _ id: String) -> some View {
        if cat == id { Button(name) { cat = id }.buttonStyle(.borderedProminent).buttonBorderShape(.capsule) }
        else { Button(name) { cat = id }.buttonStyle(.bordered).buttonBorderShape(.capsule).tint(.secondary) }
    }
}

struct TemplateView: View {
    @EnvironmentObject var app: AppModel
    let t: Template
    var body: some View {
        VStack(spacing: 16) {
            Poster(id: t.id).aspectRatio(CGFloat(t.w) / CGFloat(max(t.h, 1)), contentMode: .fit)
                .clipShape(RoundedRectangle(cornerRadius: 16))
                .frame(maxHeight: .infinity)
            Text(t.line).font(.subheadline).foregroundStyle(.secondary).multilineTextAlignment(.center)
            Button { app.open(template: t.id) } label: { Text(T("استخدم القالب", "Use template")).frame(maxWidth: .infinity) }
                .buttonStyle(.borderedProminent).controlSize(.large)
                .accessibilityIdentifier("use")
        }
        .padding()
        .navigationTitle(t.name)
        .navigationBarTitleDisplayMode(.inline)
    }
}

struct ProjectsView: View {
    @EnvironmentObject var app: AppModel
    @State private var renaming: Project?
    @State private var name = ""
    var body: some View {
        NavigationStack {
            Group {
                if app.projects.isEmpty {
                    ContentUnavailableView(T("لا توجد مشاريع بعد", "No projects yet"), systemImage: "folder",
                        description: Text(T("اختر قالباً وعدّل عليه، وسيُحفظ هنا تلقائياً.", "Pick a template and edit it. It is saved here automatically.")))
                } else {
                    List(app.projects) { p in
                        Button { app.open(p) } label: {
                            HStack(spacing: 12) {
                                Group { if let i = dataImage(p.thumb) { Image(uiImage: i).resizable().scaledToFill() } else { Poster(id: p.tpl).scaledToFill() } }
                                    .frame(width: 52, height: 72).clipShape(RoundedRectangle(cornerRadius: 8))
                                VStack(alignment: .leading, spacing: 3) {
                                    Text(p.name.isEmpty ? p.tplName : p.name).font(.headline).foregroundStyle(.primary)
                                    Text(Date(timeIntervalSince1970: p.updated), format: .dateTime.day().month().hour().minute()).font(.caption).foregroundStyle(.secondary)
                                }
                            }
                        }
                        .swipeActions {
                            Button(T("حذف", "Delete"), role: .destructive) { app.delete(p) }
                            Button(T("تسمية", "Rename")) { name = p.name; renaming = p }
                        }
                    }
                }
            }
            .navigationTitle(T("مشاريعي", "Projects"))
            .alert(T("اسم المشروع", "Project name"), isPresented: Binding(get: { renaming != nil }, set: { if !$0 { renaming = nil } })) {
                TextField("", text: $name)
                Button(T("حفظ", "Save")) { if let p = renaming, !name.isEmpty { app.rename(p, name) } }
                Button(T("إلغاء", "Cancel"), role: .cancel) {}
            }
        }
    }
}
