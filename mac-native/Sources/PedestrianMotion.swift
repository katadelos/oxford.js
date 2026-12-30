import Foundation

extension Pedestrians {
    // Every test in this pass sees the same start-of-step positions.
    func steer() {
        var settled = [StreetWalker]()
        settled.reserveCapacity(near.count)
        for p in near {
            p.inStreet = frame
            if snow && p.moving { p.motion *= p.child || p.pace < 0.91 ? 0.8 : 0.89 }
            if p.tracked || !p.moving { settled.append(p) }
        }
        if settled.count < near.count {
            for p in near where !p.tracked && p.moving {
                p.position = settle(p,settled)
                p.base = p.position
                p.paved = paved(p.base)
                settleHeight(p)
                settled.append(p)
            }
        }
        negotiate()
        near.sort { $0.base.x == $1.base.x ? $0.id < $1.id : $0.base.x < $1.base.x }
        var first = 0
        for p in near {
            while p.base.x-near[first].base.x > 9 { first += 1 }
            p.neighbours.removeAll(keepingCapacity:true)
            for i in first..<near.count {
                let q = near[i]
                if q.base.x-p.base.x > 9 { break }
                if q !== p && abs(q.base.y-p.base.y) <= 9 { p.neighbours.append(q.id) }
            }
        }
        plans.decide(choose)
        for p in near {
            if p.moving { prepare(p) }
            else if p.counter { atCounter(p) }
        }
        for p in near where p.moving { plan(p) }
        for p in near where p.moving { strideStep(p) }
        for p in near where p.moving { clearance(p) }
        for p in near where p.moving { takeStep(p) }
    }

    private func settle(_ p: StreetWalker,_ settled: [StreetWalker]) -> WalkPoint {
        func room(_ v: WalkPoint) -> Bool {
            guard free(v), traffic.clear(v.x,v.y,0) else { return false }
            for q in settled where abs(q.height-p.height) < 0.58 && (q.base-v).walkSquared < 0.49 { return false }
            return abs(elevation(v)-p.height) < 0.25
        }
        if room(p.base) { return p.base }
        if let side = traffic.besideTeam(p.base.x,p.base.y), room(side) { return side }
        for ring in 1...7 {
            let n = ring*6
            for i in 0..<n {
                let angle = p.heading+Double(i%2 == 0 ? i : -i-1) * .pi/Double(n)
                let point = p.base+0.38*Double(ring)*walkAxis(angle).walkRight
                if room(point) { return point }
            }
        }
        return p.base
    }

    func space(_ p: StreetWalker,_ q: StreetWalker) -> Double {
        p.inFile && q.inFile ? 0.575 : (p.together(q) ? 0.596 : 0.62)
    }

    private func strideStep(_ p: StreetWalker) {
        let velocity = p.velocity ?? .zero, previous = velocity.walkLength
        let lateral = p.inFile ? (p.filePoint-p.base).along(p.fileAxis.walkRight) : 0
        let shift = p.inFile && abs(lateral) > 0.006 && previous < 0.54
        let proposed = p.inFile ? 0.87*p.fileAxis+lateral*p.fileAxis.walkRight : (p.planned ?? p.walkSpeed*p.axis)
        let wanted = min(p.walkSpeed,proposed.walkLength)
        let bearing = wanted > 0.04 ? proposed.walkBearing : (p.direction ?? p.heading)
        let aside = dt > 0 && p.walkSpeed > 0 && p.motorSide == 0 && (shift || p.escape?.slip == true && previous < 0.54)
        let yaw = previous > 0.04 && !p.aside ? velocity.walkBearing : (p.direction ?? p.heading)
        let turn = atan2(sin(bearing-yaw),cos(bearing-yaw))
        let limit = dt*(p.motorSide != 0 ? 5.1 : 2.36-0.91*walkEase(previous,0.12,1.32))
        let facing = yaw+walkClamp(turn*(1-exp(-6.8*dt)),-limit,limit)
        let target = wanted*max(0,cos(bearing-facing))
        var speed = walkClamp(target,previous-3.6*dt,previous+(p.motorSide != 0 ? 4.2 : 2.15)*dt)
        if aside {
            let toward = shift ? lateral*p.fileAxis.walkRight : p.escape!.path[0]-p.base
            let d = toward.walkLength, pace = min(0.46,p.walkSpeed,d/dt,6*d)
            let change = toward*pace/max(d,0.001)-velocity
            let v = velocity+change*min(1,2.15*dt/max(0.001,change.walkLength))
            p.delta = dt*v
            speed = v.walkLength; p.direction = yaw
        } else {
            p.direction = facing
            p.delta = speed*dt*walkAxis(facing)
        }
        p.aside = aside; p.fraction = 1; p.limit = nil; p.stepY = p.height
        if speed < 0.001 { return }
        var t = dt > 1/15.0+0.000001 ? 0.5 : 1.0
        while t <= 1 {
            let at = p.base+t*p.delta, y = elevation(at)
            if !free(at) { p.limit = .wall }
            else if !predict(p,at,0).isFinite { p.limit = .team }
            else if abs(y-p.stepY) > 0.235 { p.limit = .level }
            else if walking && p.distance < 2 && (at-eye).walkSquared < 0.58*0.58 &&
                (at-eye).walkSquared < (p.base-eye).walkSquared { p.limit = .observer }
            if p.limit != nil { p.fraction = 0; return }
            p.stepY = y
            t += 0.5
        }
    }

    private func clearance(_ p: StreetWalker) {
        for id in p.neighbours {
            let q = people[id], v = q.base-p.base
            if v.x > 1.75 { break }
            if abs(q.height-p.height) > 0.58 || v.walkSquared > 1.75*1.75 { continue }
            let closing = v.along(p.delta)
            if closing <= 0 { continue }
            let other = q.moving ? max(0,-v.along(q.delta)) : 0
            let d = v.walkLength, room = max(0,d-space(p,q))*d
            if room < p.fraction*(closing+other) {
                p.fraction = room/(closing+other); p.limit = .walker
            }
        }
    }

    private func takeStep(_ p: StreetWalker) {
        if p.fraction > 0 && p.fraction < 1 {
            let point = p.base+p.fraction*p.delta
            if !free(point) || abs(elevation(point)-p.height) > 0.235 || !predict(p,point,0).isFinite { p.fraction = 0 }
        }
        p.braking = p.fraction < 0.999
        p.position = p.base+p.fraction*p.delta
        if p.fraction == 1 {
            p.height = p.stepY
            p.groundPoint = p.position
        } else { settleHeight(p) }
        p.lastFrame = frame
        p.heading = p.direction ?? p.heading
        p.axis = walkAxis(p.heading)
        if dt > 0 {
            let v = p.fraction*p.delta/dt
            p.velocity = v
            p.speed = v.walkLength/(p.party?.pace ?? p.pace)
            p.gait = p.speed
        }
        p.paved = paved(p.position)
    }

    func straight(_ a: WalkPoint, _ b: WalkPoint) -> Bool {
        let n = max(1,Int(ceil((a-b).walkLength/0.23)))
        var y = elevation(a)
        for j in 1...n {
            let point = a+(b-a)*Double(j)/Double(n)
            if !clear(point) { return false }
            let z = elevation(point)
            if abs(z-y) > 0.23 { return false }
            y = z
        }
        return true
    }
}
