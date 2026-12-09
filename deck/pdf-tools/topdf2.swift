import AppKit
import WebKit
import PDFKit

let args = CommandLine.arguments
let output = URL(fileURLWithPath: args[1])
let files = args.dropFirst(2).map { URL(fileURLWithPath: $0) }
let W: CGFloat = 960, H: CGFloat = 540
let out = PDFDocument()
var idx = 0

class D: NSObject, WKNavigationDelegate {
  var wv: WKWebView!
  func next() {
    if idx >= files.count { out.write(to: output); print("ok pages=\(out.pageCount)"); exit(0) }
    wv = WKWebView(frame: CGRect(x: 0, y: 0, width: W, height: H))
    wv.navigationDelegate = self
    wv.loadFileURL(files[idx], allowingReadAccessTo: files[idx].deletingLastPathComponent())
  }
  func webView(_ w: WKWebView, didFinish nav: WKNavigation!) {
    DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
      let cfg = WKPDFConfiguration()
      cfg.rect = CGRect(x: 0, y: 0, width: W, height: H)
      w.createPDF(configuration: cfg) { r in
        if case .success(let data) = r, let p = PDFDocument(data: data)?.page(at: 0) {
          out.insert(p, at: out.pageCount)
        } else { print("fail \(idx)") }
        idx += 1
        self.next()
      }
    }
  }
}
let app = NSApplication.shared
let d = D()
d.next()
app.run()
