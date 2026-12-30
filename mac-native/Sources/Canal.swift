import Metal
import simd

// Downstream is positive chainage. The same hand, windlass, water level
// and gate interlocks serve the automatic keeper and the person at the bank.
final class Canal {
    fileprivate struct Site: Decodable {
        let name, number: String
        let x, z, high, low, axis, distance: Double
        let boat: Int
        var point: SIMD2<Double> { SIMD2(x,z) }
        var centre: SIMD3<Float> { SIMD3(Float(x),Float(high),Float(z)) }
    }

    fileprivate final class Boat: Decodable {
        enum CodingKeys: CodingKey { case s, direction, pace }
        var s, direction: Double
        let pace: Double
        var speed = 0.0, side = 0.0, wait = 0.0, travel = 0.0
    }

    private struct Chart: Decodable {
        struct Route: Decodable {
            let line: [SIMD4<Double>] // World x, z, width and chainage in metres.
            let level: Double
            let boats: [Boat]
            let locks: [Site]
        }
        struct Berth: Decodable { let x, z, water, yaw: Float }
        let halfLength, halfWidth, stride: Double
        let routes: [Route]
        let paths: [[SIMD2<Double>]]
        let moored: [Berth]
    }

    final class Lock {
        fileprivate let site: Site
        fileprivate let axis: SIMD2<Double>
        fileprivate var boat: Boat?
        fileprivate var gates = SIMD2<Double>.zero, paddles = SIMD2<Double>.zero
        private var inside = true, departing = false, wait = 7.0
        private var level: Double
        private var gear: (action:Int, opening:Bool, seconds:Double, duration:Double)?
        private var hint: String?, remaining = 0.0
        fileprivate(set) var manual = false
        private var entry: Int { (boat?.direction ?? 1)>0 ? 0 : 1 }
        private var passage: Bool { boat != nil && (departing || !inside && gates[entry]==1) }
        fileprivate var water: Double { site.low+(site.high-site.low)*level }
        var name: String { site.name }
        var canSkip: Bool { boat == nil && gear == nil }

        fileprivate init(_ site: Site, _ boat: Boat) {
            self.site = site
            self.boat = boat
            axis = SIMD2(cos(site.axis),sin(site.axis))
            level = boat.direction>0 ? 1 : 0
        }

        var status: String {
            if remaining>0, let hint { return hint }
            let traffic = boat.map { $0.direction>0 ? "Downbound" : "Upbound" } ?? "No boat"
            let state: String
            if let gear {
                if gear.action>=2 {
                    state = (gear.action==2 ? "Filling " : "Emptying ") + "\(Int((100*level).rounded()))%"
                } else {
                    state = (gear.opening ? "Opening " : "Closing ") + (gear.action==0 ? "upper" : "lower") + " gate"
                }
            } else if passage {
                state = departing ? "Boat leaving" : "Boat entering"
            } else if gates.x>0 { state = "Upper gate open" }
            else if gates.y>0 { state = "Lower gate open" }
            else { state = level==1 ? "Full" : "Empty" }
            return "\(site.number) · \(traffic) · \(state)"
        }

        func label(_ action: Int) -> String {
            if action>=2 { return action==2 ? "Fill" : "Empty" }
            return (gates[action]>0 ? "Close " : "Open ") + (action==0 ? "upper" : "lower")
        }

        func blocked(_ action: Int) -> String? {
            if gear != nil { return "Wait for the gear to stop" }
            if passage { return "Wait for the boat to clear the gate" }
            if action>=2 {
                if gates != .zero { return "Close the gate first" }
                if level==Double(3-action) { return action==2 ? "Already full" : "Already empty" }
            } else if level != Double(1-action) {
                return action==0 ? "Fill the chamber first" : "Empty the chamber first"
            }
            return nil
        }

        var next: Int? {
            if gear != nil || passage { return nil }
            if boat == nil { return gates.x>0 ? 0 : gates.y>0 ? 1 : nil }
            let end = inside ? 1-entry : entry
            if gates[1-end]>0 { return 1-end }
            if level != Double(1-end) { return end+2 }
            return gates[end]==0 ? end : nil
        }

        fileprivate func setManual(_ enabled: Bool) {
            manual = enabled
            hint = nil
        }

