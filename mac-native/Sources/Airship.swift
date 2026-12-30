import Foundation
import simd

private struct FlightPlan: Decodable {
    struct Sample: Decodable {
        let point: SIMD3<Float>
        let attitude: SIMD4<Float>
    }
    let deckHeight, topSpeed, angle: Float
    let pennant, bowl, eye: SIMD3<Float>
    let dial: SIMD4<Float>
    let scale, berth, interval: Float
    let posts, seat: SIMD3<Float>
    let screws: [SIMD3<Float>]
    let course: [Sample]
}

func xAxis(_ a: Float) -> simd_quatf { simd_quatf(angle: a, axis: SIMD3(1,0,0)) }
func yAxis(_ a: Float) -> simd_quatf { simd_quatf(angle: a, axis: SIMD3(0,1,0)) }
func zAxis(_ a: Float) -> simd_quatf { simd_quatf(angle: a, axis: SIMD3(0,0,1)) }

final class Airship {
    enum Mode { case off, screw, mayfly }
    struct Sunlight {
        let origin, spar: SIMD4<Float>

        func projection(_ state: ViewState) -> ViewState {
            var light = state
            light.lantern = .zero
            light.sunOrigin = origin
            // actorSun uses at least a 41 m half-span for a city view.
            // Zoom its transverse axes to fit the much smaller screw.
            let zoom = max(1,41/origin.w)
            light.lightRight *= zoom
            light.lightUp *= zoom
            return light
        }
    }
    struct Camera {
        let eye, right, forward: SIMD3<Float>
        let fov: Float

        init(_ centre: SIMD3<Float>, _ basis: simd_quatf, _ fov: Float, distance: Float = 0) {
            right = basis.act(SIMD3(1,0,0))
            forward = basis.act(SIMD3(0,0,-1))
            eye = centre - forward * distance
            self.fov = fov
        }
    }

    private let plan: FlightPlan
    let roofs: Roofs
    private(set) var mode = Mode.off
    private(set) var inside = false
    private var deck = SIMD3<Float>.zero, hull = SIMD3<Float>.zero
    private var machine = yAxis(0), ship = yAxis(0)
    private var observer = SIMD3<Float>.zero
    // Use physical velocity, including during time-compressed cruise and
    // transfers between the two detached survey grids.
    var velocity = SIMD3<Float>.zero
    var topSpeed: Float { plan.topSpeed }
    private var time: Float = 0, elapsed: Float = 0
    private var lastYaw: Float = 0, lastPitch: Float = 0
    private var look: Float = 0, tilt: Float = 0
    private var turn: Float = 0, spin: Float = 0, phase: Float = 0
    private var embarking = true, changeView = true
    private(set) var touring = false
    var moored: Bool { mode == .mayfly && !touring }
    var tourAction: String { touring ? "Return to mooring" : "Imagined flight" }
    var status: String { touring ? "Mayfly · \(Int((hull.y-plan.posts.y+14).rounded())) m" : "Mayfly · Moored" }

    func nearMooring(_ eye: SIMD3<Float>) -> Bool {
        mode == .off && simd_distance_squared(eye,plan.posts) <= 178*178
    }

    init(directory: URL) throws {
        roofs = try Roofs(directory: directory)
        let data = try Data(contentsOf: directory.appendingPathComponent("airship.json"))
        plan = try JSONDecoder().decode(FlightPlan.self, from: data)
    }

    private var range: Float = 1
    var following = false

    func drag(_ x: Float, _ y: Float) {
        following = false
        look += x*0.005
        if inside { look = simd_clamp(look,-1.65,1.65) }
        tilt += y*0.005
    }

    func faceNorth() { look = 0; following = false }

    func zoom(_ factor: Float) {
        if inside { toggle() }
        range = simd_clamp(range*factor,0.85,1.5)
    }

    func start(_ mode: Mode, moored: Bool = false) {
        range = 1
        following = false
        self.mode = mode
        inside = mode == .mayfly && moored
        touring = mode == .mayfly && !moored
        embarking = true
        changeView = true
        elapsed = 0
        velocity = .zero
        turn = 0
        spin = 0
        phase = 0
        if mode == .mayfly { moveShip() }
    }

