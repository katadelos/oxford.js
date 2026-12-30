import Foundation
import simd

struct Fleet: Decodable {
    struct Horse: Decodable {
        let clip: String
        let offset, phase: Float
    }
    struct Team: Decodable {
        let horses: [Horse]
        let kind: String
        let front, duty: Bool
        let facing, rear: Float
    }
    struct Box: Decodable {
        let coat: Int
        let road: String
        let phase: Float
    }
    let drivers: [Team?]
    let boxes: [Box]
    let anchors: [String:[SIMD3<Float>]]
    let tack: [String]

    func anchor(_ key: String, _ cycles: Float) -> SIMD3<Float>? {
        guard let samples = anchors[key], !samples.isEmpty else { return nil }
        let frame = (cycles-floor(cycles))*Float(samples.count)
        let first = Int(frame)%samples.count
        let a = samples[first], b = samples[(first+1)%samples.count]
        return a + (b-a)*(frame-floor(frame))
    }

    let stride, backStride: Float

    func gait(_ travel: Float, _ pace: Float) -> HorseGait {
        HorseGait(travel:travel,pace:pace,stride:pace < 0 ? -backStride : stride)
    }
}

// The wheels always turn with the signed odometer. A rein-back is a
// shorter, diagonal gait that advances its own cycle as distance decreases.
struct HorseGait {
    let travel, pace, stride: Float
    var standing: Bool { abs(pace) < 0.001 }
    var cycle: Float { travel/stride }
    // Hooves and wheels stop together. At rest the bit, ears and tail
    // keep moving, with the driver's reins on the same clock.
    func motion(_ time: Float,_ seed: Float) -> Float {
        standing ? time/8.4+seed : cycle
    }
    private var walking: Bool { pace >= 0 && pace < 2.24 }
    var foreContact: Float { walking ? 0.241 : 0.485 }
    private var suffix: String { pace < 0 ? "-back" : walking ? "-walk" : "" }
    var teamClip: String { standing ? "-rank" : suffix }
    var drayClip: String { standing ? "dray horse rest" : "dray horse"+suffix }

    // Project the centre of the shoe, relative to the saddle. In a
    // rein-back the feet load in diagonal pairs without suspension.
    func shoe(_ i: Int,_ offset: Float) -> (z:Float,weight:Float) {
        let fore = i%2 == 1
        let z: Float = fore ? 0.589 : -0.679
        if standing {
            return (z+(i < 2 ? -1 : 1)*(fore ? -0.044 : 0.062),1)
        }
        let phase = cycle+offset-(i >= 2 ? 0.5 : 0)-(fore ? foreContact : 0)
        let t = phase-floor(phase), support: Float = walking || pace < 0 ? 0.58 : 0.428
        let swing = max(0,(t-support)/(1-support)), lift = sin(.pi*swing)
        let shift = support/2+swing*swing*(3-2*swing)-t
        let rise: Float = pace < 0 ? 0.12 : walking ? 0.17 : 0.22
        return (z+stride*shift,1-Float(walkEase(Double(lift*lift*rise),0.016,0.163)))
    }
}


func walkEase(_ x: Double, _ a: Double, _ b: Double) -> Double {
    let t = min(1,max(0,(x-a)/(b-a)))
    return t*t*(3-2*t)
}
