import Foundation

// An encounter belongs to one carriage and one party. A companion who
// has just stepped into the road must not lose the gap their leader won.
final class WalkEncounter {
    let id: Int
    var tick = -1, first = -1, phase = WalkPhase.assessing, pending: WalkPhase?
    var hold = 0.0, check = 0.0, visible = false, established = false, stepUntil = 0.0
    var wheelsUntil = 0.0, clearBy = 0.0, decideAt = 0.0
    var end = 0.0, across = 0.0, side = 0.0, cap = Double.infinity
    var eta = Double.infinity, stop = Double.infinity, pace = Double.infinity
    var wheelRoom = Double.infinity, approachLimit = Double.infinity
    var crossing = false, entered = false, ahead = false, close = false, trapped = false
    var beside = false, occupied = false, gap = true

    init(_ id: Int) { self.id = id }
    func begin(_ frame: Int) {
        tick = frame; eta = .infinity; stop = .infinity; pace = .infinity
        wheelRoom = .infinity; approachLimit = .infinity
        crossing = false; entered = false; ahead = false; close = false
        trapped = false; beside = false; occupied = false; gap = true
    }
}

extension Pedestrians {
    func predict(_ p: StreetWalker,_ v: WalkPoint,_ seconds: Double) -> Double {
        var gap = 1.0
        for c in p.teams {
            let d = c.at(seconds).gap(v.x,v.y)
            if d < 0 { return .infinity }
            gap = min(gap,d)
        }
        return (1-gap)*(1-gap)
    }

    private func conflict(_ c: StreetCart, _ p: StreetWalker, _ pace: Double, _ margin: Double,
                          check: Bool = false) -> Int {
        for i in 1...22 {
            let t = Double(i)*0.2
            let d = pace*t-max(0,pace-p.approachSpeed)*min(0.32,t*0.65)
            let b = check ? c.at(t-0.19*max(0,t-0.22)) : c.sweep[min(i,c.samples)]
            let v = p.base+p.approach*d
            if b.gap(v.x,v.y) < margin { return i }
        }
        return 0
    }

    private func sweep(_ c: StreetCart, _ v: WalkPoint, _ gap: Double) -> Double {
        if gap > 1.1 { return .infinity }
        var d = 0.6, i = 0
        while d <= min(5,c.roadRoom) {
            if c.brakeSample(i,d).gap(v.x,v.y) < min(0.1,gap-0.01) { return max(0,d-0.75) }
            i += 1; d += 0.6
        }
        return .infinity
    }

    private func visible(_ p: StreetWalker,_ c: StreetCart) -> Bool {
        let v = c.horse-p.base, n = max(1,Int(ceil(v.walkLength/0.65)))
        for i in 1..<n {
            let at = p.base+v*(Double(i)/Double(n))
            if !ground.clear(at.x,at.y) { return false }
        }
        for q in traffic.nearby where q !== c {
            let t = (q.body.point-p.base).along(v)/v.walkSquared
            if t > 0 && t < 1 && q.body.covers(p.base+v*t) { return false }
        }
        return true
    }

