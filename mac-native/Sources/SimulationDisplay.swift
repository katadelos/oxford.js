import Foundation
import simd
import OxfordSimulation

extension OxfordPose {
    var position: SIMD3<Float> {
        let p = StreetGround.world(Double(x) / 1000, Double(z) / 1000)
        return SIMD3(Float(p.x), Float(y) / 1000, Float(p.y))
    }
    var bearing: Float { atan2(Float(dx), Float(dz)) - surveyNorth }
    var steering: Float { Float(Int32(bitPattern: flags) >> 16) / 1000 }
    var tilt: SIMD2<Float> {
        guard kind == 3 && action == 4 else { return .zero }
        return SIMD2(Float(Int32(bitPattern:parent) >> 16),Float(Int16(truncatingIfNeeded:parent))) / 1000
    }
}

// Presentation only. The observer can move between named places without
// submitting a physical command or changing the set of active travellers.
final class SimulationDisplay {
    private struct Atlas: Decodable { let places: [Place], grids: [[Int]] }
    private struct Models: Decodable { let vehicles, gates, locks, seats: [String], trains: [Int] }
    private struct Motors: Decodable { let vehicles: [Vehicle], neck: SIMD3<Float> }
    private struct Trains: Decodable {
        let services: [RailPlan.Service], layout: RailPlan.Layout
    }
    private(set) var selected = 0
    var outside = false {
        didSet { if oldValue != outside { pitch = outside ? -0.308 : 0 } }
    }
    var flying: Bool { !follow || aboard == 14 }
    var vehicles: [Vehicle] { cars.vehicles }
    func vehicle(_ pose: OxfordPose?) -> Vehicle? {
        guard let pose, pose.kind == 3 else { return nil }
        let model = Int(pose.flags & 0xffff)
        guard motorIndex.indices.contains(model), let i = motorIndex[model] else { return nil }
        return vehicles[i]
    }
    var driver: OxfordPose? { aboard == 3 ? mount : nil }
    var seats: [String] { catalog.seats }
    private(set) var player: OxfordPose?
    private var mount: OxfordPose?
    func nearestPose(_ kind: UInt32, range: Float, id: UInt32? = nil) -> OxfordPose? {
        guard let poses = frame?.poses else { return nil }
        var distance = range*range, best: OxfordPose?
        for p in poses where p.kind == kind && (id == nil || p.id == id) {
            let d = simd_distance_squared(position, p.position)
            if d < distance { best = p; distance = d }
        }
        return best
    }
    func service(_ id: UInt32) -> RailPlan.Service? {
        guard let i = catalog.trains.firstIndex(of: Int(id)-2_000_000_000) else { return nil }
        return rail.services[i]
    }
    func lockName(_ id: UInt32) -> String { catalog.locks[Int(id)-2_200_000_000] }
    func itinerary() -> (points:[StreetPoint],stations:[String])? {
        guard let id = nearest(4), let train = service(id) else { return nil }
        return (train.out.knots.map { StreetPoint($0.x,$0.z) }, train.legs.filter { $0.dir > 0 }.map { $0.stop.name })
    }
    func observe(_ eye: SIMD3<Float>, yaw: Float, pitch: Float) {
        follow = false
        position = eye
        self.yaw = yaw
        self.pitch = pitch
    }
    func ride(position: SIMD3<Float>,yaw: Float,pitch: Float) {
        observe(position,yaw:yaw,pitch:pitch)
        follow = true
    }
    func surroundings() -> (shore:Float,grass:Bool) {
        (nearestPose(5, range:55) == nil ? 0 : 1, false)
    }
    let terrain: Data
    let grids: [SIMD4<Float>]
    private let roads: RoadSurface
    var archive: NSData { roads.archive }
    let places: [Place]
    private let catalog: Models
    private let fleet: Fleet
    private let cars: Motors
    private let motorIndex: [Int?]
    private let teams: [Fleet.Team?]
    private let rail: Trains
    private let stock: [[RailBody]]
    let exhaust = Exhaust()
    private var engines = [Soundscape.ExhaustNote]()
    private var leadRings = [UInt32:SIMD3<Float>]()
    private var whistle = false
    func signal() { whistle = true }
    let contacts: VehicleContacts
    let canal: LockDisplay
    let samples = SimulationFrames()
    private var frame: SimulationFrame?
    private var previous = [UInt32:OxfordPose]()
    // At a bend the outside horse covers a longer arc. Integrate the
    // difference at each published axle, independently of Metal refreshes.
    private var tracks = [UInt32:SIMD2<Float>]()
    private var stamp = 0.0, shownTick = 0.0, firstTick = 0.0
    var playbackRate = 1.0
    private(set) var interpolation: Float = 1
    private(set) var presentationTime: Float = 0
    var tick: UInt64 { frame?.tick ?? 0 }
    var cadence: String { "simulation tick \(tick), \(frame?.poses.count ?? 0) sampled" }
    var follow = false
    private(set) var aboard: UInt32?
    private var rideBearing: Float?
    var liveSky = true
    var position = SIMD3<Float>.zero
    var yaw: Float = 0, pitch: Float = 0
    private var rideTilt = simd_quatf(real:1,imag:.zero)
    var camera: Airship.Camera {
        Airship.Camera(position, rideTilt * yAxis(-yaw) * xAxis(pitch), aboard == 3 ? (outside ? 80 : 84) : 78)
    }
    var location: SIMD2<Int32> {
        let p = StreetGround.grid(Double(position.x), Double(position.z))
        return SIMD2<Int32>((p * 1000).rounded(.toNearestOrAwayFromZero))
    }

