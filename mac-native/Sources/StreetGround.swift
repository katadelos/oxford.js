import Foundation
import simd

// One read-only survey, shared by wheels, walkers, horses and the camera.
// The road lattice and the exceptional authored deck queries are confined
// to Navigation's street queue.
final class StreetGround {
    private struct Span: Decodable { let offset, length: Int }
    private struct Page: Decodable {
        let west, north, east, south, size: Double
        let values, starts, items: Span

        @inline(__always) func blocked(_ x: Double,_ z: Double,_ bytes: UnsafeRawPointer) -> Bool {
            guard x>=west, x<=east, z>=north, z<=south else { return false }
            let key = (Int(floor(x/size)) &+ (Int(floor(z/size)) &* 0x9e3779b1)) & (starts.length-2)
            let buckets = bytes.advanced(by:starts.offset).assumingMemoryBound(to:UInt32.self)
            let offsets = bytes.advanced(by:items.offset).assumingMemoryBound(to:UInt32.self)
            let rects = bytes.advanced(by:values.offset).assumingMemoryBound(to:Double.self)
            for k in buckets[key]..<buckets[key+1] {
                let i = Int(offsets[Int(k)]), dx = x-rects[i], dz = z-rects[i+1]
                let c = rects[i+2], t = rects[i+3]
                if abs(dx*c-dz*t)<rects[i+4] && abs(dx*t+dz*c)<rects[i+5] { return true }
            }
            return false
        }
    }
    private struct Walk: Decodable {
        let panels, cells, fittings: Span
        let tables: [[Page]]
        let levels: Levels
    }
    private struct Levels: Decodable {
        struct Oxford: Decodable {
            struct Arch: Decodable {
                let x,z,c,t,d,w,y,Y,rise: Double
            }
            struct Plank: Decodable { let x,z,c,t,length,w,left,right,camber: Double }
            let plainCrossings: [Plank]
            let canalEnds: [SIMD2<Double>]
            let broadLevels: SIMD2<Double>
            let parksDecks, cherwellDecks: [Arch]
            let northCanalEnds: [SIMD2<Double>]
            let aristotleEnds, hayfieldEnds, thruppEnds, sparrowgapBanks: [Double]
        }
        struct Valley: Decodable {
            let cogges, duckSpans: [SIMD2<Double>]
            let duckRoadEnds, witneyEnds, crawleyEnds, duckMill: [Double]
        }
        let oxford: Oxford
        let valley: Valley
        init(from decoder: Decoder) throws {
            var regions = try decoder.unkeyedContainer()
            valley = try regions.decode(Valley.self)
            oxford = try regions.decode(Oxford.self)
        }
    }
    private struct Floors: Decodable {
        enum Kind: String, Decodable {
            case motte, mill, canal, parks, tom, folly, wharf, stock, market, refuge, sheepwash
            case station, keble, mary, examination, schools, broad, cherwell, osney, magdalen, steps
            case cogges, hanborough, swinford, north, halt
            case witney, iffley, ferry, bampton, plain
            case city, countryside, south, church, gate
            case northCanal, canalBanks, lock, hayfield, vale, alvescot, ford, upland
            case littlemore, west, radley, horspath, marston
        }
        struct Deck: Decodable {
            let box: SIMD4<Double>, kind: Kind, id,stage: Int, water: Bool
        }
        struct Room: Decodable {
            struct Door: Decodable { let x,z,width,level,length: Double, rear: Bool }
            let name: String, a,b,c,s,width,depth,floor: Double, doors: [Door]
            func local(_ x: Double,_ z: Double) -> SIMD2<Double> {
                SIMD2((x-a)*c+(z-b)*s,(z-b)*c-(x-a)*s)
            }
        }
        struct Bampton: Decodable { let a,b,yaw,width,top,north,south,start,end: Double }
        let rooms: [Room], bamptonBridges: [Bampton], bamptonBoards: [SIMD3<Double>]
        struct Stair: Decodable {
            let x,z,c,s,width,run: Double
            let levels: [Double]
        }
        struct MillBridge: Decodable {
            let x,z,c,t,edge,kerb,flat,end,top,left,right: Double
            func road(_ u: Double) -> Double {
                top+((u<0 ? left : right)-top)*max(0,abs(u)-flat)/(end-flat)
            }
        }
        struct Bridge: Decodable { let x,z,c,t,w,d,y,ramp: Double }
        struct Span: Decodable { let a,b,c,s,start,end,w,y,rise: Double }
        struct Strip: Decodable { let x,z,c,t,length: Double }
        struct Apron: Decodable { let x,z,c,t,width,run,drop: Double, head: Double? }
        struct Osney: Decodable {
            struct Crossing: Decodable { let x,z,c,s,w,d,y: Double }
            let road, lock, spans: [Crossing]
            let upper, lower, deckLevel: Double
        }
        struct Cogges: Decodable { let a,b,c,s,length,w,ramp,level: Double }
        struct Hanborough: Decodable { let a,b,c,s,width,span,end,top,left,right: Double }
        struct Swinford: Decodable { let a,b,c,s,width,r,west,east,top,fall: Double }
        struct Vale: Decodable { let a,b,c,s,w,r,y,west,east: Double }
        struct RailBridge: Decodable { let a,b,c,s,w,west,east,start,y,end: Double }
        struct Upland: Decodable { let a,b,c,s,w,length,level,start,end: Double }
        struct Arch: Decodable { let a,b,c,s,width,length,top: Double }
        struct Turf: Decodable { let a,b,c,s,high,low: Double }
        struct Approach: Decodable { let a,b,c,s,w,h,H,apron: Double }
        struct Lift: Decodable { let a,b,c,s,width: Double }
        struct Return: Decodable { let landing: SIMD2<Double>, dx,dz,length,skew,toe,u,slide: Double }
        struct Steps: Decodable {
            struct Tread: Decodable { let axis,half,low,high,y: Double, radius: Double? }
            let a,b,c,s: Double, treads: [Tread]
        }
        let steps: [Steps]
        let city: CityDecks, north: NorthDecks, south: SouthDecks, rail: RailFloors
        let arches: [Arch], approaches: [Approach], lifts: [Lift], turf: [Turf], returns: [Return]
        let chil: Vale, vale: [Vale], railBridges: [RailBridge], uplandSpans: [Upland], shilton: [Shores.Ford]
        let coggesSpans: [Cogges], hanborough: [Hanborough], swinford: [Swinford]
        let decks: [Deck], triangles: [[SIMD3<Double>]], stairs: [Stair]
        let millBridges: [MillBridge], bridges: [Bridge], spans: [Span]
        let wharf: [Strip], wharfAprons: [Apron]
        let foot: [SIMD2<Double>], islandBanks: [[SIMD2<Double>]], osney: Osney
    }
    struct Reach: Decodable {
        let count, first, base, steps: Int
        let length, speed, level: Double
    }
    private struct Shores: Decodable {
        struct Lock: Decodable { let a,b,c,s,high: Double, isis: Bool }
        struct Ferry: Decodable { let a,b,c,t,l,half,deck,walk,reach,land: Double }
        struct Iffley: Decodable { let x,z,dx,dz,d,y,w,Y: Double, quay,seat: Bool }
        struct Ford: Decodable {
            let line: [SIMD3<Double>], width: Double
            func height(_ a: Double,_ b: Double) -> Double? {
                var nearest=width*width/4, level: Double?
                for i in 1..<line.count {
                    let p=line[i-1], q=line[i]-p, x=a-p.x, z=b-p.y
                    let along=(x*q.x+z*q.y)/(q.x*q.x+q.y*q.y)
                    if (along>1 && i==line.count-1) || (along<0 && i==1) { continue }
                    let t=StreetGround.unit(along), u=x-t*q.x, v=z-t*q.y, d=u*u+v*v
                    if d<nearest { nearest=d; level=p.z+q.z*t }
                }
                return level
            }
        }
        struct Race: Decodable { let a,b,yaw: Double }
        let locks: [Lock], crossings: [Iffley], lockHead: Double, ferryStages: [Ferry]
        let gardenBank, millPath: [SIMD2<Double>], millRace: Race, fords: [Ford]
    }
    private struct Plan: Decodable {
        struct Lake: Decodable {
            let bank: [SIMD2<Double>]
            let islands: [[SIMD2<Double>]]?
            let level: Double
        }
        let lakes: [Lake], level: Double, still: [Double]
        let punts: [Reach], tracks: Int, perches: [[Double]], schools: SIMD2<Double>
        let roads, edges, water, strips: Int
        let floors: Floors
        let shores: Shores, country, knots, rows: Int, plots: [SIMD4<Double>], channelRows: [Int]
    }
    private struct Index {
        let size: Double
        var cells: [Int:[Int32]] = [:]
        init(_ size: Double) { self.size = size }
        @inline(__always) func at(_ x: Double,_ z: Double) -> [Int32] {
            cells[Int(floor(x/size)) + 65536*Int(floor(z/size))] ?? []
        }
        mutating func add(_ id: Int,_ left: Double,_ top: Double,_ right: Double,_ bottom: Double) {
            for j in Int(floor(top/size))...Int(floor(bottom/size)) {
                for i in Int(floor(left/size))...Int(floor(right/size)) {
                    cells[i+65536*j,default:[]].append(Int32(id))
                }
            }
        }
    }
    private let data, ground, stock, motte: NSData
    // Keep the immutable mapping alive and borrow its base once. Each
    // wheel sweep queries dozens of buckets within the very same pages.
    private let surveyBytes: UnsafeRawPointer
    private let levels: Levels.Oxford
    private let western: Levels.Valley
    var duckSpans: [SIMD2<Double>] { western.duckSpans }
    var duckRoadEnds: [Double] { western.duckRoadEnds }
    var witneyEnds: [Double] { western.witneyEnds }
    var crawleyEnds: [Double] { western.crawleyEnds }
    var duckMill: [Double] { western.duckMill }
    var aristotleEnds: [Double] { levels.aristotleEnds }
    var thruppEnds: [Double] { levels.thruppEnds }
    var sparrowgapBanks: [Double] { levels.sparrowgapBanks }
    private let terrainData: Data, grids: [SIMD4<Float>]
    private let tables: [Page]
    private let plan: Plan
    private let panels, roads, edges, rivers: UnsafePointer<Double>
    private let lanes, knots, rows: UnsafePointer<Double>
    private let fittings: UnsafePointer<Float>, cells: UnsafePointer<UInt8>
    private var paving = Index(5), hardware = Index(4), decks = Index(32), mill = Index(8)
    private var flockRoads = Index(128), gutters = Index(12)
    private var obstacles = Index(128), streets = Index(16), water = Index(32)
    private var country = Index(64), plots = Index(128), banks = Index(2)
    private let worldPages, siteEnd: Int
    var millClear: ((Double, Double) -> Bool?)?
    var churchDeck: ((Double, Double) -> Double?)?
    private static let waterStride = 15
    func puntPoint(_ route: Reach,_ distance: Double) -> SIMD3<Double> {
        let points = rivers.advanced(by:plan.water+route.base)
        let u = distance/route.length
        let t = (u-floor(u))*Double(route.steps)
        let index = min(Int(t),route.steps-1), i = 2*index, j = 2*((index+1)%route.steps)
        let f = t-Double(index)
        return SIMD3(points[i]+(points[j]-points[i])*f,route.level,points[i+1]+(points[j+1]-points[i+1])*f)
    }
    var punts: [Reach] { plan.punts }
    var perches: [[Double]] { plan.perches }
    var schoolLevel: Double { terrain(plan.schools.x,plan.schools.y) }
    func margin(_ point: SIMD2<Double>) -> Double {
        var distance = Double.infinity
        for index in streets.at(point.x,point.y) {
            let p = roads.advanced(by:Int(index))
            if max(p[4],p[5]) < 2.4 { continue }
            let dx=point.x-p[0], dz=point.y-p[1], along=dx*p[2]+dz*p[3], across=dz*p[2]-dx*p[3]
            let d = min(p[6],max(0,along)), r = p[4]+(p[5]-p[4])*d/p[6]
            distance = min(distance,hypot(along-d,across)-width(p,across<0 ? 0 : 1,d,r))
        }
        return distance
    }
    let surface: RoadSurface
    private static let angle = atan2(0.235,0.972)
    private static let c = cos(angle), s = sin(angle)
    static func grid(_ x: Double, _ z: Double) -> SIMD2<Double> {
        SIMD2(336+c*(x+83)+s*(z-58),326-s*(x+83)+c*(z-58))
    }
    static func world(_ a: Double, _ b: Double) -> SIMD2<Double> {
        SIMD2(-83+c*(a-336)-s*(b-326),58+s*(a-336)+c*(b-326))
    }

