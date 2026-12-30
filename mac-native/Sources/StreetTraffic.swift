import Foundation
import simd

// The entire fleet and the hired driver's journey live on Navigation's
// street queue. Only visible team poses and the fare leave that queue.
final class StreetTraffic {
    let ground: StreetGround, rail: Railway
    let gates: [RailCrossing]
    let output: NSMutableData
    let fare = StreetCab()
    var cabBusy: Bool { fare.state != .idle }
    var yard: StreetYard?
    private var roundCheck = 0.0, nextRound = 0
    var fleet: [StreetCart] = [], active: [StreetCart] = [], nearby: [StreetCart] = []
    var indexed: [Int] = [], cartJumps: [String:Int] = [:]
    var walkers: [StreetPoint] = []
    var motor: StreetMotor?
    var motorContact = SIMD4<Double>.zero
    var motorCount = 0, time = 0.0
    var roundSeed: UInt32 = 0
    let freight: StreetFreight
    var reservations: [StreetReservation] = []
    var obstacles: [StreetBody] = []
    private var ranks: [Int:[StreetPoint]] = [:], stands: [StreetBody] = []
    let cabs = StreetNetwork(), motoring = StreetNetwork()
    private(set) var shelter = SIMD3<Double>.zero

    private init(_ ground: StreetGround, _ rail: Railway, _ output: NSMutableData, _ freight: StreetFreight) {
        self.freight = freight
        self.ground = ground
        self.rail = rail
        gates = rail.crossings.filter { !$0.foot }
        self.output = output
    }

    // The exporter fits each lane against the same kerbs, trees and
    // standings used by the web service. Offsets are in doubles.
    private struct Plan: Decodable {
        struct Part: Decodable {
            let offset, count: Int
        }
        struct Driver: Decodable {
            let length: Double
            let segments: Part
        }
        let motors: Int
        let drivers: [Driver]
        let types: [StreetCab.Model]
        let dispatch: [StreetPoint]
        let edges, graph, ranks, stands, state, out, back: Part
        let doors: [Double]
    }

    static func load(directory: URL, ground: StreetGround, rail: Railway, output: NSMutableData) throws -> StreetTraffic {
        let plan = try JSONDecoder().decode(Plan.self,from:Data(contentsOf:directory.appendingPathComponent("routes.json")))
        let data = try Data(contentsOf:directory.appendingPathComponent("routes.bin"),options:.alwaysMapped)
        return try data.withUnsafeBytes { bytes in
            let values = bytes.bindMemory(to:Double.self)
            let invalid = CocoaError(.fileReadCorruptFile)
            func part(_ p: Plan.Part) throws -> [Double] {
                guard p.offset >= 0, p.count >= 0, p.count <= values.count-p.offset else { throw invalid }
                return Array(values[p.offset..<(p.offset+p.count)])
            }
            guard data.count%8 == 0, plan.motors >= 0, plan.motors <= plan.drivers.count,
                  plan.state.count == 64+48*plan.drivers.count, plan.edges.count%8 == 0,
                  plan.graph.count >= 5, plan.ranks.count%2 == 0, plan.stands.count%6 == 0,
                  24+(plan.drivers.count+25)*12 <= output.length/4 else { throw invalid }

            let freight = try StreetFreight(out:part(plan.out),back:part(plan.back),doors:plan.doors)
            let sim = StreetTraffic(ground,rail,output,freight)
            sim.motorCount = plan.motors
            sim.fare.ranks = plan.dispatch
            sim.fleet.reserveCapacity(plan.drivers.count+1)
            try part(plan.state).withUnsafeBufferPointer { rows in
                for (i,driver) in plan.drivers.enumerated() {
                    guard driver.length > 0, driver.segments.count > 0,
                          driver.segments.count%6 == 0 else { throw invalid }
                    let r = rows.baseAddress!.advanced(by:64+i*48)
                    let c = StreetCart(i)
                    c.route = StreetRoute(driver.length,try part(driver.segments))
                    c.start = r[0]; c.travel = r[1]; c.pace = r[2]; c.odometer = r[3]; c.speed = r[4]
                    if r[5] >= 0 {
                        guard let k = Int(exactly:r[5]), plan.types.indices.contains(k) else { throw invalid }
                        c.cabType = plan.types[k]
                    }
                    c.parked = r[25] != 0; c.clearOfGate = r[33]
                    c.id = Int(r[34]); c.team = Int(r[35]); c.model = Int(r[38]); c.wheelbase = r[39]
                    c.motorRow = Int(r[40]); c.track = r[41]; c.duty = r[44] != 0
                    c.envelope = StreetEnvelope(axle:r[36],pair:r[37] != 0,halfLength:r[42],halfWidth:r[43])
                    sim.fleet.append(c)
                }
                sim.yard = StreetYard(sim.fleet,rows.baseAddress!)
            }
            try sim.survey(part(plan.edges),part(plan.graph),part(plan.ranks),part(plan.stands))
            // The spare carriage follows every regular driver, including
            // the last brougham at the station, just as in streetTraffic().
            let cab = StreetCart(sim.fleet.count)
            cab.hired = true
            sim.fleet.append(cab)
            return sim
        }
    }