    init(_ directory: URL, models: Data) throws {
        let decoder = JSONDecoder()
        func read<T: Decodable>(_ path: String) throws -> T {
            try decoder.decode(T.self, from: Data(contentsOf: directory.appendingPathComponent(path)))
        }
        catalog = try decoder.decode(Models.self, from: models)
        let survey: Atlas = try read("navigation.json")
        terrain = try Data(contentsOf: directory.appendingPathComponent("terrain.bin"), options: .alwaysMapped)
        roads = try RoadSurface(directory)
        guard !survey.places.isEmpty, survey.grids.count == 3,
              survey.grids.allSatisfy({ $0.count == 5 && $0[3] > 1 && $0[4] > 1 }),
              survey.grids.reduce(0, { $0 + $1[3] * $1[4] * 2 }) == terrain.count
        else { throw CocoaError(.fileReadCorruptFile) }
        grids = survey.grids.map { SIMD4(Float($0[0]), Float($0[1]), Float($0[3]), Float($0[4])) }
        places = survey.places
        let traffic: Fleet = try read("traffic.json")
        let book: Motors = try read("motors.json")
        fleet = traffic
        cars = book
        let lookup = Dictionary(uniqueKeysWithValues:book.vehicles.enumerated().map { ($0.element.make,$0.offset) })
        motorIndex = catalog.vehicles.map { lookup[$0] }
        teams = catalog.vehicles.enumerated().map { index,make in
            let kind = lookup[make].flatMap { book.vehicles[$0].kind } ?? make
            let name = kind == "cart" ? "carrier" : kind
            return traffic.drivers.indices.contains(index) && traffic.drivers[index].kind == name
                ? traffic.drivers[index] : traffic.drivers.first { $0.kind == name }
        }
        let trains: Trains = try read("railway.json")
        rail = trains
        stock = trains.services.map { RailBody.formation($0,trains.layout) }
        canal = try LockDisplay(directory: directory, names: catalog.locks)
        contacts = VehicleContacts(cars.vehicles)
        guard rail.services.count == catalog.trains.count, fleet.stride > 0, fleet.backStride > 0 else {
            throw CocoaError(.fileReadCorruptFile)
        }
        visit(places.firstIndex { $0.anchor == "carfax" } ?? 0)
    }

    func visit(_ index: Int) {
        selected = index
        let place = places[index]
        follow = false
        position = SIMD3(place.x, place.y, place.z)
        yaw = place.heading
        pitch = place.pitch
    }

    func height(_ x: Float, _ z: Float) -> Float {
        Float(Navigation.ground(terrain, grids, Double(x), Double(z)))
    }

    func nearest(_ kind: UInt32) -> UInt32? {
        guard let poses = frame?.poses else { return nil }
        var distance = Float.infinity, id: UInt32?
        for row in poses where row.kind == kind {
            let d = simd_distance_squared(position, row.position)
            if d < distance { id = row.id; distance = d }
        }
        return id
    }

