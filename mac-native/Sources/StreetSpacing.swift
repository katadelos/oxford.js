import Foundation
import simd

struct StreetReservation {
    let driver: StreetCart
    let ahead: [StreetBody]
    let pass: StreetPass?
}

extension StreetTraffic {
    // Index a cart at the four corners of its 64 m cell. The nearest
    // corner includes every team within 32 m, which leaves each driver
    // eight metres to move between surveys of the 16 m braking region.
    private func indexTraffic() {
        var groups = [Int:[Int]]()
        indexed.removeAll(keepingCapacity:true)
        for c in active {
            indexed.append(c.index)
            c.origin = c.body.point
            let key = Int(floor(c.origin.x/64))+65536*Int(floor(c.origin.y/64))
            for offset in [0,1,65536,65537] { groups[key+offset,default:[]].append(c.index) }
        }
        for c in active {
            let key = Int(floor(c.origin.x/64+0.5))+65536*Int(floor(c.origin.y/64+0.5))
            c.neighbours = groups[key]!
        }
    }

    private func gap(_ gate: RailCrossing,_ p: StreetBody) -> Double {
        let d = gate.local(p.point+p.unit*1.45)
        return max(abs(d.x)-gate.reach-3.3,abs(d.y)-gate.width/2-1.25)
    }

    func gateAt(_ p: StreetBody) -> RailCrossing? {
        for g in gates where abs(g.x-p.x) <= g.reach+10 && abs(g.z-p.z) <= g.reach+10 {
            if gap(g,p) < 1.2 { return g }
        }
        return nil
    }

    private func crossingRoom(_ c: StreetCart) -> Double {
        let p = c.body
        for g in gates where abs(g.x-p.x) <= g.reach+17 && abs(g.z-p.z) <= g.reach+17 {
            let d = gap(g,p)
            if d < 1.2 || d > (c.motor ? 14 : 9) || gap(g,c.pose(1)) >= d { continue }
            let room = max(0,d-1.4)
            if g.stopping { return room }
            for other in active where other !== c {
                let b = other.body
                if abs(b.x-g.x) > g.reach+12 || abs(b.z-g.z) > g.reach+12 { continue }
                for t in stride(from:room,through:d-1.4+2*g.reach+9,by:1) {
                    if c.pose(t).overlaps(b) { return room }
                }
            }
        }
        return .infinity
    }

    func entryClear(_ b: StreetBody, _ eye: StreetPoint?, among teams: [StreetCart], rolling: Bool = false) -> Bool {
        if motor?.misses(b) == false || gateAt(b)?.stopping == true || eye.map(b.covers) == true { return false }
        if walkers.contains(where:b.covers) { return false }
        for q in teams where q.live && !q.away {
            if rolling && distance_squared(q.body.point,b.point) < 49 || b.overlaps(q.body) { return false }
        }
        return true
    }

    private func clearStart(_ c: StreetCart,_ eye: StreetPoint?) -> Bool {
        let b = c.pose(), rolling = c.speed != 0 && !c.parked && !c.home && !c.active
        guard entryClear(b,eye,among:active,rolling:rolling) else { return false }
        c.body = b
        c.live = true
        c.invalidate()
        return true
    }

    private func blockedPass(_ p: StreetBody,_ other: StreetCart,_ axis: StreetPoint,_ seconds: Double,_ request: Bool) -> Bool {
        let b = other.body, alignment = dot(axis,b.unit), crossing = alignment < 0.65
        if other.parked || !crossing && other.standing { return p.overlaps(b,0.25) }
        var run = crossing ? (seconds+2)*max(other.pace,other.overtake?.speed ?? other.speed) : seconds*other.pace
        if request && alignment < -0.85 && other.overtake == nil && !other.active && !other.home {
            run = min(run,other.pace+other.pace*other.pace/3.6+2)
        }
        if simd_abs(b.point-p.point).max() > run+9 { return false }
        var d = crossing ? 0 : max(0,run-1)
        while d < run {
            if p.overlaps(other.pose(d),0.25) { return true }
            d += 1
        }
        return p.overlaps(other.pose(run),0.25)
    }

