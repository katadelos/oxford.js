import Metal
import OxfordSimulation
import simd

private struct Garment: Decodable {
    let vertices, faces, count: Int
}

private struct Patterns: Decodable {
    let pieces: [Garment]
    let poses, palette, paints: Int
    let heads: [Int]
    let strides: [Float]

    // Every outfit shares the same bind vertices. The palette's zero
    // alphas omit whole runs of triangles (other hats, coats, hair etc).
    // Build one index list per distinct cut, shared across all its dyes,
    // people and poses. Keep the triangle order, including coplanar trim.
    func fit(_ data: Data) throws -> (cuts: [Garment], lookup: [Int], extra: Data) {
        try data.withUnsafeBytes { (bytes: UnsafeRawBufferPointer) in
            var cuts = [Garment](), lookup = [Int](), extra = Data()
            lookup.reserveCapacity(pieces.count*heads.count)
            let colours = bytes.bindMemory(to:Float.self)
            let masks: [UInt64] = heads.indices.map { i in
                var mask: UInt64 = 0
                let base = palette/4+i*paints*4
                for j in 0..<paints where colours[base+j*4+3] != 0 { mask |= 1 << j }
                return mask
            }
            let indices = bytes.bindMemory(to:UInt16.self)
            for mesh in pieces {
                var runs = [(slot: UInt64, range: Range<Int>)]()
                var used: UInt64 = 0
                let count = (mesh.faces-mesh.vertices)/24
                var start = mesh.faces, last: UInt64 = 0
                for i in 0..<mesh.count {
                    let id = Int(indices[mesh.faces/2+i])
                    guard id < count else { throw CocoaError(.fileReadCorruptFile) }
                    let paint = Int(bytes[mesh.vertices+24*id+23])
                    guard paint < paints else { throw CocoaError(.fileReadCorruptFile) }
                    let slot: UInt64 = 1 << paint
                    if slot == last { continue }
                    guard i%3 == 0 else { throw CocoaError(.fileReadCorruptFile) }
                    let offset = mesh.faces+i*2
                    if last != 0 { runs.append((last,start..<offset)) }
                    used |= slot
                    start = offset
                    last = slot
                }
                runs.append((last,start..<(mesh.faces+mesh.count*2)))
                var shared = [UInt64:Int]()
                for mask in masks {
                    let active = mask & used
                    if let cut = shared[active] { lookup.append(cut); continue }
                    shared[active] = cuts.count
                    lookup.append(cuts.count)
                    if active == used { cuts.append(mesh); continue }
                    let first = extra.count
                    for run in runs where run.slot & active != 0 {
                        extra.append(contentsOf:bytes[run.range])
                    }
                    cuts.append(Garment(vertices:mesh.vertices,faces:data.count+first,count:(extra.count-first)/2))
                    if extra.count%4 != 0 { extra.append(contentsOf:[0,0]) }
                }
            }
            return (cuts,lookup,extra)
        }
    }
}

private struct Walker {
    let id, style, motion: Int
    let lady: Bool
    let scale, build, stride, gaze: Float
    let point: SIMD3<Float>
    let heading, cycle, weight, speed: Float
    var turning: Bool { stride == 0 }
    var left = Foot(), right = Foot()
}

// Lock each sole to one world point through stance and release at the
// atlas's toe-off sample. Anchors reset between appearances and on pivots.
private struct Foot {
    var anchor = SIMD2<Float>.zero
    var shift = SIMD2<Float>.zero
    var phase: Float = -1
    init() {}
    init(_ p: Walker, _ old: Foot, side: Float, length: Float) {
        let beat = p.cycle+(side>0 ? 0.5 : 0)
        phase = beat-floor(beat)
        guard phase < 0.5625 else { return }
        let leg = side*(0.101-0.039*p.weight)*p.scale*p.build
        let travel = (0.445-2*phase)*length*0.5*p.weight+0.032*side*(1-p.weight)*p.scale
        let c = cos(p.heading), s = sin(p.heading)
        let sole = SIMD2(p.point.x+leg*c+travel*s,p.point.z+travel*c-leg*s)
        anchor = old.phase >= 0 && old.phase <= phase ? old.anchor : sole
        let delta = (anchor-sole)*((1-simd_smoothstep(0.50,0.5625,phase))*p.weight/p.scale)
        shift = simd_clamp(SIMD2((delta.x*c-delta.y*s)/p.build,delta.x*s+delta.y*c),
                           SIMD2(repeating:-0.105),SIMD2(repeating:0.105))
    }
}

private struct Person {
    let position, basis, cycle: SIMD4<Float>
    var action: SIMD4<Float>
    let support, plant: SIMD4<Float>
    let face: SIMD4<Float>
}

final class Wardrobe {
    static let recordWidth = 20
    private var eye = SIMD3<Float>.zero
    private var levels = [Int:Int]()
    private let patterns: Patterns
    private let cuts: [Garment], lookup: [Int]
    private let buffer: MTLBuffer
    private var anchors = [Int:(Foot,Foot)]()
    private var nextAnchors = [Int:(Foot,Foot)]()
    private var current = [Walker]()
    private var visible = [[Person]](), casting = [[Person]]()
    private var reflected = [[Person]]()