    func display(at now: Double, sky: inout Atmosphere, wardrobe: Wardrobe) {
        let elapsed = min(0.1, max(0, now-stamp))
        stamp = now
        let target = shownTick + elapsed*60*max(0,playbackRate)
        // Keep the next bracket until the presentation cursor crosses its
        // left endpoint. At 120 Hz a single 60 Hz tick spans two Metal frames.
        if let next = samples.take(after: frame?.generation, ready: playbackRate <= 0 || target >= Double(tick)) {
            let continuous = frame?.generation == next.generation && tick < next.tick &&
                playbackRate > 0 && next.tick - tick <= UInt64(12 * playbackRate)
            firstTick = Double(continuous ? tick : next.tick)
            previous.removeAll(keepingCapacity: true)
            if continuous, let last = frame {
                for row in last.poses where row.kind != 1 { previous[row.id] = row }
            } else {
                tracks.removeAll(keepingCapacity:true)
                shownTick = firstTick
                rideBearing = nil
            }
            for row in next.poses where row.kind == 2 || row.kind == 3 {
                guard let old = previous[row.id] else { tracks[row.id] = .zero; continue }
                let turn = (old.bearing-row.bearing).remainder(dividingBy: 2 * .pi)
                let steer = (row.steering+old.steering)*0.5
                let ds = Float(row.travel &- old.travel) / 1000
                tracks[row.id,default:.zero] += SIMD2(turn,ds*(1/cos(steer)-1))
            }
            wardrobe.publish(next, dt: Float(Double(next.tick)-firstTick)/60)
            frame = next
            player = next.poses.first { $0.kind == 9 }
            if let id = player?.parent, id != 0 {
                mount = next.poses.first { $0.id == id }
            } else { mount = nil }
        }
        sky.cityMinute = liveSky ? Int(tick / 3600 % 1440) : nil
        // A Metal refresh can straddle one, two or several authored ticks.
        // Keep a presentation cursor in tick units across publication jitter.
        let end = Double(tick)
        shownTick = min(end, max(firstTick, shownTick + elapsed*60*max(0,playbackRate)))
        interpolation = end > firstTick ? Float((shownTick-firstTick)/(end-firstTick)) : 1
        presentationTime = Float(shownTick.truncatingRemainder(dividingBy:5_184_000)/60)
        rideTilt = simd_quatf(real:1,imag:.zero)
        if follow, let rider = player {
            let vehicle = mount
            aboard = vehicle?.kind
            if let vehicle {
                let heading = bearing(vehicle)
                if let prior = rideBearing { yaw += (prior - heading).remainder(dividingBy: 2 * .pi) }
                else { yaw = .pi - heading; pitch = outside ? -0.308 : 0 }
                rideBearing = heading
            } else { rideBearing = nil }
            let eyeHeight: Float = aboard == 2 || aboard == 3 ? 0 : 1.65
            position = point(rider) + SIMD3(0, eyeHeight, 0)
            if let vehicle, !outside, vehicle.action == 4, let spec = self.vehicle(vehicle) {
                let a = inclination(vehicle)
                let flat = yAxis(bearing(vehicle) + .pi)
                let body = flat*xAxis(a.x)*zAxis(a.y)
                rideTilt = body*flat.inverse
                position += body.act(spec.eye)-flat.act(spec.eye)
            }
            if outside, let vehicle {
                let spec = self.vehicle(vehicle)
                let centre = spec?.setback ?? 1.45
                let aim = aboard == 3 ? point(vehicle) + yAxis(bearing(vehicle)).act(SIMD3(0,0,centre)) : point(vehicle)
                let reach: Float = aboard == 3 ? max(4.4,(spec?.length ?? 0)*1.33) : aboard == 4 ? 18 : 8
                let from = SIMD3(-sin(yaw)*cos(pitch), -sin(pitch), cos(yaw)*cos(pitch))
                position = aim + SIMD3(0, (spec?.eye.y ?? 2.015)-0.485, 0) + from * reach
            }
        } else {
            aboard = nil
            rideBearing = nil
        }
    }

    // The traffic datum trails the body centre by a fixed distance.
    private func motorCentre(_ point: SIMD3<Float>,_ root: simd_quatf) -> SIMD3<Float> {
        point + root.act(SIMD3(0,0.004,1.45))
    }

    private func bearing(_ row: OxfordPose) -> Float {
        guard let old = previous[row.id], row.kind == 3 || old.parent == row.parent else { return row.bearing }
        let start = old.bearing
        return start + (row.bearing-start).remainder(dividingBy:2 * .pi)*interpolation
    }

    private func point(_ row: OxfordPose) -> SIMD3<Float> {
        let p = row.position
        guard let old = previous[row.id], row.kind == 3 || old.parent == row.parent else { return p }
        let q = old.position
        return q + (p-q)*interpolation
    }

    // Parent on a touring car carries two signed milliradian angles.
    // The driver's camera and the whole rig must sample the same bracket.
    private func inclination(_ row: OxfordPose) -> SIMD2<Float> {
        let current = row.tilt
        let prior = previous[row.id]?.tilt ?? current
        return prior + (current-prior)*interpolation
    }

    private func chassis(_ row: OxfordPose,_ spec: Vehicle,_ centre: SIMD3<Float>,_ flat: simd_quatf) -> simd_quatf {
        if row.action == 4 {
            let tilt = inclination(row)
            return flat*xAxis(tilt.x)*zAxis(tilt.y)
        }
        // Non-controlled traffic uses the drawn road surface to orient its
        // wheels. Never feed visual road triangulation back into the engine.
        guard simd_distance_squared(centre,position)<90*90 else { return flat }
        let x = spec.track/2, z = spec.wheelbase/2
        func tyre(_ a: Float,_ b: Float) -> Float? {
            let p = centre+flat.act(SIMD3(a,0,b))
            guard let y = roads.height(Double(p.x),Double(p.z)), abs(Float(y)-p.y)<0.5 else { return nil }
            return Float(y)
        }
        guard let a = tyre(-x,-z), let b = tyre(x,-z), let c = tyre(-x,z), let d = tyre(x,z) else { return flat }
        let pitch = atan2(a+b-c-d,2*spec.wheelbase)
        let bank = atan2(b+d-a-c,2*spec.track)
        return flat*xAxis(pitch)*zAxis(bank)
    }