    init(directory: URL, data: NSData, manifest: String, terrain: Data, grids: [SIMD4<Float>]) throws {
        self.data = data
        surveyBytes = data.bytes
        self.grids = grids
        surface = try RoadSurface(directory)
        terrainData = terrain
        let decoder = JSONDecoder()
        let walk = try decoder.decode(Walk.self, from:Data(manifest.utf8))
        levels = walk.levels.oxford
        western = walk.levels.valley
        plan = try decoder.decode(Plan.self,from:Data(contentsOf:directory.appendingPathComponent("ground.json")))
        ground = try NSData(contentsOf:directory.appendingPathComponent("ground.bin"),options:.alwaysMapped)
        stock = try NSData(contentsOf:directory.appendingPathComponent("stock.bin"),options:.alwaysMapped)
        motte = try NSData(contentsOf:directory.appendingPathComponent("motte.bin"),options:.alwaysMapped)
        guard plan.roads%17 == 0, plan.water%Self.waterStride == 0, plan.lakes.count == 9,
              stock.length == 205*125*4, motte.length == 80*80*4, plan.floors.foot.count >= 2,
              !plan.floors.millBridges.isEmpty, levels.canalEnds.count == plan.floors.bridges.count,
              levels.northCanalEnds.count == plan.floors.arches.count, western.cogges.count == plan.floors.coggesSpans.count,
              levels.hayfieldEnds.count == 2, plan.floors.returns.count == 2, plan.floors.lifts.count == 3,
              plan.country%7 == 0, plan.rows%33 == 0, walk.tables.count>=2,
              (plan.roads+plan.edges+plan.water+plan.tracks+plan.strips+plan.country+plan.knots+plan.rows)*8 == ground.length,
              walk.panels.length%10 == 0, walk.fittings.length%6 == 0 else { throw CocoaError(.fileReadCorruptFile) }
        roads = ground.bytes.assumingMemoryBound(to:Double.self)
        edges = roads.advanced(by:plan.roads)
        rivers = edges.advanced(by:plan.edges)
        lanes = rivers.advanced(by:plan.water+plan.tracks+plan.strips)
        knots = lanes.advanced(by:plan.country)
        rows = knots.advanced(by:plan.knots)
        panels = data.bytes.advanced(by:walk.panels.offset).assumingMemoryBound(to:Double.self)
        cells = data.bytes.advanced(by:walk.cells.offset).assumingMemoryBound(to:UInt8.self)
        fittings = data.bytes.advanced(by:walk.fittings.offset).assumingMemoryBound(to:Float.self)
        tables = walk.tables.flatMap { $0 }
        worldPages = walk.tables[0].count
        siteEnd = worldPages+walk.tables[1].count
        for (i,p) in plan.plots.enumerated() { plots.add(i,p.x,p.y,p.z,p.w) }
        for i in stride(from:0,to:plan.country,by:7) {
            let p=lanes.advanced(by:i), x=p[0]+p[2], z=p[1]+p[3], margin=p[6]
            country.add(i,min(p[0],x)-margin,min(p[1],z)-margin,max(p[0],x)+margin,max(p[1],z)+margin)
        }
        for i in plan.channelRows {
            guard i>=33, i+33<=plan.rows, i%33==0 else { throw CocoaError(.fileReadCorruptFile) }
            let p=rows.advanced(by:i-30), q=rows.advanced(by:i+3)
            banks.add(i,min(p[0],q[0])-2.7,min(p[1],q[1])-2.7,max(p[0],q[0])+2.7,max(p[1],q[1])+2.7)
        }
        for (i,p) in tables.enumerated() where i >= worldPages {
            obstacles.add(i,p.west,p.north,p.east,p.south)
        }
        for i in stride(from:0,to:walk.panels.length,by:10) {
            let p = panels.advanced(by:i)
            paving.add(i,min(p[0],p[2],p[4],p[6]),min(p[1],p[3],p[5],p[7]),
                        max(p[0],p[2],p[4],p[6]),max(p[1],p[3],p[5],p[7]))
        }
        for i in stride(from:0,to:walk.fittings.length,by:6) {
            let p = fittings.advanced(by:i)
            let x = Double(p[0]), z = Double(p[1])
            let u = abs(Double(p[2])*Double(p[4]))+abs(Double(p[3])*Double(p[5]))
            let v = abs(Double(p[3])*Double(p[4]))+abs(Double(p[2])*Double(p[5]))
            hardware.add(i,x-u,z-v,x+u,z+v)
        }
        for (i,deck) in plan.floors.decks.enumerated() {
            let p = deck.box
            decks.add(i,p.x,p.y,p.z,p.w)
        }
        for (i,t) in plan.floors.triangles.enumerated() {
            guard t.count == 3 else { throw CocoaError(.fileReadCorruptFile) }
            let lo = simd_min(t[0],simd_min(t[1],t[2])), hi = simd_max(t[0],simd_max(t[1],t[2]))
            mill.add(i,lo.x,lo.z,hi.x,hi.z)
        }
        for i in stride(from:0,to:plan.roads,by:17) {
            let p = roads.advanced(by:i), pad = p[7]+3.2
            let u = p[0]+p[2]*p[6], v = p[1]+p[3]*p[6]
            streets.add(i,min(p[0],u)-pad,min(p[1],v)-pad,max(p[0],u)+pad,max(p[1],v)+pad)
            if p[4]>=1.625 && p[13]==0 {
                let r = 38+p[4]
                flockRoads.add(i,min(p[0],u)-r,min(p[1],v)-r,max(p[0],u)+r,max(p[1],v)+r)
            }
        }
        for i in stride(from:0,to:plan.strips,by:9) {
            let k = plan.water+plan.tracks+i
            let p = rivers.advanced(by:k)
            gutters.add(k,min(p[0],p[2],p[4],p[6]),min(p[1],p[3],p[5],p[7]),
                        max(p[0],p[2],p[4],p[6]),max(p[1],p[3],p[5],p[7]))
        }
        for i in stride(from:0,to:plan.water,by:Self.waterStride) {
            let p = rivers.advanced(by:i), pad = p[4]+max(0,p[5])+17
            if p[6] != 3 && p[11] != 5 && p[14] != 0 {
                let start=Int(p[14])-1
                guard start>=0, start<plan.knots, knots[start]>=2, start+2*Int(knots[start])<plan.knots else {
                    throw CocoaError(.fileReadCorruptFile)
                }
            }
            let u = p[0]+p[2], v = p[1]+p[3]
            water.add(i,min(p[0],u)-pad,min(p[1],v)-pad,max(p[0],u)+pad,max(p[1],v)+pad)
        }
    }

    func terrain(_ x: Double,_ z: Double) -> Double { Navigation.ground(terrainData,grids,x,z) }

    // Match pavementSurface: erosion applies along the kerb and the
    // house frontage, never across the join between adjacent flags.
    func pavement(_ x: Double,_ z: Double,_ clearance: Double = 0) -> Double {
        sample(x,z,clearance,nil,0) ?? 0
    }
    func kerb(_ x: Double,_ z: Double,_ sine: Double,_ cosine: Double) -> Double? {
        sample(x,z,0,sine,cosine)
    }
    private func sample(_ x: Double,_ z: Double,_ margin: Double,_ sine: Double?,_ cosine: Double) -> Double? {
        for index in paving.at(x,z) {
            let p = panels.advanced(by:Int(index))
            let ax=p[0], az=p[1], bx=p[2], bz=p[3], cx=p[4], cz=p[5], dx=p[6], dz=p[7]
            if (cx-bx)*(z-bz)-(cz-bz)*(x-bx) < -1e-7 || (ax-dx)*(z-dz)-(az-dz)*(x-dx) < -1e-7 { continue }
            let u=bx-ax, v=bz-az, a=u*(z-az)-v*(x-ax)
            let m=dx-cx, n=dz-cz, b=m*(z-cz)-n*(x-cx)
            if a < -1e-7 || b < -1e-7 { continue }
            if let sine {
                let dot = sine*u+cosine*v
                if p[8] > 0 && dot*dot > 0.36*(u*u+v*v) { return a/dot }
                continue
            }
            let span = sqrt(u*u+v*v), near = a/span
            let far = m != 0 || n != 0 ? b/sqrt(m*m+n*n) : (u*(cz-z)-v*(cx-x))/span
            if min(near,far)<margin-1e-6 { continue }
            let h = abs(p[8])
            return h+(p[9]-h)*near/max(0.00001,near+far)
        }
        return nil
    }
    func space(_ x: Double,_ z: Double) -> Bool {
        for index in hardware.at(x,z) {
            let p = fittings.advanced(by:Int(index))
            let dx = x-Double(p[0]), dz = z-Double(p[1]), c = Double(p[2]), s = Double(p[3])
            if abs(dx*c-dz*s)<Double(p[4]) && abs(dx*s+dz*c)<Double(p[5]) { return false }
        }
        return true
    }

    func clearSites(_ a: Double,_ b: Double) -> Bool {
        !blocked(a,b,sites:true)
    }
    private func blocked(_ x: Double,_ z: Double, sites: Bool = false) -> Bool {
        for index in obstacles.at(x,z) {
            if sites && Int(index)>=siteEnd { continue }
            if tables[Int(index)].blocked(x,z,surveyBytes) { return true }
        }
        return false
    }

    private func lake(_ a: Double,_ b: Double) -> Bool {
        (a > -315 && a < -154 && b > -100 && b < 36) ||
        (a > 118 && a < 424 && b > 1570 && b < 1958) ||
        (a > -15173 && a < -15125 && b > -1078 && b < -1026) ||
        (a > -18448 && a < -18380 && b > -4794 && b < -4757) ||
        (a > -11630 && a < -9645 && b > -5830 && b < -5360) ||
        (a > -8100 && a < -6750 && b > -10600 && b < -8690)
    }

    // A deck spans a valley reach only when it was registered as a
    // crossing, independently of the raised footways on its approaches.
    private func crossesWater(_ a: Double,_ b: Double) -> Bool {
        for i in decks.at(a,b) {
            let d=plan.floors.decks[Int(i)], box=d.box
            guard d.water, a>=box.x, a<=box.z, b>=box.y, b<=box.w else { continue }
            if floorHeight(d.kind,a,b,0,true,d.id) != nil { return true }
        }
        return false
    }

    // Southern channels have a separate irregular shoreline. Keep their
    // four crossings independent of the valley water and lock tests.
    private func waterClear(_ a: Double,_ b: Double) -> Bool {
        var valley=lake(a,b) && lakeShore(a,b,grading:false).distance<0
        var south=Double.infinity
        for index in water.at(a,b) {
            let p=rivers.advanced(by:Int(index))
            if p[6]>=2 || (valley && p[6]==0) { continue }
            let x=a-p[0], z=b-p[1], u=p[2], v=p[3]
            if p[11]==5 {
                let t=Self.unit((x*p[12]+z*p[13])/p[14])
                valley=hypot(x-t*p[14]*p[12],z-t*p[14]*p[13])<p[4]+t*p[5]
            } else {
                let t=Self.unit((x*u+z*v)/(u*u+v*v)), d=hypot(x-u*t,z-v*t)
                if p[6]==0 { valley=d<p[4]+p[5]*t }
                else { south=min(south,d-p[4]-t*p[5]) }
            }
        }
        if valley && !crossesWater(a,b) { return false }
        if south>1.86 || south+Self.ripple(a,b)>=0.25 { return true }
        if follyFloor(a,b) != nil || Self.magdalenFloor(a,b) != nil || plainFloor(a,b) != nil { return true }
        return a>=1170 && a<=1660 && b >= -168 && b<=421 && floorHeight(.cherwell,a,b,0,true) != nil
    }

    private static let millCentre = world(-15565,-3850)
    func clear(_ x: Double,_ z: Double) -> Bool {
        let p=Self.grid(x,z), a=p.x, b=p.y
        if abs(x-Self.millCentre.x)<145 && abs(z-Self.millCentre.y)<114,
           let hall=millClear?(a,b) { return hall }
        if a >= -425 && a<750 && b >= -640 && b<495 {
            let i = Int((a+425)*2)+2350*Int((b+640)*2)
            if cells[i>>3] & (1 << (i&7)) != 0 { return false }
        }
        // The world-space sheet already owns a spatial hash. Avoid
        // looking it up in an unrelated survey-space cell as well.
        for i in 0..<worldPages where tables[i].blocked(x,z,surveyBytes) { return false }
        if blocked(a,b) { return false }
        return covered(a,b,x,z) && waterClear(a,b)
    }

    private func covered(_ a: Double,_ b: Double,_ x: Double,_ z: Double) -> Bool {
        if a >= -425 && a<=750 && b >= -640 && b<=(a<255 ? 495 : 355) { return true }
        if a >= -800 && a<=0 && b >= -950 && b<=350 { return true }
        if a>750 && a<=1400 && b >= -120 && b<=588 { return true }
        if a >= -210 && a<255 && b>=495 && b<=960 { return true }
        if a>=255 && a<=1085 && b>=340 && b<=1158 && (b>=360 || a<=684) && (b<=1012 || a>=465) { return true }
        if a>=1083 && a<=1586 && b>=356 && b<=824 && (a<1445 || b<835-(a-1445)*0.69) { return true }
        if a >= -3250 && a < -1300 && b >= -200 && b<=1000 { return true }
        if a >= -650 && a<110 && b >= -1800 && b <= -640 { return true }
        if a>=0 && a<=2520 && b >= -2795 && b<=(a<1050 ? -1490 : 150) { return true }
        if z > -13370 && ((b >= -11500 && b <= -1400 && a >= -8100 && a<=1000 && x > -6190) ||
                          (b >= -12200 && b <= -8450 && a >= -11100 && a <= -5200)) { return true }
        if b >= -8500 && b<=350 && a <= -2200 &&
            (a >= -16500 || (a >= -18100 && b >= -6100 && b <= -550)) { return true }
        if a >= -26700 && a < -18100 && b >= -6750 && b <= -3050 { return true }
        if a >= -15000 && a <= -9900 && b >= -700 && b<2000 { return true }
        if b>=3050 && b<7900 && a >= -2150 && a<=1050 { return true }
        return Self.contains(Self.districts,a,b) || countryLane(a,b)
    }