        fileprivate func start(_ action: Int) {
            hint = blocked(action)
            if hint != nil { remaining = 1.8; return }
            let duration = action<2 ? 2.2 : 5+3*(site.high-site.low)
            gear = (action,action<2 && gates[action]==0,0,duration)
        }

        fileprivate func advance(_ dt: Double) {
            remaining -= dt
            if var m = gear {
                m.seconds += dt
                let t = min(1,m.seconds/m.duration)
                if m.action<2 {
                    let sweep = t*t*(3-2*t)
                    gates[m.action] = m.opening ? sweep : 1-sweep
                } else {
                    // Wind up the rack before the head starts to fall.
                    // Flow through a sluice slows as the heads equalise.
                    let flow = min(1,max(0,(t-0.08)/0.84))
                    let head = (1-flow)*(1-flow)
                    paddles[m.action-2] = min(1,t*9,(1-t)*9)
                    level = m.action==2 ? 1-head : head
                }
                gear = t==1 ? nil : m
                if t==1 { wait = 1 }
            }
            if inside && gates[1-entry]==1 { departing = true }
            wait -= dt
            if !manual && wait<=0, let action = next { start(action) }
        }

        // A single reservation covers the boat from its approach until
        // the whole 21.2 m hull and the rudder have passed the leaf.
        fileprivate func limit(_ vessel: Boat, clear: Double) -> Double {
            let delta = (site.distance-vessel.s)*vessel.direction
            if boat == nil && delta>0 && delta<62 { boat = vessel }
            guard boat === vessel else { return delta>0 ? max(0,delta-56) : .infinity }
            if departing {
                if delta <= -clear {
                    boat = nil
                    departing = false
                    inside = false
                }
                return .infinity
            }
            if inside { return 0 }
            if gates[entry]<1 { return max(0,delta-clear) }
            let left = delta-1.18*vessel.direction
            if left<0.001 { inside = true; wait = 1; return 0 }
            return left
        }

        fileprivate func height(_ vessel: Boat, offset: Double) -> Double {
            if boat === vessel && (inside || passage) { return water }
            return offset>0 ? site.low : site.high
        }
    }

    private struct Route {
        let chart: Chart.Route
        let locks: [Lock]
        let length, clear: Double
        init(_ chart: Chart.Route, _ halfLength: Double) {
            self.chart = chart
            locks = chart.locks.map { Lock($0,chart.boats[$0.boat]) }
            length = chart.line.last!.w
            clear = halfLength+10.6+3.1
        }

        func at(_ s: Double) -> SIMD4<Double> {
            let line = chart.line
            var a = 0, b = line.count-1
            while b>a+1 {
                let mid = (a+b)/2
                if s<line[mid].w { b = mid } else { a = mid }
            }
            let p = line[a], q = line[b]
            return p+(q-p)*min(1,max(0,(s-p.w)/(q.w-p.w)))
        }

        func advance(_ dt: Double) {
            for lock in locks { lock.advance(dt) }
            for vessel in chart.boats {
                if vessel.wait>0 {
                    vessel.wait -= dt
                    if vessel.wait<=0 { vessel.direction *= -1 }
                    continue
                }
                let s = vessel.s, direction = vessel.direction
                let end = (direction>0 ? length-s : s)-12
                var left = end, passing = 0.0, pace = vessel.pace
                for lock in locks {
                    left = min(left,lock.limit(vessel,clear:clear))
                    if abs(lock.site.distance-s)<34 { pace = 1.12 }
                }
                for other in chart.boats where other !== vessel {
                    let gap = (other.s-s)*direction
                    if direction==other.direction {
                        if gap>0 { left = min(left,max(0,gap-28)) }
                    } else if abs(gap)<57 {
                        passing = max(passing,min(1,(57-abs(gap))/30))
                    }
                }
                let width = passing>0 ? min(at(s-9).z,at(s).z,at(s+9).z) : 0
                let side = direction*passing*min(1.22,max(0,width/2-1.1))
                vessel.side += max(-0.45*dt,min(0.45*dt,side-vessel.side))
                let speed = min(pace,sqrt(1.4*max(0,left)))
                vessel.speed += max(-0.7*dt,min(0.35*dt,speed-vessel.speed))
                let travel = max(0,min(left,vessel.speed*dt))
                vessel.travel += travel
                vessel.s += direction*travel
                if left<0.001 { vessel.speed = 0 }
                if end<0.001 { vessel.wait = 32 }
            }
        }

