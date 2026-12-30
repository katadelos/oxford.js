import Foundation

enum StreetCats {
    // IDs and speeds are the sampled catRig cycles in tools/wildlife.js.
    // The stance moves one stride backwards per cycle, even at a crawl.
    enum Pose: Int {
        case watch = 20, walk, sit, sleep, lope, chase, sprint, bound, groom, sniff

        static func gait(_ speed: Double) -> Pose {
            switch speed {
            case ..<1.45: return .walk
            case ..<1.83: return .lope
            case ..<2.17: return .chase
            case ..<2.55: return .sprint
            default: return .bound
            }
        }

        var run: Double {
            switch self {
            case .lope: return walkEase(1.65,1,3)
            case .chase: return 0.5
            case .sprint: return walkEase(2.35,1,3)
            case .bound: return 1
            default: return 0
            }
        }
        var stride: Double { 0.38+0.48*run }

        // Local +Z is the nose. Each pair is ordered hind, fore.
        func paw(_ i: Int,_ step: Float) -> (z:Float,weight:Float) {
            let fore = i%2 == 1
            var z: Float = fore ? 0.133 : -0.098
            switch self {
            case .sleep: return (z,0)
            case .sit,.groom:
                return (z+(fore ? -0.02 : 0.131),self == .groom && i == 3 ? 0 : 1)
            case .watch,.sniff: return (z,1)
            default: break
            }
            let run = Float(run), stance = 0.62-0.34*run
            let phase = step+(i >= 2 ? 0.5-0.41*run : 0)+(fore ? 0.24+0.25*run : 0)
            let t = phase-floor(phase), swing = max(0,(t-stance)/(1-stance))
            let offset = t < stance ? stance/2-t : stance*(swing*swing*(3-2*swing)-0.5)
            z += Float(stride)*offset
            let lift = sin(.pi*swing)*(0.038+0.046*run)
            return (z,1-Float(walkEase(Double(lift),0.003,0.03)))
        }
    }
}
