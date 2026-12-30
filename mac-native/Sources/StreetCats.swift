import Foundation

// A family keeps the same home, random stream and return trail while
// the viewer explores the streets around it. Only the nearby cats pose.
final class StreetCats {
    // IDs and speeds are the sampled catRig cycles in tools/wildlife.js.
    // The stance moves one stride backwards per cycle, even at a crawl.
    enum Pose: Int {
        case watch = 20, walk, sit, sleep, lope, chase, sprint, bound, groom, sniff

        static func gait(_ speed: Double) -> Pose {
            switch speed {
            case ..<1.45: return .walk
            case ..<1.83: return .lope
            case ..<2.17: return .chase
            case ..<2.55: return .sprint
            default: return .bound
            }
        }

        var run: Double {
            switch self {
            case .lope: return walkEase(1.65,1,3)
            case .chase: return 0.5
            case .sprint: return walkEase(2.35,1,3)
            case .bound: return 1
            default: return 0
            }
        }
        var stride: Double { 0.38+0.48*run }

        // Local +Z is the nose. Each pair is ordered hind, fore.
        func paw(_ i: Int,_ step: Float) -> (z:Float,weight:Float) {
            let fore = i%2 == 1
            var z: Float = fore ? 0.133 : -0.098
            switch self {
            case .sleep: return (z,0)
            case .sit,.groom:
                return (z+(fore ? -0.02 : 0.131),self == .groom && i == 3 ? 0 : 1)
            case .watch,.sniff: return (z,1)
            default: break
            }
            let run = Float(run), stance = 0.62-0.34*run
            let phase = step+(i >= 2 ? 0.5-0.41*run : 0)+(fore ? 0.24+0.25*run : 0)
            let t = phase-floor(phase), swing = max(0,(t-stance)/(1-stance))
            let offset = t < stance ? stance/2-t : stance*(swing*swing*(3-2*swing)-0.5)
            z += Float(stride)*offset
            let lift = sin(.pi*swing)*(0.038+0.046*run)
            return (z,1-Float(walkEase(Double(lift),0.003,0.03)))
        }
    }
    private enum Mode {
        case watch, sniff, groom, sleep, sit, shelter, roam, explore, flee, hunt, meet, greet, play, pursue, follow
    }
    private final class Pair {
        weak var a, b, leader: Cat?
        var until: Double, turn = 0.0
        init(_ a: Cat,_ b: Cat,_ until: Double) {
            self.a = a; self.b = b; self.until = until
        }
    }
    private struct Chase {
        let point: WalkPoint, bird: Perch, launch: Double
    }
    private final class Cat {
        let id: Int, home: WalkPoint, seed, size, range: Double, kitten: Bool
        var point: WalkPoint, y, yaw: Double, rng: UInt32
        var mode = Mode.watch
        var pose = Pose.watch
        var active = false, returning = false, joinsAdult = false
        var goal: WalkPoint, trail = [WalkPoint](), stops = [WalkPoint]()
        var course = 0.0, speed = 0.0, pace = 0.0, step = 0.0, sleep = 0.0, sit = 0.0
        var elapsed = 0.0, rejoin = 0.0, nap, until, hunt, seek, social, alert: Double
        weak var adult: Cat?
        var child: Cat?, pair: Pair?, chase: Chase?

        init(_ id: Int,_ point: WalkPoint,_ y: Double,_ seed: Double,_ time: Double,adult: Cat? = nil) {
            self.id = id
            self.adult = adult
            kitten = adult != nil
            let phase = seed+(kitten ? 4 : 0)
            self.seed = phase
            home = point; goal = point; self.point = point
            self.y = y; yaw = phase; rng = UInt32(truncatingIfNeeded:Int(floor(phase*1e6)))
            size = (kitten ? 0.59 : 1)+sin(phase*5)*0.09
            range = kitten ? 6 : 95+125*pow(cos(seed),2)
            nap = time+9+12*(1+sin(phase*4))
            until = time+1+sin(phase)
            hunt = time+4+2*sin(seed)
            seek = time+2; social = time+2; alert = time
        }

        func random() -> Double {
            rng = rng &* 1_664_525 &+ 1_013_904_223
            return Double(rng)/4_294_967_296
        }
    }

