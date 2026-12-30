import Foundation
import simd

// A hired driver temporarily leaves the rank or regular round. The last
// vehicle in the fleet carries the fare through the ordinary spacing solver.
final class StreetCab {
    enum State: Int { case idle, coming, waiting, riding, arrived }
    struct Model: Decodable {
        let name: String
        let seat: SIMD3<Float>
        let look, facing: Float
    }
    final class Ride {
        var route: StreetRoute
        var start, length: Double
        let address: (point: StreetPoint, stop: StreetTraffic.Stop)?

        init(_ route: StreetRoute, start: Double, length: Double,
             address: (StreetPoint,StreetTraffic.Stop)? = nil) {
            self.route = route
            self.start = start
            self.length = length
            self.address = address
        }
    }

    var ranks = [StreetPoint]()
    var state = State.idle
    var source: StreetCart?
    var regular, scheduled, goal, preview: Ride?
    var resume: (route: StreetRoute, start: Double, travel: Double, end: Double)?
    var end = 0.0, blocked = 0.0, nextCheck = 0.0
    var outside = false
    var look = StreetPoint.zero, reference = StreetPoint.zero
    var riding: Bool { state == .riding || state == .arrived }
    var moving: Bool { state == .coming || state == .riding }
    var afterRejoin: Double { resume.map { $0.end-$0.travel } ?? 0 }
}

extension StreetTraffic {
    var remaining: Double { cabBusy ? max(0,fare.end-fleet.last!.travel) : 0 }

    private func rank(_ eye: StreetPoint, kind: String) -> StreetCart? {
        var best = 14.0, found: StreetCart?
        for c in fleet where c.parked && c.live && !c.duty && !c.away && (kind.isEmpty || c.cabType?.name == kind) {
            let d = min(distance(c.rear,eye),distance(c.horse,eye))
            if d < best { best = d; found = c }
        }
        return found
    }

    func waiting(_ eye: StreetPoint) -> Set<String> {
        var kinds = Set<String>()
        for c in fleet where c.parked && c.live && !c.duty && !c.away {
            if let type = c.cabType, min(distance_squared(c.rear,eye),distance_squared(c.horse,eye)) < 196 {
                kinds.insert(type.name)
            }
        }
        return kinds
    }

    // Draw up within calling distance, before a horse would reach a
    // caller standing directly in its path. Never wait across a gate.
    private func drawUp(_ probe: StreetCart, run: Double, eye: StreetPoint) -> (run: Double, score: Double)? {
        var best: (run: Double, score: Double)?
        for i in stride(from:0.0,through:run,by:1) {
            let delta = eye-probe.sample(i).point, d = length(delta)
            if d > 13 { continue }
            let body = probe.pose(i)
            if abs(dot(delta,body.normal)) < 1.45 && dot(delta,body.unit) > 0 && d < 5.8 { break }
            if gateAt(body) != nil { continue }
            let score = d+0.07*i
            if score < best?.score ?? .infinity { best = (i,score) }
        }
        return best
    }

    private struct Offer {
        let driver: StreetCart
        let run: Double
        var approach: (route: StreetRoute, start: Double)?
    }

    private func passing(_ candidates: [StreetCart], eye: StreetPoint) -> Offer? {
        var score = Double.infinity, best: Offer?
        for c in candidates where c.live && !c.parked && distance_squared(c.body.point,eye) <= 72*72 {
            guard gateAt(c.body)?.stopping != true, let stop = drawUp(c,run:72,eye:eye),
                  stop.run >= 1 || c.pace <= 0.1, stop.score < score else { continue }
            best = Offer(driver:c,run:stop.run)
            score = stop.score
        }
        return best
    }

    private func dispatch(_ candidates: [StreetCart], eye: StreetPoint, yaw: Double, stop: Stop) -> Offer? {
        guard let c = candidates.first(where:{ !$0.parked && (!$0.live || distance_squared($0.body.point,eye) > 160*160) })
        else { return nil }
        let axis = normalize(cabs.edges[stop.road].delta)
        let reach = dot(eye-stop.point,StreetPoint(axis.y,-axis.x)) < 0 ? 170.0 : -170.0
        let forward = StreetPoint(sin(yaw),-cos(yaw)), side = StreetPoint(cos(yaw),sin(yaw))
        var best: Offer?
        let probe = StreetCart(-1)
        probe.envelope = c.envelope
        // Prefer a short approach along the caller's own street. The
        // entire team must enter off camera or beyond the draw range.
        for rank in [stop.point+axis*reach]+fare.ranks {
            guard distance_squared(rank,stop.point) >= 90*90,
                  let from = nearestRoad(rank,pickup:false,on:cabs),
                  let route = cabRoute(from,stop,driver:fleet.last!,seed:c.id,destination:eye) else { continue }
            probe.route = route
            let last = route.length-5
            for run in stride(from:30.0,through:last,by:4) {
                if let best, run >= best.run { break }
                probe.start = last-run
                let body = probe.pose(), delta = body.point-eye, d = length(delta)
                if d < 26 || d < 150 && dot(forward,delta)+9 > abs(dot(side,delta)) { continue }
                guard entryClear(body,eye,among:fleet), let approach = drawUp(probe,run:run,eye:eye) else { continue }
                best = Offer(driver:c,run:approach.run,approach:(route,probe.start))
                break
            }
            if let best, best.run <= 30 { break }
        }
        return best
    }

