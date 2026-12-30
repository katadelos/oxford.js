import Foundation
import GameController
import simd

private struct FleetBook: Decodable {
    let vehicles: [Vehicle]
    let journeys: Int
    let garage: SIMD3<Float>
    let neck: SIMD3<Float>
    let display: SIMD4<Float>
}

struct Vehicle: Decodable {
    struct Drive: Decodable {
        let top, reverse, cylinders: Float
        let gears: [Float]

        func gearAt(_ speed: Float, _ current: Int, load: Float = 0) -> Int {
            let limit = top*gears.last!
            var gear = current
            while gear > 0 && speed*gears[gear-1] < 0.51*limit { gear -= 1 }
            while gear+1 < gears.count && speed*gears[gear] > (0.68+0.21*load)*limit { gear += 1 }
            return gear
        }
    }
    let make: String
    let width, length, wheelbase, track: Float
    let eye: SIMD3<Float>
    let drive: Drive?
    let seat: SIMD3<Float>?
    let neck: SIMD3<Float>?
    let tyres: [SIMD3<Float>]?
    let steering: SIMD4<Float>?
    let grip: String?
    let radius, setback: Float?
    let kind: String?
    let occupied: Bool?
}

// These poses share the actors' presentation time. They are consumed once
// by localVisibility, independently of the cached street and sun passes.
final class VehicleContacts {
    private struct Body {
        var centre: SIMD4<Float>
        let inverse, axles, gear: SIMD4<Float>
    }
    // Mirror VehicleField in Contact.h. A 16 × 16 street grid indexes
    // 32 poses with one word per cell, all within Metal's 4 KB inline limit.
    let bytes = NSMutableData(length:16 + 256*4 + 32*64)!
    private var entries: [Body] = []
    private var eye = SIMD3<Float>.zero
    private let rear: [String:Float]

    init(_ vehicles: [Vehicle]) {
        var rear = [String:Float]()
        for model in vehicles {
            if let kind = model.kind, let setback = model.setback {
                rear[kind] = model.wheelbase/2-setback
            }
        }
        self.rear = rear
        entries.reserveCapacity(32)
    }

    func begin(_ eye: SIMD3<Float>) {
        self.eye = eye
        entries.removeAll(keepingCapacity:true)
    }

    private func add(_ p: SIMD3<Float>, _ pose: simd_quatf, _ axles: SIMD4<Float>, _ gear: SIMD4<Float>) {
        let d = simd_distance_squared(p,eye)
        guard d < 60*60 else { return }
        entries.append(Body(centre:SIMD4(p,d),inverse:pose.inverse.vector,axles:axles,gear:gear))
    }

    func car(_ model: Vehicle, _ p: SIMD3<Float>, _ pose: simd_quatf, passing: Bool) {
        guard let wheels = model.tyres, let front = wheels.first(where:{ $0.z < 0 }),
              let rear = wheels.first(where:{ $0.z > 0 }) else { return }
        // The front rims sit inboard of the rear pair. Use their actual
        // centres and the same pitch and camber as the wheel meshes.
        let axles = SIMD4(abs(rear.x),abs(front.x),rear.z,front.z)
        let gear = passing ? SIMD4(1/(model.width*0.81),1/(model.length*0.92),0,-1)
                           : SIMD4(1/(model.track*0.95),1/(model.wheelbase*0.56),0,0)
        add(p,pose,axles,gear)
    }

    // All frames here face local -Z, with the front axle as the hinge
    // for the shafts. A pair of horses straddles that same line.
    func team(_ kind: String, _ p: SIMD3<Float>, _ pose: simd_quatf, steer: Float,
              front: Bool, pair: Float) {
        let dray = kind == "dray"
        let width: Float = dray ? 0.9 : 0.85
        let axles = SIMD4(width,front ? width : 0,dray ? 1.26 : (rear[kind] ?? 0),dray ? -1.26 : -1.38)
        add(p,pose,axles,SIMD4(cos(steer),sin(steer),abs(pair),dray ? 2.91 : 1.53))
    }

    // Reuse one field entry for all four prints. Longitudinal positions
    // follow the gait, while each lifted foot independently loses contact.
    private func prints(_ p: SIMD3<Float>, _ pose: simd_quatf, _ scale: Float, _ kind: Float,
                        _ foot: (Int) -> (z:Float,weight:Float)) {
        var along = SIMD4<Float>.zero
        var weights: UInt32 = 0
        for i in 0..<4 {
            let contact = foot(i)
            along[i] = contact.z
            weights |= UInt32((contact.weight*255).rounded()) << (8*i)
        }
        add(p,pose,along,SIMD4(1/scale,0,Float(bitPattern:weights),kind))
    }

    func cat(_ p: SIMD3<Float>, _ pose: simd_quatf, _ scale: Float, _ cat: StreetCats.Pose, _ step: Float) {
        guard simd_distance_squared(eye,p) < 14*14 else { return }
        prints(p,pose,scale,-2) { cat.paw($0,step) }
    }

    func horse(_ p: SIMD3<Float>, _ pose: simd_quatf, _ gait: HorseGait, _ offset: Float) {
        guard simd_distance_squared(eye,p) < 24*24 else { return }
        prints(p,pose,1,-3) { gait.shoe($0,offset) }
    }

