import Foundation
import simd

struct Place: Decodable {
    let name, anchor: String
    let x, y, z, heading, pitch: Float
    let flying: Bool
    let focus: Float?
}

typealias StreetPoint = SIMD2<Double>

// Keep the survey in its original address space for Metal and CPU probes.
// Unlink the sparse backing file immediately. The kernel can reclaim old
// pages without invalidating a draw in flight or a contact across a seam.
final class TerrainSurvey {
    private let archive: NSData
    private let offsets: [Int]
    private let side, width, height, across, down: Int
    let base: UnsafeMutableRawPointer
    let mappedLength: Int
    var samples: UnsafeMutablePointer<UInt16> { base.assumingMemoryBound(to: UInt16.self) }
    private let workers = OperationQueue()
    private var pending = [Int: BlockOperation]()
    private var ready: [Bool]
    private var window: SIMD4<Int>?

    init(_ directory: URL, grids: [[Int]], tileSize: Int) throws {
        let file = try NSData(contentsOf: directory.appendingPathComponent("terrain.bin"), options: .alwaysMapped)
        archive = file
        side = tileSize
        width = grids[0][3]
        height = grids[0][4]
        across = (width + side - 1) / side
        down = (height + side - 1) / side
        let count = across * down
        let tableSize = 4 * (count + 3)
        guard file.length >= tableSize else { throw CocoaError(.fileReadCorruptFile) }
        offsets = (0..<(count+3)).map { Int(file.bytes.load(fromByteOffset: $0*4, as: UInt32.self)) }
        guard offsets.first == tableSize, offsets.last == file.length,
              zip(offsets,offsets.dropFirst()).allSatisfy({ $0 < $1 })
        else { throw CocoaError(.fileReadCorruptFile) }

        let size = grids.reduce(0) { $0 + 2*$1[3]*$1[4] }, page = Int(getpagesize())
        mappedLength = (size + page - 1) / page * page
        var path = Array(FileManager.default.temporaryDirectory.appendingPathComponent("oxford-survey.XXXXXX").path.utf8CString)
        let fd = mkstemp(&path)
        guard fd >= 0 else { throw CocoaError(.fileWriteUnknown) }
        defer { close(fd) }
        unlink(path)
        guard ftruncate(fd,off_t(mappedLength)) == 0,
              let memory = mmap(nil,mappedLength,PROT_READ|PROT_WRITE,MAP_SHARED,fd,0), memory != MAP_FAILED
        else { throw CocoaError(.fileWriteOutOfSpace) }
        base = memory
        ready = [Bool](repeating:false,count:count)
        workers.maxConcurrentOperationCount = 4
        workers.qualityOfService = .userInitiated
        // The small town and the distant skyline remain resident at every scale.
        let town = grids[1][3]*grids[1][4], horizon = grids[2][3]*grids[2][4]
        let start = samples + width*height
        decode(count,grids[1][3],town,start)
        decode(count+1,grids[2][3],horizon,start+town,roughness:true)
    }

    deinit { munmap(base,mappedLength) }

    // Mirror the compiler's survey and horizon predictors. Differences
    // wrap at 16 bits, including the join from the end of one row to the next.
    private func decode(_ id: Int, _ columns: Int, _ count: Int,
                        _ out: UnsafeMutablePointer<UInt16>, roughness: Bool = false) {
        let header = roughness ? 76 : 4, size = header + count*2
        let data = UnsafeMutablePointer<UInt8>.allocate(capacity:size)
        defer { data.deallocate() }
        guard inflate(archive,offsets[id],offsets[id+1]-offsets[id],data,size),
              UnsafeRawPointer(data).loadUnaligned(as: UInt32.self) == columns
        else { fatalError("Invalid terrain page") }
        if roughness {
            var cursor = (1...18).map { Int(UnsafeRawPointer(data).loadUnaligned(fromByteOffset:4*$0,as:UInt32.self)) }
            for i in 0..<count {
                var bin = 0, prediction = 0
                if i >= columns*2 {
                    let j = i-columns
                    let a = Int(Int16(bitPattern:out[j-1])), b = Int(Int16(bitPattern:out[j]))
                    let c = Int(Int16(bitPattern:out[j+1]))
                    bin = Int.bitWidth - (abs(a)+abs(b)+abs(c)).leadingZeroBitCount
                    prediction = (a+b+c-Int(Int16(bitPattern:out[j-columns]))+2) >> 2
                }
                let k = cursor[bin]
                precondition(k >= header && k < header+count)
                cursor[bin] += 1
                let code = Int(data[k]) | Int(data[count+k]) << 8
                out[i] = UInt16(truncatingIfNeeded: ((code >> 1) ^ -(code & 1)) + prediction)
            }
        } else {
            for i in 0..<count {
                let code = UInt16(data[header+i]) | UInt16(data[header+count+i]) << 8
                out[i] = (code >> 1) ^ (0 &- (code & 1))
            }
        }
        for i in columns..<count { out[i] &+= out[i-columns] }
        for i in 1..<count { out[i] &+= out[i-1] }
    }