    private let crowd: Pedestrians
    private var families = [Cat](), keys = Set<Int>(), active = [Cat]()
    private var blocks = [Int:[Int]]()
    private var origin = WalkPoint(repeating:.infinity), eye = WalkPoint.zero
    private var time = 0.0

    init(crowd: Pedestrians) {
        self.crowd = crowd
        for (j,node) in crowd.network.nodes.enumerated() where node.kind != .junction {
            let p = node.point, key = Int(floor(p.x/40))+65536*Int(floor(p.y/40))
            blocks[key,default:[]].append(j)
        }
    }

    private func visit(_ p: WalkPoint,_ radius: Double,_ callback: ([Int],Int) -> Void) {
        for j in Int(floor((p.y-radius)/40))...Int(floor((p.y+radius)/40)) {
            for i in Int(floor((p.x-radius)/40))...Int(floor((p.x+radius)/40)) {
                let key = i+j*65536
                if let rows = blocks[key] { callback(rows,key) }
            }
        }
    }

    private func free(_ p: WalkPoint) -> Bool { crowd.clear(p) && crowd.rail.clear(p.x,p.y) }

    private func clear(_ cat: Cat,_ target: WalkPoint) -> Bool {
        let delta = target-cat.point, n = Int(ceil(delta.walkLength/0.24))
        var y = cat.y
        if n == 0 { return true }
        for i in 1...n {
            let p = cat.point+delta*(Double(i)/Double(n))
            if !free(p) || (i%4 == 0 || i == n) && crowd.ground.margin(p) < 0.15 { return false }
            let h = crowd.elevation(p)
            if abs(h-y) > 0.18 { return false }
            y = h
        }
        return true
    }

    // Score a recess by the shelter on all four sides. A step or ledge
    // under the flank rules out an otherwise attractive patch of flags.
    private func quietSpot(_ cat: Cat) -> WalkPoint? {
        let start = cat.random()*2*Double.pi
        var best = -Double.infinity, choice: WalkPoint?
        for i in 0..<18 {
            let a = start+Double(i)*2.4, d = 1.5+cat.random()*(cat.kitten ? 2 : 6)
            let p = cat.point+d*walkAxis(a)
            if (eye-p).walkLength < 2.4 || !free(p) || active.contains(where:{
                $0 !== cat && ($0.point-p).walkLength < 0.85
            }) { continue }
            let margin = min(3,crowd.ground.margin(p))
            if margin < 0.42 { continue }
            let y = crowd.elevation(p)
            if crowd.disturbance(p.x,y,p.y) { continue }
            var shelter = 0.0, level = true
            for j in 0..<4 {
                let angle = Double(j) * .pi/2
                let axis = WalkPoint(cos(angle),sin(angle)), edge = p+0.34*axis
                if !free(edge) || abs(crowd.elevation(edge)-y) > 0.06 { level = false }
                if !free(p+axis) { shelter += 1 }
            }
            let score = margin+1.5*shelter-0.18*d
            if level && score > best && clear(cat,p) { choice = p; best = score }
        }
        return choice
    }

    private func settle() {
        if (eye-origin).walkLength < 9 { return }
        origin = eye
        visit(eye,65) { nodes,key in
            if keys.contains(key) { return }
            var best = -Double.infinity, site: (point:WalkPoint,seed:Double)?
            for j in nodes {
                let node = crowd.network.nodes[j]
                if node.first < 0 || node.width < 0.4 || node.kind == .platform { continue }
                let p = node.point, seed = p.x*0.38+p.y*0.63
                let score = sin(3*seed)+(node.kind == .street ? 0 : 1.6)
                if score > best && crowd.ground.margin(p) >= 0.15 { site = (p,seed); best = score }
            }
            guard let site, (eye-site.point).walkLength <= 65, free(site.point) else { return }
            let probe = Cat(key*2,site.point,crowd.elevation(site.point),site.seed,time)
            probe.rng = UInt32(truncatingIfNeeded:key)
            guard let home = quietSpot(probe) else { return }
            let cat = Cat(key*2,home,crowd.elevation(home),site.seed,time)
            if sin(site.seed*7) > 0.5 {
                let point = home-0.62*walkAxis(site.seed)
                if clear(cat,point) { cat.child = Cat(key*2+1,point,crowd.elevation(point),site.seed,time,adult:cat) }
            }
            families.append(cat)
            keys.insert(key)
        }
    }