    private func parkedGap(_ c: StreetCart,_ remaining: Double) -> Double? {
        guard let car = motor, car.parked, !c.backing, c.overtake == nil else { return nil }
        let delta = car.point-c.body.point, gap = dot(delta,c.body.unit)
        if length_squared(delta) > 529 || gap < 2 || gap > 21 { return nil }
        var d = max(0,gap-7)
        while d <= min(remaining,gap+4) {
            if !car.misses(c.pose(d)) { return gap }
            d += 0.6
        }
        return nil
    }

    private func queueEnd(_ c: StreetCart,_ gap: Double) -> Double {
        var line = [Double](), end = gap
        for other in active where other !== c && other.standing {
            let d = other.body.point-c.body.point, ahead = dot(d,c.body.unit)
            if ahead > gap && ahead < 70 && abs(dot(d,c.body.normal)) < 2.2 && dot(c.body.unit,other.body.unit) > 0.8 {
                line.append(ahead)
            }
        }
        for d in line.sorted() {
            if d-end > 14 { break }
            end = d
        }
        return end
    }

    // nil lead denotes a parked car. Search both sides and test the track
    // under both axles against bends, crossing gates and opposing traffic.
    private func pass(_ c: StreetCart,_ lead: StreetCart?,_ gap: Double,_ eye: StreetPoint?,_ remaining: Double) {
        let car = lead == nil, stopped = lead?.standing ?? true, request = stopped && c.held > 6
        let speed = stopped || c.motor ? c.speed : min(4.3,c.speed+1.28)
        let slower = stopped ? 0 : lead!.speed
        guard speed > slower else { return }
        let delay = (speed-c.pace)*(speed-c.pace)/2.32
        let span: Double
        if car { span = min(ceil(gap+14),floor(remaining)) }
        else if stopped { span = ceil(queueEnd(c,gap)+17) }
        else { span = ceil((gap+8+delay)*speed/(speed-slower)+9) }
        if !car && (span > 72 || span+6 > remaining) { return }
        let pullOut = stopped ? min(10.5,max(3,gap-6.5)) : 7
        let pullIn = car ? min(9,span-gap-4) : 9
        let b = c.body, across = lead.map { dot(b.point-$0.body.point,b.normal) } ?? 0
        let first = car ? 0.5 : stopped ? 2.5 : 3.12, last = car ? 6 : stopped ? 3.5 : first
        let step = stopped ? 0.5 : 1, end = min(span+3,remaining), horizon = (span+3+delay)/speed+2
        let others = active.filter { other in
            let reach = span+12+horizon*max(other.pace,other.overtake?.speed ?? other.speed)
            return other !== c && simd_abs(other.body.point-b.point).max() < reach
        }
        for width in stride(from:first,through:last,by:0.25) {
            for shift in [across+width,across-width] where abs(shift) <= (stopped ? 6 : 4.6) {
                c.overtake = StreetPass(start:c.travel,span:span,shift:shift,speed:speed,pullOut:pullOut,pullIn:pullIn,
                                        axis:b.unit)
                var valid = !car || motor?.misses(c.pose(gap),0.25) == true
                var d = step
                while valid && d <= end {
                    let p = c.pose(d), tangent = c.sample(d+(c.motor ? 1.45-c.wheelbase/2 : 0)).direction
                    if d < span && dot(tangent,p.unit) < 0.72 || gateAt(p) != nil ||
                        eye.map(p.covers) == true || motor?.misses(p,0.25) == false ||
                        cabs.kerbRoom(p.point) < (car ? 1.05 : 1.25) ||
                        !drivable(p.point) || !drivable(p.point-p.normal) || !drivable(p.point+p.normal) {
                        valid = false
                        break
                    }
                    let seconds = (d+delay)/speed
                    if others.contains(where:{ blockedPass(p,$0,b.unit,seconds,request) }) { valid = false }
                    d += step
                }
                if valid { c.invalidate(); return }
                c.overtake = nil
            }
        }
    }

