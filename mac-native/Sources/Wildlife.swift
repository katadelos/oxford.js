import Foundation
import simd

private let circle = Double.pi*2

struct WildlifePose {
    let model: Int
    var startPhase: Float?
    var point: SIMD3<Float>
    var angle: simd_quatf
    let scale: Float
    var phase: Float

    init(_ model: Int,_ p: SIMD3<Double>,_ yaw: Double,_ scale: Double,_ phase: Double,
         pitch: Double = 0, roll: Double = 0) {
        self.model = model
        point = SIMD3<Float>(p)
        angle = yAxis(Float(yaw))*xAxis(Float(pitch))*zAxis(Float(roll))
        self.scale = Float(scale)
        self.phase = Float(phase)
    }
}

// A perch is a pair of safe endpoints. Cats and the bird share its
// departure time, even while the viewer is looking in another direction.
final class Perch {
    let a, b: SIMD3<Double>
    let seed, length, yaw, rise: Double
    let normal: WalkPoint
    let species: Int
    var back: Bool, flying = false
    var depart, rest, alert: Double

    init(_ a: SIMD3<Double>,_ b: SIMD3<Double>,_ seed: Double,_ length: Double,_ yaw: Double,
         time: Double, normal: WalkPoint = .zero, kind: Int = 7, delay: Double? = nil) {
        self.a = a
        self.b = b
        self.seed = seed
        self.length = length
        self.yaw = yaw
        self.normal = normal
        species = kind
        rise = normal == .zero ? 0.38+0.055*length : 1.35
        back = normal == .zero && cos(seed)<0
        depart = time+(delay ?? 24*(1+sin(seed)))
        rest = time-2
        alert = time
    }
}

final class Wildlife {
    // Survey circuits are set out inside each pen or checked against
    // pasture boundaries before export. The pace matches activity/herd.js.
    private struct Circuit: Decodable {
        let x, z, yaw, a, b, lap, start, steps, beat, period, shift, size: Double
        let market: Bool
        let model: Int

        func pose(_ time: Double, _ ground: StreetGround, waiting: Double? = nil) -> WildlifePose {
            let cycle = floor((time+shift)/period)
            let t = (time+shift-cycle*period)/beat
            let weight = max(0, min(t,1,steps+1-t))
            let distance = t<1 ? 0.5*t*t : t<steps ? t-0.5 : steps-0.5*weight*weight
            let turn = circle*(start+0.92*(cycle*steps+distance)/lap)
            let angle = turn+0.5*(a-b)/(a+b)*sin(2*turn)
            let u = a*cos(angle), v = b*sin(angle)
            let px = x+cos(yaw)*u-sin(yaw)*v, pz = z+sin(yaw)*u+cos(yaw)*v
            let heading = yaw+atan2(b*cos(angle),-a*sin(angle))+(lap<0 ? Double.pi : 0)
            let c = cos(heading), s = sin(heading)
            func level(_ u: Double,_ v: Double) -> Double {
                let x = px+size*(c*u-s*v), z = pz+size*(s*u+c*v)
                return market ? ground.height(x,z) : ground.terrain(x,z)
            }
            let slope = (level(0.58,0)-level(-0.58,0))/(1.16*size)
            let bank = (level(0,0.21)-level(0,-0.21))/(0.42*size)
            let at = SIMD3(px,level(0,0),pz)
            let clip: Int, phase: Double
            if let waiting {
                clip = model-1
                phase = 0.5+0.375*sin((waiting+shift)*0.31)
            } else if t>=1 && t<steps {
                clip = model
                phase = distance
            } else {
                // Reserve four frames of the standing clip at each
                // end for gathering or extending all four feet.
                clip = model-(market ? 1 : 2)
                if t<1 { phase = (7+t)/8 }
                else if t<steps+1 { phase = (t-steps)/8 }
                else { phase = 0.125+0.75*(t-steps-1)/(period/beat-steps-1) }
            }
            return WildlifePose(clip,at,-heading,size,phase,pitch:-atan(bank),roll:atan(slope))
        }
    }