    private func outward(_ cat: Cat) -> WalkPoint? {
        var options = [(point:WalkPoint,score:Double)]()
        func offer(_ p: WalkPoint) {
            let delta = p-cat.point, d = delta.walkLength
            if d < 2 || d > 16 || cat.stops.contains(where:{ (p-$0).walkLength < 2 }) { return }
            let margin = crowd.ground.margin(p)
            if margin < 0.4 { return }
            let gain = (cat.home-p).walkLength-(cat.home-cat.point).walkLength
            let score = 0.5*gain+4*cos(delta.walkBearing-cat.course)+2*min(3,margin)+5*cat.random()
            options.append((p,score))
        }
        visit(cat.point,16) { nodes,_ in for id in nodes { offer(crowd.network.nodes[id].point) } }
        for i in 0..<10 {
            let a = cat.course+Double(i)*2.4, d = 3+cat.random()*12
            offer(cat.point+d*walkAxis(a))
        }
        options.sort { $0.score > $1.score }
        return options.prefix(6).first(where:{ clear(cat,$0.point) })?.point
    }

    private func excursion(_ cat: Cat) -> Bool {
        if cat.stops.isEmpty {
            cat.stops.append(cat.home)
            cat.course = cat.yaw+(cat.random() < 0.5 ? Double.pi : 0)
            cat.returning = false
        }
        if (cat.point-cat.home).walkLength > cat.range || cat.stops.count >= 18 { cat.returning = true }
        let goal: WalkPoint
        if !cat.returning, let point = outward(cat) {
            goal = point
            cat.course = (point-cat.point).walkBearing
            cat.stops.append(cat.point)
        } else {
            cat.returning = true
            while let last = cat.stops.last, (cat.point-last).walkLength < 0.55 { cat.stops.removeLast() }
            let end = cat.stops.count
            guard let i = (max(0,end-3)..<end).first(where:{ clear(cat,cat.stops[$0]) }) else { return false }
            goal = cat.stops[i]
            cat.stops.removeLast(end-i-1)
        }
        cat.mode = .explore; cat.goal = goal
        cat.pace = 0.92+0.64*cat.random()
        cat.until = time+(cat.point-goal).walkLength/cat.pace+3
        return true
    }

    private func hunt(_ cat: Cat, _ pigeons: [Perch]) {
        var nearest = 11.0
        for bird in pigeons where bird.depart >= time+2 {
            let endpoint = bird.back ? bird.b : bird.a
            let p = WalkPoint(endpoint.x,endpoint.z), d = (cat.point-p).walkLength
            if d < 2.5 || d >= nearest || abs(endpoint.y-cat.y) > 0.55 || !clear(cat,p) { continue }
            nearest = d
            cat.chase = Chase(point:p,bird:bird,launch:time+1.4)
        }
        if let chase = cat.chase {
            cat.hunt = time+22+cat.random()*24
            cat.mode = .hunt; cat.until = chase.launch+2.7
        } else { cat.hunt = time+3 }
    }

    private func rest(_ cat: Cat) {
        if cat.mode == .shelter && (cat.point-cat.goal).walkLength < 0.14 {
            cat.mode = cat.random() < 0.68 ? .sleep : .sit
            cat.until = time+(cat.mode == .sleep ? 28 : 7)*(1+cat.random())
            cat.social = cat.until; cat.hunt = max(cat.hunt,cat.until)
            cat.nap = cat.until+45+cat.random()*65
            return
        }
        if cat.mode == .explore && cat.random() < 0.6 && excursion(cat) { return }
        let r = cat.random()
        cat.mode = r < 0.5 ? .sniff : (r < 0.83 ? .watch : .groom)
        cat.until = time+(r < 0.83 ? 1+cat.random()*2 : 4+cat.random()*6)
        cat.chase = nil
    }

