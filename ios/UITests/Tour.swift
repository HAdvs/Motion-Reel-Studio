import XCTest

/// Walks the app on a simulator, saving a picture of every screen.
final class Tour: XCTestCase {
    var app: XCUIApplication!
    func shot(_ name: String) {
        let dir = "/tmp/shots"
        try? FileManager.default.createDirectory(atPath: dir, withIntermediateDirectories: true)
        try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "\(dir)/\(name).png"))
    }
    func any(_ id: String) -> XCUIElement { app.descendants(matching: .any).matching(identifier: id).firstMatch }

    func testTour() {
        continueAfterFailure = true
        app = XCUIApplication()
        app.launchArguments = ["-uitest", "-lang", "ar"]
        app.launch()
        sleep(4); shot("01-library")

        let first = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH 'tpl_'")).firstMatch
        XCTAssertTrue(first.waitForExistence(timeout: 20))
        first.tap(); sleep(2); shot("02-template")
        any("use").tap()
        let export = app.buttons["export"]
        XCTAssertTrue(export.waitForExistence(timeout: 30))
        let ready = expectation(for: NSPredicate(format: "isEnabled == true"), evaluatedWith: export)
        wait(for: [ready], timeout: 60)
        sleep(4); shot("03-editor")

        for (i, t) in ["tpl", "media", "text", "color", "scene", "motion", "sound"].enumerated() {
            let b = any("tool_" + t)
            if !b.exists { continue }
            if !b.isHittable { app.swipeLeft() }
            b.tap(); sleep(3); shot("04-\(i)-\(t)"); b.tap(); sleep(1)
        }

        export.tap(); sleep(3); shot("05-export")
        any("export_go").tap(); sleep(3); shot("06-exporting")
        XCTAssertTrue(any("export_done").waitForExistence(timeout: 600), "video export did not finish")
        sleep(2); shot("07-exported")
        any("x_close").tap(); sleep(1)
        any("close").tap(); sleep(3)

        app.tabBars.buttons["مشاريعي"].tap(); sleep(2); shot("08-projects")
        app.tabBars.buttons["الإعدادات"].tap(); sleep(2); shot("09-settings")
    }
}
