import SwiftUI

/// The one version of the site and the apps.
let appVersion = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""

@main
struct MotionReelApp: App {
    @StateObject private var app = AppModel()
    @AppStorage("lang") private var lang = "ar"
    @AppStorage("theme") private var theme = "system"
    @Environment(\.scenePhase) private var phase

    init() {
        let ar = Lang.isAr
        UserDefaults.standard.set([Lang.code], forKey: "AppleLanguages")
        UIView.appearance().semanticContentAttribute = ar ? .forceRightToLeft : .forceLeftToRight
        // solid bars: nothing shows through them
        let bar = UITabBarAppearance(); bar.configureWithOpaqueBackground()
        UITabBar.appearance().standardAppearance = bar
        UITabBar.appearance().scrollEdgeAppearance = bar
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(app)
                .environmentObject(app.engine)
                .environment(\.layoutDirection, lang == "ar" ? .rightToLeft : .leftToRight)
                .environment(\.locale, Locale(identifier: lang == "ar" ? "ar_SA@numbers=latn" : "en_US"))
                .preferredColorScheme(theme == "light" ? .light : theme == "dark" ? .dark : nil)
                .tint(Color(hex: "#2F6BF6")!)
                .id(lang)
        }
        .onChange(of: phase) { _, p in if p != .active && !app.engine.export.isRunning { app.engine.js("NAT.play(false);NAT.save()") } }
    }
}

struct RootView: View {
    @EnvironmentObject var app: AppModel
    var body: some View {
        TabView {
            LibraryView().tabItem { Label(T("القوالب", "Templates"), systemImage: "square.grid.2x2") }
            ProjectsView().tabItem { Label(T("مشاريعي", "Projects"), systemImage: "folder") }
            SettingsView().tabItem { Label(T("الإعدادات", "Settings"), systemImage: "gearshape") }
        }
        .fullScreenCover(isPresented: $app.editing) {
            EditorView()
                .environmentObject(app)
                .environmentObject(app.engine)
                .environment(\.layoutDirection, Lang.isAr ? .rightToLeft : .leftToRight)
        }
        .onAppear { app.engine.warm() }
    }
}

struct SettingsView: View {
    @AppStorage("lang") private var lang = "ar"
    @AppStorage("theme") private var theme = "system"
    @EnvironmentObject var app: AppModel
    var body: some View {
        NavigationStack {
            Form {
                SwiftUI.Section(T("المظهر", "Appearance")) {
                    Picker(T("السمة", "Theme"), selection: $theme) {
                        Text(T("حسب الجهاز", "Automatic")).tag("system")
                        Text(T("فاتح", "Light")).tag("light")
                        Text(T("داكن", "Dark")).tag("dark")
                    }
                    Picker(T("اللغة", "Language"), selection: $lang) {
                        Text("العربية").tag("ar")
                        Text("English").tag("en")
                    }
                }
                SwiftUI.Section(T("عن التطبيق", "About")) {
                    HStack { Text(T("الإصدار", "Version")); Spacer(); Text(verbatim: appVersion).foregroundStyle(.secondary) }
                    HStack { Text(T("القوالب", "Templates")); Spacer(); Text(verbatim: "\(app.count)").foregroundStyle(.secondary) }
                }
            }
            .navigationTitle(T("الإعدادات", "Settings"))
        }
        .onChange(of: lang) { _, l in
            UIView.appearance().semanticContentAttribute = l == "ar" ? .forceRightToLeft : .forceLeftToRight
            app.engine.js("NAT.lang(\(q(l)))")
        }
    }
}