    func prepare() {
        // Preserve the driver's vehicle and favour closer traffic if a
        // distant queue fills the field. Directional shadows still cover
        // the whole street for every vehicle.
        if entries.count > 32 { entries[1...].sort { $0.centre.w < $1.centre.w } }
        let origin = SIMD2((eye.x/8).rounded(),(eye.z/8).rounded())-8
        let buffer = bytes.mutableBytes
        buffer.storeBytes(of:SIMD4(origin.x,origin.y,Float(entries.count),0),as:SIMD4<Float>.self)
        let bins = buffer.advanced(by:16).bindMemory(to:UInt32.self,capacity:256)
        bins.update(repeating:0,count:256)
        let bodies = buffer.advanced(by:16+256*4).bindMemory(to:Body.self,capacity:32)
        for (i,var body) in entries.prefix(32).enumerated() {
            let c = body.centre
            body.centre.w = min(1,(60-sqrt(c.w))/12)
            bodies[i] = body
            let r: Float = body.gear.w < -1 ? 1.6 : body.gear.w > 0 ? 6 : max(4,1/body.gear.y)
            let x0 = max(0,Int(floor((c.x-r)/8-origin.x))), x1 = min(15,Int(floor((c.x+r)/8-origin.x)))
            let z0 = max(0,Int(floor((c.z-r)/8-origin.y))), z1 = min(15,Int(floor((c.z+r)/8-origin.y)))
            let bit = UInt32(1)<<i
            for z in z0...z1 { for x in x0...x1 { bins[z*16+x] |= bit } }
        }
    }
}

// Road steering is requested at the wheelbase of the entire team. The
// shafts only slew while the team steps, and turn through a smaller arc.
struct Draught {
    var angle: Float = 0, distance: Float = 0, sweep: Float = 0

    mutating func advance(_ spec: Vehicle, _ metres: Float, _ curve: Float, _ steer: Float) {
        guard let kind = spec.kind, let setback = spec.setback else { return }
        let dray = kind == "dray"
        let joint = dray ? Float(1.26) : 1.38
        let reach = dray ? Float(2.91) : 1.53
        let ratio: Float = dray ? 0.42 : kind == "cart" || kind == "hansom" ? 0 : 0.55
        let limit = abs(metres)*0.4/reach
        let change = simd_clamp(steer*ratio-angle,-limit,limit)
        let mid = angle+change/2, turn = curve*metres
        let lateral = (spec.wheelbase/2-setback+joint)*turn
        distance += metres*cos(mid)+lateral*sin(mid)
        sweep += turn+change
        angle += change
    }

    func track(_ offset: Float) -> Float { distance-offset*sweep }

    func blended(_ next: Draught,_ t: Float) -> Draught {
        Draught(angle:angle+(next.angle-angle)*t,distance:distance+(next.distance-distance)*t,
                sweep:sweep+(next.sweep-sweep)*t)
    }
}

private struct Chassis {
    var point = SIMD3<Float>.zero
    var heading: Float = 0, pitch: Float = 0, bank: Float = 0
    var speed: Float = 0, travel: Float = 0, steer: Float = 0
    var draught = Draught()
    var gear = 0, clutch: Float = 0, reverseDelay: Float = 0
    var wheels = SIMD4<Float>.zero
    var road: SIMD2<Float> { SIMD2(point.x,point.z) }

    mutating func settle(_ a: Float,_ b: Float,_ c: Float,_ d: Float,_ spec: Vehicle) {
        point.y = (a+b+c+d)/4+0.004
        pitch = atan2(a+b-c-d,2*spec.wheelbase)
        bank = atan2(b+d-a-c,2*spec.track)
    }

    mutating func roll(_ spec: Vehicle, _ distance: Float, _ curve: Float) {
        guard let tyres = spec.tyres, let radius = spec.radius else { return }
        for i in 0..<4 {
            let p = tyres[i], ratio = 1-copysign(spec.track/2,p.x)*curve
            wheels[i] -= (distance/radius)*hypot(ratio,p.z < 0 ? spec.wheelbase*curve : 0)
        }
    }

    // Shift with the same separation between the upshift and downshift
    // thresholds as the physical car in the web viewer.
    mutating func throttle(_ spec: Vehicle, _ pedal: Float, brake: Bool, dt: Float) {
        func toward(_ aim: Float, _ rate: Float) -> Float {
            speed + simd_clamp(aim-speed,-rate*dt,rate*dt)
        }
        let stop = brake || speed*pedal < 0
        guard let drive = spec.drive else {
            speed = toward(brake ? 0 : pedal*(pedal < 0 ? 0.85 : 5.35),stop ? 2.6 : 1.16)
            return
        }
        let high = drive.gears.last!
        let old = gear
        let load: Float = stop ? 0 : abs(pedal)
        gear = drive.gearAt(speed,gear,load:load)
        if speed == 0 { clutch = 0 } else if old != gear { clutch = 0.26 }
        let ratio = pedal < 0 ? drive.reverse : drive.gears[gear]
        let aim = stop ? 0 : pedal*drive.top*(pedal < 0 ? high/drive.reverse : 1)
        let pull = min(2.6,(0.47+0.00094*drive.top*drive.top)*ratio/high)
        let fraction = speed/drive.top
        let braking: Float = brake ? 6.4 : 0.48+5.25*abs(pedal)
        let rate = abs(aim) > abs(speed) ? (clutch > 0 ? 0 : pull*(1-0.8*fraction*fraction))
            : (stop ? braking : 0.48+0.002*speed*speed)
        speed = toward(aim,rate)
        clutch = max(0,clutch-dt)
    }

