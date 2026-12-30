import Foundation
import simd

// The same graph and live queue prices serve regular rounds, dispatch,
// booked fares and the empty driver's journey home.
extension StreetTraffic {
    struct Stop {
        let point: StreetPoint
        let width: Double
        let road: Int
    }

    private struct Charge {
        let at, delay: Double
        let forward: Bool
    }

    func nearestRoad(_ p: StreetPoint, pickup: Bool, on graph: StreetNetwork, direction: StreetPoint? = nil) -> Stop? {
        let edges = graph.edges
        var best = Double.infinity, found: Stop?
        func consider(_ i: Int) {
            let e = edges[i], t = e.project(p), q = e.a+t*e.delta
            // A narrow side street can have the closest centreline.
            if let direction, abs(dot(e.delta,direction)) < 0.85*e.length { return }
            let width = e.width(t), d = distance(p,q)
            let gap = d-width/2, score = max(0,gap)+0.01*d
            if score < best && (!pickup || gap <= 3) {
                best = score
                found = Stop(point:q,width:width,road:i)
            }
        }
        let key = Int(floor(p.x/64))+65536*Int(floor(p.y/64))
        for index in graph.roads[key] ?? [] { consider(Int(index)) }
        // The index reaches three metres beyond every kerb. Further
        // edges can only win when even the best local score exceeds 3.
        if !pickup && best > 3 {
            best = .infinity
            for i in edges.indices { consider(i) }
        }
        return found
    }

    private func delay(_ c: StreetCart) -> Double {
        let slow = 1-c.pace/2.8
        return 40*slow*slow+min(150,max(0,c.held-6)*3)
    }

    // Count each driver only once in this lane, even on a hairpin.
    private func waiting(_ c: StreetCart, until end: Double,
                         sample: (Double)->(StreetPoint,StreetPoint)) -> Double {
        var cost = 0.0, ahead = [(StreetPoint,StreetPoint)]()
        for other in fleet where other.live && other !== c && !other.parked && !other.away &&
            other.pace <= 1.7 && distance_squared(other.body.point,c.body.point) <= 25600 {
            if ahead.isEmpty {
                for d in stride(from:9.0,to:min(155,end),by:3) { ahead.append(sample(d)) }
            }
            let body = other.body
            if ahead.contains(where:{ distance_squared($0.0,body.point) < 2.6*2.6 && dot(body.unit,$0.1) > 0.7 }) {
                cost += delay(other)
            }
        }
        return cost
    }

    private func prices(_ driver: StreetCart?, on graph: StreetNetwork) -> [Int:[Charge]] {
        var prices = [Int:[Charge]]()
        for c in fleet where c.live && c !== driver && !c.parked && !c.away && c.pace < 2.8 {
            guard let p = nearestRoad(c.body.point,pickup:true,on:graph),
                  distance(p.point,c.body.point) <= p.width/2 else { continue }
            let e = graph.edges[p.road]
            let along = dot(c.body.unit,normalize(e.delta))
            if abs(along) < 0.7 { continue }
            prices[p.road,default:[]].append(Charge(at:e.project(p.point),delay:4+delay(c),forward:along>0))
        }
        return prices
    }

    private struct Leg {
        var cost = Double.infinity
        var origin = -1
        var first = 0.0, last = 0.0
    }

