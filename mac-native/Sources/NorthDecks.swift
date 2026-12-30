import Foundation

// Walkable surfaces in the northern survey. Each query is made in the
// registered order of survey/crossings.js, with a,b in survey metres.
struct NorthDecks: Decodable {
    private struct Village: Decodable {
        let a,b,c,s,base: Double
        let platforms: [SIMD4<Double>]
    }
    private struct Span: Decodable {
        // r includes both the crown and its approach on one side.
        let a,b,c,s,r,w,top,flat: Double
        func local(_ x: Double, _ z: Double) -> (Double,Double) {
            let u = x-a, v = z-b
            return (u*c+v*s,v*c-u*s)
        }
        func bank(_ x: Double, _ ground: StreetGround) -> Double {
            let end = x<0 ? -r : r
            return ground.datum(a+c*end,b+s*end)
        }
    }
    private struct Burford: Decodable {
        let a,b,c,s,half,w,landing,top: Double
        let ends,banks: SIMD2<Double>
    }
    private struct Mill: Decodable {
        let a,b,c,s,width,depth,level: Double
        let doors: [SIMD3<Double>]
    }
    private struct Stair: Decodable { let side,z,w,landing,rise,step,end,tread,lip: Double }
    private let villages: [Village], windrush, minster, duck: [Span]
    private let burford: [Burford], crawley: [Mill]
    private let hill: [SIMD3<Double>], yard: [SIMD4<Double>], stairs: [Stair]
    private let wolvercot, fields, kidlington, sparsey: [Span], lockBank: Double

    private func local(_ u: Double, _ v: Double, _ yaw: Double) -> (Double,Double) {
        let c = cos(yaw), s = sin(yaw)
        return (u*c+v*s,v*c-u*s)
    }