    // Analogue triggers ask for tractive effort. The chauffeur instead
    // asks the gearbox for a speed along a booked lane.
    mutating func drive(_ spec: Vehicle, _ pedal: Float, brake: Float, dt: Float) {
        guard let gears = spec.drive else {
            throttle(spec,pedal,brake:brake>0,dt:dt)
            return
        }
        if pedal >= 0 { reverseDelay = 0 }
        if speed > 0 && pedal < 0 { reverseDelay = 0.18 }
        if speed == 0 && reverseDelay > 0 { reverseDelay = max(0,reverseDelay-dt) }
        let stopping = brake > 0 || speed*pedal < 0 || reverseDelay > 0
        let load = stopping ? 0 : abs(pedal)
        let before = gear
        gear = gears.gearAt(speed,gear,load:load)
        if speed == 0 { clutch = 0 }
        else if gear != before { clutch = 0.16 }
        clutch = max(0,clutch-dt)
        let high = gears.gears.last!
        let ratio = pedal < 0 ? gears.reverse : gears.gears[gear]
        let limit = pedal < 0 ? min(4.2,gears.top*high/gears.reverse) : gears.top
        let effort = min(3.45,(0.61+0.001*gears.top*gears.top)*ratio/high)
        let fraction = speed/limit
        let power = clutch > 0 ? 0 : effort*load*max(0,1-0.8*fraction*fraction)
        let coast: Float = 0.72+0.003*speed*speed
        let resistance = stopping ? (brake > 0 ? 0.8+7.6*brake : 1+6*abs(pedal)) : coast*(1-load)
        let magnitude = max(0,abs(speed)+(power-resistance)*dt)
        if stopping || pedal == 0 { speed = copysign(magnitude,speed) }
        else { speed = copysign(min(limit,magnitude),pedal) }
    }

    // Use the mechanical lock at walking pace. Blend to a lateral
    // acceleration limit at speed so a small stick correction stays small.
    mutating func steerByHand(_ wheel: Float, _ base: Float, _ dt: Float) {
        let ratio = 0.686*speed*speed/(5.6*base)
        let lock = atan(0.686/sqrt(1+ratio*ratio))
        let target = wheel*lock
        let returning = wheel == 0 || steer*wheel < 0
        let response: Float = returning ? 21 : 13
        let maxStep: Float = dt*(returning ? 6.4 : 4.8)
        steer += simd_clamp((target-steer)*(1-exp(-response*dt)),-maxStep,maxStep)
        if abs(steer) < 0.0001 && wheel == 0 { steer = 0 }
    }

    mutating func advance(_ spec: Vehicle, _ input: SIMD3<Float>, _ dt: Float, _ road: StreetTraffic,
                          from time: Float, samples: inout [MotorPose], manual: Bool = false) {
        // Include the greatest possible acceleration when bounding the
        // travel to the next tested patch of road.
        let steps = max(1,Int(ceil(dt*max(manual ? 60 : 32,(abs(speed)+3.45*dt)*8))))
        let tick = dt/Float(steps)
        for i in 1...steps {
            if manual {
                steerByHand(input.x,spec.wheelbase,tick)
                drive(spec,input.y,brake:input.z,dt:tick)
            } else {
                let target = input.x*0.601/(1+0.009*speed*speed)
                let rate = tick*(input.x == 0 ? 2.28 : 1.38)
                steer += simd_clamp(target-steer,-rate,rate)
                throttle(spec,input.y,brake:input.z != 0,dt:tick)
            }
            if speed == 0 { continue }
            let d = speed*tick, curve = tan(steer)/spec.wheelbase
            let h = heading+d*curve, mid = heading+d*curve/2
            let x = point.x+d*sin(mid)+spec.wheelbase/2*(sin(h)-sin(heading))
            let z = point.z-d*cos(mid)-spec.wheelbase/2*(cos(h)-cos(heading))
            guard let heights = road.moveMotor(x,z,h,speed) else { speed = 0; break }
            point.x = x
            point.z = z
            heading = h
            travel += d
            if spec.drive == nil { draught.advance(spec,d,curve,steer) }
            settle(heights.x,heights.y,heights.z,heights.w,spec)
            roll(spec,d,curve)
            if !manual && i != steps { samples.append(MotorPose(time:time+Float(i)*tick,car:self)) }
        }
    }

    func blended(towards next: Chassis, at t: Float) -> Chassis {
        var state = self
        state.point += (next.point-point)*t
        state.heading += (next.heading-heading).remainder(dividingBy:2 * .pi)*t
        state.pitch += (next.pitch-pitch)*t
        state.bank += (next.bank-bank)*t
        state.steer += (next.steer-steer)*t
        state.draught = draught.blended(next.draught,t)
        state.wheels += (next.wheels-wheels)*t
        state.travel += (next.travel-travel)*t
        state.speed += (next.speed-speed)*t
        state.clutch += (next.clutch-clutch)*t
        return state
    }
}

private struct MotorPose {
    let time: Float
    let car: Chassis
}

// Keep accepted points through the presentation delay. Several street
// steps can arrive at once. A blocked car stops at the last clear wheel
// contacts, even if the next street tick takes longer than expected.
private struct MotorPath {
    var poses = [MotorPose]()

    mutating func sample(at time: Float) -> Chassis {
        var i = 0
        while i+1 < poses.count && poses[i+1].time <= time { i += 1 }
        if i > 0 { poses.removeFirst(i) }
        let a = poses[0]
        guard poses.count > 1 && time > a.time else { return a.car }
        let b = poses[1]
        return a.car.blended(towards:b.car,at:(time-a.time)/(b.time-a.time))
    }
}

// Each journey has a permanent row. Re-entering the visible street
// starts a new path, never a sweep across the intervening country.
private struct PassingCar {
    var id = 0
    var path = MotorPath()
    var frame = Chassis()