    // Dijkstra with partial edges on both ends. Maintain the survey's
    // visit order for ties, even when a pending node gets a cheaper path.
    private func trip(_ from: Stop,_ to: Stop,_ driver: StreetCart?, on graph: StreetNetwork) -> [SectionPoint] {
        let queues = prices(driver,on:graph), edges = graph.edges, nodes = graph.nodes
        let start = nodes.count, end = start+1
        var legs = [Leg](repeating:Leg(),count:end+1), pending = [Int]()
        legs[start].cost = 0
        func visit(_ i: Int,_ j: Int,_ road: Int) {
            let e = edges[road]
            let a = i == start ? e.project(from.point) : i == e.from ? 0.0 : 1.0
            let b = j == end ? e.project(to.point) : j == e.from ? 0.0 : 1.0
            var cost = legs[i].cost+abs(b-a)*e.cost
            if let teams = queues[road] {
                for team in teams where team.forward == (b>a) && team.at >= min(a,b) && team.at <= max(a,b) {
                    cost += team.delay
                }
            }
            if cost >= legs[j].cost { return }
            if legs[j].origin < 0 { pending.append(j) }
            legs[j] = Leg(cost:cost,origin:i,first:e.width(a),last:e.width(b))
        }
        let first = edges[from.road], last = edges[to.road]
        if from.road == to.road { visit(start,end,from.road) }
        visit(start,first.from,from.road)
        visit(start,first.to,from.road)
        while !pending.isEmpty {
            var best = 0
            for k in 1..<pending.count where legs[pending[k]].cost < legs[pending[best]].cost { best = k }
            let p = pending.remove(at:best)
            if p == end { break }
            if p == last.from || p == last.to { visit(p,end,to.road) }
            for index in nodes[p].links {
                let e = edges[index]
                visit(p,p == e.from ? e.to : e.from,index)
            }
        }
        guard legs[end].origin >= 0 else { return [] }
        var route = [SectionPoint(to.point,to.width)]
        var q = end
        while legs[q].origin != start {
            let i = legs[q].origin, p = nodes[i].point
            if distance(p,to.point) > 0.2 && distance(p,from.point) > 0.2 {
                route.append(SectionPoint(p,min(legs[q].first,legs[i].last)))
            }
            q = i
        }
        route.append(SectionPoint(from.point,from.width))
        return corners(route.reversed())
    }

    private struct SectionPoint {
        let p: StreetPoint
        let width: Double
        init(_ p: StreetPoint,_ width: Double) { self.p = p; self.width = width }
    }

    // Resolve short survey links as one turn. Trim both tangent lengths
    // so a bend on the inside lane can't fold back at the next corner.
    private func corners(_ route: [SectionPoint]) -> [SectionPoint] {
        func straight(_ a: StreetPoint,_ b: StreetPoint,_ c: StreetPoint) -> Bool {
            dot(b-a,c-b) > 0.94*distance(a,b)*distance(b,c)
        }
        var points = [route[0]], out = [SectionPoint]()
        for i in 1..<(route.count-1) {
            let p = route[i].p, a = points.last!.p
            if distance(p,route.last!.p) <= 4.5 { continue }
            if distance(p,a) <= 4.5 {
                if points.count > 1 && !straight(points[points.count-2].p,a,p) { continue }
                if !straight(a,p,route[i+1].p) {
                    if points.count == 1 { continue }
                    points.removeLast()
                }
            }
            points.append(route[i])
        }
        points.append(route.last!)
        out.append(points[0])
        for i in 1..<(points.count-1) {
            let a = points[i-1].p, b = points[i].p, c = points[i+1].p
            let dx = b-a, dy = c-b, width = points[i].width
            let turn = atan2(dx.x*dy.y-dx.y*dy.x,dot(dx,dy))
            if abs(turn) < 0.14 { out.append(points[i]); continue }
            let heading = atan2(dx.y,dx.x), d = length(dx)
            let trim = min(8,width*0.83,d*0.45,length(dy)*0.45)
            let radius = trim/tan(turn/2)
            let centre = b-(trim/d)*dx+radius*StreetPoint(-dx.y,dx.x)/d
            let steps = max(2,Int(ceil(abs(turn)/0.3)))
            for j in 0...steps {
                let angle = heading+turn*Double(j)/Double(steps)
                let point = centre+radius*StreetPoint(sin(angle),-cos(angle))
                out.append(SectionPoint(point,min(width,3+abs(radius))))
            }
        }
        out.append(points.last!)
        return out
    }

    private struct Gap {
        var lo, hi: Double
        init(_ lo: Double,_ hi: Double) { self.lo = lo; self.hi = hi }
        func closest(_ d: Double) -> Double { max(lo,min(hi,d)) }
    }