    // The caller has already tested each sampler's survey envelope. The
    // web uses the raw terrain even when a pavement has already been added.
    func level(_ id: Int, _ a: Double, _ b: Double, _ h: Double, ground: StreetGround) -> Double? {
        switch id {
        case 0:
            for p in villages where abs(a-p.a)<=72 && abs(b-p.b)<=50 {
                let x = (a-p.a)*p.c+(b-p.b)*p.s, z = (b-p.b)*p.c-(a-p.a)*p.s
                for q in p.platforms where x>=q.x-7 && x<=q.y+7 && (z-q.z)*(z-q.w)<=0 {
                    return p.base+1.12*max(0,1+min(x-q.x,q.y-x,0)/7)
                }
            }
        case 1:
            for p in windrush {
                let (x,z) = p.local(a,b)
                if abs(x)>p.r || abs(z)>p.w { continue }
                if abs(x)<=p.flat { return p.top }
                return p.top+(abs(x)-p.flat)/(p.r-p.flat)*(p.bank(x,ground)+0.058-p.top)
            }
        case 2:
            for (i,p) in burford.enumerated() {
                let x = (a-p.a)*p.c+(b-p.b)*p.s, z = (b-p.b)*p.c-(a-p.a)*p.s
                if abs(x)>p.half+p.landing || abs(z)>p.w/2 { continue }
                let side = x<0 ? 0 : 1, end = p.ends[side]
                if p.landing>0 && abs(x)>p.half {
                    return end+(p.banks[side]-end)*(abs(x)-p.half)/p.landing
                }
                let t = abs(x)/p.half
                return p.top+(end-p.top)*(i==0 ? pow(t,1.72) : max(0,2*t-1))
            }
        case 3:
            // The wings of the stone bridge flare near the banks. The two
            // timber bridges east of the Hall have a constant width.
            for (i,p) in minster.enumerated() {
                let (x,z) = p.local(a,b)
                if abs(x)>p.r { continue }
                let ramp = max(0,abs(x)-p.flat)
                if abs(z)>=p.w+(i==0 ? 1.08*ramp/(p.r-p.flat) : 0) { continue }
                let rise = i==0 ? 2.42-0.026*min(12,max(-10,x))-0.023*min(8.5,max(0,-10-x)) : 1
                let top = p.top+rise
                if ramp==0 { return top }
                return top+ramp/(p.r-p.flat)*(p.bank(x,ground)+0.044-top)
            }
        case 4: return crawleyLevel(a,b,ground)
        case 5:
            let (x,z) = local(a+15917,b+2359,1.23)
            if abs(x)<=73 && abs(z)<=3.93 {
                return 20.94+(ground.duckRoadEnds[x<0 ? 0 : 1]-20.94)*max(0,(abs(x)-7)/66)
            }
        case 6:
            for (i,p) in duck.enumerated() {
                let (x,z) = p.local(a,b)
                if abs(x)<=p.r && abs(z)<p.w {
                    let end = ground.duckSpans[i][x>0 ? 1 : 0]
                    return p.top+max(0,(abs(x)-p.r+4.6)/4.6)*(end-p.top)
                }
            }
            let u = a+14891.7, v = b+845.5
            if abs(u)>12 || abs(v)>4 { return nil }
            let (x,z) = local(u,v,-atan(0.24))
            if abs(x)<=10.9 && abs(z)<=0.97 {
                let sill = ground.duckMill[0], end = ground.duckMill[x>0 ? 2 : 1]
                return max(ground.datum(a,b),sill+max(0,(abs(x)-6.5)/4.4)*(end-sill))
            }
        case 7: return market(a,b,ground)
        case 8: return station(a,b,ground)
        case 9:
            let (x,z) = local(a+15236.6,b+3689.8,-0.956)
            let frontage = x>=5.15 ? 6.77054+(x-5.1478)*0.52132/7.98233 : 5.655
            if abs(x)<=15 && z >= -5.655 && z<=frontage {
                let top = 18.10+(ground.witneyEnds[x>0 ? 1 : 0]-18.10)*pow(abs(x)/15,1.6)
                return top+(abs(z)>3.92 ? 0.085 : 0)
            }
        case 10:
            let (x,z) = local(a+6891,b+9577.5,-0.567)
            for p in stairs where abs(x)<=p.w/2 {
                let run = (z-p.z)*p.side
                if run >= -p.landing && run<=p.end+p.lip {
                    return 33+(p.rise-p.step*max(0,(run-p.lip)/p.tread))
                }
            }
        case 11:
            let (x,z) = local(a+7109,b+9916,1.004)
            if abs(x)>60 || abs(z)>5.86 { return nil }
            var prev = Self.grandBridge[0]
            for next in Self.grandBridge.dropFirst() {
                if x<=next.x {
                    let top = prev.y+(x-prev.x)*(next.y-prev.y)/(next.x-prev.x)
                    return max(top,ground.datum(a,b))
                }
                prev = next
            }
        case 12:
            let x = a+2544, z = b+2757, length = hypot(-3.0,31.0)
            if abs(x)>4 || abs(z)>32 || abs(x*31+z*3)>0.88*length { return nil }
            let t = (z*31-x*3)/(length*length)
            if t>=0 && t<=1 {
                let start = ground.datum(-2544,-2757), end = ground.datum(-2547,-2726)
                return max(start+(end-start)*t+0.058+1.25*t*(1-t),ground.datum(a,b))
            }
        case 13: return wolvercotLevel(a,b,ground)
        case 14:
            let field = a>825 && a<1310 && b < -5370 && b > -5570
            for p in field ? sparsey : kidlington {
                let pad = field ? 1.0 : 5.0
                if abs(a-p.a)>p.r+pad || abs(b-p.b)>p.r+pad { continue }
                let (x,z) = p.local(a,b)
                if abs(x)>p.r || abs(z)>p.w { continue }
                let t = max(0,(abs(x)-p.flat)/(field ? p.r-p.flat : 0.4*p.r))
                let top = t>0 ? p.top+t*(p.bank(x,ground)+0.04-p.top) : p.top
                return max(top,ground.datum(a,b))
            }
        case 15:
            let z = b+8349, x = a+2678.5-z*0.025
            if abs(x)>16 || abs(z)>98 { return nil }
            if abs(z)<1.06 && abs(x)<9.5 { return 2.9+4.65 }
            let run = x<0 ? -z : z
            if abs(abs(x)-8.5)<1.05 && run>=1 && run<10 { return 2.9+4.65*(10-run)/9 }
            if abs(x)<3.59 || abs(x)>(x<0 ? 12.6 : 9.75) { return nil }
            let ramp = min(1,1+min(z+39,83-z)/6)
            if ramp>0 { return 2.9-1.21*(1-ramp) }
        case 16:
            if abs(a+2979)<24 && abs(b+8917)<13 {
                let (x,z) = local(a+2979,b+8917,-0.45)
                if abs(x)<=23 && abs(z)<=1.42 {
                    let end = ground.sparrowgapBanks[x>0 ? 1 : 0], t = abs(x)/23
                    return max(3.52+(end-3.52)*t*t*(3-2*t),ground.datum(a,b))
                }
            }
            if abs(a+2726)>10 || abs(b+9444)>10 { return nil }
            let (x,z) = local(a+2726,b+9444,0.72)
            if abs(x)<=9.2 && abs(z)<=1.65 {
                let end = ground.thruppEnds[x>0 ? 1 : 0]
                return max(1.23+(end-1.23)*max(0,abs(x)-3.2)/6,ground.datum(a,b))
            }
        case 17:
            if abs(a+522)>21 || abs(b+1403.4)>7 { return nil }
            let (x,z) = local(a+522,b+1403.4,-0.199)
            if abs(x)<=20 && abs(z)<=2.69 {
                let u = abs(x), t = (u-6)/14
                let crown = u<6 ? -3.21-0.014*u*u : (1-t)*(-3.21-0.504)+t*ground.aristotleEnds[x>0 ? 1 : 0]
                return max(crown,ground.datum(a,b))
            }
        default: return nil
        }
        return nil
    }

