import Compression
import Metal
import simd

private struct Section: Decodable {
    let centre, half: SIMD3<Float>
    let start, count: Int
    let masked: Bool
}

private struct Clip: Decodable {
    let name: String
    let radius: Float
    let frames: [Int]
    let indices, length, glass, rail, colours: Int
    let panes: Int?
    let levels: [[Int]]
    let masked: Bool
    let sections: [[Section]]?
}

private struct Population: Decodable {
    let clips: [Clip]
    let blocks: [Packet]
    let fabrics, lamps: Int
}

private struct Packet: Decodable {
    let offset, length, size, stride: Int
    let anchor: Int?

    // Each column integrates independently. The optional key is already
    // in Metal order, so no intermediate frame or replay is required.
    func decode(_ archive: NSData, into buffer: UnsafeMutableRawPointer, relativeTo key: UnsafeMutableRawPointer?) {
        let lanes = UnsafeMutablePointer<UInt8>.allocate(capacity:size)
        defer { lanes.deallocate() }
        let source = archive.bytes.advanced(by:offset).assumingMemoryBound(to:UInt8.self)
        guard compression_decode_buffer(lanes,size,source,length,nil,COMPRESSION_ZLIB) == size
        else { fatalError("Corrupt actor block at \(offset)") }
        let bytes = buffer.assumingMemoryBound(to:UInt8.self)
        let base = key?.assumingMemoryBound(to:UInt8.self)
        var input = 0
        for lane in 0..<stride {
            var value: UInt8 = 0, i = lane
            while i < size {
                value &+= lanes[input]
                bytes[i] = value &+ (base?[i] ?? 0)
                input += 1
                i += stride
            }
        }
    }
}

// The render thread owns the directory. Workers only write unpublished
// blocks. Once bound, Metal retains each immutable buffer through the draw.
private final class Reels {
    private final class Block {
        let buffer: MTLBuffer
        var task: BlockOperation?
        var used = 0
        init(_ buffer: MTLBuffer) { self.buffer = buffer }
    }

    private let device: MTLDevice
    private let archive: NSData
    private let packets: [Packet]
    private let queue = OperationQueue()
    private var cache = [Int: Block]()
    private var frame = 0, bytes = 0
    private let limit = (ProcessInfo.processInfo.physicalMemory < 8_000_000_000 ? 96 : 192) * 1024 * 1024

    init(_ device: MTLDevice, _ archive: NSData, _ packets: [Packet]) throws {
        self.device = device
        self.archive = archive
        self.packets = packets
        for (id, packet) in packets.enumerated() {
            guard packet.offset >= 0, packet.length > 0, packet.offset <= archive.length-packet.length,
                  packet.size > 0, [4,8,12].contains(packet.stride), packet.size % packet.stride == 0
            else { throw CocoaError(.fileReadCorruptFile) }
            if let key = packet.anchor {
                guard key >= 0, key < id, packets[key].anchor == nil, packets[key].size == packet.size
                else { throw CocoaError(.fileReadCorruptFile) }
            }
        }
        queue.name = "Oxford actor decompression"
        queue.maxConcurrentOperationCount = min(4,max(2,ProcessInfo.processInfo.activeProcessorCount/3))
        queue.qualityOfService = .userInteractive
    }

    func beginFrame() {
        frame += 1
        if bytes > limit { trim(before:frame-1, to:limit*7/8) }
    }

    func trimMemory(background: Bool) {
        if background {
            queue.cancelAllOperations()
            cache.removeAll()
            bytes = 0
        } else {
            trim(before:frame, to:0)
        }
    }

    private func trim(before threshold: Int, to target: Int) {
        // Keep the working set even on a busy platform. Trim a little
        // beyond the target so a single new pose doesn't trigger a sort.
        let old = cache.filter { $0.value.used < threshold }.sorted { $0.value.used < $1.value.used }
        for (id, block) in old {
            cache[id] = nil
            bytes -= block.buffer.allocatedSize
            if bytes <= target { break }
        }
    }

    func request(_ id: Int, ahead: Bool = false) {
        if let block = cache[id] {
            if !ahead && block.used != frame {
                block.used = frame
                if let task = block.task, task.queuePriority == .low { task.queuePriority = .normal }
            }
            return
        }
        if ahead && bytes >= limit { return }
        let packet = packets[id]
        let key = packet.anchor.map { request($0); return cache[$0]! }
        guard let buffer = device.makeBuffer(length:packet.size,options:.storageModeShared)
        else { fatalError("Cannot allocate actor block") }
        let block = Block(buffer)
        let task = BlockOperation { [archive, base = key?.buffer] in
            packet.decode(archive,into:buffer.contents(),relativeTo:base?.contents())
        }
        if let dependency = key?.task, !dependency.isFinished { task.addDependency(dependency) }
        if ahead { task.queuePriority = .low }
        block.used = frame
        block.task = task
        cache[id] = block
        bytes += buffer.allocatedSize
        queue.addOperation(task)
    }