    private struct Section {
        let point, normal: StreetPoint
        let at, inner, outer: Double
        var gaps: [Gap]
        var lane: Gap { Gap(min(inner,outer),outer) }
        func approach(_ p: StreetPoint) -> Double { dot(point-p,normal) }
    }

    // Survey both directions together for a round. A diversion only
    // needs the outbound lane. Keep both gaps at a tree or traffic island.
    private func corridor(_ line: [SectionPoint], round: Bool = false) -> (out:[Section], back:[Section]) {
        var normals = [StreetPoint](), out = [Section](), back = [Section]()
        for i in 1..<line.count {
            let d = line[i].p-line[i-1].p
            normals.append(StreetPoint(-d.y,d.x)/length(d))
        }
        func mitre(_ i: Int) -> StreetPoint {
            let a = normals[max(0,i-1)], b = normals[min(i,normals.count-1)]
            return (a+b)/max(0.85,1+a.x*b.x+a.y*b.y)
        }
        var at = 0.0
        for i in 1..<line.count {
            let a = line[i-1], b = line[i], delta = b.p-a.p
            let l = length(delta), widest = max(a.width,b.width)
            let n = max(1,Int(ceil(l/(widest > 12 ? 0.68 : widest > 7.5 ? 3 : 12))))
            let normal = mitre(i-1), turn = mitre(i)-normal
            for j in (i == 1 ? 0 : 1)...n {
                let t = Double(j)/Double(n), p = a.p+t*delta, u = normal+t*turn
                let radius = (a.width+t*(b.width-a.width))/2
                let outer = radius < 2.4 ? max(0,radius-1.08) : max(1.32,radius-1.55)
                let rank = distance_squared(p,StreetPoint(shelter.x,shelter.y)) < 42*42
                let inner = rank ? shelter.z : min(2,max(1.4,radius*0.42))
                let middle = radius > 6 && !drivable(p) ? 1.5 : inner
                func section(_ axis: StreetPoint) -> Section {
                    var gaps = [Gap]()
                    if radius > 6 {
                        var start = middle
                        for d in stride(from:0.5,through:outer+1.3,by:0.5) where !drivable(p-axis*d) {
                            if d-1.5 >= start { gaps.append(Gap(start,d-1.5)) }
                            start = d+1.5
                        }
                        if start <= outer { gaps.append(Gap(start,outer)) }
                    } else if outer > inner {
                        var hi = outer
                        while hi > inner && !drivable(p-axis*(hi+1.2)) { hi -= 0.25 }
                        if hi < outer { gaps.append(Gap(inner,max(inner,hi))) }
                    }
                    return Section(point:p,normal:axis,at:at+t*l,inner:inner,outer:outer,gaps:gaps)
                }
                out.append(section(u))
                if round { back.append(section(-u)) }
            }
            at += l
        }
        narrow(&out)
        if round { narrow(&back) }
        return (out,back)
    }

    // A gap at a tree may close before we can steer around its far side.
    private func narrow(_ sections: inout [Section]) {
        for i in stride(from:sections.count-2,through:0,by:-1) where !sections[i].gaps.isEmpty {
            let a = sections[i], b = sections[i+1], reach = 0.31*(b.at-a.at)
            let next = b.gaps.isEmpty ? [b.lane] : b.gaps
            var gaps = [Gap]()
            for g in a.gaps {
                for q in next {
                    let x = max(g.lo,q.lo-reach), y = min(g.hi,q.hi+reach)
                    if x > y { continue }
                    if let last = gaps.last, last.hi >= x { gaps[gaps.count-1].hi = y }
                    else { gaps.append(Gap(x,y)) }
                }
            }
            if !gaps.isEmpty { sections[i].gaps = gaps }
        }
    }