        func position(_ vessel: Boat) -> (point: SIMD3<Float>, axis: SIMD2<Double>) {
            // Use a long chord to follow a bend, then hold the lock's
            // rigid axis until both ends are clear of the coping.
            let bow = at(vessel.s+8.7), stern = at(vessel.s-8.7)
            var axis = simd_normalize(SIMD2(bow.x-stern.x,bow.y-stern.y))
            var mid = SIMD2(bow.x+stern.x,bow.y+stern.y)*0.5
            var water = chart.level
            for lock in locks {
                let d = vessel.s-lock.site.distance
                if abs(d)<clear {
                    let t = min(1,(clear-abs(d))/4)
                    mid += (lock.site.point+lock.axis*d-mid)*t
                    axis = simd_normalize(axis+(lock.axis-axis)*t)
                    water = lock.height(vessel,offset:d)
                    break
                }
                if d>0 { water = lock.site.low }
            }
            mid += SIMD2(-axis.y,axis.x)*vessel.side
            return (SIMD3(Float(mid.x),Float(water),Float(mid.y)),axis*vessel.direction)
        }
    }

    private let chart: Chart
    private let routes: [Route]
    private(set) var lock: Lock?
    private var time: Float = 0

    init(directory: URL) throws {
        let data = try Data(contentsOf:directory.appendingPathComponent("canal.json"))
        let survey = try JSONDecoder().decode(Chart.self,from:data)
        chart = survey
        routes = survey.routes.map { Route($0,survey.halfLength) }
    }

    func automatic() { lock?.setManual(false) }
    func toggle() { if let lock { lock.setManual(!lock.manual) } }
    func use(_ action: Int) {
        guard let lock, (0...3).contains(action) else { return }
        lock.setManual(true)
        lock.start(action)
    }
    func nextBoat() {
        guard let lock, lock.canSkip,
              let route = routes.first(where:{ $0.locks.contains { $0 === lock } }) else { return }
        for _ in 0..<7200 {
            route.advance(0.25)
            if lock.boat != nil { break }
        }
    }

    private lazy var display = LockDisplay(halfLength: chart.halfLength, halfWidth: chart.halfWidth)
    var seesWater: Bool { display.seesWater }
    func water(_ encoder: MTLRenderCommandEncoder) { display.water(encoder) }

    private func steerer(_ activity: Activity, index: Int, at centre: SIMD3<Float>, pose: simd_quatf) {
        // The curled hand sits on the elm grip at the stern dolly.
        let place = centre+pose.act(SIMD3(-8.972,0.211,-0.299))
        activity.place("tiller-\(index%3)",at:place,rotation:pose*yAxis(.pi/2),
                       scale:1,cycles:time*0.137+Float(index)*2.39)
    }

    // The leader stays on the surveyed horse road. Unhitch at bridge
    // holes and wherever the projected lead crosses the bank at a bend.
    private func tow(_ vessel: Boat, from centre: SIMD3<Float>, axis: SIMD2<Double>, pose: simd_quatf,
                     navigation: Navigation, activity: Activity) {
        let lead = SIMD2(Double(centre.x),Double(centre.z))+35*axis
        // Horse road between the Wolvercot approach and the Jericho fork.
        let south = 326+simd_dot(lead-SIMD2(-83,58),SIMD2(-sin(Double(surveyNorth)),cos(Double(surveyNorth))))
        guard south >= -3330 && south <= -195 else { return }
        var best = 100.0, position = SIMD2<Double>.zero, heading = axis
        for path in chart.paths {
            for i in 1..<path.count {
                let a = path[i-1], delta = path[i]-a
                let span = simd_length_squared(delta)
                if span<0.001 { continue }
                let t = simd_dot(lead-a,delta)/span
                if t<0 || t>1 { continue }
                let p = a+delta*t, distance = simd_distance_squared(p,lead)
                if distance>=best || distance<23 { continue }
                let along = delta/sqrt(span), alignment = simd_dot(along,axis)
                if abs(alignment)<0.95 { continue }
                best = distance
                position = p
                heading = alignment<0 ? -along : along
            }
        }
        guard best<100 else { return }
        let x = Float(position.x), z = Float(position.y)
        let dx = Float(heading.x), dz = Float(heading.y)
        let rise = navigation.height(x+0.65*dx,z+0.65*dz)-navigation.height(x-0.65*dx,z-0.65*dz)
        let along = yAxis(-atan2(dz,dx))
        let horse = SIMD3(x,navigation.height(x,z),z)
        let saddle = along*zAxis(atan2(rise,1.3))
        activity.place("tow horse",at:horse,rotation:saddle,scale:1,cycles:Float(vessel.travel/chart.stride))
        let side: Float = simd_dot(lead-position,SIMD2(heading.y,-heading.x))>0 ? 0.4 : -0.4
        let u = x+1.94*dx-side*dz, v = z+1.94*dz+side*dx
        activity.place("tow driver",at:SIMD3(u,navigation.height(u,v),v),rotation:along*yAxis(.pi/2),
                       scale:1,cycles:Float(vessel.travel/1.36))
        let stud = centre+pose.act(SIMD3(5.749,1.617,0))
        let eye = horse+saddle.act(SIMD3(-1.927,0.875,0))
        var a = stud
        for i in 1...12 {
            let t = Float(i)/12
            let b = stud+(eye-stud)*t-SIMD3(0,1.17*t*(1-t),0)
            let span = b-a
            activity.place("tow line",at:(a+b)*0.5,rotation:simd_quatf(from:SIMD3(0,1,0),to:simd_normalize(span)),
                           scale:simd_length(span)*0.5)
            a = b
        }
    }

