// macOS Vision helper for scan.py.
//   ocr text [--positions] <image>...     recognised lines, a form feed between images
//   ocr crop <image> <top%> <bottom%> <out.png>
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers
import Vision

func fail(_ message: String) -> Never {
    FileHandle.standardError.write((message + "\n").data(using: .utf8)!)
    exit(1)
}

// Applies the EXIF rotation of phone photos.
func load(_ path: String) -> CGImage {
    let options = [
        kCGImageSourceCreateThumbnailFromImageAlways: true,
        kCGImageSourceCreateThumbnailWithTransform: true,
        kCGImageSourceThumbnailMaxPixelSize: 4000,
    ] as CFDictionary
    guard let source = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil),
          let image = CGImageSourceCreateThumbnailAtIndex(source, 0, options)
    else { fail("cannot read image: \(path)") }
    return image
}

func recognise(_ path: String, positions: Bool) -> String {
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = true
    request.recognitionLanguages = ["vi-VT", "en-US"]
    do { try VNImageRequestHandler(cgImage: load(path)).perform([request]) } catch { fail("\(path): \(error)") }
    return (request.results ?? []).compactMap { line in
        guard let text = line.topCandidates(1).first?.string else { return nil }
        return positions ? "[\(Int((1 - line.boundingBox.maxY) * 100))%] \(text)" : text
    }.joined(separator: "\n")
}

func crop(_ path: String, top: Double, bottom: Double, to out: String) {
    let image = load(path)
    let height = Double(image.height)
    let area = CGRect(x: 0, y: height * top / 100, width: Double(image.width), height: height * (bottom - top) / 100)
    guard let part = image.cropping(to: area),
          let file = CGImageDestinationCreateWithURL(
              URL(fileURLWithPath: out) as CFURL, UTType.png.identifier as CFString, 1, nil)
    else { fail("cannot crop \(path)") }
    CGImageDestinationAddImage(file, part, nil)
    if !CGImageDestinationFinalize(file) { fail("cannot write \(out)") }
}

let args = Array(CommandLine.arguments.dropFirst())
switch args.first {
case "text":
    let positions = args.contains("--positions")
    let images = args.dropFirst().filter { $0 != "--positions" }
    print(images.map { recognise($0, positions: positions) }.joined(separator: "\u{0C}"))
case "crop" where args.count == 5:
    guard let top = Double(args[2]), let bottom = Double(args[3]) else { fail("top and bottom must be numbers") }
    crop(args[1], top: top, bottom: bottom, to: args[4])
default:
    fail("usage: ocr text [--positions] <image>... | ocr crop <image> <top%> <bottom%> <out.png>")
}
