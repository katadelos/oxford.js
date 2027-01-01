import simd
import OxfordSimulation

enum StreetTransport {
    static func place(_ motion: OxfordMotion, at centre: SIMD3<Float>, bearing: Float, gait: HorseGait,
                      time: Float, occupied: Bool, activity: Activity, contacts: VehicleContacts,
                      height: (Float, Float) -> Float) {
        let row = motion.pose
        let tram = row.kind == OX_KIND_TRAM
        let yaw = yAxis(bearing - .pi/2)
        let axle: Float = tram ? 1.22 : 0.52
        let ahead = yaw.act(SIMD3(axle,0,0))
        let side = yaw.act(SIMD3<Float>(0,0,tram ? 0.635 : 0))
        func surface(_ p: SIMD3<Float>) -> Float { height(p.x,p.z) }
        let fl = surface(centre+ahead-side), fr = tram ? surface(centre+ahead+side) : fl
        let rl = surface(centre-ahead-side), rr = tram ? surface(centre-ahead+side) : rl
        let level = (fl+fr+rl+rr)/4 + (tram ? 0 : motion.heave)
        let centre = SIMD3(centre.x,level,centre.z)
        let bank: Float = tram ? atan2(fl+rl-fr-rr,4*0.635) : 0
        let pitch = atan2(fl+fr-rl-rr,4*axle) + (tram ? 0 : motion.pitch_spring)
        let wheels = yaw*zAxis(pitch)*xAxis(tram ? bank : motion.roll_spring)
        let body = tram ? wheels*zAxis(motion.pitch_spring)*xAxis(-motion.roll_spring) : wheels
        let car = tram ? centre + wheels.act(SIMD3(0,motion.heave,0)) : centre
        let roll = wheels*zAxis(-gait.travel/(tram ? 0.32 : 0.343))
        activity.place(tram ? "tram car" : "safety bicycle", at:car,rotation:body,scale:1)
        for x in [-axle,axle] {
            let hub = centre + wheels.act(SIMD3(x,tram ? 0.336 : 0.343,0))
            activity.place(tram ? "tram axle" : "safety wheel",at:hub,rotation:roll,scale:1)
        }
        if tram {
            activity.place("tram board "+String(row.flags),at:car,rotation:body,scale:1)
            activity.place("tram crew",at:car,rotation:body,scale:1,
                           cycles:time/7.6+Float(row.id % 19)/19)
            for side in [-1,1] {
                var horse = centre + wheels.act(SIMD3(4.68,0,Float(side)*0.52))
                let d = yaw.act(SIMD3(0.6,0,0))
                let fore = height(horse.x+d.x,horse.z+d.z)
                let hind = height(horse.x-d.x,horse.z-d.z)
                horse.y = (fore+hind)/2
                let harness = yaw*zAxis(atan2(fore-hind,1.2))
                let offset: Float = side > 0 ? 0.38 : 0
                activity.place(gait.drayClip,at:horse,rotation:harness,scale:1,cycles:gait.motion(time,0)+offset,
                               harness:HorseGait.harness(row,saddle:0))
                contacts.horse(horse,harness*yAxis(.pi/2),gait,offset)
            }
            if !occupied && row.action > 0 {
                let step = min(48,Float(row.action)/150)
                activity.place("tram passenger",at:car,rotation:body,scale:1,cycles:step/49)
            }
        } else {
            let phase = motion.phase
            let crank = centre + body.act(SIMD3(-0.08,0.303,0))
            activity.place("pedals",at:crank,rotation:body*zAxis(-2 * .pi * phase),scale:1)
            let clip = row.action >= 500 ? "balancing-" : "riding-"
            activity.place(clip+String(row.flags),at:centre,rotation:body*yAxis(.pi/2),scale:1,cycles:phase)
        }
    }
}
