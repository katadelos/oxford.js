import Foundation

// Axes are survey origin, cosine and sine. Retain the separately surveyed
// handrails and bearings. Even adjacent spans need not be parallel.
private extension SIMD4 where Scalar == Double {
    func local(_ a: Double, _ b: Double) -> (Double,Double) {
        let u = a-x, v = b-y
        return (u*z+v*w,v*z-u*w)
    }
    func bank(_ s: Double, _ t: Double, _ ground: StreetGround) -> Double {
        ground.datum(x+z*s-w*t,y+w*s+z*t)
    }
}

struct SouthDecks: Decodable {
    private typealias Axis = SIMD4<Double>
    private struct Grade: Decodable {
        let axis: Axis
        let length, width, start, end: Double
        func level(_ x: Double) -> Double { start+(end-start)*x/length }
    }
    private struct Plank: Decodable {
        let axis: Axis
        let width, r, west, east, top, left, right: Double
        func level(_ x: Double) -> Double {
            if abs(x) <= r { return top }
            let edge = x < 0 ? west : east, y = x < 0 ? left : right
            return top+(y-top)*(abs(x)-r)/(edge-r)
        }
        func crossing(_ a: Double, _ b: Double, _ ground: StreetGround) -> Double? {
            let (x,z) = axis.local(a,b)
            guard x >= -west, x <= east, abs(z) <= width/2+0.04 else { return nil }
            return max(level(x),ground.datum(a,b))
        }
    }
    private struct Landing: Decodable {
        let axis: Axis
        let quay, stage, steps, tread, slip, edge: Double
        let platforms: [SIMD4<Double>]
        let stair: SIMD2<Double>

        func stepsDown(_ y: Double, _ end: Double, _ t: Double, _ n: Double) -> Double {
            y+(end-y)*min(n,1+floor(t*n))/(n+1)
        }
        func level(_ a: Double, _ b: Double, bridge: Grade) -> Double? {
            let (along,across) = bridge.axis.local(a,b)
            if along >= stair.x && along <= stair.y && across <= -4.1 && across >= -9.55 {
                return stepsDown(bridge.level(23.5)+0.08,quay,(-across-4.1)/5.45,13)
            }
            let (x,z) = axis.local(a,b)
            if x >= -1.8 && x <= 36 && z >= -7.6 && z <= edge { return quay }
            if x >= 12 && x <= 15 && z >= edge && z <= edge+steps*tread {
                return stepsDown(quay,stage,(z-edge)/(steps*tread),steps)
            }
            if x >= 25 && x <= 31 && z >= edge && z <= edge+slip { return quay+(stage-quay)*(z-edge)/slip }
            for p in platforms where x >= p.x && x <= p.y && z >= p.z && z <= p.w { return stage }
            return nil
        }
    }
    private struct Station: Decodable { let axis: Axis; let height, rise: Double }
    private struct Platform: Decodable { let axis: Axis; let height: Double }
    private struct Wheel: Decodable { let axis: Axis; let height, start, end: Double }

    private let locks, crossings: [Plank]
    private let ford, field, rack: Plank
    private let wharf, bradford: Grade
    private let river, abingdon, abbey, backbone: [Grade]
    private let landing: Landing
    private let station: Station
    private let platform: Platform
    private let wheel: Wheel
    private let spur: Axis

    func level(_ id: Int, _ a: Double, _ b: Double, _ h: Double, ground: StreetGround) -> Double? {
        switch id {
        case 0:
            if b > 0 { return locks[0].crossing(a,b,ground) }
            for q in locks.dropFirst() { if let y = q.crossing(a,b,ground) { return y } }
        case 1:
            guard a >= -14017, a <= -13998, b >= -355, b <= -344 else { return nil }
            let (x,z) = ford.axis.local(a,b)
            if abs(x) <= ford.west && abs(z) < ford.width/2 { return ford.level(x) }
        case 2:
            return wallingford(a,b)
        case 3:
            guard a >= 9601, a <= 9619, b >= 17773, b <= 17819 else { return nil }
            let (x,z) = bradford.axis.local(a,b)
            if x >= 0 && x <= bradford.length && abs(z) < bradford.width/2 { return bradford.level(x) }
        case 4:
            guard a >= 9170, a <= 9230, b >= 16933, b <= 17010 else { return nil }
            let (u,z) = station.axis.local(a,b), x = u+5
            if x >= -70 && x <= 0 && z >= 1.68 && z <= 7.33 {
                return x < -59 ? station.height+station.rise*(x+59)/11 : station.height
            }
        case 5:
            guard b >= 9545, b <= 9991, a >= -2301, a <= -972 else { return nil }
            for p in abingdon {
                let (x,z) = p.axis.local(a,b)
                if x >= -0.15 && x <= p.length+0.15 && abs(z) <= p.width/2 {
                    return max(p.level(x),ground.datum(a,b))
                }
            }
        case 6:
            guard a >= -1197, a <= -1070, b <= 9255, b >= 9183 else { return nil }
            let (x,z) = platform.axis.local(a,b)
            if x >= -13 && x < -0.75 && abs(z) < 7.1 { return platform.height }
            if x >= -1 && x <= 112 && z <= -1.61 && z >= -7.3 { return platform.height-max(0,x-104)*0.136 }
        case 7:
            for p in abbey {
                let (x,z) = p.axis.local(a,b)
                if abs(z) <= p.width/2 && abs(x) <= p.length/2 {
                    return max(p.level(x+p.length/2),ground.datum(a,b))
                }
            }
        case 8:
            guard a >= 48, a <= 196, b >= 2039, b <= 2181 else { return nil }
            for p in backbone {
                let (x,z) = p.axis.local(a,b)
                if abs(x) <= p.length/2+0.13 && abs(z) <= p.width/2 { return p.start }
            }
        case 9:
            return grandpont(a,b)
        case 10:
            return standlake(a,b,ground)
        case 11:
            return valeDeck(a,b,ground)
        default: break
        }
        return nil
    }