    private func lane(_ sections: [Section],_ seed: Double, from origin: StreetPoint? = nil,
                      to destination: StreetPoint? = nil, returning: Bool = false) -> [StreetPoint] {
        let first = sections[0], last = sections.last!
        let start = origin.map(first.approach) ?? 1.85, end = destination.map(last.approach) ?? 1.85
        let preference = seed*0.61803399+(returning ? 0.21 : -0.21)
        var shift = start, previous = 0.0, offsets = [Double](), bounds = [Gap]()
        offsets.reserveCapacity(sections.count)
        bounds.reserveCapacity(sections.count)
        for q in sections {
            let spread = min(0.96,max(0.035,preference-floor(preference)+0.13*sin(q.at/45+seed)))
            let target = q.inner+spread*(q.outer-q.inner)
            let depart = 0.26*q.at, arrive = 0.26*(last.at-q.at)
            let aim = max(start-depart,end-arrive,min(target,start+depart,end+arrive))
            let reach = 0.31*(q.at-previous)
            previous = q.at
            var best = Double.infinity, gap = q.lane
            for candidate in q.gaps {
                let d = candidate.closest(aim)
                let cost = abs(d-aim)+10*max(0,abs(d-shift)-reach)
                if cost < best { gap = candidate; best = cost }
            }
            shift = gap.closest(aim)
            offsets.append(shift)
            bounds.append(gap)
        }
        for step in [1,-1] {
            var i = step == 1 ? 1 : sections.count-2
            while i >= 0 && i < sections.count {
                let j = i-step, reach = 0.31*abs(sections[i].at-sections[j].at)
                let lo = min(bounds[i].hi,max(bounds[i].lo,bounds[j].lo-reach))
                let hi = max(lo,min(bounds[i].hi,bounds[j].hi+reach))
                bounds[i] = Gap(lo,hi)
                offsets[i] = bounds[i].closest(offsets[i])
                i += step
            }
        }
        for _ in 0..<5 {
            for i in 1..<(offsets.count-1) {
                let d = (offsets[i-1]+2*offsets[i]+offsets[i+1])/4
                offsets[i] = bounds[i].closest(d)
            }
        }
        return sections.indices.map { sections[$0].point-offsets[$0]*sections[$0].normal }
    }

    private func followGates(_ points: inout [StreetPoint]) {
        for gate in gates {
            let centre = StreetPoint(gate.x,gate.z), end = gate.reach+2.5
            func inside(_ p: StreetPoint) -> Bool {
                if abs(p.x-gate.x) > end+6 || abs(p.y-gate.z) > end+6 { return false }
                let q = gate.local(p)
                return abs(q.x) < end && abs(q.y) < gate.width/2+1
            }
            guard let i = points.firstIndex(where:inside), i > 0 else { continue }
            var j = i+1
            while j < points.count && inside(points[j]) { j += 1 }
            if j == points.count { continue }
            let from = gate.local(points[i-1]).x, to = gate.local(points[j]).x
            if from*to >= 0 { continue }
            let side = to < 0 ? -1.0 : 1.0, offset = min(1.58,gate.width/2-1.97)
            func post(_ d: Double) -> StreetPoint {
                centre+side*StreetPoint(d*gate.c+offset*gate.s,d*gate.s-offset*gate.c)
            }
            points.replaceSubrange(i..<j,with:[post(-end),post(end)])
        }
    }

    private func blend(_ value: Double,_ span: Double) -> Double {
        let t = min(1,max(0,value/span))
        return t*t*(3-2*t)
    }

