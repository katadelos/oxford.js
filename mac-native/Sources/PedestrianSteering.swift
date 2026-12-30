import Foundation

extension Pedestrians {
    // Preserve the last agreement until clear. Oncoming walkers choose
    // the same hand in opposite local frames.
    private func passing(_ p: StreetWalker) {
        if p.speaking || p.meeting != nil { return }
        if let pass = p.passing {
            let q = people[pass.other], d = q.base-p.base
            if q.inStreet == frame && time < pass.until && d.along(p.axis) > -0.92 && d.walkSquared < 39 { return }
            p.passing = nil
        }
        var best: StreetWalker?, priority = 0.0, side = 0.0
        for id in p.neighbours {
            let q = people[id], d = q.base-p.base
            if d.x > 6 { break }
            if p.together(q) || abs(q.height-p.height) > 0.58 || d.walkSquared > 36 || d.along(p.axis) < -0.24 { continue }
            let align = q.axis.along(p.axis), across = d.along(p.axis.walkRight)
            if align > 0.7 && q.moving && p.walkSpeed < q.motion+0.12 && !q.stuck && !p.stuck { continue }
            let v = (q.velocity ?? .zero)-p.axis*p.walkSpeed
            let t = walkClamp(-v.along(d)/(0.02+v.walkSquared),0,2.9)
            let distance = (d+t*v).walkSquared
            if distance > 1.18 || q.moving && abs(align) < 0.58 { continue }
            let cost = (1.2-distance)/(t+0.48)
            if cost <= priority { continue }
            best = q; priority = cost
            if let other = q.passing, other.other == p.id && align < -0.6 { side = other.side }
            else { side = abs(across) < (align < -0.6 ? 0.42 : 0.19) || across >= 0 ? 1 : -1 }
        }
        guard let best else { return }
        p.party?.squeeze = time+1.2
        let until = time+(best.moving && p.axis.along(best.axis) > 0.65 ? 5 : 3.1)
        p.passing = WalkPassing(other:best.id,axis:p.axis,until:until,side:side)
    }

    private func shoulder(_ p: StreetWalker,_ pass: WalkPassing,_ velocity: WalkPoint) -> Double {
        let q = people[pass.other], d = p.base-q.base, v = velocity-(q.velocity ?? .zero)
        let closing = v.along(pass.axis)
        if closing < 0.05 { return 0 }
        let t = -d.along(pass.axis)/closing
        if t < 0 || t > 2.9 { return 0 }
        let side = (d+t*v).along(pass.axis.walkRight)
        return abs(side) > 0.3 ? (side < 0 ? -1 : 1) : 0
    }

    private func linger(_ p: StreetWalker) {
        let until = p.speaking ? p.chatUntil : p.browseUntil
        if p.pauseUntil != until {
            let v = p.base, axis = p.axis
            let edge = ground.kerb(v.x,v.y,axis.x,axis.y) ?? 0
            let across = edge == 0 ? 0 : (edge > 0 ? -0.5 : 0.5)
            p.pause = v; p.pauseUntil = until
            for factor in [1,0.55] {
                let point = v+factor*(0.24*axis+across*axis.walkRight)
                if paved(point,0.26) && free(point) && free((point+v)*0.5) { p.pause = point; break }
            }
        }
        p.aim = p.pause
        let gap = (p.aim-p.base).walkLength
        p.walkSpeed = gap < 0.14 ? 0 : min(0.72,1.6*gap)
    }