    private func followsBend(_ lead: StreetCart,_ rear: StreetCart) -> Bool {
        let p = lead.body, q = rear.body, d = p.point-q.point
        if dot(p.unit,q.unit) > 0.75 || dot(d,q.unit) < 3 || abs(dot(d,q.normal)) > 1.7 { return false }
        let prev = lead.sample(-6)
        return dot(prev.direction,q.unit) > 0.93 && distance_squared(prev.point,q.point) < 16
    }

    private func yields(_ a: StreetCart,_ b: StreetCart) -> Bool {
        if followsBend(a,b) { return false }
        if followsBend(b,a) || a.yieldTo === b { return true }
        if b.yieldTo === a { return false }
        let p = a.body, q = b.body, alignment = dot(p.unit,q.unit)
        if alignment < -0.5 {
            let first = dot(a.sample(-6).direction,p.unit) < 0, second = dot(b.sample(-6).direction,q.unit) < 0
            if first != second { return second }
        }
        if alignment > 0.65 {
            let lead = dot(q.point-p.point,p.unit+q.unit)
            if abs(lead) > 0.2 { return lead > 0 }
        }
        return a.id > b.id
    }

    private func giveWay(_ c: StreetCart,_ other: StreetCart) {
        let a = c.body, b = other.body, d = b.point-a.point
        if other.yieldTo === c || dot(d,a.unit) < -4 || dot(d,b.unit) > 5 || followsBend(c,other) { return }
        if c.overtake != nil && (other.standing || dot(a.unit,b.unit) < -0.85) { return }
        if other.waited > 0.6 {
            let next = other.brakeSample(0,0.6)
            for j in other.neighbours where j != c.index && j != other.index && next.overlaps(fleet[j].body) { return }
        }
        var blocked = false
        for i in 0..<13 {
            if c.yieldTo !== other && other.crossingSample(i).overlaps(a) { return }
            if !blocked && c.crossingSample(i).overlaps(b) { blocked = true }
        }
        if !blocked && !yields(c,other) { return }
        for i in 0..<13 { obstacles.append(other.crossingSample(i)) }
    }

    private func backUp(_ c: StreetCart,_ eye: StreetPoint?,_ dt: Double,_ car: StreetMotor?,_ limit: Double) -> Bool {
        let step = min(dt*0.75,limit-c.retreat)
        if c.duty && c.travel < step || c.retreat >= limit { return false }
        let next = c.pose(-step)
        if gateAt(next) != nil || car?.misses(next) == false || eye.map(next.covers) == true ||
            c.people.contains(where:next.covers) { return false }
        for i in c.neighbours where i != c.index && next.overlaps(fleet[i].body) { return false }
        c.travel -= step
        c.retreat += step
        c.odometer += c.backing ? step : -step
        c.body = next
        c.invalidate()
        return true
    }

    // The team on the outside can draw past a stranded overtaker at a
    // walk. Check the turn back in and every wheel, shaft and horse along
    // the way. Only the near wheel may climb the kerb onto empty flags.
    private func drawAside(_ c: StreetCart,_ other: StreetCart,_ eye: StreetPoint?,_ remaining: Double) -> Bool {
        let a = c.body, delta = other.body.point-a.point
        let gap = dot(delta,a.unit), span = ceil(max(14,gap+11))
        guard span <= remaining, gap <= 13, gap >= -4, abs(dot(delta,a.normal)) <= 4,
              !c.motor, !c.backing, !c.duty, c.passWait == 0 else { return false }
        guard stride(from:0.6,to:span,by:0.6).contains(where:{ c.pose($0).overlaps(other.body) }) else { return false }
        c.passWait = 0.9
        let teams = active.filter { $0 !== c && distance($0.body.point,a.point) < span+10 }
        let people = walkers.filter { distance($0,a.point) < span+7 }
        func clear(_ p: StreetBody) -> Bool {
            if gateAt(p) != nil || motor?.misses(p) == false || eye.map({ p.gap($0.x,$0.y) < 0.4 }) == true ||
                people.contains(where:{ p.gap($0.x,$0.y) < 0.4 }) || teams.contains(where:{ p.overlaps($0.body) }) { return false }
            for disc in p.envelope.discs {
                let centre = p.point+disc.x*p.unit, room = cabs.kerbRoom(centre)
                if room < (disc.x > 2 ? -0.65 : -0.19) { return false }
                for j in -2...2 {
                    let offset = Double(j)*0.5*disc.y, q = centre+offset*p.normal
                    if !unobstructed(q) || !ground.space(q.x,q.y) ||
                        abs(offset) > room && ground.pavement(q.x,q.y) == 0 && cabs.kerbRoom(q) < 0 { return false }
                }
            }
            return true
        }
        for width in stride(from:0.3,through:2,by:0.2) {
            c.overtake = StreetPass(start:c.travel,span:span,shift:-width,speed:1.42,pullOut:3.5,pullIn:5,axis:a.unit,aside:true)
            if stride(from:0.3,to:span+0.3,by:0.3).allSatisfy({ clear(c.pose($0)) }) {
                c.invalidate()
                return true
            }
            c.overtake = nil
        }
        return false
    }