    private struct Species {
        let span, speed, beat: Double
        init(_ span: Double,_ speed: Double,_ beat: Double) {
            self.span = span
            self.speed = speed
            self.beat = beat
        }
    }
    // Clip pairs in the atlas are flying and perched forms in this order.
    private static let birds = [Species(0.71,11,5.3),Species(0.94,12,3.8),Species(1.87,10,2.2),
                                Species(0.76,9,5.9),Species(0.94,7,3.6),Species(0.59,8,5),
                                Species(1.82,10,2.8),Species(0.69,10,6.3)]
    private struct Cell {
        let x, z, y, seed, radius: Double
        let water, meadow: Bool
        let kind, count: Int
    }
    private let crowd: Pedestrians, ground: StreetGround, cats: StreetCats
    private var cells: [Int:Cell] = [:]
    private var centre = SIMD2<Int>(repeating:.max)
    private var clearance: [Int:Double] = [:]
    private var walks: [Int:[Int]] = [:]
    private var feeding = [Perch](), ledges = [Perch]()
    private var lastFeed = WalkPoint(repeating:.infinity)
    private var time = 0.0
    private var eye = SIMD3<Double>.zero
    private var poses = [Int:WildlifePose]()
    private let herd: [Circuit]
    private var delays: [Double]
    private var nearby = [WildlifePose]()

    init(_ crowd: Pedestrians, directory: URL) throws {
        let data = try Data(contentsOf:directory.appendingPathComponent("herd.json"))
        herd = try JSONDecoder().decode([Circuit].self,from:data)
        delays = Array(repeating:0,count:herd.count)
        self.crowd = crowd
        ground = crowd.ground
        cats = StreetCats(crowd:crowd)
        for (i,node) in crowd.network.nodes.enumerated() where node.kind == .street || node.kind == .walk {
            let p = node.point
            walks[Int(floor(p.x/40))+65536*Int(floor(p.y/40)),default:[]].append(i)
        }
    }

    func clearOfCattle(_ x: Double,_ z: Double) -> Bool {
        for cow in nearby {
            let d = SIMD3(Float(x)-cow.point.x,0,Float(z)-cow.point.z)
            let local = cow.angle.inverse.act(d)
            if abs(local.x-0.134*cow.scale)<1.045*cow.scale+0.23 &&
                abs(local.z)<0.356*cow.scale+0.23 { return false }
        }
        return true
    }

    private func graze(_ seconds: Double) {
        nearby.removeAll(keepingCapacity:true)
        for (i,route) in herd.enumerated() {
            let dx = route.x-eye.x, dz = route.z-eye.z
            guard dx*dx+dz*dz<160*160 else { continue }
            var cow = route.pose(time-delays[i],ground)
            let delta = SIMD3<Float>(eye)-cow.point
            if !route.market && delta.y<2.5 && delta.x*delta.x+delta.z*delta.z<1.92*1.92 &&
                cow.angle.inverse.act(delta).x>0 {
                delays[i] += seconds
                cow = route.pose(time-delays[i],ground,waiting:time)
            }
            if simd_length_squared(delta)<36*36 { nearby.append(cow) }
            poses[Int.min+i] = cow
        }
    }

    private func populate(_ eye: WalkPoint) {
        let next = SIMD2(Int(floor(eye.x/34+0.5)),Int(floor(eye.y/34+0.5)))
        guard next != centre else { return }
        centre = next
        var local: [Int:Cell] = [:]
        local.reserveCapacity(289)
        for j in next.y-8...next.y+8 {
            for i in next.x-8...next.x+8 {
                let key = i+65536*j
                if let known = cells[key] { local[key] = known; continue }
                var state = (UInt32(truncatingIfNeeded:i) &* 1597334677) ^ (UInt32(truncatingIfNeeded:j) &* 3812015801) ^ 1937
                func random() -> Double {
                    state = state &* 1664525 &+ 1013904223
                    return Double(state)/4294967296
                }
                let x=(Double(i)+random()*0.55-0.275)*34, z=(Double(j)+random()*0.55-0.275)*34
                let survey=StreetGround.grid(x,z), a=survey.x, b=survey.y
                let water = ground.waterside(a,b)
                let open = a < -900 || b < -1900 || b>2150 || a>2260 ||
                    (a>584 && a<1050 && b>650 && b<1030) || (a>444 && a<1090 && b < -495) ||
                    (a>1260 && b < -820) || (a < -390 && b>960)
                let seed=random()*circle, radius=15+random()*14, r=random()
                var kind = water ? 2 : r<0.115 ? 6 : r<0.27 && open ? 3 : r<0.48 ? 5 : open ? 1 : 0
                var count = 1
                if open && !water && j%4==0 && i%4==0 && ground.pasture(WalkPoint(x,z)) {
                    kind = 1
                    count = 7+Int(7*random())
                } else if (kind==1 || kind==0 || kind==5) && random()<0.32 { count = 2 }
                local[key] = Cell(x:x,z:z,y:ground.terrain(x,z),seed:seed,radius:radius,
                                  water:water,meadow:open,kind:kind,count:count)
            }
        }
        cells = local
    }

