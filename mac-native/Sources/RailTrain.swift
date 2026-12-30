import Foundation
import simd

struct RailPose {
    let name: String
    let point: SIMD3<Float>
    let yaw, pitch, phase: Float
}

// Vehicle-local x is across the coach, z along the running line. The
// railmotor has an off-centre saloon, so rotate its offset on the grade.
final class RailBody {
    let name: String
    private let offset, pivot, length, datum: Double
    private(set) var point = SIMD3<Double>.zero
    private(set) var yaw = 0.0, pitch = 0.0
    private var c = 1.0, s = 0.0, cp = 1.0, sp = 0.0
    var lateral: SIMD3<Double> { SIMD3(c,0,-s) }

    init(_ name: String, offset: Double, pivot: Double, length: Double, datum: Double = 0) {
        self.name = name
        self.offset = offset
        self.pivot = pivot
        self.length = length
        self.datum = datum
    }
    static func formation(_ service: RailPlan.Service,_ layout: RailPlan.Layout) -> [RailBody] {
        let n = service.cars.count
        let base = "rail-"+service.number+"-"
        var parts = [RailBody]()
        if let motor = service.motor {
            parts.append(RailBody(base+"0",offset:motor.datum,pivot:motor.pivot,
                                  length:2*(motor.half+0.492),datum:motor.datum))
        } else {
            for i in 0..<n {
                let shift = (Double(i)+0.5-Double(n)/2)*layout.coachLength
                parts.append(RailBody(base+String(i),offset:shift,pivot:layout.bogieOffset,length:layout.coachLength))
            }
            parts.append(RailBody(base+String(n),offset:0,pivot:service.engine.pivot,length:service.engine.length))
        }
        return parts
    }
    func align(_ road: [SIMD4<Double>], _ position: Double) {
        let d = position+offset, p = road.railPoint(d-pivot), q = road.railPoint(d+pivot)
        let delta = q-p
        pitch = -atan2(delta.y,hypot(delta.x,delta.z))
        yaw = atan2(delta.x,delta.z)
        c = cos(yaw)
        s = sin(yaw)
        cp = cos(pitch)
        sp = sin(pitch)
        point = (p+q)*0.5 - SIMD3(s*cp,-sp,c*cp)*datum
    }
    func world(_ x: Double, _ y: Double, _ z: Double) -> SIMD3<Double> {
        let along = y*sp+z*cp
        return point + SIMD3(c*x+s*along,y*cp-z*sp,c*along-s*x)
    }
    func covers(_ x: Double, _ z: Double) -> Bool {
        let dx = x-point.x, dz = z-point.z
        return abs(c*dx-s*dz) < 1.59 && abs(s*dx+c*dz-datum) < length/2
    }
    func pose(_ suffix: String = "", _ phase: Double = 0) -> RailPose {
        RailPose(name:name+suffix,point:SIMD3<Float>(point),yaw:Float(yaw),pitch:Float(pitch),phase:Float(phase))
    }
}

final class RailTrain {
    struct Hinge {
        var open = false, amount = 0.0
        mutating func advance(_ dt: Double) {
            amount = railClamp(amount+(open ? 1 : -1)*dt*1.65)
        }
    }
    struct Motion {
        var leg = 0
        var s = 0.0, speed = 0.0, since = 0.0, remaining = 0.0, wait = 0.0, opening = 0.0
    }
    private struct Power {
        var s = 0.0, speed = 0.0, onLoop = false
    }
    let service: RailPlan.Service
    let layout: RailPlan.Layout
    private let profiles: [RailProfile]
    let count: Int
    let half, aisle: Double
    let bodies: [RailBody]
    let travellers = RailRiders()
    var player: RailPlayer?
    var outside: Bool { player?.outside == true }
    var ends = [Hinge(),Hinge()]
    var washrooms: [Hinge]
    var reversedSeats = Set<Int>()
    var range = Double.infinity, detailed = false
    var primary: RailChoice?, secondary: RailChoice?
    private(set) var motion = Motion()
    private(set) var point = SIMD3<Double>.zero
    private var power = Power(), radius = 0.0
    private var placed: Motion?, resolved: Motion?, locomotive: Power?
    private var gate = 0.0
    private var effects = [RailSound.Effect]()
    var fitting: RailSound.Effect?
    var gong: Bool { motor != nil && (player?.cab.map { $0.side == 0 } ?? (leg.dir < 0)) }
    var leg: RailPlan.Leg { service.legs[motion.leg] }
    var motor: RailPlan.Motor? { service.motor }
    var road: RailPlan.Trip { service.road(leg) }
    var available: Bool { motion.opening > 0.96 && motion.wait > 1.2 }