    private func assess(_ p: StreetWalker, _ c: StreetCart) {
        let v = p.base, rel = v-c.body.point, reach = c.sweep[c.samples].advance+14
        if rel.walkSquared > reach*reach || abs(p.height-c.y) > 1.6 { return }
        p.teams.append(c)
        let pace = p.approachPace, i = conflict(c,p,pace,c.junction ? 0.68 : 0.37)
        let current = c.body.gap(v.x,v.y), front = rel.along(c.body.unit)
        let side = rel.along(c.body.normal), shoulder = abs(side)
        let withdrawing = p.stepAside == c.index && time < p.stepAsideUntil
        let shafts = !c.backing && front > 1.92 && front <= 4.7 && shoulder < (withdrawing ? 1.72 : 1.46)
        let ahead = c.backing ? front <= -c.body.envelope.back : front >= 4.7
        var room = c.samples > 0 && !ahead ? sweep(c,v,current) : .infinity
        if c.samples > 0 && shafts { room = min(room,max(0,front-2.35)) }
        if room.isFinite { p.stepAside = c.index; p.stepAsideUntil = time+0.65 }
        let trapped = p.stepAside == c.index && time < p.stepAsideUntil
        let approaching = c.takingTurn && front > 1.8 && front < 10 && shoulder >= 1.58 && shoulder < 4.2 &&
            side*p.approach.along(c.body.normal) < -0.3
        if i == 0 && !trapped && !approaching { return }
        let b = c.sweep[min(max(i,1),c.samples)], t = Double(max(i,1))*0.2
        var lane = b
        if c.junction && i > 0 && ahead && i < c.samples {
            var nearest = b.gap(v.x,v.y)
            for j in (i+1)...c.samples {
                let next = c.sweep[j], gap = next.gap(v.x,v.y)
                if gap < nearest { nearest = gap; lane = next }
            }
        }
        let lateral = (v-lane.point).along(lane.normal), across = p.approach.along(lane.normal)
        let e: WalkEncounter
        if let known = encounters[c.index]?.first(where:{ $0.id == p.group }) {
            e = known
            if time >= e.hold && e.tick != frame {
                e.established = false; e.phase = .assessing; e.pending = nil; e.side = 0; e.check = 0
                e.end = 0; e.across = 0; e.stepUntil = 0; e.wheelsUntil = 0; e.cap = .infinity
            }
        } else {
            e = WalkEncounter(p.group)
            encounters[c.index,default:[]].append(e)
        }
        if e.tick != frame { e.begin(frame) }
        if front > 1.8 && front < 10 && shoulder < 1.58 && (!ahead || abs(lateral) < 1.65) { e.occupied = true }
        if approaching { e.approachLimit = min(e.approachLimit,max(0,shoulder-1.93)) }
        if trapped {
            e.wheelsUntil = time+3; e.wheelRoom = min(e.wheelRoom,room); e.trapped = true
        }
        if front > -1.8 && front <= 4.7 && shoulder < 2.65 { e.beside = true }
        if t < e.eta { e.eta = t; e.first = p.id }
        e.stop = min(e.stop,max(0,b.advance-0.55))
        let oblique = e.phase == .waiting ? 0.3 : (c.junction ? 0.34 : (e.phase == .passing ? 0.48 : 0.4))
        let crosses = abs(across) > oblique && lateral*across <= 0.1
        if e.side == 0 { e.side = (v-lane.point).along(p.approach.walkRight) < 0 ? -1 : 1 }
        if !crosses || !c.moving || c.samples == 0 || c.crawl > 0.5 && !ahead || trapped {
            if c.samples > 0 && t <= 1.5 && ahead && conflict(c,p,c.crawl > 0.5 ? p.approachSpeed : pace,0.1) != 0 { e.close = true }
            return
        }
        e.crossing = true
        if ahead { e.ahead = true; if abs(lateral) < 1.65 { e.entered = true } }
        if (ahead || e.phase == .waiting) && !c.backing && c.roadRoom > 1.2 && i <= c.samples &&
            (c.junction || t <= 3.4 || c.pace < 0.55) && abs(lateral) >= 1.65 {
            let edge = c.junction ? 2.18 : 1.94
            e.approachLimit = min(e.approachLimit,max(0,abs(lateral)-edge)/abs(across))
            e.gap = false
            return
        }
        if !ahead || t < 1.25 || conflict(c,p,pace,0.46,check:true) != 0 { e.gap = false }
        var cap = 0.0
        if abs(lateral) > 1.65 {
            for factor in [0.82,0.6,0.38] {
                if conflict(c,p,pace*factor,0.31) == 0 { cap = pace*factor; break }
            }
            let distance = (abs(lateral)-1.65)/abs(across)
            cap = max(cap,min(pace,distance/max(1,t)))
        }
        e.pace = min(e.pace,cap)
    }

