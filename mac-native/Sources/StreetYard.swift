import Foundation
import simd

// Taylor's three station cabs share a single gate into the stable yard.
// Keep the order of arrivals, relief horses and men tending the shafts
// running across the city, so the rank and passage are always occupied
// by the same teams when a visitor walks between them.
final class StreetYard {
    private struct Horse {
        let stall: Double, ring: StreetPoint
        var point: StreetPoint
        var angle: Double
        var rest: Double
        var away = false, tied = true

        func blocks(_ p: StreetPoint) -> Bool {
            let q = p-point, c = cos(angle), s = sin(angle)
            return abs(q.x*s+q.y*c) < 0.65 && abs(q.x*c-q.y*s-0.2) < 1.62
        }
    }
    private final class Hand {
        var point: StreetPoint?
        var horse = -1, walking = false, inspecting = false
        func move(_ target: StreetPoint,_ dt: Double,_ pace: Double = 1.28) -> Bool {
            let d = target-(point ?? target), range = length(d)
            walking = true
            inspecting = false
            if let p = point, range > 0 { point = p+d*min(1,pace*dt/range) }
            else { point = target }
            return range < 0.045
        }
        func work(_ h: Horse,_ id: Int,_ offset: StreetPoint,_ dt: Double,driver: Bool = false,lead: Bool = false) {
            let axis = StreetPoint(cos(h.angle),-sin(h.angle)), side = StreetPoint(-axis.y,axis.x)
            var w = offset
            if !driver && offset.x > 1 {
                let t = min(1,max(0,(2.18-distance(h.ring,h.point))/0.58))
                w.y += (0.99-w.y)*t
            }
            if driver, let point, w.x == 0.34 || w.x == -3.95 {
                let x = dot(point-h.point,axis)+2.91, step = w.x < 0
                if step ? x > -0.92 : x < 0.89 {
                    let guide = step ? (x > 0.93 ? 0.92 : -0.93) : (x < -0.94 ? -0.93 : 0.9)
                    w = .init(guide-2.91,1.25)
                }
            }
            _ = move(h.point+axis*w.x+side*(driver ? w.y : -w.y),dt,lead ? 2.15 : 1.24)
            walking = false
            horse = id
        }
    }
    private struct Line {
        var points: [StreetPoint]
        var span: Double
        func at(_ distance: Double) -> StreetPoint {
            var d = distance
            for i in 1..<points.count {
                let v = points[i]-points[i-1], l = length(v)
                if d <= l || i == points.count-1 { return points[i-1]+v*(d/l) }
                d -= l
            }
            return points[0]
        }
    }
    private enum Work {
        case lead(Line,Double,Bool), turn, walk(StreetPoint), hold, brush, feed, climb
        case raise(Double,Double), fasten(StreetPoint), release, harness
    }
    private typealias Task = (Double,Work)
    private enum Stage { case yard, out, rank, boarding, fare, alighting, home }
    private final class Team {
        let cart: StreetCart
        let berth, front, destination: Double
        var elapsed = 0.0, phase = 0.0, lift = 0.0
        var stage = Stage.rank
        var mount, relief: Int
        var jobs: [Task] = []
        var putting = false
        let hand = Hand(), driver = Hand()

        init(_ c: StreetCart,_ row: UnsafePointer<Double>,_ i: Int) {
            cart = c
            berth = row[30]
            front = row[31]
            destination = row[32]
            mount = 2*i
            relief = 2*i+1
        }

        func start(_ phase: Stage,_ target: Double? = nil) {
            stage = phase
            elapsed = 0
            cart.leaving = phase == .out
            cart.stopAt = target ?? cart.travel
            cart.parked = cart.travel >= cart.stopAt
            if cart.parked { cart.pace = 0 }
        }
    }

    private var teams = [Team](), queue = [Team](), horses = [Horse]()
    private let lad = Hand()
    private var round = [Task](), phase = 0.0
    private let origin, east, north: StreetPoint
    private let angle: Double
    private var time = 0.0, trainUntil = 0.0, lastFare = -45.0
    private let brush = StreetPoint(0.064,0.857), hold = StreetPoint(1.09,0.82)
    private func at(_ u: Double,_ f: Double) -> StreetPoint { origin+east*u+north*f }