    func tick(_ dt: Double, eye: SIMD3<Double>, night: Double, walking: Bool, yaw: Double, pitch: Double) {
        let point = StreetPoint(eye.x,eye.z)
        advance(dt,walking ? point : nil,night != 0,fare.moving,remaining)
        roundCheck -= dt
        if roundCheck <= 0 {
            roundCheck = 0.05
            let c = fleet[nextRound]
            nextRound = (nextRound+1)%fleet.count
            if !c.hired { reconsider(c) }
        }
        fare.look = .init(yaw,pitch)
        if cabBusy {
            arrive(dt,point)
            publishFare()
        }
        forecast(dt,point,fare.moving)
        freight.advance(dt,point,ground,output)
        publish(point,eye.y)
    }

    func publishFare() {
        let out = output.mutableBytes.assumingMemoryBound(to:Float.self)
        out[1] = Float(fare.state.rawValue)
        out[2] = Float(remaining+fare.afterRejoin)
        out[3] = fare.outside ? 1 : 0
        guard fare.riding, let cab = fleet.last, let model = cab.cabType else { return }
        out[9] = model.seat.x; out[10] = model.seat.y; out[11] = model.seat.z
        out[13] = model.facing; out[15] = model.look
        let p = cab.pose(), axle = p.envelope.axle, centre = p.rear+p.unit*axle
        let left = centre+p.normal*0.85, right = centre-p.normal*0.85
        let l = ground.height(left.x,left.y), r = ground.height(right.x,right.y)
        let rear = (l+r)/2, h = ground.height(p.horse.x,p.horse.y)
        let level = rear-axle*(h-rear)/(2.91-axle), heading = atan2(p.u,p.v)
        out[4] = Float(p.x); out[5] = Float(level); out[6] = Float(p.z)
        out[7] = Float(heading); out[8] = Float(atan2(h-level,2.91)); out[14] = Float(atan2(l-r,1.7))
        if out[3] != 0 {
            let target = p.point+1.32*p.unit
            let turn = heading-Double.pi-0.35-fare.look.x+fare.reference.x
            let scale = cos(max(-1.23,min(-0.12,-0.28+fare.look.y-fare.reference.y)))
            let axis = StreetPoint(sin(turn),cos(turn))*scale
            out[12] = 6.9
            for t in stride(from:2.0,to:6.9,by:0.4) {
                let q = target+t*axis
                if !ground.clear(q.x,q.y) { out[12] = Float(t-0.4); break }
            }
        }
    }

    func stationArrival() { yard?.arrival() }

    private func cell(_ p: StreetPoint) -> Int { Int(floor(p.x/16))+65536*Int(floor(p.y/16)) }