    private func passage(_ p: StreetWalker) {
        guard p.meeting == nil, !p.speaking, time >= p.vergeUntil, time >= p.browseUntil,
              let route = p.route, route.length-p.along >= 1.3 else { return }
        let point = route.at(p.along+min(p.lookAhead,1.2))
        let origin = point.point, axis = point.axis, right = axis.walkRight
        if free(origin+1.05*right) || free(origin-1.05*right) || !free(origin) { return }
        var other: StreetWalker?, nearest = 9.0
        for id in p.neighbours {
            let q = people[id], d = q.base-p.base
            if !q.moving || q.axis.along(axis) > -0.65 || abs(q.height-p.height) > 0.58 { continue }
            let along = d.along(axis)
            if along < -0.7 || along >= nearest || abs(d.along(right)) > 1.1 { continue }
            nearest = along; other = q
        }
        if other != nil { p.party?.opposed = time+2.1; p.opposed = time+2.1 }
        if time >= (p.party?.opposed ?? p.opposed) { return }
        func edge(_ sign: Double, _ point: WalkPoint) -> Double {
            var d = 0.0
            for pitch in [0.16,0.08,0.04,0.02,0.01,0.005] {
                while d+pitch <= 1.05 && free(point+sign*(d+pitch)*right) { d += pitch }
            }
            return d
        }
        let left = edge(-1,origin), rightEdge = edge(1,origin)
        if left+rightEdge > 1.24 { return }
        p.party?.squeeze = time+1.4
        let t = (origin-p.base).along(axis), projected = origin-t*axis
        if t < 0.3 || t > 2 { return }
        if let q = other, nearest > 1.5 && left+rightEdge < 0.9 {
            let inside = !free(q.base+right) && !free(q.base-right)
            if inside || q.group < p.group {
                for side in [1.0,-1.0] {
                    let v = projected+side*right
                    if !free(v) || !free((projected+v)*0.5) { continue }
                    p.aim = v; p.walkSpeed = min(p.walkSpeed,0.58,(v-p.base).walkLength)
                    return
                }
            }
        }
        let margin = min(0.016,0.1*(left+rightEdge)), d = rightEdge-margin
        let v = origin+d*right
        if !free(v) || !free((v+p.base)*0.5) || !free(projected) { return }
        let near = edge(1,projected)-margin
        if abs(near-d) > 0.22 { return }
        let delta = v-projected-near*right
        p.aim = v; p.inFile = true; p.filePoint = v; p.fileAxis = delta/delta.walkLength
    }

    private func verge(_ p: StreetWalker) {
        guard p.party == nil, p.meeting == nil, !p.speaking, p.crossing != .committed,
              time >= p.browseUntil, let route = p.route, route.length-p.along >= 4 else { p.vergeUntil = 0; return }
        let axis = route.at(p.along+2.5).axis
        guard let edge = ground.kerb(p.goal.x,p.goal.y,axis.x,axis.y), edge != 0, abs(edge) <= 3.1,
              paved(p.goal), !(wet && p.umbrella) else { p.vergeUntil = 0; return }
        let sign = edge < 0 ? -1.0 : 1.0
        if time >= p.vergeUntil {
            let chance = wet ? 6 : (p.pace < 0.91 ? 14 : (p.passing != nil ? 74 : 33))
            if (p.identity.seed >> 8)%100 >= chance || time < p.vergeCheck || !p.paved { return }
            p.vergeCheck = time+3
            let d = edge+sign*0.73
            for k in 0...3 {
                let at = p.goal+axis.walkRight*d+Double(k)*0.72*axis
                if !free(at) || paved(at) || predict(p,at,1.65+0.45*Double(k)) > 0.06 { return }
            }
            p.vergeUntil = time+6+Double(p.id%9)
            p.vergeCheck = p.vergeUntil+4
        }
        let d = edge+sign*(0.65+0.48*Double((p.identity.seed >> 15)%53)/53)
        let at = p.goal+axis.walkRight*d
        if !free(at) || predict(p,at,1.7) > 0.1 { p.vergeUntil = 0; return }
        p.aim = at; p.verge = at
    }