    init(_ fleet: [StreetCart],_ rows: UnsafePointer<Double>) {
        origin = .init(rows[8],rows[9])
        east = StreetPoint(rows[10],rows[11])-origin
        north = StreetPoint(rows[12],rows[13])-origin
        angle = atan2(-east.y,east.x)
        for i in 0...6 {
            let u = Double(i-3)*rows[14]
            horses.append(Horse(stall:u,ring:at(u+rows[15],rows[16]),point:at(u,-2.4),
                                angle:angle-Double.pi/2,rest:480+Double(i)*63))
        }
        for c in fleet where c.duty {
            let q = Team(c,rows.advanced(by:64+48*c.index),teams.count)
            horses[q.mount].away = true
            horses[q.mount].tied = false
            horses[q.mount].rest = 0
            if rows[64+c.index*48+47] != 0 {
                receive(q)
                q.hand.work(horses[q.mount],q.mount,hold,0)
            } else {
                q.start(.rank)
                queue.append(q)
                q.hand.work(horses[q.relief],q.relief,brush,0)
            }
            teams.append(q)
        }
        lad.work(horses[6],6,brush,0)
    }

    func arrival() { trainUntil = time+55 }

    func clear(_ p: StreetPoint) -> Bool {
        if distance_squared(p,origin) > 729 { return true }
        if horses.contains(where:{ !$0.away && $0.blocks(p) }) { return false }
        func close(_ hand: Hand) -> Bool { hand.point.map { distance_squared(p,$0) < 0.44*0.44 } ?? false }
        return !close(lad) && !teams.contains { close($0.hand) || $0.cart.unhitched && close($0.driver) }
    }

    private func lead(_ points: [StreetPoint],_ pace: Double,_ reverse: Bool = false) -> Task {
        var path = [at(points[0].x,points[0].y)]
        for i in 1..<(points.count-1) {
            let p = points[i], a = points[i-1]-p, b = points[i+1]-p
            let radius = min(1.72,length(a)*0.49,length(b)*0.49)
            for j in 0...10 {
                let t = Double(j)/10, s = 1-t
                let q = p+normalize(a)*(radius*s*s)+normalize(b)*(radius*t*t)
                path.append(at(q.x,q.y))
            }
        }
        let end = points.last!
        path.append(at(end.x,end.y))
        var span = 0.0
        for i in 1..<path.count { span += distance(path[i-1],path[i]) }
        return (span/pace+0.7,.lead(Line(points:path,span:span),pace,reverse))
    }

    private func out(_ u: Double) -> [Task] {
        [lead([.init(u,-2.4),.init(u,2.35)],0.79,true),(2.7,.turn)]
    }

    private func change(_ q: Team,_ putting: Bool) -> [Task] {
        let b = q.berth, u = horses[q.mount].stall, x = b+6.35
        let buckles: [Task] = [(3.2,.fasten(.init(0.183,0.956))),(5,.fasten(.init(-1.656,1.104))),
            (5,.fasten(.init(0.121,0.942))),(2.6,.fasten(.init(0.121,0.942))),(3,.fasten(.init(0.436,0.831)))]
        var jobs: [Task]
        if putting {
            jobs = [(5,.walk(at(horses[q.relief].stall+0.95,1))),(5,.walk(at(u+0.95,1))),
                    (9,.brush),(8,.feed),(8,.harness),(3,.raise(-1,-1)),(3,.raise(-1,1))]
            jobs += out(u)
            jobs.append(lead([.init(u,2.35),.init(u,4.9),.init(b+5.12,4.9),.init(b+5.12,8.75),.init(b+6.55,8.75)],1.01))
            jobs.append(lead([.init(b+6.55,8.75),.init(b+2.91,8.75)],0.65,true))
            jobs.append((2.4,.raise(1,0)))
            jobs += buckles
            jobs += [(4,.fasten(.init(-3.95,0.99))),(2.9,.climb),(2,.release),(2,.walk(at(b+3.95,10.46)))]
        } else {
            jobs = [(2.9,.climb),(4,.raise(0,0))]
            jobs += buckles.reversed()
            jobs.append((2.3,.raise(0,1)))
            jobs.append(lead([.init(b+2.91,8.75),.init(x,8.75),.init(x,4.02),.init(u,4.02),.init(u,-2.4)],1.08))
            jobs += [(2.9,.raise(1,-1)),(7,.brush),(14,.brush),(8,.feed)]
        }
        return jobs
    }