    private func roam(_ cat: Cat,_ mode: Mode = .roam,_ heading: Double? = nil,car: StreetMotor? = nil) {
        let home = cat.adult?.point ?? cat.home, d = home-cat.point
        let angle = heading ?? (d.walkLength > cat.range ? d.walkBearing : cat.yaw+(cat.random()-0.5)*4.8)
        let length = mode == .roam ? (cat.kitten ? 1+2*cat.random() : 3+8*cat.random()) : 3+3*cat.random()
        let margin = car == nil ? 0 : crowd.ground.margin(cat.point)
        let turns = car != nil ? [0,0.65,-0.65,1.23,-1.23] : [0,1,-1,1.8,-1.8,Double.pi]
        for turn in turns {
            let axis = walkAxis(angle+turn)
            var end = 0.0, y = cat.y
            for distance in stride(from:0.25,through:length,by:0.25) {
                let p = cat.point+distance*axis
                if !free(p) || (car.map { !$0.clear(p.x,p.y) } ?? (crowd.ground.margin(p) < 0.3)) { break }
                let h = crowd.elevation(p)
                if abs(h-y) > 0.18 { break }
                y = h; end = distance
            }
            if end < (car != nil ? 0.75 : 1) { continue }
            if car != nil && crowd.ground.margin(cat.point+(end-0.22)*axis) < min(0.15,margin+0.25) { continue }
            cat.goal = cat.point+axis*(end-0.22)
            cat.mode = mode
            cat.pace = car != nil ? 4.6 : mode == .roam ? 0.52+0.54*cat.random() : (mode == .flee ? 3.7 : 2.1)
            cat.until = time+end/cat.pace+1.2
            return
        }
        rest(cat)
    }

    private func separate(_ pair: Pair) {
        for case let cat? in [pair.a,pair.b] {
            cat.pair = nil
            cat.social = time+8+14*cat.random()
            rest(cat)
        }
    }

    private func invite(_ cat: Cat) {
        cat.seek = time+1.4+cat.random()
        var nearest = cat.kitten ? 4.0 : 10.0, other: Cat?
        for p in active {
            if p === cat || p.pair != nil || p.chase != nil || p.mode == .flee || p.mode == .shelter || p.social > time { continue }
            let d = (cat.point-p.point).walkLength
            if d < nearest && clear(cat,p.point) { other = p; nearest = d }
        }
        guard let other else { return }
        cat.pair = Pair(cat,other,time+nearest/0.75+3)
        other.pair = cat.pair
        cat.mode = .meet; other.mode = .meet
    }

    private func encounter(_ pair: Pair) {
        guard let a = pair.a, let b = pair.b, a.active && b.active && time <= pair.until else { separate(pair); return }
        if a.mode == .meet && (a.point-b.point).walkLength < 0.245*(a.size+b.size) {
            a.mode = .greet; b.mode = .greet
            pair.turn = time+1.6
        }
        if time < pair.turn || a.mode == .meet { return }
        if pair.leader == nil {
            if !a.kitten && !b.kitten && a.random() < 0.57 { separate(pair); return }
            pair.leader = a.kitten ? b : a
            pair.until = time+4.6
        } else { pair.leader = pair.leader === a ? b : a }
        let lead = pair.leader!, follow = lead === a ? b : a
        follow.mode = .pursue
        roam(lead,.play,(lead.point-follow.point).walkBearing)
        if lead.mode != .play { separate(pair); return }
        pair.turn = time+2.3
    }