    private func abandonPass(_ c: StreetCart,_ eye: StreetPoint?,_ dt: Double,_ car: StreetMotor?) -> Bool {
        guard let pass = c.overtake else { return false }
        let run = c.travel-pass.start
        if run > 0 && !backUp(c,eye,dt,car,c.retreat+run) { return false }
        c.overtake?.withdrawing = true
        if c.travel-pass.start < 0.001 {
            c.overtake = nil
            c.passWait = 5
            c.invalidate()
        }
        return true
    }

    private func makeRoom(_ c: StreetCart,_ eye: StreetPoint?,_ dt: Double,_ car: StreetMotor?,_ remaining: Double) -> Bool {
        let a = c.body
        if c.home || c.overtake != nil || gateAt(a) != nil { return false }
        for i in c.neighbours where i != c.index {
            let other = fleet[i], b = other.body
            if other.parked || other.pace > 0.05 || distance_squared(a.point,b.point) > 256 { continue }
            let along = dot(b.point-a.point,a.unit)
            if other.overtake?.aside == false && other.waited > 1 && drawAside(c,other,eye,remaining) { return true }
            if along < -1 { continue }
            let following = other.retreat > 0 && along > 3 && dot(a.unit,b.unit) > 0.7 && other.pose(-0.6).overlaps(a)
            if !following && !yields(c,other) && other.overtake == nil { continue }
            var blocks = following
            for j in 0..<11 {
                if blocks { break }
                blocks = other.brakeSample(j,Double(j+1)*0.6).overlaps(a)
            }
            if !blocks { continue }
            if !backUp(c,eye,dt,car,following ? 16 : 5) {
                if !following && c.yieldTo === other { c.yieldTo = nil; other.yieldTo = c }
                return false
            }
            c.yieldTo = other
            return true
        }
        return false
    }

    private func reserve(_ moving: Bool,_ remaining: Double) {
        reservations.removeAll(keepingCapacity:true)
        for c in active {
            let pass = c.overtake?.aside == true ? nil : c.overtake
            if pass == nil && !(c.hired ? moving : c.home) { continue }
            var reach = min(c.travel < 12 ? 14 : 9,c.hired ? remaining : c.homeDistance)
            if let pass { reach = pass.span+pass.start-c.travel }
            // Keep the same samples on the turn back in as the team reverses.
            let first = pass == nil ? 0.5 : reach.truncatingRemainder(dividingBy:0.5)
            let ahead = stride(from:first > 0 ? first : 0.5,through:reach,by:0.5).map { c.pose($0) }
            reservations.append(.init(driver:c,ahead:ahead,pass:pass))
        }
    }

