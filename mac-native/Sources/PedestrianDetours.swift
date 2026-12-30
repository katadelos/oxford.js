import Foundation
import simd

extension Pedestrians {
    // A first centimetre can clip a post even when a full stride lands
    // in open space. Test the tangent before accepting a planted turn.
    func departure(_ p: StreetWalker, _ velocity: WalkPoint) -> Double {
        let length = velocity.walkLength
        if length < 0.01 { return p.stuck ? 8 : 0 }
        let axis = velocity/length, at = p.base+axis*0.12
        for id in p.neighbours {
            let q = people[id], d = q.base-p.base
            if d.x > 0.74 { break }
            if d.walkSquared > 0.74*0.74 || abs(q.height-p.height) > 0.58 { continue }
            let reach = d.along(axis)
            if reach > 0 && 0.12*reach > d.walkLength*(d.walkLength-space(p,q)) { return 36 }
        }
        if !free(p.base+0.004*axis) || !free(p.base+0.04*axis) || !free(at) ||
            !predict(p,at,0).isFinite || abs(elevation(at)-p.height) > 0.23 { return 36 }
        return 0
    }

    private func aroundCorner(_ p: StreetWalker) -> WalkPoint? {
        let bearing = (p.goal-p.base).walkBearing
        var best = -Double.infinity, point: WalkPoint?
        for i in 0...32 {
            let angle = bearing+Double(i%2 == 0 ? i : -i-1) * .pi/32
            let axis = walkAxis(angle)
            var reach = 0.0
            for d in [0.003,0.02,0.07,0.15,0.3,0.48,0.69,0.92,1.17,1.43] {
                let at = p.base+d*axis
                if !free(at) || !predict(p,at,d/p.pace).isFinite { break }
                reach = d
            }
            if reach < 0.15 || departure(p,axis) != 0 { continue }
            let at = p.base+reach*axis
            if abs(elevation(at)-p.height) > 0.225 { continue }
            var score = 0.5*reach-(p.goal-at).walkLength
            if p.paved && paved(at,0.14) { score += 0.32 }
            let side = 0.21*axis.walkRight
            if free(at-side) && free(at+side) { score += 0.45 }
            if score+1.25 <= best { continue }
            if straight(at,p.goal) { score += 1.25 }
            if score > best { best = score; point = at }
        }
        return point
    }

    func detour(_ p: StreetWalker) {
        if p.escape == nil && p.limit == .wall {
            if let point = traffic.motor?.corner(p.base.x,p.base.y), free(point) {
                p.escape = WalkEscape(path:[point],expires:time+2.4,withdraw:true)
            } else if time >= p.nextCorner {
                p.nextCorner = time+1.35
                if let point = aroundCorner(p) { p.escape = WalkEscape(path:[point],expires:time+3) }
            }
        }
        if time-p.progressAt <= 1.8 { return }
        p.stuck = true
        guard p.escape == nil, time >= p.checkDetour else { return }
        p.checkDetour = time+2.5
        if time-p.progressAt > 3 && !free(p.base+0.045*p.axis), let point = aroundCorner(p) {
            let d = point-p.base, t = min(1,0.55/d.walkLength)
            p.escape = WalkEscape(path:[p.base+t*d],expires:time+2,withdraw:true)
            return
        }
        // Only a genuinely blocked journey needs the survey's polygon
        // triangulation. The traveller owns the result until they rejoin.
        if !straight(p.base,p.goal), let path = detours.connect(p.base,p.goal,self), path.count > 2 {
            p.escape = WalkEscape(path:path,expires:time+6,index:1)
        }
        if p.escape == nil && p.passing == nil && p.crossing != .waiting, let point = aroundCorner(p) {
            p.escape = WalkEscape(path:[point],expires:time+3)
        }
    }