    subscript(_ id: Int) -> MTLBuffer {
        let block = cache[id]!
        if let task = block.task {
            if !task.isFinished { task.waitUntilFinished() }
            block.task = nil
        }
        return block.buffer
    }
}

private struct Placement {
    let position, rotation, phase, harness: SIMD4<Float>
}

private struct Actor {
    let clip: Clip
    let first, second, detail: Int
    let visible, casts: Bool
    var pose: Placement

    func level(_ shadows: Bool, _ flight: Bool) -> Int {
        #if os(tvOS)
        return flight ? 0 : min(clip.levels.count, shadows ? 2 : detail)
        #else
        return flight ? 0 : min(clip.levels.count, shadows ? max(1,detail) : detail)
        #endif
    }

    func indices(_ level: Int) -> Int {
        level == 0 ? clip.indices : clip.levels[level-1][0]
    }
}

// Only the local poses repeat. Every frame the street simulation supplies
// the bearing, position and gait phase of each visible traveller.
final class Activity {
    private let tables: MTLBuffer
    private let lamps: Int
    private let clips: [String: Clip]
    private let blocks: Reels
    private var selected: [Actor] = []
    private var panes: [Actor] = []
    private var aircraft: [Actor] = []

    init(directory: URL, device: MTLDevice) throws {
        let metadata = try Data(contentsOf: directory.appendingPathComponent("actors.json"))
        let population = try JSONDecoder().decode(Population.self, from: metadata)
        let archive = try NSData(contentsOf:directory.appendingPathComponent("actors.bin"),options:.alwaysMapped)
        guard population.fabrics >= 0, population.fabrics <= population.lamps, population.lamps < archive.length,
              let table = device.makeBuffer(bytes:archive.bytes.advanced(by:population.fabrics),
                                            length:archive.length-population.fabrics,options:.storageModeShared)
        else { throw CocoaError(.fileReadCorruptFile) }
        tables = table
        lamps = population.lamps-population.fabrics
        clips = Dictionary(uniqueKeysWithValues:population.clips.map { ($0.name,$0) })
        blocks = try Reels(device,archive,population.blocks)
    }

    private var eye = SIMD3<Float>.zero, sun = SIMD3<Float>.zero
    private var planes = [SIMD3<Float>]()
    private var projection: Float = 0

    func trimMemory(background: Bool) { blocks.trimMemory(background:background) }

    func prepare(eye: SIMD3<Float>, sun: SIMD3<Float>, forward: SIMD3<Float>, right: SIMD3<Float>, slope: Float, aspect: Float, height: Float) {
        blocks.beginFrame()
        selected.removeAll(keepingCapacity: true)
        panes.removeAll(keepingCapacity: true)
        if !aircraft.isEmpty { aircraft.removeAll(keepingCapacity:true) }
        self.eye = eye
        self.sun = sun
        projection = height/(2*slope)
        let up = simd_cross(right,forward), side = forward*(slope*aspect)
        planes = [side+right,side-right,forward*slope+up,forward*slope-up].map(simd_normalize)
    }

    // Keep each whole team within reach of the eye, hoof audio, contact
    // shadows and the sun pass before looking up the individual clips.
    func streetVisible(_ at: SIMD3<Float>) -> Bool {
        let delta = at-eye
        return simd_length_squared(delta) < 70*70 || simd_distance_squared(at,sun) < 70*70 ||
               !planes.contains { simd_dot(delta,$0) < -12 }
    }

