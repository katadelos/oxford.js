import Foundation

extension Pedestrians {
    func populate(_ survey: WalkSurvey) {
        for a in survey.fixed {
            people.append(StreetWalker(people.count,WalkPoint(a[0],a[1]),a[2],vendor:a[3] != 0,
                                       market:a[4] != 0,counter:a[5] != 0))
        }
        for j in network.nodes.indices {
            let q = network.nodes[j]
            if q.first < 0 || q.demand == 0 { continue }
            let n = Int(floor(q.demand/27+WalkGraph.roll(j,173)))
            var i = 0
            while i < n {
                let id = people.count, r = WalkGraph.roll(id,j)
                let size = q.groups && r < 0.24 ? (r < 0.048 ? 3 : 2) : 1
                let party = size > 1 ? WalkingParty(id,size) : nil
                let purpose: WalkUse
                switch q.kind {
                case .college, .shopping: purpose = q.kind
                case .station: purpose = .service
                default: purpose = size > 1 ? .promenade : [WalkUse.shopping,.service,.promenade,.home][id%4]
                }
                guard let route = network.plan(j,purpose,(id+1)*197,size:size) else { break }
                let d = route.length*(0.03+0.92*WalkGraph.roll(j,id))
                for _ in 0..<size {
                    let p = StreetWalker(people.count,q.point,route:route,party:party)
                    p.purpose = purpose
                    p.along = d
                    people.append(p)
                }
                i += size
            }
        }
        workings = survey.arrivals
        for row in survey.forecourt {
            let start = WalkPoint(row[0],row[1])
            guard let route = network.arrival(start,WalkPoint(row[2],row[3])) else { continue }
            for _ in 0..<6 {
                let p = StreetWalker(people.count,start,route:route)
                p.purpose = .arrival
                p.arrival = route
                arrivals.append(p)
                people.append(p)
            }
        }
        for a in survey.porters {
            let p = StreetWalker(people.count,WalkPoint(a[0],a[1]),a[2])
            p.talking = false
            people.append(p)
        }
        for row in survey.gates {
            guard let gate = rail.crossings.first(where:{ $0.id == row.id }) else { continue }
            let route = WalkRoute(Array(row.points.indices),row.points.map { WalkNode(point:$0,width:0) })
            var walkers = [StreetWalker]()
            for stop in row.stops {
                for i in stride(from:gate.foot ? 0 : 1,through:0,by:-1) {
                    let phase = (Double(people.count)*0.618034).truncatingRemainder(dividingBy:1)
                    let start = stop-6-Double(i*27)-12*phase, at = route.at(start)
                    let p = StreetWalker(people.count,at.point,at.heading,route:route)
                    p.progress = start
                    p.start = start
                    p.pace = max(1.12,p.pace)
                    walkers.append(p)
                    people.append(p)
                }
            }
            gates.append(WalkGate(gate:gate,people:walkers,stops:row.stops,span:row.span,
                                  length:route.length,jump:gate.jump))
        }
        for p in people where p.slot == 0 {
            locate(p)
            if p.moving && p.progress == nil { travellers.append(p) }
        }
    }

    func advanceGates(_ dt: Double) {
        for (i,service) in workings.enumerated() {
            let d = (rail.clock-service[0]).truncatingRemainder(dividingBy:service[1])
            if (d < 0 ? d+service[1] : d) > 15 || lastArrival == i { continue }
            lastArrival = i
            traffic.stationArrival()
            var slot = 0
            for p in arrivals where p.release == nil || p.finished {
                p.release = time+3+Double(slot)*2.4
                p.restUntil = 0; p.along = 0; p.finished = false; p.seenAt = nil
                p.speed = 1; p.target = 1
                slot += 1
                if slot == 6 { break }
            }
        }
        for i in gates.indices {
            let walk = gates[i], gate = walk.gate
            func inside(_ p: StreetWalker) -> Bool {
                walk.stops.contains { p.progress! > $0 && p.progress! < $0+walk.span }
            }
            if gate.jump != walk.jump {
                gates[i].jump = gate.jump
                if gate.closed && walk.people.contains(where:inside) {
                    for p in walk.people { p.progress = p.start; p.speed = 0 }
                }
            }
            for (j,p) in walk.people.enumerated() {
                let next = walk.people[(j+1)%walk.people.count], start = p.progress!
                var gap = (next.progress!-start+walk.length).truncatingRemainder(dividingBy:walk.length)-1.45
                if gate.stopping {
                    for stop in walk.stops where start <= stop { gap = min(gap,stop-start) }
                }
                p.speed = gap < 0.02 ? 0 : min(1,p.speed+1.3*dt,gap/p.pace*1.8)
                let d = min(max(0,gap),p.speed*p.pace*dt)
                p.progress = (start+d).truncatingRemainder(dividingBy:walk.length)
                p.step += d * .pi/(0.57+0.11*p.pace)
                if gate.stopping && inside(p) { gate.walkBusy = true }
            }
        }
    }