    func giveWay(_ p: StreetWalker, _ crossing: WalkPoint?) {
        guard let passing = p.passing else { return }
        let q = people[passing.other]
        guard q.inStreet == frame, (q.velocity?.walkLength ?? 0) <= 0.42 else { return }
        let d = q.base-p.base, length = d.walkLength
        if length > 1.22 || length < 0.01 { return }
        let axis = d/length, partner = q.escape?.other == p.id ? q.escape : nil
        let side = crossing.map { ($0-p.base).along(axis.walkRight) } ?? 0
        let hand = side != 0 ? (side < 0 ? -1.0 : 1.0) : (partner?.hand ?? passing.side)
        var best = 0.0
        for sign in [hand,-hand] {
            if sign != hand && partner != nil { break }
            for back in [0.075,0.48,1.3] {
                let length = sqrt(1+back*back)
                let dir = (sign*axis.walkRight-back*axis)/length
                if departure(p,dir) != 0 { continue }
                var reach = 0.0
                for i in 1...9 {
                    let r = 0.1*Double(i), v = p.base+r*dir
                    if !free(v) || abs(elevation(v)-p.height) > 0.225 || predict(p,v,r/0.74) > 0.75 { break }
                    var clear = true
                    for j in p.neighbours {
                        let a = people[j]
                        if a.base.x-v.x > 0.65 { break }
                        if abs(a.height-p.height) < 0.58 && (a.base-v).walkSquared < space(p,a)*space(p,a) {
                            clear = false; break
                        }
                    }
                    if !clear { break }
                    reach = r
                }
                if reach < 0.2 { continue }
                let merit = reach/length+(sign == hand ? (crossing != nil ? 0.65 : 0.15) : 0)
                if merit <= best { continue }
                best = merit
                let point = p.base+reach*dir
                var path = [point]
                if reach/length > 0.29 && straight(point,point+axis) { path.append(point+axis) }
                p.escape = WalkEscape(path:path,expires:time+3,other:q.id,hand:sign)
            }
        }
    }

    func follow(_ p: StreetWalker) {
        guard var e = p.escape else { return }
        while e.index < e.path.count {
            let point = e.path[e.index], d = (point-p.base).walkLength
            let next = e.index+1 < e.path.count ? e.path[e.index+1] : p.goal
            if e.slip ? d < 0.1 : d < 0.09 || d < 0.44 && straight(p.base,next) {
                e.index += 1; e.nearest = .infinity; continue
            }
            if d+0.09 < e.nearest { e.nearest = d; e.expires = max(e.expires,time+2.4) }
            if time >= e.expires { break }
            p.aim = point
            p.walkSpeed = min(p.walkSpeed,e.slip ? min(0.79,0.24+d) : 0.42+d)
            p.nextPlan = min(p.nextPlan,time+0.15)
            p.escape = e
            return
        }
        p.escape = nil
    }
}

// Only obstructed journeys need triangles. Cut the same 12 m tiles as
// the authored footmesh. Solids are subtracted before pavements, then
// carriageways, so a flag overlapping a junction keeps its lower cost.
final class WalkMesh {
    enum Surface { case blocked, pavement, path, road }
    private typealias Polygon = [WalkPoint]
    private static let span = 12.0, epsilon = 0.00001
    private struct Face {
        let a, b, c: WalkPoint
        let weight: Double
        func contains(_ q: WalkPoint) -> Bool {
            side(a,b,q) >= -epsilon && side(b,c,q) >= -epsilon && side(c,a,q) >= -epsilon
        }
    }
    private var tiles = [SIMD2<Int>:[Face]](), order = [SIMD2<Int>]()
    private static func side(_ a: WalkPoint, _ b: WalkPoint, _ q: WalkPoint) -> Double {
        (b-a).along((q-a).walkRight)
    }

    // A convex cut emits a sequence of convex offcuts. On a miss keep
    // the original shape intact, including its unsplit boundary edges.
    private static func cut(_ shape: Polygon, _ mask: Polygon, _ rest: inout [Polygon]) -> Polygon? {
        let before = rest.count
        var piece = shape
        for i in 0..<4 {
            let a = mask[i], b = mask[(i+1)&3]
            if (a-b).walkSquared < epsilon*epsilon { continue }
            var inside = Polygon(), outside = Polygon()
            var p = piece.last!, u = side(a,b,p)
            for q in piece {
                let v = side(a,b,q)
                if u*v < 0 {
                    let x = p+(u/(u-v))*(q-p)
                    inside.append(x)
                    outside.append(x)
                }
                if v >= 0 { inside.append(q) }
                if v <= 0 { outside.append(q) }
                p = q; u = v
            }
            if inside.count < 3 {
                rest.removeLast(rest.count-before)
                rest.append(shape)
                return nil
            }
            if outside.count > 2 { rest.append(outside) }
            piece = inside
        }
        return piece
    }

