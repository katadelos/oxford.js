import simd
import OxfordSimulation

// Witney dray geometry is modelled along +X. The smaller forewheels turn
// under the driver's seat while the rear axle stays square to the bed.
enum Freight {
    static func team(_ ride: OxfordMotion, base: SIMD3<Float>, horse: SIMD3<Float>, yaw: Float, slope: Float, roll: Float,
                     steer: Float, frontRoll: Float, pitch: Float, travel: Float, frontTravel: Float, pace: Float,
                     stride: Float, bales: Int, contacts: VehicleContacts, time: Float,
                     _ add: (String,SIMD3<Float>,simd_quatf,Float) -> Void) {
        let x = xAxis, y = yAxis, z = zAxis
        let frame = y(yaw)*z(slope)*x(roll)
        contacts.team("dray",base,frame*y(-.pi/2),steer:-steer,front:true,pair:0)
        let pivot = frame*y(steer)*x(frontRoll-roll)
        let gait = HorseGait(travel:frontTravel,pace:pace,stride:stride)
        let suffix = gait.standing ? " rest" : ""
        let bed = base + frame.act(SIMD3(0,ride.heave,0))
        let sprung = frame*z(ride.pitch_spring)*x(-ride.roll_spring)
        add("dray bed",bed,sprung,0)
        let rear = base + frame.act(SIMD3(-1.26,0.52,0))
        let front = base + frame.act(SIMD3(1.26,0,0)) + pivot.act(SIMD3(0,0.43,0))
        var rig = OxfordDrayRig()
        ox_dray_rig(&rig,Double(travel),frontTravel-travel,front.y-0.43,horse.y,pitch)
        add("dray rear",rear,frame*z(rig.rear_roll),0)
        add("dray front",front,pivot*z(rig.front_roll),0)
        let beer = ride.pose.kind == OX_KIND_DRAY && ox_casks(ride.pose.flags) != 0
        if beer && ox_parked_dray(ride.pose.flags) != 0 { return }
        let motion = gait.motion(time,travel*0.23)
        add((beer ? "carter reins" : "carter")+suffix,bed,sprung,gait.standing ? motion : travel/(4*stride))
        let harness = y(yaw+steer)*z(pitch)
        add(gait.drayClip,horse,harness,motion)
        contacts.horse(horse,harness*y(.pi/2),gait,0)
        let shafts = harness*z(rig.shaft_pitch)
        add("dray shafts",horse+harness.act(SIMD3(rig.shaft_x,rig.shaft_y,0)),shafts,0)
        if beer {
            var cask = OxfordCaskRig()
            for slot: UInt32 in 0..<6 {
                let state = ox_cask_rig(&cask,ride.pose.flags,ride.pose.action,slot)
                if state == 0 { continue }
                let at = bed + sprung.act(SIMD3(cask.x,cask.y,cask.z))
                add("kilderkin",at,sprung*x(cask.roll),0)
                if state == 1 { add("dray tackle",at,sprung,0) }
                if state == 2 {
                    let pitch = x(ox_skid_pitch(ride.pose.action))
                    let edge = SIMD3<Float>(0,1.19,-0.78)
                    let hook = SIMD3(cask.x,0,0) + edge - pitch.act(edge)
                    add("dray skids",bed+sprung.act(hook),sprung*pitch,0)
                }
            }
            return
        }
        guard (0...6).contains(bales) else { return }
        for j in 0..<bales {
            let bale = SIMD3<Float>(Float(j%3-1)*1.027-0.369,j>=3 ? 2.061 : 1.19,0)
            add("blanket",bed+sprung.act(bale),sprung,0)
        }
    }
}