    // Bucket the full bounds of a journey once. Rebook only at departure.
    private func locate(_ p: StreetWalker) {
        if let b = p.bounds {
            for j in b.z...b.w {
                for i in b.x...b.y {
                    let key = i+j*65536
                    if let index = streets[key]?.firstIndex(of:p.id) { streets[key]!.remove(at:index) }
                }
            }
        }
        let low = p.route?.low ?? p.position, high = p.route?.high ?? p.position, pad = radius+8
        let b = SIMD4(Int(floor((low.x-pad)/128)),Int(floor((high.x+pad)/128)),
                      Int(floor((low.y-pad)/128)),Int(floor((high.y+pad)/128)))
        p.bounds = b
        for j in b.z...b.w {
            for i in b.x...b.y { streets[i+j*65536,default:[]].append(p.id) }
        }
    }

    private func routine(_ p: StreetWalker) {
        guard let purpose = p.purpose, purpose != .arrival, p.slot == 0, p.day != day else { return }
        p.day = day
        let evening = day == 3 || day == 4
        if day == 5 { p.intent = .home }
        else if evening { p.intent = p.party == nil ? .home : .promenade }
        else if purpose == .college { p.intent = day == 1 ? .meal : .lecture }
        else if purpose == .service && day == 0 { p.intent = .errand }
        else { p.intent = purpose }
        switch p.intent {
        case .lecture,.errand: p.urgency = 1.08
        case .promenade where evening: p.urgency = 0.86
        case .home: p.urgency = 1.05
        default: p.urgency = 1
        }
    }

    private func setOut(_ p: StreetWalker) {
        guard let old = p.route else { return }
        let size = p.party?.size ?? 1
        if let arrival = p.arrival, old !== arrival && p.lastFrame != frame-1 {
            network.release(old,size:size)
            p.finished = true; p.route = arrival
            locate(p)
            return
        }
        p.departures += 1
        guard let next = network.plan(old.path.last!,p.intent ?? p.purpose!,p.identity.seed+p.departures*103,
                                      previous:old.path[old.path.count-2],size:size) else { return }
        if old !== p.arrival { network.release(old,size:size) }
        for j in p.id..<(p.id+size) {
            let q = people[j]
            q.route = next; q.along = 0; q.restUntil = 0
            q.nextPlan = time; q.nextSight = time; q.passing = nil; q.escape = nil
            q.localFrame = -2
        }
        locate(p)
    }

    private func destination(_ p: StreetWalker) {
        if p.restUntil != 0 {
            if time >= p.restUntil { setOut(p) }
            return
        }
        guard let route = p.route, route.length-p.along <= 0.48, p.meeting == nil,
              (route.at(route.length).point-p.position).walkSquared <= 1.35*1.35 else { return }
        p.restUntil = time+(route.destination == .college ? p.wait : 0.15)
    }

