import Foundation
import simd

struct RailSound {
    enum Effect {
        case signal(gong: Bool, short: Bool), bell(Int)
        case release, buffer, doors(open: Bool), seat, latch, close
    }
    let source: String
    var position: SIMD3<Float>
    var distance, coachPosition: Float
    let motor, inside: Bool
    let speed, pivot, datum: Float
    let effects: [Effect]
}

// Coach spacing, door side and track geometry for articulated stock.
enum RailPlan {
    struct Layout: Decodable { let coachLength, bogieOffset: Double }
    struct Service: Decodable {
        let number: String
        let radius: Double
        let out, back: Trip
        let legs: [Leg]
        let coachCount: Int
        let engine: Engine
        let motor: Motor?
    }
    struct Engine: Decodable { let length, pivot: Double }
    struct Motor: Decodable { let datum, pivot: Double }
    struct Stop: Decodable { let name: String; let s, side: Double }
    struct Leg: Decodable { let stop, next: Stop; let dir: Double }
    struct Trip: Decodable { let knots: [SIMD4<Double>] }
}

func railEase(_ x: Double, _ a: Double = 0, _ b: Double = 1) -> Double {
    let t = min(1,max(0,(x-a)/(b-a)))
    return t*t*(3-2*t)
}

extension Array where Element == SIMD4<Double> {
    // Carry on along the final chord for a bogie beyond a terminal stop.
    func railPoint(_ s: Double) -> SIMD3<Double> {
        var i = 0, j = count-1
        while j-i > 1 {
            let m = (i+j)/2
            if self[m].w > s { j = m } else { i = m }
        }
        let p = self[i], q = self[j]
        let v = p + (q-p)*((s-p.w)/(q.w-p.w))
        return SIMD3(v.x,v.y,v.z)
    }
}


// Vehicle-local x is across the coach, z along the running line. The
// railmotor has an off-centre saloon, so rotate its offset on the grade.
final class RailBody {
    let name: String
    private let offset, pivot, datum: Double
    private(set) var point = SIMD3<Double>.zero
    private(set) var yaw = 0.0, pitch = 0.0

    init(_ name: String, offset: Double, pivot: Double, datum: Double = 0) {
        self.name = name
        self.offset = offset
        self.pivot = pivot
        self.datum = datum
    }
    static func formation(_ service: RailPlan.Service,_ layout: RailPlan.Layout) -> [RailBody] {
        let n = service.coachCount
        let base = "rail-"+service.number+"-"
        var parts = [RailBody]()
        if let motor = service.motor {
            parts.append(RailBody(base+"0",offset:motor.datum,pivot:motor.pivot,datum:motor.datum))
        } else {
            for i in 0..<n {
                let shift = (Double(i)+0.5-Double(n)/2)*layout.coachLength
                parts.append(RailBody(base+String(i),offset:shift,pivot:layout.bogieOffset))
            }
            parts.append(RailBody(base+String(n),offset:0,pivot:service.engine.pivot))
        }
        return parts
    }
    func align(_ road: [SIMD4<Double>], _ position: Double) {
        let d = position+offset, p = road.railPoint(d-pivot), q = road.railPoint(d+pivot)
        let delta = q-p
        pitch = -atan2(delta.y,hypot(delta.x,delta.z))
        yaw = atan2(delta.x,delta.z)
        let c = cos(yaw), s = sin(yaw), cp = cos(pitch), sp = sin(pitch)
        point = (p+q)*0.5 - SIMD3(s*cp,-sp,c*cp)*datum
    }
}
