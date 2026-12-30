import Foundation
import simd

final class RailPlayer {
    struct Cab { var x, z: Double; let side: Int }
    var x, z, azimuth: Double
    var cab: Cab?
    var seat: (z: Double, forward: Double)?
    var outside = false, close = false
    var insideLook = SIMD2<Double>.zero
    var focus = 0, range = 8.0, along = 0.0

    init(x: Double, z: Double, azimuth: Double) {
        self.x = x
        self.z = z
        self.azimuth = azimuth
    }
}

struct RailChoice {
    enum Action {
        case wide, close(Int), coach, gate, stand, aisle, lavatory(Int), cab(Int), engine(Int)
        case seat(Int), reverse(Int), bench(Int,Double,Double)
    }
    let label: String
    let action: Action
}

// Walking and interaction use continuous train coordinates. A cab has
// its own frame so the observer follows the tank through a run-round.
extension RailTrain {
    func nearestDoor(_ z: Double) -> Double {
        var nearest = Double.infinity
        for (i,car) in service.cars.enumerated() {
            for offset in car.doorZ {
                let door = centre(i)+offset
                if abs(z-door) < abs(z-nearest) { nearest = door }
            }
        }
        return nearest
    }
    var doorway: Bool {
        guard let p = player, p.cab == nil, abs(p.x) > 1.045 else { return false }
        return abs(p.z-nearestDoor(p.z)) < (motor.map { $0.width/2 } ?? 0.25)
    }
    func entry(_ x: Double, _ z: Double, _ dx: Double, _ dz: Double) -> Bool {
        guard available else { return false }
        let p = leg.stop, v = p.local(x,z)
        return (cos(p.angle)*dx-sin(p.angle)*dz)*p.side < -0.0001 &&
            v.x*p.side <= 1.88 && v.x*p.side > 1.37 && abs(v.y-nearestDoor(v.y)) < 0.22
    }
    func board(_ eye: SIMD3<Double>, walkIn: Bool) -> SIMD2<Double> {
        let p = leg.stop, z = nearestDoor(p.local(eye.x,eye.z).y)
        player = RailPlayer(x:walkIn ? p.side*1.53 : aisle,z:z,azimuth:p.angle)
        return SIMD2((z > 0 ? 0 : .pi)-p.angle,0)
    }
    func leave() {
        player = nil
        fitting = nil
        for i in ends.indices { ends[i].open = false }
        for i in washrooms.indices { washrooms[i].open = false }
        primary = nil
        secondary = nil
    }

    private func cabFree(_ x: Double, _ z: Double, side: Int) -> Bool {
        if let motor {
            guard abs(x) <= 1.042, z <= -0.507 else { return false }
            if side == 0 { return z > -0.773 }
            if z < -4.38 || (z < -3.651 && x > -0.246) { return false }
            return hypot(x,z+motor.half-motor.pivot) > 0.92
        }
        if service.kind == "local" {
            guard abs(x) <= 0.942, z >= -2.726, z <= -1.669 else { return false }
            if x < -0.48 && z > -2.46 || abs(x) > 0.53 && z < -2.618 { return false }
            return x > 0.736 || z < -2.148
        }
        guard abs(x) <= 1.03, z >= -3.87, z <= -2.4 else { return false }
        if abs(x) > 0.49 && z < -3.61 || x < -0.47 && z > -3.29 { return false }
        return x > 0.794 || z < -2.94
    }