    private func wallingford(_ a: Double, _ b: Double) -> Double? {
        if a > 9887 && a < 9893 && b > 17544 && b < 17559 {
            let (x,z) = wharf.axis.local(a,b)
            if x >= 0 && x <= wharf.length && abs(z) < wharf.width/2 {
                return wharf.level(x)+0.67*sin(.pi*x/wharf.length)
            }
        }
        if a >= 9970 && a <= 10017 && b >= 16977 && b <= 17020,
           let y = landing.level(a,b,bridge:river[0]) { return y }
        guard a >= 9954, a <= 10197, b >= 17009, b <= 17104 else { return nil }
        for p in river {
            let (x,z) = p.axis.local(a,b)
            if x >= -0.22 && x <= p.length+0.22 && abs(z) <= p.width/2 {
                return p.level(x)+(abs(z) > 2.51 ? 0.078 : 0)
            }
        }
        return nil
    }

    private func grandpont(_ a: Double, _ b: Double) -> Double? {
        if a > 187 && a < 208 && b > 1293 && b < 1305 {
            let (x,z) = field.axis.local(a,b)
            if abs(x) <= field.west && abs(z) <= field.width/2 { return field.level(x) }
        }
        if b > 1782 && b < 1798 && abs((a-1148)*0.866+(b-1790)*0.5) < 12 &&
            abs((b-1790)*0.866-(a-1148)*0.5) < 1.37 { return -8.07 }
        if b > 1847 && b < 1929 && a > 270 && a < 411 {
            let (x,z) = spur.local(a,b)
            if abs(z) < 1.16 && x >= -32 && x <= 111 {
                if x >= 22 { return -8.11 }
                return max(x < 0 ? -7.7 : -8.11,-2.08-max(0,abs(x)-9)*0.48)
            }
        }
        if b > 961 && b < 1011 && abs((a+66)*0.779+(b-987.2)*0.627) < 3.86 { return -5.48 }
        return nil
    }

    private func standlake(_ a: Double, _ b: Double, _ ground: StreetGround) -> Double? {
        for q in crossings { if let y = q.crossing(a,b,ground) { return y } }
        if a >= -11345 && a <= -11323 && b >= 2661 && b <= 2685 {
            let (x,z) = wheel.axis.local(a,b)
            guard x >= 7.19, x <= 25.68, z <= 2.79, z >= -5.68 else { return nil }
            if z < 0 { return x >= 10.83 && x < 17.518 ? wheel.height : nil }
            if x < 11.39 { return wheel.start+(wheel.height-wheel.start)*(x-7.19)/(11.39-7.19) }
            if x > 22.93 { return wheel.height+(wheel.end-wheel.height)*(x-22.93)/(25.68-22.93) }
            return wheel.height
        }
        if a >= -10626 && a <= -10596 && b >= 3439 && b <= 3453 {
            let (u,z) = rack.axis.local(a,b), x = u-rack.west
            if abs(x) <= rack.west && abs(z) < rack.width/2 { return max(rack.level(x),ground.datum(a,b)) }
        }
        return nil
    }

    private struct Road: Decodable {
        let axis: Axis
        let width, r, y, apron, left, right: Double
        let fall: SIMD2<Double>
        let piers: [Double]