    mutating func read(_ rows: UnsafeMutableBufferPointer<Float>, _ k: Int, _ models: [Vehicle], time: Float) {
        let model = Int(rows[k])
        guard model != 0 else { id = 0; return }
        let spec = models[model]
        let previous = path.poses.last
        var next = previous?.car ?? Chassis()
        next.point = SIMD3(rows[k+1],0,rows[k+2])
        next.heading = atan2(rows[k+3],-rows[k+4])
        next.travel = rows[k+5]
        let turn = atan2(rows[k+6],rows[k+7])
        next.steer = simd_clamp(atan(turn),-0.54,0.54)
        next.settle(rows[k+8],rows[k+9],rows[k+10],rows[k+11],spec)
        if id == model, let previous, simd_distance_squared(previous.car.point,next.point) < 9 {
            let distance = next.travel-previous.car.travel
            next.roll(spec,distance,tan(next.steer)/spec.wheelbase)
            next.speed = distance/max(0.001,time-previous.time)
            next.gear = spec.drive!.gearAt(next.speed,next.gear)
        } else {
            id = model
            next.wheels = .zero
            next.speed = 0
            next.gear = 0
            path.poses.removeAll(keepingCapacity:true)
        }
        path.poses.append(MotorPose(time:time,car:next))
    }
}

// The booked route ends before the junction, even if the map pin is in it.
// Advance by distance actually driven, including when a team holds us up.
struct Chauffeur {
    let route: StreetRoute
    let limits, crown: [Double]
    var at = 0.0, turn = 0.0, back = 0.0, waiting = 0.0, mark = 0.0, centre = 0.0
    private var yielded = false, hold = 0.0
    var done = false
    var blocked: Bool { done && route.length-at >= 0.35 }
    static let town = 18 * 0.44704

    init(route: StreetRoute, limits: [Double], crown: [Double]) {
        self.route = route
        self.limits = limits
        self.crown = crown
    }

    private func lane(_ distance: Double) -> (StreetPoint,StreetPoint) {
        var (p,u) = route.sample(distance,loop:false)
        if centre > 0 && distance < route.length {
            let f = distance/4, i = Int(f)
            let shift = centre*(crown[i]+(crown[i+1]-crown[i])*(f-Double(i)))
            p += StreetPoint(-u.y,u.x)*shift
        }
        return (p,u)
    }

    // Sweep the full body around the rear axle. Beyond the immediate
    // steering arc follow the booked lane to the end of the braking zone.
    private func room(_ car: StreetMotor, _ road: StreetTraffic, _ steer: Double, _ reach: Double,
                      passing: Bool = false) -> Double {
        let near = min(reach,max(18,car.speed*0.85))
        let n = Int(ceil(abs(near)/(abs(car.speed) < 1.6 ? 0.22 : 1.35)))
        guard n > 0 else { return 0 }
        var probe = car
        let curve = tan(steer)/car.wheelbase
        for i in 1...n {
            let d = near*Double(i)/Double(n), mid = car.heading+d*curve/2
            probe.heading = car.heading+d*curve
            probe.s = sin(probe.heading)
            probe.c = cos(probe.heading)
            probe.point = car.point+StreetPoint(sin(mid),-cos(mid))*d+(probe.forward-car.forward)*(car.wheelbase/2)
            // A clear lawn or forecourt beside a narrow road is not
            // another lane. Keep both axles of a passing move on the road.
            if passing {
                let axle = probe.forward*(car.wheelbase/2), margin = car.track/2
                if road.motoring.kerbRoom(probe.point+axle) < margin ||
                   road.motoring.kerbRoom(probe.point-axle) < margin { return 0 }
            }
            if !road.valid(probe,true,ahead:d) { return abs(near)*Double(i-1)/Double(n) }
        }
        if reach > near {
            let count = Int(ceil((reach-near)/(car.length-0.7)))
            let step = (reach-near)/Double(count)
            for i in 1...count {
                let (p,u) = lane(at+near+Double(i)*step)
                probe.point = p
                probe.s = u.x
                probe.c = -u.y
                if !road.valid(probe,true,ahead:near+Double(i)*step) { return near+Double(i-1)*step }
            }
        }
        return abs(reach)
    }

    // A team turning across the lane can have its horse clear of the
    // bonnet while its shafts are still pinned. Check the actual swept
    // carriage before backing up. A stationary queue stays in place.
    private func giveWay(_ car: StreetMotor, _ road: StreetTraffic) -> Double {
        var ahead = car
        ahead.point += car.forward*0.95
        for cart in road.fleet where cart.live && !cart.parked && cart.pace < 0.15 &&
            distance_squared(cart.body.point,car.point) < 100 && !ahead.misses(cart.body,0.2) {
            var retreat = 0.0
            var behind = car
            for i in 1...10 {
                let next = cart.pose(Double(i)*0.5)
                while retreat < 3 && !behind.misses(next,0.15) {
                    retreat += 0.5
                    behind.point = car.point-car.forward*retreat
                }
            }
            if retreat > 0 { return retreat+0.4 }
        }
        return 0
    }