    private static func contains(_ boxes: [SIMD4<Double>],_ a: Double,_ b: Double) -> Bool {
        for p in boxes where a>=p.x && a<=p.z && b>=p.y && b<=p.w { return true }
        return false
    }
    // Inclusive atlas sheets. Half-open joins and the oblique boundary of
    // the Plain are tested separately in covered().
    private static let districts: [SIMD4<Double>] = [
        [-1300,-780,-210,900],[-2200,-1400,-650,-200],[110,-1650,1430,-120],
        [1500,-4700,3700,-1900],[1000,-5580,1950,-5390],[1950,-5950,3050,-4650],
        [2400,-1900,4800,-100],[2950,-1500,5500,600],[300,2000,4300,4250],
        [950,4200,2300,9460],[-1340,8710,950,9530],[5350,-2100,8350,200],
        [5350,-810,8560,1810],[8560,400,9280,1810],[1200,600,4750,3900],
        [3950,850,6850,2850],[6850,1810,8550,2650],[4300,2650,8550,5750],
        [1400,-600,3000,1400],[-1700,1500,300,3300],[-600,800,1400,2200],
        [-20600,2000,-9800,4400],[-12700,4400,-9100,9500],[-14000,4400,-12700,4860],
        [-9900,350,-1300,3050],[-9900,3050,-2150,4400],[-9100,4400,-2150,10500],
        [-3300,7900,300,10500],[9000,16500,10500,18000]
    ]

    private static let uplands: [SIMD4<Double>] = [
        [-25270,-11250,-24800,-10370],[-25160,-6890,-24970,-6750],[-24860,-7490,-24680,-7320],
        [-24760,-.infinity,-24100,-11170],[-23760,-.infinity,-22830,-10370],[-22360,-8180,-22220,-7980],
        [-21040,-8870,-20775,-8710],[-20422,-9870,-20275,-9670],[-20180,-7420,-20042,-7150],
        [-19565,-7440,-19334,-7280],[-19292,-10645,-19148,-10498],[-18876,-10806,-18817,-10752],
        [-19640,-8950,-19080,-8610],[-19080,-9070,-18390,-8870],[-15950,-8990,-15140,-8580],
        [-15250,-10340,-14650,-9500],[-14000,-10640,-13670,-10350],[-14000,-9310,-13475,-8670],
        [-12570,-9220,-12380,-8960],[-12100,-11030,-11390,-10300],[-11490,-8570,.infinity,-8500],
        [-11370,-8980,-11255,-8850]
    ]

    private func countryLane(_ a: Double,_ b: Double) -> Bool {
        let edge=1e-8
        guard a >= -26700-edge, a <= -10500+edge, b >= -11500-edge, b<=9500+edge else { return false }
        if b < -6100 {
            if a > -11100+edge { return false }
            if Self.contains(Self.uplands,a,b) { return true }
        } else {
            for i in plots.at(a,b) {
                let p=plan.plots[Int(i)]
                if a>=p.x && a<=p.z && b>=p.y && b<=p.w { return true }
            }
            if a >= -20642 && a <= -20355 && b>=378 && b<=611 {
                let p=Self.bamptonLocal(a,b)
                if p.x >= -266 && p.x <= -78 && p.y>=8 && p.y<=25 { return true }
                if Self.bamptonFloor(a,b,plan.floors) != nil { return true }
            }
            if a >= -23324 && a <= -23230 && b>=2294 && b<=2390 {
                let d=hypot(60.0,58.9), c=60/d, s = -58.9/d
                let x=(a+23300)*c+(b-2352.5)*s, z=(b-2352.5)*c-(a+23300)*s
                if x >= -24 && x<=76 && z>=1.6 && z<=6.15 || x >= -27 && x<=67 && z>=6.15 && z<=22 { return true }
            }
            guard (b >= -3050-edge && b<=4400+edge && a <= -15000+edge) ||
                (b>=4400-edge && a >= -21400-edge) else { return false }
        }
        for i in country.at(a,b) {
            let p=lanes.advanced(by:Int(i)), x=a-p[0], z=b-p[1], u=p[2], v=p[3]
            let t=Self.unit((x*u+z*v)/(u*u+v*v)), dx=x-t*u, dz=z-t*v, r=p[4]+t*(p[5]-p[4])
            if dx*dx+dz*dz<=r*r { return true }
        }
        return false
    }

    private typealias Lane = UnsafePointer<Double>
    private static func unit(_ d: Double) -> Double { min(1,max(0,d)) }
    private static func ease(_ d: Double) -> Double {
        let t = unit(d)
        return t*t*(3-2*t)
    }

    private func width(_ p: Lane,_ side: Int,_ d: Double,_ radius: Double) -> Double {
        var i = Int(p[14+side])
        let end = Int(p[15+side])
        while i+3 < end {
            let a = edges[i], b = edges[i+2]
            if d>=a && d<=b && b>a { return max(0.4,edges[i+1]+(edges[i+3]-edges[i+1])*(d-a)/(b-a)) }
            i += 2
        }
        return radius
    }

    // Keep the same priority as world/surfaces.js. Decks and
    // landings still replace the street, even above a road triangle.
    func height(_ x: Double,_ z: Double) -> Double {
        let ab = Self.grid(x,z), a=ab.x, b=ab.y
        var h = terrain(x,z), graded = false, paved = false
        for index in decks.at(a,b) {
            let deck=plan.floors.decks[Int(index)], p=deck.box
            guard a>=p.x, a<=p.z, b>=p.y, b<=p.w else { continue }
            if deck.kind == .church {
                if let y=churchDeck?(x,z) { return y }
                continue
            }
            if deck.kind == .gate {
                if (b < -500 || b > 950), let y=gateHeight(deck.id,x,z) { return y }
                continue
            }
            if deck.stage == 1 && graded { continue }
            if deck.stage == 3 && !paved {
                h = finish(x,z,a,b,h,graded)
                paved = true
            }
            let inside = a>p.x && a<p.z && b>p.y && b<p.w
            if deck.kind == .city && deck.stage == 1 && !inside { continue }
            guard let y = floorHeight(deck.kind,a,b,h,inside,deck.id) else { continue }
            if deck.stage != 1 { return y }
            h=y
            graded=true
        }
        return paved ? h : finish(x,z,a,b,h,graded)
    }

    private func finish(_ x: Double,_ z: Double,_ a: Double,_ b: Double,_ h: Double,_ graded: Bool) -> Double {
        let foot = pavement(x,z)
        if foot != 0 || graded { return h+foot }
        if let y = surface.height(x,z) { return y }
        if !water.at(a,b).isEmpty || lake(a,b) {
            return bankHeight(x,z,h,a,b)
        }
        return h
    }
}

extension StreetGround {
    private func smooth(_ l: Double,_ r: Double,_ x: Double) -> Double { Self.ease((x-l)/(r-l)) }
    private func mix(_ a: Double,_ b: Double,_ t: Double) -> Double { a+(b-a)*t }
    private func gravelHeight(_ bank: Shore,_ a: Double,_ b: Double,_ h: Double,_ fold: Double) -> Double {
        let d=bank.distance, breadth=bank.pond ? 2.16 : 2.78+0.34*fold
        // Deposit a shingle shelf on the inside of the bend and scour
        // the outer face. These are the web mesh's 1/3 m lattice heights.
        let ditch = !bank.pond && bank.width < 4.2
        let scour = bank.pond ? 0 : smooth(0.025,0.55,-bank.bend)
        let gravel = bank.pond ? 0.18 :
            Self.unit(0.32+0.82*bank.bend+0.23*sin(a*0.18+b*0.23)+0.19*cos(a*0.29-b*0.14))
        let lip = (0.1+0.055*scour)*fold+0.045*sin(a*4.6+b*4.15)
        let dist = d+lip, bar = gravel*gravel*(ditch ? 0.55 : 1)
        let shelf = 0.32+0.91*bar+0.11*fold-0.13*scour
        let shoulder = 0.94+bar*0.91+0.16*fold-0.37*scour
        let crest = bank.pond ? 0.26 : ditch ? 0.32 : 0.46+0.065*fold-0.094*bar+0.057*scour
        let wet = dist < 0 ? 0.44*dist :
            0.082*smooth(0,shelf,dist)+0.039*bar*smooth(0.2,0.72,dist/shelf)
        let top = 0.048+wet+(crest-(0.048+wet))*smooth(shelf*0.72,shoulder,dist)
        let lift = max(0.047+0.029*fold,bank.level+top-h)
        return h+lift*(1-smooth(breadth*0.61,breadth,d))
    }

    private func bankVertex(_ x: Double,_ z: Double) -> Double {
        let p=Self.grid(x,z), a=p.x, b=p.y, h=terrain(x,z)
        var bank=shore(a,b,grading:false)
        let d=bank.distance
        if bank.margin == .channel || d < -1.1 || bank.margin == .masonry { return h-0.009 }
        if !d.isFinite || (bank.pond && d>2.16) {
            if bank.tow>2.67 { return h-0.009 }
            bank.margin = .pound
            bank.pond=false
            bank.level=plan.still[0]
        }
        let seat = a>1581 && a<1593 && b>2868 && b<2886 ? lockSeat(a,b) : nil
        let reserved = protectedBank(a,b,bank.tow)
        if reserved && seat==nil { return h-0.009 }
        let fold=0.61*sin(a*0.93+b*1.36)+0.39*sin(a*2.7-b*2.1)
        let firm=bank.margin == .pound || bank.margin == .quay || (bank.margin == .cut && bank.side>0)
        let raised: Double
        if firm {
            guard let y=towHeight(a,b,d,bank.level,h,bank.margin,fold,bank.tread) else { return h-0.009 }
            raised=y
        } else if bank.margin == .works, let y=worksHeight(a,b,d,bank.level,h,fold) {
            raised=y
        } else if bank.margin == .river && d>0 && bank.tow<2.67,
                  let y=towHeight(a,b,.infinity,plan.still[0],h,.pound,fold,bank.tread) {
            raised=mix(h,y,smooth(0.05,1.18,d))
        } else {
            if d>(bank.pond ? 2.16 : 2.78+0.34*fold) && seat==nil { return h-0.009 }
            raised=gravelHeight(bank,a,b,h,fold)
        }
        if let road = surface.height(x,z) { return road-0.009 }
        let vertical=bank.margin == .pound || bank.margin == .quay
        let submerge=vertical ? smooth(-0.115,0.245,d) : smooth(-0.81,-0.30,d)
        var height=bridgeSeat(a,b,mix(min(h,bank.level-0.29),raised,submerge))
        if let seat { height=mix(reserved ? h : height,seat.x,seat.y) }
        return height>h+0.004 ? height : h-0.009
    }

    private func bankHeight(_ x: Double,_ z: Double,_ h: Double,_ a: Double,_ b: Double) -> Double {
        let section=shore(a,b,grading:false)
        if section.distance < -1.65 || (!section.distance.isFinite && section.tow>3.16) { return h }
        if section.margin == .channel { return channelFoot(a,b,h) }
        let i=floor(x*3), j=floor(z*3), u=x*3-i, v=z*3-j
        let lower=u+v<=1
        let east=bankVertex((i+1)/3,j/3), south=bankVertex(i/3,(j+1)/3)
        let corner=lower ? bankVertex(i/3,j/3) : bankVertex((i+1)/3,(j+1)/3)
        if lower { return max(h,(1-u-v)*corner+u*east+v*south) }
        return max(h,(u+v-1)*corner+(1-v)*east+(1-u)*south)
    }

    func interior(_ x: Double,_ z: Double) -> Bool {
        let p = Self.grid(x,z), a = p.x, b = p.y
        return (a > -132 && a < -113 && b>17 && b<34) ||
            (a>340 && a<460 && b>180 && b<302) ||
            (a>475 && a<630 && b>20 && b<191) ||
            (a>805 && a<903 && b>110 && b<191) ||
            (abs(a+15565)<180 && abs(b+3850)<155)
    }

    // Steering has already rejected paving and occupied ground.
    func gutter(_ point: SIMD2<Double>) -> Bool {
        candidate: for id in gutters.at(point.x,point.y) {
            let p = rivers.advanced(by:Int(id))
            var gutter = false
            for i in stride(from:0,to:8,by:2) {
                let j = (i+2)&7, dx = p[j]-p[i], dz = p[j+1]-p[i+1]
                let side = dx*(point.y-p[i+1])-dz*(point.x-p[i])
                if side<0 { continue candidate }
                if i%4==0 && side<0.42*hypot(dx,dz) { gutter = true }
            }
            return gutter && p[8] != 0
        }
        return false
    }

    func hard(_ x: Double,_ z: Double) -> Bool {
        if pavement(x,z) != 0 { return true }
        for index in streets.at(x,z) {
            let p = roads.advanced(by:Int(index))
            if p[8] == 24 { continue }
            let dx=x-p[0], dz=z-p[1], d=max(0,min(p[6],dx*p[2]+dz*p[3]))
            if hypot(dx-p[2]*d,dz-p[3]*d)<p[4]+(p[5]-p[4])*d/p[6]+0.3 { return true }
        }
        return false
    }
}

extension StreetGround {
    // A full circuit needs 38 metres clear of the nearest carriageway.
    func pasture(_ p: SIMD2<Double>) -> Bool {
        for index in flockRoads.at(p.x,p.y) {
            let road = roads.advanced(by:Int(index)), x=p.x-road[0], z=p.y-road[1]
            let d = min(road[6],max(0,x*road[2]+z*road[3]))
            if hypot(x-d*road[2],z-d*road[3]) < 38+road[4] { return false }
        }
        return true
    }
    private enum Margin: Int { case river, masonry, pound, cut, works, channel, quay, lake }
    private struct Shore {
        var distance = Double.infinity, level = 0.0, width = 0.0, bend = 0.0
        var pond = false, margin: Margin = .river, side = 0.0
        var tow = Double.infinity, tread = Double.infinity
    }