    private func steering(_ row: OxfordPose,_ old: OxfordPose) -> (angle:Float,turn:Float,extra:Float) {
        let angle = old.steering + (row.steering-old.steering)*interpolation
        let delta = (old.bearing-row.bearing).remainder(dividingBy: 2 * .pi)
        let steer = (row.steering+old.steering)*0.5
        let ds = Float(row.travel &- old.travel) / 1000
        let track = (tracks[row.id] ?? .zero) - SIMD2(delta,ds*(1/cos(steer)-1))*(1-interpolation)
        return (angle,track.x,track.y)
    }

    // Align every coach on its own two bogies. The engine supplies the
    // distance along the return working, including the turn at each terminus.
    private func train(_ i: Int,_ row: OxfordPose,_ metres: Double,_ activity: Activity,
                       audible: Bool, forward: SIMD3<Float>) -> RailSound? {
        let run = rail.services[i]
        let back = row.flags & 2 != 0
        guard let origin = run.legs.first(where: { $0.dir > 0 })?.stop.s,
              let end = run.legs.last(where: { $0.dir > 0 })?.next.s,
              let turn = run.legs.first(where: { $0.dir < 0 })?.stop.s else { return nil }
        let road = back ? run.back.knots : run.out.knots
        let sign = back ? -1.0 : 1.0
        let s = back ? turn-(metres-(end-origin)) : origin+metres
        let power = run.motor != nil ? s : s + sign*(Double(run.cars.count)*rail.layout.coachLength+run.engine.length)/2
        let crank = Float(power / (2 * .pi * run.radius))
        let side = run.legs.first { $0.dir == sign && abs($0.stop.s-s)<0.03 }?.stop.side ?? 0
        let opening = Float(side * 0.25 * railEase(Double(row.action)/90))
        var sound: RailSound?
        for (j,part) in stock[i].enumerated() {
            let locomotive = j == run.cars.count
            part.align(road,locomotive ? power : s)
            let p = SIMD3<Float>(part.point), name = part.name
            let rot = yAxis(Float(part.yaw))*xAxis(Float(part.pitch))
            let far = simd_distance_squared(position,p)>155*155
            activity.place(far ? name+"-far" : name,at:p,rotation:rot,scale:1)
            if !far {
                if locomotive { activity.place(name+"-gate",at:p,rotation:rot,scale:1) }
                else {
                    activity.place(name+"-doors",at:p,rotation:rot,scale:1,cycles:opening)
                    if run.motor == nil {
                        activity.place(name+"-wash0",at:p,rotation:rot,scale:1)
                        activity.place(name+"-wash1",at:p,rotation:rot,scale:1)
                    }
                    if j == 0 { activity.place(name+"-end0",at:p,rotation:rot,scale:1) }
                    if j == run.cars.count-1 { activity.place(name+"-end1",at:p,rotation:rot,scale:1) }
                }
            }
            if locomotive || run.motor != nil {
                let id = name+(far ? "-far" : "-rod")
                if !far { activity.place(id,at:p,rotation:rot,scale:1,cycles:crank) }
                if audible {
                    sound = RailSound(source:id,position:p,distance:Float(power),coachPosition:Float(s),
                                      motor:run.motor != nil,inside:aboard == 4 && !outside,
                                      speed:Float(sign)*Float(row.speed)/1000,
                                      pivot:Float(run.motor?.pivot ?? rail.layout.bogieOffset),
                                      datum:Float(run.motor?.datum ?? 0),
                                      effects:whistle ? [.signal(gong:run.motor != nil && back,short:false)] : [])
                }
                exhaust.emit(id,at:p,rotation:rot,turns:crank,time:presentationTime,sound:sound,eye:position,forward:forward)
            }
        }
        return sound
    }