    fileprivate mutating func guide(_ chassis: Chassis, _ spec: Vehicle, _ elapsed: Float, _ road: StreetTraffic) -> SIMD3<Float> {
        guard let car = road.motor else { done = true; return .init(0,0,1) }
        let dt = Double(elapsed), base = car.wheelbase, speed = Double(chassis.speed), v = abs(speed)
        let (origin,direction) = route.sample(at,loop:false)
        let along = dot(car.point-origin,direction)
        at = min(route.length,at+max(0,min(max(3,v*dt+1),along)))
        let here = route.sample(at,loop:false), remaining = route.length-at
        let look = base+0.9+v*0.54, radius2 = pow(22+v*2.5,2)
        let empty = turn == 0 && back == 0 && speed > 0 &&
            !road.fleet.contains { $0.live && distance_squared(car.point,$0.body.point) < radius2 } &&
            !road.freight.nearby(car.point,radius2) &&
            !road.walkers.contains { distance_squared(car.point,$0) < radius2 }
        centre = empty ? min(1,centre+dt*0.45) : max(0,centre-dt*1.3)
        let aim = lane(at+look).0-car.point
        let side = dot(aim,car.lateral), forward = dot(aim,car.forward)
        let alignment = dot(car.forward,here.direction), lock = 0.601/(1+0.009*v*v)
        let axle = forward+base/2
        var wheel = simd_clamp(atan2(2*base*side,side*side+axle*axle)/lock,-1,1)
        if forward < 0 && turn == 0 { turn = side < 0 ? -1 : 1 }
        if forward > 1 && alignment > 0.55 && back == 0 { turn = 0 }
        if turn != 0 { wheel = turn }

        let i = Int(at/4)
        let next = i+1 < limits.count ? limits[i+1] : 0
        var pace = sqrt(min(limits[i],next+5*(Double(i+1)*4-at),5*remaining))
        for d in stride(from:2.0,to:min(remaining,18),by:2) {
            let bend = 1-dot(route.sample(at+d,loop:false).direction,here.direction)
            if bend > 0.02 {
                let through = max(1.9/sqrt(bend),0.49/(bend*bend))
                pace = min(pace,sqrt(through+4*max(0,d-look)))
            }
        }
        if turn != 0 { pace = min(pace,1.45) }

        var reach = min(remaining,3+v*v/5)
        var free = room(car,road,wheel*lock,reach)
        if free < reach && turn == 0 && v <= Self.town && !road.motoring.junction(car.point) {
            let original = wheel
            for change in [0.36,-0.36,0.72,-0.72] {
                let trial = simd_clamp(original+change,-1,1)
                let space = room(car,road,trial*lock,reach,passing:true)
                if space > free+0.25 { free = space; wheel = trial }
                if free == reach { break }
            }
        }
        let crossing = road.rail.crossings.contains { gate in
            guard gate.stopping, abs(car.x-gate.x) <= 35, abs(car.z-gate.z) <= 35 else { return false }
            let q = gate.local(car.point)
            return abs(q.x) < gate.reach+19 && abs(q.y) < gate.width/2+2.5
        }
        var margin = 0.65
        if turn != 0 {
            margin = alignment < -0.5 ? min(2.6,1.2*base) : 0.4
            if back == 0 && free <= margin && v < 0.1 { back = 1.75*base }
        } else if !yielded && !crossing && back == 0 && waiting >= 1.5 && v < 0.05 &&
                    free <= margin && remaining > 0.35 && !road.rail.crossings.contains(where:{ $0.near(car.point) }) {
            let gap = giveWay(car,road)
            if gap > 0 && room(car,road,0,-gap,passing:true) >= gap {
                back = gap
                yielded = true
            }
        }
        if back > 0 {
            margin = 0.27
            wheel = -turn
            reach = min(2,back)
            free = room(car,road,wheel*lock,-reach,passing:turn == 0)
            pace = min(1.2,sqrt(4*back))
            back -= max(0,-speed)*dt
            if free <= margin || back < 0.15 {
                if turn == 0 { hold = 1.8 }
                back = 0
                pace = 0
            }
        }
        if free < reach { pace = min(pace,sqrt(5*max(0,free-margin))) }
        if (turn != 0 || back > 0) && v < 0.1 && abs(Double(chassis.steer)-wheel*lock) > 0.08 { pace = 0 }
        if hold > 0 { hold -= dt; pace = 0 }
        if remaining < 0.35 { pace = 0 }
        if at-mark > 0.5 || crossing { waiting = 0; mark = at; yielded = false } else { waiting += dt }
        done = (v == 0 && remaining < 0.35) || waiting > (turn != 0 || yielded ? 24 : 12)
        let top = Double(spec.drive?.top ?? 5.35)
        let reverse = spec.drive.map { top*Double($0.gears.last!)/Double($0.reverse) } ?? 0.85
        let pedal = back > 0 ? -pace/reverse : pace/top
        return .init(Float(wheel),Float(pedal),pace == 0 || v > pace+0.25 ? 1 : 0)
    }
}

final class Motor {
    private let book: FleetBook
    let contacts: VehicleContacts
    private let nav: Navigation
    private let road: StreetTraffic
    private var passing: [PassingCar]
    private var trafficStamp: Float = -1
    private var driver: Chauffeur?
    private var endNotice = ""
    private var car = Chassis(), frame = Chassis()
    private var path = MotorPath()
    private var index = 0, revision = 0
    private var yaw: Float = 0, pitch: Float = -0.308
    private var chaseDistance: Float?
    private var chaseReturn: Float = 0
    private var lookReturn = SIMD2<Float>.zero
    private(set) var active = false, inside = false
    private var input = SIMD3<Float>.zero
    private var look = SIMD2<Float>.zero
    private var awaitingRelease = false
    private var suspended = false
    var vehicles: [Vehicle] { book.vehicles }
    var spec: Vehicle { vehicles[index] }
    var travelling: Bool { driver != nil }
    var nearby: Bool { !active && simd_distance_squared(nav.position,car.point) < 35 }
    var mph: Float { abs(frame.speed)*2.23694 }
    var instruments: Journey {
        let chassis = frame
        let scale = spec.drive.map { 20*Int(ceil($0.top*2.23694/20)) } ?? 40
        return Journey(point:chassis.road,heading:chassis.heading,mph:mph,limit:scale)
    }
    var progress: String {
        let p = StreetGround.grid(Double(frame.point.x),Double(frame.point.z))
        return String(format:" · %.1f,%.1f · %.0f°",p.x,p.y,frame.heading*180/Float.pi) + " " + status
    }
    var status: String {
        let gear = frame.speed < 0 ? "Reverse" : frame.speed == 0 ? "Stopped" : spec.drive == nil ? "Trot" : "Gear \(frame.gear+1)"
        var line = "\(spec.make) · \(Int(mph.rounded())) mph · \(gear)"
        if let driver { line += " · Chauffeur · \(max(0,Int(driver.route.length-driver.at))) m" }
        else if !endNotice.isEmpty { line += " · " + endNotice }
        return line
    }