    // Preserve the holes on the three park lakes. A closed outline is
    // signed by crossing parity, including the complete Blenheim shore.
    private func lakeDistance(_ a: Double,_ b: Double,_ points: [SIMD2<Double>]) -> Double {
        var inside = false, best = Double.infinity
        guard var p = points.last else { return best }
        for q in points {
            let u = q.x-p.x, v = q.y-p.y, dx = a-p.x, dz = b-p.y
            if (p.y>b) != (q.y>b) && a < p.x+dz*u/v { inside.toggle() }
            let length = u*u+v*v
            if length > 0 {
                let t = Self.unit((dx*u+dz*v)/length)
                let x = dx-t*u, z = dz-t*v
                best = min(best,x*x+z*z)
            }
            p = q
        }
        return inside ? -sqrt(best) : sqrt(best)
    }

    private func lakeShore(_ a: Double,_ b: Double,grading: Bool) -> Shore {
        let index: Int
        if a > -315 && a < -154 && b > -100 && b < 36 { index = 0 }
        else if a > 290 && a < 365 && b > 1578 && b < 1689 { index = 2 }
        else if a > 118 && a < 424 && b > 1570 && b < 1958 { index = 1 }
        else if a > -15173 && a < -15125 && b > -1078 && b < -1026 { index = 3 }
        else if a > -18448 && a < -18380 && b > -4794 && b < -4757 { index = 4 }
        else if a > -11630 && a < -9645 && b > -5830 && b < -5360 {
            index = a < -11400 ? 6 : a < -10400 ? 5 : 7
        } else if !grading && a > -8100 && a < -6750 && b > -10600 && b < -8690 { index = 8 }
        else { return Shore() }
        let lake = plan.lakes[index]
        var d = lakeDistance(a,b,lake.bank)
        if let islands = lake.islands {
            for island in islands { d = max(d,-lakeDistance(a,b,island)) }
        }
        return Shore(distance:d,level:lake.level,pond:true,margin:.lake)
    }

    private static func ripple(_ a: Double,_ b: Double) -> Double {
        let wave = 0.53*sin(a*0.29+b*0.33)+0.41*cos(b*0.57-a*0.14)+0.66*sin(0.13*a+0.2*b)
        return wave*(a>1100 && b<400 ? 0.46 : 1)
    }

    private func waterLevel(_ p: Lane,_ t: Double) -> Double {
        if p[14]==0 { return p[7]+t*p[8] }
        let q=knots.advanced(by:Int(p[14])-1)
        var l=0, r=Int(q[0])-1
        while r-l>1 {
            let m=(l+r)/2
            if q[1+2*m]<=t { l=m } else { r=m }
        }
        let start=q[1+2*l], end=q[1+2*r]
        return mix(q[2+2*l],q[2+2*r],(t-start)/(end-start))
    }

    // Natural reaches have a variable radius, a level and a signed bend.
    // The southern Isis and Cherwell have a separate rippled shoreline.
    private func shore(_ a: Double,_ b: Double,grading: Bool) -> Shore {
        var valley=lakeShore(a,b,grading:grading), south=Shore()
        let works=plan.shores.millRace
        let mill = !grading && abs(a-works.a)<54 && abs(b-works.b)<45
        let limit: Double = mill ? 16 : !grading && a > -610 && a < -130 && b > -971 && b < 176 ? 8 : 6
        var tow=Double.infinity, tread=Double.infinity
        for index in water.at(a,b) {
            let p=rivers.advanced(by:Int(index)), kind=p[6]
            if kind==3 && grading { continue }
            let x=a-p[0], z=b-p[1], u=p[2], v=p[3]
            if p[11]==5 {
                let t=Self.unit((x*p[12]+z*p[13])/p[14]), r=p[4]+p[5]*t
                let d=hypot(x-t*p[14]*p[12],z-t*p[14]*p[13])-(grading ? max(3,r) : r)
                if d<6 && d<valley.distance { valley=Shore(distance:d,level:p[7]-p[8]*t*p[14],margin:.channel) }
                continue
            }
            let t=Self.unit((x*u+z*v)/(u*u+v*v))
            let distance=hypot(x-u*t,z-v*t)
            if kind==3 {
                tow=min(tow,distance)
                tread=min(tread,p[14]==0 ? distance : distance*(2.12/1.72))
                continue
            }
            let radius=p[4]+p[5]*t
            let d=kind==1 ? distance-p[4]-t*p[5] : distance-(grading ? max(3,radius) : radius)
            if kind==1 {
                if d>=south.distance { continue }
            } else if d>=valley.distance || d>=limit { continue }
            let cross=z*u-x*v
            let side=(cross==0 ? 0.0 : cross<0 ? -1.0 : 1.0)*(p[12]==0 ? 1 : -1)
            let bend=side*(p[9]+t*(p[10]-p[9]))
            let margin: Margin = p[13] != 0 && p[13]==side ? .quay : Margin(rawValue:Int(p[11]))!
            let section=Shore(distance:d,level:waterLevel(p,t),width:2*radius,bend:bend,margin:margin,side:side)
            if kind==1 { south=section } else { valley=section }
        }
        if valley.distance >= limit { valley = Shore() }
        if south.distance < 11 && (grading || (a >= 169 && a <= 1640 && b >= -128 && b <= 1520)) {
            south.distance += Self.ripple(a,b)
            if south.distance < valley.distance && (grading || south.distance < 6) { valley = south }
        }
        valley.tow=tow
        valley.tread=tread
        return valley
    }

    func waterSound(_ x: Double,_ y: Double,_ z: Double) -> (shore: Float, water: Double) {
        let p = Self.grid(x,z), s = shore(p.x,p.y,grading:true)
        if s.distance >= 6 { return (0,-.infinity) }
        let level = s.level
        let still = plan.still.contains(level)
        let d = hypot(max(0,s.distance),max(0,y-level-2))
        let gain = (1-Self.ease(d/(still ? 5 : 6)))*(still ? 0.22 : 1)
        return (Float(gain),s.distance < 0 ? level : -.infinity)
    }

    func waterside(_ a: Double,_ b: Double) -> Bool {
        if lake(a,b) && lakeShore(a,b,grading:false).distance < 6 { return true }
        for index in water.at(a,b) {
            let p = rivers.advanced(by:Int(index))
            if p[6] >= 2 { continue }
            let dx=a-p[0], dz=b-p[1], u=p[2], v=p[3]
            let t = Self.unit((dx*u+dz*v)/(u*u+v*v))
            let d = hypot(dx-u*t,dz-v*t)-p[4]-t*p[5]
            if p[6] == 1 {
                if d+Self.ripple(a,b)<9 { return true }
            } else if d<6 { return true }
        }
        return false
    }
}

extension StreetGround {
    // Reuse the memory-mapped collision buckets. Only expand rectangles
    // intersecting the requested tile, in the survey's subtraction order.
    func walkMasks(_ origin: WalkPoint, _ span: Double,
                   _ emit: (WalkPoint,WalkPoint,WalkPoint,WalkPoint,WalkMesh.Surface) -> Void) {
        let end = origin+span
        func cells(_ low: WalkPoint, _ high: WalkPoint, _ scale: Double, _ visit: (Int,Int) -> Void) {
            for i in Int(floor(low.x/scale))...Int(floor(high.x/scale)) {
                for j in Int(floor(low.y/scale))...Int(floor(high.y/scale)) { visit(i,j) }
            }
        }
        func collect(_ index: Index, _ low: WalkPoint, _ high: WalkPoint) -> [Int32] {
            var hits = Set<Int32>()
            cells(low,high,index.size) { i,j in
                if let row = index.cells[i+65536*j] { hits.formUnion(row) }
            }
            return hits.sorted()
        }
        func wall(_ centre: WalkPoint, _ c: Double, _ s: Double, _ w: Double, _ d: Double) {
            let u = WalkPoint(c,-s)*w, v = WalkPoint(s,c)*d
            let radius = simd_abs(u)+simd_abs(v)
            if any((centre+radius) .< origin) || any((centre-radius) .>= end) { return }
            emit(centre-u-v,centre+u-v,centre+u+v,centre-u+v,.blocked)
        }
        var seen = Set<Int32>()
        cells(origin,end-1,hardware.size) { i,j in
            guard let row = hardware.cells[i+65536*j] else { return }
            for id in row where seen.insert(id).inserted {
                let p = fittings.advanced(by:Int(id))
                wall(WalkPoint(Double(p[0]),Double(p[1])),Double(p[2]),Double(p[3]),Double(p[4]),Double(p[5]))
            }
        }
        // A tile's survey-space bounding box spans both rotated diagonals.
        let middle = origin+span/2
        let centre = Self.grid(middle.x,middle.y), radius = (Self.c+Self.s)*span/2
        for world in [true,false] {
            let low = world ? origin : centre-radius, high = world ? end : centre+radius
            let ids = world ? (0..<worldPages).map { Int32($0) } : collect(obstacles,low,high)
            for id in ids {
                let page = tables[Int(id)]
                if page.west>high.x || page.east<low.x || page.north>high.y || page.south<low.y { continue }
                let starts = surveyBytes.advanced(by:page.starts.offset).assumingMemoryBound(to:UInt32.self)
                let items = surveyBytes.advanced(by:page.items.offset).assumingMemoryBound(to:UInt32.self)
                let values = surveyBytes.advanced(by:page.values.offset).assumingMemoryBound(to:Double.self)
                var hits = Set<UInt32>()
                cells(low,high,page.size) { i,j in
                    let key = (i &+ (j &* 0x9e3779b1)) & (page.starts.length-2)
                    for k in starts[key]..<starts[key+1] { hits.insert(items[Int(k)]) }
                }
                for offset in hits.sorted() {
                    let p = values.advanced(by:Int(offset))
                    if world {
                        wall(WalkPoint(p[0],p[1]),p[2],p[3],p[4],p[5])
                    } else {
                        let yaw = atan2(p[3],p[2])-Self.angle
                        wall(Self.world(p[0],p[1]),cos(yaw),sin(yaw),p[4],p[5])
                    }
                }
            }
        }
        func surface(_ p: UnsafePointer<Double>, _ kind: WalkMesh.Surface) {
            let a = WalkPoint(p[0],p[1]), b = WalkPoint(p[2],p[3])
            let c = WalkPoint(p[4],p[5]), d = WalkPoint(p[6],p[7])
            if any(simd_max(simd_max(a,b),simd_max(c,d)) .< origin) ||
                any(simd_min(simd_min(a,b),simd_min(c,d)) .>= end) { return }
            emit(a,b,c,d,kind)
        }
        for id in collect(paving,origin,end) { surface(panels.advanced(by:Int(id)),.pavement) }
        for id in gutters.at(origin.x,origin.y) {
            let p = rivers.advanced(by:Int(id))
            surface(p,p[8] != 0 ? .road : .path)
        }
    }
}