    func hail(_ eye: StreetPoint, yaw: Double, kind: String) -> Bool {
        guard !cabBusy, let cab = fleet.last else { return false }
        let parked = rank(eye,kind:kind)
        let pickup = nearestRoad(eye,pickup:true,on:cabs)
        guard let stop = pickup ?? (rank(eye,kind:"") != nil ? nearestRoad(eye,pickup:false,on:cabs) : nil)
        else { return false }
        let offer: Offer
        if let parked {
            offer = Offer(driver:parked,run:0)
        } else {
            let candidates = fleet.filter { c in
                !c.hired && c.cabType != nil && !c.duty && (kind.isEmpty || c.cabType?.name == kind) &&
                    !c.away && !c.home && c.overtake == nil
            }
            guard let match = passing(candidates,eye:eye) ?? dispatch(candidates,eye:eye,yaw:yaw,stop:stop)
            else { return false }
            offer = match
        }
        let c = offer.driver
        c.away = true
        fare.source = c
        fare.blocked = 0
        fare.end = offer.run
        cab.cabType = c.cabType
        cab.id = c.id
        cab.team = c.team
        cab.envelope = c.envelope
        cab.route = offer.approach?.route ?? c.route
        cab.start = offer.approach?.start ?? c.start+c.travel
        cab.travel = 0
        cab.pace = offer.run > 0 ? c.pace : 0
        cab.odometer = c.odometer
        cab.active = true
        cab.speed = 3.6
        cab.live = false
        cab.motorStop = false
        cab.overtake = nil
        cab.invalidate()
        if parked == nil && offer.approach == nil {
            fare.regular = .init(cab.route,start:cab.start+offer.run,length:cab.route.length)
        }
        fare.state = offer.run > 0 ? .coming : .waiting
        publishFare()
        return true
    }

    // The last five metres carry the horse beyond the rear axle. Draw
    // back further where the stop would obstruct the sweep of the gates.
    func safeEnd(_ route: StreetRoute) -> Double {
        let probe = StreetCart(-1)
        probe.route = route
        var end = route.length-5
        while end > 0 && gateAt(probe.pose(end)) != nil { end -= 0.5 }
        return max(0,end)
    }

    private func plan(_ point: StreetPoint) -> StreetCab.Ride? {
        let cab = fleet.last!
        let start = cab.route.sample(cab.start+fare.end)
        let horse = cab.route.sample(cab.start+fare.end+2.91).point
        let axis = horse == start.point ? start.direction : normalize(horse-start.point)
        guard let from = nearestRoad(start.point,pickup:false,on:cabs),
              let to = nearestRoad(point,pickup:false,on:cabs),
              let route = cabRoute(from,to,driver:cab,seed:cab.id,departing:(start.point,axis),destination:point) else { return nil }
        let end = safeEnd(route)
        guard end > 0 else { return nil }
        return .init(route,start:0,length:end,address:(point,to))
    }

    func proposedRide(_ point: StreetPoint) -> StreetCab.Ride? {
        guard cabBusy, fare.scheduled == nil, fare.goal == nil else { return nil }
        // Book the route shown on the map. The caller can still step
        // into the approach and change the actual departure point.
        if fare.preview?.address?.point != point { fare.preview = plan(point) }
        return fare.preview
    }

    private func board(_ cab: StreetCart, _ ride: StreetCab.Ride) {
        fare.nextCheck = 4
        fare.goal = ride
        fare.scheduled = nil
        fare.state = .riding
        fare.end = ride.length
        fare.outside = false
        cab.route = ride.route
        cab.start = ride.start
        cab.travel = 0
        cab.pace = 0
        cab.invalidate()
        if cab.live { cab.body = cab.pose() }
    }

    func book(_ point: StreetPoint? = nil) -> Bool {
        guard cabBusy, fare.scheduled == nil, fare.goal == nil, let cab = fleet.last else { return false }
        let ride: StreetCab.Ride?
        if let point { ride = proposedRide(point) }
        else if let regular = fare.regular { ride = regular }
        else {
            let start = cab.route.sample(cab.start+fare.end).point
            ride = fare.ranks.first { distance_squared($0,start) > 500*500 }.flatMap(plan)
        }
        guard let ride else { return false }
        fare.preview = nil
        if fare.state == .waiting { board(cab,ride) }
        else { fare.scheduled = ride }
        publishFare()
        return true
    }

