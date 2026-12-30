import Foundation

extension Pedestrians {
    func prepare(_ p: StreetWalker) {
        if !p.tracked || p.localFrame != frame-1 {
            p.nextPlan = time; p.planned = nil; p.turn = 0; p.passing = nil
            p.stuck = false; p.progressAt = time; p.anchor = p.base
            p.escape = nil; p.vergeUntil = 0; p.motorSide = 0
            if !p.tracked { p.direction = p.heading }
        }
        p.localFrame = frame
        if p.velocity == nil { p.velocity = p.motion*p.axis }
        p.target = 1; p.aim = p.goal
        if p.focused {
            if !wet { rendezvous(p) }
            notice(p,people[p.group])
            if let id = p.waitFor {
                if let meeting = people[id].meeting, !meeting.returning && time < p.chatUntil { p.target = 0 }
                else { p.waitFor = nil }
            }
        }
        if p.meeting != nil { meetingStep(p) }
        if p.crossing == .committed { p.target = 1 }
        if let party = p.party, p.slot == 0 { regroup(p,party) }
    }

    func atCounter(_ p: StreetWalker) {
        var nearest = 3.25, look = 0.0, other: StreetWalker?
        for id in p.neighbours {
            let q = people[id], d = q.base-p.base
            if d.x > 3.25 { break }
            if q.vendor == p.vendor || abs(q.height-p.height) > 0.24 { continue }
            let along = d.along(p.axis), side = d.along(p.axis.walkRight)
            if along < 0.6 || abs(side) > 1.48 || d.walkLength >= nearest || !q.moving && d.along(q.axis) > -0.6 { continue }
            other = q; nearest = d.walkLength; look = atan2(side,along)
        }
        p.socialLook += (look-p.socialLook)*(1-exp(-5*dt))
        let waiting = other.map { !$0.moving || time < $0.browseUntil } ?? false
        let turn = time+(p.vendor ? p.identity.phase : (other?.identity.phase ?? 0))
        p.talking = waiting && sin(turn*1.14)*(p.vendor ? 1 : -1) > 0.17
    }

    private func meet(_ p: StreetWalker, _ q: StreetWalker, _ distance: Double) {
        if !q.moving || q.id <= p.id || time < p.nextHello || time < q.nextHello ||
            distance > 3.5 || distance < 1.65 || p.axis.along(q.axis) > -0.6 { return }
        let pair = (UInt32(p.id+31) &* 73_856_093) ^ (UInt32(q.id+1) &* 19_349_663)
        guard pair%9 == 0, straight(p.base,q.base) else { return }
        let stop = pair%18 == 0 && p.party == nil && q.party == nil && !p.yielding && !q.yielding &&
            (p.passing == nil || p.passing?.other == q.id) && (q.passing == nil || q.passing?.other == p.id) &&
            p.paved && q.paved && paved(p.position,0.42) && paved(q.position,0.42)
        for a in [p,q] {
            a.friend = a === p ? q.id : p.id
            a.hello = time; a.nextHello = time+48
            if stop { a.passing = nil; a.chatUntil = time+3.8+Double(pair%4) }
        }
    }

    private func notice(_ p: StreetWalker, _ lead: StreetWalker) {
        var focus = 0.0
        if time >= p.noticeAt {
            p.noticeAt = time+0.32
            p.interest = 0
            for id in p.neighbours {
                let q = people[id], d = q.base-p.base
                if d.x > 4 { break }
                if p.together(q) || abs(p.height-q.height) > 0.55 || d.walkSquared > 16 { continue }
                let ahead = d.along(p.axis)
                if ahead < 0.25 { continue }
                if !wet { meet(p,q,d.walkLength) }
                if !q.moving && (q.vendor || q.talking) {
                    p.interest = atan2(d.along(p.axis.walkRight),ahead)
                    if p.party == nil && !wet && p.paved && p.purpose == .shopping && ahead < 2 &&
                        time >= p.nextBrowse && paved(p.position,0.48) {
                        p.browseUntil = time+2+Double(p.id%3); p.nextBrowse = time+60
                    }
                }
            }
        }
        if let id = p.friend {
            let q = people[id], d = q.base-p.base
            if time > p.hello+2 && time >= p.chatUntil || d.walkSquared > 25 || !q.tracked {
                p.friend = nil; p.chatUntil = 0
            } else {
                focus = atan2(d.along(p.axis.walkRight),d.along(p.axis))
                if time < p.chatUntil { lead.target = min(lead.target,walkEase(d.walkLength,1.65,2.65)) }
            }
        }
        p.speaking = p.friend != nil && time < p.chatUntil
        if time < p.browseUntil && p.paved { lead.target = 0 }
        if focus == 0 { focus = p.interest*0.54 }
        if p.paved && time >= p.kerbCheck {
            p.kerbCheck = time+0.25
            if !paved(p.position+0.95*p.axis) {
                if !traffic.quiet(p.position.x,p.position.y) { p.checkUntil = time+0.42 }
                if p.identity.lady {
                    if time >= p.gatherUntil { p.gatherStart = time }
                    p.gatherUntil = time+1.15
                }
            }
        }
        if time < p.checkUntil {
            focus = p.id%2 == 1 ? 1.05 : -1.05
            lead.target = min(lead.target,0.71)
        }
        p.socialLook += (walkClamp(focus,-1.25,1.25)-p.socialLook)*(1-exp(-5*dt))
        if wet && p.umbrella && p.paved { lead.target = min(lead.target,0.96) }
    }

