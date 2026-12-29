import UIKit
import WebKit

/// The whole app: Harmonize's screens, from the bundle, filling the window.
final class WebViewController: UIViewController, WKNavigationDelegate {
    private var webView: WKWebView!
    private var themeObservation: NSKeyValueObservation?
    private var statusBarStyle: UIStatusBarStyle = .darkContent

    override var preferredStatusBarStyle: UIStatusBarStyle { statusBarStyle }

    override func loadView() {
        let configuration = WKWebViewConfiguration()
        let content = Bundle.main.url(forResource: "Web", withExtension: nil)!
        configuration.setURLSchemeHandler(BundleSchemeHandler(root: content), forURLScheme: BundleSchemeHandler.scheme)
        configuration.websiteDataStore = .default()
        #if DEBUG
            Self.addDemoGame(to: configuration.userContentController)
            Self.forwardPageErrors(from: configuration.userContentController)
        #endif

        webView = WKWebView(frame: .zero, configuration: configuration)
        webView.navigationDelegate = self
        webView.allowsLinkPreview = false
        webView.allowsBackForwardNavigationGestures = false
        // The page handles the notch and home indicator itself (viewport-fit=cover).
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        // The paper colour, so nothing flashes white before the page draws.
        let paper = UIColor(named: "LaunchBackground")
        webView.isOpaque = false
        webView.backgroundColor = paper
        webView.scrollView.backgroundColor = paper
        #if DEBUG
            webView.isInspectable = true
        #endif
        view = webView

        // The page sets its theme colour to the top of whatever is on screen; keep the status
        // bar readable against it.
        themeObservation = webView.observe(\.themeColor, options: [.initial, .new]) { [weak self] webView, _ in
            MainActor.assumeIsolated { self?.themeChanged(webView.themeColor) }
        }
        webView.load(URLRequest(url: BundleSchemeHandler.home))
    }

    private func themeChanged(_ color: UIColor?) {
        var (r, g, b): (CGFloat, CGFloat, CGFloat) = (1, 1, 1)
        color?.getRed(&r, green: &g, blue: &b, alpha: nil)
        let light = 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5
        statusBarStyle = light ? .darkContent : .lightContent
        setNeedsStatusBarAppearanceUpdate()
    }

    // Links anywhere else open in Safari.
    func webView(
        _ webView: WKWebView,
        decidePolicyFor action: WKNavigationAction,
        decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void
    ) {
        guard let url = action.request.url, url.scheme != BundleSchemeHandler.scheme else {
            decisionHandler(.allow)
            return
        }
        decisionHandler(.cancel)
        UIApplication.shared.open(url)
    }

    // If iOS stops the page to free memory, start it again; the game is saved.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.load(URLRequest(url: BundleSchemeHandler.home))
    }

    #if DEBUG
        /// For screenshots and UI tests: `HARMONIZE_DEMO` holds a saved game (the page's
        /// localStorage JSON) to start from.
        private static func addDemoGame(to controller: WKUserContentController) {
            guard let game = ProcessInfo.processInfo.environment["HARMONIZE_DEMO"],
                let quoted = try? String(data: JSONEncoder().encode(game), encoding: .utf8)
            else { return }
            let script = "if (!sessionStorage.demo) { localStorage.setItem('harmonize', \(quoted)); sessionStorage.demo = 1; }"
            controller.addUserScript(WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }

        /// Copies the page's errors to the app's log, where Xcode shows them.
        private static func forwardPageErrors(from controller: WKUserContentController) {
            let script = """
                const report = (m) => webkit.messageHandlers.log.postMessage(String(m));
                addEventListener('error', (e) => report(`${e.message} at ${e.filename}:${e.lineno}`));
                addEventListener('unhandledrejection', (e) => report(e.reason?.stack ?? e.reason));
                const error = console.error;
                console.error = (...a) => { report(a.map((x) => x?.stack ?? x).join(' ')); error(...a); };
                """
            controller.addUserScript(WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
            controller.add(PageLog(), name: "log")
        }
    #endif
}

#if DEBUG
    private final class PageLog: NSObject, WKScriptMessageHandler {
        func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
            NSLog("Harmonize page: %@", String(describing: message.body))
        }
    }
#endif