    private func free(_ x: Double, _ z: Double) -> Bool {
        let u = abs(x), side = leg.stop.side
        if let motor {
            let door = abs(z-motor.entry)
            if u > 1.045 { return available && x*side > 0 && u <= 1.7 && door < motor.width/2-0.2 }
            guard z >= motor.rear+0.19 && z <= motor.front-0.19 else { return false }
            if u <= 0.178 || door < motor.width/2-0.19 { return true }
            if u < 0.47 && motor.benches.contains(where:{ z > $0.a+0.23 && z < $0.b-0.23 }) { return true }
            return u < 0.44 && z > motor.luggage+0.22 && z < motor.front-0.22
        }
        guard abs(z) < half-0.84 else { return false }
        let i = index(z), car = service.cars[i], v = z-centre(i)
        if car.brake && x < -1.045 && x >= -1.419 && abs(v-layout.zLookout) < 0.159 { return true }
        if u > 1.045 {
            return available && x*side > 0 && x*side <= 1.7 && car.doorZ.contains { abs(v-$0) < 0.22 }
        }
        if x <= -0.565 { return true }
        if x <= 0.47 {
            for (j,door) in layout.lavatoryZ.enumerated() where washrooms[2*i+j].amount > 0.95 && abs(v-door) < 0.18 {
                return true
            }
        }
        if car.brake && x <= 0.82 && v > 3.48 && v < 3.78 { return true }
        return car.bays.contains { abs(v-$0) < (car.firstClass.contains($0) ? 0.17 : 0.23) }
    }

    func walk(_ forward: Double, _ side: Double, _ yaw: Double) -> Bool {
        guard let p = player else { return false }
        let angle = yaw+p.azimuth
        if p.outside && p.close {
            p.range = railClamp(p.range-forward*1.55,2.36,24)
            p.along = railClamp(p.along+side*copysign(1,sin(angle)),-8,8)
        }
        guard !p.outside, p.seat == nil, forward != 0 || side != 0 else { return false }
        let n = ceil(hypot(forward,side)/0.075)
        let dx = (sin(angle)*forward+cos(angle)*side)/n
        let dz = (-cos(angle)*forward+sin(angle)*side)/n
        if var cab = p.cab {
            for _ in 0..<Int(n) {
                if cabFree(cab.x+dx,cab.z,side:cab.side) { cab.x += dx }
                if cabFree(cab.x,cab.z+dz,side:cab.side) { cab.z += dz }
            }
            p.cab = cab
            return false
        }
        let hand = leg.stop.side
        for _ in 0..<Int(n) {
            if available && (p.x+dx)*hand > 1.64 && p.x*hand > 1.045 && doorway { return true }
            if free(p.x+dx,p.z) { p.x += dx }
            if free(p.x,p.z+dz) { p.z += dz }
        }
        return false
    }

    private func hasEngine(_ k: Double) -> Bool {
        motor != nil || (motion.since >= leg.turn && k == leg.dir)
    }

    func choices(_ yaw: Double) {
        primary = nil
        secondary = nil
        guard let p = player else { return }
        func offer(_ label: String, _ action: RailChoice.Action) {
            let choice = RailChoice(label:label,action:action)
            if primary == nil { primary = choice } else { secondary = choice }
        }
        if p.outside {
            if p.close {
                offer("Whole train",.wide)
                let next = motor != nil ? ["Saloon","Driving end","Power bogie"][p.focus] :
                    (p.focus == count ? "Engine" : "Next carriage")
                offer(next,.close(p.focus+1))
            } else { offer("Close view",.close(0)) }
            return
        }
        if let cab = p.cab {
            offer("Back to coach",.coach)
            if motor == nil { offer(ends[cab.side].open ? "Close gate" : "Open gate",.gate) }
            return
        }
        if p.seat != nil { offer("Stand up",.stand); return }
        let heading = yaw+p.azimuth, x = p.x, z = p.z
        let i = index(z), car = service.cars[i], u = z-centre(i), k: Double = z < 0 ? -1 : 1
        let atEnd = motor.map { z < $0.rear+0.85 || z > $0.front-0.85 } ?? (half-abs(z) < 1.98)
        let facingEnd = x <= -0.565 && atEnd && -cos(heading)*k > 0.57
        if motor == nil && !facingEnd, let lav = layout.lavatoryZ.firstIndex(where:{ abs(u-$0) < 0.7 }) {
            let j = i*2+lav
            if x > -0.565 { offer("Back to aisle",.aisle) }
            else { offer(washrooms[j].open ? "Close lavatory" : "Open lavatory",.lavatory(j)) }
            return
        }
        if atEnd && (motor != nil || x < -0.5) && hasEngine(k) {
            let j = k > 0 ? 1 : 0
            if ends[j].open { offer("Enter cab",.cab(j)) }
            offer(ends[j].open ? "Close door" : "Open engine door",.engine(j))
            return
        }
        if let motor {
            let v = sin(heading)
            let hand = v == 0 ? (x < 0 ? -1.0 : 1.0) : copysign(1,v)
            var nearest: Int?, best = 0.49
            for (j,seat) in motor.seats.enumerated() where seat.x*hand >= 0 && abs(seat.z-z) < best {
                best = abs(seat.z-z)
                nearest = j
            }
            if let j = nearest {
                offer("Sit down",.seat(j))
                if motor.seats[j].turn { offer("Reverse seat",.reverse(j)) }
            }
        } else if x >= -1.05, let bay = car.bays.first(where:{ abs(u-$0) < 0.87 }) {
            offer("Sit down",.bench(i,bay,cos(heading) > 0 ? 1 : -1))
        }
        if secondary == nil && abs(x-aisle) < 0.21 && hasEngine(leg.dir) {
            offer("Enter cab",.cab(leg.dir > 0 ? 1 : 0))
        }
    }