    func arrive(_ dt: Double, _ eye: StreetPoint) {
        guard fare.moving, let cab = fleet.last else { return }
        if fare.state == .riding && fare.resume == nil {
            fare.nextCheck -= dt
            if fare.nextCheck <= 0 {
                fare.nextCheck = 4
                reconsider(cab)
            }
        }
        let stopped = cab.live && cab.pace < 0.1 && gateAt(cab.body) == nil
        let short = stopped && cab.motorStop
        if short && fare.state == .riding && fare.resume == nil { fare.end = cab.travel }
        if fare.state == .coming && cab.travel < fare.end {
            // A caller can step into the approach, or a parked motor
            // occupy the last yards. Depart from the actual stopping point.
            let near = stopped && cab.overtake == nil && distance_squared(cab.body.point,eye) < 100
            fare.blocked = near ? fare.blocked+dt : 0
            if !short && fare.blocked < 0.75 { return }
            fare.end = cab.travel
            fare.preview = nil
            fare.regular?.start = cab.start+fare.end
            if let address = fare.scheduled?.address { fare.scheduled = plan(address.point) }
        }
        if cab.travel < fare.end { return }
        if let resume = fare.resume {
            cab.route = resume.route
            cab.travel = resume.travel
            cab.start = resume.start
            fare.end = resume.end
            fare.resume = nil
            cab.invalidate()
            cab.body = cab.pose()
            return
        }
        cab.pace = 0
        if fare.state == .riding { fare.state = .arrived }
        else if let ride = fare.scheduled { board(cab,ride) }
        else { fare.state = .waiting }
    }

    func toggleFare() {
        guard fare.riding else { return }
        fare.outside.toggle()
        fare.reference = fare.look
        publishFare()
    }

    private func alight(_ p: StreetBody) -> SIMD3<Float> {
        func eye(_ q: StreetPoint) -> SIMD3<Float> {
            SIMD3(Float(q.x),Float(ground.height(q.x,q.y)+1.65),Float(q.y))
        }
        for r in [2.1,2.8,3.5,4.3,5,6,8,10,14] {
            for d in [r,-r] {
                for u in [0.0,-1,1,-2,2] {
                    let q = p.rear+p.normal*d+p.unit*u
                    if ground.clear(q.x,q.y) && clearForWalker(q.x,q.y) && freightClear(q.x,q.y) && clear(q.x,q.y,0.35) {
                        return eye(q)
                    }
                }
            }
        }
        return eye(p.rear-2*p.unit)
    }

    private func turnHome(_ source: StreetCart, _ cab: StreetCart) {
        // Complete a pass before turning home. Keep the original track
        // while the spacing solver finishes easing the wheels back in.
        let finish = cab.overtake.map { $0.start+$0.span-cab.travel+3 } ?? 0
        let start = cab.start+cab.travel
        let p = cab.pose()
        let departure = finish != 0 ? cab.route.sample(start+finish) : (point:p.rear,direction:p.unit)
        let stop = source.route.sample(source.start+source.travel)
        var line = [StreetPoint]()
        for d in stride(from:0.0,to:finish,by:0.5) { line.append(cab.route.sample(start+d).point) }
        line.append(departure.point)
        line.append(departure.point+2.91*departure.direction)
        if let from = nearestRoad(departure.point,pickup:false,on:cabs),
           let to = nearestRoad(stop.point-9*stop.direction,pickup:false,on:cabs),
           let approach = cabRoute(from,to,driver:cab,seed:source.id,departing:departure,destination:stop.point) {
            for i in stride(from:3.0,to:approach.length-5,by:1.5) { line.append(approach.sample(i).point) }
        }
        line.append(stop.point-3*stop.direction)
        line.append(stop.point)
        line.append(stop.point+5*stop.direction)
        source.route = StreetRoute(line:line)
        source.start = 0
        source.travel = 0
        source.speed = 3
        source.pace = cab.pace
    }

    func leaveCab() -> SIMD3<Float>? {
        guard let source = fare.source, let cab = fleet.last else { return nil }
        let eye = fare.riding ? alight(cab.pose()) : nil
        let driven = cab.odometer-source.odometer
        source.odometer = cab.odometer
        source.away = false
        if cab.route === source.route {
            if !source.parked {
                source.travel = cab.start+cab.travel-source.start
                source.pace = cab.pace
            }
        } else {
            source.regularRound = (source.route,source.start,source.travel,source.speed,source.parked)
            if source.parked && driven < 3 {
                // A cancellation just off the stand only needs a few
                // paces backwards, following the same wheel tracks.
                source.route = cab.route
                source.start = cab.travel
                source.travel = 0
                source.speed = 0.7
                source.pace = 0
                source.backing = true
            } else {
                turnHome(source,cab)
            }
            source.parked = false
        }
        if var pass = cab.overtake {
            pass.start += source.travel-cab.travel
            source.overtake = pass
            cab.overtake = nil
        }
        source.invalidate()
        // An occupied crossing has to clear before the gates close. Keep
        // the same driver present rather than asking to re-enter the lane.
        source.live = cab.live && gateAt(cab.body) != nil
        if source.live { source.body = source.pose() }
        cab.active = false
        cab.live = false
        cab.pace = 0
        fare.state = .idle
        fare.source = nil
        fare.preview = nil
        fare.scheduled = nil
        fare.regular = nil
        fare.goal = nil
        fare.resume = nil
        fare.outside = false
        publishFare()
        return eye
    }
}
