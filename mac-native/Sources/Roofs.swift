import Foundation

// The viewer's skyline() works in 12 m cells, expanding every oriented
// instance bound by 3 m when indexing it to include the full rotor sweep.
// The signed keys and sorted offset table can be searched in the mapping.
final class Roofs {
    private let data: Data
    private let cells, entries, shapes: Int

    init(directory: URL) throws {
        let bytes = try Data(contentsOf: directory.appendingPathComponent("roofs.bin"), options: .alwaysMapped)
        guard bytes.count >= 16 else { throw CocoaError(.fileReadCorruptFile) }
        let header = bytes.withUnsafeBytes { $0.loadUnaligned(as: SIMD4<UInt32>.self) }
        cells = Int(header.x)
        entries = Int(header.y)
        shapes = Int(header.z)
        guard cells > 0, bytes.count == 16 + cells*8 + entries*4 + shapes*32 else {
            throw CocoaError(.fileReadCorruptFile)
        }
        data = bytes
    }

    func roof(_ x: Float, _ z: Float, _ radius: Float = 2.85) -> Float {
        let key = Int(floor(z/12)) * 65536 + Int(floor(x/12))
        return data.withUnsafeBytes { bytes -> Float in
            let start = 4 + cells*2, split = (start+entries)*4
            let index = UnsafeRawBufferPointer(rebasing: bytes[..<split]).bindMemory(to: Int32.self)
            var low = 0, high = cells
            while low < high {
                let mid = (low+high)/2
                if index[4+mid*2] < key { low = mid+1 } else { high = mid }
            }
            let row = 4 + low*2
            guard low < cells, index[row] == key else { return -.infinity }
            let first = Int(index[row+1]), end = low+1 == cells ? entries : Int(index[row+3])
            guard first >= 0, first <= end, end <= entries else { return -.infinity }
            let boxes = UnsafeRawBufferPointer(rebasing: bytes[split...]).bindMemory(to: Float.self)
            var height = -Float.infinity
            for i in first..<end {
                let id = Int(index[start+i])
                guard id >= 0, id < shapes else { continue }
                let k = id*8, top = boxes[k]
                if top <= height || (radius == 0 && boxes[k+7] == 0) { continue }
                let dx = x-boxes[k+1], dz = z-boxes[k+2], c = boxes[k+3], s = boxes[k+4]
                if abs(c*dx+s*dz) < boxes[k+5]+radius && abs(c*dz-s*dx) < boxes[k+6]+radius {
                    height = top
                }
            }
            return height
        }
    }
}
