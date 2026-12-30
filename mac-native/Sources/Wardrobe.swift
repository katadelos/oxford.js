import Metal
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

// Keep the rig's clip numbers beside the selection rules in people/crowd.js.
private struct Walker {
    let id, style, flags: Int
    let scale, build, pace, gaze: Float
    var point: SIMD3<Float>
    var heading, cycle, weight, speed: Float
    let sit: Float
    let rise: SIMD2<Float>
    // On a train these are carriage-local x, z and facing. On a street
    // they contain paving grade and the existing social interaction times.
    let detail: SIMD4<Float>
    var turning = false
    var left = Foot(), right = Foot()
    var lady: Bool { flags & 1 != 0 }
    var rider: Bool { flags & 128 != 0 }
    var motion: Int {
        if rider { return lady ? 4 : 1 }
        if flags & 2 != 0 { return lady ? 33 : 32 }
        if lady { return pace > 1.24 ? 9 : pace < 0.94 ? 40 : 4 }
        if pace < 0.91 { return 5 }
        if pace < 1.11 { return flags & 8 != 0 ? 35 : 1 }
        if pace > 1.43 { return 3 }
        return flags & 4 != 0 || pace > 1.31 ? 34 : id%3 == 0 ? 22 : 2
    }
    var rest: Int {
        if flags & 32 != 0 { return id%2 == 0 ? 8 : 28 }
        if flags & 64 != 0 || abs(gaze)>0.12 { return 31 }
        return id%4 == 0 ? 38 : 0
    }

    mutating func walk(_ old: inout Walker, dt: Float, length: Float, near: Bool) {
        let d = point-old.point, travel = hypot(d.x,d.z)
        guard travel < 3.5*dt+0.035, abs(d.y)<0.5 else { old = self; return }
        speed = travel/dt
        let yaw = (heading-old.heading).remainder(dividingBy:2 * .pi)
        heading = old.heading+yaw
        let pivot = abs(yaw) > dt*(old.turning ? 0.65 : 1.05) && travel < abs(yaw)*(old.turning ? 0.43 : 0.29)
        let settle = pivot != old.turning && old.weight > 0.11
        turning = settle ? old.turning : pivot
        cycle = old.cycle+(turning ? abs(yaw)/Float.pi : travel/length)
        let target: Float = settle ? 0 : turning ? 1 : simd_smoothstep(0.035,0.41,speed)
        weight = old.weight+(target-old.weight)*(1-exp(-16*dt))
        if abs(weight-target)<0.01 { weight = target }
        if near && !turning && weight > 0.45 {
            left = Foot(self,old.left,side:-1,length:length)
            right = Foot(self,old.right,side:1,length:length)
        }
    }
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
    private var previous = [Int:Walker]()
    private var current = [Int:Walker]()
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