    func cabRoute(_ from: Stop, _ to: Stop, driver: StreetCart, seed: Int,
                  departing: (point: StreetPoint, direction: StreetPoint)? = nil,
                  destination: StreetPoint) -> StreetRoute? {
        let line = trip(from,to,driver,on:cabs)
        guard line.count >= 2 else { return nil }
        var length = 0.0
        for i in 1..<line.count {
            let d = distance(line[i-1].p,line[i].p)
            if d >= 0.01 { length += d }
        }
        guard length >= 5 else { return nil }
        var points = lane(corridor(line).out,Double(seed),from:departing?.point,to:destination)
        followGates(&points)
        // A dispatched cab joins the fitted lane out of sight. A driver
        // already in view must keep the pose at the kerb through the turn.
        guard let (origin,axis) = departing else {
            let end = points.last!, tail = end-points[points.count-2]
            guard length_squared(tail) > 0 else { return nil }
            points.append(end+tail*(5/simd_length(tail)))
            return StreetRoute(line:points)
        }
        guard let route = StreetRoute(line:points) else { return nil }
        let first = route.sample(0)
        let reverse = dot(axis,first.direction) < -0.45
        let horse = origin+axis*2.91
        var start = [origin,horse]
        if reverse {
            let across = StreetPoint(-axis.y,axis.x)
            let radius = min(5,max(1.88,dot(first.point-origin,across)/2))
            for i in 1...10 {
                let a = Double(i)*Double.pi/10
                start.append(horse+axis*(2.1*sin(a))+across*(radius*(1-cos(a))))
            }
        }
        // Preserve the first axle-to-horse span while easing onto the
        // new lane. The same 5 m lead beyond the stop carries the horse.
        let base = reverse ? start[11] : origin, heading = reverse ? -axis : axis
        for i in stride(from:3.0,to:route.length,by:1.5) {
            let p = route.sample(i).point, t = blend(i,8)
            start.append((base+heading*i)*(1-t)+p*t)
        }
        let end = points.last!, tail = end-start.last!
        guard length_squared(tail) > 0 else { return nil }
        start.append(end)
        start.append(end+tail*(5/simd_length(tail)))
        return StreetRoute(line:start)
    }

    func reconsider(_ c: StreetCart) {
        guard c.live, c.cabType != nil, !c.duty, !c.home, !c.parked, !c.away, c.overtake == nil else { return }
        let destination = c.hired ? fare.goal?.address : nil
        let range = c.hired ? (destination == nil ? min(240,remaining-10) : remaining) : 240
        guard range >= 45 else { return }
        let cost = waiting(c,until:range,sample:c.sample)
        guard cost >= 12 else { return }
        let origin = c.sample(0).point, target = destination?.point ?? c.sample(range).point
        guard let from = nearestRoad(origin,pickup:false,on:cabs),
              let to = destination?.stop ?? nearestRoad(target,pickup:false,on:cabs),
              let route = cabRoute(from,to,driver:c,seed:c.id,departing:(origin,c.body.unit),destination:target) else { return }
        let stop = route.length-5
        guard stop+8 < range+cost else { return }
        // Reject a wrong turn or jump before pricing other drivers on
        // the candidate lane. No rejected route changes the live round.
        for d in [4.0,7,10] where distance(route.sample(d).point,c.sample(d).point) > 1 { return }
        let wait = waiting(c,until:stop) { route.sample($0) }
        guard stop+wait+8 < range+cost else { return }
        if destination != nil, let goal = fare.goal {
            // A booked address need not rejoin the original street.
            goal.route = route
            goal.length = safeEnd(route)
            fare.end = goal.length
            c.route = route
        } else {
            guard stop >= 30, distance(route.sample(stop-10).point,c.sample(range-10).point) <= 1.8,
                  distance(route.sample(stop).point,target) <= 1.8 else { return }
            var line = [StreetPoint]()
            for d in stride(from:0.0,to:stop-0.1,by:1.5) {
                let q = route.sample(d).point
                if d < stop-10 { line.append(q); continue }
                let r = c.sample(range-stop+d).point
                line.append(q+(r-q)*blend(d-(stop-10),10))
            }
            for d in [0.0,2.91,5] { line.append(c.sample(range+d).point) }
            guard let diversion = StreetRoute(line:line) else { return }
            if c.hired {
                fare.resume = (c.route,c.start,c.travel+range,fare.end)
                fare.end = diversion.length-5
            } else {
                c.regularRound = (c.route,c.start,c.travel+range,c.speed,c.parked)
            }
            c.route = diversion
        }
        c.start = 0
        c.travel = 0
        c.invalidate()
        c.body = c.pose()
    }
}