    init(directory: URL, device: MTLDevice) throws {
        patterns = try JSONDecoder().decode(Patterns.self, from:Data(contentsOf:directory.appendingPathComponent("wardrobe.json")))
        let data = try Data(contentsOf:directory.appendingPathComponent("wardrobe.bin"),options:.mappedIfSafe)
        let atlas = patterns
        guard atlas.strides.count > 40, atlas.pieces.count == 32, (35...64).contains(atlas.paints),
              atlas.heads.allSatisfy({ (0..<10).contains($0) }),
              atlas.poses+atlas.strides.count*33*35*24 <= atlas.palette,
              atlas.palette+atlas.heads.count*atlas.paints*16 <= atlas.pieces[0].vertices,
              atlas.pieces.allSatisfy({ $0.vertices >= 0 && $0.faces >= $0.vertices && $0.faces+$0.count*2 <= data.count })
        else { throw CocoaError(.fileReadCorruptFile) }
        let fitted = try atlas.fit(data)
        cuts = fitted.cuts
        lookup = fitted.lookup
        guard let model = device.makeBuffer(length:data.count+fitted.extra.count,options:.storageModeShared)
        else { throw CocoaError(.fileReadTooLarge) }
        data.copyBytes(to:model.contents().assumingMemoryBound(to:UInt8.self),count:data.count)
        fitted.extra.copyBytes(to:(model.contents()+data.count).assumingMemoryBound(to:UInt8.self),count:fitted.extra.count)
        buffer = model
        visible = Array(repeating:[],count:cuts.count)
        casting = visible
        reflected = visible
    }

    private func pose(_ p: Walker, distance: Float, time: Float, shown: Bool) -> Person {
        let angle = p.heading, phase = p.cycle
        let moving = p.turning ? Int(OX_GAIT_TURN) : p.motion
        let rest = p.id%4 == 0 ? OX_GAIT_RESTLESS : OX_GAIT_IDLE
        let breathe = (time + Float(p.id%997)*2.39)*0.295
        let gaze = (1-simd_smoothstep(9,16,distance))*p.gaze
        let left = p.left.shift, right = p.right.shift
        let motion = Float(moving*33)+(phase-floor(phase))*32
        let quiet = Float(rest*33)+(breathe-floor(breathe))*32
        // A portrait can have over twelve thousand vertices. Eyelids,
        // lips, pupils and the angle of the gaze use one clock per person.
        var face = SIMD4<Float>.zero, blink: Float = 0
        if shown {
            let shape = buffer.contents().assumingMemoryBound(to:Float.self)
                .advanced(by:patterns.palette/4+4*(p.style*patterns.paints+27))
            let t = time+5*shape[0]
            let lid = (t+0.14*sin(t))*(0.243+0.065*shape[2])
            blink = 1-simd_smoothstep(0.012,0.106,abs(lid-floor(lid)-0.5)*4)
            let turn = simd_clamp(gaze,-0.56,0.56)
            face = SIMD4(sin(turn),cos(turn),0.003*gaze+0.00067*sin(t*2.8),0)
        }
        return Person(position:SIMD4(p.point,p.scale),basis:SIMD4(sin(angle),cos(angle),p.build,Float(p.style*patterns.paints)),
                      cycle:SIMD4(motion,quiet,p.weight,0),action:SIMD4(gaze,Float(rest),blink,0),
                      support:.zero,plant:SIMD4(left.x,left.y,right.x,right.y),face:face)
    }

