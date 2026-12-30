import Foundation
import simd

// World metres and seconds stay in Double until publication. A centimetre
// at the far end of the line matters when stepping across a platform sill.
func railClamp(_ x: Double, _ a: Double = 0, _ b: Double = 1) -> Double { min(b, max(a, x)) }
func railEase(_ x: Double, _ a: Double = 0, _ b: Double = 1) -> Double {
    let t = railClamp((x-a)/(b-a))
    return t*t*(3-2*t)
}
func railMod(_ x: Double, _ period: Double) -> Double { x-period*floor(x/period) }

struct RailPlan: Decodable {
    let layout: Layout
    let services: [Service]
    let gates: [RailCrossing]

    struct Layout: Decodable {
        let aisle, coachFloor, zLookout, coachLength, bogieOffset, stride, trackOffset: Double
        let bays, lavatoryZ: [Double]
    }
    struct Service: Decodable {
        let kind, number, origin: String
        let speed, period, phase, reach, radius: Double
        let out, back: Trip
        let legs: [Leg]
        let cars: [Car]
        let cabs: [Cab]
        let engine: Engine
        let motor: Motor?
        func road(_ leg: Leg) -> Trip { leg.dir > 0 ? out : back }
    }
    struct Engine: Decodable { let length, pivot: Double }
    struct Cab: Decodable { let x, z, floor: Double }
    struct Car: Decodable {
        let doorZ, bays, firstClass: [Double]
        let brake: Bool
    }
    struct Motor: Decodable {
        struct Seat: Decodable { let x, z, forward: Double; let turn: Bool }
        struct Bench: Decodable { let a, b: Double }
        struct Traveller: Decodable { let x, z, yaw: Double }
        struct Place: Decodable { let x, z: Double }
        let half, datum, pivot, front, rear, luggage, width, entry: Double
        let seats: [Seat]
        let benches: [Bench]
        let occupied: [Traveller]
        let exchange: Place
    }
    struct Stop: Decodable {
        let name: String
        let s, angle, x, y, z, side: Double
        func local(_ px: Double, _ pz: Double) -> SIMD2<Double> {
            let c = cos(angle), s = sin(angle)
            return SIMD2((px-x)*c-(pz-z)*s, (px-x)*s+(pz-z)*c)
        }
        func platform(_ u: Double, _ v: Double) -> SIMD2<Double> {
            let c = cos(angle), s = sin(angle)
            return SIMD2(x+c*u+s*v,z-s*u+c*v)
        }
    }
    struct Leg: Decodable {
        let stop, next: Stop
        let via, destination: String
        let dir, start, depart, end, turn: Double
    }
    struct Trip: Decodable {
        let knots: [SIMD4<Double>]
        let loop: Loop?
        struct Loop: Decodable {
            let route: [SIMD4<Double>]
            let low, high, clear, pass, couple: Double
        }
    }
    func validate() throws {
        func valid(_ track: [SIMD4<Double>]) -> Bool {
            track.count >= 2 && zip(track,track.dropFirst()).allSatisfy { $0.w < $1.w }
        }
        guard !services.isEmpty, layout.bays.count == 8, layout.lavatoryZ.count == 2,
              layout.coachLength > 0, layout.stride > 0,
              services.allSatisfy({ s in
                  s.period > 0 && s.radius > 0 && !s.legs.isEmpty && !s.cars.isEmpty &&
                  s.cabs.count == (s.motor == nil ? 1 : 2) &&
                  s.cars.allSatisfy { !$0.doorZ.isEmpty } &&
                  s.legs.allSatisfy { $0.end > $0.depart && $0.dir*($0.next.s-$0.stop.s) > 0 } &&
                  [s.out,s.back].allSatisfy { valid($0.knots) && ($0.loop.map { valid($0.route) } ?? true) }
              }) else { throw CocoaError(.fileReadCorruptFile) }
    }
}

extension Array where Element == SIMD4<Double> {
    // Carry on along the final chord for a bogie beyond a terminal stop.
    func railPoint(_ s: Double) -> SIMD3<Double> {
        var i = 0, j = count-1
        while j-i > 1 {
            let m = (i+j)/2
            if self[m].w > s { j = m } else { i = m }
        }
        let p = self[i], q = self[j]
        let v = p + (q-p)*((s-p.w)/(q.w-p.w))
        return SIMD3(v.x,v.y,v.z)
    }
}

// Compute a continuous acceleration profile once per leg. Limit power
// uphill, lateral acceleration on curves and braking into the next stop.
struct RailProfile {
    private let step: Double
    private let times, speeds: [Double]