    func interact(other: Bool) -> SIMD2<Double>? {
        guard let p = player, let choice = other ? secondary : primary else { return nil }
        func face(_ yaw: Double, _ pitch: Double = 0) -> SIMD2<Double> { SIMD2(yaw-p.azimuth,pitch) }
        switch choice.action {
        case .wide:
            p.close = false
            let angle = bodies[count/2].yaw
            if service.origin == "Oxford" && motion.s < 265 {
                return SIMD2(.pi-6/(motor != nil ? 22 : 41)-angle,-0.38)
            }
            return SIMD2((leg.dir > 0 ? -0.89 : -2.25)-angle,-0.31)
        case .close(let i): return closeView(i,p)
        case .coach:
            guard let cab = p.cab else { return nil }
            p.cab = nil
            if let motor { p.z = cab.side == 1 ? motor.front-0.45 : motor.rear+0.45 }
            else { p.z = leg.dir*(half-1.9) }
            ends[cab.side].open = false
            return face(p.z < 0 ? .pi : 0)
        case .gate:
            guard let cab = p.cab else { return nil }
            ends[cab.side].open.toggle()
            fitting = ends[cab.side].open ? .latch : .close
            return face(cab.x > 0 ? .pi/2 : -.pi/2,-0.55)
        case .stand:
            guard let seat = p.seat else { return nil }
            p.seat = nil
            p.x = aisle
            p.z = seat.z
            return face(seat.forward)
        case .aisle:
            p.x = aisle
            return face(p.z < 0 ? .pi : 0)
        case .lavatory(let j):
            washrooms[j].open.toggle()
            fitting = washrooms[j].open ? .latch : .close
            p.z = centre(j/2)+layout.lavatoryZ[j%2]
            p.x = -0.94
            return face(.pi/2,-0.32)
        case .cab(let j):
            let cab = service.cabs[motor == nil ? 0 : j]
            p.cab = RailPlayer.Cab(x:cab.x,z:cab.z,side:j)
            return face(.pi,-0.17)
        case .engine(let j):
            ends[j].open.toggle()
            fitting = ends[j].open ? .latch : .close
            p.x = aisle
            if let motor { p.z = j == 1 ? motor.front-0.64 : motor.rear+0.64 }
            else { p.z = (j == 1 ? 1 : -1)*(half-1.75) }
            return face(j == 1 ? .pi : 0,-0.1)
        case .seat(let j):
            guard let seat = motor?.seats[j] else { return nil }
            let forward = reversedSeats.contains(j) ? Double.pi-seat.forward : seat.forward
            p.seat = (seat.z,forward)
            p.x = seat.x
            p.z = seat.z
            return face(forward,-0.08)
        case .reverse(let j):
            fitting = .seat
            if !reversedSeats.insert(j).inserted { reversedSeats.remove(j) }
            return face(motor!.seats[j].x < 0 ? -.pi/2 : .pi/2,-0.78)
        case let .bench(i,bay,side):
            let car = service.cars[i], n = layout.bays.firstIndex(of:bay)!
            let occupied = (RailRiders.regular(car).contains(n) || car.doorZ.contains(bay)) && side == RailRiders.hand(i,n)
            let used = occupied || (n == 3 && (i == 0 || car.brake) && side == -1)
            p.seat = (centre(i)+bay,side > 0 ? 0 : .pi)
            if car.firstClass.contains(bay) { p.x = used || p.x <= 0.05 ? 0.04 : 0.79 }
            else { p.x = used ? 0.145 : p.x > 0.05 ? 0.78 : 0.36 }
            p.z = centre(i)+bay+side*0.515
            return face(.pi/2-side*0.63,-0.09)
        }
    }
}
extension RailTrain {
    private func closeView(_ i: Int, _ p: RailPlayer) -> SIMD2<Double> {
        p.close = true
        p.focus = i % (motor == nil ? count+1 : 3)
        p.along = 0
        p.range = p.focus == 0 ? 7.6 : 9.4
        let oxford = service.origin == "Oxford" && motion.s < 265
        let platform = oxford && cos(service.legs[0].stop.angle) > 0
        let angle = oxford ? asin((platform ? 3.68 : 4.8)/p.range) : 0.806
        let side = oxford ? (platform ? -1.0 : 1.0) : leg.stop.side
        let front = motor == nil || p.focus != 2
        return SIMD2(side*(front ? angle : .pi-angle)-p.azimuth,platform ? -1.25/p.range : -0.052)
    }