// Heights in the survey frame. "inside" leaves the exact perimeter of
// the registered rectangle to its neighbour, as in survey/levels.js.
extension StreetGround {
    func datum(_ a: Double,_ b: Double) -> Double {
        let p=Self.world(a,b)
        return terrain(p.x,p.y)
    }
    private func floorHeight(_ kind: Floors.Kind,_ a: Double,_ b: Double,_ h: Double,_ inside: Bool,_ id: Int=0) -> Double? {
        switch kind {
        case .church, .gate: return nil // These two decks use the original world-space point.
        case .steps:
            let p=plan.floors.steps[id], u=a-p.a, v=b-p.b
            let x=u*p.c-v*p.s, z=u*p.s+v*p.c
            for t in p.treads where z>=t.low && abs(x-t.axis)<=t.half {
                let end=t.high+(t.radius.map { sqrt($0*$0-x*x) } ?? 0)
                if z<=end { return max(h,t.y) }
            }
            return nil
        case .city: return plan.floors.city.level(id,a,b,h,ground:self)
        case .countryside: return plan.floors.north.level(id,a,b,h,ground:self)
        case .south: return plan.floors.south.level(id,a,b,h,ground:self)
        case .vale: return valeFloor(plan.floors.vale[id],a,b)
        case .alvescot: return alvescotFloor(a,b)
        case .ford:
            guard let y=plan.shores.fords[id].height(a,b) else { return nil }
            return max(y,datum(a,b))
        case .upland:
            for p in plan.floors.uplandSpans {
                let u=a-p.a, v=b-p.b, x=u*p.c+v*p.s
                guard x>=0 && x<=p.length && abs(v*p.c-u*p.s)<p.w/2 else { continue }
                let t=Self.unit(min(x,p.length-x)/9)
                return p.level*t+(x<p.length/2 ? p.start : p.end)*(1-t)
            }
            return nil
        case .northCanal: return northCanalFloor(a,b)
        case .lock: return lockFloor(a,b)
        case .hayfield: return liftFloor(2,a,b)
        case .canalBanks: return bankFloor(a,b)
        case .littlemore: return plan.floors.rail.littlemoreFloor(a,b)
        case .west: return plan.floors.rail.westFloor(a,b)
        case .radley: return plan.floors.rail.radleyFloor(a,b)
        case .horspath: return plan.floors.rail.horspathFloor(a,b)
        case .marston: return marstonFloor(a,b)
        case .mill: return inside ? millFloor(a,b) : nil
        case .witney: return millDeck(a,b)
        case .bampton: return Self.bamptonFloor(a,b,plan.floors)
        case .iffley: return iffleyFloor(a,b)
        case .ferry: return ferryFloor(a,b)
        case .plain: return plainFloor(a,b)
        case .wharf: return inside ? wharfFloor(a,b,h) : nil
        case .canal: return canalFloor(a,b)
        case .osney: return osneyFloor(a,b)
        case .station: return stationFloor(a,b,h)
        case .north: return northFloor(a,b)
        case .halt: return Self.haltFloor(a,b)
        case .swinford: return swinfordFloor(a,b)
        case .cogges:
            for (i,p) in plan.floors.coggesSpans.enumerated() {
                let u=a-p.a, v=b-p.b, x=u*p.c+v*p.s
                guard x>=0, x<=p.length, abs(v*p.c-u*p.s)<p.w/2 else { continue }
                let ends=western.cogges[i]
                if x<p.ramp { return ends.x+(p.level-ends.x)*x/p.ramp }
                if x>p.length-p.ramp { return ends.y+(p.level-ends.y)*(p.length-x)/p.ramp }
                return p.level
            }
            return nil
        case .hanborough:
            for p in plan.floors.hanborough {
                let u=a-p.a, v=b-p.b
                guard abs(u)<=p.end+4, abs(v)<=p.end+4 else { continue }
                let x=u*p.c+v*p.s, z=v*p.c-u*p.s
                if abs(x)<=p.end && abs(z)<=p.width/2+0.24 {
                    let t=max(0,(abs(x)-p.span)/(p.end-p.span))
                    return p.top+t*((x<0 ? p.left : p.right)-p.top)
                }
            }
            return nil
        case .market: return Self.marketFloor(a,b,h)
        case .folly: return follyFloor(a,b)
        case .tom:
            let rise = inside ? Self.tomRise(a,b) : 0
            return rise != 0 ? h+rise : nil
        case .keble: return Self.kebleFloor(a,b)
        case .motte:
            let c=cos(0.659), s=sin(0.659)
            let u=(a+31.85)*c-(b-308.45)*s, v = -(a+31.85)*s-(b-308.45)*c
            if abs(u)<=0.502 && v>=0 && v<3.04 {
                let t=v/(0.31*6)
                return t>1 ? 11.53-1.158 : 11.53+min(5,floor(t*6))/6*((11.53-1.158)-11.53)
            }
            let y=Self.relief(motte,a+71.5,b-262.5,80)
            return y>datum(a,b) ? y : nil
        case .stock:
            let u=(a+23)*2, v=(b-50)*2
            guard u<204, v<124 else { return nil }
            let rise=Self.relief(stock,u,v,205)
            return rise == 0 ? nil : h+rise
        case .refuge:
            let u=a-328.33, v=b-320.96
            return u*u+v*v<=1.024*1.024 ? datum(328.33,320.96)+0.156 : nil
        case .sheepwash:
            let u=a+548, v=b+80, run=abs(0.423*u+0.906*v)
            return abs(0.906*u-0.423*v)<2.25 && run<34 ? h+min(2.35,(34-run)*0.1175) : nil
        case .magdalen: return Self.magdalenFloor(a,b) ?? h
        case .cherwell, .parks:
            let park=kind == .parks
            for p in park ? levels.parksDecks : levels.cherwellDecks {
                let u=(a-p.x)*p.c+(b-p.z)*p.t, v=abs((b-p.z)*p.c-(a-p.x)*p.t)
                if u>=0 && u<=p.d && (park ? v<=p.w/2 : v<p.w/2) {
                    return p.y+(p.Y-p.y)*u/p.d+4*p.rise*u*(p.d-u)/(p.d*p.d)
                }
            }
            return nil
        case .schools:
            guard inside else { return nil }
            let c=cos(0.246), s=sin(0.246)
            let u=(a-552.4)*c-(b-117.8)*s, v=(a-552.4)*s+(b-117.8)*c+25.25
            guard u >= -32.1, u<=2.8 else { return h }
            let d = u < -6.1 && abs(v+10.68)<1.04 ? u+7.1 : min((u < -6.1 ? 5.9 : 13.42)-abs(v),2.8-u)
            return max(h,h+(0.572-h)*Self.unit(d))
        case .broad:
            let c=cos(0.246), s=sin(0.246), top=levels.broadLevels.x
            let u=(a-558.14)*c-(b-64.3)*s, v=(a-558.14)*s+(b-64.3)*c
            guard v > -44.3-0.39*8, v<=0.39-25.987, abs(u)<=(v < -40.4 ? 6.09 : 1.39) else { return h }
            if v > -25.987 { return max(h,top-0.135) }
            if v < -44.3 { return max(h,top+(levels.broadLevels.y-top)*(1+floor((-44.3-v)/0.39))/8) }
            return max(h,top)
        case .mary:
            guard inside else { return nil }
            let c=cos(-0.218), s=sin(-0.218)
            let x=(a-607)*c+(b-220.5)*s, z=(b-220.5)*c-(a-607)*s
            if z>=22.21 && z<=24.9 && abs(x+19.7125)<=5.46/2 { return datum(607,220.5)+0.227 }
            let d = -z-4.16
            guard d>=0, d<=3.56 else { return nil }
            let n=min(7,1+floor((3.56-d)/0.425))
            return abs(x)<=(n<=2 ? 4.83 : 8.41)/2 ? datum(607,220.5)+0.028+0.148*n : nil
        case .examination:
            let x=(882.34+845.89)/2, z=(266.23+259.94)/2
            guard inside, abs(a-x)<=3.5, abs(b-z)<=3.1 else { return nil }
            let angle=atan2(259.94-266.23,845.89-882.34), c=cos(angle), s=sin(angle)
            let u=(a-x)*c+(b-z)*s, v=(b-z)*c-(a-x)*s
            guard v>=0, v<=2.476, abs(u)<=5.74/2 else { return nil }
            return datum(x,z)+min(3,1+floor((2.476-v)/0.252))*0.462/3
        }
    }

    private static func relief(_ data: NSData,_ x: Double,_ z: Double,_ stride: Int) -> Double {
        let i=Int(x), j=Int(z), u=x-Double(i), v=z-Double(j)
        let y=data.bytes.assumingMemoryBound(to:Float.self).advanced(by:j*stride+i)
        if u+v<=1 { return (1-u-v)*Double(y[0])+u*Double(y[1])+v*Double(y[stride]) }
        return (u+v-1)*Double(y[stride+1])+(1-v)*Double(y[1])+(1-u)*Double(y[stride])
    }

    private static func tomRise(_ a: Double,_ b: Double) -> Double {
        let c=cos(0.092), s=sin(0.092), walk=4*0.18+0.065
        let x=c*(a-464)-s*(b-508), z=s*(a-464)+c*(b-508)
        guard x >= -41.5, x<=53.5, z >= -52, z<=42 else { return 0 }
        if z < -41 { return x>34 ? max(0,walk-(-41-z)*0.11) : 0 }
        if x>42.5 { return max(0,walk-(x-42.5)*0.11)*min(1,(42-z)/1.2) }
        if x < -36.8+3*0.41 && abs(z-2.75)<4.8 {
            return 0.065+0.18*max(0,ceil((abs(z-2.75)-4.8)/0.41+3))
        }
        let r=max(abs(x),abs(z))
        if r>=36.8 { return walk }
        return r<36.8-3*0.41 ? 0 : 0.065+max(0,ceil((r-36.8)/0.41+3))*0.18
    }

    private static func kebleFloor(_ a: Double,_ b: Double) -> Double? {
        let x=(a-367)*cos(0.31)-(b+455)*sin(0.31), z=(a-367)*sin(0.31)+(b+455)*cos(0.31)
        guard x >= -70.2, x <= -4.9, z >= -65.98, z<=5.2 else { return nil }
        let u=(x+37.65)*cos(0.032)-(z+29.4)*sin(0.032), v=(x+37.65)*sin(0.032)+(z+29.4)*cos(0.032)
        let depth=8-hypot(max(0,abs(u)-27+8),max(0,abs(v)-26.55+8))
        if depth<=0 { return -0.74 }
        if depth>=3.2 { return -2.06 }
        let path=abs(u+11.68)<=1.84 || abs(v-5.78)<=1.84, f=depth/3.2
        return -0.74-(-0.74+2.06)*(path ? floor(f*8)/8 : f)
    }

    private func follyFloor(_ a: Double,_ b: Double) -> Double? {
        let d=a-(432+0.086*(b-900)), station=b+0.086*d/(1+0.086*0.086)
        let deck=54.86+3.65-64
        if station>=920 && station<=1000 && abs(d)<6.05 { return deck+0.037 }
        if a>=444 && a<=455 && b>=962.8 && b<=965.25 { return deck-3.148 }
        if a>=449.26 && a<=451.74 && b>965.25 && b<969 { return deck-2.995+0.166*floor((b-965.25)/0.38) }
        guard b>=964, b<=988 else { return nil }
        let west=a<438, v=west ? -d : d
        if b>=(west ? 965 : 969) && b<=(west ? 985 : 987.5) && v>=5.8 && v<=10.8 {
            return deck-1.51*(v-5.8)/5
        }
        let bank=plan.floors.islandBanks[west ? 0 : 1]
        var p=bank.last!, inside=false
        for q in bank {
            if (q.y>b) != (p.y>b) && a<q.x+(p.x-q.x)*(b-q.y)/(p.y-q.y) { inside.toggle() }
            p=q
        }
        return inside ? deck-1.51 : nil
    }

    // The market's aisle channels continue to the four north sills. Use
    // the actual grille pitch and the fall on either side of each channel.
    private static let aisles = [-17.8,-4.25,9.4,21.4], sills = [0.574,0.684,0.413,0.395]
    private static func tileTop(_ u: Double,_ v: Double) -> Double {
        var d=Double.infinity
        for x in aisles { d=min(d,abs(abs(u-x)-1.78)) }
        let fall=max(0,1-d/1.66)*0.011+max(0,1-d/0.096)*0.009
        return 0.025-fall*unit(32-v)
    }
    private static func marketFloor(_ a: Double,_ b: Double,_ h: Double) -> Double? {
        let c=cos(-0.217), s=sin(-0.217), stretch=hypot(1.0,0.35)
        let u=c*(a-411.35)+s*(b-276.5), v=35-s*(a-411.35)+c*(b-276.5)
        guard abs(u)<=25.5, v<=51.6 else { return nil }
        let north = -48-0.35*u
        if v<north {
            let d=(north-v)/stretch
            for (i,axis) in aisles.enumerated() {
                let x=(u-axis)*stretch+0.35*d, depth=sills[i]+(i<2 ? 0.00766 : -0.001405)*x
                if abs(x)<=1.715 && d<=depth {
                    let y=tileTop(axis+x/stretch,-48-0.35*axis-0.35*x/stretch)
                    return h+y+((i==0 ? 0.09 : 0.104)-y)*d/depth
                }
            }
            return nil
        }
        if v<=35 {
            for x in aisles {
                let channel=x+(u>x ? 1.78 : u<x ? -1.78 : 0)
                if abs(u-channel)>0.076 { continue }
                let start = -48-0.35*channel+2.5
                let z=start+max(0,floor((v-start)/5.4+0.5))*5.4
                if z<30.76 && abs(z-v)<0.228 { return h+0.022 }
            }
            return h+tileTop(u,v)
        }
        for x in [-19.9,-5.6,9.3,21.6] where abs(u-x)<1.8 {
            return h+0.025+0.095*max(0,1-(51.6-v)/2.24)
        }
        return nil
    }
}

extension StreetGround {
    private func millRoad(_ a: Double,_ b: Double) -> Double? {
        guard a >= -196, a <= -47, b>=139, b<=432 else { return nil }
        for p in plan.floors.millBridges where abs(b-p.z)<=18 {
            let u=(a-p.x)*p.c+(b-p.z)*p.t, v=abs((b-p.z)*p.c-(a-p.x)*p.t)
            if v<=p.edge && abs(u)<=p.end { return p.road(u)+(v>=p.kerb ? 0.1 : 0) }
        }
        return nil
    }
    private func millFloor(_ a: Double,_ b: Double) -> Double? {
        if let y=millRoad(a,b) { return y }
        if b>192 && b<325 {
            for p in plan.floors.stairs {
                let u=(a-p.x)*p.c-(b-p.z)*p.s, v=(p.x-a)*p.s+(p.z-b)*p.c
                if abs(u)<=p.width/2 && v>=0 && v<=p.run {
                    return p.levels[min(p.levels.count-1,Int(v/0.264))]
                }
            }
        }
        // Preserve first-hit order where the mitred ramp, doorstep and
        // mill yard share a diagonal.
        for i in mill.at(a,b) {
            let tri=plan.floors.triangles[Int(i)], p=tri[0], q=tri[1]-p, r=tri[2]-p
            let area=q.x*r.z-r.x*q.z, s=((a-p.x)*r.z-r.x*(b-p.z))/area
            if s<0 || s>1 { continue }
            let t=(q.x*(b-p.z)-(a-p.x)*q.z)/area
            if t>=0 && s+t<=1 { return p.y+s*q.y+t*r.y }
        }
        return nil
    }