    init(service: RailPlan.Service, layout: RailPlan.Layout) {
        self.service = service
        self.layout = layout
        profiles = service.legs.map { RailProfile(service,$0) }
        let n = service.cars.count
        count = n
        half = Double(n)*layout.coachLength/2
        aisle = service.motor == nil ? layout.aisle : 0
        bodies = RailBody.formation(service,layout)
        washrooms = Array(repeating:Hinge(),count:service.motor == nil ? n*2 : 0)
    }

    // The detached tank follows the loop while its coaches stay put.
    private func enginePosition() -> Power {
        let s = motion.s, elapsed = motion.since, dir = leg.dir
        let offset = half+service.engine.length/2
        guard elapsed < leg.turn, let loop = road.loop else {
            return Power(s:s+dir*offset,speed:motion.speed)
        }
        func move(_ a: Double, _ b: Double, _ time: Double, _ span: Double, loop: Bool = false) -> Power {
            let t = time/span
            return Power(s:a+(b-a)*railEase(t),speed:(b-a)*6*t*(1-t)/span,onLoop:loop)
        }
        if elapsed < loop.clear {
            return move(s-dir*offset,s+(dir > 0 ? loop.low : loop.high),elapsed,loop.clear)
        }
        if elapsed < loop.clear+loop.pass {
            let length = loop.route.last!.w
            return move(dir > 0 ? 0 : length,dir > 0 ? length : 0,elapsed-loop.clear,loop.pass,loop:true)
        }
        return move(s+(dir > 0 ? loop.high : loop.low),s+dir*offset,elapsed-loop.clear-loop.pass,loop.couple)
    }
    private var engineTrack: [SIMD4<Double>] { power.onLoop ? road.loop!.route : road.knots }

    func advance(_ clock: Double) {
        let elapsed = railMod(clock-service.phase,service.period)
        let i = service.legs.firstIndex { $0.end > elapsed } ?? 0
        let leg = service.legs[i]
        let (s,speed) = profiles[i].position(leg,elapsed-leg.depart)
        let wait = max(0,leg.depart-elapsed), since = elapsed-leg.start
        let opening = railClamp(min(since,wait-0.25)*1.25)
        motion = Motion(leg:i,s:s,speed:speed,since:since,remaining:leg.end-elapsed,wait:wait,opening:opening)
        power = motor == nil ? enginePosition() : Power(s:s,speed:speed)
        point = road.knots.railPoint(s)
        radius = service.reach
        if since < leg.turn {
            radius = max(radius,simd_distance(engineTrack.railPoint(power.s),point)+service.engine.length/2+2)
        }
        detailed = false
    }