    private func expand(_ id: Int) {
        let tile = UnsafeMutablePointer<UInt16>.allocate(capacity:side*side)
        defer { tile.deallocate() }
        decode(id,side,side*side,tile)
        let x = id % across * side, y = id / across * side
        let columns = min(side,width-x)
        for row in 0..<min(side,height-y) {
            (samples + (y+row)*width + x).update(from:tile + row*side,count:columns)
        }
    }

    // Only the display thread owns the directory. Workers write disjoint
    // rectangles once, with publication before the first read on either side.
    private func require(_ id: Int) {
        if ready[id] { return }
        if let task = pending.removeValue(forKey:id) { task.waitUntilFinished() }
        else { expand(id) }
        ready[id] = true
    }

    func reserve(_ a: Int, _ b: Int, _ c: Int, _ d: Int) {
        for y in (b/side)...(d/side) {
            for x in (a/side)...(c/side) { require(y*across+x) }
        }
    }

    func prepare(eye: SIMD3<Float>, grid: SIMD4<Float>, radius: Float) {
        let span = 4*Float(side)
        let u = eye.x-grid.x, v = eye.z-grid.y
        let x0 = max(0,Int(floor((u-radius)/span))), y0 = max(0,Int(floor((v-radius)/span)))
        let x1 = min(across-1,Int(floor((u+radius)/span))), y1 = min(down-1,Int(floor((v+radius)/span)))
        let bounds = SIMD4(x0,y0,x1,y1)
        guard x0 <= x1, y0 <= y1, window != bounds else { return }
        window = bounds
        func request(_ margin: Int) {
            for y in max(0,y0-margin)...min(down-1,y1+margin) {
                for x in max(0,x0-margin)...min(across-1,x1+margin) {
                    let id = y*across+x
                    if ready[id] || pending[id] != nil { continue }
                    let task = BlockOperation { [weak self] in self?.expand(id) }
                    pending[id] = task
                    workers.addOperation(task)
                }
            }
        }
        request(0)
        for y in y0...y1 { for x in x0...x1 { require(y*across+x) } }
        request(1)
    }
}

enum Navigation {
    static func ground(_ survey: TerrainSurvey, _ grids: [SIMD4<Float>], _ x: Double, _ z: Double) -> Double {
        var index = 0
        for (i, grid) in grids.enumerated() {
            let step = i == 2 ? 20.0 : 4.0
            let u = (x - Double(grid.x)) / step, v = (z - Double(grid.y)) / step
            let width = Int(grid.z), rows = Int(grid.w)
            if i != 2 && (u < 0 || v < 0 || u > Double(width - 1) || v > Double(rows - 1)) {
                index += width * rows
                continue
            }
            let a = max(0, min(width - 2, Int(u))), b = max(0, min(rows - 2, Int(v)))
            let s = max(0, min(1, u - Double(a))), t = max(0, min(1, v - Double(b)))
            let k = index + b * width + a
            if i == 0 { survey.reserve(a,b,a+1,b+1) }
            let samples = survey.samples
            let nw = Double(samples[k]), ne = Double(samples[k + 1])
            let sw = Double(samples[k + width]), se = Double(samples[k + width + 1])
            if i == 2 {
                let n = nw * (1 - s) + ne * s, m = sw * (1 - s) + se * s
                return (n * (1 - t) + m * t) / 100 - 24
            }
            let h = s + t <= 1 ? nw * (1 - s - t) + ne * s + sw * t
                               : se * (s + t - 1) + ne * (1 - t) + sw * (1 - s)
            return h / 256 - 32
        }
        preconditionFailure("Missing horizon")
    }
}

enum StreetGround {
    private static let angle = atan2(0.235,0.972)
    private static let c = cos(angle), s = sin(angle)
    static func grid(_ x: Double, _ z: Double) -> SIMD2<Double> {
        SIMD2(336+c*(x+83)+s*(z-58),326-s*(x+83)+c*(z-58))
    }
    static func world(_ a: Double, _ b: Double) -> SIMD2<Double> {
        SIMD2(-83+c*(a-336)-s*(b-326),58+s*(a-336)+c*(b-326))
    }
}