    private func dray(_ at: SIMD3<Float>,_ heading: Float,_ tilt: SIMD2<Float>,_ steer: Float,_ metres: Float,_ speed: Float,
                      _ bales: Int,_ mounted: Bool,_ activity: Activity,_ sound: Soundscape) {
        let body = yAxis(heading - .pi/2)*zAxis(tilt.x)*xAxis(-tilt.y)
        let horse = at + body.act(SIMD3(1.26,0,0) + yAxis(steer).act(SIMD3(2.91,0,0)))
        let gait = fleet.gait(metres,speed)
        sound.horse(at:horse,gait:gait)
        Freight.team(base:at,horse:horse,yaw:heading - .pi/2,slope:tilt.x,roll:-tilt.y,steer:steer,frontRoll:-tilt.y,
                     pitch:tilt.x,travel:metres,pace:speed,stride:gait.stride,bales:bales,contacts:contacts,time:presentationTime) {
            if !mounted || outside || !$0.hasPrefix("carter") { activity.place($0,at:$1,rotation:$2,scale:1,cycles:$3) }
        }
    }

    // The roster survives every change. A harnessed horse on the road
    // uses the same coat and odometer as the one backing into the shafts.
    private func mount(_ p: OxfordPose, at: SIMD3<Float>, root: simd_quatf, travel: Float,
                       _ activity: Activity, _ sound: Soundscape) {
        let index = Int(p.id)-2_600_000_000
        guard fleet.boxes.indices.contains(index) else { return }
        let box = fleet.boxes[index]
        let speed = Float(p.speed) / (p.flags & 0x8000_0000 == 0 ? 1000 : -1000)
        let gait = fleet.gait(travel,speed)
        let clock = gait.motion(presentationTime,box.phase)
        sound.horse(at:at,gait:gait,phase:box.phase)
        contacts.horse(at,root,gait,box.phase)
        if p.parent != 0 {
            let axle = at - root.act(SIMD3(0,0,2.91))
            activity.place(box.road+gait.teamClip,at:axle,rotation:root,scale:1,cycles:clock+box.phase)
            return
        }
        let tied = p.flags & 0x4000_0000 != 0
        let harness = p.flags & 1023, hitch = p.flags >> 10 & 1023
        let feed = Float(p.flags >> 20 & 1023)/1000
        let water = tied ? 0 : Float(p.action & 65535)/1000
        let turn = Float(p.action >> 16)/1000
        let action: String, phase: Float
        if turn > 0 {
            action = "turn"; phase = turn / .pi * 47/48
        } else if !gait.standing {
            action = speed < 0 ? "back" : "walk"; phase = gait.cycle + box.phase
        } else if water > 0 {
            action = "water"; phase = water*11/12
        } else if feed > 0 && harness == 0 {
            action = "feed"; phase = feed*11/12
        } else {
            action = "rest"; phase = presentationTime/8.4+box.phase
        }
        let pose = root*yAxis(-.pi/2)
        if !tied, simd_distance_squared(at,position) < 54*54,
           let local = fleet.anchor((harness >= 860 ? "bit-" : "ring-")+action,phase) {
            leadRings[p.id] = at + pose.act(local)
        }
        func piece(_ name: String) {
            activity.place(name,at:at,rotation:pose,scale:1,cycles:phase)
        }
        piece("loose-"+action+"-"+String(box.coat))
        piece((harness >= 860 ? "bridle-" : "halter-")+action)
        if tied { piece("tie-"+action) }
        if harness >= 200 { piece("collar-"+action) }
        if harness >= 550 {
            piece("saddle-"+action)
            if hitch >= 100 { piece("tugs-"+action) }
            piece((hitch >= 350 ? "nearTrace-" : "nearLoop-")+action)
            piece((hitch >= 550 ? "offTrace-" : "offLoop-")+action)
            if hitch >= 720 { piece("nearHold-"+action) }
            if hitch >= 860 { piece("offHold-"+action) }
            if hitch >= 950 { piece("bellyband-"+action) }
        }
    }

    private func worker(_ p: OxfordPose, at: SIMD3<Float>, root: simd_quatf,
                        travel: Float, _ activity: Activity) {
        let prefix = "stable-\(Int(p.id)-2_600_000_010)-"
        let tasks = ["walk","lead","hold","brush","feed","tugs","traces","girth","reins","raise","inspect","step","climb"]
        let i = Int(p.flags & 255)
        guard tasks.indices.contains(i) else { return }
        let action = tasks[i]
        var position = at, rotation = root
        let phase: Float
        if action == "climb" {
            rotation = root*yAxis(.pi)
            position = at - rotation.act(SIMD3(-0.99,0,-1.04))
            phase = Float(p.action & 65535)/1000*47/48
        } else if action == "raise" {
            phase = (1+Float(Int32(bitPattern:p.flags) >> 16)/1000)*0.5*15/16
        } else if action == "lead" {
            phase = travel/1.164
        } else if action == "walk" || p.action >> 16 > 500 {
            activity.place(prefix+"walk", at:at,rotation:root,scale:1,cycles:travel/1.36)
            return
        } else {
            let frequency: Float
            switch action {
            case "brush": frequency = 0.89
            case "hold": frequency = 0.159
            case "feed": frequency = 0.125
            case "inspect": frequency = 0.117
            default: frequency = 0.49
            }
            phase = presentationTime*frequency + Float(p.id%7)*0.213
        }
        let clip = prefix+action
        activity.place(clip,at:position,rotation:rotation,scale:1,cycles:phase)
        if action == "lead" || action == "hold", let ring = leadRings[p.parent],
           let a = fleet.anchor(clip+"-right",phase), let b = fleet.anchor(clip+"-left",phase) {
            let right = position + rotation.act(a)
            let left = position + rotation.act(b)
            let length = simd_distance(ring,right)
            guard length*length < 1.3 else { return }
            let slack = 0.047 + 0.115*(1-simd_smoothstep(0.26,0.67,length))
            let loose = position + rotation.act(SIMD3(0.248,0.975,0.278))
            lead(ring,right,sag:slack,activity)
            lead(right,left,sag:0.092,activity)
            lead(left,loose,sag:0.308+0.023*sin(2.65*presentationTime),activity)
            lead(loose,loose-SIMD3(0,0.157,0),sag:0,activity)
        }
    }