    private func above(_ p: SIMD3<Double>,_ roofs: Roofs) -> Double {
        let x = p.x/8, z = p.z/8, i = Int(floor(x)), j = Int(floor(z)), s = x-floor(x), t = z-floor(z)
        func top(_ a: Int,_ b: Int) -> Double {
            let key = a+65536*b
            if let h = clearance[key] { return max(h,p.y) }
            let h = Double(roofs.roof(Float(a*8),Float(b*8)))+2
            if clearance.count >= 1024 { clearance.removeAll(keepingCapacity:true) }
            clearance[key] = h
            return max(h,p.y)
        }
        let north=top(i,j)*(1-s)+top(i+1,j)*s, south=top(i,j+1)*(1-s)+top(i+1,j+1)*s
        return max(north*(1-t)+south*t,Double(roofs.roof(Float(p.x),Float(p.z)))+2)
    }

    private func pose(_ id: Int,_ kind: Int,_ p: SIMD3<Double>,_ phase: Double,_ yaw: Double,
                      _ pitch: Double,_ roll: Double,_ strength: Double,_ fold: Double = 0) {
        let bird = Self.birds[kind]
        let span = bird.span*(1+0.047*cos(phase))
        let pixel = simd_distance(eye,p)*(2*tan(41*Double.pi/180)/1080)
        let size = min(span*1.55,max(span,pixel*(6+5*fold)))
        var at = p
        if fold>0 {
            let reach=fold*size*(0.132*sin(pitch)-0.018*(1-cos(pitch)))
            at.x += sin(yaw)*reach
            at.z += cos(yaw)*reach
            at.y += fold*(size*(0.132*cos(pitch)-0.018*sin(pitch))-0.133*bird.span)
        }
        let beat = time*bird.beat*(1+0.044*sin(phase))+phase/circle
        poses[id] = WildlifePose(kind*2+(fold>0.52 ? 1 : 0),at,yaw,size,
                                 strength<0.15 ? 0.5 : beat,pitch:pitch,roll:roll)
    }

    private func fly(_ key: Int,_ cell: Cell,_ roofs: Roofs?) {
        let seed = cell.seed
        if crowd.night && seed>2.8 && !cell.water { return }
        let kind = !cell.water && (crowd.night || (crowd.day==4 && seed<1.05)) ? 4 : cell.kind
        let radius = kind==6 ? cell.radius*1.7 : cell.radius
        if hypot(cell.x-eye.x,cell.z-eye.z)>190+radius { return }
        let altitude = kind==6 ? 45 : cell.meadow || cell.water ? 10+seed : 18+seed*1.7
        if abs(eye.y-cell.y-altitude)>220 { return }
        let count = kind==4 ? 1 : cell.count, direction = sin(3*seed)<0 ? -1.0 : 1.0
        let speed=Self.birds[kind].speed*(1+0.12*cos(seed))
        for i in 0..<count {
            let phase=seed+2.4*Double(i), lap=(time*speed-Double(i)*1.43)/radius
            let hover=kind==3 ? cos(lap*2) : 0
            let u=direction*(lap-(kind==3 ? 0.5*sin(2*lap) : 0))+seed*3
            let spread = count>1 ? 5.0 : 1.0
            let r=radius+spread*(sin(phase)*0.8+0.4*sin(time*0.68+phase))
            let dx=r*cos(u), dz=r*0.73*sin(u)
            let x=cell.x+dx*cos(seed)-dz*sin(seed), z=cell.z+dx*sin(seed)+dz*cos(seed)
            let floor=max(ground.terrain(x,z)+5,cell.y+altitude+2*sin(u*2+seed)+spread*0.48*cos(phase+time*0.44))
            var p = SIMD3(x,floor,z)
            let d = simd_distance_squared(eye,p)
            if d>190*190 { continue }
            if let roofs, d<100*100 { p.y = above(p,roofs) }
            let yaw = atan2(-direction*sin(u),direction*0.73*cos(u))-seed
            let roll = direction*atan(speed*speed/(9.81*r))
            let strength=walkEase(sin(0.98*time+phase)+1.2*hover,kind==6 ? 0.86 : -0.8,kind==6 ? 1 : -0.08)
            pose(key*16+i,kind,p,phase,yaw,-0.14*max(0,hover)-0.07*cos(u*2+seed),roll,strength)
        }
    }

