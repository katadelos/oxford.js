import Foundation
import simd
import OxfordSimulation

extension OxfordPose {
    var position: SIMD3<Float> {
        let p = StreetGround.world(Double(x) / 1000, Double(z) / 1000)
        return SIMD3(Float(p.x), Float(y) / 1000, Float(p.y))
    }
}

// Presentation only. The observer can move between named places without
// submitting a physical command or changing the set of active travellers.
final class SimulationDisplay {
    private struct Atlas: Decodable { let places: [Place], grids: [[Int]], tileSize: Int }
    private struct Mount: Decodable {
        let centre, length, top, reverse: Int32
        let eye: SIMD3<Int32>
    }
    private struct Models: Decodable {
        let vehicles, gates, locks, seats: [String], trains: [Int]
        let mounts: [Mount?]
        let cabEyes: [String:SIMD3<Int32>]
        let aisles: [SIMD3<Int32>?]
    }
    private struct Motors: Decodable {
        let vehicles: [Vehicle], neck: SIMD3<Float>
        let centre, clearance: Float
    }
    private struct Trains: Decodable {
        let services: [RailPlan.Service], layout: RailPlan.Layout
    }
    private(set) var selected = 0
    var outside = false {
        didSet { if oldValue != outside { pitch = 0 } }
    }
    var flying: Bool { !follow || aboard == OX_KIND_AIRCRAFT }
    var vehicles: [Vehicle] { cars.vehicles }
    func vehicle(_ pose: OxfordPose?) -> Vehicle? {
        guard let pose, pose.kind == OX_KIND_MOTOR else { return nil }
        let model = Int(ox_model(pose.flags))
        guard motorIndex.indices.contains(model), let i = motorIndex[model] else { return nil }
        return vehicles[i]
    }
    var driver: OxfordPose? { aboard == OX_KIND_MOTOR ? mount : nil }
    var coveredSeat: Bool {
        guard follow, !outside, let mount else { return false }
        return mount.kind == OX_KIND_TRAIN ||
            (mount.kind == OX_KIND_CARRIAGE && teams[Int(ox_model(mount.flags))]?.covered == true)
    }
    func requestedSpeed(_ pedal: Float) -> Int32 {
        guard let driver, let spec = catalog.mounts[Int(ox_model(driver.flags))] else { return 0 }
        return Int32((simd_clamp(pedal,-1,1) * Float(pedal < 0 ? spec.reverse : spec.top)).rounded())
    }
    var seats: [String] { catalog.seats }
    private(set) var player: OxfordPose?
    private var mount: OxfordPose?
    var aircraft: OxfordPose? { mount?.kind == OX_KIND_AIRCRAFT ? mount : nil }
    var onCourse: Bool {
        aircraft?.action == OX_FLIGHT_ACTION_CLIMB || aircraft?.action == OX_FLIGHT_ACTION_CRUISE
    }
    var canPilot: Bool {
        onCourse || aircraft?.action == OX_FLIGHT_ACTION_HOVER || aircraft?.action == OX_FLIGHT_ACTION_PILOT
    }
    // Match aerialScrew.animate. The visible sail and the sound of its
    // battens use one angle, even when viewed from the ground.
    struct Rotor {
        var source: SIMD3<Float>
        var piloted: Bool
        var spin: Float = 0, phase: Float = 0, travel: Float = 0

        mutating func advance(_ craft: OxfordPose, piloted: Bool, dt: Float) {
            let point = craft.position
            let lift = dt > 0 ? simd_clamp((point.y-source.y)/dt,-16,16) : 0
            let speed = Float(craft.speed)*0.001
            let target = ox_airborne(craft.flags) == 0 ? 0 : 2.3+speed*0.047+lift*0.065
            spin += (target-spin)*(1-exp(-3*dt))
            phase = (phase+dt*spin).truncatingRemainder(dividingBy:2 * .pi)
            source = point
            self.piloted = piloted
            travel = piloted ? speed : 0
        }
    }
    private(set) var rotor: Rotor?
    func nearestPose(_ kind: UInt32, range: Float, id: UInt32? = nil) -> OxfordPose? {
        guard let poses = frame?.poses else { return nil }
        var distance = range*range, best: OxfordPose?
        for p in poses where p.kind == kind && (id == nil || p.id == id) {
            let d = simd_distance_squared(position, p.position)
            if d < distance { best = p; distance = d }
        }
        return best
    }
    var stoppedTram: OxfordPose? {
        guard mount == nil, let poses = frame?.poses else { return nil }
        let foot = follow ? player?.position ?? position : position - SIMD3<Float>(0,1.65,0)
        var best: OxfordPose?
        var range: Float = 9.75
        for car in poses where car.kind == OX_KIND_TRAM && car.speed == 0 {
            let delta = car.position - foot
            let d = simd_length(SIMD2(delta.x,delta.z))
            if abs(delta.y) < 0.94 && d < range { best = car; range = d }
        }
        return best
    }
    var tram: OxfordPose? { aboard == OX_KIND_TRAM ? mount : stoppedTram }