    private func rendezvous(_ p: StreetWalker) {
        if p.party != nil || p.passing != nil || p.friend != nil || p.meeting != nil || !p.tracked || !p.paved ||
            time < p.nextHello || time < p.nextSearch || p.motion < 0.6 { return }
        p.nextSearch = time+0.75
        if !traffic.quiet(p.base.x,p.base.y) { return }
        for id in p.neighbours {
            let q = people[id], d = q.base-p.base
            if d.x > 9 { break }
            if q.id <= p.id || !q.moving || !q.tracked || !q.focused || !q.paved || q.party != nil ||
                q.passing != nil || q.friend != nil || q.meeting != nil || time < q.nextHello ||
                q.motion < 0.6 || abs(q.height-p.height) > 0.5 || ((p.id+17)*107 ^ q.id)%29 != 0 { continue }
            let distance = d.walkLength
            if distance < 4 || distance > 9 || abs(d.along(p.axis)) > 2 { continue }
            if !traffic.quiet(q.base.x,q.base.y) || !straight(p.base,q.base) { continue }
            let end = q.base-d/distance
            if !traffic.clear(p.base.x,p.base.y,3) || !traffic.clear(end.x,end.y,3) { continue }
            let seconds = (distance-1)/p.pace
            p.meeting = WalkMeeting(start:p.base,end:end,until:time+2*seconds+7)
            for a in [p,q] {
                a.friend = a === p ? q.id : p.id
                a.hello = time; a.nextHello = time+100; a.chatUntil = time+seconds+3
            }
            q.waitFor = p.id
            return
        }
    }

    private func meetingStep(_ p: StreetWalker) {
        guard var m = p.meeting, p.tracked && time < m.until else { p.meeting = nil; return }
        if m.wait != 0 && time >= m.wait { m.returning = true }
        let goal = m.returning ? m.start : m.end
        if (goal-p.base).walkSquared < 0.14*0.14 {
            if m.returning { p.meeting = nil; return }
            if m.wait == 0 { m.wait = time+dt+2.4 }
        }
        p.meeting = m
        p.aim = goal
        p.target = m.wait != 0 && !m.returning ? 0 : 1
    }

    private func regroup(_ p: StreetWalker, _ party: WalkingParty) {
        var head = people[party.head]
        if head.inStreet != frame { head = p }
        for j in party.members {
            let q = people[j]
            if q.inStreet != frame { continue }
            let ahead = min(q.lookAhead,q.route!.length-q.along)
            q.queueProgress = q.along+ahead-(q.goal-q.base).walkLength
        }
        if time >= party.check {
            party.check = time+0.24
            for j in party.members {
                let q = people[j]
                if q.inStreet == frame && q.queueProgress > head.queueProgress+(head.stuck ? 0.12 : 0.65) {
                    head = q; party.squeeze = time+1.5
                }
            }
            if time >= party.squeeze && p.queueProgress > head.queueProgress-0.3 { head = p }
            for side in [-0.83,0.83] {
                let v = head.goal+side*head.axis.walkRight
                if !free(v) || head.paved && !paved(v,0.1) { party.squeeze = time+1.35 }
            }
        }
        party.head = head.id
        var lag = 0.0
        for j in party.members where j != head.id && people[j].inStreet == frame {
            let q = people[j]
            lag = max(lag,(head.base-q.base).walkLength+(q.child || head.child ? 0.32 : 0))
        }
        if lag > 2.42 { party.squeeze = time+1 }
        party.factor = 1-0.8*walkEase(lag,2.08,3.1)
        let narrow = party.squeeze > time
        party.file += ((narrow ? 1.0 : 0.0)-party.file)*(1-exp(-(narrow ? 3.0 : 1.4)*dt))
    }

    func company(_ p: StreetWalker, _ g: WalkingParty) {
        let lead = people[g.head]
        if lead.inStreet != frame { return }
        if lead === p {
            p.aim -= 0.4*(1-g.file)*p.axis.walkRight
            if p.crossing != .committed { p.walkSpeed *= g.factor }
            return
        }
        let d = lead.base-p.base, distance = d.walkLength, align = lead.axis.along(p.axis)
        let lag = align > 0.78 && distance < 1.8 ? d.along(p.axis) : lead.queueProgress-p.queueProgress
        let slot = p.slot != 0 ? p.slot : lead.slot
        let behind = slot == 1 ? 0.92*g.file : 0.94*(1+g.file)
        let side = (slot == 1 ? 0.87 : 0.4)*(1-g.file)
        let together = walkClamp(align*2-0.8,0,1)*(1-walkEase(distance,1.9,3.4))
        let goal = lead.base+(1.82-behind)*lead.axis+side*lead.axis.walkRight
        p.aim += together*(goal-p.aim)
        if p.crossing != .committed {
            let catchUp = max(0.8*lag,1.25*(distance-1.45))
            p.walkSpeed = walkClamp(max(lead.motion*lead.target+0.74*(lag-behind),catchUp),0,g.pace+0.52)
        }
    }
}