    private func boats() {
        for route in ground.punts {
            for i in 0..<route.count {
                let id = route.first+i, period = 3.8+0.17*Double(id%5), t = time+Double(id)*1.73
                let phase = (t/period).truncatingRemainder(dividingBy:1)
                let distance = Double(i)*route.length/Double(route.count)+route.speed*(t-0.026*period*sin(circle*phase))
                let p = ground.puntPoint(route,distance)
                if simd_distance_squared(p,eye)>340*340 { continue }
                let axis = ground.puntPoint(route,distance+2.8)-ground.puntPoint(route,distance-2.8)
                poses[Int.max-id] = WildlifePose(32+id,p,atan2(axis.x,axis.z),1,phase)
            }
        }
    }

    private func sites(_ point: WalkPoint) {
        guard simd_distance(point,lastFeed)>=12 else { return }
        lastFeed = point
        var known: [Double:Perch] = [:]
        for p in feeding+ledges { known[p.seed] = p }
        ledges.removeAll(keepingCapacity:true)
        feeding.removeAll(keepingCapacity:true)
        let graph = crowd.network
        for row in ground.perches {
            let a=WalkPoint(row[0],row[1]), b=WalkPoint(row[2],row[3])
            if simd_distance(point,a)>100 { continue }
            let n = -simd_normalize((b-a).walkRight), y = ground.schoolLevel+row[4]
            ledges.append(known[row[5]] ?? Perch(SIMD3(a.x,y,a.y),SIMD3(b.x,y,b.y),row[5],row[8],
                            n.walkBearing,time:time,normal:n,kind:Int(row[6]),delay:row[7]))
        }
        var requireFlag = false
        func start(_ p: WalkPoint,_ end: WalkPoint,_ offset: Double,_ seed: Double) {
            if let previous = known[seed] { feeding.append(previous); return }
            let length=(end-p).walkLength, axis=(end-p)/length
            let trim=0.46+0.19*sin(seed), distance=length-2*trim
            let first=p+axis.walkRight*offset+axis*trim, last=first+axis*distance
            let count=Int(ceil(distance/0.2))
            for i in 0...count {
                let v=first+axis*(distance*Double(i)/Double(count))
                if ground.margin(v)<0.55 || !crowd.clear(v) || !crowd.rail.clear(v.x,v.y) { return }
                if requireFlag && ground.pavement(v.x,v.y,0.25)==0 { return }
            }
            let a=SIMD3(first.x,ground.height(first.x,first.y),first.y)
            let b=SIMD3(last.x,ground.height(last.x,last.y),last.y)
            feeding.append(Perch(a,b,seed,distance,axis.walkBearing,time:time))
        }
        for j in Int(floor((point.y-55)/40))...Int(floor((point.y+55)/40)) {
            for i in Int(floor((point.x-55)/40))...Int(floor((point.x+55)/40)) {
                guard let ids = walks[i+j*65536] else { continue }
                var best = -Double.infinity, pair: (WalkNode,WalkPoint)?
                for id in ids {
                    let node = graph.nodes[id], p = node.point
                    let score = sin(3.7*p.x+2.3*p.y)
                    if score<=best { continue }
                    var next = node.first
                    while next>=0 {
                        let link = graph.links[next]
                        if link.to>id && graph.nodes[link.to].kind==node.kind &&
                           link.exposure==0 && link.length>=3.6 && link.length<8 {
                            pair = (node,graph.nodes[link.to].point)
                            best = score
                            break
                        }
                        next = link.next
                    }
                }
                guard let (node,end) = pair, simd_distance(node.point,point)<=55 else { continue }
                requireFlag = node.kind == .street
                let p=node.point, seed=p.x+3*p.y
                start(p,end,0.27,seed)
                if cos(seed)>0 { start(p,end,-0.31,seed+2.4) }
            }
        }
    }