    private func travel(_ p: StreetWalker) {
        if p.finished || p.arrival != nil && time < (p.release ?? .infinity) { return }
        var t = p.seenAt ?? p.release ?? 0
        if t >= time { return }
        let speed = p.pace*p.urgency
        if p.restUntil != 0 {
            t = p.restUntil
            if time >= t { setOut(p) }
        }
        if !p.finished && p.restUntil == 0, let route = p.route {
            let arrive = t+(route.length-p.along)/speed
            p.along = min(route.length,p.along+speed*(time-t))
            if time >= arrive {
                p.restUntil = arrive+(route.destination == .college ? p.wait : 0.15)
                if time >= p.restUntil {
                    let depart = p.restUntil
                    setOut(p)
                    if !p.finished { p.along = min(p.route!.length,(time-depart)*speed) }
                }
            }
        }
        p.seenAt = time
    }

    private func bias(_ p: StreetWalker,_ width: Double) -> Double {
        min(0.63,width*(0.23+0.38*(Double(p.id)*0.618034).truncatingRemainder(dividingBy:1)))
    }

    private func place(_ p: StreetWalker, _ lead: StreetWalker) -> Bool {
        let route = p.route!, d = lead.along
        var at = route.at(d)
        let file = p.party != nil && at.right < 0.52
        if file { p.party?.file = 1 }
        let behind = p.party == nil ? 0 : (file ? 0.92*Double(p.slot) : (p.slot == 2 ? 0.92 : 0))
        let offset = p.party == nil ? bias(p,at.right) : (file ? 0 : [-0.41,0.41,0][p.slot])
        p.along = max(0,d-behind)
        if behind > 0 { at = route.at(p.along) }
        if route.length-p.along > 0.48 && (at.point-eye).walkSquared > (radius+0.63)*(radius+0.63) { return false }
        let point = at.point+at.axis.walkRight*offset
        p.position = clear(point) && (!paved(at.point) || paved(point,0.12)) ? point : at.point
        p.heading = at.heading
        p.step = p.identity.phase+p.along * .pi/0.65
        p.nextPlan = time; p.nextSight = time; p.passing = nil; p.escape = nil; p.planned = nil
        p.velocity = nil; p.speed = 1; p.gait = 1
        return true
    }

    private func aim(_ p: StreetWalker, _ lead: StreetWalker) {
        let route = p.route!
        var at = route.at(p.along+2.5)
        if route.length-p.along > 2.5 && (at.point-p.position).walkSquared < 0.47*0.47 {
            p.along += 2.5
            at = route.at(p.along+2.5)
        }
        let offset = p.party == nil ? bias(p,at.right) : 0
        let target = at.point+offset*at.axis.walkRight
        p.goal = offset != 0 && clear(target) && (!paved(at.point) || paved(target,0.12)) ? target : at.point
        if !p.tracked || time >= p.nextSight {
            p.nextSight = time+0.21
            p.lookAhead = 2.5
            for d in [2.0,1.5,1.0,0.5] {
                if !clear(p.position+(p.goal-p.position)*(d/2.5)) { p.lookAhead = d }
            }
        }
        if p.lookAhead < 2.5 { p.goal = route.at(p.along+p.lookAhead).point }
        let delta = p.goal-p.position
        if delta.walkSquared > 0.04 { p.heading = delta.walkBearing }
        p.motion = lead.restUntil != 0 ? 0 : lead.pace*lead.urgency*(0.84+0.16*walkEase(at.right,0.18,0.65))
    }

    private func cruise(_ p: StreetWalker, _ lead: StreetWalker) {
        let route = p.route!
        p.motion = lead.restUntil == 0 ? lead.pace*lead.urgency : 0
        let behind = p.slot == 1 ? 0.92*(p.party?.file ?? 0) : 0.95
        let separation = p.slot == 0 ? 0 : lead.along-p.along-behind
        let speed = walkClamp(p.motion*p.cruise+separation*0.65,0,lead.pace+0.45)
        p.along = min(route.length,p.along+speed*dt)
        let at = route.at(p.along)
        let offset = p.party.map { (1-$0.file)*[-0.41,0.41,0][p.slot] } ?? bias(p,at.right)
        let point = at.point+offset*at.axis.walkRight
        let delta = (offset != 0 && clear(point) ? point : at.point)-p.position
        let d = delta.walkLength, t = d > 0 ? min(1,(speed+0.25)*dt/d) : 0
        p.position += delta*t
        p.speed = speed/lead.pace; p.gait = p.speed
        p.velocity = dt > 0 ? delta*t/dt : .zero
        if d > 0.0001 { p.heading = delta.walkBearing }
        p.lastFrame = frame
        p.step += d*t * .pi/0.65
        distant.append(p)
    }

