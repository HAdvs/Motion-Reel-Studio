import SwiftUI

/// Draws one engine control with the system's own widgets.
struct NodeView: View {
    @EnvironmentObject var engine: Engine
    @EnvironmentObject var picks: Picks
    let n: Node

    var body: some View {
        switch n.y {
        case "range": RangeRow(n: n)
        case "toggle": Toggle(n.l, isOn: Binding(get: { n.on }, set: { engine.click($0 ? n.r : n.x) }))
        case "check": Toggle(n.l, isOn: Binding(get: { n.on }, set: { engine.input(n.r, $0) }))
        case "seg":
            VStack(alignment: .leading, spacing: 8) {
                if !n.l.isEmpty { Text(n.l).font(.subheadline).foregroundStyle(.secondary) }
                Picker(n.l, selection: Binding(get: { n.o.first { $0.on }?.r ?? "" }, set: { engine.click($0) })) {
                    ForEach(n.o) { Text($0.l).tag($0.r) }
                }.pickerStyle(.segmented).labelsHidden()
            }
        case "chips", "acts":
            VStack(alignment: .leading, spacing: 8) {
                if !n.l.isEmpty { Text(n.l).font(.subheadline).foregroundStyle(.secondary) }
                Flow(spacing: 8) { ForEach(n.o) { o in chip(o.l, o.on) { engine.click(o.r) } } }
            }
        case "select":
            Picker(n.l, selection: Binding(get: { n.v }, set: { engine.input(n.r, $0) })) { ForEach(n.o) { Text($0.l).tag($0.r) } }
                .pickerStyle(.menu)
        case "text": TextRow(n: n)
        case "color":
            ColorPicker(n.l, selection: Binding(get: { Color(hex: n.v) ?? .white }, set: { engine.input(n.r, $0.hexString) }), supportsOpacity: false)
        case "sw":
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 12) {
                    ForEach(n.o) { o in
                        Button { engine.click(o.r) } label: {
                            Circle().fill(Color(hex: o.c) ?? .gray).frame(width: 32, height: 32)
                                .overlay(Circle().strokeBorder(Color(.separator)))
                                .padding(3).overlay(Circle().strokeBorder(o.on ? Color.accentColor : .clear, lineWidth: 2))
                        }.buttonStyle(.borderless).accessibilityLabel(o.c)
                    }
                }
            }
        case "ratio":
            HStack(spacing: 8) {
                ForEach(n.o) { o in
                    let k = 22.0 / Double(max(o.w, o.h, 1))
                    Button { engine.click(o.r) } label: {
                        VStack(spacing: 6) {
                            RoundedRectangle(cornerRadius: 3).stroke(lineWidth: 1.5).frame(width: Double(o.w) * k, height: Double(o.h) * k).frame(height: 24)
                            Text(o.l).font(.caption2).environment(\.layoutDirection, .leftToRight)
                        }.frame(maxWidth: .infinity).padding(.vertical, 4).foregroundStyle(o.on ? Color.accentColor : .secondary)
                    }.buttonStyle(.borderless)
                }
            }
        case "file":
            HStack {
                Text(n.l)
                Spacer()
                if let t = n.thumb { Image(uiImage: t).resizable().scaledToFit().frame(width: 44, height: 32) }
                if !n.x.isEmpty { remove }
                Button(n.b.isEmpty ? T("اختر", "Choose") : n.b) { picks.byAccept(n.acc, multi: n.multi) { engine.js("NAT.files(\(q(n.r)),\(q($0)))") } }
                    .buttonStyle(.bordered)
            }
        case "logo":
            HStack {
                ZStack { if let t = n.thumb { Image(uiImage: t).resizable().scaledToFit().padding(6) } else { Image(systemName: "seal").foregroundStyle(.secondary) } }
                    .frame(width: 76, height: 50).background(Color(white: 0.55).opacity(0.35), in: RoundedRectangle(cornerRadius: 8))
                Text(n.l).font(.subheadline).lineLimit(2)
                Spacer()
                if !n.x.isEmpty { remove }
                Button(n.b) { picks.photo(multi: false, video: false) { engine.js("NAT.files(\(q(n.r)),\(q($0)))") } }.buttonStyle(.bordered)
            }
        case "btn": Button((!n.l.isEmpty && n.l != n.b ? n.l + " — " : "") + n.b) { engine.click(n.r) }
        case "btns":
            HStack { ForEach(n.o) { o in Button { engine.click(o.r) } label: { Text(o.l).frame(maxWidth: .infinity) }.buttonStyle(.bordered) } }
        case "link": Button(n.b.isEmpty ? n.l : n.b) { engine.click(n.r) }
        case "head":
            HStack {
                Text(n.l).font(.headline); Spacer()
                if !n.r.isEmpty { Button(role: .destructive) { engine.click(n.r) } label: { Image(systemName: "trash") }.buttonStyle(.borderless) }
            }
        case "note": Text(n.l).font(.footnote).foregroundStyle(.secondary)
        case "snd": LabeledContent { Text(n.tx).monospacedDigit() } label: { Label(n.l, systemImage: "music.note") }
        case "sug": HStack { Text(n.l).font(.subheadline).foregroundStyle(.secondary); Spacer(); Button(n.b) { engine.click(n.r) }.buttonStyle(.bordered) }
        case "libs":
            ForEach(n.o) { o in
                Button { engine.click(o.r) } label: {
                    HStack {
                        VStack(alignment: .leading) { Text(o.l).foregroundStyle(.primary); if !o.s.isEmpty { Text(o.s).font(.caption).foregroundStyle(.secondary) } }
                        Spacer()
                        if o.on { Image(systemName: "checkmark") }
                    }
                }.buttonStyle(.borderless)
            }
        case "stats":
            HStack { ForEach(n.o) { o in VStack { Text(o.v).font(.headline).monospacedDigit(); Text(o.l).font(.caption2).foregroundStyle(.secondary) }.frame(maxWidth: .infinity) } }
        case "scenes":
            ForEach(n.o) { o in
                HStack {
                    Button { engine.click(o.r) } label: { HStack { Text("\(o.id + 1)").foregroundStyle(.secondary); Text(o.l).foregroundStyle(o.on ? Color.accentColor : .primary); Spacer(); Text(o.s).font(.caption).foregroundStyle(.secondary) } }
                    Menu {
                        Button(T("لأعلى", "Move up"), systemImage: "arrow.up") { act(o, "up") }
                        Button(T("لأسفل", "Move down"), systemImage: "arrow.down") { act(o, "down") }
                        Button(T("تكرار", "Duplicate"), systemImage: "plus.square.on.square") { act(o, "dup") }
                        Button(T("حذف", "Delete"), systemImage: "trash", role: .destructive) { act(o, "del") }
                    } label: { Image(systemName: "ellipsis.circle") }
                }.buttonStyle(.borderless)
            }
        case "boards":
            ForEach(n.o) { o in
                HStack {
                    Text(o.l.components(separatedBy: "/ ").last ?? o.l).foregroundStyle(o.current ? Color.accentColor : .primary)
                        .onTapGesture { engine.click(o.r) }
                    Spacer()
                    Button { act(o, "up") } label: { Image(systemName: "arrow.up") }
                    Button { act(o, "dn") } label: { Image(systemName: "arrow.down") }
                    Toggle(o.l, isOn: Binding(get: { o.on }, set: { _ in act(o, "t") })).labelsHidden()
                }.buttonStyle(.borderless)
            }
        case "fonts":
            ForEach(n.o) { f in
                VStack(alignment: .leading) {
                    Text(f.l).font(.subheadline.weight(.medium))
                    Flow(spacing: 8) { ForEach(f.sub) { w in chip(w.l + "  ×", false) { engine.click(w.r) } } }
                }
            }
        default: EmptyView()
        }
    }

    private var remove: some View {
        Button(role: .destructive) { engine.click(n.x) } label: { Image(systemName: "xmark.circle.fill") }.buttonStyle(.borderless)
    }
    private func act(_ o: Opt, _ k: String) { if let r = o.acts[k] { engine.click(r) } }
    @ViewBuilder private func chip(_ l: String, _ on: Bool, _ tap: @escaping () -> Void) -> some View {
        if on { Button(l, action: tap).buttonStyle(.borderedProminent).buttonBorderShape(.capsule).controlSize(.small) }
        else { Button(l, action: tap).buttonStyle(.bordered).buttonBorderShape(.capsule).controlSize(.small).tint(.secondary) }
    }
}

