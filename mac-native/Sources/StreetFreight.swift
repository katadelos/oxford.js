import Foundation
import simd

// Twelve blanket drays alternate between the mill and Witney Goods.
// The 24 minute round runs continuously, including while in Oxford.
final class StreetFreight {
    private struct Stop {
        let point: StreetPoint
        let at, time: Double
    }
    private struct Leg {
        let stops: [Stop]
        var end: Stop { stops.last! }

        init(_ line: [Double]) {
            var points = [Stop]()
            for i in stride(from:0,to:line.count,by:3) {
                let p = StreetPoint(line[i],line[i+1])
                let prev = points.last
                let span = prev.map { simd_distance(p,$0.point) } ?? 0
                if prev != nil && span < 0.001 { continue }
                points.append(Stop(point:p,at:(prev?.at ?? 0)+span,time:(prev?.time ?? 0)+span/line[i+2]))
            }
            stops = points
        }

        func bracket(_ t: Double, time: Bool) -> (Stop,Stop) {
            var lo = 0, hi = stops.count-1
            while hi-lo > 1 {
                let i = (lo+hi)/2
                if (time ? stops[i].time : stops[i].at) < t { lo = i } else { hi = i }
            }
            return (stops[lo],stops[hi])
        }

        func position(_ d: Double) -> StreetPoint {
            let (a,b) = bracket(d,time:false)
            return a.point+(b.point-a.point)*((d-a.at)/(b.at-a.at))
        }

        func distance(_ t: Double) -> Double {
            let clock = (t < 3 ? t*t/6 : t > 687 ? 687-(690-t)*(690-t)/6 : t-1.5)*end.time/687
            let (a,b) = bracket(clock,time:true)
            return a.at+(b.at-a.at)*(clock-a.time)/(b.time-a.time)
        }
    }
    private struct Dray {
        let centre, axis, front, shafts: StreetPoint
    }
    private let legs: [Leg], doors: [Double]
    private var visible = [Dray]()
    private var time = 0.0

    func nearby(_ p: StreetPoint, _ radius2: Double) -> Bool {
        visible.contains { distance_squared(p,$0.centre) < radius2 }
    }

    init(out: [Double], back: [Double], doors: [Double]) throws {
        guard doors.count == 8, out.count%3 == 0, back.count%3 == 0 else { throw CocoaError(.fileReadCorruptFile) }
        self.doors = doors
        legs = [Leg(out),Leg(back)]
        guard legs.allSatisfy({ $0.stops.count > 1 && $0.end.time > 0 }) else { throw CocoaError(.fileReadCorruptFile) }
    }

    func clear(_ x: Double,_ z: Double) -> Bool {
        let p = StreetPoint(x,z)
        for team in visible {
            let d = p-team.centre
            if length_squared(d) > 49 { continue }
            if abs(dot(d,team.axis)) < 2.27 && abs(d.y*team.axis.x-d.x*team.axis.y) < 1.28 { return false }
            let a = p-team.front, along = dot(a,team.shafts)
            if along > 0 && along < 4.62 && abs(a.y*team.shafts.x-a.x*team.shafts.y) < 0.8 { return false }
        }
        return true
    }

