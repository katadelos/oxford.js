import Foundation
import simd

// A traveller keeps one wardrobe identity from the compartment all the
// way to the platform. Step distance is relative to the floor, never the
// train's distance over the ground.
final class RailRiders {
    static let capacity = 22
    private struct Rider {
        var point = SIMD3<Double>.zero
        var local: SIMD2<Double>?
        var facing: Double?
        var heading = 0.0, gait = 0.0, sit = 0.0, left = 0.0, right = 0.0
        var outside = false, hidden = true
        var step: Double
    }
    private var riders = (0..<capacity).map { Rider(step:Double($0)*2.13) }
    private var count = 0
    private var boarding = 1, rise = 0.0, exchange = 0.0, trip = 0.0

    func arrive(_ stop: RailPlan.Stop, since: Double, ground: StreetGround) {
        let p = stop.platform(stop.side*2.65,0)
        rise = ground.height(p.x,p.y)-stop.y
        exchange = railClamp(since-1,0,12)
        boarding = 1-boarding
    }

    static func regular(_ car: RailPlan.Car) -> [Int] { car.brake ? [1,2] : [2,4,7] }
    static func hand(_ i: Int, _ n: Int) -> Double { (i+n)%2 == 0 ? 1 : -1 }

    func step(_ run: RailTrain, dt: Double) {
        if run.available || exchange > 0 { exchange = min(12,exchange+dt) }
        let layout = run.layout, motor = run.motor, stop = run.leg.stop
        let player = run.player?.cab == nil ? run.player : nil
        let hand = stop.side, stride = layout.stride, turn = dt > 0 ? 1-exp(-12*dt) : 1
        let rise = self.rise, tread = max(rise,0.608), sill = max(tread,0.854)
        func level(_ x: Double) -> Double {
            let u = -abs(x)
            return rise+(tread-rise)*railEase(u,-2.065,-1.86)+(sill-tread)*railEase(u,-1.75,-1.49)
                + (layout.coachFloor-sill)*railEase(u,-1.46,-1.12)
        }
        func travel(_ t: Double) -> Double {
            stride*(0.445-2*t+2*railEase(t,18.0/32,1))
        }
        count = 0
        func pose(_ px: Double, _ z: Double, _ yaw: Double, _ sit: Double = 1,
                  _ gait: Double = 0, _ crossing: Bool = false) {
            var x = px, heading = yaw
            let outside = x*hand >= 1.91
            // Make room in the aisle without moving someone who is seated.
            if let player, sit == 0, !outside, player.seat == nil {
                let dz = abs(player.z-z)
                if dz < 1.32 && abs(player.x-x) < 0.64 && abs(x-run.aisle) < 0.025 {
                    let away = (player.x > run.aisle ? -1.0 : 1.0)*(1-railEase(dz,0.25,1.32))
                    x += 0.197*away
                    heading -= away*cos(yaw)*Double.pi/2
                }
            }
            var rider = riders[count]
            rider.hidden = sit == 0 && player.map { hypot(x-$0.x,z-$0.z) < 0.26 } == true
            rider.outside = outside
            let y = level(x), angle: Double
            if outside {
                let p = stop.platform(x,z)
                rider.point = SIMD3(p.x,stop.y+y,p.y)
                angle = stop.angle
            } else {
                (rider.point,angle) = run.carPoint(x,y,z)
            }
            let was = rider.facing ?? heading, delta = heading-was
            let facing = was+atan2(sin(delta),cos(delta))*turn
            rider.facing = facing
            rider.heading = angle+facing
            let p = SIMD2(x,z)
            if dt > 0 && gait > 0 && rider.sit == 0, let old = rider.local {
                let distance = simd_distance(p,old)
                if distance < 2*dt+0.04 { rider.step += Double.pi*distance/stride }
            }
            rider.local = p
            rider.sit = sit
            rider.gait = gait
            rider.left = 0
            rider.right = 0
            if crossing && gait > 0 {
                // Split contact at the sill while one boot is still down
                // on the footboard. Match the wardrobe's toe-off sample.
                let phase = railMod(rider.step/(2 * .pi),1)
                let along = sin(facing)*gait, across = layout.trackOffset*cos(facing)
                rider.left = level(x+along*travel(phase)-across)-y
                rider.right = level(x+along*travel(railMod(phase+0.5,1))+across)-y
            }
            riders[count] = rider
            count += 1
        }

        let hip = 0.503, seat = 0.81
        for (i,car) in run.service.cars.enumerated() {
            let centre = run.centre(i)
            for door in car.doorZ {
                let z = centre+door, bench = Self.hand(i,layout.bays.firstIndex(of:door) ?? -1)
                for j in 0..<2 {
                    let entering = j == boarding
                    let elapsed = exchange-0.39*Double(i)-(door > 0 ? 0.53 : 0)
                    let t = entering ? 8.49-elapsed : elapsed
                    let sit = 1-railEase(t,0,0.7)
                    let cross = railClamp((t-0.65)/3.03), walk = railClamp((t-3.68)/1.62)
                    var yaw = hand*(entering ? -Double.pi/2 : Double.pi/2)
                    let x: Double, u: Double
                    if let motor {
                        let reach = railClamp((t-0.65)/1.04), bend = railClamp((t-1.69)/0.7)
                        x = motor.exchange.x*(1-reach)+hand*2.75*railClamp((t-2.39)/1.29)
                        u = motor.exchange.z+(z-motor.exchange.z)*bend
                        if t < 2.39 {
                            if t < 0.66 || (t < 1.69 && !entering) { yaw = -.pi/2 }
                            else if t < 1.69 { yaw = .pi/2 }
                            else { yaw = entering ? .pi : 0 }
                        }
                    } else {
                        x = seat+(hand*2.75-seat)*cross
                        u = z+bench*hip*sit
                        if t < 0.66 { yaw = bench > 0 ? .pi : 0 }
                    }
                    if t > 3.68 { yaw = t > 5.3 ? -hand * .pi/2 : ((j == 1) != entering ? 0 : .pi) }
                    let gait = railEase(t,0.7,0.92)*(1-railEase(t,5.16,5.46))
                    pose(x,u+(j == 1 ? 1 : -1)*walk*1.94,yaw,sit,gait,cross > 0 && cross < 1)
                }
            }
            if let motor {
                for seat in motor.occupied { pose(seat.x,seat.z,seat.yaw) }
                return
            }
            for n in Self.regular(car) {
                let k = Self.hand(i,n)
                pose(seat,centre+layout.bays[n]+hip*k,k > 0 ? .pi : 0)
            }
        }

        // A through passenger changes compartments between stops.
        let from = run.centre(0)+layout.bays[3], to = run.centre(run.count-1)+layout.bays[3]
        let span = (to-from)/1.12, journey = 4.3+span, leg = journey+18
        if run.motion.speed != 0 || (trip > 0 && railMod(trip,leg) < journey) { trip += dt }
        let forward = railMod(trip,2*leg) < leg, t = railMod(trip,leg)
        let edge = min(t,journey-t), sit = 1-railEase(edge,0,0.66)
        let x = seat+(run.aisle-seat)*railClamp((edge-0.66)/1.49)
        let z = from+(to-from)*railClamp(((forward ? t : journey-t)-2.15)/span)
        let yaw: Double = edge < 0.66 ? 0 : edge < 2.15 ? (t < journey/2 ? -.pi/2 : .pi/2) : forward ? 0 : .pi
        pose(x,z-hip*sit,yaw,sit,railEase(edge,0.66,0.87))
    }

