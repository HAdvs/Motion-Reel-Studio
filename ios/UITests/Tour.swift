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
            b.tap(); sleep(3); shot("04-\(i)-\(t)"); b.tap(); sleep(1)
        }

        // own photos, through the system picker
        any("tool_media").tap(); sleep(2)
        app.buttons["إضافة وسائط"].firstMatch.tap(); sleep(5); shot("10-picker")
        // the picker belongs to the system, so it is tapped by position: two photos, then the tick
        for x in [0.83, 0.5] { app.coordinate(withNormalizedOffset: CGVector(dx: x, dy: 0.49)).tap(); sleep(1) }
        shot("11-picked")
        let add = app.buttons.matching(NSPredicate(format: "label == 'Add' OR label == 'إضافة' OR label == 'تم' OR label == 'Done'")).firstMatch
        if add.exists && add.isHittable { add.tap() } else { app.coordinate(withNormalizedOffset: CGVector(dx: 0.093, dy: 0.165)).tap() }
        sleep(6); shot("12-own-photos")
        any("tool_media").tap(); sleep(1)
        // a colour change makes this a project worth keeping
        any("tool_color").tap(); sleep(3)
        let swatch = app.buttons["#1c2b4a"].firstMatch
        if swatch.exists { swatch.tap() }
        sleep(3); shot("13-colour")
        any("tool_color").tap(); sleep(1)

        export.tap(); sleep(3); shot("05-export")
        any("export_go").tap(); sleep(3); shot("06-exporting")
        sleep(90)
        XCTAssertTrue(any("export_done").waitForExistence(timeout: 600), "video export did not finish")
        sleep(2); shot("07-exported")
        any("x_close").tap(); sleep(1)
        any("close").tap(); sleep(3)

        app.tabBars.buttons["مشاريعي"].tap(); sleep(2); shot("08-projects")
        let saved = app.cells.firstMatch
        XCTAssertTrue(saved.waitForExistence(timeout: 10), "the edited project was not saved")
        // after a fresh launch the project must still be there and reopen with its photos
        app.terminate(); app.launch(); sleep(3)
        app.tabBars.buttons["مشاريعي"].tap(); sleep(2)
        app.cells.firstMatch.tap()
        sleep(10); shot("14-reopened")
        XCTAssertFalse(app.staticTexts["أضف صورك إلى القالب"].exists, "the photos did not come back")
        any("close").tap(); sleep(2)
        app.tabBars.buttons["الإعدادات"].tap(); sleep(2); shot("09-settings")
    }
}
