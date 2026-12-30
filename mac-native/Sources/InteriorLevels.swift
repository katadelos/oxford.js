import Foundation

// Floor queries in the street queue use world metres at the walker's feet.
// A blocked step retains both position and height. Only .street hands the
// query back to the ordinary gates, traffic and ground checks.
final class InteriorLevels {
    enum Landing: Equatable {
        case street, blocked, floor(Double)
    }

    private struct Frame: Decodable {
        let x, z, c, s: Double
        func local(_ a: Double, _ b: Double) -> (Double, Double) {
            let u = a-x, v = b-z
            return (u*c-v*s, u*s+v*c)
        }
    }
    private struct Block: Decodable {
        let x, z, w, d, c, s: Double
        init(from decoder: Decoder) throws {
            var row = try decoder.unkeyedContainer()
            x = try row.decode(Double.self)
            z = try row.decode(Double.self)
            w = try row.decode(Double.self)
            d = try row.decode(Double.self)
            c = try row.decode(Double.self)
            s = try row.decode(Double.self)
        }
        func contains(_ a: Double, _ b: Double) -> Bool {
            let u = a-x, v = b-z
            return abs(u*c-v*s)<w && abs(u*s+v*c)<d
        }
    }
    private struct Market: Decodable {
        struct Room: Decodable { let x, z, d, half, back: Double }
        let origin: SIMD2<Double>, rooms: [Room]
        let c, s, base, rise, run, count, width, centre: Double
    }
    private struct Camera: Decodable {
        struct Step: Decodable { let a, b, y: Double }
        struct Tread: Decodable { let top, run, spread, bow: Double }
        let frame: Frame
        let main, upper, lower, landing: [Block]
        let stairs, spiral: [Step], treads: [Tread]
    }
    private struct Hall: Decodable {
        struct Floor: Decodable { let workers: [SIMD2<Double>], equipment: [SIMD4<Double>] }
        struct Stair: Decodable { let length, turn, back, centre, side: Double }
        let frame: Frame, width, depth, floor: Double
        let levels: [Floor], stair: Stair
    }
    private struct Plan: Decodable {
        let market: Market, camera: Camera, church, theatre, library: Frame
        let halls: [Hall], millStorey: Double
    }
    private struct Step: Decodable {
        let bounds: SIMD4<Double>, height: Double
        init(from decoder: Decoder) throws {
            var row = try decoder.unkeyedContainer()
            bounds = try SIMD4(row.decode(Double.self),row.decode(Double.self),
                               row.decode(Double.self),row.decode(Double.self))
            height = try row.decode(Double.self)
        }
    }
    private struct Deck: Decodable {
        let bounds: SIMD4<Double>, edges: [SIMD3<Double>], height: Double
        init(from decoder: Decoder) throws {
            var row = try decoder.unkeyedContainer()
            let points = try row.decode([SIMD2<Double>].self)
            guard points.count >= 3 else { throw CocoaError(.fileReadCorruptFile) }
            height = try row.decode(Double.self)+0.57
            var sides = [SIMD3<Double>]()
            var lo = points[0], hi = points[0]
            for (i,p) in points.enumerated() {
                let q = points[(i+1)%points.count]
                sides.append(SIMD3(p.y-q.y,q.x-p.x,p.x*q.y-q.x*p.y))
                lo = SIMD2(min(lo.x,p.x),min(lo.y,p.y))
                hi = SIMD2(max(hi.x,p.x),max(hi.y,p.y))
            }
            bounds = SIMD4(lowHalf:lo,highHalf:hi)
            edges = sides
        }

        func contains(_ u: Double, _ v: Double) -> Bool {
            var left = false, right = false
            for edge in edges {
                let cross = edge.x*u+edge.y*v+edge.z
                if cross < -0.00001 { left = true }
                if cross > 0.00001 { right = true }
                if left && right { return false }
            }
            return true
        }
    }
    private struct Survey: Decodable {
        private struct Valley: Decodable {}
        private enum Keys: CodingKey { case levels }
        struct Oxford: Decodable {
            let librarySteps: [Step], libraryBlocks: [Block], theatreDecks: [Deck]
        }
        let oxford: Oxford
        init(from decoder: Decoder) throws {
            let root = try decoder.container(keyedBy:Keys.self)
            var levels = try root.nestedUnkeyedContainer(forKey:.levels)
            _ = try levels.decode(Valley.self)
            oxford = try levels.decode(Oxford.self)
        }
    }

