import SwiftUI
import PhotosUI
import UniformTypeIdentifiers

/// What a control asked for: photos from the gallery, or files (sound, logo, project).
struct PickRequest { var multi: Bool; var video: Bool; var types: [UTType]?; var then: ([JSON]) -> Void }

final class Picks: ObservableObject {
    @Published var photos = false
    @Published var files = false
    private(set) var request: PickRequest?

    func photo(multi: Bool, video: Bool, _ then: @escaping ([JSON]) -> Void) { request = PickRequest(multi: multi, video: video, types: nil, then: then); photos = true }
    func file(_ types: [UTType], multi: Bool, _ then: @escaping ([JSON]) -> Void) { request = PickRequest(multi: multi, video: false, types: types, then: then); files = true }
    func byAccept(_ accept: String, multi: Bool, _ then: @escaping ([JSON]) -> Void) {
        if accept.contains("audio") { file([.audio], multi: multi, then) }
        else if accept.contains("svg") { file([.svg, .image], multi: multi, then) }
        else if accept.contains("image") { photo(multi: multi, video: accept.contains("video"), then) }
        else { file([.item], multi: multi, then) }
    }

    /// Copies a picked file where the engine can read it.
    static func hand(_ name: String, ext: String, mime: String, write: (URL) throws -> Void) -> JSON? {
        let f = Engine.inbox.appendingPathComponent(UUID().uuidString.prefix(12) + "." + ext)
        do { try write(f) } catch { return nil }
        return ["u": "mrs://app/in/" + f.lastPathComponent, "n": name.isEmpty ? "file." + ext : name, "t": mime]
    }
    static func take(_ urls: [URL]) -> [JSON] {
        urls.compactMap { u in
            let scoped = u.startAccessingSecurityScopedResource(); defer { if scoped { u.stopAccessingSecurityScopedResource() } }
            let ext = u.pathExtension.lowercased()
            return hand(u.lastPathComponent, ext: ext.isEmpty ? "bin" : ext, mime: UTType(filenameExtension: ext)?.preferredMIMEType ?? "") { try FileManager.default.copyItem(at: u, to: $0) }
        }
    }
}

private struct Movie: Transferable {
    let url: URL
    static var transferRepresentation: some TransferRepresentation {
        FileRepresentation(contentType: .movie) { SentTransferredFile($0.url) } importing: { r in
            let to = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + "." + r.file.pathExtension)
            try FileManager.default.copyItem(at: r.file, to: to)
            return Movie(url: to)
        }
    }
}

struct Pickers: ViewModifier {
    @ObservedObject var picks: Picks
    @State private var chosen: [PhotosPickerItem] = []
    func body(content: Content) -> some View {
        content
            .photosPicker(isPresented: $picks.photos, selection: $chosen, maxSelectionCount: picks.request?.multi == true ? 40 : 1,
                          selectionBehavior: .ordered, matching: picks.request?.video == true ? .any(of: [.images, .videos]) : .images)
            .onChange(of: chosen) { _, items in
                guard !items.isEmpty, let req = picks.request else { return }
                chosen = []
                Task { @MainActor in
                    var out: [JSON] = []
                    for it in items { if let j = await load(it) { out.append(j) } }
                    if !out.isEmpty { req.then(out) }
                }
            }
            .fileImporter(isPresented: $picks.files, allowedContentTypes: picks.request?.types ?? [.item], allowsMultipleSelection: picks.request?.multi == true) { r in
                if case .success(let urls) = r, let req = picks.request { let l = Picks.take(urls); if !l.isEmpty { req.then(l) } }
            }
    }

    private func load(_ it: PhotosPickerItem) async -> JSON? {
        if it.supportedContentTypes.contains(where: { $0.conforms(to: .movie) }) {
            guard let m = try? await it.loadTransferable(type: Movie.self) else { return nil }
            let ext = m.url.pathExtension.lowercased()
            return Picks.hand("video." + ext, ext: ext, mime: ext == "mp4" ? "video/mp4" : "video/quicktime") { try FileManager.default.moveItem(at: m.url, to: $0) }
        }
        guard let data = try? await it.loadTransferable(type: Data.self), let img = UIImage(data: data) else { return nil }
        // HEIC and very large photos become a JPEG (or PNG when transparent) of at most 3000 px
        let png = it.supportedContentTypes.contains { $0.conforms(to: .png) }
        let k = min(1, 3000 / max(img.size.width, img.size.height))
        let size = CGSize(width: img.size.width * k, height: img.size.height * k)
        let f = UIGraphicsImageRendererFormat.default(); f.scale = 1; f.opaque = !png
        let r = UIGraphicsImageRenderer(size: size, format: f)
        let draw: (UIGraphicsImageRendererContext) -> Void = { _ in img.draw(in: CGRect(origin: .zero, size: size)) }
        let out = png ? r.pngData(actions: draw) : r.jpegData(withCompressionQuality: 0.92, actions: draw)
        return Picks.hand(png ? "photo.png" : "photo.jpg", ext: png ? "png" : "jpg", mime: png ? "image/png" : "image/jpeg") { try out.write(to: $0) }
    }
}