    private func following() {
        if time < nextCruise { return }
        nextCruise = time+0.32
        distant.sort { $0.position.x < $1.position.x }
        for (i,p) in distant.enumerated() {
            p.cruise = 1
            if p.distance > 200 { continue }
            for j in (0..<i).reversed() {
                let q = distant[j], delta = p.position-q.position
                if delta.x > 2.35 { break }
                if p.together(q) || abs(delta.y) > 2.35 || abs(p.height-q.height) > 0.55 ||
                    p.axis.along(q.axis) < 0.84 || abs(delta.along(p.axis.walkRight)) > 0.75 { continue }
                let gap = delta.along(p.axis), rear = gap > 0 ? q : p
                rear.cruise = min(rear.cruise,0.52+0.22*abs(gap))
            }
        }
    }

    func advance(_ seconds: Double) {
        dt = seconds; time += dt; frame += 1
        local.removeAll(keepingCapacity:true)
        near.removeAll(keepingCapacity:true)
        distant.removeAll(keepingCapacity:true)
        for i in stride(from:cohort,to:travellers.count,by:60) {
            let p = travellers[i]
            if p.lastFrame == frame-1 { continue }
            routine(p)
            travel(p)
        }
        cohort = (cohort+1)%60
        let key = Int(floor(eye.x/128))+Int(floor(eye.y/128))*65536
        if key != cell || afterDark != night || time >= refreshAt || (eye-origin).walkSquared > 64 {
            cell = key; afterDark = night; origin = eye; refreshAt = time+1
            candidates.removeAll(keepingCapacity:true)
            for id in streets[key] ?? [] {
                let p = people[id]
                if p.progress == nil && night && (p.market ? id%5 != 0 : p.moving && id*17%29 < 12) { continue }
                routine(p)
                for j in id..<(id+(p.party?.size ?? 1)) { candidates.append(people[j]) }
            }
        }
        if eyeHeight <= 260 {
            for p in candidates {
                let lead = people[p.group]
                if p.arrival != nil && (time < (p.release ?? .infinity) || p.finished) { continue }
                p.tracked = p.lastFrame == frame-1
                if let d = p.progress {
                    let point = p.route!.at(d)
                    p.position = point.point; p.heading = point.heading; p.gait = p.speed; p.motion = p.pace
                } else if p.moving {
                    if !p.tracked {
                        if p.slot == 0 { travel(p) }
                        if p.finished || !place(p,lead) { continue }
                    }
                    if p.slot == 0 { destination(p) }
                    if p.finished { continue }
                    p.seenAt = time
                }
                let distance = (p.position-eye).walkSquared
                if distance > radius*radius { continue }
                settleHeight(p)
                let dy = eyeHeight-p.height-0.94
                p.distance = sqrt(distance+dy*dy)
                if p.distance > radius { continue }
                if p.progress == nil {
                    p.focused = p.distance < 40
                    if !p.focused {
                        p.speaking = false; p.socialLook = 0; p.friend = nil; p.waitFor = nil
                    }
                    if p.distance < interaction || p.inStreet == frame-1 && p.distance < interaction+3 ||
                        p.party != nil && lead.distance < interaction+4 {
                        if p.moving { aim(p,lead) }
                        p.base = p.position; p.paved = paved(p.position)
                        if p.inStreet != frame-1 { p.tracked = false }
                        near.append(p)
                    } else if p.moving { cruise(p,lead) }
                }
                p.axis = walkAxis(p.heading)
                local.append(p)
            }
        }
        following()
        steer()
        for p in near where p.moving {
            if p.meeting == nil { p.along = p.route!.project(p.position,p.along) }
            p.step += (p.position-p.base).walkLength * .pi/(0.57+0.11*p.pace)
        }
        publishTraffic()
    }
}
