import Metal
import OxfordSimulation
import simd

private struct Garment: Decodable {
    let vertices, faces, count: Int
}

private struct Patterns: Decodable {
    struct Dog: Decodable {
        let run, hind, fore: Float
    }
    struct Camera: Decodable {
        let style, clip, piece: Int
        let period, stride: Float
        let pitches: [Int32]
    }
    struct Town: Decodable {
        let piece, count, carry, walk, turn, seated, driving, waiting, cartHold: Int
        let seatHeight, crateStride: Float
        let clips: [Int]
    }
    struct Cricket: Decodable {
        let ticks, frames, piece, ball: Int
        let teams: [[Int]]
    }
    struct Crews: Decodable {
        struct Mooring: Decodable {
            let x, y, z, yaw: Float
            let id, style: Int
        }
        let moving: [[Int]], fixed: [Mooring]
        let stern: SIMD3<Float>, pace: SIMD2<Float>
        let clip: Int, stride: Float
    }
    let camera: Camera
    let match: Cricket
    let town: Town
    let crews: Crews
    let pieces: [Garment]
    let poses, palette, paints, clips: Int
    let heads: [Int]
    let pramRun: Float
    let dogs: [Dog]
    let axles: [Float]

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
    let companion, prop: Int
    let travel: Float
    let lady: Bool
    let scale, build, stride, gaze: Float
    let point: SIMD3<Float>
    let heading, cycle, weight, speed: Float
    var turning: Bool { stride == 0 }
    var left = Foot(), right = Foot()
    var grade: Float = 0, lift: Float = 0
    var matchKeys: SIMD2<Float>?
    var kit: Int?
    var task: Int?, gesture: Float?, townItem: Int?
    var speaking = false
    var seated = false