    private func resolve() {
        let changed = resolved?.leg != motion.leg
        if changed || resolved?.s != motion.s {
            for body in bodies.prefix(count) { body.align(road.knots,motion.s) }
            resolved = motion
        }
        if motor == nil && (changed || locomotive?.s != power.s || locomotive?.onLoop != power.onLoop) {
            bodies[count].align(engineTrack,power.s)
            locomotive = power
        }
    }
    func clear(_ x: Double, _ z: Double, ground: StreetGround) -> Bool {
        guard abs(x-point.x) <= radius && abs(z-point.z) <= radius else { return true }
        resolve()
        for body in bodies where body.covers(x,z) && abs(ground.height(x,z)-body.point.y) < 3.9 { return false }
        return true
    }
    func place(_ dt: Double, near: Bool, ground: StreetGround) {
        resolve()
        detailed = near
        effects.removeAll(keepingCapacity:true)
        if let previous = placed, previous.leg == motion.leg, motion.since >= previous.since {
            if motion.since-previous.since < 1 {
                let short = previous.wait > 1 && motion.wait <= 1
                if short || (previous.remaining > 11 && motion.remaining <= 11) {
                    effects.append(.signal(gong:motor != nil && leg.dir < 0,short:short))
                }
                if motor != nil && leg.dir < 0 {
                    if previous.remaining > 14 && motion.remaining <= 14 { effects.append(.bell(2)) }
                    if previous.wait > 2.6 && motion.wait <= 2.6 { effects.append(.bell(3)) }
                    if previous.wait > 0.17 && motion.wait <= 0.17 { effects.append(.bell(1)) }
                }
                if previous.since < leg.turn && motion.since >= leg.turn { effects.append(.buffer) }
                if (previous.wait > 1.76 && motion.wait <= 1.76) || (previous.wait > 0 && motion.wait == 0) {
                    effects.append(.release)
                }
                if previous.opening > 0.08 && motion.opening <= 0.08 { effects.append(.doors(open:false)) }
                if previous.opening < 0.94 && motion.opening >= 0.94 { effects.append(.doors(open:true)) }
            }
        } else {
            if placed != nil && motion.since < 1 { effects.append(.release) }
            for i in ends.indices { ends[i].open = false }
            travellers.arrive(leg.stop,since:motion.since,ground:ground)
        }
        placed = motion
        for i in washrooms.indices { washrooms[i].advance(dt) }
        for i in ends.indices {
            let was = ends[i].amount
            ends[i].advance(dt)
            if was != ends[i].amount { gate = railEase(ends[i].amount) }
        }
        if near { travellers.step(self,dt:dt) }
    }

    func appendPoses(to poses: inout [RailPose]) {
        resolve()
        let crank = power.s/(2 * .pi * service.radius)
        for (i,body) in bodies.enumerated() {
            guard detailed else { poses.append(body.pose("-far")); continue }
            poses.append(body.pose())
            if i == count {
                poses.append(body.pose("-gate",gate*0.5))
            } else {
                poses.append(body.pose("-doors",railEase(motion.opening)*leg.stop.side*0.25))
                if motor == nil {
                    poses.append(body.pose("-wash0",railEase(washrooms[i*2].amount)*0.5))
                    poses.append(body.pose("-wash1",railEase(washrooms[i*2+1].amount)*0.5))
                }
                if i == 0 { poses.append(body.pose("-end0",railEase(ends[0].amount)*0.5)) }
                if i == count-1 { poses.append(body.pose("-end1",railEase(ends[1].amount)*0.5)) }
            }
            if i == count || motor != nil { poses.append(body.pose("-rod",crank)) }
        }
    }

    func sound(manual: Bool) -> RailSound {
        let engine = bodies.last!
        if manual { effects.append(.signal(gong:gong,short:false)) }
        if let fitting { effects.append(fitting); self.fitting = nil }
        return RailSound(source:engine.name+(detailed ? "-rod" : "-far"),
                         position:SIMD3<Float>(engine.point),distance:Float(power.s),coachPosition:Float(motion.s),
                         motor:motor != nil,inside:player != nil && !outside && player?.cab == nil,
                         speed:Float(power.speed),pivot:Float(motor?.pivot ?? layout.bogieOffset),
                         datum:Float(motor?.datum ?? 0),effects:effects)
    }

    func centre(_ i: Int) -> Double { (Double(i)+0.5)*layout.coachLength-half }
    func index(_ z: Double) -> Int { min(count-1,max(0,Int(floor((z+half)/layout.coachLength)))) }

    // Blend both gangway ends, including the steering axis, on a bend.
    func carPoint(_ x: Double, _ y: Double, _ z: Double) -> (SIMD3<Double>,Double) {
        let i = index(z), u = z-centre(i), j = i+(u < 0 ? -1 : 1)
        let body = bodies[i], p = body.world(x,y,u), edge = layout.coachLength/2
        guard j >= 0 && j < count && abs(u) > edge-1 else { return (p,body.yaw) }
        let t = railEase(abs(u),edge-1,edge+1), adjacent = bodies[j]
        let q = adjacent.world(x,y,z-centre(j))
        let angle = body.yaw+(adjacent.yaw-body.yaw).remainder(dividingBy:2 * .pi)*t
        return (p+(q-p)*t,angle)
    }
}