    private func checkReservations(_ c: StreetCart) {
        let p = c.body
        if c.hired || c.home, let own = reservations.first(where:{ $0.driver === c }) {
            for q in active where q !== c && !q.parked {
                let b = q.body
                if dot(p.unit,b.unit) > 0.8 || simd_abs(p.point-b.point).max() > 18 { continue }
                if !own.ahead.contains(where:{ $0.overlaps(b) }) { continue }
                let crossed = (1...13).map { q.pose(Double($0)*0.6) }
                if !crossed.contains(where:{ $0.overlaps(p) }) { obstacles.append(contentsOf:crossed) }
            }
        }
        if c.hired { return }
        for r in reservations {
            let other = r.driver
            if other === c { break }
            if r.pass != nil && c.overtake?.aside == true { continue }
            if let pass = r.pass, !other.home, !other.hired, dot(p.unit,pass.axis) > -0.85 { continue }
            let reach = r.pass.map { $0.span+20 } ?? 25
            if simd_abs(other.body.point-p.point).max() < reach && !r.ahead.contains(where:{ p.overlaps($0) }) {
                obstacles.append(contentsOf:r.ahead)
            }
        }
    }

    // A local round may end at a seam on a bend. Only accept the next one
    // when both axle and horse meet and the new pose is still unoccupied.
    private func renew(_ c: StreetCart,_ clear: (StreetBody)->Bool) {
        guard let next = nextRound(c) else { return }
        let old = c.route!, start = c.start, travel = c.travel
        c.start += c.travel-old.length
        c.travel = 0
        c.route = next
        let p = c.pose()
        if distance(p.point,c.body.point) < 0.15 && distance(p.horse,c.horse) < 0.25 && clear(p) {
            c.invalidate()
            c.body = p
        } else {
            c.route = old
            c.start = start
            c.travel = travel
        }
    }

    // At Broad Street the next cab stands 11 m ahead, inside the 12 m
    // queue gap. A departing horse can turn out of the rank well before
    // it reaches that cab. Check both axles along the planned departure.
    private func blocksDeparture(_ cart: StreetCart,_ other: StreetBody,through end: Double) -> Bool {
        let ahead = reservations.first(where:{ $0.driver === cart })!.ahead
        var d = 0.5, i = 0
        while d < end {
            let p = i < ahead.count ? ahead[i] : cart.pose(d)
            if p.overlaps(other,0.25) { return true }
            d += 0.5
            i += 1
        }
        return cart.pose(end).overlaps(other,0.25)
    }

