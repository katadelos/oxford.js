import Foundation

enum StreetCats {
    // Clip addresses and local toe tracks from catRig.js. Each side
    // is ordered hind, fore. The watch clip has four grounded paws.
    enum Pose: Int {
        case watch = 20, walk

        func paw(_ i: Int,_ step: Float) -> (z:Float,weight:Float) {
            let fore = i%2 == 1
            let z: Float = fore ? 0.133 : -0.098
            if self == .watch { return (z,1) }
            let phase = step - (i >= 2 ? 0.5 : 0) - (fore ? 0.1875 : 0)
            let t = phase-floor(phase), swing = max(0,(t-0.6)/0.4)
            let offset = 0.3-t+swing*swing*(3-2*swing)
            return (z+0.38*offset,1-Float(walkEase(Double(sin(.pi*swing)),0.02,0.7)))
        }
    }
}