    init(_ nav: Navigation, _ directory: URL) throws {
        self.nav = nav
        book = try JSONDecoder().decode(FleetBook.self,from:Data(contentsOf:directory.appendingPathComponent("motors.json")))
        contacts = VehicleContacts(book.vehicles)
        passing = Array(repeating:PassingCar(),count:book.journeys)
        road = nav.traffic
        let p = book.garage
        car.point = SIMD3(p.x,0,p.y)
        car.heading = p.z
        guard park(0,at:nil) else { throw CocoaError(.fileReadCorruptFile) }
    }

    // Survey the actual wheel contacts even for the parked car. At the
    // garage the back axle is on the footway and the front is in the road.
    private func park(_ id: Int, at place: Place?) -> Bool {
        guard vehicles.indices.contains(id) else { return false }
        let model = vehicles[id]
        let p = StreetPoint(Double(place?.x ?? car.point.x),Double(place?.z ?? car.point.z))
        let h = Double(place?.heading ?? car.heading)
        let position = nav.command { () -> Chassis? in
            guard let motor = road.startMotor(model,at:p,facing:h,here:place == nil) else { return nil }
            var state = Chassis(point:SIMD3(Float(motor.x),0,Float(motor.z)),heading:Float(motor.heading))
            let heights = SIMD4<Float>(road.motorContact)
            state.settle(heights.x,heights.y,heights.z,heights.w,model)
            return state
        }
        guard let position else { return false }
        revision += 1
        index = id
        car = position
        frame = car
        path.poses = [MotorPose(time:nav.streetTime,car:car)]
        return true
    }

    @discardableResult func start(_ id: Int, at place: Place?) -> Bool {
        guard park(id,at:place) else { return false }
        endNotice = ""
        driver = nil
        releaseControls()
        active = true
        inside = true
        toggle()
        update(0)
        return true
    }

    func board() { if nearby { start(index,at:nil) } }

    func stop() {
        guard active else { return }
        revision += 1
        nav.command { road.parkMotor() }
        active = false
        driver = nil
        car.speed = 0
        frame = car
        path.poses.removeAll(keepingCapacity:true)
        releaseControls()
    }

    func alight() -> Bool {
        let h = car.heading
        for gap: Float in [0.53,0.92,1.49,2.22,3,3.99] {
            for sign: Float in [1,-1] {
                let u = (spec.width/2+gap)*sign
                let p = car.point+SIMD3(cos(h)*u,1.65,sin(h)*u)
                if let landing = nav.standing(at:p) {
                    stop()
                    nav.ride(position:landing,yaw:atan2(car.point.x-p.x,p.z-car.point.z),pitch:0)
                    return true
                }
            }
        }
        return false
    }

    func takeOver() {
        revision += 1
        driver = nil
    }

    func book(_ place: Place) -> Bool {
        drive(to: SIMD2(place.x,place.z))
    }

    func plan(to point: SIMD2<Float>) -> Chauffeur? {
        guard active else { return nil }
        let top = spec.drive?.top ?? 5.35
        return nav.command { road.itinerary(to:StreetPoint(point),top:Double(top)) }
    }

    func drive(to point: SIMD2<Float>) -> Bool { book(plan(to:point)) }

    func book(_ plan: Chauffeur?) -> Bool {
        // Keep the existing journey if a replacement stop is unreachable.
        guard active, let plan else { return false }
        endNotice = ""
        revision += 1
        path.poses = [MotorPose(time:nav.streetTime,car:car)]
        driver = plan
        return true
    }

    func drag(_ x: Float,_ y: Float) {
        yaw += x*0.004
        pitch = simd_clamp(pitch+y*0.004, inside ? -1.09 : -1.31, inside ? 1.14 : -0.069)
    }

    // Ratio of successive gaps on a critically damped return, (1+t)e^-t.
    // Start gently on release and never overshoot a moving clearance limit.
    private static func recovery(_ phase: inout Float, _ dt: Float) -> Float {
        let step = 9*dt
        let remaining = (1+step/(1+phase))*exp(-step)
        phase += step
        return max(0,1-remaining)
    }

    func releaseControls() {
        input = .zero
        look = .zero
        lookReturn = .zero
        suspended = true
        awaitingRelease = true
    }