    private func receive(_ q: Team) {
        q.start(.yard)
        q.cart.unhitched = true
        horses[q.mount].point = at(q.berth+2.91,8.75)
        horses[q.mount].angle = angle
        horses[q.mount].away = false
        horses[q.mount].rest = 0
        q.putting = false
        q.jobs = change(q,false)
    }

    private func perform(_ task: Task,_ elapsed: Double,_ dt: Double,_ eye: StreetPoint?,
                         _ id: Int,_ hand: Hand,_ q: Team?) -> Double? {
        let (duration,action) = task, t = min(1,(elapsed+dt)/duration), ease = t*t*(3-2*t)
        var h = horses[id], offset = hold, leading = false, walking = false, ready = true
        switch action {
        case let .lead(line,pace,reverse):
            let seconds = t*duration
            func ramp(_ v: Double) -> Double { v < 0.7 ? v*v/1.4 : v-0.35 }
            let d = seconds < duration/2 ? pace*ramp(seconds) : line.span-pace*ramp(duration-seconds)
            let direction = line.at(d+0.32)-line.at(d-0.32)
            h.point = line.at(d)
            h.angle = atan2(-direction.y,direction.x)+(reverse ? Double.pi : 0)
            if let eye, h.blocks(eye), !horses[id].blocks(eye) { h = horses[id]; ready = false }
            leading = true
        case .turn:
            h.angle = angle-Double.pi/2+ease*Double.pi
            leading = true
        case .walk(let target):
            _ = hand.move(target,dt)
            walking = true
        case .hold: break
        case .feed: offset = .init(1.31,0.75)
        case .brush: offset = brush
        case .harness: offset = brush; h.tied = false
        case .climb:
            if let q { q.driver.point = at(q.berth-1.04,7.76); q.driver.inspecting = false }
        case let .raise(a,b):
            if let q {
                if b == -1 && a == 1 { h.tied = true }
                q.lift = a+(b-a)*ease
                var place = h
                place.point = at(q.berth+2.91,8.75)
                place.angle = angle
                q.driver.work(place,id,.init(0.34,0.861),dt,driver:true)
            }
        case .fasten(let buckle): q?.driver.work(h,id,buckle,dt,driver:true)
        case .release:
            q?.cart.unhitched = false
            h.away = true
        }
        horses[id] = h
        if !walking { hand.work(h,id,offset,dt,lead:leading) }
        return !ready ? nil : t == 1 ? 0 : elapsed+dt
    }

    private func tend(_ q: Team,_ dt: Double,_ late: Bool,_ eye: StreetPoint?) {
        if q.jobs.isEmpty {
            if late || horses[q.relief].rest < 300 { return }
            swap(&q.relief,&q.mount)
            q.putting = true
            q.jobs = change(q,true)
        }
        guard let elapsed = perform(q.jobs[0],q.phase,dt,eye,q.mount,q.hand,q) else { return }
        q.phase = elapsed
        if q.phase != 0 { return }
        q.jobs.removeFirst()
        if !q.jobs.isEmpty { return }
        horses[q.mount].rest = 0
        if q.putting {
            q.cart.travel = 0
            q.start(.out,q.front)
            q.putting = false
        }
    }

