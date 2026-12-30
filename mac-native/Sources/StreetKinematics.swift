import Foundation
import simd

typealias StreetPoint = SIMD2<Double>

// The planner gives us the original (double precision) lane segments. Keep
// a cursor on each lane, as brake and steering probes usually share a bend.
final class StreetRoute {
    private(set) var length: Double
    func stop(at end: Double) { length = end }
    var pathPoints: [StreetPoint] {
        var line = [StreetPoint]()
        line.reserveCapacity(segments.count/6+1)
        for i in stride(from:0,to:segments.count,by:6) {
            if segments[i] >= length { break }
            line.append(StreetPoint(segments[i+1],segments[i+2]))
        }
        line.append(sample(length,loop:false).point)
        return line
    }
    private let segments: [Double]
    private var cursor = 0

    init(_ length: Double, _ data: [Double]) {
        self.length = length
        segments = data
    }

    func sample(_ distance: Double, loop: Bool = true) -> (point: StreetPoint, direction: StreetPoint) {
        var d = distance
        if loop && (d < 0 || d >= length) {
            d = d.truncatingRemainder(dividingBy: length)
            if d < 0 { d += length }
        }
        var i = cursor
        if d < segments[i] || i+6 < segments.count && d >= segments[i+6] {
            var steps = 0
            while i > 0 && d < segments[i] && steps < 6 { i -= 6; steps += 1 }
            while i+6 < segments.count && d >= segments[i+6] && steps < 6 { i += 6; steps += 1 }
            if d < segments[i] || i+6 < segments.count && d >= segments[i+6] {
                var lo = 0, hi = segments.count/6
                while hi-lo > 1 {
                    let mid = (hi+lo)/2
                    if segments[mid*6] > d { hi = mid } else { lo = mid }
                }
                i = lo*6
            }
            cursor = i
        }
        let unit = StreetPoint(segments[i+3],segments[i+4])
        return (StreetPoint(segments[i+1],segments[i+2])+unit*(d-segments[i]),unit)
    }
}

extension StreetRoute {
    // Share the immutable segments but leave the actual route's leader
    // intact. The line on the map stops at the passenger's destination.
    func pathPoints(through end: Double) -> [StreetPoint] {
        StreetRoute(end,segments).pathPoints
    }
}

// Separate discs for wheels, shafts, horse and nose. A single horse can
// pass through a narrower gap than a pair or the body following it.
final class StreetEnvelope {
    let axle, back, halfLength, halfWidth: Double
    let pair: Bool
    let discs: [StreetPoint]

    init(axle: Double = 0, pair: Bool = false, halfLength: Double = 0, halfWidth: Double = 0) {
        self.axle = axle
        self.back = axle == 0 ? 1.54 : 1.8
        self.pair = pair
        self.halfLength = halfLength
        self.halfWidth = halfWidth
        if halfLength != 0 {
            let radius = halfWidth-0.24+0.105, half = halfLength-0.26-radius+0.17
            discs = (-2...2).map { StreetPoint(1.45+half*Double($0)/2,radius) }
        } else {
            let rear = axle == 0 ? -0.48 : min(-0.59,axle)
            discs = [StreetPoint(rear,axle == 0 ? 1.07 : 1.09),
                     StreetPoint(axle == 0 ? 0.5 : (rear+1.38)/2,1.09),
                     StreetPoint(1.38,1.06),StreetPoint(2.36,pair ? 1.08 : 0.75),
                     StreetPoint(3.25,pair ? 1.09 : 0.68),
                     pair ? StreetPoint(3.78,0.92) : StreetPoint(4.08,0.56)]
        }
    }
}

struct StreetBody {
    var point: StreetPoint
    var unit: StreetPoint
    let rear, horse: StreetPoint
    let envelope: StreetEnvelope
    var unhitched: Bool
    var advance: Double = 0

    var x: Double { point.x }
    var z: Double { point.y }
    var u: Double { unit.x }
    var v: Double { unit.y }
    var normal: StreetPoint { StreetPoint(v,-u) }

    func gap(_ x: Double, _ z: Double) -> Double {
        let d = StreetPoint(x,z)-point, along = dot(d,unit), side = abs(dot(d,normal))
        if envelope.halfLength > 0 { return max(abs(along-1.45)-envelope.halfLength,side-envelope.halfWidth) }
        if envelope.pair { return max(abs(along-1.45)-3.25,side-1.32) }
        return min(max(-along-envelope.back,along-1.94,side-1.29),
                   max(1.9-along,along-(unhitched ? 3.64 : 4.7),side-0.72))
    }

    func covers(_ p: StreetPoint) -> Bool { gap(p.x,p.y) < 0 }

    func overlaps(_ b: StreetBody, _ margin: Double = 0) -> Bool {
        let delta = point-b.point, extent = 6.5+margin
        if length_squared(delta+1.45*(unit-b.unit)) > extent*extent { return false }
        let turn = dot(b.unit,normal)
        if abs(dot(delta,normal)-1.7*turn) > 2.18+margin+2.38*abs(turn) { return false }
        for disc in envelope.discs {
            let p = delta+unit*disc.x, radius = disc.y+margin
            let along = dot(p,b.unit)
            if along < -1.77-radius || along > 4.7+radius || abs(dot(p,b.normal)) > 1.09+radius { continue }
            for other in b.envelope.discs {
                let r = radius+other.y
                if length_squared(p-b.unit*other.x) < r*r { return true }
            }
        }
        return false
    }
}

