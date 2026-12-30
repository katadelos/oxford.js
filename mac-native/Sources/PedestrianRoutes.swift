import Foundation
import simd

typealias WalkPoint = SIMD2<Double>

extension SIMD2 where Scalar == Double {
    var walkRight: Self { Self(y, -x) }
    var walkLength: Double { simd_length(self) }
    var walkSquared: Double { simd_length_squared(self) }
    var walkBearing: Double { atan2(x, y) }
    func along(_ v: Self) -> Double { simd_dot(self, v) }
}

func walkAxis(_ angle: Double) -> WalkPoint { WalkPoint(sin(angle), cos(angle)) }
func walkClamp(_ x: Double, _ a: Double, _ b: Double) -> Double { min(b,max(a,x)) }
func walkEase(_ x: Double, _ a: Double, _ b: Double) -> Double {
    let t = walkClamp((x-a)/(b-a),0,1)
    return t*t*(3-2*t)
}

enum WalkUse: String, Decodable {
    case junction, walk, street, shopping, college, station, platform, home, service, promenade, arrival, lecture, meal, errand
}

struct WalkNode {
    let point: WalkPoint
    let width: Double
    var kind = WalkUse.walk, groups = false, demand = 0.0, first = -1
    var expected = 0, calls = 0, generation = 0, from = -1, arrival = -1
    var cost = 0.0, length = 0.0
}

struct WalkSample {
    var point: WalkPoint
    var heading, right: Double
    var axis: WalkPoint { walkAxis(heading) }
}

// A party shares the itinerary. Each person advances by projecting their
// own physical step onto the next few metres, even at a hairpin.
final class WalkRoute {
    struct Leg {
        let start, length, width, change, heading: Double
        let origin, axis: WalkPoint
    }
    let path: [Int], passages: [Int], destination: WalkUse
    let low, high: WalkPoint
    let length: Double
    private let legs: [Leg]
    private var cursor = 0

    init(_ path: [Int], _ nodes: [WalkNode], passages: [Int] = []) {
        self.path = path
        self.passages = passages
        destination = nodes[path.last!].kind
        var l = nodes[path[0]].point, h = l, d = 0.0, segments = [Leg]()
        segments.reserveCapacity(path.count-1)
        for i in 1..<path.count {
            let a = nodes[path[i-1]], b = nodes[path[i]]
            l = simd_min(l,b.point)
            h = simd_max(h,b.point)
            let delta = b.point-a.point, length = delta.walkLength
            if length < 0.01 { continue }
            segments.append(Leg(start:d,length:length,width:a.width,change:b.width-a.width,
                                heading:delta.walkBearing,origin:a.point,axis:delta/length))
            d += length
        }
        low = l
        high = h
        length = d
        legs = segments
    }

    private func locate(_ d: Double) -> Int {
        while cursor > 0 && d < legs[cursor].start { cursor -= 1 }
        while cursor+1 < legs.count && d >= legs[cursor+1].start { cursor += 1 }
        return cursor
    }

    func at(_ distance: Double) -> WalkSample {
        let d = walkClamp(distance,0,length)
        let leg = legs[locate(d)], s = d-leg.start
        return WalkSample(point:leg.origin+s*leg.axis,heading:leg.heading,
                          right:max(0, (leg.width+leg.change*s/leg.length)*0.5-0.14))
    }

    func project(_ point: WalkPoint, _ d: Double) -> Double {
        var best = Double.infinity, next = d
        for i in locate(max(0,d-0.65))..<legs.count {
            let leg = legs[i]
            if leg.start > d+3.5 { break }
            let delta = point-leg.origin, t = walkClamp(delta.along(leg.axis),0,leg.length)
            let advance = leg.start+t-d
            let cost = (delta-leg.axis*t).walkSquared + 0.012*advance*advance
            if cost < best { next = leg.start+t; best = cost }
        }
        return max(d,next)
    }
}

// Search in survey order. The tie-breaking order in errands.js matters
// because each booking changes the cost of subsequent journeys.
final class WalkGraph {
    struct Link {
        let to: Int
        var next: Int
        let length, cost, exposure: Double
        var booked: Int
    }
    var nodes = [WalkNode]()
    private(set) var links = [Link]()
    private var queue = [Int](), generation = 0
    var wet = false

