import Foundation
import simd

// Street access in survey metres. Preserve the distinction between a level
// landing tied to one sill and paving that follows the local terrain.
struct CityDecks: Decodable {
    private struct Cutting: Decodable {
        let a,b,k,w,c,t,walk: Double
    }
    private struct Porch: Decodable {
        let east,south,yaw,front,width,depth,screen,sill,rise: Double
        let treads: [Double]
    }
    private struct Library: Decodable {
        let foot: SIMD2<Double>
        let a,b,c,s: Double
        let treads: [SIMD4<Double>]
    }
    private struct Stair: Decodable {
        let rise,width,front,landing: Double
        let noses: [Double]
        func level(_ x: Double,_ z: Double) -> Double? {
            guard z >= 0, z <= front, abs(x) <= width/2 else { return nil }
            let count = noses.firstIndex(where:{ z > $0 }) ?? noses.count
            return Double(count)*rise/Double(noses.count)
        }
    }
    private let lane,yardLine: [SIMD2<Double>]
    private let profile: [Cutting]
    private let randolph: Porch
    private let library: Library
    private let balliol,oriel,yard: Stair
    private let hall: SIMD4<Double>

    func level(_ id: Int,_ a: Double,_ b: Double,_ h: Double,ground: StreetGround) -> Double? {
        switch id {
        case 0: return museum(a,b,ground)
        case 1: return lamb(a,b,ground)
        case 2: return eagle(a,b,ground)
        case 3: return worcester(a,b,ground)
        case 4:
            var best = Double.infinity, result: Double?
            for p in profile {
                let u=(a-p.a)*p.c-(b-p.b)*p.t, v=(a-p.a)*p.t+(b-p.b)*p.c
                let f=max(0,min(1,u/p.w)), dx=u-p.w*f, d=dx*dx+v*v
                if d < best {
                    best = d
                    result = v < -7 && v > -12 ? p.k+p.walk*f+0.055 : nil
                }
            }
            return result
        case 5:
            let p=randolph, c=cos(p.yaw), s=sin(p.yaw)
            let x=c*(a-p.east)-s*(b-p.south), z=s*(a-p.east)+c*(b-p.south)-p.front
            guard abs(x) <= p.width/2, z <= p.treads[0], z >= p.screen-p.depth else { return nil }
            var y=p.sill
            for nose in p.treads where z <= nose { y += p.rise }
            return ground.datum(p.east,p.south)+y
        case 6:
            // The outer three nosings on Blue Boar Street are parabolic.
            let p=library, x=p.c*(a-p.a)+p.s*(b-p.b), z=p.c*(b-p.b)-p.s*(a-p.a)
            guard x <= 1.315, z >= 0 else { return nil }
            for step in p.treads.reversed() where z <= step.x {
                let f=z/step.x
                if x >= step.z+(step.w-step.z)*f*f {
                    return ground.datum(p.foot.x,p.foot.y)+0.041+step.y
                }
            }
            return nil
        case 7:
            let c=cos(0.216), s=sin(0.216), foot=balliol.front-119.31
            let x=(a-364)*c-(b-46)*s+20.555, z=(b-46)*c+(a-364)*s+119.31
            guard let rise=balliol.level(x,z) else { return nil }
            return ground.datum(364-20.555*c+foot*s,46+20.555*s+foot*c)+rise
        case 8,9:
            let c=hall.z, s=hall.w, x=(a-hall.x)*c+(b-hall.y)*s-3.57, z=(b-hall.y)*c-(a-hall.x)*s
            let base=ground.datum(hall.x,hall.y)
            if id == 8 { return oriel.level(x,z).map { base+$0 } }
            guard let y=yard.level(yard.width/2+z+10.04,-x+yard.landing/2) else { return nil }
            let u=3.57+yard.landing/2-yard.front, v=10.04+yard.width/2
            let bottom=ground.datum(hall.x+u*c+v*s,hall.y+u*s-v*c)
            return base+y+(bottom-base)*(1-y/yard.rise)
        default: preconditionFailure("Unregistered city deck")
        }
    }

    private func museum(_ a: Double,_ b: Double,_ ground: StreetGround) -> Double? {
        let c=cos(0.239), s=sin(0.239)
        let x=(a-167.66)*c-(b+57.6)*s, z=(a-167.66)*s+(b+57.6)*c
        func datum(_ x: Double,_ z: Double) -> Double {
            ground.datum(167.66+x*c+z*s,-57.6-x*s+z*c)
        }
        guard x >= -23.93, x <= 41.13, z >= -3.6 else { return nil }
        let gate=21.42, top=datum(0,gate+0.16)+0.12+1.87
        // Smooth wheel and eye travel between the stair nosings.
        func flight(_ d: Double,_ run: Double,_ steps: Double,_ rise: Double) -> Double? {
            let tread=run/steps, lip=tread/2+0.035
            if d > run+lip { return nil }
            return top-rise/steps*max(0,(d-lip)/tread)
        }
        if x > 23.93 {
            guard abs(z-3.6) <= 1.34 else { return nil }
            let foot=datum(41.13,3.6)+0.12
            return flight(x-(23.93+10.17),4,14,top-foot) ?? foot
        }
        if abs(x) <= 4.37, z >= gate-3.85, let y=flight(z-(gate-3.85),3.85,11,1.87) { return y }
        if z <= gate { return top }
        // The Beaumont footway reaches the court on a skew. Use the
        // actual diagonal of each pair of paving triangles.
        func edge(_ x: Double) -> Double { 23.16-0.016*x }
        guard abs(x) <= 4.6, z <= edge(x) else { return nil }
        let t=(x/9.2+0.5)*8, i=min(floor(t),7), left=i*1.15-4.6, right=left+1.15
        let v=min(t-i,(z-gate)/(edge(right)-gate)), w=(z-gate-v*(edge(right)-gate))/(edge(left)-gate)
        return (top-1.87)*(1-v-w)+v*(datum(right,edge(right))+0.132)+w*(datum(left,edge(left))+0.132)
    }

