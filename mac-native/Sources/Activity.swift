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
    let levels: [[Int]]
    let masked: Bool
    let sections: [[Section]]?
}

private struct Population: Decodable {
    let clips: [Clip]
    let fabrics, lamps: Int
}

// A Metal command references whole buffers. Keep the lamp table and each
// group of neighbouring clips independently pageable, even for the first
// shadow pass. A tow horse and its driver have interleaved frames.
private struct Reel {
    let buffer: MTLBuffer
    let base: Int

    init(_ fd: Int32, _ device: MTLDevice, _ bytes: Range<Int>) throws {
        let mask = Int(getpagesize()) - 1
        base = bytes.lowerBound & ~mask
        let size = ((bytes.upperBound + mask) & ~mask) - base
        guard let address = mmap(nil,size,PROT_READ,MAP_PRIVATE,fd,off_t(base)), address != MAP_FAILED
        else { throw CocoaError(.fileReadUnknown) }
        guard let storage = device.makeBuffer(bytesNoCopy:address,length:size,options:.storageModeShared,
                                             deallocator:{ pointer, length in munmap(pointer,length) }) else {
            munmap(address,size)
            throw CocoaError(.fileReadTooLarge)
        }
        buffer = storage
    }
}

private struct Placement {
    let position, rotation, phase: SIMD4<Float>
}

private struct Actor {
    let clip: Clip
    let reel: Reel
    let first, second, detail: Int
    let visible, casts: Bool
    var pose: Placement
}

// Only the local poses repeat. Every frame the street simulation supplies
// the bearing, position and gait phase of each visible traveller.
final class Activity {
    private let tables: Reel
    private let fabrics, lamps: Int
    private let clips: [String: (Clip,Reel)]
    private var selected: [Actor] = []
    private var panes: [Actor] = []
    private var aircraft: [Actor] = []

    init(directory: URL, device: MTLDevice) throws {
        let metadata = try Data(contentsOf: directory.appendingPathComponent("actors.json"))
        let population = try JSONDecoder().decode(Population.self, from: metadata)
        let file = try FileHandle(forReadingFrom: directory.appendingPathComponent("actors.bin"))
        defer { try? file.close() }
        let size = Int(try file.seekToEnd())
        tables = try Reel(file.fileDescriptor,device,population.fabrics..<size)
        fabrics = population.fabrics-tables.base
        lamps = population.lamps-tables.base
        let entries = population.clips
        var first = 0, start = 0, last = 0
        var library: [String:(Clip,Reel)] = [:]
        for (i, clip) in entries.enumerated() {
            last = max(last,clip.frames.max() ?? clip.indices)
            let next = i+1
            let end = next == entries.count ? population.fabrics : (entries[next].levels.first?.first ?? entries[next].indices)
            guard next == entries.count || (end > last && end-start >= 2*1024*1024) else { continue }
            let reel = try Reel(file.fileDescriptor,device,start..<end)
            for entry in entries[first..<next] { library[entry.name] = (entry,reel) }
            first = next
            start = end
        }
        clips = library
    }

    private var eye = SIMD3<Float>.zero, sun = SIMD3<Float>.zero
    private var planes = [SIMD3<Float>]()
    private var projection: Float = 0

    func prepare(eye: SIMD3<Float>, sun: SIMD3<Float>, forward: SIMD3<Float>, right: SIMD3<Float>, slope: Float, aspect: Float, height: Float) {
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
               flight: Bool = false) {
        guard let (clip,reel) = clips[name], !clip.frames.isEmpty, cycles.isFinite else { return }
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
        let detail = nearest > 0.035*projection ? 2 : nearest > 0.011*projection ? 1 : 0
        #else
        let detail = nearest > max(39,0.05*projection) ? 2 : nearest > max(14,0.016*projection) ? 1 : 0
        #endif
        let frame = (cycles-floor(cycles))*Float(clip.frames.count)
        let i = Int(frame)%clip.frames.count
        let pose = Placement(position: SIMD4(position,scale), rotation: rotation.vector, phase: SIMD4(frame-floor(frame),Float(clip.rail),0,0))
        let actor = Actor(clip: clip, reel: reel, first: clip.frames[i], second: clip.frames[(i+1)%clip.frames.count],
                          detail: detail, visible: visible, casts: casts, pose: pose)
        // A coach roof can shelter the camera even with its pivot behind
        // us. The colour pass still culls by visibility in encode().
        if clip.glass > 0 { panes.append(actor) }
        if flight { aircraft.append(actor) }
        if clip.length > 0 { selected.append(actor) }
    }

    func bind(_ encoder: MTLRenderCommandEncoder) {
        encoder.setFragmentBuffer(tables.buffer,offset:fabrics,index:12)
        encoder.setFragmentBuffer(tables.buffer,offset:lamps,index:13)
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
            #if os(tvOS)
            let level = flight ? 0 : min(item.clip.levels.count, shadows ? 2 : item.detail)
            #else
            let level = flight ? 0 : min(item.clip.levels.count, shadows ? max(1,item.detail) : item.detail)
            #endif
            let length = glass ? item.clip.glass : level > 0 ? item.clip.levels[level-1][1] : item.clip.length
            let start = glass ? item.clip.indices + item.clip.length*4 : level > 0 ? item.clip.levels[level-1][0] : item.clip.indices
            let buffer = item.reel.buffer, base = item.reel.base
            encoder.setVertexBuffer(buffer, offset: item.first-base, index: 1)
            encoder.setVertexBuffer(buffer, offset: item.second-base, index: 2)
            if !shadows {
                encoder.setVertexBuffer(buffer, offset: item.clip.colours-base, index: 4)
                var rotation = item.pose.rotation
                encoder.setFragmentBytes(&rotation,length:MemoryLayout<SIMD4<Float>>.stride,index:15)
            }
            encoder.setVertexBytes(&item.pose, length: MemoryLayout<Placement>.stride, index: 5)
            func draw(_ offset: Int, _ count: Int) {
                encoder.drawIndexedPrimitives(type:.triangle, indexCount:count,
                    indexType:.uint32, indexBuffer:buffer, indexBufferOffset:start-base + offset*4)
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
