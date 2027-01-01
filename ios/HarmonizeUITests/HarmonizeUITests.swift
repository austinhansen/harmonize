import XCTest

/// Drives the app as a player would. Debug builds start from the saved game in `HARMONIZE_DEMO`.
final class HarmonizeUITests: XCTestCase {
    private static func game(view: String, count: Int, players: [String]) -> String {
        """
        {"view":"\(view)","count":\(count),"active":0,"side":"A","spirits":true,"players":[\(players.joined(separator: ","))]}
        """
    }

    private static func player(_ name: String, _ scores: String = "") -> String {
        """
        {"name":"\(name)","trees":[0,0,0],"mountains":[0,0,0],"fields":0,"buildings":0,"river":0,"islands":1,"animals":[],"spirit":0,"cubes":null\(scores.isEmpty ? "" : ",")\(scores)}
        """
    }

    private static let blank = Array(repeating: player(""), count: 4)

    override func setUp() {
        continueAfterFailure = false
    }

    /// Totals are worked out on the device: there's no server to ask.
    func testScoresWithoutAServer() {
        let app = XCUIApplication()
        let brooke = Self.player("Brooke", #""trees":[1,2,2],"mountains":[1,1,2],"fields":2,"buildings":2,"river":6,"animals":[5,11,16,9],"spirit":14"#)
        app.launchEnvironment["HARMONIZE_DEMO"] = Self.game(view: "entry", count: 2, players: [brooke] + Self.blank.dropFirst())
        app.launch()
        XCTAssertTrue(app.staticTexts["129"].waitForExistence(timeout: 15), "Brooke's total isn't shown")
    }

    /// Choices are saved on the device and still there after the app is closed.
    func testKeepsTheGameWhenReopened() {
        let app = XCUIApplication()
        app.launchEnvironment["HARMONIZE_DEMO"] = Self.game(view: "setup", count: 2, players: Self.blank)
        app.launch()
        // WebKit reports the page's radio buttons to UI tests as plain elements.
        let three = app.otherElements["3"]
        XCTAssertTrue(three.waitForExistence(timeout: 15))
        XCTAssertFalse(app.textFields["Name of player 3"].exists)
        three.tap()
        XCTAssertTrue(app.textFields["Name of player 3"].waitForExistence(timeout: 5))

        app.terminate()
        let again = XCUIApplication()
        again.launch()
        XCTAssertTrue(again.textFields["Name of player 3"].waitForExistence(timeout: 15), "the game wasn't kept")
    }

    /// A game that reached the results is over: the next launch starts a new one.
    func testStartsFreshAfterAFinishedGame() {
        let app = XCUIApplication()
        let brooke = Self.player("Brooke", #""trees":[1,2,2],"fields":2"#)
        app.launchEnvironment["HARMONIZE_DEMO"] = Self.game(view: "results", count: 3, players: [brooke] + Self.blank.dropFirst())
        app.launch()
        XCTAssertTrue(app.staticTexts["Brooke wins"].waitForExistence(timeout: 15), "the finished game isn't shown")

        app.terminate()
        let again = XCUIApplication()
        again.launch()
        let name = again.textFields["Name of player 1"]
        XCTAssertTrue(name.waitForExistence(timeout: 15), "didn't open on the setup screen")
        XCTAssertNotEqual(name.value as? String, "Brooke", "the last game's players are still there")
        XCTAssertTrue(again.textFields["Name of player 3"].exists, "the player count wasn't kept")
    }
}