    func place(_ name: String, at position: SIMD3<Float>, rotation: simd_quatf, scale: Float, cycles: Float = 0,
               flight: Bool = false, blend: (first:Int,second:Int,weight:Float)? = nil,
               harness: SIMD4<Float> = .zero, firstPerson: Bool = false) {
        guard let clip = clips[name], !clip.frames.isEmpty, cycles.isFinite else { return }
        let delta = position-eye
        let distance = simd_length(delta)
        // The exporter measures from the pivot over all poses. A mooring
        // anchored at the hull centre extends far beyond a carriage.
        let bound = scale*clip.radius
        let visible = !planes.contains { simd_dot(delta,$0) < -bound }
        let casts = !flight && simd_distance_squared(position,sun) < (58+bound)*(58+bound)
        guard visible || casts || flight else { return }
        var nearest = (distance-bound)/max(1,scale)
        if let body = clip.sections?.first {
            let local = rotation.inverse.act(-delta) / scale
            var squared = Float.infinity
            for part in body {
                squared = min(squared,simd_length_squared(simd_max(abs(local-part.centre)-part.half,.zero)))
            }
            nearest = sqrt(squared)
        }
        #if os(tvOS)
        // An error of 11 or 35 mm on the *nearest* part of the model
        // costs less than a pixel. The shadow map resolves 80 mm/texel.
        let close = 0.011*projection, distant = 0.035*projection
        #else
        let close = max(14,0.016*projection), distant = max(39,0.05*projection)
        #endif
        let detail = nearest > distant ? 2 : nearest > close ? 1 : 0
        let frame = (cycles-floor(cycles))*Float(clip.frames.count)
        let i = Int(frame)%clip.frames.count
        let a = blend?.first ?? i, b = blend?.second ?? ((i+1)%clip.frames.count)
        let weight = blend?.weight ?? (frame-floor(frame))
        let pose = Placement(position: SIMD4(position,scale), rotation: rotation.vector,
                             phase: SIMD4(weight,Float(clip.rail),firstPerson ? 1 : 0,0), harness: harness)
        let actor = Actor(clip: clip, first: clip.frames[a], second: clip.frames[b],
                          detail: detail, visible: visible, casts: casts, pose: pose)
        // Start work while the rest of the street is being selected.
        // Only the active colour and shadow levels need their topology.
        blocks.request(actor.first)
        blocks.request(actor.second)
        if visible {
            blocks.request(clip.colours)
            blocks.request(actor.indices(actor.level(false,false)))
        }
        if casts { blocks.request(actor.indices(actor.level(true,false))) }
        if flight { blocks.request(clip.indices) }
        if let panes = clip.panes { blocks.request(panes) }
        // A locomotive's full index can span several MiB. Give it a
        // few metres of approach before crossing the detail boundary.
        if detail > 0 && detail <= clip.levels.count && nearest < (detail == 2 ? distant : close) + 6 {
            blocks.request(actor.indices(detail-1),ahead:true)
        }
        if clip.frames.count > 2 && blend == nil {
            blocks.request(clip.frames[(i+2)%clip.frames.count],ahead:true)
            blocks.request(clip.frames[(i+clip.frames.count-1)%clip.frames.count],ahead:true)
        }
        // A coach roof can shelter the camera even with its pivot behind
        // us. The colour pass still culls by visibility in encode().
        if clip.glass > 0 { panes.append(actor) }
        if flight { aircraft.append(actor) }
        if clip.length > 0 { selected.append(actor) }
    }

    func bind(_ encoder: MTLRenderCommandEncoder) {
        encoder.setFragmentBuffer(tables,offset:0,index:12)
        encoder.setFragmentBuffer(tables,offset:lamps,index:13)
        var identity = SIMD4<Float>(0,0,0,1)
        encoder.setFragmentBytes(&identity,length:MemoryLayout<SIMD4<Float>>.stride,index:15)
    }

    func encode(_ encoder: MTLRenderCommandEncoder, shadows: Bool, glass: Bool = false, flight: Bool = false,
                solid: MTLRenderPipelineState? = nil, cutout: MTLRenderPipelineState? = nil) {
        var current: Bool?
        func select(_ masked: Bool) {
            if current != masked, let state = masked ? cutout : solid {
                encoder.setRenderPipelineState(state)
                current = masked
            }
        }
        for var item in flight ? aircraft : glass ? panes : selected {
            guard flight || (shadows ? item.casts : item.visible) else { continue }
            let level = item.level(shadows,flight)
            let length = glass ? item.clip.glass : level > 0 ? item.clip.levels[level-1][1] : item.clip.length
            let index = blocks[glass ? item.clip.panes! : item.indices(level)]
            encoder.setVertexBuffer(blocks[item.first], offset:0, index:1)
            encoder.setVertexBuffer(blocks[item.second], offset:0, index:2)
            if !shadows {
                encoder.setVertexBuffer(blocks[item.clip.colours], offset:0, index:4)
                var rotation = item.pose.rotation
                encoder.setFragmentBytes(&rotation,length:MemoryLayout<SIMD4<Float>>.stride,index:15)
            }
            encoder.setVertexBytes(&item.pose, length: MemoryLayout<Placement>.stride, index: 5)
            func draw(_ offset: Int, _ count: Int) {
                encoder.drawIndexedPrimitives(type:.triangle, indexCount:count,
                    indexType:.uint32, indexBuffer:index, indexBufferOffset:offset*4)
            }
            guard !glass, !shadows, let body = item.clip.sections?[level] else {
                select(item.clip.masked)
                draw(0,length)
                continue
            }
            // Transform four planes once per body. Off-camera wheels and
            // neighbouring compartments still contribute to the shadow.
            let inverse = simd_quatf(vector:item.pose.rotation).inverse
            let p = item.pose.position
            let local = inverse.act(eye-SIMD3(p.x,p.y,p.z)) / p.w
            let normals = planes.map { inverse.act($0) }
            var offset = 0, count = 0
            for part in body {
                let delta = part.centre - local
                if normals.contains(where:{ dot(delta,$0) + dot(part.half,abs($0)) < -0.005 }) { continue }
                if count > 0 && (part.start != offset+count || part.masked != current) {
                    draw(offset,count)
                    count = 0
                }
                if count == 0 { offset = part.start; select(part.masked) }
                count += part.count
            }
            if count > 0 { draw(offset,count) }
        }
    }
}