    private func perch(_ pair: Perch) {
        let ground = pair.normal == .zero
        guard simd_distance(eye,pair.a)<(ground ? 42 : 48) else { return }
        let species=pair.species, bird=Self.birds[species], seed=pair.seed
        let resting=crowd.night && species != 4, duration=pair.length/bird.speed+0.45
        if pair.flying && time>=pair.depart+duration {
            pair.flying = false
            pair.back.toggle()
            pair.rest = time
            pair.alert = time+(species==7 ? 6 : 1.1)
            pair.depart = time+(species==7 ? 20 : 3)+(species==7 ? 12 : 2.6)*(1+sin(seed+time))
        }
        let start = pair.back ? pair.b : pair.a, end = pair.back ? pair.a : pair.b
        if !pair.flying {
            if resting { pair.depart = time+3 }
            let startled = time>=pair.alert && (simd_distance(eye,start)<(species==7 ? 2.6 : 4) ||
                crowd.disturbance(start.x,start.y,start.z) || (ground && cats.startles(start)))
            if time>=pair.depart || startled {
                let line = WalkPoint(end.x-start.x,end.z-start.z), delta = WalkPoint(eye.x-start.x,eye.z-start.z)
                let t = min(1,simd_dot(line,delta)/simd_length_squared(line))
                let blocked = t>0 && (delta-line*t).walkSquared<9
                if ground && (blocked || crowd.disturbance(end.x,end.y,end.z) || cats.startles(end)) {
                    pair.depart = time+2
                    pair.alert = pair.depart
                } else {
                    pair.flying = true
                    pair.depart = time
                }
            }
        }
        let t = pair.flying ? max(0,min(1,(time-pair.depart)/duration)) : 0
        let lift=4*t*(1-t), fold=1-walkEase(lift,0,0.48)
        var at=start+(end-start)*(t*t*(3-2*t))
        at.y += 0.133*bird.span+pair.rise*lift
        var turn = (pair.back ? 0 : Double.pi)+Double.pi*walkEase(time-pair.rest,0.24,1)
        if !ground {
            at.x += pair.normal.x*3*lift
            at.z += pair.normal.y*3*lift
            turn = (pair.back ? -1.0 : 1.0)*Double.pi*t*(1-fold)
        }
        let swivel = resting ? 0.08*sin(time*0.5+seed) : 0.43*sin(time*0.9+seed)+0.21*sin(time*2.9+seed)
        let pitch = ground ? -0.408+0.708*pow(max(0,sin(time*3.8+seed)),6) : -0.47
        let id = Int(bitPattern:ObjectIdentifier(pair))
        pose(id,species,at,seed,pair.yaw+turn+fold*swivel,pitch*fold-0.38*(1-2*t)*(1-fold),0,1-fold,fold)
    }

    func advance(_ seconds: Double, eye: SIMD3<Double>, roofs: Roofs?) -> [Int:WildlifePose] {
        self.eye = eye
        time += seconds
        poses.removeAll(keepingCapacity:true)
        let here=WalkPoint(eye.x,eye.z), low=eye.y-ground.terrain(eye.x,eye.z)<100
        if low { sites(here) }
        cats.update(seconds,time:time,eye:eye,low:low,pigeons:low && !crowd.night ? feeding : []) { id,pose in
            poses[Int.min/2+id] = pose
        }
        if low {
            for p in ledges { perch(p) }
            if !crowd.night { for p in feeding { perch(p) } }
        }
        graze(seconds)
        populate(here)
        for (key,cell) in cells { fly(key,cell,roofs) }
        boats()
        return poses
    }
}