    // Keep drawing order where stair flights overlap. The library takes
    // the first reachable tread, the theatre the closest (last on ties).
    private struct Cells<T> {
        private var rows = [Int:[T]]()
        init(_ values: [T], bounds: (T) -> SIMD4<Double>) {
            for value in values {
                let b = bounds(value)
                for z in Int(floor(b.y))...Int(floor(b.w)) {
                    for x in Int(floor(b.x))...Int(floor(b.z)) {
                        rows[x+64*z,default:[]].append(value)
                    }
                }
            }
        }
        func at(_ x: Double, _ z: Double) -> [T] {
            rows[Int(floor(x))+64*Int(floor(z))] ?? []
        }
    }
    private let ground: StreetGround, plan: Plan
    private let steps: Cells<Step>, aisles: [Block], decks: Cells<Deck>
    private let gardenTop, gardenFoot, churchBase, cameraBase: Double
    private let millCentre = StreetGround.world(-15565,-3850)

    init(directory: URL, manifest: String, ground: StreetGround) throws {
        self.ground = ground
        let decoder = JSONDecoder()
        let layout = try decoder.decode(Plan.self, from:Data(contentsOf:directory.appendingPathComponent("interiors.json")))
        let oxford = try decoder.decode(Survey.self,from:Data(manifest.utf8)).oxford
        guard !oxford.librarySteps.isEmpty, !oxford.libraryBlocks.isEmpty, !oxford.theatreDecks.isEmpty,
              !layout.halls.isEmpty, layout.halls.allSatisfy({ !$0.levels.isEmpty })
        else { throw CocoaError(.fileReadCorruptFile) }
        plan = layout
        steps = Cells(oxford.librarySteps,bounds:{ $0.bounds })
        aisles = oxford.libraryBlocks
        decks = Cells(oxford.theatreDecks,bounds:{ $0.bounds })
        churchBase = ground.terrain(layout.church.x,layout.church.z)
        cameraBase = ground.terrain(layout.camera.frame.x,layout.camera.frame.z)
        func gardenHeight(_ x: Double, _ z: Double) -> Double {
            let c = cos(0.044), s = sin(0.044)
            let point = StreetGround.world(-68.12+c*x+s*z,-2.68-s*x+c*z)
            return ground.terrain(point.x,point.y)
        }
        gardenTop = gardenHeight(-55+5,20.5)+3.32
        gardenFoot = gardenHeight(-55-5.93,20.5-(-4.8-4.56))
        ground.millClear = { [weak self] a,b in
            guard let self, let floor = self.ground.millDeck(a,b) else { return nil }
            return self.ground.clearSites(a,b) && self.mill(a,b,floor,snap:false) != .blocked
        }
        ground.churchDeck = { [weak self] x,z in
            guard let self, self.nearChurch(x,z) else { return nil }
            let (u,v) = self.plan.church.local(x,z)
            return self.churchDeck(u,v)
        }
    }

    func level(_ x: Double, _ z: Double, _ feet: Double, snap: Bool,
               walkable: (Double,Double) -> Bool, freightClear: (Double,Double) -> Bool) -> Landing {
        let p = StreetGround.grid(x,z)
        if p.x > -132 && p.x < -113 && p.y > 17 && p.y < 34 {
            return garden(p,x,z,feet)
        }
        let market = plan.market.origin
        if abs(x-market.x)<10 && abs(z-market.y)<14 {
            return shops(x,z,feet,snap:snap)
        }
        if abs(x-millCentre.x)<145 && abs(z-millCentre.y)<114 {
            let landing = mill(p.x,p.y,feet,snap:snap)
            if case .floor = landing, !freightClear(x,z) { return .blocked }
            return landing
        }
        if nearChurch(x,z) {
            return stPeter(x,z,feet,walkable:walkable)
        }
        let camera = plan.camera.frame
        if abs(x-camera.x)<16 && z>camera.z-23 && z<camera.z+16 {
            let (u,v) = camera.local(x,z)
            let landing = radcliffe(u,v,feet-cameraBase,limit:snap ? 0.64 : 0.23)
            if case .floor(let y) = landing { return .floor(cameraBase+y) }
            return landing
        }
        let library = plan.library
        if x>library.x-43 && x<library.x+9 && abs(z-library.z)<17 {
            let (u,v) = library.local(x,z)
            return bodleian(u,v,feet,snap:snap)
        }
        let theatre = plan.theatre
        if abs(x-theatre.x)<15 && abs(z-theatre.z)<18 {
            let (u,v) = theatre.local(x,z)
            return sheldonian(u,v,feet,snap:snap)
        }
        return .street
    }
}