    func frame(_ seconds: Float, eye: SIMD3<Float>, focus: SIMD3<Float>, activity: Activity, navigation: Navigation,
               wakes: inout [SIMD4<Float>]) {
        time += seconds
        display.begin()
        let first = wakes.count
        var nearby: Lock?
        for route in routes {
            route.advance(Double(seconds))
            for chamber in route.locks {
                let delta = chamber.site.centre-eye
                let range = delta.x*delta.x+delta.z*delta.z
                let reach = chamber.site.centre-focus
                if reach.x*reach.x+reach.z*reach.z<48*48 { nearby = chamber }
                if range<1600*1600 { display.show(chamber.site, water: chamber.water, gates: chamber.gates, paddles: chamber.paddles, activity: activity) }
            }
            for (i,vessel) in route.chart.boats.enumerated() {
                let (point,axis) = route.position(vessel)
                let dx = point.x-eye.x, dz = point.z-eye.z
                let range = dx*dx+dz*dz
                if range>=750*750 { continue }
                let pose = yAxis(-Float(atan2(axis.y,axis.x)))
                let name = "canal-\(2*(i%4)+(i%3==1 ? 0 : 1))"
                activity.place(name,at:point,rotation:pose,scale:1)
                if range<185*185 { steerer(activity,index:i,at:point,pose:pose) }
                if range<170*170 {
                    let bow = axis*(1+vessel.speed)
                    wakes.append(SIMD4(point.x,point.z,Float(bow.x),Float(bow.y)))
                }
                if range<230*230 && vessel.speed>0.05 {
                    tow(vessel,from:point,axis:axis,pose:pose,navigation:navigation,activity:activity)
                }
            }
        }
        for (i,berth) in chart.moored.enumerated() {
            let p = SIMD3(berth.x,berth.water,berth.z)
            if simd_distance_squared(eye,p)<185*185 { steerer(activity,index:i,at:p,pose:yAxis(berth.yaw)) }
        }
        wakes[0].y = Float(wakes.count-first)
        if nearby !== lock {
            automatic()
            lock = nearby
        }
    }
}

// The geometry and Metal passes depend only on a sampled level and gear positions.
final class LockDisplay {
    private let halfLength, halfWidth: Double
    private var sites: [Canal.Site] = []

    init(halfLength: Double, halfWidth: Double) {
        self.halfLength = halfLength
        self.halfWidth = halfWidth
    }

    convenience init(directory: URL, names: [String]) throws {
        struct Chart: Decodable {
            struct Route: Decodable { let locks: [Canal.Site] }
            let halfLength, halfWidth: Double
            let routes: [Route]
        }
        let data = try Data(contentsOf: directory.appendingPathComponent("canal.json"))
        let chart = try JSONDecoder().decode(Chart.self, from: data)
        self.init(halfLength: chart.halfLength, halfWidth: chart.halfWidth)
        let locations = chart.routes.flatMap(\.locks)
        sites = try names.map { name in
            guard let site = locations.first(where: { $0.name == name }) else { throw CocoaError(.fileReadCorruptFile) }
            return site
        }
    }