    // Only neighbours whose moving discs can reach a candidate affect
    // its trajectory. The hard end-of-step clearance still checks everyone.
    private func invite(_ p: StreetWalker) {
        let delta = p.aim-p.base, length = delta.walkLength
        let speed = min(p.walkSpeed,sqrt(3.8*length))
        let axis = length > 0.03 ? delta/length : p.axis
        let hand = p.crossing == .passing ? p.side : 0
        plans.begin(p,speed*axis,hand != 0 ? hand : (p.passing?.side ?? 0),hand != 0)
        let pad = 1.31+0.275*max(0,(p.velocity?.walkLength ?? 0)-speed)
        for id in p.neighbours {
            let q = people[id], d = q.base-p.base
            if abs(q.height-p.height) > 0.58 || d.walkSquared > 81 { continue }
            let together = p.together(q), align = p.axis.along(q.axis)
            let v = q.moving ? (q.velocity ?? .zero) : .zero
            let a = v.walkSquared-speed*speed, b = d.along(v)-pad*speed
            let t = a > 0 ? walkClamp(-b/a,0,2.9) : 0
            if d.walkSquared-pad*pad+min(t*(2*b+a*t),2.9*(2*b+2.9*a)) > 0 { continue }
            let head = d.along(axis)
            if head < -1.12 && align > 0.67 { continue }
            var weight = 1.0
            if together { weight = 0.68 }
            else if abs(align) < 0.67 && q.moving {
                let own = head/max(0.25,speed), theirs = -d.along(q.axis)/max(0.25,q.motion)
                if own < theirs-0.22 || abs(own-theirs) <= 0.22 && p.group < q.group { weight = 0.31 }
            }
            let radius: Double
            if p.escape?.other == id { radius = 0.7 }
            else if together { radius = 0.77 }
            else if wet && p.umbrella && q.umbrella { radius = 1.28 }
            else { radius = align > 0.76 && head > 0 && q.moving ? 1.29 : 1.04 }
            plans.include(d,v,radius,weight)
            if !together && head > 0.1 && head < 3.2 && abs(d.along(axis.walkRight)) < 1.18 { p.party?.squeeze = time+1 }
        }
        if walking && p.distance < 6 && abs(eyeHeight-p.height-1.6) < 1.15 {
            plans.include(eye-p.base,.zero,1.16,1.5)
        }
        if let motor = traffic.motor, max(abs(p.base.x-motor.x),abs(p.base.y-motor.z)) <= 12+3*abs(motor.speed) {
            let d = motor.length/2-0.59, n = max(1,Int(ceil(d)))
            let axis = WalkPoint(motor.s,-motor.c)
            for i in (-n)...n {
                let v = WalkPoint(motor.x,motor.z)+axis*(Double(i)*d/Double(n))
                plans.include(v-p.base,motor.speed*axis,motor.width/2+0.58,2)
            }
        }
        plans.finish()
    }

    func choose(_ request: StreetPlans.Request) {
        let p = request.p
        guard p.inStreet == frame, p.route === request.route, request.meeting == (p.meeting != nil), p.tracked else { return }
        let rows = plans.rows, start = request.at
        let a = WalkPoint(Double(rows[start]),Double(rows[start+1])), v = WalkPoint(Double(rows[start+2]),Double(rows[start+3]))
        let horizon = p.focused ? plans.slices.count : 5
        let urgent = p.motorSide != 0 || p.escape?.other != nil || p.crossing == .passing && p.passPoint != nil
        let reach = max(p.escape?.slip == true ? 0.14 : 0.55,(p.aim-p.base).walkLength)
        let until = reach/max(0.01,a.walkLength)
        let flags = p.paved && paved(p.goal,0.1) && p.meeting == nil && time >= p.vergeUntil
        var best = Double.infinity, side = 0.0
        for (index,direction) in plans.directions.enumerated() {
            let j = request.options+3*index, u = WalkPoint(Double(rows[j+1]),Double(rows[j+2]))
            var cost = Double(rows[j]), hand = 0.0
            if cost >= best { continue }
            if urgent { cost += 1.3*direction.z*direction.z+6*(1-direction.w)*(1-direction.w) }
            else if let pass = p.passing {
                hand = shoulder(p,pass,u)
                if hand != 0 && hand != pass.side { cost += pass.committed ? (p.stuck ? 0.65 : 4.5) : 0.23 }
            }
            if p.braking || p.stuck { cost += departure(p,u) }
            if cost >= best { continue }
            for k in 0..<horizon {
                let s = plans.slices[k], t = s.x
                if k > 0 && t > until+0.1 { break }
                let point = p.base+s.y*v+s.z*u+s.w*a
                if !free(point) { cost += k < 2 ? 24 : 8/(t*t); break }
                let risk = predict(p,point,t)
                if !risk.isFinite { cost += k < 2 ? 32 : 9/(t*t); break }
                cost += risk*(1.75-0.44*t)
                if k == 1 {
                    let offset = 0.16*p.axis.walkRight, l = free(point+offset), r = free(point-offset)
                    if !l || !r { cost += (l || r) ? 0.54 : 3.2 }
                }
                if flags && !paved(point,0.09) { cost += wet ? 0.18 : (p.passing != nil ? 0.04 : 0.095) }
                if wet && k < 4 && !flags && !paved(point) &&
                    ground.gutter(point) { cost += 0.14 }
                if cost >= best { break }
            }
            if cost < best { best = cost; p.planned = u; p.turn = direction.z; side = hand }
        }
        if side != 0 { p.passing?.side = side; p.passing?.committed = true }
    }

