import Compression
import Foundation
import Metal
import simd

// The viewer's survey grid is rotated relative to the Metal camera. Keep
// each painted page in a stable slot of a square window while travelling.
final class Cover {
    private static let span = 9
    private let archive: Data
    private let fields: MTLBuffer
    private let tiles: MTLTexture
    private let overview: MTLBuffer
    private let survey: SIMD4<Float>
    private var centre: SIMD2<Int>?
    private var slots = [Int](repeating: -1, count: span * span)

    init(directory: URL, device: MTLDevice) throws {
        archive = try Data(contentsOf: directory.appendingPathComponent("cover.bin"), options: .alwaysMapped)
        // The distant atlas is already in GPU order. Keep it file-backed
        // alongside the survey, without faulting in the whole valley or
        // copying all 247 bands at launch. The last mapped page is padded.
        func mapped(_ file: String) throws -> (MTLBuffer,Int) {
            let bytes = try NSData(contentsOf:directory.appendingPathComponent(file),options:.alwaysMapped)
            let mask = Int(getpagesize())-1
            guard let buffer = device.makeBuffer(bytesNoCopy:UnsafeMutableRawPointer(mutating:bytes.bytes),
                length:(bytes.length+mask) & ~mask,options:.storageModeShared,
                deallocator:{ [bytes] _,_ in withExtendedLifetime(bytes) {} })
            else { throw CocoaError(.fileReadTooLarge) }
            return (buffer,bytes.length)
        }
        let (map,length) = try mapped("fields.bin")
        guard length > 64, archive.count >= 20 else { throw CocoaError(.fileReadCorruptFile) }
        survey = map.contents().load(as:SIMD4<Float>.self)
        let words = map.contents().load(fromByteOffset:56,as:UInt32.self)
        guard 64+Int(words)*4 == length else { throw CocoaError(.fileReadCorruptFile) }
        fields = map
        let (columns, rows, side) = archive.withUnsafeBytes { raw in
            let header = raw.bindMemory(to: UInt32.self)
            return (Int(header[0]), Int(header[1]), Int(header[4]))
        }
        guard 20 + columns*rows*8 <= archive.count, side > 8 else { throw CocoaError(.fileReadCorruptFile) }
        let spec = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .rgba8Unorm, width: side, height: side, mipmapped: false)
        spec.textureType = .type2DArray
        spec.arrayLength = Self.span * Self.span
        spec.storageMode = .private
        spec.usage = .shaderRead
        guard let texture = device.makeTexture(descriptor: spec) else { throw CocoaError(.fileReadTooLarge) }
        tiles = texture

        let (distant,count) = try mapped("overview.bin")
        let table = columns * rows * 2, band = side * side * 16
        guard count > table, (count-table) % band == 0 else { throw CocoaError(.fileReadCorruptFile) }
        overview = distant
    }

    func update(eye: SIMD3<Float>, command: MTLCommandBuffer) {
        if eye.y > 640 { return }
        let a = survey.x + survey.z * eye.x + survey.w * eye.z
        let b = survey.y - survey.w * eye.x + survey.z * eye.z
        let cell = SIMD2(Int(floor(a / 128)), Int(floor(b / 128)))
        guard centre != cell else { return }
        let span = Self.span, radius = span / 2
        let width = tiles.width, size = width * width * 4
        archive.withUnsafeBytes { raw in
            let index = raw.bindMemory(to: UInt32.self)
            let cols = Int(index[0]), rows = Int(index[1]), x0 = Int(index[2]), y0 = Int(index[3])
            var changes: [(slot: Int, start: Int, length: Int)] = []
            for y in (cell.y - radius)...(cell.y + radius) {
                for x in (cell.x - radius)...(cell.x + radius) {
                    let slot = (x % span + span) % span + span * ((y % span + span) % span)
                    let u = x + x0, v = y + y0
                    var start = 0, length = 0
                    if u >= 0 && v >= 0 && u < cols && v < rows {
                        let i = 5 + 2 * (v * cols + u)
                        start = Int(index[i])
                        length = Int(index[i + 1])
                    }
                    if slots[slot] != start { changes.append((slot, start, length)) }
                }
            }
            if !changes.isEmpty {
                guard let stage = command.device.makeBuffer(length: size * changes.count, options: .storageModeShared),
                      let blit = command.makeBlitCommandEncoder() else { return }
                let base = raw.baseAddress!.assumingMemoryBound(to: UInt8.self)
                for (i, page) in changes.enumerated() {
                    let dest = stage.contents().advanced(by: i * size).assumingMemoryBound(to: UInt8.self)
                    if page.length > 0 && page.start + page.length <= raw.count {
                        let decoded = compression_decode_buffer(dest, size, base + page.start, page.length, nil, COMPRESSION_ZLIB)
                        assert(decoded == size)
                    }
                    // New Metal buffers are zeroed, including unpainted slots.
                    blit.copy(from: stage, sourceOffset: i * size, sourceBytesPerRow: width * 4,
                              sourceBytesPerImage: size, sourceSize: MTLSize(width: width, height: width, depth: 1),
                              to: tiles, destinationSlice: page.slot, destinationLevel: 0, destinationOrigin: MTLOrigin())
                    slots[page.slot] = page.start
                }
                blit.endEncoding()
            }
            centre = cell
        }
    }

    func bind(_ encoder: MTLRenderCommandEncoder) {
        encoder.setFragmentTexture(tiles, index: 6)
        encoder.setFragmentBuffer(fields, offset: 0, index: 6)
        encoder.setFragmentBuffer(overview, offset: 0, index: 9)
    }
}
