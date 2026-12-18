import Capacitor
import UIKit
import WebKit

/// 앱 시작 때 상품 읽기 기능을 등록하는 화면.
class AppViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(ProductReaderPlugin())
    }
}

/// 보이지 않는 인터넷 창으로 상품 페이지를 열어 상품명·가격·사진 주소를 읽는다.
@objc(ProductReaderPlugin)
public class ProductReaderPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ProductReaderPlugin"
    public let jsName = "ProductReader"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "read", returnType: CAPPluginReturnPromise)
    ]
    private var jobs: [PageJob] = []

    @objc func read(_ call: CAPPluginCall) {
        guard let text = call.getString("url"), let url = URL(string: text),
              ["http", "https"].contains(url.scheme?.lowercased() ?? ""),
              let script = call.getString("script") else {
            call.reject("bad request")
            return
        }
        let timeout = Double(call.getInt("timeout") ?? 20000) / 1000
        DispatchQueue.main.async {
            let job = PageJob(script: script, timeout: timeout, host: self.bridge?.viewController?.view)
            self.jobs.append(job)
            job.run(url) { result in
                self.jobs.removeAll { $0 === job }
                if let result = result { call.resolve(result) } else { call.reject("not found") }
            }
        }
    }
}

final class PageJob: NSObject, WKNavigationDelegate {
    private let script: String
    private let timeout: TimeInterval
    private let web: WKWebView
    private var best: [String: Any]?
    private var finished = false
    private var completion: (([String: Any]?) -> Void)?
    private var deadline = Date()

    init(script: String, timeout: TimeInterval, host: UIView?) {
        self.script = script
        self.timeout = timeout
        web = WKWebView(frame: CGRect(x: -5000, y: 0, width: 390, height: 844), configuration: WKWebViewConfiguration())
        web.customUserAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
        super.init()
        web.navigationDelegate = self
        host?.addSubview(web) // 화면 밖에 붙여 두어야 페이지가 제대로 계산된다.
    }

    func run(_ url: URL, _ done: @escaping ([String: Any]?) -> Void) {
        completion = done
        deadline = Date().addingTimeInterval(timeout)
        web.load(URLRequest(url: url))
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { self.tick() }
    }

    private func tick() {
        if finished { return }
        web.evaluateJavaScript(script) { result, _ in
            if self.finished { return }
            if let found = result as? [String: Any] {
                let name = (found["name"] as? String) ?? ""
                let page = (found["url"] as? String) ?? ""
                if !name.isEmpty && !page.hasPrefix("about:") {
                    self.best = found
                    if !((found["price"] as? String) ?? "").isEmpty && !((found["image"] as? String) ?? "").isEmpty {
                        return self.finish()
                    }
                }
            }
            if Date() >= self.deadline { self.finish() }
            else { DispatchQueue.main.asyncAfter(deadline: .now() + 0.7) { self.tick() } }
        }
    }

    private func finish() {
        if finished { return }
        finished = true
        web.stopLoading()
        web.removeFromSuperview()
        let done = completion
        completion = nil
        done?(best)
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let scheme = navigationAction.request.url?.scheme?.lowercased() ?? ""
        decisionHandler(["http", "https", "about"].contains(scheme) ? .allow : .cancel)
    }
}