    func service(_ id: UInt32) -> RailPlan.Service? {
        guard let i = catalog.trains.firstIndex(of: Int(id)-Int(OX_ENTITY_TRAIN)) else { return nil }
        return rail.services[i]
    }
    func lockName(_ id: UInt32) -> String { catalog.locks[Int(id)-Int(OX_ENTITY_LOCK)] }
    func itinerary() -> (points:[StreetPoint],stations:[String])? {
        guard let id = nearest(OX_KIND_TRAIN), let train = service(id) else { return nil }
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
    let terrain: TerrainSurvey
    let grids: [SIMD4<Float>]
    private let roads: RoadSurface
    let banks: BankSurface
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
    let presentation: OpaquePointer
    private var stamp = 0.0, count = 0
    // Borrowed only on the display thread, between calls to the sampler.
    var motions: UnsafeBufferPointer<OxfordMotion> {
        UnsafeBufferPointer(start: ox_present_rows(presentation), count: count)
    }
    var playbackRate = 1.0
    private(set) var presentationTime: Float = 0
    var tick: UInt64 { frame?.tick ?? 0 }
    var cadence: String { "simulation tick \(tick), \(frame?.poses.count ?? 0) sampled" }
    var follow = false
    private(set) var aboard: UInt32?
    private var rideBearing: Float?
    var rideMotion: Float = 1
    var walkMotion = 0
    var fieldOfView: Float?
    var flightLens: Float?
    var drivingBlur = false
    private(set) var roadVelocity = SIMD3<Float>.zero
    var turnScale: Float = 1
    private(set) var walk = OxfordWalk()
    var liveSky = true
    var position = SIMD3<Float>.zero
    var yaw: Float = 0, pitch: Float = 0
    private var riderRotation: simd_quatf?
    var camera: Airship.Camera {
        // Input is sampled after the street. On foot, use this frame's
        // bearing immediately and keep the eye offset out of navigation.
        var eye = position
        if follow && player?.parent == 0 {
            eye.y += walk.ground
            if walkMotion > 0 && !reduceMotion {
                eye.y += walk.breath
                if walkMotion == 2 { eye.y += walk.rise }
            }
        }
        let seat = follow && aboard != nil ? riderRotation : nil
        let lens: Float = aboard == OX_KIND_MOTOR ? (outside ? 80 : 84) : 78
        let zoom = aboard == OX_KIND_AIRCRAFT ? flightLens : nil
        return Airship.Camera(eye, seat ?? (yAxis(-yaw) * xAxis(pitch)), zoom ?? fieldOfView ?? lens)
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
        roads = try RoadSurface(directory)
        banks = BankSurface(roads.archive)
        guard !survey.places.isEmpty, survey.grids.count == 3,
              survey.tileSize > 0, survey.grids.allSatisfy({ $0.count == 5 && $0[3] > 1 && $0[4] > 1 })
        else { throw CocoaError(.fileReadCorruptFile) }
        terrain = try TerrainSurvey(directory, grids:survey.grids, tileSize:survey.tileSize)
        grids = survey.grids.map { SIMD4(Float($0[0]), Float($0[1]), Float($0[3]), Float($0[4])) }
        places = survey.places
        let traffic: Fleet = try read("traffic.json")
        let book: Motors = try read("motors.json")
        fleet = traffic
        cars = book
        let lookup = Dictionary(uniqueKeysWithValues:book.vehicles.enumerated().map { ($0.element.make,$0.offset) })
        motorIndex = catalog.vehicles.map { lookup[$0] }
        teams = catalog.vehicles.enumerated().map { index,make in
            if traffic.drivers.indices.contains(index) { return traffic.drivers[index] }
            guard let i = lookup[make], let kind = book.vehicles[i].kind else { return nil }
            let name = kind == "cart" ? "carrier" : kind
            return traffic.drivers.compactMap { $0 }.first { $0.kind == name && !$0.duty }
        }
        let trains: Trains = try read("railway.json")
        rail = trains
        stock = trains.services.map { RailBody.formation($0,trains.layout) }
        canal = try LockDisplay(directory: directory, names: catalog.locks)
        contacts = VehicleContacts(cars.vehicles)
        guard rail.services.count == catalog.trains.count, fleet.stride > 0, fleet.backStride > 0 else {
            throw CocoaError(.fileReadCorruptFile)
        }
        let water = try Data(contentsOf: directory.appendingPathComponent("water.bin"), options: .mappedIfSafe)
        guard catalog.mounts.count == catalog.vehicles.count, let sampler = ox_present_create() else {
            throw CocoaError(.fileReadCorruptFile)
        }
        guard water.count.isMultiple(of: 36), water.withUnsafeBytes({ bytes in
            ox_sound_water(sampler,bytes.bindMemory(to: Float.self).baseAddress,UInt32(bytes.count/4))
        }) == OX_OK else {
            ox_present_destroy(sampler)
            throw CocoaError(.fileReadCorruptFile)
        }
        presentation = sampler
        for (index,team) in teams.enumerated() {
            if let team {
                ox_sound_team(sampler,UInt32(index),team.duty ? 0 : UInt32(team.horses.count),team.rear,0)
            } else if let i = motorIndex[index], cars.vehicles[i].kind == "dray" {
                ox_sound_team(sampler,UInt32(index),1,-1.26,1)
            } else if let i = motorIndex[index], cars.vehicles[i].drive != nil {
                let car = cars.vehicles[i]
                ox_motor_axle(sampler,UInt32(index),cars.centre-car.wheelbase/2,car.track,car.wheelbase)
            }
        }
        visit(places.firstIndex { $0.anchor == "carfax" } ?? 0)
    }

    deinit { ox_present_destroy(presentation) }

    func visit(_ index: Int) {
        selected = index
        let place = places[index]
        follow = false
        position = SIMD3(place.x, place.y, place.z)
        yaw = place.heading
        pitch = place.pitch
    }

    func height(_ x: Float, _ z: Float) -> Float {
        let ground = Float(Navigation.ground(terrain, grids, Double(x), Double(z)))
        return banks.height(x,z,above:ground)
    }

    private func bridgeHeight(_ x: Float, _ z: Float) -> Float? {
        let p = StreetGround.grid(Double(x),Double(z))*1000
        let h = ox_present_bridge(presentation,Int32(p.x.rounded()),Int32(p.y.rounded()))
        return h.isFinite ? h : nil
    }

    private func streetHeight(_ x: Float, _ z: Float) -> Float {
        if let h = bridgeHeight(x,z) { return h }
        if let h = roads.height(Double(x),Double(z)) { return Float(h) }
        return height(x,z)
    }

    // Team rigs face +Z with the off wheel on -X. Keep the axle on the
    // span through a change of gradient, including the different rear
    // overhangs of the four-wheelers. A two-wheeler pitches to the horse.
    private func bridgeTeam(_ base: SIMD3<Float>, _ flat: simd_quatf, rear: Float,
                            front: Float?, half: Float, steer: Float)
        -> (y:Float,tilt:SIMD2<Float>,frontHeight:Float,frontBank:Float)? {
        func sample(_ run: Float, _ side: Float, _ axis: simd_quatf) -> Float? {
            let p = base + flat.act(SIMD3(0,0,run)) + axis.act(SIMD3(-side,0,0))
            return bridgeHeight(p.x,p.z)
        }
        guard let l = sample(rear,-half,flat), let r = sample(rear,half,flat) else { return nil }
        let a = (l+r)/2, b: Float, bank = atan2(r-l,2*half), foreBank: Float
        if let front {
            let axis = flat*yAxis(steer)
            guard let left = sample(front,-half,axis), let right = sample(front,half,axis) else { return nil }
            b = (left+right)/2
            foreBank = atan2(right-left,2*half)
        } else {
            guard let h = sample(2.91,0,flat) else { return nil }
            b = h
            foreBank = bank
        }
        let grade = atan2(b-a,(front ?? 2.91)-rear)
        return (a-rear*sin(grade),SIMD2(grade,bank),b,foreBank)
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
        let elapsed = max(0, now-stamp)
        stamp = now
        let next = samples.take()
        if let next {
            if frame?.generation != next.generation { rideBearing = nil; rotor = nil }
            let status = next.poses.withUnsafeBufferPointer {
                ox_present_push(presentation,$0.baseAddress,UInt32($0.count),next.tick,next.generation)
            }
            precondition(status == OX_OK)
            frame = next
        }
        let before = ox_present_tick(presentation)
        count = Int(ox_present_sample(presentation,elapsed,playbackRate))
        walk = ox_present_walk(presentation).pointee
        let shown = ox_present_tick(presentation)
        let hz = Double(OX_UNIT_HZ)
        presentationTime = Float(shown.truncatingRemainder(dividingBy:86_400*hz)/hz)
        sky.cityMinute = liveSky ? Int(tick / (UInt64(OX_UNIT_HZ)*60) % 1440) : nil
        let rows = motions
        if next != nil || shown != before {
            wardrobe.publish(rows, roads:roads, time:presentationTime, teams:teams, height:height, draySeat:draySeat)
        }
        let priorPlayer = player
        player = rows.first { $0.pose.kind == OX_KIND_PLAYER }?.pose
        let vehicle = player.flatMap { rider in
            rider.parent == 0 ? nil : rows.first { $0.pose.id == rider.parent }
        }
        mount = vehicle?.pose
        if let craft = aircraft ?? rows.first(where: { $0.pose.kind == OX_KIND_AIRCRAFT })?.pose {
            if rotor == nil { rotor = Rotor(source:craft.position,piloted:aircraft != nil) }
            rotor?.advance(craft,piloted:aircraft != nil,dt:Float(min(0.2,max(0,shown-before)/hz)))
        } else { rotor = nil }
        if aircraft == nil { flightLens = nil }
        roadVelocity = .zero
        guard follow, let rider = player else {
            aboard = nil
            rideBearing = nil
            riderRotation = nil
            return
        }
        aboard = mount?.kind
        let bearing = vehicle.map { Float.pi - $0.heading + surveyNorth } ?? 0
        if drivingBlur, playbackRate == 1, let vehicle, vehicle.continuous != 0,
           let driver, !reduceMotion {
            roadVelocity = SIMD3(sin(bearing),0,-cos(bearing)) * (Float(driver.speed)*0.001)
        }
        if let vehicle {
            let boarding = rider.action == OX_VEHICLE_ACTION_BOARDING
            if rideBearing == nil || priorPlayer?.parent != rider.parent || (boarding && priorPlayer?.action != rider.action) {
                let top = aboard == OX_KIND_TRAM
                outside = !top || boarding
                yaw = bearing + (top ? (boarding ? 0.58 : 0.22) : 0)
                pitch = top ? -0.16 : 0
            } else if aboard == OX_KIND_TRAM && priorPlayer?.action == OX_VEHICLE_ACTION_BOARDING && !boarding {
                outside = false
                yaw = bearing + 0.22
                pitch = -0.16
            } else if aboard == OX_KIND_TRAM && rider.action == OX_VEHICLE_ACTION_ALIGHTING && priorPlayer?.action != rider.action {
                outside = true
                yaw = bearing + 0.58
                pitch = -0.16
            } else if aircraft == nil || onCourse, let prior = rideBearing, vehicle.continuous != 0 {
                // Aircraft heading follows velocity. Feeding it back into the
                // pilot's steering frame reverses the controls when backing up.
                yaw += (bearing - prior).remainder(dividingBy: 2 * .pi)
            }
            rideBearing = bearing
        } else { rideBearing = nil; outside = false }
        var spec: Mount?
        var eye = SIMD3<Int32>.zero
        if let mount {
            switch mount.kind {
            case OX_KIND_MOTOR:
                spec = catalog.mounts[Int(ox_model(mount.flags))]
                eye = spec!.eye
            case OX_KIND_CARRIAGE:
                eye = catalog.cabEyes[catalog.vehicles[Int(ox_model(mount.flags))]]!
            case OX_KIND_TRAIN:
                eye = catalog.aisles[Int(mount.id - OX_ENTITY_TRAIN)]!
                if ox_train_reverse(mount.flags) != 0 { eye.x = -eye.x; eye.z = -eye.z }
            default: break
            }
        }
        var view = OxfordCamera()
        ox_camera(&view,aboard ?? 0,outside ? 1 : 0,yaw,pitch,bearing,vehicle?.pitch ?? 0,vehicle?.bank ?? 0,
                  spec?.centre ?? 0,spec?.length ?? 0,eye.x,eye.y,eye.z,
                  vehicle?.heave ?? 0,vehicle?.pitch_spring ?? 0,vehicle?.roll_spring ?? 0,
                  vehicle?.surge ?? 0,vehicle?.sway ?? 0,vehicle?.gaze_turn ?? 0,rideMotion)
        let origin = aboard == OX_KIND_TRAM && !outside ? rider : (mount ?? rider)
        position = origin.position + SIMD3(view.x,view.y,view.z)
        riderRotation = simd_quatf(ix:view.qx,iy:view.qy,iz:view.qz,r:view.qw)
    }

    // Sample the local drawing surface only for passing cars. A driven
    // car and its camera always take the same committed chassis angles.
    private func roadLevels(_ spec: Vehicle,_ centre: SIMD3<Float>,_ flat: simd_quatf) -> SIMD4<Float> {
        let level = SIMD4<Float>(repeating:centre.y)
        guard simd_distance_squared(centre,position)<90*90 || bridgeHeight(centre.x,centre.z) != nil else { return level }
        let x = spec.track/2, z = spec.wheelbase/2
        func tyre(_ a: Float,_ b: Float) -> Float? {
            let p = centre+flat.act(SIMD3(a,0,b))
            if let y = bridgeHeight(p.x,p.z) { return y }
            guard let y = roads.height(Double(p.x),Double(p.z)), abs(Float(y)-p.y)<0.5 else { return nil }
            return Float(y)
        }
        guard let a = tyre(-x,-z), let b = tyre(x,-z), let c = tyre(-x,z), let d = tyre(x,z) else { return level }
        return SIMD4(a,b,c,d)
    }

    // Nine steering samples, then the same wheel at three positions
    // with a hand outside the car or down at the gear lever (motors.js).
    private func hands(_ grip: Float, _ motion: OxfordMotion, _ brace: Float) -> (Int,Int,Float) {
        let key = grip*8
        let sign = motion.gaze
        let amount = sign == 0 ? (motion.weight > 0 ? motion.weight : brace) : abs(sign)
        let first = sign > 0 ? 9 : sign < 0 ? 12 : motion.weight > 0 ? 15 : 18
        if amount > 0 && amount < 1 {
            return (Int(key.rounded()),first+Int((grip*2).rounded()),amount)
        }
        let t = amount == 1 ? grip*2 : key
        let origin = amount == 1 ? first : 0
        let lower = min(Int(t),amount == 1 ? 1 : 7)
        return (origin+lower,origin+lower+1,t-Float(lower))
    }

    // The reins and whip share these keys with the driver, keeping
    // each end on the hand as the fingers reach the brake.
    private func reins(_ cycle: Float, _ hold: Float) -> (Int,Int,Float) {
        let t = (cycle-floor(cycle))*24
        if hold > 0 { return (Int(t.rounded())%24,24,hold) }
        return (Int(t)%24,(Int(t)+1)%24,t-floor(t))
    }

    // Align every coach on its own two bogies. The engine supplies the
    // distance along the return working, including the turn at each terminus.
    private func train(_ i: Int,_ row: OxfordPose,_ metres: Double,_ activity: Activity,
                       audible: Bool, forward: SIMD3<Float>) -> RailSound? {
        let run = rail.services[i]
        let back = ox_train_reverse(row.flags) != 0
        guard let origin = run.legs.first(where: { $0.dir > 0 })?.stop.s,
              let end = run.legs.last(where: { $0.dir > 0 })?.next.s,
              let turn = run.legs.first(where: { $0.dir < 0 })?.stop.s else { return nil }
        let road = back ? run.back.knots : run.out.knots
        let sign = back ? -1.0 : 1.0
        let s = back ? turn-(metres-(end-origin)) : origin+metres
        let power = run.motor != nil ? s : s + sign*(Double(run.coachCount)*rail.layout.coachLength+run.engine.length)/2
        let crank = Float(power / (2 * .pi * run.radius))
        let side = run.legs.first { $0.dir == sign && abs($0.stop.s-s)<0.03 }?.stop.side ?? 0
        let opening = Float(side * 0.25 * railEase(Double(row.action)/90))
        var sound: RailSound?
        for (j,part) in stock[i].enumerated() {
            let locomotive = j == run.coachCount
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
                    if j == run.coachCount-1 { activity.place(name+"-end1",at:p,rotation:rot,scale:1) }
                }
            }
            if locomotive || run.motor != nil {
                let id = name+(far ? "-far" : "-rod")
                if !far { activity.place(id,at:p,rotation:rot,scale:1,cycles:crank) }
                if audible {
                    sound = RailSound(source:id,position:p,distance:Float(power),coachPosition:Float(s),
                                      motor:run.motor != nil,inside:aboard == OX_KIND_TRAIN && !outside,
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

    private func draySeat(_ motion: OxfordMotion, _ side: Float) -> SIMD3<Float> {
        var at = motion.pose.position
        let heading = motion.heading-surveyNorth
        let grade = bridgeTeam(at,yAxis(heading),rear:-1.26,front:1.26,half:0.9,steer:motion.steer)
        if let grade { at.y = grade.y }
        let tilt = grade?.tilt ?? .zero
        let frame = yAxis(heading - .pi/2)*zAxis(tilt.x)*xAxis(-tilt.y)
        let seat = zAxis(motion.pitch_spring)*xAxis(-motion.roll_spring)
        return at + frame.act(SIMD3(0,motion.heave,0) + seat.act(SIMD3(1.685,1.12,side)))
    }

    private func dray(_ motion: OxfordMotion,_ at: SIMD3<Float>,_ heading: Float,_ tilt: SIMD2<Float>,_ steer: Float,_ metres: Float,_ extra: Float,
                      _ speed: Float,_ bales: Int,showCarter: Bool,_ activity: Activity,_ sound: Soundscape) {
        var at = at, tilt = tilt
        let grade = bridgeTeam(at,yAxis(heading),rear:-1.26,front:1.26,half:0.9,steer:steer)
        if let grade {
            at.y = grade.y
            tilt = grade.tilt
        }
        let body = yAxis(heading - .pi/2)*zAxis(tilt.x)*xAxis(-tilt.y)
        var horse = at + body.act(SIMD3(1.26,0,0) + yAxis(steer).act(SIMD3(2.91,0,0)))
        var pitch = tilt.x
        let d = yAxis(heading+steer).act(SIMD3<Float>(0,0,1))
        let hind = horse - d*0.62, fore = horse + d*0.54
        if let a = bridgeHeight(hind.x,hind.z), let b = bridgeHeight(fore.x,fore.z) {
            horse.y = (a+b)/2
            pitch = atan2(b-a,1.16)
        }
        let gait = fleet.gait(metres+extra,speed)
        sound.cart(at:at,gait:gait)
        Freight.team(motion,base:at,horse:horse,yaw:heading - .pi/2,slope:tilt.x,roll:-tilt.y,steer:steer,frontRoll:-(grade?.frontBank ?? tilt.y),
                     pitch:pitch,travel:metres,frontTravel:metres+extra,pace:speed,stride:gait.stride,bales:bales,contacts:contacts,time:presentationTime) {
            let driver = $0.hasPrefix("carter")
            if showCarter || !driver {
                let harness = driver ? HorseGait.harness(motion.pose,saddle:-4.17,reins:steer) :
                    $0.hasPrefix("dray horse") ? HorseGait.harness(motion.pose,saddle:0) : SIMD4<Float>.zero
                activity.place($0,at:$1,rotation:$2,scale:1,cycles:$3,
                               blend:driver ? reins($3,motion.gaze) : nil,harness:harness,
                               firstPerson:driver && !outside && self.driver?.id == motion.pose.id)
            }
        }
    }

    // The roster survives every change. A harnessed horse on the road
    // uses the same coat and odometer as the one backing into the shafts.
    private func mount(_ p: OxfordPose, at: SIMD3<Float>, root: simd_quatf, travel: Float,
                       _ activity: Activity) {
        let index = Int(p.id)-Int(OX_ENTITY_HORSE)
        guard fleet.boxes.indices.contains(index) else { return }
        let box = fleet.boxes[index]
        let speed = Float(p.speed) / (ox_backing(p.flags) == 0 ? 1000 : -1000)
        let gait = fleet.gait(travel,speed)
        let clock = gait.motion(presentationTime,box.phase)
        contacts.horse(at,root,gait,box.phase)
        if p.parent != 0 {
            let axle = at - root.act(SIMD3(0,0,2.91))
            activity.place(box.road+gait.teamClip,at:axle,rotation:root,scale:1,cycles:clock+box.phase)
            return
        }
        let tied = ox_tied(p.flags) != 0
        let tack = ox_tack(p.flags)
        let feed = Float(ox_feed(p.flags))/1000
        let water = tied ? 0 : Float(ox_drink_or_rest(p.action))/1000
        let turn = Float(ox_turn(p.action))/1000
        let action: String, phase: Float
        if turn > 0 {
            action = "turn"; phase = turn / .pi * 47/48
        } else if !gait.standing {
            action = speed < 0 ? "back" : "walk"; phase = gait.cycle + box.phase
        } else if water > 0 {
            action = "water"; phase = water*11/12
        } else if feed > 0 && ox_harness(p.flags) == 0 {
            action = "feed"; phase = feed*11/12
        } else {
            action = "rest"; phase = presentationTime/8.4+box.phase
        }
        let pose = root*yAxis(-.pi/2)
        if !tied, simd_distance_squared(at,position) < 54*54,
           let local = fleet.anchor((tack & OX_TACK_BRIDLE != 0 ? "bit-" : "ring-")+action,phase) {
            leadRings[p.id] = at + pose.act(local)
        }
        func piece(_ name: String) {
            activity.place(name,at:at,rotation:pose,scale:1,cycles:phase)
        }
        piece("loose-"+action+"-"+String(box.coat))
        for (i,name) in fleet.tack.enumerated() where tack & (1 << i) != 0 {
            piece(name+"-"+action)
        }
        if tied { piece("tie-"+action) }
    }

    // The boat and its horse have independent sampled positions. Draw the
    // towline only when both ends are inside this observer's interest area.
    private func tow(_ motion: OxfordMotion, at point: SIMD3<Float>, root: simd_quatf, _ activity: Activity) {
        guard let boat = motions.first(where: { $0.pose.id == motion.pose.parent }) else { return }
        let horse = SIMD3(point.x,height(point.x,point.z),point.z)
        let along = root*yAxis(-.pi/2)
        let d = root.act(SIMD3<Float>(0,0,0.65))
        let rise = height(horse.x+d.x,horse.z+d.z) - height(horse.x-d.x,horse.z-d.z)
        let saddle = along*zAxis(atan2(rise,1.3))
        activity.place("tow horse",at:horse,rotation:saddle,scale:1,cycles:motion.phase)
        let hull = yAxis(boat.heading - surveyNorth - .pi/2)
        let stud = boat.pose.position + hull.act(SIMD3(5.749,1.617,0))
        let eye = horse + saddle.act(SIMD3(-1.927,0.875,0))
        var a = stud
        for i in 1...12 {
            let t = Float(i)/12
            let b = stud+(eye-stud)*t-SIMD3(0,1.17*t*(1-t),0)
            let span = b-a, length = simd_length(span)
            if length > 0.001 {
                let rotation = simd_quatf(from: SIMD3<Float>(0,1,0), to: span/length)
                activity.place("tow line",at:(a+b)*0.5,rotation:rotation,scale:length*0.5)
            }
            a = b
        }
    }

    private func worker(_ p: OxfordPose, at: SIMD3<Float>, root: simd_quatf,
                        travel: Float, _ activity: Activity) {
        let prefix = "stable-\(Int(p.id)-Int(OX_ENTITY_GROOM))-"
        let action: String
        switch ox_task(p.flags) {
        case OX_GROOM_TASK_WALK: action = "walk"
        case OX_GROOM_TASK_LEAD: action = "lead"
        case OX_GROOM_TASK_HOLD: action = "hold"
        case OX_GROOM_TASK_BRUSH: action = "brush"
        case OX_GROOM_TASK_FEED: action = "feed"
        case OX_GROOM_TASK_TUGS: action = "tugs"
        case OX_GROOM_TASK_TRACES: action = "traces"
        case OX_GROOM_TASK_GIRTH: action = "girth"
        case OX_GROOM_TASK_REINS: action = "reins"
        case OX_GROOM_TASK_RAISE: action = "raise"
        case OX_GROOM_TASK_INSPECT: action = "inspect"
        case OX_GROOM_TASK_STEP: action = "step"
        case OX_GROOM_TASK_CLIMB: action = "climb"
        default: return
        }
        var position = at, rotation = root
        let phase: Float
        if action == "climb" {
            rotation = root*yAxis(.pi)
            position = at - rotation.act(SIMD3(-0.99,0,-1.04))
            phase = Float(ox_progress(p.action))/1000*47/48
        } else if action == "raise" {
            phase = (1+Float(ox_lift(p.flags))/1000)*0.5*15/16
        } else if action == "lead" {
            phase = travel/1.164
        } else if action == "walk" || ox_moving(p.action) > 500 {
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
            var rig = OxfordLeadRig()
            guard ox_lead_rig(&rig,simd_distance(ring,right),Double(presentationTime)) != 0 else { return }
            let loose = position + rotation.act(SIMD3(0.248,0.975,0.278))
            lead(ring,right,sag:rig.slack,activity)
            lead(right,left,sag:rig.between,activity)
            lead(left,loose,sag:rig.bight,activity)
            lead(loose,loose-SIMD3(0,rig.drop,0),sag:0,activity)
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
        contacts.begin(position,presentation)
        leadRings.removeAll(keepingCapacity:true)
        exhaust.begin()
        engines.removeAll(keepingCapacity:true)
        canal.begin()
        wakes.removeAll(keepingCapacity: true)
        wakes.append(.zero)
        guard frame != nil else { return }
        for part in fleet.machines where activity.streetVisible(part.at) {
            part.draw(activity, seconds:presentationTime)
        }
        let audible = aboard == OX_KIND_TRAIN ? player?.parent : nearest(OX_KIND_TRAIN)
        let forward = camera.forward
        var trainSound: RailSound?
        let driver = follow && aboard == OX_KIND_MOTOR ? player?.parent : nil
        for motion in motions where motion.pose.kind != OX_KIND_RESIDENT {
            let row = motion.pose, at = row.position
            if row.kind == OX_KIND_CARRIAGE || row.kind == OX_KIND_MOTOR || row.kind == OX_KIND_DRAY ||
               (OX_KIND_HORSE...OX_KIND_TOW_HORSE).contains(row.kind) {
                guard activity.streetVisible(at) else { continue }
            }
            let heading = motion.heading - surveyNorth, root = yAxis(heading)
            let metres = Float(row.travel) / Float(OX_UNIT_MM)
            switch row.kind {
            case OX_KIND_TOWNSPERSON:
                if row.action & 255 == 29 && simd_distance_squared(at,position) < 32*32 {
                    exhaust.stir(at+root.act(SIMD3(0,0.90,1.02)),time:presentationTime)
                }
            case OX_KIND_CASK:
                if activity.streetVisible(at) {
                    activity.place("kilderkin",at:at,rotation:root*zAxis(.pi/2),scale:1)
                }
            case OX_KIND_BEER_ENGINE:
                let pump = fleet.pumps[Int(row.flags)]
                activity.place("handpull " + String(row.flags), at: at + root.act(pump.pivot),
                               rotation: root*xAxis(-pump.stroke(row.action)), scale: 1)
            case OX_KIND_BELL:
                if row.id == OX_ENTITY_BELL && simd_distance_squared(at,position) < 380*380 {
                    activity.carfax(at: SIMD3(at.x,height(at.x,at.z),at.z), seconds:presentationTime)
                }
            case OX_KIND_TRAM, OX_KIND_CYCLE:
                guard activity.streetVisible(at) else { continue }
                let gait = fleet.gait(metres,Float(row.speed)/1000)
                StreetTransport.place(motion,at:at,bearing:heading,gait:gait,time:presentationTime,
                                      occupied:player?.parent == row.id,
                                      activity:activity,contacts:contacts,height:streetHeight)
            case OX_KIND_PLAYER:
                guard let mount, !follow || outside else { continue }
                let facing: Float
                if mount.kind == OX_KIND_TRAM {
                    if row.action == OX_VEHICLE_ACTION_BOARDING || row.action == OX_VEHICLE_ACTION_ALIGHTING {
                        activity.place("tram stairs",at:at-SIMD3(0,1.65,0),rotation:root,scale:1,cycles:presentationTime*1.16)
                        continue
                    }
                    facing = 0
                } else if mount.kind == OX_KIND_CARRIAGE, let team = teams[Int(ox_model(mount.flags))] {
                    facing = team.facing
                } else { continue }
                var seat = OxfordCamera()
                guard let vehicle = motions.first(where: { $0.pose.id == mount.id }) else { continue }
                ox_passenger(&seat,heading,facing,vehicle.heave,vehicle.pitch_spring,vehicle.roll_spring,
                             vehicle.surge,vehicle.sway)
                let rotation = simd_quatf(ix:seat.qx,iy:seat.qy,iz:seat.qz,r:seat.qw)
                activity.place("fare",at:at+SIMD3(seat.x,seat.y,seat.z),rotation:rotation,scale:1,
                               cycles:presentationTime*0.127)
            case OX_KIND_CARRIAGE, OX_KIND_MOTOR:
                let model = Int(ox_model(row.flags))
                guard teams.indices.contains(model) else { continue }
                let mounted = driver == row.id
                let passenger = player?.parent == row.id
                let personal = catalog.mounts[model] != nil
                let parked = personal && !passenger && row.speed == 0
                let travel = Double(row.travel) / Double(OX_UNIT_MM)
                if let team = teams[model] {
                    let name = team.kind
                    var at = at, tilt = SIMD2(motion.pitch,motion.bank)
                    let flat = root
                    let grade = bridgeTeam(at,flat,rear:team.rear,front:team.front ? 1.38 : nil,half:0.85,steer:-motion.steer)
                    if let grade {
                        at.y = grade.y
                        tilt = grade.tilt
                    }
                    let root = root*xAxis(-tilt.x)*zAxis(-tilt.y)
                    let lift = team.duty ? Float(ox_driver_lift(row.action))/1000 : 0
                    var rig = OxfordTeamRig()
                    var board: Float = 0
                    if team.duty, let party = motions.first(where: { $0.pose.kind == OX_KIND_FARE && $0.pose.parent == row.id }) {
                        board = Float(party.pose.action)/Float(OX_UNIT_PER_MILLE)
                    }
                    ox_team_rig(&rig,travel,motion.steer,motion.turn,motion.front,team.front ? 1 : 0,lift,board)
                    // The exported body looks down +Z. Its right axis is
                    // -X, whereas the authored horse and shafts face +X.
                    var front = root*yAxis(rig.angle)
                    var axle = at + root.act(SIMD3(-rig.pivot_z,0,rig.pivot_x))
                    var middle = at + root.act(SIMD3(-rig.saddle_z,0,rig.saddle_x))
                    if team.front, let grade {
                        var pivot = at + flat.act(SIMD3(0,0,1.38))
                        pivot.y = grade.frontHeight
                        let h = bridgeHeight(middle.x,middle.z) ?? middle.y
                        front = flat*yAxis(rig.angle)*xAxis(-atan2(h-pivot.y,1.53))*zAxis(-grade.frontBank)
                        axle = pivot - front.act(SIMD3(0,0,1.38))
                        middle = pivot + front.act(SIMD3(0,0,1.53))
                    }
                    let speed = Float(row.speed)/1000
                    let gait = fleet.gait(metres,speed)
                    let seed = Float(model) * 0.618034
                    contacts.team(name, at, root*yAxis(.pi), steer: -rig.angle, front: team.front, pair: team.horses.first?.offset ?? 0)
                    sound.cart(at:at,gait:gait)
                    for horse in team.horses {
                        let offset = front.act(SIMD3(-horse.offset, 0, 0))
                        let origin = axle + offset, saddle = middle + offset
                        let step = fleet.gait(rig.distance - horse.offset*rig.sweep,speed)
                        activity.place(horse.clip + step.teamClip, at: origin, rotation: front, scale: 1,
                                       cycles:step.motion(presentationTime,seed)+horse.phase,
                                       harness:HorseGait.harness(row,saddle:2.91))
                        contacts.horse(saddle,front,step,horse.phase)
                    }
                    let sprung = root*xAxis(-motion.pitch_spring)*zAxis(-motion.roll_spring)
                    let seat = at + root.act(SIMD3(0,motion.heave,0))
                    if (!team.duty || ox_seated(row.action) != 0) && !parked {
                        let cycle = gait.standing ? gait.motion(presentationTime,seed) : metres/(4*fleet.stride)
                        activity.place("driver-" + name + (gait.standing ? "-rank" : ""), at: seat, rotation: sprung, scale: 1,
                                       blend:reins(cycle,motion.gaze),
                                       harness:HorseGait.harness(row,saddle:2.91,reins:rig.angle),
                                       firstPerson:mounted && !outside)
                    }
                    let hub = seat + sprung.act(SIMD3(0,rig.tip_y,rig.tip_x))
                    let bed = sprung*xAxis(-rig.tip)
                    activity.place(name+"-0", at: hub, rotation: bed, scale: 1)
                    if name == "coal-cart" || name == "goods-cart" {
                        fleet.transfer(name,row.action,hub,bed,activity)
                    }
                    let rearHub = at + root.act(SIMD3(0,0.73,team.rear))
                    activity.place(name+"-1",at:rearHub,rotation:root*xAxis(-rig.rear_roll),scale:1)
                    if team.front {
                        let frontHub = axle + front.act(SIMD3(0,0.47,1.38))
                        activity.place(name+"-11",at:frontHub,rotation:front*xAxis(-rig.front_roll),scale:1)
                        activity.place(name+"-12",at:axle,rotation:front,scale:1)
                    }
                    if name == "hansom" {
                        activity.place(name+"-2",at:hub+bed.act(SIMD3(rig.door_z,0,rig.door_x)),
                                       rotation:bed*yAxis(-rig.door),scale:1)
                        activity.place(name+"-3",at:hub+bed.act(SIMD3(-rig.door_z,0,rig.door_x)),
                                       rotation:bed*yAxis(rig.door),scale:1)
                    }
                    continue
                }
                guard let i = motorIndex[model] else { continue }
                if cars.vehicles[i].kind == "dray" {
                    dray(motion,at,heading,SIMD2(motion.pitch,motion.bank),-motion.steer,metres,motion.front,
                         Float(row.speed)/1000,6,showCarter:passenger,activity,sound)
                    continue
                }
                let car = cars.vehicles[i], flat = root*yAxis(.pi)
                guard let radius = car.radius, let pin = car.pin else { continue }
                var centre = at + root.act(SIMD3(0,0,cars.centre))
                let driven = personal && row.action != OX_VEHICLE_ACTION_CHAUFFEUR
                let level = driven ? SIMD4(repeating:centre.y) : roadLevels(car,centre,flat)
                var rig = OxfordMotorRig()
                ox_motor_rig(&rig,travel,motion.slip,motion.steer,motion.turn,motion.front,radius,car.track,car.wheelbase,pin,
                             level.x,level.y,level.z,level.w)
                centre.y = rig.height + cars.clearance
                let slope = driven ? motion.pitch : rig.pitch
                let bank = driven ? motion.bank : rig.bank
                let axles = flat*xAxis(slope)*zAxis(bank)
                let road = centre
                contacts.car(car,road,axles,passing:!mounted)
                centre.y += motion.heave
                let body = flat*xAxis(slope+motion.pitch_spring)*zAxis(bank+motion.roll_spring)
                activity.place("motor-\(i)", at: centre, rotation: body, scale: 1)
                let rpm = Float(ox_rpm(row.power))
                if rpm > 0, simd_distance_squared(centre,position)<56*56, let drive = car.drive {
                    let speed = Float(row.speed)/1000
                    let load = Float(ox_effort(row.power))/127
                    let gain: Float = mounted ? 0.12+rpm*0.000031+load*0.055 : 0.13+abs(speed)*0.012+load*0.055
                    engines.append(.init(id:mounted ? 0 : Int(row.id),point:centre+SIMD3(0,1.1,0),
                                         gain:gain,pitch:rpm*drive.cylinders/3840))
                }
                for (j, p) in (car.tyres ?? []).enumerated() {
                    let left = p.x < 0
                    let steer: Float = p.z < 0 ? (left ? rig.left_lock : rig.right_lock) : 0
                    let roll = xAxis(p.z < 0 ? (left ? rig.front_left : rig.front_right) : (left ? rig.rear_left : rig.rear_right))
                    let rise = p.z < 0 ? ox_front_ride(row.road) : ox_rear_ride(row.road)
                    var hub = road + axles.act(p)
                    hub.y += (Float(rise) + Float(ox_side_ride(row.road))*(left ? -0.5 : 0.5))*0.001
                    activity.place("tyre-\(i)-\(j)", at: hub, rotation: axles*yAxis(steer)*roll, scale: 1)
                }
                if let column = car.steering {
                    let orientation = body*xAxis(column.w)*zAxis(rig.wheel)
                    activity.place("handwheel-\(i)", at: centre + body.act(SIMD3(column.x,column.y,column.z)), rotation: orientation, scale: 1)
                }
                if parked { continue }
                // The separate head follows the neck in motorBrace. The
                // chauffeur's skin has its half turn baked into the clip.
                let tuck = motion.gaze == 0 && motion.weight == 0 ? min(1,max(0,motion.surge*22)) : 0
                let neckShift = SIMD3<Float>(0,-0.0104,0.054)*tuck
                let arms = hands(rig.grip,motion,tuck)
                let turn = yAxis(rig.look - motion.gaze*0.44)
                if !passenger, let neck = car.neck {
                    activity.place("chauffeur-\(i)",at:centre,rotation:body,scale:1,blend:arms)
                    let anchor = neck + SIMD3(0,neckShift.y,-neckShift.z)
                    activity.place("chauffeur-head-\(i)",at:centre+body.act(anchor),rotation:body*turn*xAxis(-0.033*tuck),scale:1)
                    if car.occupied == true {
                        let brace = body*xAxis(-motion.surge)*zAxis(-motion.sway)
                        let hip = SIMD3<Float>(0,(car.seat?.y ?? 0)+0.42,0)
                        let base = centre + body.act(hip) - brace.act(hip)
                        activity.place("occupants-\(i)",at:base,rotation:brace,scale:1,cycles:presentationTime*0.13+Float(i)*2.39)
                    }
                } else if let seat = car.seat, let grip = car.grip {
                    let origin = centre + body.act(seat)
                    let pose = body*yAxis(.pi)
                    activity.place(grip, at: origin, rotation: pose, scale: 1, blend:arms)
                    if !mounted || outside {
                        activity.place("motorist-head", at: origin + pose.act(cars.neck+neckShift), rotation: pose*turn*xAxis(0.033*tuck), scale: 1)
                    }
                }
            case OX_KIND_TRAIN:
                guard let i = catalog.trains.firstIndex(of: Int(row.id)-Int(OX_ENTITY_TRAIN)) else { continue }
                if let engine = train(i,row,Double(metres),activity,audible:row.id == audible,forward:forward) {
                    trainSound = engine
                }
            case OX_KIND_BOAT:
                let index = Int(row.id) - Int(OX_ENTITY_BOAT)
                let hull = root*yAxis(-.pi/2)
                activity.place("canal-\(2*(index%4)+(index%3 == 1 ? 0 : 1))", at: at, rotation: hull, scale: 1)
                if simd_distance_squared(position, at) < 170*170 && row.speed > 0 && wakes.count < 255 {
                    let d = root.act(SIMD3(0, 0, 1))
                    wakes.append(SIMD4(at.x, at.z, d.x, d.z))
                }
            case OX_KIND_LOCK:
                canal.place(Int(row.id)-Int(OX_ENTITY_LOCK), water: Double(row.y)/1000, flags: row.flags,
                            action: row.action, progress: Double(row.travel)/1_000_000, activity: activity)
            case OX_KIND_GATE:
                let index = Int(row.id) - Int(OX_ENTITY_GATE)
                guard catalog.gates.indices.contains(index) else { continue }
                activity.place("gate-"+catalog.gates[index], at: at-SIMD3(0, 0.04, 0),
                               rotation: root*yAxis(-.pi/2), scale: 1, cycles: Float(row.action) / (2 * Float(OX_UNIT_GATE_SWING)))
            case OX_KIND_DRAY:
                let steer = motion.steer
                dray(motion,at,heading,.zero,steer,metres,motion.front,Float(row.speed)/1000,
                     Int(ox_dray_load(row.flags)),showCarter:true,activity,sound)
            case OX_KIND_CATTLE:
                let grazing = row.action == 1
                let model = -1 - 3*Int(row.id % 5) - (grazing ? (row.flags == 1 ? 1 : 2) : 0)
                let phase = grazing ? presentationTime/12 + Float(row.id % 10)/10 : metres/0.92
                activity.place("nature-\(model)", at: at, rotation: root*yAxis(-.pi/2), scale: 1, cycles: phase)
            case OX_KIND_CAT:
                let cat: StreetCats.Pose = row.action == 1 ? .watch : .walk
                let detail = simd_distance_squared(position, at) < 64 ? "-close" : ""
                let hash = row.id &* 0x9e3779b1
                let seed = Float(hash) / 4294967296
                let scale = 1 + sin(seed*19)*0.09
                let coat = hash >> 29
                let tint = coat == 0 ? "" : "-\(coat)"
                let phase = cat == .watch ? presentationTime*0.48 + seed : metres/(0.38*scale)
                contacts.cat(at, root, scale, cat, phase)
                activity.place("cat-\(cat.rawValue)"+detail+tint, at: at, rotation: root, scale: scale, cycles: phase)
            case OX_KIND_PIGEON:
                let resting = row.action == 1
                activity.place(resting ? "nature-15" : "nature-14", at: at + SIMD3(0,0.092,0), rotation: root,
                               scale: 1, cycles: presentationTime * (resting ? 0.6 : 6.3))
            case OX_KIND_PUNT:
                activity.place("nature-\(32 + row.flags)", at: at, rotation: root, scale: 1, cycles: Float(row.action)/1000)
                if simd_distance_squared(position, at) < 145*145 && row.speed > 0 && wakes.count < 255 {
                    let d = root.act(SIMD3(0,0,1))
                    wakes.append(SIMD4(at.x,at.z,d.x,d.z))
                }
            case OX_KIND_AIRCRAFT:
                let deck = root*yAxis(.pi)
                activity.place("deck", at: at, rotation: deck, scale: 1)
                activity.place("sail", at: at, rotation: deck*yAxis(rotor?.phase ?? 0), scale: 1)
                if player?.parent == row.id {
                    activity.place(follow && !outside ? "pilot POV" : "pilot", at: at, rotation: deck, scale: 1)
                }
            case OX_KIND_TOW_HORSE:
                tow(motion, at:at, root:root, activity)
            case OX_KIND_HORSE:
                mount(row, at: at, root: root, travel: metres, activity)
            case OX_KIND_GROOM:
                worker(row, at: at, root: root, travel: metres, activity)
            case OX_KIND_FARE:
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
            case OX_KIND_BIRD:
                let kinds: [(Int,Float)] = [(0,5.3),(2,3.8),(4,2.2),(6,5.9),(10,5),(12,2.8)]
                guard kinds.indices.contains(Int(row.flags)) else { continue }
                let (clip,beat) = kinds[Int(row.flags)]
                activity.place("nature-\(clip)",at:at,rotation:root,scale:1,cycles:presentationTime*beat+Float(row.id%59)/59)
            case OX_KIND_SHUNT:
                let shed = ox_shunt_shed(row.flags) != 0
                let name = shed ? "rail-yard2163-0" : "rail-yard1474-0"
                let phase = -metres/(2 * .pi * (shed ? 0.70485 : 0.7874))
                activity.place(name,at:at,rotation:root,scale:1)
                activity.place(name+"-rod",at:at,rotation:root,scale:1,cycles:phase)
                exhaust.emit(name+"-rod",at:at,rotation:root,turns:phase,time:presentationTime,sound:nil,eye:position,forward:forward)
            default: continue
            }
        }
        sound.motors(engines)
        sound.rail(trainSound,riding:aboard == OX_KIND_TRAIN,stride:exhaust.stride)
        whistle = false
        wakes[0].x = Float(wakes.count-1)
    }
}
