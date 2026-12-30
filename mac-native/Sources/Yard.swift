import Foundation
import simd

// One timetable, two independent cuts. A walker can hold one engine
// without delaying the other or moving the passenger station clock.
final class Yard {
    private struct Route: Decodable {
        struct Car: Decodable {
            let name: String
            let length, radius: Float
        }
        let period: Double
        let count: Int
        let parts: [Car]
    }
    private struct Pose {
        var point = SIMD3<Float>.zero
        var yaw: Float = 0, pitch: Float = 0, travel: Float = 0, hook: Float = 0
    }
    private let routes: [Route]
    private let samples: [Float]
    private var train: [[Pose]]
    private var times: [Double]
    private var clock = 2.0

    init(_ directory: URL) throws {
        routes = try JSONDecoder().decode([Route].self, from:Data(contentsOf:directory.appendingPathComponent("yard.json")))
        samples = try Data(contentsOf:directory.appendingPathComponent("yard.bin")).withUnsafeBytes { Array($0.bindMemory(to:Float.self)) }
        guard routes.allSatisfy({ $0.count > 0 && $0.period > 0 && !$0.parts.isEmpty }),
              routes.reduce(0, { $0 + $1.count*$1.parts.count*7 }) == samples.count else { throw CocoaError(.fileReadCorruptFile) }
        train = routes.map { Array(repeating:Pose(),count:$0.parts.count) }
        times = Array(repeating:0,count:routes.count)
        advance(2,walker:nil)
    }

    private func occupied(_ r: Int, _ point: SIMD3<Float>, margin: Float) -> Bool {
        for i in train[r].indices {
            let p = train[r][i], d = point-p.point
            guard abs(d.x)<10, abs(d.z)<10, abs(d.y-1.65)<3.9 else { continue }
            let s = sin(p.yaw), c = cos(p.yaw)
            if abs(d.x*c-d.z*s)<1.58 && abs(d.x*s+d.z*c)<routes[r].parts[i].length/2+margin { return true }
        }
        return false
    }

    func clear(_ point: SIMD3<Float>) -> Bool {
        !routes.indices.contains { occupied($0,point,margin:0) }
    }

    func advance(_ now: Double, walker: SIMD3<Float>?) {
        let dt = now-clock
        clock = now
        var offset = 0
        for (r,route) in routes.enumerated() {
            let width = 7*route.parts.count
            defer { offset += width*route.count }
            if let walker, occupied(r,walker,margin:1.5) { continue }
            times[r] = (times[r]+dt).truncatingRemainder(dividingBy:route.period)
            if times[r]<0 { times[r] += route.period }
            let s = times[r]*Double(route.count)/route.period
            let a = Int(s)%route.count, b = (a+1)%route.count, t = Float(s-floor(s))
            for i in route.parts.indices {
                let j = offset+a*width+i*7, k = offset+b*width+i*7
                func read(_ x: Int) -> Float { samples[j+x]+t*(samples[k+x]-samples[j+x]) }
                let delta = (samples[k+3]-samples[j+3]).remainder(dividingBy:2 * .pi)
                train[r][i] = Pose(point:SIMD3(read(0),read(1),read(2)),yaw:samples[j+3]+t*delta,
                                   pitch:read(4),travel:read(5),hook:read(6))
            }
        }
    }

    func place(_ activity: Activity, exhaust: Exhaust, time: Float, eye: SIMD3<Float>, forward: SIMD3<Float>) {
        for (r,route) in routes.enumerated() {
            for (i,part) in route.parts.enumerated() {
                let p = train[r][i]
                guard simd_distance_squared(p.point,eye)<740*740 else { continue }
                let rot = simd_quatf(angle:p.yaw,axis:SIMD3(0,1,0))*simd_quatf(angle:p.pitch,axis:SIMD3(1,0,0))
                let phase = -p.travel/(2 * .pi * part.radius)
                activity.place(part.name,at:p.point,rotation:rot,scale:1)
                activity.place(part.name+"-rod",at:p.point,rotation:rot,scale:1,cycles:phase)
                if i == 0 {
                    exhaust.emit(part.name+"-rod",at:p.point,rotation:rot,turns:phase,time:time,sound:nil,eye:eye,forward:forward)
                } else {
                    activity.place(part.name+"-hook",at:p.point,rotation:rot,scale:1,cycles:p.hook*0.5)
                }
            }
        }
    }
}