struct StreetPass {
    var start: Double
    let span, shift, speed, pullOut, pullIn: Double
    let axis: StreetPoint
    var aside = false, withdrawing = false
}

func driverPace(_ pace: Double, _ target: Double, _ room: Double, _ dt: Double) -> Double {
    min(max(target,pace-1.8*dt),pace+1.16*dt,sqrt(3.6*max(0,room)))
}

final class StreetCart {
    let index: Int
    var id: Int
    var team = 0, motorRow = -1, model = 0
    var wheelbase = 0.0, track = 0.0
    var motor: Bool { motorRow >= 0 }
    var route: StreetRoute!
    var cabType: StreetCab.Model?
    var regularRound: (route: StreetRoute, start: Double, travel: Double, speed: Double, parked: Bool)?
    var home: Bool { regularRound != nil }
    var roundAnchor: (edge: Int, reverse: Bool)?
    var renewable: Bool { roundAnchor != nil }
    var envelope = StreetEnvelope()
    var body: StreetBody
    var live = false, hired = false, active = false, away = false, parked = false
    var backing = false, duty = false, leaving = false, unhitched = false
    var clearOfGate = 0.0, stopAt = 0.0, speed = 0.0, pace = 0.0, start = 0.0, travel = 0.0, odometer = 0.0
    var groundSpeed = 0.0
    var homeDistance: Double { (backing ? start : route.length-5)-travel }
    var overtake: StreetPass?
    var standing: Bool { parked || held > 4 && pace < 0.35 }
    var origin = StreetPoint.zero
    var neighbours: [Int] = []
    var moved: Bool { simd_abs(body.point-origin).max() > 8 }
    var waited = 0.0, held = 0.0, progress = Double.infinity, retreat = 0.0, passWait = 0.0
    var motorStop = false
    weak var yieldTo: StreetCart?

    // Pedestrians see the same turning axles as the other drivers.
    var rear: StreetPoint { body.rear }
    var horse: StreetPoint { body.horse }
    var y = 0.0, h = 0.0, crawl = 0.0, delay = 0.0, clearAt = 0.0, clearBy = 0.0
    var moving = false, junction = false, takingTurn = false
    var people: [StreetPoint] = []
    var yieldWalker: Int?
    var roadRoom = Double.infinity, stopForWalker = Double.infinity, walkerPace = Double.infinity
    var sweep: [StreetBody] = []
    var samples: Int { sweep.count-1 }
    private var braking: [StreetBody] = [], crossing: [StreetBody] = []

    init(_ i: Int) {
        index = i
        id = i
        body = StreetBody(point:.zero,unit:.init(0,1),rear:.zero,horse:.zero,envelope:envelope,unhitched:false)
    }

    func sample(_ offset: Double) -> (point: StreetPoint, direction: StreetPoint) {
        let d = travel+offset
        var pose = route.sample(start+(backing ? -d : d))
        if let pass = overtake {
            let run = d-pass.start
            let t = max(0,min(1,(run-2.91)/pass.pullOut,(pass.span-run)/pass.pullIn))
            pose.point += StreetPoint(-pass.axis.y,pass.axis.x)*(pass.shift*t*t*(3-2*t))
        }
        return pose
    }

    func pose(_ offset: Double = 0) -> StreetBody {
        let a = sample(offset+(motor ? 1.45-wheelbase/2 : 0))
        let b = sample(offset+(motor ? 1.45+wheelbase/2 : backing ? -2.91 : 2.91))
        let d = b.point-a.point, unit = length_squared(d) > 0 ? normalize(d) : a.direction
        let p = motor ? (a.point+b.point)*0.5-unit*1.45 : a.point
        return StreetBody(point:p,unit:unit,rear:a.point,horse:b.point,envelope:envelope,unhitched:unhitched,advance:offset)
    }

    func invalidate() {
        braking.removeAll(keepingCapacity:true)
        crossing.removeAll(keepingCapacity:true)
    }

    func brakeSample(_ i: Int, _ d: Double) -> StreetBody {
        if i < braking.count { return braking[i] }
        let b = pose(d)
        if i == braking.count { braking.append(b) }
        return b
    }

    func crossingSample(_ i: Int) -> StreetBody {
        while crossing.count <= i { crossing.append(pose(Double(crossing.count+1)*0.8)) }
        return crossing[i]
    }

    func project(_ stop: Double, _ limit: Double) {
        sweep.removeAll(keepingCapacity:true)
        body.advance = 0
        sweep.append(body)
        var d = 0.0, v = pace
        let room = min(roadRoom,stop), target = min(overtake?.speed ?? speed,limit)
        for _ in 1...22 {
            let next = driverPace(v,target,room-d,0.2), step = min(room-d,(v+next)*0.1)
            if step < 0.0001 { break }
            v = next
            d += step
            sweep.append(pose(d))
        }
    }

    func at(_ seconds: Double) -> StreetBody {
        let index = max(0,seconds/0.2)
        if index >= Double(samples) { return sweep.last ?? body }
        let i = Int(index), fraction = index-Double(i)
        var a = sweep[i]
        if fraction > 0 {
            let b = sweep[i+1]
            a.point += fraction*(b.point-a.point)
            a.unit = normalize(a.unit+fraction*(b.unit-a.unit))
            a.advance += fraction*(b.advance-a.advance)
        }
        return a
    }
}