    private func survey(_ edges: [Double], _ graph: [Double], _ rank: [Double], _ parked: [Double]) {
        shelter = SIMD3(graph[0],graph[1],graph[2])
        roundSeed = UInt32(graph[3])
        var k = 5
        for _ in 0..<Int(graph[4]) {
            fleet[Int(graph[k])].roundAnchor = (Int(graph[k+1]),graph[k+2] != 0)
            k += 3
        }
        cabs.install(edges[...],graph[k...],motoring:false)
        for i in stride(from:0,to:rank.count,by:2) {
            let p = StreetPoint(rank[i],rank[i+1])
            StreetNetwork.visit(p,p,1.48,16) { ranks[$0,default:[]].append(p) }
        }
        for i in stride(from:0,to:parked.count,by:6) {
            let p = StreetPoint(parked[i],parked[i+1]), u = StreetPoint(parked[i+2],parked[i+3])
            let e = StreetEnvelope(axle:parked[i+4] > 1.6 ? -0.6 : 0,pair:parked[i+5] != 0)
            stands.append(.init(point:p,unit:u,rear:p,horse:p+2.91*u,envelope:e,unhitched:false))
        }
    }

    func drivable(_ p: StreetPoint) -> Bool {
        ground.pavement(p.x,p.y) == 0 && unobstructed(p)
    }

    func unobstructed(_ p: StreetPoint) -> Bool {
        ground.clear(p.x,p.y) &&
            ranks[cell(p)]?.contains { distance_squared(p,$0) < 1.48*1.48 } != true
    }

    func walkable(_ x: Double,_ z: Double) -> Bool {
        ground.clear(x,z) && !stands.contains { $0.gap(x,z) < 0 }
    }

    func freightClear(_ x: Double,_ z: Double) -> Bool { freight.clear(x,z) }

    func clearForWalker(_ x: Double,_ z: Double) -> Bool {
        let p = StreetPoint(x,z)
        if yard?.clear(p) == false { return false }
        for c in fleet where c.live && simd_abs(c.body.point-p).max() < 5 && c.body.covers(p) { return false }
        return true
    }

    func quiet(_ x: Double,_ z: Double) -> Bool {
        !nearby.contains { distance_squared($0.body.point,.init(x,z)) < 441 }
    }

    func clear(_ x: Double,_ z: Double,_ seconds: Double = 0) -> Bool {
        let p = StreetPoint(x,z), r = 5+4.4*seconds
        for c in nearby where distance_squared(p,c.body.point) <= r*r {
            if c.body.covers(p) { return false }
            if seconds <= 0 || c.samples <= 0 { continue }
            for i in 1...c.samples {
                if Double(i)*0.2 >= seconds { break }
                if c.sweep[i].covers(p) { return false }
            }
            if c.at(seconds).covers(p) { return false }
        }
        return true
    }

    func besideTeam(_ x: Double,_ z: Double) -> StreetPoint? {
        let p = StreetPoint(x,z)
        for c in nearby where c.body.covers(p) {
            let b = c.body, side = dot(p-b.point,b.normal)
            for d in [1.62,2.1,-1.62,-2.1] {
                let q = p+b.normal*((side < 0 ? -d : d)-side)
                if ground.clear(q.x,q.y) && clearForWalker(q.x,q.y) { return q }
            }
        }
        return nil
    }

    func disturbance(_ x: Double,_ y: Double,_ z: Double) -> Bool {
        let p = StreetPoint(x,z)
        for c in nearby {
            if distance_squared(p,c.rear)+(y-c.y)*(y-c.y) < 20.25 || distance_squared(p,c.horse)+(y-c.h)*(y-c.h) < 20.25 { return true }
        }
        return false
    }

