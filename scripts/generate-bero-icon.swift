import AppKit

let outputPath = "/Users/jo/Documents/New project/build/bero-icon-1024.png"
let size = CGSize(width: 1024, height: 1024)

let image = NSImage(size: size)
image.lockFocus()

let rect = NSRect(origin: .zero, size: size)

let background = NSColor(calibratedRed: 0.95, green: 0.93, blue: 0.89, alpha: 1.0)
background.setFill()
NSBezierPath(roundedRect: rect, xRadius: 220, yRadius: 220).fill()

let accentRect = NSRect(x: 70, y: 70, width: 884, height: 884)
let gradient = NSGradient(colors: [
  NSColor(calibratedRed: 0.70, green: 0.48, blue: 0.25, alpha: 0.24),
  NSColor(calibratedRed: 0.05, green: 0.36, blue: 0.29, alpha: 0.18),
])!
gradient.draw(in: NSBezierPath(roundedRect: accentRect, xRadius: 190, yRadius: 190), angle: 35)

let circleRect = NSRect(x: 118, y: 118, width: 788, height: 788)
let circleColor = NSColor(calibratedRed: 0.05, green: 0.36, blue: 0.29, alpha: 1.0)
circleColor.setFill()
NSBezierPath(ovalIn: circleRect).fill()

let ringRect = NSRect(x: 175, y: 175, width: 674, height: 674)
NSColor(calibratedRed: 0.90, green: 0.75, blue: 0.54, alpha: 1.0).setStroke()
let ring = NSBezierPath(ovalIn: ringRect)
ring.lineWidth = 16
ring.stroke()

let paragraph = NSMutableParagraphStyle()
paragraph.alignment = .center

let titleAttrs: [NSAttributedString.Key: Any] = [
  .font: NSFont.systemFont(ofSize: 340, weight: .bold),
  .foregroundColor: NSColor.white,
  .paragraphStyle: paragraph,
]

let subtitleAttrs: [NSAttributedString.Key: Any] = [
  .font: NSFont.systemFont(ofSize: 66, weight: .semibold),
  .foregroundColor: NSColor(calibratedRed: 0.90, green: 0.75, blue: 0.54, alpha: 1.0),
  .paragraphStyle: paragraph,
  .kern: 10.0,
]

let title = NSAttributedString(string: "B", attributes: titleAttrs)
title.draw(in: NSRect(x: 0, y: 375, width: 1024, height: 330))

let subtitle = NSAttributedString(string: "BERO", attributes: subtitleAttrs)
subtitle.draw(in: NSRect(x: 0, y: 210, width: 1024, height: 100))

image.unlockFocus()

guard let tiffData = image.tiffRepresentation,
      let bitmap = NSBitmapImageRep(data: tiffData),
      let pngData = bitmap.representation(using: .png, properties: [:]) else {
  fatalError("Impossible de generer l'icone")
}

try pngData.write(to: URL(fileURLWithPath: outputPath))