    private func canalFloor(_ a: Double,_ b: Double) -> Double? {
        if b>139 && b<169 && a > -196 && a < -124 { return millRoad(a,b) }
        for (i,p) in plan.floors.bridges.enumerated() {
            let u=(a-p.x)*p.c-(b-p.z)*p.t, v=(a-p.x)*p.t+(b-p.z)*p.c
            if abs(v)>p.d/2 { continue }
            let run=abs(u)-p.w/2
            if i == 2 {
                if run>p.ramp+1.23 { continue }
                let toe=plan.still[0]+0.48
                if run<=0 { return p.y }
                if run>=p.ramp { return toe }
                return p.y+(toe-p.y)*(floor(11*run/p.ramp)+0.5)/11
            }
            if abs(u)>p.w/2+p.ramp { continue }
            let end=levels.canalEnds[i][u>0 ? 1 : 0]
            return p.y+(end-p.y)*max(0,run)/p.ramp
        }
        if a > -491 && a < -478 {
            for p in plan.floors.spans {
                let x=(a-p.a)*p.c+(b-p.b)*p.s, z=(b-p.b)*p.c-(a-p.a)*p.s
                if abs(z)>0.9 { continue }
                let t=(x-p.start*z)/(p.w+(p.end-p.start)*z)
                if t>=0 && t<=1 { return p.y+p.rise*t }
            }
            return nil
        }
        let run=b+814.25
        return run>=0 && run<=8.4 && abs(a+583.8+run*0.21)<1.16 ? -3.23-2.73*run/8.4 : nil
    }

    private func wharfFloor(_ x: Double,_ z: Double,_ ground: Double) -> Double? {
        if x < -200 {
            let a=x+226.977, b=z-112.151, yaw=atan2(27.58,-44.32), c=cos(yaw), t=sin(yaw)
            let run = -a*t-b*c
            guard abs(a*c-b*t)<=1.44/2, run >= -1.44, run<0.34*5 else { return nil }
            return max(ground,-6.224-max(0,1+floor(run/0.34))*0.16)
        }
        let level=plan.still[0]
        if z<156 {
            let p=plan.floors.millBridges[0], a=x-p.x, b=z-p.z
            let u=a*p.c+b*p.t, run=a*p.t-b*p.c-p.edge
            guard run>=0, run<12, abs(u-4.89)<1.11 || abs(u-22.14)<1.11 else { return nil }
            let top=p.road(u)+0.1
            return max(ground,top+(level+0.18-top)*run/12)
        }
        for p in plan.floors.wharf {
            let a=x-p.x, b=z-p.z, v=a*p.t-b*p.c
            if v < -0.16 || v>3.34 { continue }
            let u=a*p.c+b*p.t
            if u > -0.39 && u<p.length+0.39 { return max(ground,level+(v<0.59 ? 0.54 : 0.51)) }
        }
        for p in plan.floors.wharfAprons {
            let a=x-p.x, b=z-p.z, u=a*p.c+b*p.t
            if u >= (p.head == nil ? -1.26 : 0) && u<p.run && abs(a*p.t-b*p.c)<p.width/2 {
                return max(ground,level+(p.head ?? 0.503)-p.drop*max(0,u)/p.run)
            }
        }
        return nil
    }

    private func osneyFloor(_ a: Double,_ b: Double) -> Double? {
        let plan=plan.floors.osney
        for (i,p) in plan.road.enumerated() {
            let x=a-p.x, z=b-p.z, v=abs(x*p.s+z*p.c)
            if abs(x*p.c-z*p.s)<=p.w/2 && v<=p.d/2 { return i==0 && v>4.85 ? p.y+0.098 : p.y }
        }
        if a >= -718 && a <= -596 && b>=586 && b<=686 {
            let dx=a+641.9, dz=b-636.1, c=cos(0.622), s=sin(0.622)
            let v=abs(dx*c-dz*s)
            if v>=2.56 && v<=4.12 && abs(dx*s+dz*c)<=17.96 { return -7.23 }
            for p in plan.lock {
                let x=a-p.x, z=b-p.z
                if abs(x*p.c-z*p.s)<p.w/2 && abs(x*p.s+z*p.c)<p.d/2 { return p.y }
            }
        }
        if a >= -860 && a <= -645 && b >= -84 && b <= -39 {
            if b >= -78.05 && b <= -58.34 && abs(a+649-(b+78)*1.6/19.6)<1.08 {
                return 190.2*0.3048-64-0.22*Self.unit((b+63)/4.6)
            }
            if abs(a+752)<0.94 && b >= -67 && b <= -43.5 { return plan.upper+0.09 }
            if a >= -754 && a <= -714 && abs(b+65.64-(a+752)*0.27)<1.07 { return plan.upper }
            if a >= -855.05 && a <= -777.95 && abs(b+47.2+(a+855)*0.25)<0.96 { return plan.lower }
            if a >= -705 && a <= -697 && abs(b+76)<1.22 { return plan.upper }
            if a >= -680 && a <= -668 && abs(b+82)<1.22 { return plan.upper }
        }
        for p in plan.spans {
            let x=a-p.x, z=b-p.z
            if abs(x*p.c-z*p.s)<=p.w/2 && abs(x*p.s+z*p.c)<=p.d/2 { return p.y }
        }
        let along=(a+713)*cos(-1.34)-(b-277.3)*sin(-1.34)
        let cross=(a+713)*sin(-1.34)+(b-277.3)*cos(-1.34)
        if along>=0 && along<=17.5 && abs(cross)<=0.88 { return plan.deckLevel+0.12-2.71*along/17.5 }
        let x=a+688, z=b-270, c=cos(0.079), s=sin(0.079)
        let u=x*c-z*s, v=abs(x*s+z*c)
        return u >= -29 && u<=17 && v<=5.56 ? plan.deckLevel+(v>3.865 ? 0.12 : 0) : nil
    }
}

extension StreetGround {
    // Botley Road and the footway pass below the GWR tracks. Approach
    // boards and subway steps take precedence over the platform plane.
    private func stationFloor(_ a: Double,_ b: Double,_ h: Double) -> Double {
        let rail = -4.54
        if b < -15 {
            guard b > -853, b < -819, a > -760, a < -620 else { return h }
            let x=a+704, z=b+838, c=cos(-0.172), t=sin(-0.172), u=x*c-z*t
            guard abs(z*c+x*t)<=2.96, u >= -52, u<=81 else { return h }
            if u<=44 { return max(h,-0.48-max(0,abs(u)-20)*(u<0 ? 0.093 : 0.046)) }
            let f=(u-44)/37
            return max(h,(1-f)*(-0.48-24*0.046)+f*(-2.6))
        }
        if b>229 {
            let dx=a-(-571.6+0.196*248), dz=b-248, c=cos(atan(0.052)), s=sin(atan(0.052))
            let x=dx*c-dz*s, z=dx*s+dz*c
            guard abs(x)<=52 else { return h }
            let path=plan.floors.foot
            var i=1
            while i<path.count-1 && x>path[i].x { i+=1 }
            let p=path[i-1], q=path[i]
            guard abs(z-(p.y+(q.y-p.y)*(x-p.x)/(q.x-p.x)))<1.36 else { return h }
            let t=max(0,(abs(x)-48)/4), y = -3.41+max(0,abs(x)-10)*(x<0 ? 0.021 : 0.027)
            return (1-t)*(rail+y)+t*h
        }
        let along=cos(atan(0.196)), signed=(a-(-571.6+0.196*b))*along
        let u=abs(signed), v=(a+571.6)*sin(atan(0.196))+b*along
        if signed>=39.77-0.129 && signed<=39.77+2*1.12 && abs(v-149.6)<2*1.12 { return rail+0.1165 }
        let x=u-(signed>0 ? 22.4 : 19.1)
        if u>=14.55 && v>=109 && v<=174 && x<=2.71 {
            if abs(v-143.5)<2.25 && x<0.82+3*0.354 {
                return rail+0.77-(0.77-0.13)/4*max(0,1+floor((x-0.82)/0.354))
            }
            if x>=0 { return rail+0.13 }
        }
        if u>=12.84-2.4/2 && u<=12.84+2.4/2 && v>=166.1 && v<=166.1+24*0.3+2.4 {
            return rail+(0.77-0.16*min(24,1+floor((v-166.1)/0.3)))
        }
        if v >= -12 && v<=218 {
            if u>7.15 && u<15.86 { return rail+min(1,(v+12)/6,(218-v)/6)*(u<7.56 ? 0.864 : 0.77) }
            if u<7.15 { return rail+0.156 }
        }
        let c=cos(0.563), s=sin(0.563), bay=7.32, length=14*bay
        let across=abs((a+371.35)*c-(b-223.5)*s), d=(-371.35-a)*s+(223.5-b)*c
        guard across<=bay, d>=0 else { return h }
        if d>length {
            if d>length+10 || across>3.48-0.39 { return h }
            return -6.19+0.343-0.713*(d-length)/10
        }
        if d<34.4 { return -6.19-0.254*Self.unit((bay-d)/bay)+0.343*Self.unit((d-22)/(34.4-22)) }
        return -6.19+(across<3.48 ? 0.343 : 0.343-0.914)
    }
}

extension StreetGround {
    private func northFloor(_ a: Double,_ b: Double) -> Double? {
        let dx=a+2506, dz=b+5528, bearing=atan2(77.0,86.0), co=cos(bearing), si=sin(bearing)
        if abs(dx)<66 && abs(dz)<66 && abs(dx*co+dz*si)<30 && abs(dz*co-dx*si)<4.72 {
            return max(2.66,datum(a,b))
        }
        let u=a+6287, v=b+10154, c=cos(-0.636), s=sin(-0.636), top=33.28+0.86
        guard u >= -24, u<=133, v >= -100, v<=31 else { return nil }
        let x=u*c+v*s, z=v*c-u*s
        if x >= -17 && x<0 && z >= -9 && z<=10.9 { return top }
        if z>=1.72 && z<=5.69 && x>=0 && x<154 { return top-1.22*Self.unit((x-146)/8) }
        return nil
    }

    private static func haltFloor(_ a: Double,_ b: Double) -> Double? {
        func local(_ x: Double,_ z: Double,_ angle: Double) -> (Double,Double) {
            let c=cos(angle), s=sin(angle)
            return (c*(a-x)+s*(b-z),c*(b-z)-s*(a-x))
        }
        let (u,v)=local(711,2737,-0.68)
        if abs(u)<=44 && abs(v)<4.4 { return -1.66-0.085*max(0,abs(u)-10) }
        let (x,z)=local(728.88,2772.06,1.106)
        if abs(abs(z)-5.35)<0.98 {
            let start = -34.91+(z>0 ? 1.17 : -1.17)
            if x>=start-0.25 && x < -26 { return -6.94+(-1.66+6.94)*min(1,(-26-x)/(-26-start)) }
        }
        if abs(x)<=26 && abs(z)>=3.57 && abs(z)-3.57<3.5 { return -6.94 }
        let (i,j)=local(1360,3695,0.537)
        if i>26 && i<30 && abs(j-3.9)<1.1 { return -5.23-(i-26)*0.368 }
        if abs(i)<=26 && j>=1.75 && j-1.75<3.5 { return -5.23 }
        let (l,r)=local(336.6,1949,1.045)
        return abs(l)<22 && abs(r)>3.46 && abs(r)<6.7 ? -6.6 : nil
    }

    private func northCanalFloor(_ a: Double,_ b: Double) -> Double? {
        guard a >= -2810, a <= -430, b >= -7800, b <= -85 else { return nil }
        for (i,p) in plan.floors.arches.enumerated() {
            let dx=a-p.a, dz=b-p.b
            if abs(dx)>34 || abs(dz)>34 { continue }
            let x=dx*p.c+dz*p.s, z=dz*p.c-dx*p.s
            let u=abs(x), beyond=abs(z)-(p.width/2+0.17)
            guard u<p.length, beyond<3.8, beyond<=0 || u>9 else { continue }
            let t=u/p.length, end=levels.northCanalEnds[i][x>0 ? 1 : 0]
            let y=p.top+(end-p.top)*t*t*(3-2*t), tail=min(1,(p.length-u)/3)
            if beyond<=0 && tail==1 { return y }
            let h=datum(p.a+p.c*x-p.s*z,p.b+p.s*x+p.c*z)
            let bank=beyond>0 ? min(1,(u-9)/4)*(1-beyond/3.8) : 1
            return h+max(0,y-h)*bank*tail
        }
        for p in plan.floors.approaches {
            let u=a-p.a, v=b-p.b
            if abs(u)>14+p.apron || abs(v)>14+p.apron { continue }
            let x=u*p.c+v*p.s, z=v*p.c-u*p.s
            if x>p.w && x<p.w+p.apron && abs(z)<1.62 {
                let base=datum(p.a+x*p.c-z*p.s,p.b+x*p.s+z*p.c)
                return base+(p.H-base)*min(1,(1.62-abs(z))/0.72)*(1-(x-p.w)/p.apron)
            }
            if x >= -0.15 && x<=p.w+0.15 && abs(z)<1.08 { return p.h+(p.H-p.h)*x/p.w }
        }
        // Roundham's tail drops faster to pass below the arch. The
        // earthwork at Green and Duke's ends at the spill channel.
        for (i,p) in plan.floors.turf.enumerated() {
            let u=a-p.a, v=b-p.b
            if abs(u)>30 || abs(v)>30 { continue }
            let x=u*p.c+v*p.s, z=v*p.c-u*p.s, dx=max(0,abs(x)-16.3)
            let toe=(i==1 && z>0) || (i==2 && z<0) ? 7.83 : 10.9
            let edge=3.41+dx*(i==0 && x>0 ? 0.13 : 0.368)
            guard abs(x)<27, abs(z)<toe, abs(z)>=edge else { continue }
            let t=Self.unit((abs(z)-edge)/(toe-edge))
            let h=p.high+0.41-(x>0 ? (p.high-p.low)*dx/(i==0 ? 11.7 : 19.7) : 0)
            let base=datum(p.a+x*p.c-z*p.s,p.b+x*p.s+z*p.c)
            return base+max(0,h-base)*(1-t)*(1-dx/10.7)
        }
        return nil
    }

