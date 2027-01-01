import Foundation
import simd

let surveyNorth = atan2(Float(0.235), 0.972)

// A target on the ground is independent of the observer. Dolly around the
// pointer, keeping the point being examined in the same part of the frame.
final class Orbit {
    private struct Pose {
        var target: SIMD3<Float>
        var radius, yaw, pitch: Float
        var forward: SIMD3<Float> {
            SIMD3(sin(yaw)*cos(pitch), sin(pitch), -cos(yaw)*cos(pitch))
        }
        var eye: SIMD3<Float> { target - forward*radius }
    }
    private var pose: Pose
    private var glide: (from: Pose, to: Pose, duration: Float, elapsed: Float)?
    private var aspect: Float = 1
    private let nav: SceneNavigation
    private let minimum: Float
    var target: SIMD3<Float> { pose.target }
    var radius: Float { pose.radius }
    var yaw: Float { pose.yaw }
    var fov: Float {
        if let lens = nav.fieldOfView { return lens }
        func smooth(_ x: Float) -> Float {
            let t = simd_clamp(x,0,1)
            return t*t*(3-2*t)
        }
        let close = (1-smooth((radius-26)/41))*(1-smooth((-sin(pose.pitch)-0.1)/0.15))
        return 54+(simd_clamp(67/aspect,68,84)-54)*close
    }
    private var slope: Float { tan(fov * .pi/360) }
    private var right: SIMD3<Float> { SIMD3(cos(yaw),0,sin(yaw)) }

    init(_ nav: SceneNavigation, focus: Float? = nil) {
        self.nav = nav
        minimum = focus == nil ? 7 : 0.5
        let p = nav.position, tilt = min(nav.pitch,17 * .pi/180)
        let height = p.y-nav.height(p.x,p.z)
        // Aim at the vessel or table in close views. A target several
        // rooms away can be below ground, lifting the eye on the first pan.
        let range: Float = focus ?? (tilt < -0.15 ? max(10,(height-3)/(-sin(tilt))) : 12)
        pose = Pose(target: p, radius: range, yaw: nav.yaw, pitch: tilt)
        pose.target += pose.forward*range
    }

    private func ease(_ end: Pose, _ duration: Float) {
        if reduceMotion { pose = end; glide = nil; return }
        let angle = hypot(end.yaw-yaw,end.pitch-pose.pitch)
        glide = (pose,end,max(duration,1.5*angle/(1.8*nav.turnScale)),0)
    }

    func north(top: Bool = false) {
        var end = pose
        end.yaw += (surveyNorth-yaw).remainder(dividingBy: 2 * .pi)
        if top {
            end.radius = max(radius,118/min(1,aspect))
            end.pitch = -.pi/2+0.001
        }
        ease(end,top ? 0.62 : 0.54)
    }

    func pan(_ delta: SIMD2<Float>) {
        glide = nil
        let ahead = SIMD3(right.z,0,-right.x)
        pose.target += (ahead*delta.y+right*delta.x)*(2.3*radius*slope)
    }

    func rotate(_ angle: SIMD2<Float>) {
        glide = nil
        pose.yaw = (yaw + angle.x).remainder(dividingBy: 2 * .pi)
        pose.pitch = simd_clamp(pose.pitch + angle.y, -.pi/2+0.001, 17 * .pi/180)
    }

    func zoom(_ factor: Float, at cursor: SIMD2<Float>? = nil) {
        var end = cursor == nil ? glide?.to ?? pose : pose
        let r = simd_clamp(end.radius*factor,minimum,min(20500,max(6400,5700/aspect)))
        if let p = cursor {
            end.target += (right*(p.x*aspect) + simd_cross(right,pose.forward)*p.y)*(slope*(end.radius-r))
        }
        end.radius = r
        if cursor == nil { ease(end,0.315) }
        else { pose = end; glide = nil }
    }

    func approach(_ point: SIMD2<Float>) {
        let ray = simd_normalize(pose.forward + (right*(aspect*point.x)+simd_cross(right,pose.forward)*point.y)*slope)
        var d: Float = 0
        for _ in 0..<512 {
            let p = pose.eye + ray*d
            let height = p.y - nav.height(p.x,p.z)
            if height < 0.05 {
                var end = pose
                end.target = p + SIMD3(0,2,0)
                end.radius = max(16, radius*0.46)
                ease(end,0.73)
                return
            }
            d += max(0.2,height*0.65)
            if d > 28000 { return }
        }
    }

    func update(_ dt: Float, aspect: Float) {
        self.aspect = aspect
        if var a = glide {
            a.elapsed += dt
            let t = min(1,a.elapsed/a.duration), u = t*t*(3-2*t)
            func mix(_ x: Float, _ y: Float) -> Float { x+(y-x)*u }
            let arc = simd_distance(a.from.target,a.to.target)*1.16*u*(1-u)
            let p = a.from.target + (a.to.target-a.from.target)*u + SIMD3(0,arc,0)
            pose = Pose(target: p, radius: mix(a.from.radius,a.to.radius), yaw: mix(a.from.yaw,a.to.yaw),
                        pitch: mix(a.from.pitch,a.to.pitch))
            glide = t == 1 ? nil : a
        } else {
            let grid = nav.grids[target.z >= nav.grids[1].y ? 1 : 0]
            pose.target.x = simd_clamp(target.x,grid.x,grid.x+4*(grid.z-1))
            pose.target.z = simd_clamp(target.z,grid.y,grid.y+4*(grid.w-1))
            let ground = nav.height(target.x,target.z)
            pose.target.y = simd_clamp(target.y,ground+0.2,ground+17)
        }
        var eye = pose.eye
        eye.y = max(eye.y,nav.height(eye.x,eye.z)+1.7)
        let look = target-eye
        nav.observe(eye,yaw:yaw,pitch:atan2(look.y,hypot(look.x,look.z)))
    }
}