    mutating func support(_ roads: RoadSurface, _ atlas: Patterns) {
        let pram = companion == 1, c = cos(heading), s = sin(heading)
        let x: Float = pram ? 0 : 0.44*scale*build
        func contact(_ z: Float) -> Float {
            let d = z*scale
            let u = Double(point.x+x*c+d*s), v = Double(point.z-x*s+d*c)
            guard let y = roads.height(u,v), abs(Float(y)-point.y)<0.5 else { return 0 }
            return simd_clamp(Float(y)-point.y,-0.19,0.19)
        }
        let dog = atlas.dogs[(id>>3)%atlas.dogs.count]
        let a = pram ? atlas.axles[0] : dog.hind, b = pram ? atlas.axles[1] : dog.fore
        let near = contact(a)
        grade = simd_clamp((contact(b)-near)/(b-a),-0.21,0.21)
        lift = near-grade*a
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
        // rig.extraTrack during support. The bracing boot is already
        // planted wide at heel strike and swings back only after release.
        var track: Float = 0.062
        if p.motion == OX_GAIT_SWAY { track += 0.016 }
        if (Int(OX_GAIT_STAGGER)...Int(OX_GAIT_RECOVER_RIGHT)).contains(p.motion) {
            track += 0.03
            let left = p.motion == OX_GAIT_CATCH_LEFT || p.motion == OX_GAIT_RECOVER_LEFT
            let recover = p.motion == OX_GAIT_RECOVER_LEFT || p.motion == OX_GAIT_RECOVER_RIGHT
            let t = p.cycle + (recover ? 1 : 0) - (left ? 1 : 0.5)
            if p.motion != OX_GAIT_STAGGER && (side < 0) == left && t >= 0 && t < 0.5625 {
                track += 0.084
            }
        }
        let leg = side*(0.101+(track-0.101)*p.weight)*p.scale*p.build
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
    let action: SIMD4<Float>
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
        let atlas = patterns, match = patterns.match, crews = patterns.crews
        guard !atlas.dogs.isEmpty, atlas.camera.clip == 61+2*atlas.dogs.count,
              atlas.camera.piece == 34+2*atlas.dogs.count, atlas.heads.indices.contains(atlas.camera.style),
              atlas.camera.period > 0, atlas.camera.stride > 0, !atlas.camera.pitches.isEmpty,
              match.ball+2 <= atlas.clips,
              match.piece == atlas.camera.piece+2, atlas.town.piece == match.piece+3,
              atlas.pieces.count == atlas.town.piece+atlas.town.count,
              atlas.town.count >= 28, atlas.town.clips.indices.contains(38), atlas.town.crateStride > 0,
              atlas.town.clips.allSatisfy((0..<atlas.clips).contains),
              [atlas.town.carry,atlas.town.walk,atlas.town.turn,atlas.town.driving,
               atlas.town.waiting,atlas.town.cartHold].allSatisfy((0..<atlas.clips).contains),
              match.ball == atlas.camera.clip+2+atlas.camera.pitches.count+3, match.ticks == 20*Int(OX_UNIT_HZ), match.teams.count == 20,
              match.teams.allSatisfy({ $0.count == 15 && $0.allSatisfy(atlas.heads.indices.contains) }),
              match.frames >= 0, match.frames+4*match.ticks*16*7*4 <= data.count,
              crews.moving.allSatisfy({ $0.count == 2 && $0.allSatisfy(atlas.heads.indices.contains) }),
              crews.fixed.allSatisfy({ atlas.heads.indices.contains($0.style) }), crews.stride > 0,
              (0..<atlas.clips).contains(crews.clip), (50...64).contains(atlas.paints),
              atlas.axles.count == 2, atlas.pramRun > 0, atlas.dogs.allSatisfy({ $0.run > 0 }),
              atlas.heads.allSatisfy({ (0..<10).contains($0) }),
              atlas.poses+atlas.clips*33*35*24 == atlas.palette,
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

    private func pose(_ p: Walker, distance: Float, time: Float, prop: Int, shown: Bool) -> Person {
        let angle = p.heading, phase = p.cycle
        let turn = p.companion == 0 ? Int(OX_GAIT_TURN) : 58+p.companion
        let moving = p.task == patterns.town.carry ? (p.turning ? patterns.town.turn : patterns.town.walk) :
            (p.turning ? turn : p.motion)
        let idle = p.id%4 == 0 ? OX_GAIT_RESTLESS : OX_GAIT_IDLE
        let camera = p.style == patterns.camera.style
        let rest = p.task ?? (camera ? p.motion : p.companion == 0 ? Int(idle) : 56+p.companion)
        let breathe = p.gesture ?? (camera && p.prop == 0 ? p.cycle : (time + Float(p.id%997)*2.39)*0.295)
        let gaze = p.matchKeys == nil ? (1-simd_smoothstep(9,16,distance))*p.gaze : p.gaze
        let left = p.left.shift, right = p.right.shift
        let motion = p.matchKeys?.x ?? (Float(moving*33)+(phase-floor(phase))*32)
        let quiet = p.matchKeys?.y ?? (Float(rest*33)+(breathe-floor(breathe))*32)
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
            if p.speaking {
                let beat = breathe*2*Float.pi
                let speech: Float = 0.49+0.32*sin(13*beat)+0.19*sin(7*beat)
                face.w = (1-p.weight)*speech
            }
        }
        return Person(position:SIMD4(p.point,p.scale),basis:SIMD4(sin(angle),cos(angle),p.build,Float(p.style*patterns.paints)),
                      cycle:SIMD4(motion,quiet,p.weight,Float(prop)),action:SIMD4(gaze,Float(rest),blink,p.seated ? 1 : 0),
                      support:.zero,plant:SIMD4(left.x,left.y,right.x,right.y),face:face)
    }