    private func lockFloor(_ a: Double,_ b: Double) -> Double? {
        guard a <= -430, b <= -85, a >= -2690, b >= -7560 else { return nil }
        for p in plan.shores.locks {
            let u=a-p.a, v=b-p.b
            if abs(u)>20 || abs(v)>20 { continue }
            let x=u*p.c+v*p.s, z=v*p.c-u*p.s
            if abs(x)>16.3 || abs(z)>3.43 { continue }
            let inset=z>0 && abs(abs(x+1.29)-12.9)<1.32
            if abs(z)>=1.12+(inset ? 0.38 : 0) { return p.high+0.48 }
        }
        return nil
    }

    private func liftFloor(_ i: Int,_ a: Double,_ b: Double) -> Double? {
        let p=plan.floors.lifts[i], u=a-p.a, v=b-p.b
        guard abs(u)<=11, abs(v)<=9 else { return nil }
        let x=u*p.c+v*p.s, z=v*p.c-u*p.s
        guard abs(x)>=3.08, abs(x)<=10, abs(z)<=p.width/2 else { return nil }
        let k=x>0 ? 10.0 : -10.0, seat=plan.still[0]+1.18
        let end=i==2 ? levels.hayfieldEnds[x>0 ? 1 : 0] : datum(p.a+k*p.c,p.b+k*p.s)+0.035
        return max(datum(a,b),seat+(end-seat)*max(0,(abs(x)-4)/6))
    }

    private func bankFloor(_ a: Double,_ b: Double) -> Double? {
        guard b >= -2539, b <= -797 else { return nil }
        if b < -2257 { return liftFloor(0,a,b) ?? liftFloor(1,a,b) }
        let p=plan.floors.returns[b > -821 ? 1 : 0], x=a-p.landing.x, z=b-p.landing.y
        let u=(x*p.dx+z*p.dz)/p.length, v=(z*p.dx-x*p.dz)/p.length
        guard u>=v*p.skew, u<=p.length, abs(v)<=1.19 else { return nil }
        let bridge=plan.floors.bridges[0], h=levels.canalEnds[0].x
        let crest=bridge.y+(h-bridge.y)*(-p.u-v*p.slide-bridge.w/2)/bridge.ramp
        return crest+(p.toe-crest)*(u-v*p.skew)/(p.length-v*p.skew)
    }

    private func alvescotFloor(_ a: Double,_ b: Double) -> Double? {
        if a > -24300 && a < -24205 && b > -2048 && b < -1998 {
            for ford in plan.floors.shilton { if let h=ford.height(a,b) { return h } }
            return nil
        }
        for p in plan.floors.railBridges {
            let u=a-p.a, v=b-p.b, x=u*p.c+v*p.s, z=v*p.c-u*p.s
            let end=min(p.west+x,p.east-x), side=p.w/2-abs(z)
            guard end>=0, side>=0 else { continue }
            let t=abs(x)<17 ? 1 : min(1,end/4,side/0.9)
            let length=x<0 ? p.west : p.east
            let y=p.y+((x<0 ? p.start : p.end)-p.y)*max(0,abs(x)-7)/(length-7)
            return t==1 ? y : y+(1-t)*(datum(a,b)-y)
        }
        guard a >= -23324, a <= -23230, b>=2294, b<=2384 else { return nil }
        let d=hypot(60.0,58.9), c=60/d, s = -58.9/d
        let x=(a+23300)*c+(b-2352.5)*s, z=(b-2352.5)*c-(a+23300)*s
        if abs(x-51)<=1.32 && z>=6.15 && z<=14 { return 14.34+1.06*(14-z)/7.85 }
        if x >= -24 && x<=76 && z>=1.6 && z<=6.15 { return 14.6+0.8*min(1,(x+24)/6,(76-x)/6) }
        return nil
    }

    private func marstonFloor(_ a: Double,_ b: Double) -> Double? {
        if abs(a-803.7)<3.2 && abs(b+2483)<1.07 {
            let t=(a-800.5)/6.4
            return datum(800.5,-2483)*(1-t)+datum(806.9,-2483)*t+0.109
        }
        let u=abs(a-946)-11.82
        guard abs(b+2469)<=1.12, u >= -2.12, u<=6.5 else { return nil }
        let top=55.94-64+0.455+max(0,min(1.91,u-2))*0.051
        if u<3.91 { return top }
        let t=smooth(3.91,6.5,u)
        return top*(1-t)+datum(a,b)*t
    }

    private func swinfordFloor(_ a: Double,_ b: Double) -> Double? {
        func slip(_ z: Double) -> Double { -14.48+(z+14.3644)*(z > -14.3644 ? 0.17837 : -0.30174) }
        for (i,p) in plan.floors.swinford.enumerated() {
            let u=a-p.a, v=b-p.b, x=u*p.c+v*p.s, z=v*p.c-u*p.s
            func grade(_ x: Double) -> Double {
                let d=abs(x)
                if d<=p.r { return p.top-p.fall*d/p.r }
                let end=x<0 ? -p.west : p.east
                func ground(_ z: Double) -> Double { datum(p.a+p.c*end-p.s*z,p.b+p.s*end+p.c*z) }
                let y=(i==2 ? min(ground(-p.width/2),ground(0),ground(p.width/2)) : ground(0))-0.032
                return p.top-p.fall+(y-p.top+p.fall)*(d-p.r)/(abs(end)-p.r)
            }
            if i==1 && z >= -20 && z < -3.32 && abs(x-slip(z))<=1.84 {
                if z >= -3.65 { return max(grade(x),datum(a,b)) }
                let q=slip(-20)+x-slip(z), y=grade(slip(-3.65)+x-slip(z))
                let h=datum(p.a+p.c*q-p.s*(-20),p.b+p.s*q+p.c*(-20))-0.04
                return max(y+(h-y)*(z+3.65)/(-20+3.65),datum(a,b))
            }
            if x >= -p.west && x<=p.east && abs(z)<=p.width/2+0.13 { return max(grade(x),datum(a,b)) }
        }
        return valeFloor(plan.floors.chil,a,b)
    }

    private func valeFloor(_ p: Floors.Vale,_ a: Double,_ b: Double) -> Double? {
        let x=(a-p.a)*p.c+(b-p.b)*p.s, z=(b-p.b)*p.c-(a-p.a)*p.s
        guard x >= -p.west, x<=p.east, abs(z)<=p.w/2+0.04 else { return nil }
        if abs(x)<=p.r { return max(p.y,datum(a,b)) }
        let length=x<0 ? p.west : p.east, end=x<0 ? -length : length, t=(abs(x)-p.r)/(length-p.r)
        return max(p.y+(datum(p.a+end*p.c,p.b+end*p.s)-0.07-p.y)*t,datum(a,b))
    }
}

extension StreetGround {
    // The track axes are in survey metres. A level crossing, unlike a
    // station, uses the gate's world-space axes shared with the train.
    private struct RailFloors: Decodable {
        struct Gate: Decodable { let x,z,c,s,head,width,deck,reach: Double }
        struct Station: Decodable {
            let a,b,c,s,h: Double
            func local(_ u: Double,_ v: Double) -> (Double, Double) {
                ((u-a)*c+(v-b)*s,(v-b)*c-(u-a)*s)
            }
        }
        struct West: Decodable { let station: Station, edge,back,half: Double }
        struct Halt: Decodable { let station: Station, road: Double }
        let gates: [Gate], west: [West], halts: [Halt]
        let radley, littlemore: Station, radleyPlatforms: [SIMD4<Double>]

        func littlemoreFloor(_ a: Double,_ b: Double) -> Double? {
            guard abs(a-littlemore.a)<=96, abs(b-littlemore.b)<=85 else { return nil }
            let (x,z)=littlemore.local(a,b)
            if abs(x+75)<5.02 && abs(z)<=15 { return 9.31-0.039*max(0,abs(z)-9) }
            if z>=1.74 && z<=7.72 && abs(x)<=32 {
                return littlemore.h+0.86-1.22*StreetGround.unit((abs(x)-25)/7)
            }
            return nil
        }

        func westFloor(_ a: Double,_ b: Double) -> Double? {
            for (i,p) in west.enumerated() {
                if abs(a-p.station.a)>65 || abs(b-p.station.b)>39 { continue }
                let (x,z)=p.station.local(a,b), margin=p.half-abs(x), top=p.station.h+0.86
                if (i==0 || z<0) && abs(z)>=p.edge && abs(z)<=p.back && margin >= -7 {
                    return top+1.22*min(0,margin/7)
                }
                if i==0 {
                    if abs(x+8.5)<1.73 && z < -p.back && z >= -p.back-2.1 { return top+1.22*(z+p.back)/2.1 }
                    if abs(x-46)<1.25 && abs(z)<4.5 { return p.station.h-0.04 }
                }
            }
            return nil
        }

        func radleyFloor(_ a: Double,_ b: Double) -> Double? {
            if abs(b-7504-0.018*(a-1626))<3.85 && abs(a-1626)<26 { return -0.14 }
            let (x,z)=radley.local(a,b), top=radley.h+0.86
            if abs(x+18)<1.06 && abs(z)<7.23+1.05 { return top+5.03 }
            if abs(abs(z)-7.23)<1.04 && x >= -17 && x < -8 { return top+5.03*(-8-x)/9 }
            for p in radleyPlatforms where z>=p.z && z<=p.w && x>p.x-7 && x<p.y+7 {
                return top-1.22*StreetGround.unit(max(p.x-x,x-p.y)/7)
            }
            return nil
        }

        func horspathFloor(_ a: Double,_ b: Double) -> Double? {
            guard a>=4420, a<=6490, b<=3010, b>=1579 else { return nil }
            for (i,p) in halts.enumerated() {
                let station=p.station, (x,z)=station.local(a,b)
                if i==0 {
                    if abs(a-station.a)<22 && abs(z)<3.55 && abs(x)<18 { return station.h }
                    continue
                }
                if abs(a-station.a)>80 || abs(b-station.b)>80 { continue }
                let top=station.h+1.04
                if x >= -66 && x <= -12 && z >= -5.55 && z <= -1.74 { return top+(x+19)*0.013 }
                if abs(x+14)<1.08 && z < -5.55 && z >= -23.55 {
                    return p.road+(top+5*0.013-p.road)*(z+23.55)/18
                }
            }
            return nil
        }
    }

    private func gateHeight(_ id: Int,_ x: Double,_ z: Double) -> Double? {
        let p=plan.floors.rail.gates[id], dx=x-p.x, dz=z-p.z
        guard abs(dx)<=35, abs(dz)<=35 else { return nil }
        let u=dx*p.c+dz*p.s, v=dz*p.c-dx*p.s
        guard abs(u)<p.reach+19, abs(v)<=p.width/2, abs(u)<=p.deck+2 else { return nil }
        let y=p.head-0.04
        if abs(u)<=p.deck { return y }
        let end=u<0 ? -(p.deck+2) : p.deck+2
        let h=terrain(p.x+p.c*end-p.s*v,p.z+p.s*end+p.c*v)+0.012
        return y+(h-y)*smooth(0,2,abs(u)-p.deck)
    }

    func millDeck(_ a: Double,_ b: Double) -> Double? {
        guard a >= -15665, a <= -15465, b >= -3910, b <= -3788 else { return nil }
        for room in plan.floors.rooms {
            let p=room.local(a,b)
            if abs(p.x)>room.width/2 { continue }
            if p.y<=0 && p.y >= -room.depth { return room.floor }
            for d in room.doors {
                let t=(d.rear ? d.z-p.y : p.y)/d.length
                if t>=0 && t<=1 && abs(p.x-d.x)<d.width/2+0.12 { return room.floor+(d.level-room.floor)*t }
            }
        }
        return nil
    }

    private static func magdalenFloor(_ a: Double,_ b: Double) -> Double? {
        let c=cos(0.715), s=sin(0.715)
        let x=c*(a-1113.18)+s*(b-386.05), z=c*(b-386.05)-s*(a-1113.18)
        guard x>=0, x<=134.74, abs(z)<7.24+2.71*max(0,min(1,(x-55.55)/3.84,(77.73-x)/3.84)) else { return nil }
        let t=x/134.74, m=2*t-1
        return 59.96-64-(0.525+0.189*t)*(m*m)+(abs(z)>5.04 ? 0.124 : 0)
    }

    private func plainFloor(_ a: Double,_ b: Double) -> Double? {
        guard a>=1083, a<=1179, b>=499, b<=731 else { return nil }
        for p in levels.plainCrossings {
            let x=a-p.x, z=b-p.z, u=x*p.c+z*p.t
            if u<0 || u>p.length || abs(z*p.c-x*p.t)>p.w*0.515 { continue }
            let t=u/p.length
            return p.left+(p.right-p.left)*t+p.camber*4*t*(1-t)
        }
        return nil
    }

