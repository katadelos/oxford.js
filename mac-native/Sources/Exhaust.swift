import Metal
import simd

// The railmotor's chimney is over the power bogie. The two tanks have
// a separate engine frame. Stations and radii follow rail/dimensions.js,
// engine.js, branchTank.js and motor.js, in metres from the stock datum.
final class Exhaust {
    private struct Parcel {
        var origin = SIMD3<Float>.zero
        var age, thrust: Float
    }

    private final class Boiler {
        let stack: SIMD3<Float>
        let radius: Float
        var parcels: [Parcel]
        var lip = SIMD3<Float>.zero
        var last: Float = -.infinity
        var speed: Float = 0, effort: Float = 0, beats: Float = 0

        init(_ y: Float, _ z: Float, _ radius: Float) {
            stack = SIMD3(0,y,z)
            self.radius = radius
            parcels = (0..<32).map { Parcel(age: Float($0)/32, thrust: 0) }
        }
    }

    private struct Plume {
        let site, mist: SIMD4<Float>
    }
    private var engines: [String: Boiler] = [:]
    private var plumes = [Plume]()
    private(set) var stride: Float = 0
    var visible: Bool { !plumes.isEmpty }

    init() {
        func engine(_ name: String, _ boiler: Boiler) {
            // The close working linkage has the unwrapped driving-wheel
            // phase. The distant stock publishes just the engine transform.
            engines[name+"-rod"] = boiler
            engines[name+"-far"] = boiler
        }
        engine("rail-2161-3",Boiler(3.76,2.97,0.70485))
        engine("rail-1475-2",Boiler(3.784,2.984,0.7874))
        engine("rail-yard2163-0",Boiler(3.76,2.97,0.70485))
        engine("rail-yard1474-0",Boiler(3.784,2.984,0.7874))
        for number in ["93","76","94","82"] {
            let half: Float = number == "82" ? 59.5*0.3048/2 : 22.32/2-0.492
            engine("rail-\(number)-0",Boiler(4.135,2.76+half-2.668,0.6096))
        }
    }

    func begin() {
        plumes.removeAll(keepingCapacity: true)
        stride = 0
    }

    // Steam over the tended copper at Cooper's. Release across the
    // mouth of the pan and disperse below the lantern (cooperSteam.js).
    func stir(_ lip: SIMD3<Float>, time: Float) {
        for i in 0..<12 {
            let phase = Float(i)*2.39996
            let age = (time*0.34+Float(i)/12).truncatingRemainder(dividingBy: 1)
            let point = lip + SIMD3(0.27*sin(phase+2*age),0.09+1.93*age,0.27*cos(phase-3*age))
            let radius = (0.31+0.79*age)/2
            let density = min(1,age*12)*0.26
            plumes.append(Plume(site: SIMD4(point,radius),mist: SIMD4(age,phase,0,density)))
        }
    }

    func emit(_ name: String, at p: SIMD3<Float>, rotation: simd_quatf, turns: Float,
              time: Float, sound: RailSound?, eye: SIMD3<Float>, forward: SIMD3<Float>) {
        guard let engine = engines[name] else { return }
        let lip = p + rotation.act(engine.stack), motion = lip-engine.lip
        let dt = time-engine.last
        let distance = simd_length(motion)
        let jump = dt > 0.25 || distance > 3+28*dt
        let step = engine.radius*Float.pi/2
        let audible = sound.map { simd_distance_squared(p,$0.position) < 0.01 } ?? false
        if audible { stride = step }
        let signedSpeed: Float
        if audible, let sound {
            signedSpeed = sound.speed
            engine.beats = sound.distance/step
        } else {
            let axis = rotation.act(SIMD3<Float>(0,0,1))
            let sign: Float = simd_dot(motion,axis) < 0 ? -1 : 1
            signedSpeed = jump ? 0 : sign*(engine.speed + (distance/max(0.001,dt)-engine.speed)*min(1,dt*5))
            engine.beats = name.hasSuffix("-rod") ? turns*4 : engine.beats+distance/step
        }
        let speed = abs(signedSpeed)
        let acceleration = (speed-engine.speed)/max(0.001,dt)
        let pull = simd_smoothstep(-0.17,0.28,acceleration)
        engine.effort += min(1,dt*3)*(pull-engine.effort)
        engine.speed = speed
        let rate = 0.41+speed*0.014
        let power = min(1,speed/5)*(0.26+0.74*engine.effort)
        let inView = simd_dot(lip-eye,forward) > -45
        for i in engine.parcels.indices {
            var parcel = engine.parcels[i]
            if !jump { parcel.age += dt*rate }
            if jump || parcel.age >= 1 {
                parcel.age -= floor(parcel.age)
                let elapsed = parcel.age/rate
                let travel = jump ? rotation.act(SIMD3(0,0,signedSpeed*elapsed)) : motion*(elapsed/max(0.001,dt))
                parcel.origin = lip-travel
                let phase = engine.beats-signedSpeed*elapsed/step
                parcel.thrust = power*(0.79+0.21*cos(2*Float.pi*phase))
            }
            engine.parcels[i] = parcel
            guard inView else { continue }
            // An old parcel stays over the track where it was released,
            // including through bends. Only the fresh jet follows the lip.
            let a = parcel.age, seed = Float(i)*2.39996
            let carry = 0.06+0.57*exp(-7*a)
            var centre = parcel.origin+(lip-parcel.origin)*carry
            centre.x += a*(1.42+sin(7*a+time*0.74)+0.85*cos(seed))
            centre.y += 0.095+a*(3.55+4.77*parcel.thrust+0.73*sin(seed))
            centre.z += a*(0.42+0.54*sin(5*a+seed))
            let radius = 0.27+a*(2.965+3.4*parcel.thrust)
            let density = min(0.94,0.118+parcel.thrust*(0.56+0.018*speed))
            plumes.append(Plume(site: SIMD4(centre,radius),mist: SIMD4(a,seed,parcel.thrust,density)))
        }
        engine.last = time
        engine.lip = lip
    }

    func draw(_ encoder: MTLRenderCommandEncoder, forward: SIMD3<Float>) {
        let axis = SIMD4(forward,0)
        plumes.sort { simd_dot($0.site,axis) > simd_dot($1.site,axis) }
        plumes.withUnsafeBytes { bytes in
            let size = MemoryLayout<Plume>.stride
            let chunk = 96*size
            for offset in Swift.stride(from:0,to:bytes.count,by:chunk) {
                let length = min(chunk,bytes.count-offset)
                encoder.setVertexBytes(bytes.baseAddress!.advanced(by:offset),length:length,index:5)
                encoder.drawPrimitives(type:.triangleStrip,vertexStart:0,vertexCount:4,instanceCount:length/size)
            }
        }
    }
}