// Local drivers keep the same first street and direction but look for
// less-served streets at every junction. Continue the shared generator
// from the last choice made by carriageways.js at installation.
extension StreetTraffic {
    private func roundRandom() -> Double {
        roundSeed = 1664525 &* roundSeed &+ 1013904223
        return Double(roundSeed)/4294967296
    }

    private func openForRound(_ index: Int) -> Bool {
        let edge = cabs.edges[index]
        if let open = edge.eligible { return open }
        let unit = edge.delta/edge.length
        let side = StreetPoint(unit.y,-unit.x)
        let steps = Int(ceil(edge.length/3))
        var blocked = 0
        for i in 0..<steps {
            let t = (Double(i)+0.5)/Double(steps), width = edge.width(t)
            if width > 12 { continue }
            let p = edge.a+unit*t*edge.length
            let offset = side*min(1.7,max(1.32,width/2-1.55))
            if drivable(p+offset) && drivable(p-offset) { blocked = 0 }
            else {
                blocked += 1
                if blocked >= 2 { break }
            }
        }
        cabs.edges[index].eligible = blocked < 2
        return blocked < 2
    }

    private func course(_ first: Int, reverse: Bool) -> [SectionPoint] {
        let start = cabs.edges[first]
        var index = first, a = reverse ? start.to : start.from
        var route = [SectionPoint(cabs.nodes[a].point,reverse ? start.last : start.first)]
        let reach = 370+roundRandom()*480
        var run = 0.0
        while true {
            let edge = cabs.edges[index], forward = edge.from == a
            let b = forward ? edge.to : edge.from, p = cabs.nodes[b].point
            let incoming = p-cabs.nodes[a].point
            run += edge.length
            cabs.edges[index].uses += 1
            var next: Int?, best = 0.0
            if run < reach || run < reach+100 && distance_squared(p,StreetPoint(shelter.x,shelter.y)) < 42*42 {
                for i in cabs.nodes[b].links where i != index && openForRound(i) {
                    let link = cabs.edges[i]
                    let outgoing = cabs.nodes[link.from == b ? link.to : link.from].point-p
                    let alignment = dot(incoming,outgoing)/(link.length*edge.length)
                    if alignment < -0.48 { continue }
                    let score = (0.6+alignment)*(0.4+roundRandom())/Double(1+link.uses)
                    if score > best { best = score; next = i }
                }
            }
            var width = forward ? edge.last : edge.first
            if let next {
                let link = cabs.edges[next]
                width = min(width,link.from == b ? link.first : link.last)
            }
            route.append(SectionPoint(p,width))
            guard let next else { break }
            a = b
            index = next
        }
        // Leave room for the horse to turn short of each end wall.
        for (i,j) in [(0,1),(route.count-1,route.count-2)] {
            let point = route[i], d = route[j].p-point.p
            route[i] = SectionPoint(point.p+d*min(0.32,6/length(d)),point.width)
        }
        return corners(route)
    }

    private static let halfTurn = (1..<12).map { i -> StreetPoint in
        let angle = Double(i)*Double.pi/12
        return StreetPoint(cos(angle),sin(angle))
    }

    func nextRound(_ c: StreetCart) -> StreetRoute? {
        guard let anchor = c.roundAnchor else { return nil }
        let line = course(anchor.edge,reverse:anchor.reverse)
        let lanes = corridor(line,round:true), seed = Double(c.index)
        var points = lane(lanes.out,seed)
        let back = lane(lanes.back,seed,returning:true)
        points.reserveCapacity(points.count+back.count+23)
        func turn(to end: StreetPoint) {
            let start = points.last!, centre = (start+end)*0.5, delta = (start-end)*0.5
            for axis in Self.halfTurn {
                let x = centre.x+delta.x*axis.x-delta.y*axis.y
                let z = centre.y+delta.x*axis.y+delta.y*axis.x
                points.append(StreetPoint(x,z))
            }
        }
        turn(to:back.last!)
        points.append(contentsOf:back.reversed())
        turn(to:points[0])
        points.append(points[0])
        return StreetRoute(line:points)
    }
}