    private func tile(_ i: Int, _ j: Int, _ crowd: Pedestrians) -> [Face] {
        let key = SIMD2(i,j)
        if let hit = tiles[key] { return hit }
        let origin = WalkPoint(Double(i),Double(j))*Self.span
        let east = WalkPoint(Self.span,0), south = WalkPoint(0,Self.span)
        var open = [[origin,origin+east,origin+east+south,origin+south]], faces = [Face]()
        func triangles(_ polygon: Polygon, _ weight: Double) {
            let a = polygon[0]
            for k in 2..<polygon.count {
                let b = polygon[k-1], c = polygon[k]
                if Self.side(a,b,c) >= Self.epsilon && crowd.clear((a+b+c)/3) {
                    faces.append(Face(a:a,b:b,c:c,weight:weight))
                }
            }
        }
        crowd.ground.walkMasks(origin,Self.span) { a,b,c,d,kind in
            if open.isEmpty { return }
            var mask = [a,b,c,d]
            if kind == .pavement {
                var area = Self.side(a,b,c)
                if area == 0 { area = Self.side(a,c,d) }
                if area == 0 { return }
                if area < 0 { mask.reverse() }
            }
            var next = [Polygon]()
            for shape in open {
                if let inside = Self.cut(shape,mask,&next), kind != .blocked {
                    triangles(inside,kind == .road ? 1.85 : 1)
                }
            }
            open = next
        }
        for shape in open { triangles(shape,1.16) }
        if order.count >= 160 { tiles.removeValue(forKey:order.removeFirst()) }
        tiles[key] = faces
        order.append(key)
        return faces
    }

    private struct Edge {
        let lo, hi: Double
        let face: Int
    }
    private struct Step {
        var links = [(point: WalkPoint, to: Int)]()
        var point = WalkPoint.zero, cost = Double.infinity, rank = 0.0, from = -1, closed = false
    }

    // A T-junction joins the short edge to just the overlapping portion
    // of its neighbour. A shared vertex alone is never a passage.
    private static func portals(_ faces: [Face]) -> [Step] {
        var steps = [Step](repeating:Step(),count:faces.count)
        var rows = [SIMD3<Int>:[Edge]]()
        func edge(_ i: Int, _ a: WalkPoint, _ b: WalkPoint) {
            var axis = (b-a)/(b-a).walkLength
            if axis.x < -epsilon || (abs(axis.x) <= epsilon && axis.y < 0) { axis = -axis }
            let h = axis.along(a.walkRight)
            let key = SIMD3(Int(floor(axis.x*1e6+0.5)),Int(floor(axis.y*1e6+0.5)),Int(floor(h*1e4+0.5)))
            let x = axis.along(a), y = axis.along(b)
            let lo = min(x,y), hi = max(x,y)
            if let row = rows[key] {
                for q in row {
                    let left = max(lo,q.lo), right = min(hi,q.hi)
                    if right-left < 0.012 { continue }
                    let point = (left+right)*0.5*axis-h*axis.walkRight
                    steps[q.face].links.append((point,i))
                    steps[i].links.append((point,q.face))
                }
            }
            rows[key,default:[]].append(Edge(lo:lo,hi:hi,face:i))
        }
        for (index,f) in faces.enumerated() {
            edge(index,f.a,f.b)
            edge(index,f.b,f.c)
            edge(index,f.c,f.a)
        }
        return steps
    }

    func connect(_ start: WalkPoint, _ goal: WalkPoint, _ crowd: Pedestrians) -> [WalkPoint]? {
        guard crowd.clear(start), crowd.clear(goal) else { return nil }
        let low = (simd_min(start,goal)-3)/Self.span, high = (simd_max(start,goal)+3)/Self.span
        var faces = [Face]()
        for i in Int(floor(low.x))...Int(floor(high.x)) {
            for j in Int(floor(low.y))...Int(floor(high.y)) { faces += tile(i,j,crowd) }
        }
        guard let first = faces.lastIndex(where:{ $0.contains(start) }),
              let last = faces.lastIndex(where:{ $0.contains(goal) }) else { return nil }
        var steps = Self.portals(faces), queue = [first]
        steps[first].point = start
        steps[first].cost = 0
        while !queue.isEmpty {
            var k = 0
            for j in 1..<queue.count where steps[queue[j]].rank < steps[queue[k]].rank { k = j }
            let i = queue[k]
            queue.swapAt(k,queue.count-1)
            queue.removeLast()
            if i == last {
                // Pull the route taut with the same clearance and stair
                // tests that the walker uses when planting the next foot.
                var cursor = i, path = [goal], result = [start]
                while cursor >= 0 {
                    path.append(steps[cursor].point)
                    cursor = steps[cursor].from
                }
                var at = path.count-1
                while at > 0 {
                    var j = 0
                    while j < at && !crowd.straight(path[at],path[j]) { j += 1 }
                    if j == at { return nil }
                    result.append(path[j])
                    at = j
                }
                return result
            }
            steps[i].closed = true
            let step = steps[i]
            for (point,to) in step.links where !steps[to].closed {
                let cost = step.cost+(point-step.point).walkLength*faces[i].weight
                if cost >= steps[to].cost || !crowd.clear(point) { continue }
                if steps[to].cost == .infinity { queue.append(to) }
                steps[to].cost = cost
                steps[to].rank = cost+(goal-point).walkLength
                steps[to].from = i
                steps[to].point = point
            }
        }
        return nil
    }
}