    // Consume the street queue's typed buffer before the next tick reuses it.
    private func pose(_ p: Walker, _ old: Walker, at: SIMD3<Float>, distance: Float, cycle: Float,
                      alpha: Float, time: Float, prop: Int, shown: Bool) -> Person {
        let angle = old.heading+(p.heading-old.heading)*alpha
        let sit = old.sit+(p.sit-old.sit)*alpha
        let beat = time + Float(p.id%997)*2.39
        var gaze = p.gaze
        var weight = old.weight+(p.weight-old.weight)*alpha
        var moving = p.turning ? 6 : p.motion
        var rest = p.rest
        var phase = cycle, breathe = beat*0.295
        var gesture: Float = 0
        if sit>0 {
            moving = 0
            rest = p.id%3 == 1 ? 39 : 7
            weight = 1-sit
            phase = breathe
        } else if p.flags & 512 != 0 {
            let counter = p.flags & 256 != 0, vendor = p.flags & 16 != 0
            moving = counter ? (vendor ? 29 : 30) : 31
            rest = counter ? (vendor ? 26 : 27) : (p.id%2 == 0 ? 8 : 28)
            let speaking = sin(time*1.29+Float(p.id/2))*(p.id%2 == 0 ? -1 : 1)
            weight = counter ? (p.flags & 32 == 0 ? 1 : 0) : 1-simd_smoothstep(0.04,0.53,speaking)
            phase = beat*(vendor ? 0.21 : 0.15)
            breathe = beat*0.31
        }
        if distance < 16 {
            let scan = time*(0.88+0.036*Float(p.id%9))+Float(p.id%997)*2.39
            let pause = simd_smoothstep(0.22,0.91,sin(scan))
            gaze += (1-simd_smoothstep(9,16,distance))*(0.35*pause*sin(0.53*scan)+0.048*sin(1.63*scan))
            if !p.rider && p.flags & (512|2048) == 0 {
                let hello = p.detail.y, adjust = beat.truncatingRemainder(dividingBy:17)
                if hello >= 0 && hello < 1.6 && p.flags & 3 == 0 && prop != 2 {
                    rest = 19
                    breathe = hello/1.6
                    gesture = simd_smoothstep(0,0.53,hello)*(1-simd_smoothstep(1.03,1.6,hello))
                } else if p.lady && p.detail.w > 0 {
                    rest = 20
                    breathe = 0
                    gesture = simd_smoothstep(0,0.34,p.detail.z)*simd_smoothstep(0,0.38,p.detail.w)
                } else if prop == 2 && adjust < 1.9 {
                    rest = 21
                    breathe = 0
                    gesture = simd_smoothstep(0,0.7,adjust)*(1-simd_smoothstep(1.2,1.9,adjust))
                }
            }
        }
        let lift = (old.rise+(p.rise-old.rise)*alpha)/p.scale
        let grade = !p.rider && abs(p.detail.x) < 0.24 ? p.detail.x : 0
        let left = old.left.shift+(p.left.shift-old.left.shift)*alpha
        let right = old.right.shift+(p.right.shift-old.right.shift)*alpha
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
            let speech = rest==8 || rest==28 || rest==26 ?
                (0.49+0.32*sin(13*beat)+0.19*sin(7*beat))*(1-weight) : 0
            let turn = simd_clamp(gaze,-0.56,0.56)
            face = SIMD4(sin(turn),cos(turn),0.003*gaze+0.00067*sin(t*2.8),speech)
        }
        return Person(position:SIMD4(at,p.scale),basis:SIMD4(sin(angle),cos(angle),p.build,Float(p.style*patterns.paints)),
                      cycle:SIMD4(motion,quiet,weight,Float(prop)),action:SIMD4(gaze,Float(rest),blink,sit),
                      support:SIMD4(lift.x,lift.y,grade,gesture),plant:SIMD4(left.x,left.y,right.x,right.y),face:face)
    }

    func prepare(eye: SIMD3<Float>, forward: SIMD3<Float>, right: SIMD3<Float>, slope: Float, aspect: Float,
                 height: Float, sun: SIMD3<Float>, sunVector: SIMD4<Float>, time: Float, alpha: Float,
                 wet: Bool, audio: Soundscape) {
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
        for (id,p) in current {
            let old = previous[id] ?? p
            let at = old.point+(p.point-old.point)*alpha
            let delta = at+SIMD3(0,1,0)-eye
            let squared = simd_length_squared(delta)
            let cycle = old.cycle+(p.cycle-old.cycle)*alpha
            if squared < 43*43 {
                audio.pedestrian(at:at,speed:p.speed,cycles:cycle,stride:2*patterns.strides[p.motion]*p.scale)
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
            let prop = wet && p.flags & 8 != 0 ? 2 : p.flags & 4 != 0 ? 1 : 0
            let person = pose(p,old,at:at,distance:distance,cycle:cycle,alpha:alpha,time:time,prop:prop,shown:shown || inMirror)
            let pixels = projection*p.scale/max(1,shown ? depth : distance)
            let body = p.lady ? 5 : 0
            func cut(_ piece: Int) -> Int { lookup[piece*styles+p.style] }
            if inMirror {
                // A person walking behind the eye remains visible in the
                // facing glass. Reuse this frame's joint pose and palette.
                let level = distance < 7 ? 1 : distance < 17 ? 2 : 3
                reflected[cut(body+level)].append(person)
                if level == 1 { reflected[cut(20+patterns.heads[p.style])].append(person) }
                if prop>0 { reflected[cut(29+prop)].append(person) }
            }
            if shown {
                // The web wardrobe's final cut still has joint weights on
                // both boots. Keep a wide dead band across motion rescaling
                // and always draw a real body on a moving or seated rider.
                let prior = levels[id]
                var level = min(3,prior ?? (pixels >= 205 ? 0 : pixels >= 82 ? 1 : pixels >= 39 ? 2 : 3))
                while level > 0 && pixels > thresholds[level-1]*1.08 { level -= 1 }
                while level < 3 && pixels < thresholds[level]*0.92 { level += 1 }
                var figure = person
                if !p.rider && prop == 0 && pixels < (prior == 4 ? 16.5 : 10.5) {
                    level = 4
                    figure.action.z = -1
                }
                if prior != level { levels[id] = level }
                visible[cut(body+level)].append(figure)
                if level<2 { visible[cut(10+level*10+patterns.heads[p.style])].append(person) }
                if prop>0 { visible[cut(29+prop)].append(person) }
            }
            if shadow {
                casting[cut(body+(pixels >= 39 ? 2 : 3))].append(person)
                if prop>0 { casting[cut(29+prop)].append(person) }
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
    // Map committed motion to existing clips. A skipped display sample never
    // shortens the stride, and large entity IDs stay exact through binding.
    func publish(_ frame: SimulationFrame, dt: Float) {
        swap(&previous, &current)
        current.removeAll(keepingCapacity: true)
        if dt == 0 { previous.removeAll(keepingCapacity: true) }
        for row in frame.poses where row.kind == 1 {
            let id = Int(row.id), person = WalkIdentity(id)
            let speed = Float(row.speed) / 1000
            let scale = Float(person.scale)
            // A person's authored stride stays fixed as the street slows.
            // Switching clips with instantaneous speed would move both feet
            // and rescale the entire odometer on every stop and restart.
            let pace = 1 + Float((person.seed >> 8) % 571) / 1000
            var p = Walker(id: id, style: person.style, flags: person.lady ? 1 : 0,
                           scale: scale, build: Float(person.build), pace: pace, gaze: 0,
                           point: row.position, heading: row.bearing, cycle: 0,
                           weight: simd_smoothstep(0.035, 0.41, speed), speed: speed, sit: 0,
                           rise: .zero, detail: SIMD4(0, -1, 0, 0))
            let length = 2 * patterns.strides[p.motion] * scale
            p.cycle = (Float(row.travel) / (1000 * length)).truncatingRemainder(dividingBy:1)
            if var old = previous[id] {
                p.walk(&old, dt:dt, length:length, near:simd_distance_squared(eye,p.point)<13*13)
                previous[id] = old
            }
            current[id] = p
        }
    }
}
