import Foundation
import simd

struct Place: Decodable {
    let name, anchor: String
    let x, y, z, heading, pitch: Float
    let flying: Bool
}

typealias StreetPoint = SIMD2<Double>

enum Navigation {
    static func ground(_ bytes: Data, _ grids: [SIMD4<Float>], _ x: Double, _ z: Double) -> Double {
        var index = 0
        for (i, grid) in grids.enumerated() {
            let step = i == 2 ? 20.0 : 4.0
            let u = (x - Double(grid.x)) / step, v = (z - Double(grid.y)) / step
            let width = Int(grid.z), rows = Int(grid.w)
            if i != 2 && (u < 0 || v < 0 || u > Double(width - 1) || v > Double(rows - 1)) {
                index += width * rows
                continue
            }
            let a = max(0, min(width - 2, Int(u))), b = max(0, min(rows - 2, Int(v)))
            let s = max(0, min(1, u - Double(a))), t = max(0, min(1, v - Double(b)))
            let k = index + b * width + a
            return bytes.withUnsafeBytes { raw in
                let samples = raw.bindMemory(to: UInt16.self)
                let nw = Double(samples[k]), ne = Double(samples[k + 1])
                let sw = Double(samples[k + width]), se = Double(samples[k + width + 1])
                if i == 2 {
                    let n = nw * (1 - s) + ne * s, m = sw * (1 - s) + se * s
                    return (n * (1 - t) + m * t) / 100 - 24
                }
                let h = s + t <= 1 ? nw * (1 - s - t) + ne * s + sw * t
                                   : se * (s + t - 1) + ne * (1 - t) + sw * (1 - s)
                return h / 256 - 32
            }
        }
        preconditionFailure("Missing horizon")
    }
}

enum StreetGround {
    private static let angle = atan2(0.235,0.972)
    private static let c = cos(angle), s = sin(angle)
    static func grid(_ x: Double, _ z: Double) -> SIMD2<Double> {
        SIMD2(336+c*(x+83)+s*(z-58),326-s*(x+83)+c*(z-58))
    }
    static func world(_ a: Double, _ b: Double) -> SIMD2<Double> {
        SIMD2(-83+c*(a-336)-s*(b-326),58+s*(a-336)+c*(b-326))
    }
}