    private func lamb(_ a: Double,_ b: Double,_ ground: StreetGround) -> Double? {
        let w=hypot(0.9,9.35), e=a-208.42, n=b+281.125
        let x=(0.9*e+9.35*n)/w, d=(9.35*e-0.9*n)/w, edge=0.675-0.145*x
        if d < 0 && -d <= edge {
            if x >= -w/2 && x <= -0.07 { return ground.datum(a,b)+0.111 }
            if x >= 1.20 && x <= 4.43 { return ground.datum(a,b)+0.086+0.034*d/edge }
        }
        if d >= 0 && d <= 10.15 && x >= -w/2 {
            if x <= 1.20 || (x <= 1.451 && (abs(d-5.43) <= 0.625 || abs(d-9.06) <= 0.605)) {
                return ground.datum(208.42,-281.125)+0.15
            }
            if d <= 6.12 && x <= 4.43 { return ground.datum(a,b)+0.044+0.042*max(0,1-d/0.85) }
        }
        if d > 10.15 && d <= 18.55 && x >= -4.30 && x <= 0.34 { return ground.datum(208.42,-281.125)+0.15 }
        var inside=false, prev=lane[lane.count-1]
        for p in lane {
            if (b < p.y) != (b < prev.y) && a < p.x+(prev.x-p.x)*(b-p.y)/(prev.y-p.y) { inside.toggle() }
            prev=p
        }
        return inside ? ground.datum(a,b)+0.044 : nil
    }

    private func eagle(_ a: Double,_ b: Double,_ ground: StreetGround) -> Double? {
        let yaw=atan2(8.47,-1.65), c=cos(yaw), s=sin(yaw)
        let x=c*(a-150.03)-s*(b+262.89), z=s*(a-150.03)+c*(b+262.89)
        func sill() -> Double { ground.datum(150.03-2.98*c,-262.89+2.98*s)+0.19 }
        if z > 0 {
            if z <= 0.34 && abs(x+2.98) <= 0.62 { return sill()-0.095 }
            let edge=3.0044+0.090923*x
            if x <= 0 && x >= -hypot(1.65,8.47) && z <= edge { return ground.datum(a,b)+0.04+0.086*z/edge }
            return nil
        }
        let bar=z < -8.35 ? -3.32+0.16*(z+10.16) : 0.16*z
        if z >= -10.16 && x >= -5.71+0.16*min(0,z+6.35) && x <= bar { return sill() }
        if z >= -6.35 { return x >= -6.81 && x <= -5.71 ? ground.datum(a,b)+0.04 : nil }
        for i in 1..<yardLine.count {
            let p=yardLine[i-1], delta=yardLine[i]-p, offset=SIMD2(a,b)-p
            let f=max(0,min(1,simd_dot(offset,delta)/simd_length_squared(delta)))
            if simd_length_squared(offset-delta*f) <= 0.56*0.56 { return ground.datum(a,b)+0.04 }
        }
        return nil
    }

    private func worcester(_ a: Double,_ b: Double,_ ground: StreetGround) -> Double? {
        let c=cos(0.044), s=sin(0.044), x=c*(a+68.12)-s*(b+2.68), z=s*(a+68.12)+c*(b+2.68)
        func datum(_ x: Double,_ z: Double) -> Double { ground.datum(-68.12+c*x+s*z,-2.68-s*x+c*z) }
        let top=datum(0,0)+0.04
        if x >= -61.1 && x <= -6 && z >= -20 && z <= -17 || x >= -6 && x < 0 && z >= -20 && z <= 16.72 { return top }
        let fan=(hypot(-6-x,z-15.28)-1.86)/2.5, v=(z+17)/6.2
        if x <= -6 && z >= 15.28 && fan < 0 { return top }
        if v >= 0 && v <= 1 && abs(x+33.55) <= 1.74+1.59*v*v {
            return top+min(9,floor(v*10))/10*(datum(-33.55,-10.8)+0.052-top)
        }
        if fan >= 0 && fan <= 1 && x <= -6 && z >= 15.28 {
            return top+min(5,floor(fan*6))/6*(datum(-7,19.64)+0.052-top)
        }
        let south=(z-16.715)/1.53
        if south >= 0 && south <= 1 && abs(x+3.35) <= 2.135 {
            return top+(1+min(2,floor(south*3)))/4*(datum(-3,19.26)+0.052-top)
        }
        if v >= 0 && v <= 1 && x >= -60 && x <= -6-4.36*v {
            let y=top+v*(datum(x,-10.8)+0.052-top)
            if x >= -57 { return y }
            return y+(datum(x,-17+6.2*v)+0.052-y)*min(1,(-57-x)/3)
        }
        let u=(-6-x)/4.36
        if u >= 0 && u <= 1 && z >= -17+6.2*u && z <= 15.28 { return top+u*(datum(-10.36,z)+0.052-top) }
        return nil
    }
}