    private func move(_ c: StreetCart,_ dt: Double,_ eye: StreetPoint?,_ remaining: Double) {
        if abs(c.odometer-c.progress) >= 1 { c.progress = c.odometer; c.held = 0 }
        else { c.held += dt }
        let a = c.body
        c.passWait = max(0,c.passWait-dt)
        var room = min(crossingRoom(c),remaining)
        let carGap = parkedGap(c,remaining)
        c.motorStop = false
        if let gap = carGap {
            if remaining < gap+8 {
                let stop = max(0,gap-13)
                room = min(room,stop)
                c.motorStop = stop < 0.1
            } else {
                if gap >= 8.5 && c.passWait == 0 && c.yieldWalker == nil {
                    c.passWait = 0.85
                    pass(c,nil,gap,eye,remaining)
                }
                if c.overtake == nil { room = min(room,max(0,gap-16)) }
            }
        }
        var lead: StreetCart?, nearest = 17.0
        obstacles.removeAll(keepingCapacity:true)
        for i in c.neighbours where i != c.index {
            let q = fleet[i], b = q.body, delta = b.point-a.point
            if simd_abs(delta).max() > 16 { continue }
            obstacles.append(b)
            // Release a yielding team as soon as our return to the left clears it.
            if c.overtake?.aside == false && q.overtake == nil && q.yieldTo === c && dot(a.unit,b.unit) < -0.75 &&
                dot(delta,a.unit) > 0 && reservations.first(where:{ $0.driver === c })?.ahead.contains(where:{ $0.overlaps(b) }) == true { room = 0 }
            if c.duty && q.duty && c.leaving && c.travel < c.clearOfGate && q.parked { continue }
            if !c.hired && !c.home && !q.parked && !q.hired && !q.home { giveWay(c,q) }
            if carGap != nil || c.overtake != nil || c.backing || c.yieldWalker != nil ||
                !q.parked && dot(a.unit,b.unit) < 0.91 { continue }
            let gap = dot(delta,a.unit)
            if gap < 4 || gap >= nearest || abs(dot(delta,a.normal)) > 1.65 { continue }
            if q.parked && (c.hired || c.home) && !blocksDeparture(c,b,through:min(remaining,gap+6)) { continue }
            lead = q
            nearest = gap
        }
        let queued = lead?.standing == true && lead?.overtake == nil && nearest+23 < remaining
        if let lead, lead.overtake == nil && c.passWait == 0 && nearest >= 7 && (queued || c.speed-lead.speed >= 0.25) {
            c.passWait = 0.85
            pass(c,lead,nearest,eye,remaining)
        }
        if queued && c.overtake == nil { room = min(room,max(0,nearest-12)) }
        if !reservations.isEmpty { checkReservations(c) }
        if let eye, abs(dot(eye-a.point,a.normal)) < 1.32 {
            let ahead = dot(eye-a.point,a.unit)
            if c.backing && ahead < 0 && ahead > -5 { room = min(room,max(0,-ahead-2)) }
            if !c.backing && ahead > 3 && ahead < 9 { room = min(room,max(0,ahead-5)) }
        }
        let reach = c.motor ? max(5,c.pace*c.pace/3.6+1) : 5
        let car = motor.flatMap { simd_abs($0.point-a.point).max() < reach+8 ? $0 : nil }
        let observer = eye.flatMap { distance_squared($0,a.point) < (reach+5)*(reach+5) ? $0 : nil }
        func clear(_ p: StreetBody,_ observer: StreetPoint?,_ pedestrians: Bool) -> Bool {
            if car?.misses(p) == false || observer.map(p.covers) == true { return false }
            if pedestrians && c.people.contains(where:p.covers) { return false }
            if pedestrians && c.overtake?.aside == true &&
                (observer.map({ p.gap($0.x,$0.y) < 0.4 }) == true || c.people.contains { p.gap($0.x,$0.y) < 0.4 }) { return false }
            return !obstacles.contains { p.overlaps($0) }
        }
        if !obstacles.isEmpty || car != nil || observer != nil {
            var d = 0.6, i = 0
            while d <= min(room,reach) {
                if !clear(c.brakeSample(i,d),observer,false) { room = d-0.6; break }
                d += 0.6
                i += 1
            }
        }
        if c.overtake?.withdrawing == true {
            let path = reservations.first(where:{ $0.driver === c })?.ahead ?? []
            let blocked = active.contains { q in
                q !== c && q.overtake?.aside != true && dot(a.unit,q.body.unit) < -0.75 && path.contains { $0.overlaps(q.body) }
            }
            if (room < reach || blocked) && abandonPass(c,eye,dt,car) {
                if c.moved { indexTraffic() }
                return
            }
            c.overtake?.withdrawing = false
        }
        c.roadRoom = room
        room = min(room,c.stopForWalker)
        var target = min(c.overtake?.speed ?? c.speed,c.walkerPace)
        if c.motor {
            for d in [3.0,7.0,12.0] {
                let turn = acos(min(1,max(-1,dot(a.unit,c.pose(d).unit))))
                if turn > 0.05 { target = min(target,sqrt(1.65*d/turn+max(0,d-4)*1.8)) }
            }
        }
        c.pace = driverPace(c.pace,target,room,dt)
        let step = min(room,c.pace*dt)
        let next = step > 0 ? c.pose(step) : a
        if step <= 0 || !clear(next,eye,true) || dt > 0.05 && !clear(c.pose(step*0.5),eye,true) {
            c.pace = 0
            c.waited += dt
            if c.yieldWalker == nil && c.waited > 1.5 {
                let tight = (carGap ?? .infinity) < 15.9 || queued && nearest < 11.9
                let reverse = tight && c.stopForWalker != 0 && !c.motorStop && c.overtake == nil && gateAt(a) == nil &&
                    (!(c.hired || c.home) || c.start+c.travel >= dt*0.75)
                let retreated = c.overtake != nil ? c.held > 6 && c.stopForWalker != 0 && abandonPass(c,eye,dt,car) :
                    reverse ? backUp(c,eye,dt,car,16) : !c.hired && makeRoom(c,eye,dt,car,remaining)
                if retreated && c.moved { indexTraffic() }
            }
            return
        }
        c.waited = 0
        c.roadRoom -= step
        c.travel += step
        c.retreat = max(0,c.retreat-step)
        if c.retreat == 0 { c.yieldTo = nil }
        if let p = c.overtake, c.travel >= p.start+p.span { c.overtake = nil }
        c.odometer += c.backing ? -step : step
        c.body = next
        c.invalidate()
        if c.renewable && !c.home && c.overtake == nil && c.start+c.travel >= c.route.length {
            renew(c) { clear($0,eye,true) }
        }
        if c.moved { indexTraffic() }
    }

