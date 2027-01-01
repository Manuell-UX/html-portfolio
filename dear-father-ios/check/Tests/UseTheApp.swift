import XCTest

/// Uses the real app on a simulated iPhone the way a person would, and keeps pictures in /tmp/shots.
final class UseTheApp: XCTestCase {
    let app = XCUIApplication(bundleIdentifier: "com.dearfatherapp.app")
    let phone = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    override func setUp() { continueAfterFailure = false }

    func shot(_ name: String) {
        try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "/tmp/shots/\(name).png"))
    }
    func find(_ text: String, _ wait: TimeInterval = 15) -> XCUIElement {
        let e = app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH %@", text)).firstMatch
        if !e.waitForExistence(timeout: wait) { shot("missing-\(text.prefix(12))"); XCTFail("not on the screen: \(text)") }
        return e
    }
    /// For words in the middle of a line, such as a page in the Journal, which is read with its date first.
    func see(_ text: String, _ wait: TimeInterval = 15) {
        let e = app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", text)).firstMatch
        if !e.waitForExistence(timeout: wait) { shot("missing-\(text.prefix(12))"); XCTFail("not on the screen: \(text)") }
    }
    func press(_ text: String) {
        let e = find(text)
        for _ in 0..<8 where !e.isHittable { app.swipeUp() }
        e.tap()
    }
    func allow() {
        let alert = phone.alerts.firstMatch
        guard alert.waitForExistence(timeout: 8) else { return }
        for name in ["Allow", "OK"] where alert.buttons[name].exists { alert.buttons[name].tap(); return }
        alert.buttons.element(boundBy: alert.buttons.count - 1).tap()
    }
    /// Follows the first Face ID question second by second, wherever iOS draws it.
    func face() {
        for i in 0..<12 {
            shot("8-face-\(10 + i)")
            for place in [phone, app] {
                let b = place.buttons.matching(NSPredicate(format: "label IN {'Allow', 'OK'}")).firstMatch
                if b.exists { print("SEEN question: \(place.alerts.firstMatch.label)"); b.tap(); break }
            }
            sleep(1)
        }
    }
    func start(_ language: String) {
        app.terminate()
        app.launchArguments = ["-AppleLanguages", "(\(language))"]
        app.launch()
    }
    /// The first start on a cold simulated iPhone is slow, and a tap during the opening words only skips them.
    func ready() {
        _ = find("Write", 90); sleep(6)
        let words = app.webViews.staticTexts.matching(NSPredicate(format: "label ==[c] 'Dear Father' OR label ==[c] 'Cher Père' OR label ==[c] 'Papa Bondye'")).firstMatch
        for _ in 0..<30 where words.exists { sleep(1) }
        sleep(1)
    }

    func test1WriteAndRemind() {
        start("en")
        ready(); shot("1-home")
        app.webViews.links["Write"].firstMatch.tap()
        let box = app.webViews.textViews.firstMatch
        XCTAssert(box.waitForExistence(timeout: 10)); box.tap(); sleep(1)
        box.typeText("Lord, thank You for this day."); shot("2-writing")
        app.webViews.buttons["Save"].firstMatch.tap()
        _ = find("Remind me to pray"); sleep(1); shot("3-page")
        press("Remind me to pray"); press("Save the reminder"); allow()
        let line = find("Your phone will ring"); for _ in 0..<4 where !line.isHittable { app.swipeUp() }
        shot("4-reminder"); print("SEEN reminder is set")
        press("Share this page"); sleep(3); shot("5-share")
    }

    func test2PagesStay() {
        start("en")
        ready(); app.webViews.links["Journal"].firstMatch.tap()
        see("Lord, thank You"); shot("6-journal"); print("SEEN page kept after closing")
    }

    /// A reminder two minutes ahead really arrives on a locked phone.
    func test7Ring() {
        start("en")
        ready(); app.webViews.links["Journal"].firstMatch.tap()
        see("Lord, thank You"); app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", "Lord, thank You")).allElementsBoundByIndex.last!.tap(); sleep(1)
        let change = app.webViews.buttons["Change"].firstMatch
        if change.waitForExistence(timeout: 5) { press("Change") } else { press("Remind me to pray") }
        let save = find("Save the reminder"); for _ in 0..<4 where !save.isHittable { app.swipeUp() }
        sleep(1); shot("16-time")
        let typed = app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label == 'Time' OR value CONTAINS '7:00'")).allElementsBoundByIndex
        for e in typed { print("SEEN time box \(e.elementType.rawValue) \(e.label) \(e.value ?? "")") }
        typed.last!.tap(); sleep(2); shot("16-wheel")
        let when = Date().addingTimeInterval(150), f = DateFormatter(); f.locale = Locale(identifier: "en_US_POSIX")
        let wheels = app.pickerWheels; print("SEEN wheels \(wheels.count)")
        for (i, part) in ["h", "mm", "a"].enumerated() where i < wheels.count { f.dateFormat = part; wheels.element(boundBy: i).adjust(toPickerWheelValue: f.string(from: when)) }
        f.dateFormat = "h:mm a"; print("SEEN asked for \(f.string(from: when))"); shot("16-set")
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.12)).tap(); sleep(1)
        press("Save the reminder"); allow(); _ = find("Your phone will ring"); sleep(2); shot("17-saved")
        XCUIDevice.shared.perform(NSSelectorFromString("pressLockButton")); sleep(2)
        let bell = phone.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS[c] 'Time to pray'")).firstMatch
        let came = bell.waitForExistence(timeout: 200); shot("17-ring")
        XCTAssert(came, "the reminder never arrived"); print("SEEN the reminder arrived")
        XCUIDevice.shared.press(.home); sleep(1); app.activate()
    }

    /// The prayer at the top of Home changes, and the old one is found in the Journal.
    func test6Heart() {
        start("en")
        ready()
        for (i, words) in ["Hold my family close tonight.", "Thank You for peace at home."].enumerated() {
            press(i == 0 ? "Add a prayer from my heart" : "Edit: Prayer of my heart")
            let box = app.webViews.textViews.firstMatch
            XCTAssert(box.waitForExistence(timeout: 10)); sleep(2) // the app opens the keyboard itself, with the cursor after the last word
            if i == 1 { box.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: 40)) }
            box.typeText(words); shot("13-heart-\(i)")
            press("Save"); see(words); sleep(1)
        }
        app.swipeUp(); sleep(1); shot("14-heart-moved")
        app.webViews.links["Journal"].firstMatch.tap()
        see("Hold my family"); shot("15-heart-journal"); print("SEEN old prayer of the heart in the Journal")
    }

    /// Runs last, because the lock stays on for whatever comes after it.
    func test9Lock() {
        start("en"); ready(); press("Settings"); sleep(1); shot("7-settings")
        press("Choose a code"); sleep(1)
        let codes = app.webViews.secureTextFields
        codes.element(boundBy: 0).tap(); codes.element(boundBy: 0).typeText("2468")
        codes.element(boundBy: 1).tap(); codes.element(boundBy: 1).typeText("2468")
        press("Turn on the lock"); see("The lock is on"); print("SEEN lock is on")
        press("Use Face ID"); face(); see("Stop using Face ID", 20); shot("8-lock"); print("SEEN Face ID is on")
        XCUIDevice.shared.press(.home); sleep(2); app.terminate(); app.launch(); sleep(1); shot("9-locked")
        _ = find("Write", 40); print("SEEN Face ID opened the app"); shot("10-open")
    }

    func test3Kreyol() { start("ht"); sleep(15); shot("11-kreyol") }
    func test4French() { start("fr"); sleep(12); shot("12-french") }
    func test5Voice() {
        start("en"); ready(); app.webViews.links["Write"].firstMatch.tap()
        press("Voice"); sleep(1); shot("13-voice")
        press("Start recording"); allow(); sleep(4); shot("14-recording")
        press("Stop"); _ = find("Play"); shot("15-recorded"); print("SEEN voice is recorded")
    }
}