    func write(_ rows: UnsafeMutableBufferPointer<Float>, offset: inout Int, baseID: Int) {
        for i in 0..<count where !riders[i].hidden {
            guard offset+20 <= rows.count else { return }
            let r = riders[i], id = baseID+i, p = WalkIdentity(id)
            rows[offset] = Float(p.style)
            rows[offset+1] = Float(r.point.x)
            rows[offset+2] = Float(r.point.y)
            rows[offset+3] = Float(r.point.z)
            rows[offset+4] = Float(r.heading)
            rows[offset+5] = 1
            rows[offset+6] = Float(p.build)
            rows[offset+7] = 1
            rows[offset+8] = Float(id)
            rows[offset+9] = Float(128 | (p.lady ? 1 : 0) | (r.outside ? 1024 : 0))
            rows[offset+10] = 0
            rows[offset+11] = Float(r.gait)
            rows[offset+12] = Float(r.sit)
            rows[offset+13] = Float(r.step/(2 * .pi))
            rows[offset+14] = Float(r.left)
            rows[offset+15] = Float(r.right)
            rows[offset+16] = Float(r.local!.x)
            rows[offset+17] = Float(r.local!.y)
            rows[offset+18] = Float(r.facing!)
            rows[offset+19] = 0
            offset += 20
        }
    }
}