    func toggle(_ look: SIMD2<Double>) -> SIMD2<Double> {
        guard let p = player else { return look }
        p.outside.toggle()
        if p.outside {
            p.insideLook = SIMD2(look.x+p.azimuth,look.y)
            return closeView(0,p)
        }
        return SIMD2(p.insideLook.x-p.azimuth,p.insideLook.y)
    }

    func ride(_ eye: inout SIMD3<Double>, look: inout SIMD2<Double>) {
        guard let p = player else { return }
        let angle: Double
        if let cab = p.cab {
            let plan = service.cabs[motor == nil ? 0 : cab.side]
            if let motor {
                let k: Double = cab.side == 0 ? -1 : 1
                eye = bodies[0].world(k*cab.x,plan.floor+1.65,motor.datum+k*(motor.half+cab.z))
                angle = bodies[0].yaw+(cab.side == 0 ? .pi : 0)
            } else {
                eye = bodies[count].world(cab.x,plan.floor+1.65,cab.z)
                angle = bodies[count].yaw
            }
        } else {
            let height = layout.coachFloor+(p.seat == nil ? 1.61 : 1.17)-0.52*railEase(abs(p.x),1.07,1.72)
            (eye,angle) = carPoint(p.x,height,p.z)
        }
        look.x += p.azimuth-angle
        p.azimuth = angle
        guard p.outside else { return }
        let orbit = SIMD3(-sin(look.x)*cos(look.y),-sin(look.y),cos(look.x)*cos(look.y))
        if !p.close {
            let target = road.knots.railPoint(motion.s+(motor?.datum ?? leg.dir*5))
            let range = (motor == nil ? 27.0 : 16.0)+half*9/16
            eye = target+SIMD3(0,2.2,0)+orbit*range
            return
        }
        let anchor = motor != nil ? bodies[0] : bodies[p.focus == 0 ? count : p.focus-1]
        let z = motor.map { $0.datum+$0.pivot*Double(1-p.focus) } ?? 0
        let height = 0.81+1.01*railEase(p.range,2.36,7.6)
        var offset = orbit*p.range
        let across = simd_dot(offset,anchor.lateral)
        if abs(across) < 2.17 {
            let over = 1-railEase(abs(across)/p.range,0.055,0.345)
            offset.y += max(0,4.36-height-offset.y)*over
            let up = railEase(offset.y+height,3.87,4.36)
            offset += anchor.lateral*((copysign(2.17,across)-across)*(1-up))
        }
        eye = anchor.world(0,height,z+p.along)+offset
    }
}