    // Only the horizontal axis steers. Squeezing the opposite trigger
    // first brakes to a stop, then pulls away in the opposite direction.
    func control(_ pad: GCExtendedGamepad?, axes: SIMD2<Float>, brake: Bool, dt: Float) {
        suspended = false
        func axis(_ raw: Float, _ dead: Float) -> Float {
            copysign(max(0,abs(raw)-dead)/(1-dead), raw)
        }
        let throttle = axis(pad?.rightTrigger.value ?? 0,0.035)
        let reverse = axis(pad?.leftTrigger.value ?? 0,0.035)
        let handbrake = pad?.buttonA.isPressed == true
        let steer = axis(pad?.leftThumbstick.xAxis.value ?? 0,0.08)
        // Confirm, zoom and pan can all still be held when the map closes.
        // Let a booked driver pull away until the player releases them.
        if !handbrake && throttle == 0 && reverse == 0 &&
            (driver == nil || (steer == 0 && axes == .zero)) { awaitingRelease = false }
        let both = reverse > 0 && throttle > 0
        let pedal = reverse > 0 ? -reverse : throttle
        let wheel = steer*(0.62+0.38*steer*steer)
        let braking: Float = brake || (!awaitingRelease && handbrake) ? 1 : both && !awaitingRelease ? reverse : 0
        input = SIMD3(simd_clamp(axes.x+wheel,-1,1),simd_clamp(axes.y+(awaitingRelease || both ? 0 : pedal),-1,1),braking)
        // The player gets the accepted wheel contacts in this display
        // frame. Only a booked journey replays street snapshots.
        if driver != nil && awaitingRelease { input = .zero }
        if input != .zero { endNotice = "" }
        if driver != nil && input != .zero { takeOver() }
        if driver == nil && dt > 0 && (input != .zero || car.speed != 0 || car.steer != 0 || car.reverseDelay > 0) {
            let vehicle = spec
            nav.command {
                var unused = [MotorPose]()
                car.advance(vehicle,input,dt,road,from:0,samples:&unused,manual:true)
                if car.speed == 0 { road.parkMotor() }
            }
        }
        let stick = pad?.rightThumbstick
        let target = SIMD2(axis(stick?.xAxis.value ?? 0,0.14)*Float.pi,axis(stick?.yAxis.value ?? 0,0.14)*0.85)
        let response = 1-exp(-13*dt)
        for i in 0..<2 {
            let returning = abs(target[i]) < abs(look[i]) && target[i]*look[i] >= 0
            if !returning { lookReturn[i] = 0 }
            let gain = returning ? Self.recovery(&lookReturn[i],dt) : response
            look[i] += (target[i]-look[i])*gain
        }
        if simd_length_squared(look) < 0.0000001 { look = .zero }
    }

    func toggle() {
        inside.toggle()
        chaseDistance = nil
        chaseReturn = 0
        yaw = inside || spec.drive != nil ? 0 : spec.kind == "dray" ? -0.44 : -0.18
        pitch = inside ? -0.176 : spec.kind == "dray" ? -0.51 : -0.308
    }

    func tick(_ dt: Float) -> (() -> (() -> Void))? {
        guard active && !suspended && dt > 0, var pilot = driver else { return nil }
        let model = spec, start = nav.streetTime
        var next = car
        return { [self, revision] in
            var samples = [MotorPose]()
            let control = pilot.guide(next,model,dt,road)
            next.advance(model,control,dt,road,from:start,samples:&samples)
            if pilot.done { next.speed = 0 }
            if next.speed == 0 { road.parkMotor() }
            return {
                guard self.revision == revision else { return }
                if (self.path.poses.last?.time ?? -.infinity) < start {
                    self.path.poses.append(MotorPose(time:start,car:self.car))
                }
                self.car = next
                if pilot.done { self.endNotice = pilot.blocked ? "Road blocked" : "Arrived" }
                self.driver = pilot.done ? nil : pilot
                samples.append(MotorPose(time:self.nav.streetTime,car:next))
                self.path.poses.append(contentsOf:samples)
            }
        }
    }

    private func body(_ frame: Chassis) -> simd_quatf {
        yAxis(-frame.heading)*xAxis(frame.pitch)*zAxis(frame.bank)
    }

    var fieldOfView: Float { inside ? 84 : 80 }

    func update(_ dt: Float, aspect: Float = 1) {
        if trafficStamp != nav.streetTime {
            let rows = nav.trafficBuffer
            // Last 25 rows belong to the drays. The cars precede them.
            let start = rows.count-12*(25+passing.count)
            for i in passing.indices {
                passing[i].read(rows,start+i*12,book.vehicles,time:nav.streetTime)
            }
            trafficStamp = nav.streetTime
        }
        let time = nav.presentationTime
        for i in passing.indices where passing[i].id != 0 {
            passing[i].frame = passing[i].path.sample(at:time)
        }
        guard active else { return }
        frame = driver == nil ? car : path.sample(at:time)
        let f = frame
        let h = f.heading+yaw+look.x
        let pitch = simd_clamp(self.pitch+look.y,inside ? -1.09 : -1.31,inside ? 1.14 : -0.069)
        if inside {
            nav.observe(f.point+body(f).act(spec.eye),yaw:h,pitch:pitch+f.pitch)
        } else {
            let motor = spec.drive != nil
            let focusHeight: Float = motor ? spec.eye.y-0.485 : 1.53
            let focus = f.point+SIMD3(0,focusHeight,0)
            let dir = SIMD3(-sin(h)*cos(pitch),-sin(pitch),cos(h)*cos(pitch))
            // Keep the axle low in the frame as the lens widens. Use
            // the resting pitch so free look never pumps the distance.
            let depth = 1/(0.8*tan(fieldOfView * .pi/360))
            let axleDistance = 0.5*spec.wheelbase*(cos(0.308)+depth*sin(0.308))
                               + focusHeight*(depth*cos(0.308)-sin(0.308))
            let chase = motor ? max(spec.length/2+1.05,axleDistance) : max(4.32,spec.length*1.33)
            let reach = chase/min(1,aspect*1.27)
            var distance = reach
            if let roofs = nav.roofs {
                func blocked(_ d: Float) -> Bool {
                    let p = focus+dir*d
                    return roofs.roof(p.x,p.z,0) > p.y
                }
                for d in stride(from:Float(0.72),to:reach+1.26,by:0.18) where blocked(d) {
                    // Refine the contact to a centimetre before applying
                    // clearance, avoiding a staircase past a long wall.
                    var low = d-0.18, high = d
                    for _ in 0..<4 {
                        let mid = (low+high)*0.5
                        if blocked(mid) { high = mid } else { low = mid }
                    }
                    distance = max(0.54,low-1.26)
                    break
                }
            }
            // Follow an approaching obstruction immediately. Ease out
            // into the open once the camera has cleared the corner.
            if let last = chaseDistance, last < distance {
                distance = last+(distance-last)*Self.recovery(&chaseReturn,dt)
            } else {
                chaseReturn = 0
            }
            chaseDistance = distance
            var eye = focus+dir*distance
            eye.y += max(0,spec.length/2+0.97-distance)
            nav.observe(eye,yaw:h,pitch:atan2(focus.y-eye.y,distance*cos(pitch)))
        }
    }