private extension InteriorLevels {
    // Worcester's raised garden overlaps the lower passage. The same plan
    // coordinate may be occupied on either level without a snap upstairs.
    func garden(_ p: SIMD2<Double>, _ x: Double, _ z: Double, _ feet: Double) -> Landing {
        let c = cos(0.044), s = sin(0.044), u = p.x+68.12, v = p.y+2.68
        let a = -55-(c*u-s*v), b = 20.5-(s*u+c*v)
        let t = (b+4.8)/(-4.56)
        if t>=0 && t<=1 && abs(a-5.93)<=0.93-0.23 {
            let y = gardenTop+min(18,floor(t*19))/19*(gardenFoot-gardenTop)
            if abs(feet-y)<0.26 { return .floor(y) }
        } else if (abs(a)<=4.77 && b >= -8.35 && b <= -0.45) ||
                  (a>4.77 && a<=6.63 && b >= -4.8 && b <= -0.45) {
            if abs(feet-gardenTop)<0.26 { return .floor(gardenTop) }
        }
        return feet>ground.terrain(x,z)+0.28 ? .blocked : .street
    }

    func shops(_ x: Double, _ z: Double, _ feet: Double, snap: Bool) -> Landing {
        let stair = plan.market, datum = ground.terrain(x,z)
        let y = feet-datum-stair.base, lip = stair.run/2
        for r in stair.rooms {
            let u = r.d*((z-r.z)*stair.c-(x-r.x)*stair.s)
            let v = r.d*((x-r.x)*stair.c+(z-r.z)*stair.s)
            if abs(u)>r.half || v<0 || v>r.back { continue }
            let along = lip-u, across = abs(v-stair.centre)
            if along>=0 && along<stair.run && across<stair.width/2-0.18 {
                let step = (1+floor(along*stair.count/stair.run))*stair.rise/stair.count
                return snap || abs(step-y)<0.25 ? .floor(datum+stair.base+step) : .blocked
            }
            if y>stair.rise-0.25 {
                if abs(u)>r.half-0.34 || v<0.52 || v>r.back-0.76 || (abs(u)<1.13 && v<0.97) { return .blocked }
                if across<stair.width/2+0.19 && u > -lip && u<lip+0.21 { return .blocked }
                return .floor(datum+stair.base+stair.rise)
            }
            if !snap && y>0.25 { return .blocked }
            if across<stair.width/2+0.19 && u > -lip-0.19 && u<lip { return .blocked }
            return .street
        }
        return .street
    }

    // The crypt has its own piers beneath the chancel. At ground level the
    // nave and chapel still consult the street's wall and furniture index.
    func nearChurch(_ x: Double, _ z: Double) -> Bool {
        abs(x-plan.church.x-18)<21 && abs(z-plan.church.z+5)<12
    }

    func stPeter(_ x: Double, _ z: Double, _ feet: Double, walkable: (Double,Double) -> Bool) -> Landing {
        let (u,v) = plan.church.local(x,z)
        let below = feet<churchBase-0.18, crypt = -2.77
        if u>31.87 && u<32.72 && v<=1.75 && v>1.75-16*0.27 && (below || v > -0.36) {
            let step = 1+floor((1.75-v)/0.27)
            let y = churchBase+(0.1+(crypt-0.1)*step/16)
            return abs(feet-y)<0.29 ? .floor(y) : .blocked
        }
        if below {
            if u<25.01 || u>35.94 || v < -7.53 || v > -1.21 || abs(feet-churchBase-crypt)>0.29 { return .blocked }
            let i = roundUpTie((u-24.84)/2.254), dx = abs(u-24.84-i*2.254)
            let dz = min(abs(v+3.08),abs(v+5.66))
            if dx<0.445 && dz<0.445 || dx<0.41 && (v < -7.30 || v > -1.44) { return .blocked }
            return .floor(churchBase+crypt)
        }
        guard let height = churchDeck(u,v) else { return .street }
        return walkable(x,z) ? .floor(height) : .blocked
    }