    private func checkGates(_ eye: StreetPoint?,_ remaining: Double) {
        for g in gates {
            let skipped = cartJumps[g.id] != g.jump
            cartJumps[g.id] = g.jump
            if !g.stopping { continue }
            for c in active where abs(c.body.x-g.x) <= g.reach+10 && abs(c.body.z-g.z) <= g.reach+10 && gap(g,c.body) < 1.2 {
                if skipped && g.closed {
                    let end = c.hired ? remaining : c.home ? c.homeDistance : .infinity
                    for d in stride(from:0.5,through:min(end,2*g.reach+18),by:0.5) {
                        let p = c.pose(d)
                        if motor?.misses(p) == false || eye.map(p.covers) == true || c.people.contains(where:p.covers) ||
                            active.contains(where:{ $0 !== c && p.overlaps($0.body) }) { break }
                        if gap(g,p) < 1.4 { continue }
                        c.travel += d
                        c.odometer += d
                        c.body = p
                        c.invalidate()
                        break
                    }
                }
                if gap(g,c.body) < 1.2 { g.cartBusy = true }
            }
        }
    }

    func advance(_ dt: Double,_ eye: StreetPoint?,_ night: Bool,_ moving: Bool,_ remaining: Double) {
        active.removeAll(keepingCapacity:true)
        var priority = [StreetCart](), joining = [StreetCart]()
        yard?.advance(dt,night,eye)
        for c in fleet {
            c.groundSpeed = 0
            if let round = c.regularRound, c.homeDistance <= 0.0001 {
                c.route = round.route
                c.start = round.start
                c.travel = round.travel
                c.speed = round.speed
                c.parked = round.parked
                if c.parked { c.pace = 0 }
                c.backing = false
                c.regularRound = nil
                c.invalidate()
                if c.live { c.body = c.pose() }
            }
            if c.hired ? !c.active : c.away || !c.duty && !c.parked && !c.home && night && c.index%3 != 0 {
                c.live = false
                c.overtake = nil
                if !c.hired && !c.away { c.travel += dt*c.speed }
                continue
            }
            if c.renewable && !c.home && c.overtake == nil && c.start+c.travel >= c.route.length {
                c.travel = (c.start+c.travel).truncatingRemainder(dividingBy:c.route.length)-c.start
            }
            if c.live { active.append(c) }
            else if c.hired || c.duty || c.parked || c.home { priority.append(c) }
            else { joining.append(c) }
        }
        func join(_ c: StreetCart) {
            if clearStart(c,eye) { active.append(c) }
            else if !c.hired && !c.home && !c.duty { c.travel += dt*c.speed }
        }
        for c in priority.reversed() { join(c) }
        for c in joining { join(c) }
        if indexed.count != active.count || active.indices.contains(where:{ indexed[$0] != active[$0].index || active[$0].moved }) {
            indexTraffic()
        }
        reserve(moving,remaining)
        for c in active where !c.parked && (!c.hired || moving) {
            let end = c.hired ? remaining : c.home ? c.homeDistance : c.duty ? max(0,c.stopAt-c.travel) : .infinity
            let start = c.odometer
            move(c,dt,eye,end)
            // A driver giving way has zero requested forward pace, but
            // may have taken a real backward step to clear the crossing.
            if dt > 0 { c.groundSpeed = (c.odometer-start)/dt }
        }
        checkGates(eye,remaining)
    }
}