    private static let grandBridge: [SIMD2<Double>] = [
        [-60,22.93],[-45,23.14],[-25,23.78],[-6,24.52],[0,24.46],
        [16,23.92],[37,23.36],[49,23.21],[60,23.16]
    ]

    private func crawleyLevel(_ a: Double, _ b: Double, _ ground: StreetGround) -> Double? {
        func mill(_ p: Mill) -> Double? {
            let x = (a-p.a)*p.c+(b-p.b)*p.s, z = (b-p.b)*p.c-(a-p.a)*p.s
            if abs(x)>p.width/2 || z < -p.depth { return nil }
            if z<=0 { return p.level }
            // Carry the foot of the apron clear of the highest of its two
            // corners and centre, as on the mill's own threshold survey.
            for door in p.doors where abs(x-door.x)<=door.y/2+0.12 && z<=door.z {
                func at(_ u: Double) -> Double {
                    ground.datum(p.a+p.c*u-p.s*door.z,p.b+p.s*u+p.c*door.z)
                }
                let toe = max(at(door.x-door.y/2),at(door.x),at(door.x+door.y/2))+0.045
                return p.level+(toe-p.level)*z/door.z
            }
            return nil
        }
        if a < -17123 && a > -17161 && b < -5213 && b > -5265 { return mill(crawley[0]) }
        if a < -16738 && a > -16813 && b < -4480 && b > -4550 { return mill(crawley[1]) }
        if a < -17108 && a > -17126 && b < -5650 && b > -5669 {
            let (x,z) = local(a+17119.33,b+5654.17,0.383)
            if abs(x)>6.74/2 || z < -11.41 || z>2.7 || (z>0 && abs(x)>0.92) { return nil }
            let c = cos(0.383), s = sin(0.383)
            func at(_ u: Double, _ v: Double) -> Double {
                ground.datum(-17119.33+c*u-s*v,-5654.17+s*u+c*v)
            }
            let floor = max(at(0,0),at(-3,-11),at(3,-11),at(3,0),at(-3,0))+0.09
            return z<=0 ? floor : floor+(at(0,2.7)+0.04-floor)*z/2.7
        }
        let (x,z) = local(a+17037.5,b+5272.8,-1.104)
        if abs(x)>19 || abs(z)>2.92 { return nil }
        let t = abs(x)/19, end = ground.crawleyEnds[x>0 ? 1 : 0]
        return 22.81+(end-22.81)*t*(0.59+0.41*(2-t))-0.012*x*(1-t)
    }

    // The upper pavement follows the individual shops, including the
    // canted returns. Retain the break in the bank at the six risers.
    private func frontage(_ b: Double) -> Double {
        if b < -3224.5 { return -15429.42 }
        if b < -3220.5 { return -15428.72 }
        if b < -3214 { return -15429.2 }
        if b < -3210 { return -15429.15 }
        if b < -3207 { return -15429.3 }
        if b < -3180 { return -15429.97 }
        if b < -3164.5 { return -15429.55+0.046*(b+3180) }
        if b < -3164 { return -15429.09 }
        if b < -3155 { return -15429.5 }
        if b < -3147 { return -15427.89 }
        if b < -3136 { return -15427.89-0.059*(b+3147) }
        if b < -3131.5 { return -15428.58+0.054*(b+3136) }
        return -15427.31+0.052*(b+3131.5)
    }

    private func market(_ a: Double, _ b: Double, _ ground: StreetGround) -> Double? {
        let centre = (-15580.27-15572.04)/2, chapel = (-3080.37-3080.32)/2
        if abs(a-centre)<1.1 && abs(b-chapel)<1.5 {
            let bearing = atan2(-3080.32+3080.37,-15572.04+15580.27)
            let (x,d) = local(a-centre,b-chapel,bearing)
            if abs(x)<=1.02 && d>=0 && d<4*0.36 {
                return ground.datum(centre,chapel)+0.134*min(3,4-floor(d/0.36))
            }
        }
        if b < -3230 || b > -3130 { return nil }
        let edge = -15419.57-0.02125*(b+3220), d = edge-a
        if d<0 || d>edge-frontage(b) { return nil }
        var j = 1
        while j<hill.count-1 && b>hill[j].x { j += 1 }
        let p = hill[j-1], q = hill[j]
        let drop = p.z+(q.z-p.z)*(b-p.x)/(q.x-p.x)
        let low = ground.datum(edge,b)+0.09, top = low+drop
        let sill = ground.datum(edge-9,b)+0.07
        if abs(b+3185)<1 && d<1.75 {
            return low+(top+(sill-top)*1.75/9-low)*ceil(6*d/1.75)/6
        }
        let base = ground.datum(edge-d,b)+0.055
        let y = top+(sill-top)*min(1,d/9)
        return base+max(0,y-base)*min(1,(b+3230)/4,(-3130-b)/4)
    }