    // The hemp is held by both hands and falls in a loose bight outside
    // the foreleg. Both end points follow the exact displayed skin poses.
    private func lead(_ from: SIMD3<Float>, _ to: SIMD3<Float>, sag: Float, _ activity: Activity) {
        let steps = sag == 0 ? 1 : 6
        var a = from
        for i in 1...steps {
            let t = Float(i)/Float(steps)
            var b = from + (to-from)*t
            b.y -= 4*t*(1-t)*sag
            let span = b-a, length = simd_length(span)
            if length > 0.001 {
                let rotation = simd_quatf(from: SIMD3<Float>(0,1,0), to: span/length)
                activity.place("hemp",at:(a+b)*0.5,rotation:rotation,scale:1,cycles:(length-0.001)/3.998)
            }
            a = b
        }
    }

    func draw(_ activity: Activity, wakes: inout [SIMD4<Float>], sound: Soundscape) {
        contacts.begin(position)
        leadRings.removeAll(keepingCapacity:true)
        exhaust.begin()
        engines.removeAll(keepingCapacity:true)
        canal.begin()
        wakes.removeAll(keepingCapacity: true)
        wakes.append(.zero)
        guard let frame else { return }
        let audible = aboard == 4 ? player?.parent : nearest(4)
        let forward = camera.forward
        var trainSound: RailSound?
        let driver = follow && aboard == 3 ? player?.parent : nil
        for row in frame.poses where row.kind != 1 {
            let at = point(row)
            if row.kind == 2 || row.kind == 3 || row.kind == 8 || (20...22).contains(row.kind) {
                guard activity.streetVisible(at) else { continue }
            }
            let heading = bearing(row), root = yAxis(heading)
            let old = previous[row.id] ?? row
            let metres = Float(row.travel) / 1000 - Float(row.travel &- old.travel) / 1000 * (1-interpolation)
            switch row.kind {
            case 2, 3:
                let model = Int(row.flags & 0xffff)
                guard teams.indices.contains(model) else { continue }
                let arc = steering(row,old)
                let mounted = driver == row.id
                if let team = teams[model] {
                    let name = team.kind
                    let tilt = inclination(row)
                    let root = root*xAxis(-tilt.x)*zAxis(-tilt.y)
                    let steer = team.front ? arc.angle : 0
                    let pivot = SIMD3<Float>(0,0,1.38)
                    let front = root*yAxis(-steer)
                    let axle = at + root.act(pivot) - front.act(pivot)
                    let frontDistance = metres + (team.front ? arc.extra : 0)
                    let speed = Float(row.speed)/1000
                    let gait = fleet.gait(metres,speed)
                    let seed = Float(model) * 0.618034
                    contacts.team(name, at, root*yAxis(.pi), steer: steer, front: team.front, pair: team.horses.first?.offset ?? 0)
                    for horse in team.horses {
                        let origin = axle + front.act(SIMD3(-horse.offset, 0, 0))
                        let saddle = origin + front.act(SIMD3(0,0,2.91))
                        let step = fleet.gait(frontDistance - horse.offset*(arc.turn+steer),speed)
                        activity.place(horse.clip + step.teamClip, at: origin, rotation: front, scale: 1,
                                       cycles:step.motion(presentationTime,seed)+horse.phase)
                        sound.horse(at:saddle,gait:step,phase:horse.phase)
                        contacts.horse(saddle,front,step,horse.phase)
                    }
                    if (!team.duty || row.action & 256 != 0) && (!mounted || outside) {
                        activity.place("driver-" + name + (gait.standing ? "-rank" : ""), at: at, rotation: root, scale: 1,
                                       cycles: gait.standing ? gait.motion(presentationTime,seed) : metres/(4*fleet.stride))
                    }
                    // The shafts turn about the hubs when the driver lifts
                    // them. The wheels stay planted on their gravel irons.
                    let lift = team.duty ? Float(Int32(bitPattern:row.action) >> 16)/1000 : 0
                    let tip = lift * (lift < 0 ? 0.157 : 0.228)
                    let hub = at + root.act(SIMD3(0, 0.73*(1-cos(tip)), 0.73*sin(tip)))
                    activity.place(name+"-0", at: hub, rotation: root*xAxis(-tip), scale: 1)
                    activity.place(name+"-1", at: at, rotation: root, scale: 1, cycles: metres/(2 * .pi * 0.73))
                    if team.front { activity.place(name+"-11", at: axle, rotation: front, scale: 1, cycles: frontDistance/(2 * .pi * 0.47)) }
                    continue
                }
                guard let i = motorIndex[model] else { continue }
                if cars.vehicles[i].kind == "dray" {
                    dray(at,heading,inclination(row),-arc.angle,metres,Float(row.speed)/1000,6,mounted,activity,sound)
                    continue
                }
                let car = cars.vehicles[i], centre = motorCentre(at,root)
                let body = chassis(row,car,centre,root*yAxis(.pi))
                let turn = tan(arc.angle)
                activity.place("motor-\(i)", at: centre, rotation: body, scale: 1)
                contacts.car(car, centre, body, passing: !mounted)
                if simd_distance_squared(centre,position)<56*56, let drive = car.drive, let radius = car.radius {
                    let speed = Float(row.speed)/1000, turns = 30/(Float.pi*radius)
                    let ratio = speed < 0 ? drive.reverse : drive.gears[drive.gearAt(speed,0)]
                    let rpm = max(310,drive.top*drive.gears.last!*turns*0.21,abs(speed)*ratio*turns)
                    let gain = mounted ? 0.145+rpm*0.000031 : 0.108+abs(speed)*0.012
                    engines.append(.init(id:mounted ? 0 : Int(row.id),point:centre+SIMD3(0,1.1,0),
                                         gain:gain,pitch:rpm*drive.cylinders/3840))
                }
                for (j, p) in (car.tyres ?? []).enumerated() {
                    let steer: Float = p.z < 0 ? -atan2(turn,1-p.x*turn/car.wheelbase) : 0
                    let travel = metres - p.x*arc.turn + (p.z < 0 ? arc.extra : 0)
                    let roll = xAxis(-travel / max(0.01, car.radius ?? p.y))
                    activity.place("tyre-\(i)-\(j)", at: centre + body.act(p), rotation: body*yAxis(steer)*roll, scale: 1)
                }
                if let column = car.steering {
                    let orientation = body*xAxis(column.w)*zAxis(-1.6*arc.angle)
                    activity.place("handwheel-\(i)", at: centre + body.act(SIMD3(column.x,column.y,column.z)), rotation: orientation, scale: 1)
                }
                if !mounted, let neck = car.neck {
                    activity.place("chauffeur-\(i)",at:centre,rotation:body,scale:1,cycles:(0.5+arc.angle*0.8)*8/9)
                    activity.place("chauffeur-head-\(i)",at:centre+body.act(neck),rotation:body*yAxis(-0.32*arc.angle),scale:1)
                    if car.occupied == true {
                        activity.place("occupants-\(i)",at:centre,rotation:body,scale:1,cycles:presentationTime*0.13+Float(i)*2.39)
                    }
                } else if let seat = car.seat, let grip = car.grip {
                    let origin = centre + body.act(seat)
                    let pose = body*yAxis(.pi)
                    activity.place(grip, at: origin, rotation: pose, scale: 1, cycles: (0.5+arc.angle*0.8)*8/9)
                    if !mounted || outside {
                        activity.place("motorist-head", at: origin + pose.act(cars.neck), rotation: pose, scale: 1)
                    }
                }
            case 4:
                guard let i = catalog.trains.firstIndex(of: Int(row.id)-2_000_000_000) else { continue }
                let station = old.travel > row.travel ? Float(row.travel)/1000 : metres
                if let engine = train(i,row,Double(station),activity,audible:row.id == audible,forward:forward) {
                    trainSound = engine
                }
            case 5:
                let index = Int(row.id) - 2_100_000_000
                let hull = root*yAxis(-.pi/2)
                activity.place("canal-\(2*(index%4)+(index%3 == 1 ? 0 : 1))", at: at, rotation: hull, scale: 1)
                activity.place("tiller-\(index%3)", at: at + hull.act(SIMD3(-8.972,0.211,-0.299)),
                               rotation: root, scale: 1, cycles: presentationTime*0.137 + Float(index)*2.39)
                if simd_distance_squared(position, at) < 170*170 && row.speed > 0 && wakes.count < 255 {
                    let d = root.act(SIMD3(0, 0, 1))
                    wakes.append(SIMD4(at.x, at.z, d.x, d.z))
                }
            case 6:
                canal.place(Int(row.id)-2_200_000_000, water: Double(row.y)/1000, flags: row.flags,
                            action: row.action, progress: Double(row.travel)/1_000_000, activity: activity)
            case 7:
                let index = Int(row.id) - 4_000_000_000
                guard catalog.gates.indices.contains(index) else { continue }
                activity.place("gate-"+catalog.gates[index], at: at-SIMD3(0, 0.04, 0),
                               rotation: root*yAxis(-.pi/2), scale: 1, cycles: Float(row.action) / 480)
            case 8:
                let steer = asin(simd_clamp(Float(Int32(bitPattern: row.flags) >> 8)/1_000_000, -1, 1))
                dray(at,heading,.zero,steer,metres,Float(row.speed)/1000,Int(row.flags & 255),false,activity,sound)
            case 10:
                let grazing = row.action == 1
                let model = -1 - 3*Int(row.id % 5) - (grazing ? (row.flags == 1 ? 1 : 2) : 0)
                let phase = grazing ? presentationTime/12 + Float(row.id % 10)/10 : metres/0.92
                activity.place("nature-\(model)", at: at, rotation: root*yAxis(-.pi/2), scale: 1, cycles: phase)
            case 11:
                let cat: StreetCats.Pose = row.action == 1 ? .watch : .walk
                let detail = simd_distance_squared(position, at) < 64 ? "-close" : ""
                let phase = cat == .watch ? presentationTime/4 : metres/0.38
                contacts.cat(at, root, 1, cat, phase)
                activity.place("cat-\(cat.rawValue)"+detail, at: at, rotation: root, scale: 1, cycles: phase)
            case 12:
                let resting = row.action == 1
                activity.place(resting ? "nature-15" : "nature-14", at: at + SIMD3(0,0.092,0), rotation: root,
                               scale: 1, cycles: presentationTime * (resting ? 0.6 : 6.3))
            case 13:
                activity.place("nature-\(32 + row.flags)", at: at, rotation: root, scale: 1, cycles: Float(row.action)/1000)
                if simd_distance_squared(position, at) < 145*145 && row.speed > 0 && wakes.count < 255 {
                    let d = root.act(SIMD3(0,0,1))
                    wakes.append(SIMD4(at.x,at.z,d.x,d.z))
                }
            case 14:
                let deck = root*yAxis(.pi)
                activity.place("deck", at: at, rotation: deck, scale: 1)
                let spin = row.flags & 1 == 1 ? presentationTime*4 : 0
                activity.place("sail", at: at, rotation: deck*yAxis(spin), scale: 1)
                if row.action != 0 {
                    activity.place(aboard == 14 ? "pilot POV" : "pilot", at: at, rotation: deck, scale: 1)
                }
            case 20:
                mount(row, at: at, root: root, travel: metres, activity, sound)
            case 21:
                worker(row, at: at, root: root, travel: metres, activity)
            case 22:
                let progress = Float(row.action)/1000
                let clip: String, phase: Float
                if row.flags != 0 {
                    clip = "leave"; phase = progress*87/88
                } else if progress < 0.484 {
                    clip = "arrive"; phase = progress/0.483*47/48
                } else if progress < 0.994 {
                    clip = "board"; phase = (progress-0.484)/0.509*47/48
                } else {
                    clip = "ride"; phase = presentationTime/7
                }
                activity.place("station-"+clip, at: at, rotation: root, scale: 1, cycles: phase)
            case 18:
                let kinds: [(Int,Float)] = [(0,5.3),(2,3.8),(4,2.2),(6,5.9),(10,5),(12,2.8)]
                guard kinds.indices.contains(Int(row.flags)) else { continue }
                let (clip,beat) = kinds[Int(row.flags)]
                activity.place("nature-\(clip)",at:at,rotation:root,scale:1,cycles:presentationTime*beat+Float(row.id%59)/59)
            case 19:
                let shed = row.flags & 1 != 0
                let name = shed ? "rail-yard2163-0" : "rail-yard1474-0"
                let phase = -metres/(2 * .pi * (shed ? 0.70485 : 0.7874))
                activity.place(name,at:at,rotation:root,scale:1)
                activity.place(name+"-rod",at:at,rotation:root,scale:1,cycles:phase)
                exhaust.emit(name+"-rod",at:at,rotation:root,turns:phase,time:presentationTime,sound:nil,eye:position,forward:forward)
            default: continue
            }
        }
        sound.motors(engines)
        sound.rail(trainSound,riding:aboard == 4,stride:exhaust.stride)
        whistle = false
        wakes[0].x = Float(wakes.count-1)
    }
}