    private func makeWay(_ p: StreetWalker,_ car: StreetMotor) -> Double? {
        let pace = min(p.approachPace,p.walkSpeed)
        guard let risk = car.approach(p.base,p.approach*pace,margin:0.78) else {
            if p.motorSide != 0 && time < p.motorUntil && free(p.motorPoint) {
                p.aim = p.motorPoint
                return (p.aim-p.base).walkLength < 0.12 ? 0 : 2.05
            }
            return nil
        }
        let (side,across,edge) = risk
        if abs(side) > edge+1 { return nil }
        if abs(side) >= edge {
            p.motorSide = side < 0 ? -1 : 1
            p.motorPoint = p.base; p.motorUntil = time+0.3
            return 0
        }
        let preferred = abs(side) > 0.45 || across == 0 ? side : across
        let hand = p.motorSide != 0 ? p.motorSide : (preferred < 0 ? -1.0 : 1.0)
        for target in [hand,-hand] {
            let d = target*(edge+0.35)-side, n = Int(ceil(abs(d)/0.22))
            let step = (d/Double(n))*car.lateral
            if !(1...n).allSatisfy({ i in
                let q = p.base+Double(i)*step
                return free(q) && traffic.clear(q.x,q.y) && abs(elevation(q)-p.height) <= 0.23
            }) { continue }
            p.motorSide = target; p.motorUntil = time+0.55
            p.motorPoint = p.base+d*car.lateral
            p.aim = p.motorPoint
            return 2.05
        }
        return nil
    }

    func plan(_ p: StreetWalker) {
        p.walkSpeed = (p.meeting != nil ? p.pace : p.motion)*p.target
        if let group = p.party { company(p,group) }
        if p.party == nil && p.meeting == nil && p.waitFor == nil && p.paved && p.motion > 0 &&
            (time < p.browseUntil || p.speaking && p.target < 0.2) { linger(p) }
        p.walkSpeed = p.yielding ? 0 : min(p.walkSpeed,p.trafficPace)
        let previous = p.motorSide
        if let car = traffic.motor, let pace = makeWay(p,car) {
            p.walkSpeed = pace
            p.inFile = false; p.vergeUntil = 0; p.yielding = pace == 0
        } else { p.motorSide = 0 }
        if previous != p.motorSide { p.nextPlan = time }
        if time < p.nextPlan { return }
        p.nextPlan = time+(p.motorSide != 0 ? 0.09 : (p.focused ? 0.18 : 0.29)+0.016*Double(p.id%5))
        p.verge = nil; p.inFile = false
        if (p.base-p.anchor).walkSquared > 0.48*0.48 || p.walkSpeed < 0.2 || p.meeting != nil || p.speaking {
            p.progressAt = time; p.anchor = p.base; p.stuck = false
        }
        if p.motorSide != 0 && p.walkSpeed > 0 { invite(p); return }
        detour(p)
        if p.walkSpeed == 0 { p.passing = nil; p.planned = .zero; p.turn = 0; return }
        passing(p)
        let crossing = p.crossing == .passing ? p.passPoint : nil
        if crossing == nil && p.escape == nil { passage(p) }
        if p.inFile { p.escape = nil; p.vergeUntil = 0 }
        else if p.escape == nil && p.stuck && time >= p.offerAgain {
            p.offerAgain = time+0.9
            giveWay(p,crossing)
        }
        if p.escape?.other != nil || p.escape?.withdraw == true { follow(p) }
        else if let point = crossing, free(point) { p.aim = point; p.vergeUntil = 0 }
        else if p.escape != nil { follow(p) }
        else if !p.inFile { verge(p) }
        invite(p)
    }
}