    private func iffleyFloor(_ a: Double,_ b: Double) -> Double? {
        guard a>=1155, a<=1600, b>=1794, b<=2948, b<=1820 || b>=2716 else { return nil }
        for p in plan.shores.crossings {
            let x=a-p.x, z=b-p.z, t=(x*p.dx+z*p.dz)/(p.d*p.d), v=(z*p.dx-x*p.dz)/p.d
            if p.quay {
                let d=hypot(14.0,26.0), u=t*p.d
                let edge=(4.4*sqrt(5.0)-13-2*max(0,u)/d)*d/66
                if u >= -3 && u<=p.d+0.06 && v>=edge && v<=p.w/2 {
                    return u<0 ? p.y+(p.y+8.82-0.205*v)*u/3 : p.y+(p.Y-p.y)*u/d
                }
            } else if t >= -0.06/p.d && t<=1+0.06/p.d && abs(v)<p.w/2 {
                return p.y+(p.Y-p.y)*t
            }
        }
        return nil
    }

    private func ferryFloor(_ a: Double,_ b: Double) -> Double? {
        for p in plan.shores.ferryStages {
            let x=a-p.a, z=b-p.b, u=abs(p.c*x+p.t*z-p.l/2), v=p.c*z-p.t*x
            if u<=p.l/2 && abs(v)<=p.half { return p.deck }
            if u<=p.walk && v>p.half && v<=p.reach { return p.deck+(p.land-p.deck)*(v-p.half)/(p.reach-p.half) }
        }
        return nil
    }

    private static let bamptonC=cos(-atan(0.621)), bamptonS=sin(-atan(0.621))
    private static func bamptonLocal(_ a: Double,_ b: Double) -> SIMD2<Double> {
        let u=a+20387.6, v=b-441
        return SIMD2(u*bamptonC+v*bamptonS,v*bamptonC-u*bamptonS)
    }
    private static func bamptonFloor(_ a: Double,_ b: Double,_ floors: Floors) -> Double? {
        for p in floors.bamptonBridges {
            let u=a-p.a, v=b-p.b
            if abs(u)>28 || abs(v)>80 { continue }
            let c=cos(p.yaw), s=sin(p.yaw), x=u*c+v*s
            if x >= -p.north && x<=p.south && abs(v*c-u*s)<=p.width/2 {
                let t=max(0,abs(x)-8)/((x<0 ? p.north : p.south)-8)
                return p.top+t*((x<0 ? p.start : p.end)-p.top)
            }
        }
        for p in floors.bamptonBoards {
            let u=a-p.x, v=b-p.y, z=abs(v*bamptonC-u*bamptonS)
            if abs(u*bamptonC+v*bamptonS)<3.6 && z<=3.2 { return p.z+0.256*min(1,(3.2-z)/1.8) }
        }
        let local=bamptonLocal(a,b), x=local.x, z=local.y
        guard x >= -290, x <= -39, z >= -9, z<=16 else { return nil }
        if x >= -148 && x <= -42 && ((z >= -8.46 && z <= -4.23) || (z>=3.28 && z<=7.76)) {
            return 9.42+0.256+(1.21-0.256)*min(1,(x+148)/9,(-42-x)/9)
        }
        if x >= -42 && z >= -8.46 && z<=7.76 { return 9.42+0.256 }
        if abs(x+93)<1.4 && z>=7.76 && z<=15.33 { return 9.42+1.21*(15.33-z)/(15.33-7.76) }
        if x >= -117.5 && x <= -99.7 && z>7.76 && z<=12.54 { return 9.42+1.21 }
        if abs(x+108.6)<=1.1 && z>12.54 && z<14.92 { return 9.42+(7-floor((z-12.54)/0.34))*1.21/8 }
        if x >= -266 && x <= -254 && z>=7.66 && z<=13.4 { return 9.42+1.24 }
        return nil
    }
}

extension StreetGround {
    // At the upper Windrush the visible bank folds back over a recess.
    // Intersect both triangles of every row and stand on the upper skin.
    private func channelFoot(_ a: Double,_ b: Double,_ h: Double) -> Double {
        var top=h
        func triangle(_ p: Lane,_ q: Lane,_ r: Lane) {
            let u=q[0]-p[0], v=q[1]-p[1], x=r[0]-p[0], z=r[1]-p[1], area=u*z-v*x
            if abs(area)<1e-8 { return }
            let s=((a-p[0])*z-(b-p[1])*x)/area, t=((b-p[1])*u-(a-p[0])*v)/area
            if s >= -1e-7 && t >= -1e-7 && s+t<=1.0000001 { top=max(top,p[2]+s*(q[2]-p[2])+t*(r[2]-p[2])) }
        }
        for index in banks.at(a,b) {
            let r=rows.advanced(by:Int(index)), l=r.advanced(by:-33)
            for j in stride(from:3,to:33,by:3) {
                triangle(l+j-3,l+j,r+j-3)
                triangle(r+j-3,r+j,l+j)
            }
        }
        return top
    }

    private func protectedBank(_ a: Double,_ b: Double,_ tow: Double) -> Bool {
        if a > -26451 && a < -26246 && b > -3849 && b < -3640 {
            if plan.shores.fords.contains(where:{ $0.height(a,b) != nil }) { return true }
        }
        if a > -1963 && a < -1923 && b>194 && b<214 && osneyFloor(a,b) != nil { return true }
        if a>347 && a<494 && b>950 && b<993 { return true }
        if a>1400 && a<1642 && b>1965 && b<2870 && ferryFloor(a,b) != nil { return true }
        if a>1571 && a<1603 && b>2842 && b<2884 {
            let x=a-1594, z=b-2851
            if iffleyFloor(a,b) != nil || (abs(2*x+z)<10.4 && -x+2*z > -4 && -x+2*z<74) { return true }
        }
        if a>972 && a<1116 && b>394 && b<553 {
            let garden=plan.shores.gardenBank
            for i in 1..<garden.count {
                let p=garden[i-1], q=garden[i]-p, x=a-p.x, z=b-p.y
                let t=Self.unit((x*q.x+z*q.y)/(q.x*q.x+q.y*q.y))
                if hypot(x-t*q.x,z-t*q.y)<2 { return true }
            }
        }
        if a > -2700 && a < -427 && b < -83 && b > -7560 {
            for p in plan.shores.locks {
                let x=a-p.a, z=b-p.b
                if abs(x)>30 || abs(z)>30 { continue }
                let v=abs(z*p.c-x*p.s)
                if p.isis && v>3.55 && tow<2.67 { continue }
                if abs(x*p.c+z*p.s)<22 && v<9 { return true }
            }
        }
        return false
    }

    private func lockSeat(_ a: Double,_ b: Double) -> SIMD2<Double>? {
        let x=a-1594, z=b-2851, u=(2*z-x)/sqrt(5.0), v=(2*x+z)/sqrt(5.0)
        guard v>=3.86, v<=9.5, u>=19, u<=32.9 else { return nil }
        var bed=plan.shores.lockHead+0.411-0.045*(v-4.05)-0.081*(1-smooth(0.96,1.91,abs(u-26.46)))
        var weight=smooth(3.86,4.13,v)*(1-smooth(5.57,7.26,v))*smooth(19,24,u)*(1-smooth(30.7,32.9,u))
        if v>5.5 && u>25, let p=plan.shores.crossings.first(where:{ $0.seat }) {
            let run=((a-p.x)*p.dx+(b-p.z)*p.dz)/p.d, across=((b-p.z)*p.dx-(a-p.x)*p.dz)/p.d
            let toe=mix(p.y,p.Y,Self.unit(run/p.d))-0.043
            let join=smooth(-1.53,-0.41,run)*(1-smooth(p.d+0.35,p.d+1.7,run))*(1-smooth(p.w/2+0.09,p.w/2+0.73,abs(across)))
            bed=mix(bed,toe,join)
            weight=max(weight,join)
        }
        return weight==0 ? nil : SIMD2(bed,weight)
    }

    private func bridgeSeat(_ a: Double,_ b: Double,_ height: Double) -> Double {
        guard a >= -16822, a <= -14714, b >= -4546, b <= -3137 else { return height }
        for (i,p) in plan.floors.coggesSpans.enumerated() {
            let u=a-p.a, v=b-p.b, along=u*p.c+v*p.s
            if along < -1.15 || along>p.length+1.15 { continue }
            let edge=abs(v*p.c-u*p.s)-p.w/2
            if edge>1.15 { continue }
            let x=min(p.length,max(0,along)), ends=western.cogges[i]
            let y: Double
            if x<p.ramp { y=ends.x+(p.level-ends.x)*x/p.ramp }
            else if x>p.length-p.ramp { y=ends.y+(p.level-ends.y)*(p.length-x)/p.ramp }
            else { y=p.level }
            return mix(min(height,y-0.12),height,smooth(0.15,1.15,max(edge,abs(x-along))))
        }
        return height
    }

    private func towHeight(_ a: Double,_ b: Double,_ d: Double,_ water: Double,_ h: Double,
                           _ margin: Margin,_ fold: Double,_ distance: Double) -> Double? {
        let path=b > -3338 ? distance : abs(d-1.74)
        let tow=1-smooth(1.27,2.55+0.12*fold,path), breadth=margin == .pound ? 3.18 : 2.68
        let weight=max(tow,1-smooth(0.55*breadth,breadth,d))
        guard weight>0 else { return nil }
        let tread=1-smooth(0.73+0.065*fold,1.19+0.13*fold,path)
        let edge=smooth(0.04,0.62,path)*(1-smooth(0.81,1.41,path))
        let treadLift=0.049+0.018*edge-0.024*(1-smooth(0.11,0.44,path))
        let toe=margin == .quay ? 0.49 : margin == .pound ? 0.319 : 0.24
        let fill=toe+0.054*smooth(0,0.91,d)-0.082*smooth(1.21,3.66,d)
        var landing=0.0
        if a < -468 && a > -490 && b < -124 && b > -143 {
            let p=plan.floors.bridges[2]
            landing=1-smooth(5.55,10,hypot(a-p.x,b-p.z))
        }
        let grade=water+mix(fill,0.487,landing)+0.009*fold*(1-tread)*(1-landing)
        let lift=max(0.042+0.021*fold,grade-h)
        var height=h+weight*mix(lift,max(treadLift,grade-h-0.017),tread)
        if a > -608 && a < -598 && b > -860 && b < -775 {
            let south=b > -821, run=south ? b+799 : -(b+836)
            let seat=(south ? -3.02 : -3.42)-0.021-0.097*max(0,run-0.22)
            let taper=smooth(-3,-0.5,run)*(1-smooth(17,23,run))*(1-smooth(1.19,2.55,path))
            height=mix(height,max(height,seat),taper)
            if run < -2 { height=mix(height,h,smooth(2,4,-run)*(1-smooth(1.19,1.62,path))) }
        }
        return height
    }

    private func worksHeight(_ a: Double,_ b: Double,_ d: Double,_ water: Double,_ h: Double,_ fold: Double) -> Double? {
        let p=plan.shores.millRace, u=a-p.a, v=b-p.b, c=cos(p.yaw), s=sin(p.yaw)
        let x=u*c+v*s, z=v*c-u*s
        guard x >= -18, x<=48, z >= -8.3, z<=18 else { return nil }
        let back=z<0, line=plan.shores.millPath
        var i=1
        while i<line.count-1 && x>line[i].x { i+=1 }
        let l=line[i-1], r=line[i], path=mix(l.y,r.y,Self.unit((x-l.x)/(r.x-l.x))), across=z-path
        let bearing=1-smooth(4.25,6.4,abs(x))
        let tread=back ? 0 : 1-smooth(0.52,1.12+0.13*fold,abs(across))
        let toe=0.027+0.087*smooth(-0.11,0.21,d)+0.27*smooth(0.21,0.67,d)+0.032*fold
        let wall=mix(toe,1.02,bearing*smooth(-0.08,0.21,d))
        let crest=1.57+0.39*smooth(-11,-3,x)-0.15*smooth(11,32,x)+0.024*across
        let upper=smooth(0.78,4.1+0.31*fold,across)
        let plinth=back ? smooth(-6.8,-4.6,x)*smooth(0.54,4.9,d) : 0
        let rise=back ? mix(mix(wall,1.17,smooth(0.23,3.9,d)),1.39-0.13*bearing-0.019*(7+z),plinth) :
            mix(wall,mix(crest,2.71,upper),smooth(0,1,(d-0.48)/max(1,d-across-1.06)))
        let hollow=1-smooth(0.09,0.44,abs(across-0.058*fold))
        let verge=smooth(0.4,0.74,across)*(1-smooth(0.74,1.36,across))
        let drain=smooth(0.92,1.29,across)*(1-smooth(1.29,1.66,across))
        let swale=back ? 0 : 0.026*verge-0.082*drain
        let finish=mix(rise,crest-0.026*hollow,tread)+(0.042+0.045*fold)*(1-tread)*(1-plinth)+swale
        let end=smooth(-18,-12,x)*(1-smooth(39,48,x))
        let weight=end*(back ? 1-smooth(7.64,8.3,-z) : 1-smooth(3.61,6.22,across))
        if weight==0 { return nil }
        var height=h+weight*max(0.038+0.022*fold*(1-tread),water+finish-h)
        if back && x < -8, let room=plan.floors.rooms.first(where:{ $0.name=="upper" }),
           let door=room.doors.first(where:{ !$0.rear }) {
            let q=room.local(a,b)
            let pad=max(abs(q.x-door.x)-door.width/2-0.12,q.y-door.length)
            let bed=mix(room.floor,door.level,Self.unit(q.y/door.length))-0.072
            height=mix(min(height,bed),height,smooth(0.21,1.22,pad))
        }
        return height
    }
}