private struct RangeRow: View {
    @EnvironmentObject var engine: Engine
    let n: Node
    @State private var v = 0.0
    @State private var held = false
    @State private var last = Date.distantPast
    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            HStack { Text(n.l); Spacer(); Text(held ? String(format: "%g", (v * 1000).rounded() / 1000) : n.tx).font(.footnote).foregroundStyle(.secondary).monospacedDigit().environment(\.layoutDirection, .leftToRight) }
            Slider(value: Binding(get: { v }, set: { x in v = x; if Date().timeIntervalSince(last) > 0.05 { last = Date(); engine.input(n.r, String(x)) } }),
                   in: n.min...max(n.max, n.min + 0.001), step: n.step > 0 ? n.step : 0.001) { held = $0; if !$0 { engine.input(n.r, String(v)) } }
                .accessibilityLabel(n.l)
        }
        .onAppear { v = n.num }
        .onChange(of: n.num) { _, x in if !held { v = x } }
    }
}

private struct TextRow: View {
    @EnvironmentObject var engine: Engine
    let n: Node
    @State private var v = ""
    @FocusState private var focus: Bool
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(n.l + (n.hint.isEmpty ? "" : "  " + n.hint)).font(.footnote).foregroundStyle(.secondary).lineLimit(1)
            TextField(n.ph, text: $v, axis: .vertical).textFieldStyle(.roundedBorder).focused($focus)
        }
        .onAppear { v = n.v }
        .onChange(of: n.v) { _, x in if !focus { v = x } }
        .onChange(of: v) { _, x in if focus { engine.input(n.r, x) } }
    }
}

/// Lays chips out in lines, wrapping as needed.
struct Flow: Layout {
    var spacing: CGFloat = 8
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let w = proposal.width ?? 320
        return CGSize(width: w, height: place(w, subviews).last.map { $0.maxY } ?? 0)
    }
    func placeSubviews(in b: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        // the layout is mirrored by the system in right-to-left
        for (i, r) in place(b.width, subviews).enumerated() { subviews[i].place(at: CGPoint(x: b.minX + r.minX, y: b.minY + r.minY), proposal: ProposedViewSize(r.size)) }
    }
    private func place(_ width: CGFloat, _ subviews: Subviews) -> [CGRect] {
        var x: CGFloat = 0, y: CGFloat = 0, line: CGFloat = 0
        return subviews.map { s in
            let z = s.sizeThatFits(.unspecified)
            if x > 0 && x + z.width > width { x = 0; y += line + spacing; line = 0 }
            let r = CGRect(x: x, y: y, width: z.width, height: z.height)
            x += z.width + spacing; line = max(line, z.height)
            return r
        }
    }
}