    func churchDeck(_ u: Double, _ v: Double) -> Double? {
        if u>31.72 && u<32.87 && v>1.75 && v<2.53 { return churchBase+(v<2.148 ? 0.1 : -0.06) }
        if abs(u-10.48)<0.9525 && v>=3.96 && v<4.346 { return churchBase-0.015 }
        if u>8.205 && u<12.755 && v>=0 && v<3.96 { return churchBase+0.12 }
        var height: Double?
        let north = u<6.38 ? -14.81 : u<19.56 ? -12.34 : -14.92
        if u>0 && u<24.34 && v<0 && v > -8.36 || u>0 && u<29.86 && v <= -8.36 && v>north { height = 0.12 }
        if u>=24.34 && u<36.21 && v >= -7.7 && v < -1.03 { height = u<24.61 ? 0.27 : 0.42 }
        if u>27.33 && u<28.68 && v >= -8.92 && v < -7.7 { height = v < -8.528 ? 0.272 : 0.42 }
        return height.map { churchBase+$0 }
    }

    func bodleian(_ a: Double, _ d: Double, _ feet: Double, snap: Bool) -> Landing {
        let tolerance = snap ? 0.78 : 0.24
        if abs(feet-0.46-8)<tolerance {
            let b = abs(d)
            let arts = a >= -4.81 && a<=0.14 && b<13.08
            let hall = a >= -32.1 && a < -6.1 && b<4.54
            let selden = a >= -40.78 && a < -32.96 && b<13.38
            let passage = (a >= -6.1 && a < -4.81 && b<2.27) || (a >= -32.96 && a < -32.1 && b<1.21)
            if (arts || hall || selden || passage) && !aisles.contains(where:{ $0.contains(a,d) }) {
                return .floor(0.46+8)
            }
        }
        for step in steps.at(a,d) {
            let b = step.bounds
            if a>=b.x && a<=b.z && d>=b.y && d<=b.w && abs(feet-step.height)<tolerance { return .floor(step.height) }
        }
        return feet>0.46+0.49 ? .blocked : .street
    }

    func sheldonian(_ u: Double, _ v: Double, _ feet: Double, snap: Bool) -> Landing {
        var best = snap ? 0.76 : 0.265
        var height: Double?
        for deck in decks.at(u,v) {
            let d = abs(deck.height-feet)
            if d<=best && deck.contains(u,v) {
                best = d
                height = deck.height
            }
        }
        if let height { return .floor(height) }
        if (v<15.36 && hypot(u,min(0,v))<12.32) || feet>0.57+0.4 || feet<0.57-1 { return .blocked }
        return .street
    }

    // The layout counts half turns toward positive infinity, including
    // those below the entrance. Swift's default rounds away from zero.
    func roundUpTie(_ value: Double) -> Double {
        let lower = floor(value)
        return value-lower < 0.5 ? lower : lower+1
    }