    func install(_ vertices: [Float], _ edges: [Float], _ uses: [WalkUse]) {
        nodes.reserveCapacity(vertices.count/6)
        for k in stride(from:0,to:vertices.count,by:6) {
            let p = WalkPoint(Double(vertices[k]),Double(vertices[k+1]))
            // A seam between links has no land use and can never be a destination.
            let use = Int(vertices[k+3])
            nodes.append(WalkNode(point:p,width:Double(vertices[k+2]),kind:use < 0 ? .junction : uses[use],
                                  groups:vertices[k+4] != 0,demand:Double(vertices[k+5])))
        }
        links.reserveCapacity(edges.count/3*2)
        for k in stride(from:0,to:edges.count,by:3) {
            let i = Int(edges[k]), j = Int(edges[k+1]), a = nodes[i], b = nodes[j]
            let distance = (b.point-a.point).walkLength, exposed = Double(edges[k+2])
            let cost = distance*(1+0.09/max(0.3,a.width+b.width))+0.64*exposed
            let narrow = (a.width > 0 && a.width < 1.15) || (b.width > 0 && b.width < 1.15)
            links.append(Link(to:j,next:-1,length:distance,cost:cost,exposure:exposed,booked:narrow ? 0 : -1))
            links.append(Link(to:i,next:-1,length:distance,cost:cost,exposure:exposed,booked:narrow ? 0 : -1))
        }
        for k in links.indices.reversed() {
            let node = links[k ^ 1].to
            links[k].next = nodes[node].first
            nodes[node].first = k
        }
    }

    static func roll(_ x: Int, _ y: Int) -> Double {
        let a = UInt32(truncatingIfNeeded:x+7) &* 1_597_334_677
        let b = UInt32(truncatingIfNeeded:y+19) &* 3_812_015_801
        return Double(a ^ b)/4_294_967_296
    }

    func plan(_ start: Int, _ intent: WalkUse, _ seed: Int, previous: Int = -1,
              goal: Int? = nil, size: Int = 1) -> WalkRoute? {
        generation += 1
        let range = goal != nil ? 400 : 75+Self.roll(seed,start)*155
        var best = -Double.infinity, last = -1
        nodes[start].cost = 0
        nodes[start].length = 0
        nodes[start].from = -1
        nodes[start].generation = generation
        queue.removeAll(keepingCapacity:true)
        queue.append(start)
        while !queue.isEmpty {
            var k = 0, least = nodes[queue[0]].cost
            for i in 1..<queue.count where nodes[queue[i]].cost < least {
                k = i
                least = nodes[queue[i]].cost
            }
            let j = queue[k], q = nodes[j]
            queue.swapAt(k,queue.count-1)
            queue.removeLast()
            if j == goal { last = j; break }
            if goal == nil && q.length > 0.8 && q.kind != .junction && q.width > 0 {
                let match = q.kind == intent || (intent == .lecture && q.kind == .college)
                    || (intent == .meal && q.kind == .shopping) || (intent == .errand && q.kind == .service)
                var score = min(range,q.length)-0.35*abs(range-q.length)-(q.length <= 8 ? 130 : 0)
                score += wet && q.kind == .shopping ? 12 : 0
                score += (match ? 66 : 0)+Self.roll(j,seed)*35-(q.width < 0.4 ? 24 : 0)
                score -= 0.45*(q.cost-q.length)+18*Double(q.calls)
                if score > best { best = score; last = j }
            }
            var e = q.first
            while e >= 0 {
                let link = links[e], id = link.to, t = nodes[id]
                defer { e = link.next }
                let base = least+link.cost, seen = t.generation == generation
                if base > range+26 || seen && t.cost <= base { continue }
                let busy = goal != nil ? 0 : max(0,Double(t.expected+size)/(1+2*t.width)-1)
                let wait = link.booked >= 0 && goal == nil ? min(22,links[e ^ 1].booked*5+(size-1)*3) : 0
                let back = j == start && id == previous && links[q.first].next >= 0
                let cost = base+link.length*min(0.68,0.072*busy)+Double(wait)+(wet ? 0.48*link.exposure : 0)+(back ? 40 : 0)
                if cost > range+26 || seen && t.cost <= cost { continue }
                if !seen { queue.append(id) }
                nodes[id].cost = cost
                nodes[id].length = q.length+link.length
                nodes[id].generation = generation
                nodes[id].from = j
                nodes[id].arrival = e
            }
        }
        guard last >= 0 else { return nil }
        var path = [Int](), passages = [Int](), j = last
        while j >= 0 {
            let q = nodes[j]
            path.append(j)
            if q.from >= 0 && links[q.arrival].booked >= 0 { passages.append(q.arrival) }
            j = q.from
        }
        let route = WalkRoute(path.reversed(),nodes,passages:passages)
        guard route.length > 0 else { return nil }
        if goal == nil {
            for j in path { nodes[j].expected += size }
            for e in passages { links[e].booked += size }
            nodes[last].calls += 1
        }
        return route
    }

    func release(_ route: WalkRoute, size: Int) {
        for j in route.path { nodes[j].expected -= size }
        for e in route.passages { links[e].booked -= size }
        nodes[route.path.last!].calls -= 1
    }

    func arrival(_ from: WalkPoint, _ to: WalkPoint) -> WalkRoute? {
        func closest(_ point: WalkPoint, _ kind: WalkUse) -> Int? {
            var nearest: Int?, d = 11.0
            for (j,q) in nodes.enumerated() where q.kind == kind && q.first >= 0 {
                let length = (point-q.point).walkLength
                if length < d { nearest = j; d = length }
            }
            return nearest
        }
        guard let start = closest(from,.station), let goal = closest(to,.street) else { return nil }
        return plan(start,.arrival,0,goal:goal)
    }
}