    func prepare(eye: SIMD3<Float>, forward: SIMD3<Float>, right: SIMD3<Float>, slope: Float, aspect: Float,
                 height: Float, sun: SIMD3<Float>, sunVector: SIMD4<Float>, time: Float,
                 raining: Bool, audio: Soundscape) {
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
        let thresholds: [Float] = [205,72,27]
        let projection = 0.895*height/slope
        for p in current {
            let id = p.id, at = p.point
            let delta = at+SIMD3(0,1,0)-eye
            let squared = simd_length_squared(delta)
            if squared < 43*43 {
                audio.pedestrian(at:at,speed:p.turning ? 0 : p.speed,cycles:p.cycle,stride:p.stride,speaking:p.speaking)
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
            let prop = p.prop == 2 && !raining ? 0 : p.prop
            let person = pose(p,distance:distance,time:time,prop:prop,shown:shown || inMirror)
            let pixels = projection*p.scale/max(1,shown ? depth : distance)
            let body = p.lady ? 5 : 0
            func cut(_ piece: Int) -> Int { lookup[piece*styles+p.style] }
            if let kit = p.kit {
                let part = cut(patterns.match.piece+kit)
                if shown && pixels >= 15 { visible[part].append(person) }
                if shadow { casting[part].append(person) }
                if inMirror { reflected[part].append(person) }
                if kit == 2 { continue } // the ball has no body
            }
            if p.style == patterns.camera.style {
                let part = cut(patterns.camera.piece+(p.prop == 1 ? 0 : 1))
                if shown && pixels >= 15 { visible[part].append(person) }
                if shadow { casting[part].append(person) }
                if inMirror { reflected[part].append(person) }
            }
            if let item = p.townItem {
                let part = cut(patterns.town.piece+item)
                if shown && pixels >= 15 { visible[part].append(person) }
                if shadow { casting[part].append(person) }
                if inMirror { reflected[part].append(person) }
            } else if p.companion != 0 || prop != 0 {
                var part = 29+prop, detail = person
                if p.companion != 0 {
                    let pram = p.companion == 1
                    let breed = (p.id>>3)%patterns.dogs.count
                    part = pram ? 32 : 34+2*breed
                    // Same wheel circumference and paw stride as the web atlas.
                    let run = pram ? patterns.pramRun : patterns.dogs[breed].run
                    let step = !pram && p.turning ? 3*p.cycle : p.travel/(p.scale*run)
                    let sniff = (time+Float(p.id%997)*2.39)*0.234
                    let clip = pram ? 61 : 61+2*breed
                    let movement = Float(clip*33)+(step-floor(step))*32
                    let still = Float((clip+1)*33)+(sniff-floor(sniff))*32
                    detail = Person(position:person.position,basis:person.basis,
                                    cycle:SIMD4(movement,still,pram ? 1 : p.weight,0),action:SIMD4(0,0,0,-1),
                                    support:SIMD4(p.lift/p.scale,p.grade/p.scale,0,0),plant:.zero,face:.zero)
                }
                let simple = p.companion == 0 ? part : part+1
                if shown && pixels >= 15 { visible[cut(pixels >= 205 ? part : simple)].append(detail) }
                if shadow { casting[cut(simple)].append(detail) }
                if inMirror { reflected[cut(simple)].append(detail) }
            }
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
                // Keep the last three-dimensional cut through the full
                // draw distance. Even a tiny walker has a profile and stride.
                let prior = levels[id]
                var level = prior ?? 0
                while level > 0 && pixels > thresholds[level-1]*1.08 { level -= 1 }
                while level < thresholds.count && pixels < thresholds[level]*(prior == nil ? 1 : 0.92) { level += 1 }
                if prior != level { levels[id] = level }
                visible[cut(body+level)].append(person)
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
    // Keep the steerer on the stern step as the pound rises. The hull's
    // local bow is +X, the figure faces +Z with his left hand on the tiller.
    private func steer(_ id: Int, style: Int, at: SIMD3<Float>, heading: Float, time: Float, phase: Int) {
        let crews = patterns.crews
        let stern = at+yAxis(heading - .pi/2).act(crews.stern)
        current.append(Walker(id:id,style:style,motion:crews.clip,companion:0,prop:0,travel:0,
                              lady:false,scale:1,build:1,stride:1,gaze:0,point:stern,heading:heading,
                              cycle:time*0.137+Float(phase)*2.39,weight:1,speed:0))
    }

    // At each pitch the two ends, fielding side and throw follow the
    // service clock. The baked cursors select two adjacent atlas poses,
    // the same pair used to position the ball in the hand.
    private func match(_ motion: OxfordMotion, height: (Float,Float) -> Float) {
        let row = motion.pose, at = row.position, match = patterns.match
        guard Int(row.action) < match.ticks else { return }
        let variant = 2*Int(ox_reverse_end(row.flags))+1-Int(ox_delivery(row.flags))
        let offset = (variant*match.ticks+Int(row.action))*16*7
        let frame = buffer.contents().assumingMemoryBound(to:Float.self).advanced(by:match.frames/4+offset)
        let team = match.teams[abs(Int(floor(at.x+0.5)))%5+5*(abs(Int(floor(at.z+0.5)))%4)]
        let yaw = motion.heading-surveyNorth, c = cos(yaw), s = sin(yaw)
        for i in 0..<16 {
            let p = frame.advanced(by:7*i), ball = i == 15
            let x = at.x+c*p[0]+s*p[1], z = at.z+c*p[1]-s*p[0]
            let point = SIMD3(x,height(x,z)+(ball ? p[2] : 0),z)
            let keys = ball ? SIMD2(repeating:Float(match.ball*33)) : SIMD2(p[3],p[4])
            let kit: Int? = ball ? 2 : i == 2 ? 1 : i < 2 ? 0 : nil
            current.append(Walker(id:-16*Int(row.id)-i,style:ball ? 0 : team[i],motion:0,
                                  companion:0,prop:0,travel:0,lady:false,scale:1,build:1,stride:1,
                                  gaze:simd_clamp(p[6],-0.92,0.92),point:point,heading:ball ? 0 : yaw+p[2],
                                  cycle:0,weight:p[5],speed:0,matchKeys:keys,kit:kit))
        }
    }

    // The bridge has sampled this display frame. Retain only the nearby
    // support points needed to keep each boot planted during stance.
    func publish(_ motions: UnsafeBufferPointer<OxfordMotion>, roads: RoadSurface, time: Float,
                 teams: [Fleet.Team?], height: (Float,Float) -> Float, draySeat: (OxfordMotion,Float) -> SIMD3<Float>) {
        current.removeAll(keepingCapacity: true)
        nextAnchors.removeAll(keepingCapacity: true)
        let crews = patterns.crews
        for berth in crews.fixed {
            let centre = SIMD3(berth.x,berth.y,berth.z)
            if simd_distance_squared(eye,centre) < 185*185 {
                steer(-berth.id,style:berth.style,at:centre,heading:berth.yaw + .pi/2,time:time,phase:berth.id)
            }
        }
        for motion in motions {
            let row = motion.pose
            let id = Int(row.id)
            var p: Walker
            if row.kind == OX_KIND_CRICKET {
                if simd_distance_squared(eye,row.position) < 300*300 { match(motion,height:height) }
                continue
            } else if row.kind == OX_KIND_DRAY && ox_casks(row.flags) != 0 && row.parent != 0 {
                let travel = Float(row.travel)/Float(OX_UNIT_MM)
                let style = Int(ox_dray_outfit(row.power))
                let suit = Int(ox_mate_outfit(row.controls))
                guard patterns.heads.indices.contains(style), patterns.heads.indices.contains(suit) else { continue }
                if ox_unloading(row.action) == 0 {
                    var mate = Walker(id:id,style:suit,motion:patterns.town.seated,companion:0,prop:0,
                                      travel:travel,lady:false,scale:1,build:1,stride:motion.stride,
                                      gaze:row.action == 0 ? motion.steer*0.32 : -0.38,
                                      point:draySeat(motion,-0.32),heading:motion.heading-surveyNorth,
                                      cycle:time*0.13,weight:0,speed:0)
                    mate.task = patterns.town.seated
                    mate.seated = true
                    current.append(mate)
                }
                let cycle = row.speed == 0 ? time/8.4+travel*0.23 : travel/(4*motion.stride)
                p = Walker(id:Int(row.parent),style:style,motion:patterns.town.cartHold,companion:0,prop:0,
                           travel:travel,lady:false,scale:1,build:1,stride:motion.stride,gaze:0,
                           point:draySeat(motion,0.32),heading:motion.heading-surveyNorth,cycle:cycle,
                           weight:motion.gaze,speed:0)
                p.task = row.speed == 0 ? patterns.town.waiting : patterns.town.driving
                p.gesture = cycle
                p.seated = true
                current.append(p)
                continue
            } else if row.kind == OX_KIND_BOAT {
                let index = id-Int(OX_ENTITY_BOAT)
                if crews.moving.indices.contains(index) && simd_distance_squared(eye,row.position) < 230*230 {
                    steer(id,style:crews.moving[index][0],at:row.position,heading:motion.heading-surveyNorth,
                          time:time,phase:371+index)
                }
                continue
            } else if row.kind == OX_KIND_TOW_HORSE {
                let index = Int(row.parent)-Int(OX_ENTITY_BOAT)
                guard crews.moving.indices.contains(index),simd_distance_squared(eye,row.position) < 230*230,
                      motions.contains(where:{ $0.pose.id == row.parent }) else { continue }
                let heading = motion.heading-surveyNorth
                let side: Float = ox_tow_side(row.flags) != 0 ? 1 : -1
                var point = row.position+yAxis(heading - .pi/2).act(SIMD3(crews.pace.x,0,side*crews.pace.y))
                point.y = height(point.x,point.z)
                let travel = Float(row.travel)/Float(OX_UNIT_MM), speed = Float(row.speed)/Float(OX_UNIT_MM)
                p = Walker(id:id,style:crews.moving[index][1],motion:Int(OX_GAIT_WALK),companion:0,prop:0,
                           travel:travel,lady:false,scale:1,build:1,stride:crews.stride,gaze:side*0.19,
                           point:point,heading:heading,cycle:travel/crews.stride,
                           weight:simd_smoothstep(0.035,0.41,speed),speed:speed)
            } else if row.kind == OX_KIND_PHOTOGRAPHER {
                // Between stops the case hangs from the right hand. At a
                // station the odometer is replaced by the tilt in mrad.
                let camera = patterns.camera
                let packed = row.flags != 0, moving = packed && row.speed != 0
                let travel = Float(row.travel)/Float(OX_UNIT_MM)
                let clip: Int, cycle: Float
                if packed {
                    clip = camera.clip+(moving ? 0 : 1)
                    cycle = travel/camera.stride
                } else {
                    guard let index = camera.pitches.firstIndex(of:row.travel) else { continue }
                    clip = camera.clip+2+index
                    cycle = Float(row.action)/(Float(OX_UNIT_HZ)*camera.period)
                }
                p = Walker(id:id, style:camera.style, motion:clip, companion:0, prop:packed ? 1 : 0,
                           travel:travel, lady:false, scale:1, build:1, stride:camera.stride, gaze:0,
                           point:row.position, heading:motion.heading-surveyNorth, cycle:cycle,
                           weight:moving ? 1 : 0, speed:Float(row.speed)/Float(OX_UNIT_MM))
            } else if row.kind == OX_KIND_RESIDENT && row.parent == 0 && ox_prop(row.flags) == 3 {
                // The wrapped order keeps both hands occupied while the
                // buyer waits. Only travelled distance advances the pose.
                let travel = Float(row.travel)/Float(OX_UNIT_MM)
                let stride = patterns.town.crateStride*motion.scale
                p = Walker(id:id, style:Int(motion.style), motion:patterns.town.clips[38], companion:0, prop:0,
                           travel:travel, lady:motion.dress != 0, scale:motion.scale, build:motion.build,
                           stride:stride, gaze:motion.gaze, point:row.position, heading:motion.heading-surveyNorth,
                           cycle:travel/stride, weight:1, speed:Float(row.speed)/Float(OX_UNIT_MM))
                p.townItem = 28-1
            } else if row.kind == OX_KIND_RESIDENT || row.kind == OX_KIND_TOWNSPERSON {
                let task = row.kind == OX_KIND_TOWNSPERSON ? Int(row.action & 255) : 0
                let seated = (16...18).contains(task) || task == 30 || task == 39
                let sipping = task == 16 || task == 19
                let fixed = task >= 16 && task != 26
                // The simulation fits residents on the street and indoors.
                // Only seated visitors use fixed IDs.
                let guest = id - Int(OX_ENTITY_TOWNSPERSON)
                let fitted = row.kind == OX_KIND_TOWNSPERSON && (200..<289).contains(guest)
                let scale: Float = fitted ? 1 : motion.scale
                var point = row.position, heading = motion.heading-surveyNorth
                let riding = row.parent != 0
                if riding {
                    guard let cab = motions.first(where: { $0.pose.id == row.parent }),
                          let team = teams[Int(ox_model(cab.pose.flags))] else { continue }
                    var seat = OxfordCamera()
                    ox_passenger(&seat,heading,team.facing,cab.heave,cab.pitch_spring,cab.roll_spring,
                                 cab.surge,cab.sway)
                    heading += team.facing
                    point += SIMD3(seat.x,seat.y+(1-scale)*patterns.town.seatHeight,seat.z)
                } else if seated { point.y += (1-scale)*0.467 }
                p = Walker(id:id, style:Int(motion.style), motion:Int(motion.clip),
                           companion:Int(ox_companion(row.flags)), prop:riding ? 0 : Int(ox_prop(row.flags)),
                           travel:Float(row.travel)/Float(OX_UNIT_MM), lady:motion.dress != 0,
                           scale:scale, build:fitted ? 1 : motion.build,
                           stride:motion.stride, gaze:sipping || riding ? 0 : motion.gaze,
                           point:point, heading:heading, cycle:motion.phase,
                           weight:fixed || riding ? 0 : motion.weight, speed:riding ? 0 : Float(row.speed)/Float(OX_UNIT_MM))
                if riding {
                    p.task = patterns.town.seated
                    p.seated = true
                } else if row.kind == OX_KIND_TOWNSPERSON {
                    let item = Int((row.action >> 8) & 255)
                    guard patterns.town.clips.indices.contains(task), item <= patterns.town.count else { continue }
                    p.task = patterns.town.clips[task]
                    p.seated = seated
                    p.speaking = task == 1 || task == 2 || task == 5 || task == 7 || task == 8 || task == 17 || task == 22
                    var gesture = Float(row.action >> 16)/65536
                    if task == 34 { gesture = 1-gesture }
                    if task == 41 && item == 32 { gesture = 65535.0/65536.0-gesture }
                    p.gesture = gesture
                    if item > 0 { p.townItem = item-1 }
                }
            } else { continue }
            if p.companion != 0 && simd_distance_squared(eye,p.point) < 55*55 {
                p.support(roads,patterns)
            }
            if !p.turning && p.weight > 0.45 && simd_distance_squared(eye,p.point) < 13*13 {
                let old = motion.continuous != 0 ? anchors[id] : nil
                p.left = Foot(p,old?.0 ?? Foot(),side:-1,length:p.stride)
                p.right = Foot(p,old?.1 ?? Foot(),side:1,length:p.stride)
                nextAnchors[id] = (p.left,p.right)
            }
            current.append(p)
        }
        swap(&anchors, &nextAnchors)
    }
}