        func camber(_ z: Double) -> Double {
            let u = 2*z/width
            return 0.036*min(1,u*u)
        }
        func grade(_ x: Double) -> Double {
            let drop = x < 0 ? fall.x : fall.y
            if abs(x) <= r { return y-drop*abs(x)/r }
            let h = x < 0 ? left : right
            return y-drop+(h-y+drop)*(abs(x)-r)/apron
        }
    }
    private struct Inn: Decodable {
        struct Door: Decodable { let x, rise: Double }
        let axis: Axis
        let w, d, y: Double
        let doors: [Door]
    }
    private struct Bank: Decodable {
        let x, z, tread, b, y: Double
        let levels: [Double]
    }
    private struct Mill: Decodable {
        let axis: Axis
        let w, d, floor: Double
        func level(_ a: Double, _ b: Double) -> Double? {
            let (x,z) = axis.local(a,b)
            if x >= 10.65 && x <= 25.1 && z >= -15.35 && z <= -d { return floor }
            if x >= 10.65 && x <= w && z >= -d && z <= 0 { return floor }
            if x >= w && x <= 28 && z >= -6.92 && z <= 0 { return floor }
            if x >= w && x <= 25.1 && z >= -d && z < -6.92 { return floor }
            if abs(x-23.32) < 0.81 && z > 0 && z < 0.52 { return floor-0.09 }
            if abs(z+11.64) < 1.17 && x > 25.1 && x < 26.48 { return floor-0.12*(x-25.1) }
            return nil
        }
    }

    private let vale, hardwick: [Road]
    private let inns: [Inn]
    private let mill: Mill
    private let bank: Bank
    private let splay, runout: Double
    private let approach: [Double]

    // At Newbridge the gravel bends before the upstream parapet ends.
    // The shoulders meet the bank independently of the graded centreline.
    private func road(_ a: Double, _ b: Double, _ ground: StreetGround) -> Double? {
        guard a >= -10869, a <= -10626, b >= 4696, b <= 5192 else { return nil }
        for (i,p) in vale.enumerated() {
            let (x,z) = p.axis.local(a,b)
            let end = -p.r-p.apron
            if i == 0 && x < end {
                let t = end-x, u = min(1,t/3.5)
                let offset = z-(splay/2+1.073*t), half = p.width/2+splay/2+u*1.66
                if t < 14 && abs(offset) < half+1 {
                    let j = Int(t), y = approach[j]+(approach[j+1]-approach[j])*(t-Double(j))
                    let fall = p.camber(z)*(1-u)+p.camber(offset*0.65)*u
                    let fade = min(1,max(0,abs(offset)-half,(t-11)/3))
                    let h = p.axis.bank(end-t,z,ground)
                    let grade = max(y-fall,h+0.052*min(1,t))*(1-fade)+(h-0.085)*fade
                    return max(grade,ground.datum(a,b))
                }
            }
            let t = abs(x)-p.r-p.apron
            if t > 0 {
                if t < runout && abs(z) < p.width/2+0.4 {
                    let edge = x < 0 ? p.left : p.right, u = (abs(x)+end)/runout
                    let grade = (edge-p.camber(z))*(1-u)+(p.axis.bank(x,z,ground)-0.018)*u
                    return max(grade,ground.datum(a,b))
                }
                continue
            }
            let extra = i == 0 && z > 0 && x < -p.r ? splay*(-p.r-x)/p.apron : 0
            let offset = abs(z)-p.width/2-extra
            if offset > 0.05 && (i != 0 || !p.piers.contains { abs(x-$0)+offset <= 1.12 }) { continue }
            return max(p.grade(x)-p.camber(z),ground.datum(a,b))
        }
        return nil
    }

    private func valeDeck(_ a: Double, _ b: Double, _ ground: StreetGround) -> Double? {
        if b <= 4400 {
            guard a >= -11597, a <= -11564, b >= 1038, b <= 1049 else { return nil }
            for p in hardwick {
                let (x,z) = p.axis.local(a,b)
                if abs(x) <= p.r+p.apron && abs(z) <= p.width/2+0.05 {
                    return max(p.grade(x),ground.datum(a,b))
                }
            }
            return nil
        }
        if a >= -10823 && a <= -10790 && b >= 4620 && b <= 4647 { return mill.level(a,b) }
        if let y = road(a,b,ground) { return y }
        if a >= -10656 && a <= -10609 && b >= 5057 && b <= 5146 {
            for p in inns {
                let (x,z) = p.axis.local(a,b)
                if x < 0 || x > p.w || z < -p.d { continue }
                if z <= 0.014 { return p.y }
                if z < 0.73 {
                    let n = z > 0.375 ? 2.0 : 1.0
                    for door in p.doors where abs(x-door.x) < 0.715+0.09*n { return p.y-door.rise*n }
                }
            }
        }
        if b >= bank.b && b < bank.z && a >= -10625.77 && a <= -10621.29 {
            let u = (b-bank.b)/(bank.z-bank.b)
            return max(ground.datum(a,b),bank.y*(1-u)+bank.levels[0]*u)
        }
        if abs(a-bank.x) <= 0.668 && b >= bank.z && b < bank.z+10*bank.tread {
            return bank.levels[Int((b-bank.z)/bank.tread)]
        }
        return nil
    }
}
