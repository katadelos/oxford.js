import Foundation
import simd
import OxfordSimulation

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
    let drive: Drive?
    let seat: SIMD3<Float>?
    let neck: SIMD3<Float>?
    let tyres: [SIMD3<Float>]?
    let steering: SIMD4<Float>?
    let grip: String?
    let radius, pin, setback: Float?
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
    private static let skidOffset = 16 + 256*4 + 32*64
    private static let origin = StreetGround.world(0,0)
    private static let east = StreetGround.world(1,0) - origin
    let bytes = NSMutableData(length:VehicleContacts.skidOffset + MemoryLayout<OxfordSkids>.size)!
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

    func begin(_ eye: SIMD3<Float>, _ presentation: OpaquePointer) {
        self.eye = eye
        entries.removeAll(keepingCapacity:true)
        let marks = ox_present_skids(presentation,eye.x,eye.z,Float(Self.origin.x),Float(Self.origin.y),
                                     Float(Self.east.x),Float(Self.east.y))!
        bytes.mutableBytes.advanced(by:Self.skidOffset).copyMemory(from:marks,byteCount:MemoryLayout<OxfordSkids>.size)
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