    private func move(_ cat: Cat,_ target: WalkPoint,_ pace: Double,_ stop: Double,_ dt: Double) -> Double {
        if cat.sit > 0.5 || cat.sleep > 0.5 { return 0 }
        let delta = target-cat.point, d = delta.walkLength, angle = delta.walkBearing-cat.yaw
        let turn = atan2(sin(angle),cos(angle))
        let limit = (cat.mode == .flee ? 10.0 : 6.0)*dt
        if d > 0.01 { cat.yaw += walkClamp(turn,-limit,limit) }
        let speed = min(pace,max(0,d-stop)*5)*max(0,cos(turn))*(1-cat.sit)*(1-cat.sleep)
        let travel = min(max(0,d-stop),dt*(speed+(cat.speed-speed)*exp(-10*dt)))
        if travel < 0.00001 { return 0 }
        let point = cat.point+travel*walkAxis(cat.yaw)
        if !free(point) || crowd.traffic.motor?.clear(point.x,point.y) == false { return -1 }
        let y = crowd.elevation(point)
        if abs(y-cat.y) > 0.18 { return -1 }
        for other in active where cat !== other {
            let gap = (point-other.point).walkSquared, radius = 0.19*(cat.size+other.size)
            if gap < radius*radius && gap < (cat.point-other.point).walkSquared { return -1 }
        }
        if cat.child != nil && (cat.trail.last.map { (cat.point-$0).walkLength > 0.55 } ?? true) {
            cat.trail.append(cat.point)
            if cat.trail.count > 32 { cat.trail.removeFirst() }
        }
        cat.point = point; cat.y = y
        return travel
    }

    private func act(_ cat: Cat,_ dt: Double) {
        var target: WalkPoint?, pace = 0.0, stop = 0.0
        switch cat.mode {
        case .hunt:
            if let chase = cat.chase { target = chase.point; pace = time < chase.launch ? 0.27 : 4.2; stop = 0.1 }
        case .meet,.greet,.pursue:
            if let pair = cat.pair, let friend = pair.a === cat ? pair.b : pair.a {
                target = friend.point
                pace = cat.mode == .meet ? 0.92 : (cat.mode == .pursue ? 2.8 : 0)
                stop = (cat.mode == .pursue ? 0.34 : 0.222)*(cat.size+friend.size)
            }
        case .follow:
            target = cat.joinsAdult ? cat.adult?.point : cat.goal
            pace = 2.45; stop = cat.joinsAdult ? 0.7 : 0.12
        case .play,.flee,.shelter,.explore,.roam:
            target = cat.goal; pace = cat.pace
        default: break
        }
        let yaw = cat.yaw
        let travel = target.map { move(cat,$0,pace,stop,dt) } ?? 0
        if travel < 0 {
            if let pair = cat.pair { separate(pair) } else { rest(cat) }
        } else if let target, cat.pair == nil && (cat.point-target).walkLength < stop+0.06 { rest(cat) }
        cat.speed = travel > 0 ? travel/dt : cat.speed*exp(-18*dt)
        cat.sleep += ((cat.mode == .sleep ? 1.0 : 0.0)-cat.sleep)*(1-exp((cat.mode == .flee ? -12.0 : -3.0)*dt))
        cat.sit += ((cat.mode == .sit || cat.mode == .groom ? 1.0 : 0.0)-cat.sit)*(1-exp((cat.mode == .flee ? -12.0 : -5.0)*dt))
        // A tight pivot still needs footfalls. The paws sit about 13 cm
        // fore and aft of the body centre. Never advance on a rejected step.
        let distance = hypot(max(0,travel)/cat.size,0.13*(cat.yaw-yaw))
        if distance > 0 {
            cat.pose = Pose.gait(cat.speed)
            cat.step += distance/cat.pose.stride
        } else if cat.sleep > 0.5 {
            cat.pose = .sleep
        } else if cat.sit > 0.5 {
            cat.pose = cat.mode == .groom ? .groom : .sit
        } else {
            cat.pose = cat.mode == .sniff ? .sniff : .watch
        }
    }