    private func signal(_ p: StreetWalker,_ c: StreetCart,_ e: WalkEncounter) {
        p.trafficPace = min(p.trafficPace,e.cap)
        if e.cap < 0.18 { p.yielding = true }
        if p.crossing == .waiting && e.phase != .waiting ||
            p.crossing == .committed && e.phase == .passing || p.crossing != .clear && e.phase == .assessing ||
            p.crossing == e.phase && p.eta <= e.eta { return }
        p.crossing = e.phase; p.eta = e.eta; p.driver = c.id
        p.side = e.phase == .passing ? e.side : 0
    }

    private func pass(_ p: StreetWalker,_ c: StreetCart,_ e: WalkEncounter) {
        guard p.driver == c.id, p.crossing == .passing else { return }
        let b = c.body, d = p.base-b.point, side = d.along(b.normal), along = d.along(b.unit)
        if abs(side) > 4 || along < -4 || along > 7 { return }
        let s = side < 0 ? -1.0 : 1.0, toward = p.approach.along(b.unit)
        func offer(_ a: Double,_ shift: Double) -> Bool {
            let target = b.point+b.unit*a+b.normal*shift, delta = target-p.base
            let n = Int(ceil(delta.walkLength/0.21))
            if n < 2 { return false }
            for j in 1...n {
                let q = p.base+delta*(Double(j)/Double(n))
                if !ground.clear(q.x,q.y) || !traffic.clear(q.x,q.y) { return false }
            }
            if abs(elevation(target)-p.height) > 0.24 { return false }
            p.passPoint = target
            p.side = delta.along(p.approach.walkRight) < 0 ? -1 : 1
            return true
        }
        if e.trapped && abs(side) < 2.15 && offer(along,s*max(2.04,abs(side)+0.62)) { return }
        if c.moving && c.crawl <= 0.5 { return }
        if !c.moving && e.across == 0 {
            let beyond = p.route!.at(p.along+6).point-b.point, exit = beyond.along(b.normal)
            if exit*s < -1.4 {
                let a = along+(beyond.along(b.unit)-along)*side/(side-exit)
                e.end = a < 1.6 ? -1 : 1; e.across = -s
            }
        }
        if e.end == 0 { e.end = abs(toward) > 0.4 ? (toward < 0 ? -1 : 1) : (along < 1.6 ? -1 : 1) }
        let end = e.end < 0 ? -2.23 : 5.4
        if e.across != 0 && (side*e.across > 1.64 || offer(end,e.across*1.94)) { return }
        if e.end*(along-end) > 0.15 || abs(along-end) < 0.5 { return }
        if !offer(end,s*1.89) && !offer(end,s*1.5) && abs(side) < 1.68 { _ = offer(along,s*2) }
    }

