// Afterhours fallback when ImageMagick isn't installed. Decode locally with AppKit.
import AppKit
let args = CommandLine.arguments
guard let image = NSImage(contentsOfFile: args[2]) else { exit(1) }
let color = args[1] == "--color"
let size = color ? 64 : 128
guard let bitmap = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: size, pixelsHigh: size,
    bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
    colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0),
    let context = NSGraphicsContext(bitmapImageRep: bitmap) else { exit(1) }
NSGraphicsContext.current = context
image.draw(in: NSRect(x: 0, y: 0, width: size, height: size))
NSGraphicsContext.current = nil
if color {
    // Count similar colors together, ignoring transparent pixels.
    var bins = [Int: (count: Int, rgb: Int)]()
    for y in 0..<size {
        for x in 0..<size {
            guard let c = bitmap.colorAt(x: x, y: y)?.usingColorSpace(.sRGB), c.alphaComponent >= 0.5 else { continue }
            let rgb = [c.redComponent, c.greenComponent, c.blueComponent].reduce(0) { ($0 << 8) | Int(($1 * 255).rounded()) }
            let key = rgb & 0xf0f0f0
            bins[key, default: (0, rgb)].count += 1
        }
    }
    guard let best = bins.values.max(by: { $0.count < $1.count }) else { exit(1) }
    print(String(format: "#%06x", best.rgb))
} else {
    guard let png = bitmap.representation(using: .png, properties: [:]) else { exit(1) }
    try png.write(to: URL(fileURLWithPath: args[1]), options: .atomic)
}