    func prepare(eye: SIMD3<Float>, forward: SIMD3<Float>, right: SIMD3<Float>, slope: Float, aspect: Float,
                 height: Float, sun: SIMD3<Float>, sunVector: SIMD4<Float>, time: Float,
                 audio: Soundscape) {
        self.eye = eye
        for i in visible.indices {
            visible[i].removeAll(keepingCapacity:true)
            casting[i].removeAll(keepingCapacity:true)
            reflected[i].removeAll(keepingCapacity:true)
        }
        let up = simd_cross(right,forward), horizontal = slope*aspect
        // The moving depth map is 82 m square. Leave four metres for
        // the whole rig, umbrella and texel snapping. The lamp frustum
        // is perspective, so on lamp nights keep the radial test only.
        let direction = SIMD3(sunVector.x,sunVector.y,sunVector.z)
        let axis = abs(direction.y)>0.999999 ? SIMD3<Float>(0,0,1) : SIMD3<Float>(0,1,0)
        let across = direction == .zero ? .zero : simd_normalize(simd_cross(axis,direction))
        let upright = simd_cross(direction,across)
        let styles = patterns.heads.count
        let thresholds: [Float] = [205,82,39]
        let projection = 0.895*height/slope
        for p in current {
            let id = p.id, at = p.point
            let delta = at+SIMD3(0,1,0)-eye
            let squared = simd_length_squared(delta)
            if squared < 43*43 {
                audio.pedestrian(at:at,speed:p.turning ? 0 : p.speed,cycles:p.cycle,stride:p.stride)
            }
            let depth = simd_dot(delta,forward)
            let shown = depth > -1.8 && abs(simd_dot(delta,right)) < depth*horizontal+2.6 &&
                abs(simd_dot(delta,up)) < depth*slope+2.6
            let offset = at-sun
            let shadow = simd_length_squared(offset)<60*60 && abs(simd_dot(offset,across))<45 &&
                abs(simd_dot(offset,upright))<45
            #if os(macOS)
            let inMirror = squared < 30*30
            #else
            let inMirror = false
            #endif
            if !shown && !shadow && !inMirror { continue }
            let distance = sqrt(squared)
            let person = pose(p,distance:distance,time:time,shown:shown || inMirror)
            let pixels = projection*p.scale/max(1,shown ? depth : distance)
            let body = p.lady ? 5 : 0
            func cut(_ piece: Int) -> Int { lookup[piece*styles+p.style] }
            #if os(macOS)
            if inMirror {
                // A person walking behind the eye remains visible in the
                // facing glass. Reuse this frame's joint pose and palette.
                let level = distance < 7 ? 1 : distance < 17 ? 2 : 3
                reflected[cut(body+level)].append(person)
                if level == 1 { reflected[cut(20+patterns.heads[p.style])].append(person) }
            }
            #endif
            if shown {
                // The web wardrobe's final cut still has joint weights on
                // both boots. Keep a wide dead band across motion rescaling.
                let prior = levels[id]
                var level = min(3,prior ?? (pixels >= 205 ? 0 : pixels >= 82 ? 1 : pixels >= 39 ? 2 : 3))
                while level > 0 && pixels > thresholds[level-1]*1.08 { level -= 1 }
                while level < 3 && pixels < thresholds[level]*0.92 { level += 1 }
                var figure = person
                if pixels < (prior == 4 ? 16.5 : 10.5) {
                    level = 4
                    figure.action.z = -1
                }
                if prior != level { levels[id] = level }
                visible[cut(body+level)].append(figure)
                if level<2 { visible[cut(10+level*10+patterns.heads[p.style])].append(person) }
            }
            if shadow {
                casting[cut(body+(pixels >= 39 ? 2 : 3))].append(person)
            }
        }
    }

    func encode(_ encoder: MTLRenderCommandEncoder, shadows: Bool, mirror: Bool = false) {
        encoder.setVertexBuffer(buffer,offset:patterns.poses,index:2)
        encoder.setVertexBuffer(buffer,offset:patterns.palette,index:4)
        let batches = mirror ? reflected : shadows ? casting : visible
        for i in batches.indices where !batches[i].isEmpty {
            let mesh = cuts[i]
            if mesh.count == 0 { continue }
            encoder.setVertexBuffer(buffer,offset:mesh.vertices,index:1)
            batches[i].withUnsafeBytes { bytes in
                let chunk = (4096/MemoryLayout<Person>.stride)*MemoryLayout<Person>.stride
                for first in stride(from:0,to:bytes.count,by:chunk) {
                    let length = min(chunk,bytes.count-first)
                    encoder.setVertexBytes(bytes.baseAddress!+first,length:length,index:5)
                    encoder.drawIndexedPrimitives(type:.triangle,indexCount:mesh.count,indexType:.uint16,indexBuffer:buffer,
                                                  indexBufferOffset:mesh.faces,instanceCount:length/MemoryLayout<Person>.stride)
                }
            }
        }
    }
}

extension Wardrobe {
    var report: String {
        let instances = visible.reduce(0) { $0 + $1.count }
        let triangles = visible.indices.reduce(0) { $0 + visible[$1].count * cuts[$1].count / 3 }
        return "\(current.count) residents, \(instances) garment instances, \(triangles) tris"
    }
    // The bridge has sampled this display frame. Retain only the nearby
    // support points needed to keep each boot planted during stance.
    func publish(_ motions: UnsafeBufferPointer<OxfordMotion>) {
        current.removeAll(keepingCapacity: true)
        nextAnchors.removeAll(keepingCapacity: true)
        for motion in motions where motion.pose.kind == OX_KIND_RESIDENT {
            let row = motion.pose
            let id = Int(row.id)
            var p = Walker(id:id, style:Int(motion.style), motion:Int(motion.clip), lady:motion.dress != 0,
                           scale:motion.scale, build:motion.build, stride:motion.stride, gaze:motion.gaze,
                           point:row.position, heading:motion.heading-surveyNorth, cycle:motion.phase,
                           weight:motion.weight, speed:Float(row.speed)/Float(OX_UNIT_MM))
            if !p.turning && p.weight > 0.45 && simd_distance_squared(eye,p.point) < 13*13 {
                let old = motion.continuous != 0 ? anchors[id] : nil
                p.left = Foot(p,old?.0 ?? Foot(),side:-1,length:motion.stride)
                p.right = Foot(p,old?.1 ?? Foot(),side:1,length:motion.stride)
                nextAnchors[id] = (p.left,p.right)
            }
            current.append(p)
        }
        swap(&anchors, &nextAnchors)
    }
}