    private func agree(_ c: StreetCart,_ e: WalkEncounter) {
        let p = people[e.first]
        if time >= e.check { e.check = time+0.32; e.visible = visible(p,c) }
        let previous = e.phase
        let wheels = e.beside && time < e.wheelsUntil && c.samples > 0 && c.roadRoom > 0.4 && !e.entered && !e.close
        let crossing = e.crossing && e.ahead && e.visible && e.stop > c.pace*c.pace/3.6+0.65 &&
            (c.pace < 0.55 || e.gap && previous != .waiting)
        let clearing = previous == .committed && time < e.clearBy
        let give = e.approachLimit.isFinite && !e.occupied && !e.entered && !e.trapped && !clearing
        var phase: WalkPhase
        if e.trapped { phase = .passing }
        else if clearing { phase = .committed }
        else if wheels || give { phase = .waiting }
        else if e.entered || e.occupied && e.crossing || e.close && e.crossing ||
                    previous == .committed && c.moving && (e.ahead || c.crawl <= 0.5) || crossing { phase = .committed }
        else if c.crawl > 0.5 { phase = .passing }
        else if e.crossing && e.eta > 3 && previous != .waiting { phase = .assessing }
        else { phase = e.crossing ? .waiting : .passing }
        if phase != previous && (previous == .passing || phase == .passing) {
            if e.pending != phase { e.pending = phase; e.decideAt = time+0.35 }
            let urgent = e.trapped || wheels || give || phase == .committed || phase == .waiting && e.ahead && e.eta < 0.9
            if !urgent && (time < e.stepUntil || e.established && c.samples > 0 && c.crawl <= 0.5 && time < e.decideAt) {
                phase = previous
            }
        } else { e.pending = nil }
        if !e.established || phase != previous { e.stepUntil = time+min(0.94,max(0.68,0.81/p.approachPace)) }
        if phase == .committed && previous != phase { e.clearBy = time+2.6/max(0.85,p.approachPace) }
        e.established = true
        e.phase = phase
        e.hold = max(e.stepUntil,time+(phase == .committed ? max(0.9,e.eta+0.45) : 0.44))
        if phase == .waiting {
            if wheels { e.cap = 0 }
            else if give { e.cap = e.approachLimit }
            else if e.crossing { e.cap = e.visible ? e.pace : min(0.48,e.pace) }
        } else { e.cap = phase == .assessing && !e.visible ? 0.55 : .infinity }
        if e.trapped {
            c.yieldWalker = e.id; c.stopForWalker = min(c.stopForWalker,e.wheelRoom)
            c.walkerPace = min(c.walkerPace,0.68)
        } else if phase == .committed && e.crossing || e.close && !give {
            let pace = e.stop/(e.eta+0.92)
            if pace < c.walkerPace { c.walkerPace = pace; c.yieldWalker = e.id }
            if e.entered || e.eta < 1.2 { c.stopForWalker = min(c.stopForWalker,e.stop) }
        }
    }

    func negotiate() {
        for p in near {
            let aim = p.meeting != nil ? p.aim : (time < p.vergeUntil ? p.verge ?? p.goal : p.goal)
            let d = aim-p.base
            p.approach = d.walkLength > 0.05 ? d/d.walkLength : p.axis
            p.approachSpeed = max(0,(p.velocity ?? .zero).along(p.approach))
            if let meeting = p.meeting { p.approachPace = meeting.wait != 0 && !meeting.returning ? 0 : p.pace }
            else { p.approachPace = min(p.party?.pace ?? p.pace,p.motion) }
            p.yielding = false; p.trafficPace = .infinity
            p.crossing = .clear; p.driver = nil; p.eta = .infinity; p.side = 0; p.passPoint = nil
            p.teams.removeAll(keepingCapacity:true)
            if p.moving { for c in traffic.nearby { assess(p,c) } }
        }
        for c in traffic.nearby {
            c.yieldWalker = nil; c.stopForWalker = .infinity; c.walkerPace = .infinity
            if encounters[c.index] == nil { continue }
            encounters[c.index]!.removeAll { $0.tick != frame && time >= $0.hold }
            for e in encounters[c.index]! {
                let current = e.tick == frame
                if current { agree(c,e) }
                let first = people[e.first]
                for id in e.id..<(e.id+(first.party?.size ?? 1)) {
                    let q = people[id]
                    if q.inStreet != frame || !current && !q.teams.contains(where:{ $0 === c }) { continue }
                    signal(q,c,e)
                    if current && e.phase == .passing { pass(q,c,e) }
                }
            }
            if c.yieldWalker != nil { c.project(c.stopForWalker,c.walkerPace) }
        }
    }

    func publishTraffic() {
        traffic.walkers.removeAll(keepingCapacity:true)
        for p in near where p.moving { traffic.walkers.append(p.position) }
        for c in traffic.nearby {
            c.people.removeAll(keepingCapacity:true)
            for p in near where p.moving && (p.position-c.body.point).walkSquared < 196 && abs(p.height-c.y) < 1.35 {
                c.people.append(p.position)
            }
        }
    }
}