    private func station(_ a: Double, _ b: Double, _ ground: StreetGround) -> Double? {
        if a > -15224 && a < -15177 && b > -2536 && b < -2490 {
            for p in yard {
                let lateral = (b-p.y)*p.z-(a-p.x)*p.w
                if abs(lateral)<4 && abs((a-p.x)*p.z+(b-p.y)*p.w)<7.6 {
                    let rail = 14.75+max(0,-b-2450)*0.008
                    return rail+0.304-max(0,abs(lateral)-1.38)*0.113
                }
            }
        }
        if a < -16940 {
            let angle = atan(0.83), (x,z) = local(a+17037,b+1721,angle)
            if x < -60 || x>100 || abs(z)>3.7 { return nil }
            if abs(x)<=7 { return 22.08 }
            let end = x<0 ? -60.0 : 100.0
            let toe = ground.datum(-17037+cos(angle)*end,-1721+sin(angle)*end)+0.04
            return 22.08+(toe-22.08)*(abs(x)-7)/(abs(end)-7)
        }
        if a > -15415-3 && a < -15415+99 && abs(b+2385)<24 {
            let (x,z) = local(a+15415,b+2385,0.114), stair = -z-13.74
            if abs(x-16.25)<1.25 && stair>=0 && stair<2.31 { return 14.75+(7-floor(stair/0.33))*0.175 }
            if x > -0.5 && x<94.5 && abs(z)>=3.72 && z >= -9.77 && z<=7.92 { return 14.75+1.2 }
        }
        let u = a+15429, v = b+2386.6
        if abs(u)>35 || abs(v)>78 { return nil }
        let (x,z) = local(u,v,1.94)
        if abs(x)>75 || abs(z)>4.56 { return nil }
        if abs(x)<=8 { return 20.51 }
        let end = x<0 ? -75.0 : 75.0
        let toe = ground.datum(-15429+end*cos(1.94),-2386.6+end*sin(1.94))+0.04
        return 20.51+(toe-20.51)*(abs(x)-8)/67
    }

    private func wolvercotLevel(_ a: Double, _ b: Double, _ ground: StreetGround) -> Double? {
        if b < -4180 {
            for p in fields where abs(a-p.a)<=6 && abs(b-p.b)<=6 {
                let (x,z) = p.local(a,b)
                if abs(z)>p.w || abs(x)>p.r { continue }
                if abs(x)<=p.flat { return p.top }
                return p.top+(p.bank(x,ground)+0.052-p.top)*(abs(x)-p.flat)/1.65
            }
            return nil
        }
        let u = a+1716, v = b+3372.5, across = abs(v*0.643-u*0.766)
        if abs(u*0.643+v*0.766)<44.5 && across>7.46 && across<11.38 { return -3.425 }
        if a < -3380 || a > -1195 || b < -3730 || b > -2240 { return nil }
        for (i,p) in wolvercot.enumerated() {
            if abs(a-p.a)>p.r+6 || abs(b-p.b)>p.r+6 { continue }
            let (x,z) = p.local(a,b)
            if abs(x)<=p.r && abs(z)<=p.w {
                let t = max(0,(abs(x)-p.flat)/(p.r-p.flat)), h = ground.datum(a,b)
                if t==0 { return max(h,p.top) }
                let ramp = t<0.2 ? 2.5*t*t : t>0.8 ? 0.8-2.5*(1-t)*(1-t) : t-0.1
                return max(h,p.top+(p.bank(x,ground)+0.047-p.top)*ramp/0.8)
            }
            // Adjoining the railway bridge, one flight lands on the lock
            // and the other on the lower towing bank.
            if i==0 && x>=3.17 && x<21 {
                if x<=17.51 && abs(z)<6.12 {
                    let bank = z<0 ? lockBank : ground.datum(-1640.6,-3338)+0.044
                    return p.top+(bank-p.top)*max(0,min(1,(x-5.58)/(16.5-5.58)))
                }
                if z < -4.65 && z > -10.1 && abs((x-16.5)*0.81+(z+4.95)*0.59)<1.05 { return lockBank }
            }
        }
        return nil
    }
}