    func place(_ index: Int, water: Double, flags: UInt32, action: UInt32, progress: Double, activity: Activity) {
        guard sites.indices.contains(index) else { return }
        var gates = SIMD2<Double>.zero, paddles = SIMD2<Double>.zero
        for i in 0..<2 {
            let turn = action == UInt32(i+1) ? progress : 0
            gates[i] = flags & (4 << i) == 0 ? turn : 1-turn
            if action == UInt32(i+3) { paddles[i] = max(0, min(1, progress/0.08, (1-progress)/0.08)) }
        }
        show(sites[index], water: water, gates: gates, paddles: paddles, activity: activity)
    }

    // Match the packed Vertex and Pose used by the building pipeline.
    // A movable chamber writes both the depth prepass and river surface.
    private struct Corner {
        var point: MTLPackedFloat3
        let normal: UInt32 = 0x7f00
        let colour: UInt32 = 0x0000ffff
        let uv: SIMD2<Float16>
        init(_ x: Float, _ z: Float) {
            point = MTLPackedFloat3Make(x,0,z)
            uv = SIMD2(Float16(x),Float16(z))
        }
    }
    private struct Pond {
        let x, y, z, position: MTLPackedFloat3
        let tint: UInt32
        let flags: UInt32 = 1
    }
    private var pools: [Pond] = []
    private lazy var corners: [Corner] = {
        let x = Float(halfLength+0.02), z = Float(halfWidth+0.06)
        return [Corner(-x,-z),Corner(-x,z),Corner(x,-z),Corner(x,z)]
    }()
    var seesWater: Bool { !pools.isEmpty }

    func water(_ encoder: MTLRenderCommandEncoder) {
        guard seesWater else { return }
        corners.withUnsafeBytes { bytes in
            encoder.setVertexBytes(bytes.baseAddress!,length:bytes.count,index:1)
        }
        pools.withUnsafeBytes { bytes in
            encoder.setVertexBytes(bytes.baseAddress!,length:bytes.count,index:2)
            // No growth instances. The shared vertex function still
            // requires a bound shoot buffer on an otherwise empty pass.
            encoder.setVertexBytes(bytes.baseAddress!,length:bytes.count,index:6)
        }
        encoder.drawPrimitives(type:.triangleStrip,vertexStart:0,vertexCount:4,instanceCount:pools.count)
    }

    func begin() { pools.removeAll(keepingCapacity: true) }

    fileprivate func show(_ site: Canal.Site, water: Double, gates: SIMD2<Double>,
                          paddles: SIMD2<Double>, activity: Activity) {
        let centre = site.centre
        let c = Float(cos(site.axis)), s = Float(sin(site.axis))
        let head = paddles.x>0
        let difference = head ? site.high-water : water-site.low
        let flow = max(paddles.x,paddles.y)*min(1,sqrt(max(0,difference)))
        // Linear flow through the head and tail paddles occupies the
        // two otherwise empty colour channels of a level pool.
        let byte = UInt32((255*sqrt(flow)).rounded())
        pools.append(Pond(x:MTLPackedFloat3Make(c,0,s),y:MTLPackedFloat3Make(0,1,0),
                          z:MTLPackedFloat3Make(-s,0,c),position:MTLPackedFloat3Make(centre.x,Float(water),centre.z),
                          tint:0x09000000 | (head ? byte : byte<<8)))
        let frame = yAxis(-Float(site.axis)), side = Float(halfLength)
        let upper = centre+frame.act(SIMD3(-side,0,1.32))
        let lower = centre+frame.act(SIMD3(side,0,1.32))
        let tail = frame*yAxis(Float(gates.y)*(.pi/2))
        activity.place("lock head",at:upper,rotation:frame*yAxis(Float(gates.x)*(.pi/2)),scale:1)
        activity.place("tail-"+site.number,at:lower,rotation:tail,scale:1)
        let racks = centre+frame.act(SIMD3(-11.62,0.63*Float(paddles.x),0))
        activity.place("lock racks",at:racks,rotation:frame,scale:1)
        activity.place("lock paddles",at:lower+SIMD3(0,0.51*Float(paddles.y),0),rotation:tail,scale:1)
    }
}
