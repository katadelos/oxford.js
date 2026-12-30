import Foundation

// The previous step's velocity candidates are scored together before anyone
// moves. Preserve Float32 snapshot and Double contact arithmetic from passing.js.
final class StreetPlans {
    let slices: [SIMD4<Double>] = [0.32,0.65,1,1.4,1.85,2.35,2.9].map { t in
        let start = t < 0.55 ? t-t*t/1.1 : 0.275
        let end = pow(max(0,t-1.5),2)/2.8
        return SIMD4(t,start,t-start-end,end)
    }
    let directions: [SIMD4<Double>] = {
        let turns: [(Double,Double)] = [(0,1),(0.19,1),(-0.19,1),(0.39,0.99),(-0.39,0.99),
            (0,0.72),(0.63,0.94),(-0.63,0.94),(0,0.41),(0.93,0.84),(-0.93,0.84),(0.48,0.56),
            (-0.48,0.56),(1.31,0.7),(-1.31,0.7),(0,0),(1.93,0.6),(-1.93,0.6)]
        return turns.map { a,f in SIMD4(sin(a)*f,cos(a)*f,a,f) }
    }()
    struct Request {
        let p: StreetWalker, route: WalkRoute, meeting: Bool, at: Int
        var options = 0
    }
    var rows = [Float](), requests = [Request]()

    func begin(_ p: StreetWalker, _ aim: WalkPoint, _ side: Double, _ locked: Bool) {
        requests.append(Request(p:p,route:p.route!,meeting:p.meeting != nil,at:rows.count))
        let v = p.velocity ?? .zero
        rows += [Float(aim.x),Float(aim.y),Float(v.x),Float(v.y),Float(side),locked ? 1 : 0,
                 p.stuck ? 1 : 0,Float(p.turn),0]
    }

    func include(_ position: WalkPoint, _ velocity: WalkPoint, _ radius: Double, _ weight: Double) {
        rows += [Float(position.x),Float(position.y),Float(velocity.x),Float(velocity.y),Float(radius),Float(weight)]
    }

    func finish() {
        let at = requests.last!.at
        rows[at+8] = Float((rows.count-at-9)/6)
        requests[requests.count-1].options = rows.count
        rows.append(contentsOf:repeatElement(0,count:3*directions.count))
    }

    func decide(_ choose: (Request) -> Void) {
        guard !rows.isEmpty else { return }
        rows.withUnsafeMutableBufferPointer { score($0.baseAddress!,count:$0.count) }
        for request in requests { choose(request) }
        rows.removeAll(keepingCapacity:true)
        requests.removeAll(keepingCapacity:true)
    }

    // Each record in activity/passing.js is a nine-float heading, six
    // floats per neighbour and three result floats per candidate.
    private func score(_ rows: UnsafeMutablePointer<Float>, count: Int) {
        let choices = 3 * directions.count
        var i = 0
        while count - i >= 9 + choices {
            let ax = Double(rows[i]), az = Double(rows[i+1])
            let vx = Double(rows[i+2]), vz = Double(rows[i+3])
            let side = Double(rows[i+4]), locked = rows[i+5] != 0, stuck = rows[i+6] != 0
            let last = Double(rows[i+7])
            guard let n = Int(exactly: rows[i+8]), n >= 0, n <= (count-i-9-choices)/6 else { return }
            let start = i+9, end = start+n*6
            i = end
            for d in directions {
                let ux = ax*d.y+az*d.x, uz = az*d.y-ax*d.x
                let angle = d.z, slow = 1-d.w, turn = last-angle
                var cost = 0.52*angle*angle + 1.28*(slow*slow) + 0.34*(turn*turn)
                if side*angle < 0 { cost += locked ? 1.9 : 0.09 }
                if stuck {
                    cost += 1.8*(slow*slow)
                    if abs(angle) > 1 { cost *= 0.43 }
                }
                if n > 0 {
                    var x = 0.0, z = 0.0, t = 0.0
                    for s in slices {
                        let nextX = s.y*vx+s.z*ux+s.w*ax, nextZ = s.y*vz+s.z*uz+s.w*az
                        let dt = s.x-t, dx = nextX-x, dz = nextZ-z
                        var total = 0.0, worst = 0.0, k = start
                        while k < end {
                            // Closest approach within this interval, including
                            // two shoulders passing between sample instants.
                            let u = Double(rows[k+2]), v = Double(rows[k+3])
                            let a = Double(rows[k])+u*t-x, b = Double(rows[k+1])+v*t-z
                            let du = u*dt-dx, dv = v*dt-dz
                            let closing = -(a*du+b*dv)
                            let h = closing <= 0 ? 0 : min(1, closing/(du*du+dv*dv+0.00001))
                            let r = a+h*du, q = b+h*dv, distance = r*r+q*q
                            let radius = Double(rows[k+4])
                            if distance < radius*radius {
                                let gap = distance.squareRoot(), intrusion = radius-gap
                                let penalty = intrusion*intrusion*2.9 + max(0, 0.68-gap)*9
                                let risk = Double(rows[k+5])*(1-0.24*s.x)*penalty*(closing <= 0 ? 0.35 : 1)
                                total += risk
                                worst = max(worst, risk)
                            }
                            k += 6
                        }
                        cost += 0.62*worst + 0.38*total
                        t = s.x
                        x = nextX
                        z = nextZ
                    }
                }
                rows[i] = Float(cost)
                rows[i+1] = Float(ux)
                rows[i+2] = Float(uz)
                i += 3
            }
        }
    }
}