    func update(_ dt: Double, time: Double, eye: SIMD3<Double>, low: Bool, pigeons: [Perch],
                emit: (Int,WildlifePose) -> Void) {
        self.eye = WalkPoint(eye.x,eye.z)
        self.time = time
        if low { settle() }
        for cat in active { cat.active = false }
        active.removeAll(keepingCapacity:true)
        families.removeAll { cat in
            let retire = (self.eye-cat.home).walkLength > 320 && (self.eye-cat.point).walkLength > 110 &&
                (cat.child.map { (self.eye-$0.point).walkLength > 47 } ?? true)
            if retire { keys.remove(cat.id/2) }
            return retire
        }
        guard low else { return }
        for cat in families {
            active.append(cat); cat.active = true
            if let child = cat.child { active.append(child); child.active = true }
        }
        for cat in active {
            if let pair = cat.pair, pair.a === cat || pair.a?.active != true { encounter(pair) }
            if let car = crowd.traffic.motor, let risk = car.approach(cat.point,.zero,margin:1.45),
               abs(cat.y-crowd.elevation(car.point)) < 2 {
                let away = risk.side < 0 ? -car.lateral : car.lateral
                if cat.mode == .flee && time < cat.until && (cat.goal-cat.point).along(away) > 0.2 { continue }
                if let pair = cat.pair { separate(pair) }
                cat.chase = nil
                roam(cat,.flee,away.walkBearing,car:car)
                continue
            }
            let d = cat.point-self.eye
            if time < cat.alert || d.walkLength > 45 { continue }
            cat.alert = time+0.32
            let near = d.walkLength < 1.25 && abs(eye.y-cat.y) < 2.4
            if cat.mode != .flee && (near || crowd.disturbance(cat.point.x,cat.y,cat.point.y)) {
                if let pair = cat.pair { separate(pair) }
                cat.chase = nil
                roam(cat,.flee,near ? d.walkBearing : (cat.home-cat.point).walkBearing)
                cat.alert = time+3
            }
        }
        for cat in active {
            if cat.pair != nil || cat.mode == .flee && time < cat.until { continue }
            if let chase = cat.chase, crowd.night || time < chase.launch && time >= chase.bird.depart { rest(cat) }
            if let adult = cat.adult, (cat.point-adult.point).walkLength > cat.range && time >= cat.rejoin {
                cat.rejoin = time+0.65
                cat.joinsAdult = clear(cat,adult.point)
                let goal = cat.joinsAdult ? adult.point : adult.trail.last(where:{
                    (cat.point-$0).walkLength > 0.35 && clear(cat,$0)
                })
                if let goal { cat.mode = .follow; cat.goal = goal; cat.until = time+4 }
                else { roam(cat) }
                continue
            }
            if cat.mode == .shelter && time < cat.until { continue }
            if cat.chase == nil && time >= cat.nap && (cat.adult == nil || cat.adult?.mode == .sleep || cat.adult?.mode == .sit) {
                cat.nap = time+9+cat.random()*10
                if let goal = quietSpot(cat) {
                    cat.mode = .shelter; cat.pace = 0.83; cat.goal = goal; cat.until = time+12
                    continue
                }
            }
            if cat.chase == nil && time >= cat.social && time >= cat.seek { invite(cat) }
            if cat.pair != nil { continue }
            if !crowd.night && (cat.point-self.eye).walkLength < 45 && !cat.kitten && time >= cat.hunt && cat.chase == nil {
                hunt(cat,pigeons)
            }
            if time >= cat.until {
                if cat.chase != nil || cat.mode == .explore || cat.mode == .roam || cat.mode == .flee { rest(cat) }
                else if cat.kitten || cat.random() < 0.22 || !excursion(cat) { roam(cat) }
            }
        }
        for cat in active {
            let close = (cat.point-self.eye).walkLength < 48
            cat.elapsed += dt
            if !close && cat.elapsed < 0.18 { continue }
            let start = cat.step
            var left = min(cat.elapsed,0.25)
            while left > 0 { act(cat,min(left,0.04)); left -= 0.04 }
            cat.elapsed = 0
            guard close else { continue }
            let phase, previous: Double
            switch cat.pose {
            case .watch,.sit: phase = time/4+cat.seed; previous = phase-dt/4
            case .groom,.sniff: phase = time*1.2+cat.seed; previous = phase-dt*1.2
            case .sleep: phase = 0; previous = 0
            default: phase = cat.step; previous = start
            }
            var pose = WildlifePose(cat.pose.rawValue,SIMD3(cat.point.x,cat.y,cat.point.y),cat.yaw,cat.size,phase)
            pose.startPhase = Float(previous)
            emit(cat.id,pose)
        }
    }

    func startles(_ point: SIMD3<Double>) -> Bool {
        let p = WalkPoint(point.x,point.z)
        return active.contains { cat in
            let radius = cat.speed > 1 ? 2.25 : 1.1
            return abs(cat.y-point.y) < 0.55 && (cat.point-p).walkSquared < radius*radius
        }
    }
}
