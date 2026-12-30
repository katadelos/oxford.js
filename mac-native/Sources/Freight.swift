import simd

// Witney dray geometry is modelled along +X. The smaller forewheels turn
// under the driver's seat while the rear axle stays square to the bed.
struct Freight {
    private let source: UnsafeBufferPointer<Float>
    private let stride: Float
    private var previous = [Float](repeating:0,count:199)
    private var current = [Float](repeating:0,count:199)
    private var rows = [Float](repeating:0,count:199)
    private var count = 0

    init(_ traffic: UnsafeMutableBufferPointer<Float>, stride: Float) {
        source = UnsafeBufferPointer(rebasing: UnsafeBufferPointer(traffic).suffix(25*12))
        self.stride = stride
    }

    mutating func advance() {
        guard let n = Int(exactly:source[0]), (1...12).contains(n) else { count = 0; return }
        // Only visible teams are packed. All twelve share one odometer
        // route, separated by two minutes, so a metre of travel uniquely
        // identifies the same dray even when a nearer row disappears.
        var lift = false
        for i in 0..<n {
            let k = 1+i*16
            var match: Int?
            for j in 0..<count {
                let old = 1+j*16
                if abs(current[old+12]-source[k+12]) < 1 {
                    match = old
                    break
                }
            }
            for j in 0..<14 { previous[k+j] = match.map { current[$0+j] } ?? source[k+j] }
            let yaw = previous[k+3]
            previous[k+3] = source[k+3] - (source[k+3]-yaw).remainder(dividingBy:2 * .pi)
            // Never fly a blanket backwards from the landing to the bed
            // when the sling takes up the next load.
            if let old = match, source[k+15] != 0, current[old+15] != 0, source[k+14] == current[old+14] { lift = true }
        }
        for j in 193..<199 { previous[j] = lift ? current[j] : source[j] }
        count = n
        current.withUnsafeMutableBufferPointer { buffer in
            buffer.baseAddress!.update(from:source.baseAddress!,count:buffer.count)
        }
    }

    mutating func present(_ t: Float) {
        guard count > 0 else { return }
        for i in 0..<count {
            let k = 1+i*16
            for j in k..<(k+14) { rows[j] = previous[j]+(current[j]-previous[j])*t }
            rows[k+14] = current[k+14]
            rows[k+15] = current[k+15]
        }
        for j in 193..<199 { rows[j] = previous[j]+(current[j]-previous[j])*t }
    }

    private func position(_ k: Int) -> SIMD3<Float> {
        SIMD3(rows[k],rows[k+1],rows[k+2])
    }

    func hooves(_ sound: Soundscape) {
        for i in 0..<count {
            let k = 1+i*16
            if rows[k+13] > 0.1 {
                sound.horse(at:position(k+8),gait:HorseGait(travel:rows[k+12],pace:rows[k+13],stride:stride))
            }
        }
    }

    func draw(_ contacts: VehicleContacts, _ time: Float, _ add: (String,SIMD3<Float>,simd_quatf,Float) -> Void) {
        let up = SIMD3<Float>(0,1,0)
        func y(_ a: Float) -> simd_quatf { simd_quatf(angle: a, axis: up) }
        func rope(_ a: SIMD3<Float>, _ b: SIMD3<Float>) {
            let delta = b-a, length = simd_length(delta)
            guard length > 0.01 else { return }
            let axis = simd_quatf(from: up, to: delta/length)
            // Two keys span the full travel of the sling.
            add("winch",(a+b)*0.5,axis,min(0.5,(length-0.01)/13.98))
        }
        for i in 0..<count {
            let k = 1+i*16
            let base = position(k), horse = position(k+8)
            let yaw = rows[k+3], slope = rows[k+4], roll = rows[k+5], steer = rows[k+6]
            Self.team(base: base, horse: horse, yaw: yaw, slope: slope, roll: roll, steer: steer,
                      frontRoll: rows[k+7], pitch: rows[k+11], travel: rows[k+12], pace: rows[k+13],
                      stride: stride, bales: Int(exactly: rows[k+14]) ?? 0, contacts: contacts, time: time, add)
            if rows[k+15] != 0 {
                let load = position(193), hook = load + up*1.19
                add("blanket",load,y(yaw),0)
                rope(position(196),hook)
                for side: Float in [-0.301,0.301] {
                    rope(hook,load+y(yaw).act(SIMD3(0.089,0.863,side)))
                }
            }
        }
    }

    static func team(base: SIMD3<Float>, horse: SIMD3<Float>, yaw: Float, slope: Float, roll: Float,
                     steer: Float, frontRoll: Float, pitch: Float, travel: Float, pace: Float,
                     stride: Float, bales: Int, contacts: VehicleContacts, time: Float,
                     _ add: (String,SIMD3<Float>,simd_quatf,Float) -> Void) {
        let x = xAxis, y = yAxis, z = zAxis
        let frame = y(yaw)*z(slope)*x(roll)
        contacts.team("dray",base,frame*y(-.pi/2),steer:-steer,front:true,pair:0)
        let pivot = frame*y(steer)*x(frontRoll-roll)
        let gait = HorseGait(travel:travel,pace:pace,stride:stride)
        let suffix = gait.standing ? " rest" : ""
        add("dray bed",base,frame,0)
        let motion = gait.motion(time,travel*0.23)
        add("carter"+suffix,base,frame,gait.standing ? motion : travel/(4*stride))
        let rear = base + frame.act(SIMD3(-1.26,0.52,0))
        let front = base + frame.act(SIMD3(1.26,0,0)) + pivot.act(SIMD3(0,0.43,0))
        add("dray rear",rear,frame*z(-travel/0.52),0)
        add("dray front",front,pivot*z(-travel/0.43),0)
        let harness = y(yaw+steer)*z(pitch)
        add(gait.drayClip,horse,harness,motion)
        contacts.horse(horse,harness*y(.pi/2),gait,0)
        let hinge = harness.inverse.act(front-horse)
        let tilt = atan2(1.14-hinge.y,0.183-hinge.x)-atan2(Float(0.71),3.093)
        let shafts = harness*z(tilt)
        add("dray shafts",front-shafts.act(SIMD3(0,0.43,0)),shafts,0)
        guard (0...6).contains(bales) else { return }
        for j in 0..<bales {
            let bed = SIMD3<Float>(Float(j%3-1)*1.027-0.369,j>=3 ? 2.061 : 1.19,0)
            add("blanket",base+frame.act(bed),frame,0)
        }
    }
}