    func advance(_ dt: Double,_ eye: StreetPoint,_ ground: StreetGround,_ data: NSMutableData) {
        time = (time+dt).truncatingRemainder(dividingBy:1440)
        let out = data.mutableBytes.assumingMemoryBound(to:Float.self).advanced(by:data.length/4-25*12)
        visible.removeAll(keepingCapacity:true)
        out[0] = 0
        if eye.x < -14850 || eye.x > -14110 || eye.y < -7935 || eye.y > -6155 { return }
        func height(_ p: StreetPoint) -> Double { ground.height(p.x,p.y) }
        for i in 0..<12 {
            let now = (time+Double(i)*120).truncatingRemainder(dividingBy:1440)
            let home = now >= 720, leg = legs[home ? 1 : 0], clock = home ? now-720 : now
            let t = max(0,clock-30), d = leg.distance(t)
            if distance_squared(leg.position(d),eye) >= 165*165 { continue }
            let rear = leg.position(d-1.26), front = leg.position(d+1.26)
            let centre = (rear+front)/2, axis = normalize(front-rear), shafts = normalize(leg.position(d+4.17)-front)
            let horse = front+2.91*shafts
            let yaw = atan2(-axis.y,axis.x), steer = atan2(shafts.x*axis.y-shafts.y*axis.x,dot(axis,shafts))
            let offset = StreetPoint(axis.y,-axis.x)*0.9, nose = StreetPoint(shafts.y,-shafts.x)*0.9
            let l = height(rear+offset), r = height(rear-offset), a = height(front+nose), b = height(front-nose)
            let y = (l+r+a+b)/4, slope = atan2((a+b-l-r)/2,2.52), roll = atan2(l-r,1.8)
            let c = height(horse-0.62*shafts), e = height(horse+0.54*shafts)
            let row = out.advanced(by:1+16*visible.count)
            row[0] = Float(centre.x); row[1] = Float(y); row[2] = Float(centre.y)
            row[3] = Float(yaw); row[4] = Float(slope); row[5] = Float(roll)
            row[6] = Float(steer); row[7] = Float(atan2(a-b,1.8))
            row[8] = Float(horse.x); row[9] = Float((c+e)/2); row[10] = Float(horse.y)
            row[11] = Float(atan2(e-c,1.16)); row[12] = Float(d+(home ? legs[0].end.at : 0))
            row[13] = t == 0 ? 0 : Float((d-leg.distance(max(0,t-0.04)))/0.04)
            row[14] = Float(home ? max(0,5-Int(clock/5)) : min(6,Int(clock/5)))
            row[15] = clock < 30 ? 1 : 0
            visible.append(Dray(centre:centre,axis:axis,front:front,shafts:shafts))
            if clock < 30 {
                hoist(clock,!home,.init(centre.x,y,centre.y),yaw,slope,roll,ground,out)
            }
        }
        out[0] = Float(visible.count)
    }

    // Lift before traversing so the bale clears its neighbours. The bed
    // rolls with the rear axle while the warehouse pulley stays vertical.
    private func hoist(_ clock: Double,_ load: Bool,_ centre: SIMD3<Double>,_ yaw: Double,_ slope: Double,
                       _ roll: Double,_ ground: StreetGround,_ out: UnsafeMutablePointer<Float>) {
        typealias Point = SIMD3<Double>
        let slot = Int(clock/5), phase = clock/5-Double(slot), i = load ? slot : 5-slot
        func ease(_ low: Double,_ high: Double) -> Double {
            let t = min(1,max(0,(phase-low)/(high-low)))
            return t*t*(3-2*t)
        }
        let turn = simd_quatd(angle:yaw,axis:.init(0,1,0))
        let tilt = simd_quatd(angle:slope,axis:.init(0,0,1))
        let bank = simd_quatd(angle:roll,axis:.init(1,0,0))
        let bedPoint = Point(Double(i%3-1)*1.027-0.369,1.19+(i >= 3 ? 0.871 : 0),0)
        let bed = centre+(turn*tilt*bank).act(bedPoint)
        let base = load ? Point(doors[0],doors[2],doors[1]) : Point(doors[5],ground.height(doors[5],doors[6]),doors[6])
        let rotation = simd_quatd(angle:doors[load ? 3 : 7],axis:.init(0,1,0))
        let port = Point(4.12+Double(1-slot%3)*1.034,1.265+(slot >= 3 ? 0.87 : 0),1.05)
        let landing = base+rotation.act(load ? Point(0,doors[4],0.768) : port)
        let a = load ? landing : bed, b = load ? bed : landing, high = base.y+(load ? 2.51 : 2.36)
        let reach = ease(0.25,0.75)
        var p = a+(b-a)*reach
        if load {
            let axis = Point(cos(yaw),0,-sin(yaw))
            p += axis*(dot(b-a,axis)*(ease(0.07,0.4)-reach))
        }
        p.y = a.y+(high-a.y)*ease(0,0.32)+(b.y-high)*ease(0.68,1)
        let pulley = base+rotation.act(load ? Point(0,6.221,1.8) : Point(4.12,4.08,2.42))
        for i in 0..<3 { out[193+i] = Float(p[i]); out[196+i] = Float(pulley[i]) }
    }
}