    init(_ train: RailPlan.Service, _ leg: RailPlan.Leg) {
        let track = train.road(leg).knots, distance = leg.next.s-leg.stop.s
        let n = Int(ceil(abs(distance)/10))
        step = distance/Double(n)
        let d = abs(step), power = train.motor == nil ? 0.38 : 0.48
        var speeds = [Double](repeating:0,count:n+1), times = speeds, slope = speeds
        var p = track.railPoint(leg.stop.s), q = track.railPoint(leg.stop.s+step)
        for i in 1...n {
            let r = track.railPoint(leg.stop.s+Double(i+1)*step)
            slope[i] = 9.81*(q.y-p.y)/d
            if i < n {
                let bend = hypot(r.x+p.x-2*q.x,r.z+p.z-2*q.z)
                let limit = sqrt(0.75*d*d/bend)
                speeds[i] = min(train.speed,limit,sqrt(speeds[i-1]*speeds[i-1]+2*d*(power-slope[i])))
            }
            p = q
            q = r
        }
        for i in stride(from:n-1,through:1,by:-1) {
            speeds[i] = min(speeds[i],sqrt(speeds[i+1]*speeds[i+1]+2*d*(0.62+slope[i+1])))
        }
        for i in 1...n { times[i] = times[i-1]+2*d/(speeds[i-1]+speeds[i]) }
        self.speeds = speeds
        self.times = times
    }

    func position(_ leg: RailPlan.Leg, _ elapsed: Double) -> (Double, Double) {
        if elapsed <= 0 { return (leg.stop.s,0) }
        var i = 0, j = times.count-1
        while j-i > 1 {
            let m = (i+j)/2
            if times[m] <= elapsed { i = m } else { j = m }
        }
        let dt = elapsed-times[i], v = speeds[i], a = (speeds[j]-v)/(times[j]-times[i])
        return (leg.stop.s+Double(i)*step+leg.dir*dt*(v+0.5*a*dt),leg.dir*(v+a*dt))
    }
}

// Keep the road closed through successive trains until the last tail
// clears. An approaching train must wait if a horse or walker remains.
final class RailCrossing: Decodable {
    struct Event: Decodable {
        let enter, span, period: Double
        let destination: String
    }
    let id: String
    let x, z, width, reach, c, s, head, deck, warning: Double
    let foot, station: Bool
    let events: [Event]
    enum CodingKeys: CodingKey {
        case id, x, z, width, reach, c, s, head, deck, warning, foot, station, events
    }
    var walkBusy = false, cartBusy = false
    private(set) var jump = 0
    private(set) var stopping = false, opening = false, passed = false
    private(set) var due = Double.infinity, destination = ""
    private var progress = 0.0
    var closed: Bool { progress > 0 }
    var amount: Double { railEase(progress) }
    var holdsTrain: Bool { stopping && due > 0 && due < 7 && progress < 1 }
    var name: String { "gate-"+id }
    func local(_ point: SIMD2<Double>) -> SIMD2<Double> {
        let u = point.x-x, v = point.y-z
        return SIMD2(u*c+v*s,v*c-u*s)
    }
    func near(_ point: SIMD2<Double>) -> Bool {
        guard abs(point.x-x) <= 35, abs(point.y-z) <= 35 else { return false }
        let p = local(point)
        return abs(p.x) < reach+19 && abs(p.y) < width/2+2.5
    }
    func contains(_ point: SIMD2<Double>) -> Bool {
        let p = local(point)
        return abs(p.x) < reach+0.56 && abs(p.y) < width/2+0.68
    }
    func clear(_ point: SIMD2<Double>, from: SIMD2<Double>?) -> Bool {
        if stopping && contains(point) && (closed || from.map(contains) != true) { return false }
        if foot { return true }
        let p = local(point), along = reach-abs(p.x), across = width/2-abs(p.y)
        return hypot(along,across) > 0.38 && !(along > 0 && along < width/2+0.22 && abs(across) < 0.33)
    }
    func advance(_ clock: Double, dt: Double, walker: SIMD2<Double>?, skipping: Bool) {
        due = .infinity
        var shut = false
        for event in events {
            let ahead = railMod(event.enter-clock,event.period)
            let active = ahead-event.period+event.span+1.5 > 0
            let when = active ? ahead-event.period : ahead
            if when < due {
                due = when
                destination = event.destination
                passed = due+event.span <= 0
            }
            if active || ahead <= warning { shut = true }
        }
        if skipping {
            jump += 1
            progress = shut ? 1 : 0
        } else if !shut {
            progress = max(0,progress-dt/4)
        } else if stopping && !walkBusy && !cartBusy && walker.map(contains) != true {
            progress = min(1,progress+dt/4)
        }
        opening = !shut && closed
        stopping = shut || closed
        cartBusy = false
        walkBusy = false
    }
}
