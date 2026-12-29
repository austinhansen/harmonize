import UniformTypeIdentifiers
import WebKit

/// Serves the app's web content (the `Web` folder in the app bundle) at `harmonize://app/`.
/// A real origin, rather than `file://`, is what lets the page load its modules, fetch its
/// pictures and scoring rules, and keep its saved game.
final class BundleSchemeHandler: NSObject, WKURLSchemeHandler {
    static let scheme = "harmonize"
    static let home = URL(string: "\(scheme)://app/")!

    private let root: URL

    init(root: URL) {
        self.root = root.standardizedFileURL
    }

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return }
        let path = url.path.isEmpty || url.path == "/" ? "index.html" : String(url.path.dropFirst())
        let file = root.appendingPathComponent(path).standardizedFileURL

        // Only files inside the Web folder.
        guard file.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf: file) else {
            task.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: nil)!)
            task.didFinish()
            return
        }
        let type = UTType(filenameExtension: file.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        let headers = [
            "Content-Type": file.pathExtension == "wasm" ? "application/wasm" : type,
            "Content-Length": String(data.count),
            "Cache-Control": "no-cache",
        ]
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers)!)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}