    // A passenger can look around the tethered gondola, fly the
    // circuit and return to the same seat without leaving the ship.
    func toggleTour() {
        guard mode == .mayfly else { return }
        touring.toggle()
        elapsed = 0
        moveShip()
    }

    func toggle() {
        guard mode != .off else { return }
        following = false
        inside.toggle()
        changeView = true
    }

    func update(position: SIMD3<Float>, yaw: Float, pitch: Float, time: Float, aspect: Float,
                clearance: Float, height: (Float, Float) -> Float) -> Camera {
        let dt = embarking ? 0 : max(0, time - self.time)
        let delta = (yaw - lastYaw).remainder(dividingBy: 2 * .pi)
        self.time = time
        embarking = false
        defer { lastYaw = yaw; lastPitch = pitch }
        if changeView {
            look = mode == .mayfly && !inside ? 0.99 : 0
            tilt = mode == .mayfly ? (inside ? -0.24 : -0.28) : (inside ? -0.39 : -0.16)
            changeView = false
        } else {
            tilt += pitch - lastPitch
            if mode == .mayfly { look += delta }
        }
        if touring {
            elapsed += dt
            if elapsed >= Float(plan.course.count)*plan.interval { touring = false }
        }
        moveShip()
        let camera: Camera
        switch mode {
        case .off:
            camera = Camera(position, yAxis(-yaw) * xAxis(pitch), 78)
        case .screw:
            camera = fly(position, yaw, delta, dt, aspect, clearance, height)
        case .mayfly:
            tilt = simd_clamp(tilt, -1.39, inside ? 1.1 : -0.04)
            let basis = yAxis(bearing - .pi/2 - look) * xAxis(tilt)
            if inside {
                camera = Camera(hull + ship.act(plan.seat), basis, 84)
            } else {
                let fov = simd_clamp(84/aspect, 68, 94)
                let field = tan(fov * .pi/360) * min(1.5, aspect)
                camera = Camera(hull, basis, fov, distance: hypot(86, 86/field))
            }
        }
        observer = camera.eye
        return camera
    }

    // Navigation tracks eye height. The world transform for the skids,
    // crossbar, pilot and the chase camera is relative to deck level.
    private func fly(_ position: SIMD3<Float>, _ yaw: Float, _ delta: Float, _ dt: Float,
                     _ aspect: Float, _ clearance: Float, _ height: (Float, Float) -> Float) -> Camera {
        deck = position + SIMD3(0,plan.deckHeight - 1.65,0)
        if dt > 0 {
            turn += (simd_clamp(delta/dt, -1.36, 1.36) - turn) * (1 - exp(-6*dt))
            if following {
                let t = 1-exp(-2*dt)
                look -= look.remainder(dividingBy:2 * .pi)*t
                tilt += (-0.28-tilt)*t
            }
        }
        let travel = min(plan.topSpeed, hypot(velocity.x, velocity.z))
        let target: Float = clearance < 0.06 ? 0 : 2.3 + travel * 0.047 + simd_clamp(velocity.y,-19,19) * 0.065
        spin += (target - spin) * (1 - exp(-3*dt))
        phase = (phase + dt * spin).remainder(dividingBy: 2 * .pi)
        let t = simd_clamp(clearance/2, 0, 1)
        let bank = t*t*(3 - 2*t)
        let lean = (cos(yaw)*velocity.z - sin(yaw)*velocity.x) * 0.003
        let pitch = bank * (lean + 0.012 * sin(time*1.7))
        let roll = -bank * turn * (0.036 + travel * 0.003)
        machine = yAxis(-yaw) * xAxis(pitch) * zAxis(roll)
        if inside {
            tilt = simd_clamp(tilt, -1.3, 0.88)
            return Camera(deck + machine.act(plan.eye), machine * yAxis(-look) * xAxis(tilt), 85)
        }
        tilt = simd_clamp(tilt, -1.48, 0.34)
        let centre = deck + machine.act(SIMD3(0,2.53,0))
        let fov: Float = 68
        let tangent = tan(Float.pi * fov/360) * min(0.8, 0.94 * aspect)
        let distance = range * max(10.6, 3.36 * hypot(1, 1/tangent) / 0.85)
        // The web chase view lifts the lens above the street behind the
        // skids. Narrow the sightline from the sail to the camera.
        var angle = tilt, d: Float = 1
        let sx = sin(yaw+look), cz = cos(yaw+look)
        while d <= distance*cos(angle)+0.5 {
            let x = centre.x - sx*d, z = centre.z + cz*d
            let t = simd_clamp((d-3)/(distance*0.8-3), 0, 1)
            let margin = 1 - t*t*(3-2*t)
            let top = max(roofs.roof(x,z,0.4+2*margin) + 2.2*margin, height(x,z)) + 0.6
            let above = atan2(centre.y-top,d)
            angle = min(angle, max(-acos((d-0.6)/distance), above))
            d += 0.5
        }
        return Camera(centre, yAxis(-yaw-look) * xAxis(angle), fov, distance: distance)
    }