    private func forecast(_ dt: Double,_ eye: StreetPoint,_ moving: Bool) {
        time += dt
        for c in nearby where !c.live || distance_squared(c.body.point,eye) > 16900 {
            c.people.removeAll(keepingCapacity:true)
            c.yieldWalker = nil
            c.stopForWalker = .infinity
            c.walkerPace = .infinity
        }
        walkers.removeAll(keepingCapacity:true)
        nearby.removeAll(keepingCapacity:true)
        for c in fleet where c.live && distance_squared(c.body.point,eye) <= 16900 {
            c.y = ground.height(c.rear.x,c.rear.y)
            c.h = ground.height(c.horse.x,c.horse.y)
            c.moving = !c.parked && (!c.hired || moving)
            c.crawl = c.pace < 0.34 ? c.crawl+dt : 0
            c.project(c.moving ? .infinity : 0,.infinity)
            let open = c.moving && !c.backing && c.roadRoom > 1.2, ahead = c.sweep[min(12,c.samples)]
            c.junction = open && (dot(c.body.unit,ahead.unit) < 0.97 || cabs.junction(c.horse) || cabs.junction(ahead.horse))
            if !open || c.odometer >= c.clearAt || time >= c.clearBy { c.takingTurn = false }
            if !open || c.takingTurn { c.delay = 0 }
            else if c.yieldWalker != nil && c.pace < 0.82 { c.delay += dt }
            else { c.delay = max(0,c.delay-dt*(c.pace > 1 ? 2 : 0.25)) }
            if c.delay > (c.junction ? 1.25 : 2.3) {
                c.takingTurn = true
                c.clearAt = c.odometer+6.6
                c.clearBy = time+9
            }
            nearby.append(c)
        }
    }

    private func publish(_ eye: StreetPoint,_ y: Double) {
        let out = output.mutableBytes.assumingMemoryBound(to:Float.self)
        let motors = out.advanced(by:output.length/4-(25+motorCount)*12)
        motors.update(repeating:0,count:motorCount*12)
        var count = 0
        for c in fleet where c.live {
            let p = c.body, d = distance_squared(eye,p.rear)
            if !c.hired && d > 19600 { continue }
            if c.motor {
                let r = motors.advanced(by:c.motorRow)
                let a = c.wheelbase/2, w = c.track/2, centre = (p.rear+p.horse)/2
                let b = c.pose(-a), f = c.pose(a)
                r[0] = Float(c.model); r[1] = Float(centre.x); r[2] = Float(centre.y)
                r[3] = Float(p.u); r[4] = Float(p.v); r[5] = Float(c.odometer)
                r[6] = Float(dot(b.unit,f.normal)); r[7] = Float(dot(b.unit,f.unit))
                for i in 0..<4 {
                    let q = centre+p.unit*(i < 2 ? a : -a)+p.normal*(i%2 == 0 ? w : -w)
                    r[8+i] = Float(ground.height(q.x,q.y))
                }
                continue
            }
            let axle = p.envelope.axle
            func wheel(_ offset: Double) -> (Double,Float) {
                let centre = p.rear+offset*p.unit, left = centre+0.85*p.normal, right = centre-0.85*p.normal
                let l = ground.height(left.x,left.y), r = ground.height(right.x,right.y)
                return ((l+r)/2,Float(atan2(l-r,1.7)))
            }
            let (rear,roll) = wheel(axle), h = ground.height(p.horse.x,p.horse.y)
            let level = rear-axle*(h-rear)/(2.91-axle)
            if !c.hired && d+(level+1-y)*(level+1-y) > 19600 { continue }
            let r = out.advanced(by:24+count*12)
            r[0] = Float(c.team); r[1] = Float(p.rear.x); r[2] = Float(level); r[3] = Float(p.rear.y)
            r[4] = Float(atan2(p.u,p.v)); r[5] = Float(atan2(h-level,2.91)); r[6] = roll
            r[7] = Float(c.odometer); r[8] = Float(c.groundSpeed)
            if axle != 0 {
                let (front,angle) = wheel(1.38)
                r[9] = Float(front); r[10] = angle
            }
            r[11] = c.hired ? 1 : 0
            count += 1
        }
        out[0] = Float(count)
    }
}
