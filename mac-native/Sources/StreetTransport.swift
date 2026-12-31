import simd
import OxfordSimulation

enum StreetTransport {
    static func place(_ row: OxfordPose, at centre: SIMD3<Float>, bearing: Float, gait: HorseGait,
                      time: Float, occupied: Bool, activity: Activity, contacts: VehicleContacts,
                      height: (Float, Float) -> Float) {
        let tram = row.kind == OX_KIND_TRAM
        let yaw = yAxis(bearing - .pi/2)
        let axle: Float = tram ? 1.22 : 0.52
        let ahead = yaw.act(SIMD3(axle,0,0))
        let rise = height(centre.x+ahead.x,centre.z+ahead.z) - height(centre.x-ahead.x,centre.z-ahead.z)
        let body = yaw*zAxis(atan2(rise,2*axle))
        let roll = body*zAxis(-gait.travel/(tram ? 0.32 : 0.343))
        activity.place(tram ? "tram car" : "safety bicycle", at:centre,rotation:body,scale:1)
        for x in [-axle,axle] {
            let hub = centre + body.act(SIMD3(x,tram ? 0.336 : 0.343,0))
            activity.place(tram ? "tram axle" : "safety wheel",at:hub,rotation:roll,scale:1)
        }
        if tram {
            activity.place("tram board "+String(row.flags),at:centre,rotation:body,scale:1)
            activity.place("tram crew",at:centre,rotation:body,scale:1,
                           cycles:time/7.6+Float(row.id % 19)/19)
            for side in [-1,1] {
                let horse = centre + body.act(SIMD3(4.68,0,Float(side)*0.52))
                let offset: Float = side > 0 ? 0.38 : 0
                activity.place(gait.drayClip,at:horse,rotation:body,scale:1,cycles:gait.motion(time,0)+offset)
                contacts.horse(horse,body*yAxis(.pi/2),gait,offset)
            }
            if !occupied && row.action > 0 {
                let step = min(48,Float(row.action)/150)
                activity.place("tram passenger",at:centre,rotation:body,scale:1,cycles:step/49)
            }
        } else {
            let phase = gait.travel/4.55
            let crank = centre + body.act(SIMD3(-0.08,0.303,0))
            activity.place("pedals",at:crank,rotation:body*zAxis(-2 * .pi * phase),scale:1)
            let clip = row.action >= 500 ? "balancing-" : "riding-"
            activity.place(clip+String(row.flags),at:centre,rotation:body*yAxis(.pi/2),scale:1,cycles:phase)
        }
    }
}