    func radcliffe(_ x: Double, _ z: Double, _ feet: Double, limit: Double) -> Landing {
        let camera = plan.camera, u = abs(x), radius = hypot(x,z)
        let store = 0.32, entrance = 1.87, reading = 7.62, aisle = 7.62+0.152, gallery = 11.3
        let well = -10.4, south = 10.65, cut = 1.31, mouth = 0.52
        func reach(_ y: Double) -> Bool { abs(feet-y)<limit }
        func clear(_ walls: [Block]) -> Bool { !walls.contains(where:{ $0.contains(x,z) }) }
        func winding(_ steps: [Camera.Step], _ angle: Double) -> Landing {
            let turn = 2*Double.pi
            for step in steps where reach(step.y) {
                let t = angle+turn*roundUpTie(((step.a+step.b)/2-angle)/turn)
                if t>=step.a && t<step.b { return .floor(step.y) }
            }
            return .blocked
        }

        if z <= -14.65 {
            // Bowed nosings widen towards the street. A miss at the
            // correct depth cannot pick up the next, wider tread.
            if z >= -21.35 && u<=1.8 {
                for tread in camera.treads {
                    let t = x/tread.spread
                    if -z>tread.run+tread.bow*sqrt(max(0,1-t*t)) { continue }
                    if u>tread.spread { break }
                    if u>(z < -20.45 ? 1.37 : 1.15) || (z > -15.12 && u>0.65) { return .blocked }
                    return reach(tread.top) ? .floor(tread.top) : .blocked
                }
            }
            return feet>0.27 && u<2 ? .blocked : .street
        }
        if z < -13 && u<1.36 {
            let clearance = abs(z+13.81)<0.29 ? 0.55 : 0.65
            return u<clearance && reach(entrance) ? .floor(entrance) : .blocked
        }
        if radius>13.2 { return .street }
        if z < -7.09 && u < -z*tan(Double.pi/8)+0.19 {
            if u<0.51 && z > -8.1 {
                if reach(reading) { return .floor(reading) }
                if reach(store) { return .floor(store) }
            }
            let a = x/3.17, b = (z-well)/2.7, rho = hypot(a,b)
            if rho<0.62 || (rho>0.919 && !(u<0.71 && z<well-2.2 && reach(entrance))) { return .blocked }
            let stair = winding(camera.stairs,atan2(-a,-b))
            if case .floor(let y) = stair, y>reading-1 && !clear(camera.landing) { return .blocked }
            return stair
        }
        if reach(store) { return radius<12.91 && clear(camera.lower) ? .floor(store) : .blocked }
        if radius>12.74 { return .blocked }
        if abs(z-south)<1.65 && u<1.65 {
            let d = hypot(x,z-south), angle = atan2(z-south,x)
            if d<0.37 { return .blocked }
            if d<=cut+0.21 && abs(angle)>mouth-0.17 {
                if d>cut-0.19 { return .blocked }
                if abs(angle)<mouth {
                    if angle>0 && reach(aisle) { return .floor(aisle) }
                    return reach(gallery) ? .floor(gallery) : .blocked
                }
                return winding(camera.spiral,angle)
            }
        }
        if reach(gallery) { return radius>7.79 && clear(camera.upper) ? .floor(gallery) : .blocked }
        let y = radius>7.4 ? aisle : reading
        return reach(y) && clear(camera.main) ? .floor(y) : .blocked
    }

    func mill(_ a: Double, _ b: Double, _ feet: Double, snap: Bool) -> Landing {
        let storey = plan.millStorey
        for hall in plan.halls {
            let (x,z) = hall.frame.local(a,b)
            if abs(x)>hall.width/2 || z>0 || z < -hall.depth { continue }
            let n = Int(max(0,min(Double(hall.levels.count-1),roundUpTie((feet-hall.floor)/storey))))
            if n>0 && (z > -0.63 || z<0.63-hall.depth) { return .blocked }
            if abs(x)>hall.width/2-0.63 || !ground.clearSites(a,b) { return .blocked }
            if hall.levels.count>1, let stair = millStair(hall,x,z,feet) { return stair }
            let level = hall.levels[n]
            for p in level.equipment where abs(x-p.x)<p.z && abs(z-p.y)<p.w { return .blocked }
            for worker in level.workers {
                let dx = x-worker.x, dz = z-worker.y
                if dx*dx+dz*dz<0.39*0.39 { return .blocked }
            }
            let y = hall.floor+Double(n)*storey
            return snap || abs(y-feet)<0.32 ? .floor(y) : .blocked
        }
        return .street
    }

    // A dog-leg landing joins only the adjacent half flights. Outside
    // their envelope ordinary floor and machinery clearance still apply.
    private func millStair(_ hall: Hall, _ x: Double, _ z: Double, _ feet: Double) -> Landing? {
        let stair = hall.stair, front = 1.65, flight = 1.34
        let q = (x-stair.centre)*stair.side, u = -z
        if abs(q)>flight+0.23 || u<front-0.08 || u>stair.back+0.23 { return nil }
        if abs(q)>flight-0.17 || u>stair.back-0.17 { return .blocked }
        let h = feet-hall.floor, storey = plan.millStorey, half = storey/2
        let n, part: Double
        if u>=stair.turn {
            n = floor(h/storey)
            part = half
        } else {
            if abs(q)<0.18 { return .blocked }
            let rise = max(0,u-front)/stair.length*half
            part = q>0 ? rise : storey-rise
            n = roundUpTie((h-part)/storey)
        }
        if n<0 || n>=Double(hall.levels.count-1) { return .blocked }
        let y = part+n*storey
        return abs(h-y)<0.32 ? .floor(hall.floor+y) : .blocked
    }
}