    private func stable(_ dt: Double,_ night: Bool,_ eye: StreetPoint?) {
        for i in horses.indices where !horses[i].away && horses[i].tied { horses[i].rest += dt }
        for (i,q) in teams.enumerated() {
            let c = q.cart
            if q.stage == .yard && q.lift == -1 && (!q.putting || q.driver.inspecting) {
                if night && q.jobs.isEmpty { _ = q.driver.move(at(q.berth+0.36,7.43),dt) }
                else {
                    var stand = horses[q.mount]
                    stand.point = at(q.berth+2.91,8.75)
                    stand.angle = angle
                    q.driver.work(stand,q.mount,.init(-2.58,1.33),dt,driver:true)
                    q.driver.inspecting = true
                }
            }
            if !q.jobs.isEmpty { continue }
            let id = q.stage == .yard ? q.mount : q.relief, h = horses[id]
            if q.stage == .home && c.route.length-c.travel < 22 {
                _ = q.hand.move(c.route.length-c.travel < 11.8 ? at(q.berth+4,9.57) : at(h.stall+0.92,1),dt)
                continue
            }
            if q.stage == .out && c.travel < 6 { continue }
            if q.hand.walking && q.hand.horse != id && !q.hand.move(at(h.stall+0.92,1),dt) { continue }
            let cycle = (time+Double(40200+i)*9).truncatingRemainder(dividingBy:79)
            q.hand.work(h,id,cycle < 26 ? brush : hold,dt)
        }
        if round.isEmpty && !night && time > 39 && horses[6].rest > 155 && teams.allSatisfy({ q in
            if q.stage == .yard { return !q.putting && horses[q.mount].tied }
            if q.stage == .out { return q.cart.travel > q.cart.clearOfGate }
            return q.cart.route.length-q.cart.travel > 385
        }) {
            let u = horses[6].stall
            horses[6].tied = false
            round = [(2,.hold)]+out(u)
            round.append(lead([.init(u,2.35),.init(u,4.1),.init(0,4.1),.init(-16,2.64),.init(-18,2.72),.init(-20,3)],1.25))
            round.append((14,.hold))
            round.append(lead([.init(-20,3),.init(-17.55,3)],0.67,true))
            round.append(lead([.init(-17.55,3),.init(-19.4,3),.init(-19.4,6.1),.init(u,6.1),.init(u,-2.4)],1.21))
            round += [(9,.brush),(8,.feed)]
        }
        if round.isEmpty { lad.work(horses[6],6,brush,dt); return }
        guard let elapsed = perform(round[0],phase,dt,eye,6,lad,nil) else { return }
        phase = elapsed
        if phase == 0 {
            round.removeFirst()
            if round.isEmpty { horses[6].tied = true; horses[6].rest = 0 }
        }
    }

    func advance(_ dt: Double,_ night: Bool,_ eye: StreetPoint?) {
        guard dt > 0 else { return }
        time += dt
        for q in teams {
            let c = q.cart, late = night && q !== teams.first
            q.elapsed += dt
            let arrived = c.travel >= c.stopAt-0.00001
            if arrived { c.parked = true; c.pace = 0 }
            switch q.stage {
            case .yard: tend(q,dt,late,eye)
            case .out:
                if c.travel > q.front-59 {
                    queue.append(q)
                    q.start(.rank,q.front-Double(queue.count-1)*10)
                }
            case .rank:
                let place = queue.firstIndex { $0 === q }!
                c.stopAt = q.front-Double(place)*10
                c.parked = c.travel >= c.stopAt-0.00001
                if place != 0 || !c.parked || q.elapsed < 5 { continue }
                if time < trainUntil && time-lastFare > 8 || !late && time-lastFare > 105 {
                    lastFare = time; trainUntil = 0
                    q.start(.boarding)
                } else if late {
                    queue.removeFirst()
                    q.start(.home,c.route.length)
                }
            case .boarding:
                if q.elapsed >= 14 { queue.removeFirst(); q.start(.fare,q.destination) }
            case .fare:
                if arrived { q.start(.alighting) }
            case .alighting:
                if q.elapsed >= 14 { q.start(.home,c.route.length) }
            case .home:
                if c.travel >= c.route.length-0.00001 { receive(q) }
            }
        }
        let leaving = teams.first { $0.stage == .out && $0.cart.travel > 0 && $0.cart.travel < $0.cart.clearOfGate }
        let arriving = teams.contains { $0.stage == .home && $0.cart.travel >= $0.destination }
        let next = leaving ?? (arriving ? nil : teams.first { $0.stage == .out && $0.cart.travel == 0 })
        for q in teams {
            let c = q.cart, d = c.travel
            c.speed = d < c.clearOfGate || d >= q.destination ? 1.34 : abs(d-q.front) < 55 ? 1.16 : 3.42
            if q.stage == .home { c.stopAt = leaving != nil && d <= q.destination ? q.destination : c.route.length }
            if q.stage == .out { c.stopAt = d != 0 || q === next ? q.front : 0 }
            c.body.unhitched = c.unhitched
            c.parked = d >= c.stopAt-0.00001
        }
        stable(dt,night,eye)
    }
}
