import AppKit
import PDFKit
let doc = PDFDocument(url: URL(fileURLWithPath: CommandLine.arguments[1]))!
let cols = 4, tw: CGFloat = 480, th: CGFloat = 270, gap: CGFloat = 8
let rows = (doc.pageCount + cols - 1) / cols
let sheet = NSImage(size: NSSize(width: CGFloat(cols) * (tw + gap), height: CGFloat(rows) * (th + gap)))
sheet.lockFocus()
NSColor.gray.setFill(); NSRect(origin: .zero, size: sheet.size).fill()
for i in 0..<doc.pageCount {
  let t = doc.page(at: i)!.thumbnail(of: NSSize(width: tw, height: th), for: .mediaBox)
  let c = i % cols, r = i / cols
  t.draw(in: NSRect(x: CGFloat(c) * (tw + gap), y: sheet.size.height - CGFloat(r + 1) * (th + gap), width: tw, height: th))
}
sheet.unlockFocus()
let rep = NSBitmapImageRep(data: sheet.tiffRepresentation!)!
try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: CommandLine.arguments[2]))