extension StreetRoute {
    // Pack precisely the non-degenerate segments retained by routes.js.
    convenience init?(line: [StreetPoint]) {
        guard line.count >= 2 else { return nil }
        var segments = [Double](), run = 0.0
        segments.reserveCapacity((line.count-1)*6)
        for i in 1..<line.count {
            let p = line[i-1], delta = line[i]-p, d = simd_length(delta)
            if d < 0.01 { continue }
            segments.append(run)
            segments.append(p.x)
            segments.append(p.y)
            segments.append(delta.x/d)
            segments.append(delta.y/d)
            segments.append(atan2(delta.x,delta.y))
            run += d
        }
        guard run > 0 && run.isFinite else { return nil }
        self.init(run,segments)
    }
}

// A booked car uses the same live queue prices, fitted lanes and crossing
// gates as a cab, with the network extended to lanes and detached towns.
extension StreetTraffic {
    func itinerary(to goal: StreetPoint, top: Double) -> Chauffeur? {
        guard let origin = motor?.point,
              let from = nearestRoad(origin,pickup:false,on:motoring),
              let to = nearestRoad(goal,pickup:false,on:motoring),
              distance(origin,from.point) <= max(14,from.width), distance(goal,to.point) <= 500 else { return nil }
        let line = trip(from,to,nil,on:motoring)
        guard line.count >= 2 else { return nil }
        var points = lane(corridor(line).out,0,from:origin,to:goal)
        followGates(&points)
        guard let path = StreetRoute(line:points), path.length > 5 else { return nil }

        // Stop on the approach if the last arm of an acute fork doubles back
        // to the pin. Never leave the car in a junction or across the rails.
        var end = path.length
        let last = path.sample(end,loop:false)
        for d in 1...12 where end-Double(d)>5 {
            let p = path.sample(end-Double(d),loop:false)
            if dot(p.direction,last.direction) < -0.5 && distance(p.point,goal) < 10 {
                end -= Double(d)
                break
            }
        }
        func safeStop(_ p: StreetPoint) -> Bool {
            !motoring.junction(p) && !rail.crossings.contains { $0.near(p) }
        }
        while end > 5 && !safeStop(path.sample(end,loop:false).point) { end -= 1 }
        guard end > 5 else { return nil }
        path.stop(at:end)

        // Price speed backwards in four-metre intervals. At 2.5 m/s²
        // braking each metre allows another 5 m²/s² of approach speed.
        let count = Int(ceil(end/4)), slow = min(Chauffeur.town,top*0.85)
        var next = slow*slow, limits = [Double](repeating:next,count:count+1)
        var crown = [Double](repeating:0,count:count+1)
        for i in stride(from:count-1,through:0,by:-1) {
            let d = Double(i)*4, (p,u) = path.sample(d,loop:false)
            let junction = motoring.junction(p)
            let road = nearestRoad(p,pickup:true,on:motoring,direction:junction ? u : nil)
            let open = road != nil && !rail.crossings.contains { $0.near(p) }
            let cruise = open ? slow+(top-slow)*motoring.openRoad(p,road!.width) : slow
            let a = p-path.sample(d-24,loop:false).point, b = path.sample(d+24,loop:false).point-p
            let bend = abs(atan2(a.x*b.y-a.y*b.x,dot(a,b)))
            let corner = min(96/bend,20.25/(bend*bend))
            if open, !junction, let road, road.width < 10, bend < 0.45, i > 0 {
                let left = dot(p-road.point,StreetPoint(u.y,-u.x))
                crown[i] = min(0.75,max(0,left-0.75),crown[i+1]+0.14)
            }
            let limit = min(cruise*cruise,corner)
            limits[i] = min(limit,next,limits[i+1]+20)
            next = limit
        }
        for i in 1...count { crown[i] = min(crown[i],crown[i-1]+0.14) }
        return Chauffeur(route:path,limits:limits,crown:crown)
    }
}