    func engines(_ emit: (Int,SIMD3<Float>,Float,Float) -> Void) {
        func engine(_ id: Int, _ f: Chassis, _ vehicle: Vehicle, _ load: Float) {
            guard let drive = vehicle.drive, let radius = vehicle.radius else { return }
            let turns = 30/(Float.pi*radius)
            let idle = max(310,drive.top*drive.gears.last!*turns*0.21)
            let ratio = f.speed < 0 ? drive.reverse : drive.gears[f.gear]
            let rpm = max(idle*(1+0.55*load),abs(f.speed)*ratio*turns)
            let gain = id == 0 ? 0.145+rpm*0.000031 : 0.108+abs(f.speed)*0.012
            emit(id,f.point+SIMD3(0,1.1,0),gain,rpm*drive.cylinders/3840)
        }
        if active { engine(0,frame,spec,frame.clutch > 0 ? 0 : abs(input.y)) }
        for other in passing where other.id != 0 {
            engine(other.id,other.frame,vehicles[other.id],0)
        }
    }

    func draw(_ activity: Activity, traffic: Traffic, eye: SIMD3<Float>, sound: Soundscape) {
        contacts.begin(eye)
        if active || simd_distance_squared(eye,car.point)<185*185 {
            let orientation = body(frame)
            if let kind = spec.kind, let setback = spec.setback {
                let p = frame.point+orientation.act(SIMD3(0,0,setback))
                traffic.drive(kind,at:p,heading:frame.heading,pitch:frame.pitch,
                              bank:frame.bank,draught:frame.draught,travel:frame.travel,speed:frame.speed,
                              activity:activity,contacts:contacts,sound:sound)
            } else {
                contacts.car(spec,frame.point,orientation,passing:false)
                automobile(activity,index,frame,orientation,occupied:active)
            }
        }
        for other in passing where other.id != 0 {
            let f = other.frame, orientation = body(f), id = other.id
            contacts.car(vehicles[id],f.point,orientation,passing:true)
            automobile(activity,id,f,orientation,occupied:false)
            activity.place("chauffeur-\(id)",at:f.point,rotation:orientation,scale:1,
                           cycles:(0.5+f.steer*0.8)*8/9)
            if let neck = vehicles[id].neck {
                let head = glance(f.steer,id)
                activity.place("chauffeur-head-\(id)",at:f.point+orientation.act(neck),rotation:orientation*head,scale:1)
            }
            if vehicles[id].occupied == true {
                let clock = nav.presentationTime*(0.127+0.008*Float(id%5))
                activity.place("occupants-\(id)",at:f.point,rotation:orientation,scale:1,cycles:clock)
            }
        }
        let display = book.display
        let p = SIMD3(display.x,display.y,display.z)
        if simd_distance_squared(eye,p) < 105*105 {
            contacts.car(vehicles[0],p,yAxis(display.w),passing:false)
            automobile(activity,0,Chassis(point:p),yAxis(display.w),occupied:false)
        }
    }

    // Look into bends and glance to the sides between them. The wheel
    // still controls both wrists independently of this neck rotation.
    private func glance(_ steer: Float,_ id: Int) -> simd_quatf {
        let t = nav.presentationTime*(0.88+0.036*Float(id%9))+Float(id)*2.39
        let pause = simd_smoothstep(Float(0.22),Float(0.91),sin(t))
        let yaw = -0.32*steer+0.31*pause*sin(0.53*t)+0.048*sin(1.63*t)
        return yAxis(yaw)*xAxis(0.038*sin(1.27*t)+0.07*pause)*zAxis(0.025*sin(0.72*t))
    }

    private func automobile(_ activity: Activity, _ id: Int, _ frame: Chassis, _ body: simd_quatf, occupied: Bool) {
        let model = vehicles[id]
        activity.place("motor-\(id)",at:frame.point,rotation:body,scale:1)
        if let hub = model.steering {
            let column = body*xAxis(hub.w)
            activity.place("handwheel-\(id)",at:frame.point+body.act(SIMD3(hub.x,hub.y,hub.z)),
                           rotation:column*zAxis(-1.6*frame.steer),scale:1)
        }
        for (i,p) in (model.tyres ?? []).enumerated() {
            let c = tan(frame.steer)/model.wheelbase
            let turn: Float = p.z < 0 ? -atan2(model.wheelbase*c,1-p.x*c) : 0
            activity.place("tyre-\(id)-\(i)",at:frame.point+body.act(p),rotation:body*yAxis(turn)*xAxis(frame.wheels[i]),scale:1)
        }
        if occupied, let seat = model.seat, let grip = model.grip {
            let origin = frame.point+body.act(seat), pose = body*yAxis(.pi)
            activity.place(grip,at:origin,rotation:pose,scale:1,cycles:(0.5+frame.steer*0.8)*8/9)
            if !inside {
                activity.place("motorist-head",at:origin+pose.act(book.neck),rotation:pose*glance(frame.steer,0),scale:1)
            }
        }
    }
}