    private var bearing: Float {
        let bow = ship.act(SIMD3(1,0,0))
        return atan2(-bow.z, bow.x)
    }

    private func moveShip() {
        if touring {
            let frame = elapsed / plan.interval
            let i = min(Int(frame),plan.course.count-1), j = min(i+1, plan.course.count-1)
            let a = plan.course[i], b = plan.course[j], f = frame - Float(i)
            hull = a.point + (b.point - a.point)*f
            ship = simd_slerp(simd_quatf(vector: a.attitude), simd_quatf(vector: b.attitude), f)
        } else {
            hull = plan.posts + SIMD3(0,0.101 * sin(0.49 * time),0)
            ship = yAxis(plan.berth + 0.003 * sin(0.23*time)) *
                   xAxis(0.007 * sin(0.38*time)) * zAxis(0.001 * sin(0.51*time))
        }
    }

    // These are crop bounds for the actual meshes. Allow room for the
    // 78.03 m ends of the Mayfly and the inclined sail above the skids.
    func sunlight(_ sky: Atmosphere) -> Sunlight? {
        guard mode != .off, sky.night == 0, sky.sun.y > 0, sky.sky.x < 0.97, sky.air.x > 0 else { return nil }
        if mode == .screw {
            return Sunlight(origin:SIMD4(deck + machine.act(SIMD3(0,2.53,0)),5), spar:SIMD4(0,0,0,4))
        }
        return Sunlight(origin:SIMD4(hull,86), spar:SIMD4(ship.act(SIMD3(78.03,0,0)),13))
    }

    func draw(_ add: (String, SIMD3<Float>, simd_quatf, Float, Bool) -> Void) {
        if mode == .screw {
            add("deck", deck, machine, 1, true)
            add("sail", deck, machine * yAxis(phase), 1, true)
            add(inside ? "pilot POV" : "pilot", deck, machine, 1, true)
            let speed = min(1, hypot(velocity.x, velocity.z) / plan.topSpeed)
            let wave = -0.45 * speed + 0.07 * sin(8*time)
            add("pennant", deck + machine.act(plan.pennant), machine * xAxis(wave), 1, true)
            let card = simd_quatf(vector: plan.dial) * zAxis(lastYaw - plan.angle)
            add("compass", deck + machine.act(plan.bowl), machine * card, 1, true)
        }
        if simd_distance(observer,plan.posts) < 650 {
            add("mooring", plan.posts, yAxis(plan.berth), plan.scale, false)
            if !touring { add("guy ropes", plan.posts, yAxis(plan.berth), plan.scale, false) }
        }
        guard simd_distance(observer,hull) < 650 else { return }
        add("mayfly", hull, ship, plan.scale, mode == .mayfly)
        for (i, pivot) in plan.screws.enumerated() {
            let spin: Float = touring ? elapsed * (i == 1 ? -17 : 17) + 0.24 : 0
            add("propeller\(i)", hull + ship.act(pivot), ship * xAxis(spin), 1, mode == .mayfly)
        }
        if mode == .mayfly {
            let pose = yAxis(bearing + .pi/2)
            let origin = hull + ship.act(plan.seat) + pose.act(SIMD3(0,-1.61,-0.18))
            add(inside ? "passenger POV" : "passenger", origin, pose, 1, true)
        }
    }
}
