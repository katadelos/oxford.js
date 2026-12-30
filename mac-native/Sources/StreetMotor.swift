import Foundation
import simd

struct StreetMotor {
    var point: StreetPoint
    var x: Double { point.x }
    var z: Double { point.y }
    var heading, speed: Double
    var s, c: Double
    let width, length, wheelbase, track: Double
    var forward: StreetPoint { .init(s,-c) }
    var lateral: StreetPoint { .init(c,s) }
    var parked: Bool { speed == 0 }

    // Project the walk across the interval from radiator to tail, in
    // either gear. Someone already clear when the car arrives can carry on.
    func approach(_ p: StreetPoint,_ velocity: StreetPoint, margin: Double) -> (side:Double,across:Double,edge:Double)? {
        if parked { return nil }
        let d = p-point, sign = speed < 0 ? -1.0 : 1.0
        let along = sign*dot(d,forward), half = length/2+0.45
        let closing = sign*(speed-dot(velocity,forward))
        guard along >= -half, along <= 64, closing > 0, along <= half+4.5*closing else { return nil }
        let side = dot(d,lateral), across = dot(velocity,lateral), edge = width/2+margin
        let first = side+across*max(0,(along-half)/closing-0.45)
        let last = side+across*min(4.5,(along+half)/closing+0.35)
        if min(first,last) > edge || max(first,last) < -edge { return nil }
        return (side,across,edge)
    }

    func clear(_ x: Double,_ z: Double,_ margin: Double = 0.22) -> Bool {
        let d = StreetPoint(x,z)-point
        return abs(dot(d,lateral)) > width/2+margin || abs(dot(d,forward)) > length/2+margin
    }

    func misses(_ p: StreetBody,_ margin: Double = 0) -> Bool {
        if simd_abs(p.point-point).max() > length/2+6 { return true }
        let count = Int(ceil((length-0.74)/0.62))
        for i in 0...count {
            let q = point+forward*((length/2-0.37)*(2*Double(i)/Double(count)-1))
            if p.gap(q.x,q.y) < width/2-0.2+margin { return false }
        }
        return true
    }

    func corner(_ x: Double,_ z: Double) -> StreetPoint? {
        if clear(x,z,0.31) { return nil }
        let d = StreetPoint(x,z)-point
        let u = (width/2+0.48)*(dot(d,lateral) < 0 ? -1 : 1)
        let v = (length/2+0.47)*(dot(d,forward) < 0 ? -1 : 1)
        return point+lateral*u+forward*v
    }

    func levels(_ ground: StreetGround) -> SIMD4<Double> {
        let a = forward*(wheelbase/2), w = lateral*(track/2)
        func height(_ p: StreetPoint) -> Double { ground.height(p.x,p.y) }
        return .init(height(point+a-w),height(point+a+w),height(point-a-w),height(point-a+w))
    }
}

extension StreetTraffic {
    func startMotor(_ spec: Vehicle, at point: StreetPoint, facing bearing: Double, here: Bool) -> StreetMotor? {
        let width = Double(spec.width), length = Double(spec.length)
        func offer(_ p: StreetPoint, _ h: Double) -> StreetMotor? {
            let car = StreetMotor(point:p,heading:h,speed:0,s:sin(h),c:cos(h),width:width,
                                  length:length,wheelbase:Double(spec.wheelbase),track:Double(spec.track))
            if !here {
                var ahead = car
                ahead.point += 2*car.forward
                guard !rail.crossings.contains(where:{ $0.near(p) }), valid(car,true), valid(ahead,true) else { return nil }
            }
            accept(car,car.levels(ground))
            return car
        }
        if here { return offer(point,bearing) }
        let end = length/2+2
        var options = [(point:StreetPoint,heading:Double,cost:Double)]()
        // Project onto both lanes. A nearby aligned start is preferable
        // to immediately turning round against traffic.
        for edge in motoring.edges where edge.length >= 2*end {
            let axis = edge.delta/edge.length
            let d = max(end,min(edge.length-end,dot(point-edge.a,axis)))
            if distance_squared(edge.a+d*axis,point) > 500*500 { continue }
            let lane = min(2.6,edge.minimum/4,(edge.minimum-width)/2-0.35)
            for sign in [-1.0,1.0] {
                let heading = atan2(sign*axis.x,-sign*axis.y)
                let side: Double = sign*lane
                let left = StreetPoint(axis.y*side,-axis.x*side)
                for offset in [0.0,-7,7,-16,16] {
                    let t = d+offset
                    if t < end || t > edge.length-end { continue }
                    let p = edge.a+t*axis+left
                    if motoring.junction(p) { continue }
                    options.append((p,heading,distance(point,p)-4*cos(heading-bearing)))
                }
            }
        }
        options.sort { $0.cost < $1.cost }
        guard let first = options.first else { return nil }
        for q in options where distance_squared(q.point,first.point) < 140*140 {
            if let car = offer(q.point,q.heading) { return car }
        }
        return nil
    }

    func valid(_ car: StreetMotor,_ arriving: Bool, ahead: Double = 0) -> Bool {
        let n = Int(ceil((car.length-0.1)/0.44)), across = car.width > 1.8 ? 4 : 2
        for i in 0...n {
            let centre = car.point+car.forward*((car.length-0.1)*(Double(i)/Double(n)-0.5))
            for j in 0...across {
                let p = centre+car.lateral*((car.width-0.02)*(Double(j)/Double(across)-0.5))
                if !(arriving ? drivable(p) : ground.clear(p.x,p.y)) || !rail.clear(p.x,p.y) || !rail.crossingClear(p.x,p.y,from:motor?.point) ||
                    !freightClear(p.x,p.y) { return false }
            }
        }
        let reach = car.length/2+6
        // Check each team's route around our arrival time as well as
        // its present position, including turns onto our road.
        let eta = ahead > 0 && motoring.junction(car.point) ? ahead/max(2,car.speed) : 0
        for c in fleet where c.live {
            let separation = simd_abs(c.body.point-car.point).max()
            if separation <= reach && !car.misses(c.body) { return false }
            if eta == 0 || c.pace <= 0 || c.parked || separation > reach+(eta+0.4)*c.pace { continue }
            for i in -1...1 {
                let d = min(c.roadRoom,max(0,eta+Double(i)*0.4)*c.pace)
                if d > 0 && !car.misses(c.pose(d),0.3) { return false }
            }
        }
        for p in walkers where simd_abs(p-car.point).max() <= reach && !car.clear(p.x,p.y) { return false }
        return true
    }

    private func accept(_ car: StreetMotor,_ levels: SIMD4<Double>) {
        motor = car
        motorContact = levels
    }

    func parkMotor() { motor?.speed = 0 }

    func moveMotor(_ x: Float,_ z: Float,_ heading: Float,_ speed: Float) -> SIMD4<Float>? {
        guard var car = motor else { return nil }
        car.point = .init(Double(x),Double(z))
        car.heading = Double(heading)
        car.s = sin(car.heading)
        car.c = cos(car.heading)
        car.speed = Double(speed)
        guard valid(car,false) else { return nil }
        let levels = car.levels(ground)
        guard simd_abs(levels-motorContact).max() <= 0.173 else { return nil }
        accept(car,levels)
        return SIMD4<Float>(levels)
    }
}
