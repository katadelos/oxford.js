import Foundation
import simd

struct Place: Decodable {
    let name, anchor: String
    let x, y, z, heading, pitch: Float
    let flying: Bool
}

private struct Survey: Decodable {
    // West, north, sample spacing, columns, rows. The town is detached
    // from the Oxford survey. The horizon covers its outer margin.
    let grids: [[Int]]
    let places: [Place]
}

final class Navigation {
    weak var yard: Yard?
    // The street queue owns simulation state. Metal and audio read the last
    // completed frame while the same service solves the next street tick.
    private final class Frame {
        let teams = NSMutableData(length: 512 * 12 * 4)!
        let pedestrians = NSMutableData(length: 1024 * Wardrobe.recordWidth * 4)!
        var animals = [Int:WildlifePose]()
        var sample = SIMD3<Float>(repeating: .infinity)
        var ground = (shore: Float(0), grass: false, rise: Float(0), hover: Float(0))
    }
    let places: [Place]
    let terrain: Data
    let grids: [SIMD4<Float>]
    let railway: Railway
    let traffic: StreetTraffic
    let street: StreetGround
    private let crowd: Pedestrians
    private let nature: Wildlife
    private let indoor: InteriorLevels
    private let queue = DispatchQueue(label: "Oxford streets", qos: .userInitiated)
    private let working = Frame(), published = Frame()
    private let delivery = NSLock()
    private var completed: (() -> Void)?
    private var running = false
    private static let period = 1.0/60
    private var pending = 0.0
    private var ticks = 0
    private var previousAnimals = [Int:WildlifePose]()
    private var deferred = SIMD2<Float>.zero
    private var walkDistance: Float = 0
    private var walkingEye: SIMD3<Float>?
    var cameraPosition: SIMD3<Float> { walkingEye ?? position }
    var roofs: Roofs?
    private var revision = 0
    private(set) var streetTime: Float = 0
    private(set) var presentationTime: Float = 0
    private var lastStep: Float = 0
    var interpolation: Float {
        lastStep > 0 ? simd_clamp(1-(streetTime-presentationTime)/lastStep,0,1) : 1
    }
    private var publications = 0, streetCost: Double = 0
    private var publishedSeconds: Float = 0
    var cadence: String {
        defer { publications = 0; streetCost = 0; publishedSeconds = 0 }
        return String(format:"street %d updates %.2fs %.1fms",publications,publishedSeconds,streetCost*1000/Double(max(1,publications)))
    }

    // Replay the last two collision-checked states on the display clock.
    // Carry fractional time through publication instead of resetting it on
    // every update. Never extrapolate a vehicle past a blocked road.
    func advancePresentation(_ seconds: Float) {
        receive()
        presentationTime = simd_clamp(presentationTime+seconds,streetTime-lastStep,streetTime)
    }

    // A display callback may already be ahead of the publication on
    // the main queue. Take a finished solve before sampling all actors.
    // Never wait on the solver, or hold the lock while applying poses.
    private func receive() {
        guard running, delivery.try() else { return }
        let publish = completed
        completed = nil
        delivery.unlock()
        publish?()
    }
    var onWalkers: ((UnsafeBufferPointer<Float>, Float) -> Void)?
    var trafficBuffer: UnsafeMutableBufferPointer<Float> {
        let data = published.teams
        return UnsafeMutableBufferPointer(start: data.mutableBytes.assumingMemoryBound(to: Float.self), count: data.length/4)
    }

    func command<T>(_ body: () -> T) -> T { queue.sync(execute: body) }

    func cab<T>(_ action: (StreetTraffic) -> T) -> T {
        command {
            let result = action(traffic)
            memcpy(published.teams.mutableBytes, working.teams.bytes, working.teams.length)
            return result
        }
    }
    private(set) var selected = 0
    private(set) var position = SIMD3<Float>.zero
    private(set) var yaw: Float = 0
    private(set) var pitch: Float = 0
    private var airborne = false

    var flying: Bool {
        get { airborne }
        set {
            guard newValue != airborne else { return }
            resetMovement()
            if newValue {
                airborne = true
            } else if let landing = step(0, 0) {
                position = landing
                airborne = false
            }
        }
    }

    init(directory: URL) throws {
        let metadata = try Data(contentsOf: directory.appendingPathComponent("navigation.json"))
        let survey = try JSONDecoder().decode(Survey.self, from: metadata)
        places = survey.places
        let bytes = try Data(contentsOf: directory.appendingPathComponent("terrain.bin"), options: .alwaysMapped)
        guard !places.isEmpty, survey.grids.count == 3,
              survey.grids.allSatisfy({ $0.count == 5 && $0[3] > 1 && $0[4] > 1 }),
              survey.grids.map({ $0[2] }) == [4, 4, 20],
              survey.grids.reduce(0, { $0 + $1[3] * $1[4] * 2 }) == bytes.count else {
            throw CocoaError(.fileReadCorruptFile)
        }
        terrain = bytes
        let bounds = survey.grids.map { SIMD4(Float($0[0]), Float($0[1]), Float($0[3]), Float($0[4])) }
        grids = bounds
        let manifest = try String(contentsOf: directory.appendingPathComponent("walk.json"), encoding: .utf8)
        let data = try NSData(contentsOf: directory.appendingPathComponent("walk.bin"), options: .alwaysMapped)
        let ground = try StreetGround(directory:directory,data:data,manifest:manifest,terrain:terrain,grids:grids)
        street = ground
        indoor = try InteriorLevels(directory:directory,manifest:manifest,ground:ground)
        let rail = try Railway(ground:ground,directory:directory)
        railway = rail
        let vehicles = try StreetTraffic.load(directory:directory,ground:ground,rail:rail,output:working.teams)
        try vehicles.motoring.loadMotorRoutes(directory)
        traffic = vehicles
        crowd = try Pedestrians.load(directory:directory,ground:ground,traffic:vehicles,rail:rail,output:working.pedestrians)
        nature = try Wildlife(crowd,directory:directory)
        visit(places.firstIndex { $0.anchor == "carfax" } ?? 0)
        _ = step(0,0)
    }

    // Match heightAt in src/landscape/terrain.js. Interpolate across the
    // NE–SW diagonal of the same 4 m triangles that are drawn in Metal.
    static func ground(_ bytes: Data, _ grids: [SIMD4<Float>], _ x: Double, _ z: Double) -> Double {
        var index = 0
        for (i, grid) in grids.enumerated() {
            let step = i == 2 ? 20.0 : 4.0
            let u = (x - Double(grid.x)) / step, v = (z - Double(grid.y)) / step
            let width = Int(grid.z), rows = Int(grid.w)
            if i != 2 && (u < 0 || v < 0 || u > Double(width - 1) || v > Double(rows - 1)) {
                index += width * rows
                continue
            }
            let a = max(0, min(width - 2, Int(u))), b = max(0, min(rows - 2, Int(v)))
            let s = max(0, min(1, u - Double(a))), t = max(0, min(1, v - Double(b)))
            let k = index + b * width + a
            return bytes.withUnsafeBytes { raw in
                let samples = raw.bindMemory(to: UInt16.self)
                let nw = Double(samples[k]), ne = Double(samples[k + 1])
                let sw = Double(samples[k + width]), se = Double(samples[k + width + 1])
                if i == 2 {
                    let n = nw * (1 - s) + ne * s, m = sw * (1 - s) + se * s
                    return (n * (1 - t) + m * t) / 100 - 24
                }
                let h = s + t <= 1 ? nw * (1 - s - t) + ne * s + sw * t
                                   : se * (s + t - 1) + ne * (1 - t) + sw * (1 - s)
                return h / 256 - 32
            }
        }
        preconditionFailure("Missing horizon")
    }

    private func resetMovement() {
        revision &+= 1
        deferred = .zero
        walkingEye = nil
        walkDistance = 0
        pending = 0
        presentationTime = streetTime
        lastStep = 0
    }

    func visit(_ index: Int) {
        resetMovement()
        let place = places[index]
        selected = index
        position = SIMD3(place.x, place.y, place.z)
        yaw = place.heading
        pitch = place.pitch
        airborne = place.flying
    }

    func walkAt(_ point: SIMD2<Float>, heading: Float, leaving: () -> Void) -> Bool {
        let old = position
        position = SIMD3(point.x,height(point.x,point.y)+1.65,point.y)
        guard walkNear(position) else { position = old; return false }
        let destination = position
        leaving()
        ride(position:destination,yaw:heading,pitch:0)
        return true
    }

    func observe(_ eye: SIMD3<Float>, yaw: Float, pitch: Float) {
        if !airborne { resetMovement() }
        airborne = true
        position = eye
        self.yaw = yaw
        self.pitch = pitch
    }

    func walkNear(_ target: SIMD3<Float>) -> Bool {
        let start = position
        if let p = step(0,0) {
            resetMovement()
            position = p
            airborne = false
            return true
        }
        // Only done on a mode change. Search out from the focus point,
        // never allow a blocked camera to become a walking position.
        for ring in 0...24 {
            for i in 0..<(ring == 0 ? 1 : 24) {
                let a = Float(i) * .pi/12
                position = target + SIMD3(cos(a),0,sin(a))*Float(ring)
                position.y = height(position.x,position.z)+1.65
                if let p = step(0,0) {
                    resetMovement()
                    position = p
                    airborne = false
                    return true
                }
            }
        }
        position = start
        return false
    }

    func ride(position: SIMD3<Float>, yaw: Float, pitch: Float) {
        deferred = .zero
        walkingEye = nil
        walkDistance = 0
        self.position = position
        self.yaw = yaw
        self.pitch = pitch
        airborne = false
    }

    func simulate(dt: Float, night: Float, wetness: Float, snow: Float, daypart: Float,
                  walking: Bool? = nil, eye: SIMD3<Float>? = nil, rail: Rail? = nil, motor: Motor? = nil) {
        // Spread an accepted two-frame step over the next two frames.
        // There is no prediction past a wall, and look input stays direct.
        if walking ?? !airborne {
            let at = walkingEye ?? position
            let delta = position-at, distance = hypot(delta.x, delta.z)
            let advance = max(walkDistance, distance * dt * (walkDistance > 0 ? 9 : 34))
            walkingEye = distance < 0.001 || distance > 1 || advance >= distance
                ? position : at + delta * (advance/distance)
        } else { walkingEye = nil }
        walkDistance = 0
        pending = min(0.25+Self.period, pending+Double(dt))
        if !running && (pending >= Self.period || !published.sample.x.isFinite) {
            launch(night:night,wetness:wetness,snow:snow,daypart:daypart,walking:walking,eye:eye,rail:rail,motor:motor)
        }
    }

    private func launch(night: Float, wetness: Float, snow: Float, daypart: Float,
                        walking: Bool?, eye: SIMD3<Float>?, rail: Rail?, motor: Motor?) {
        // The same complete 60 Hz steps drive the vehicle, driver,
        // passengers and passing traffic. Never publish a duplicate pose.
        running = true
        let steps = min(6,Int(pending*60)), generation = revision
        let seconds = Double(steps)*Self.period, interval = Float(seconds)
        pending -= seconds
        let advance = rail?.tick(interval)
        let drive = motor?.tick(interval)
        let p = eye ?? position
        // A changing crowd can obstruct the skids even when the pilot
        // holds still. Sweep on the street queue, only close to touchdown.
        let approach = airborne && motor?.active != true && eye == nil && roofs != nil && (0.001..<6).contains(clearance)
        let onFoot = walking ?? !airborne, heading = Double(yaw), tilt = Double(pitch)
        let observer = SIMD3<Double>(p)
        queue.async { [self] in
            let started = DispatchTime.now().uptimeNanoseconds
            let apply = advance?()
            let applyDrive = drive?()
            // Crossing intentions precede the traffic solve. Pedestrians
            // then negotiate against the newly swept vehicle envelopes.
            crowd.advanceGates(seconds)
            traffic.tick(seconds,eye:observer,night:Double(night),walking:onFoot,yaw:heading,pitch:tilt)
            let count = crowd.simulate(seconds,eye:observer,night:Double(night),wet:Double(wetness),
                                       snow:Double(snow),hour:Int(daypart),walking:onFoot)
            working.animals = nature.advance(seconds,eye:observer,roofs:roofs)
            if approach || simd_distance_squared(working.sample,p) > 0.25 {
                working.sample = p
                working.ground = surroundings(p, approach)
            }
            // No queued successor can write the buffers until the main
            // thread finishes this publication and calls simulate again.
            let latency = Double(DispatchTime.now().uptimeNanoseconds-started)*1e-9
            let publish = { [self] in
                running = false
                guard generation == revision else { return }
                memcpy(published.teams.mutableBytes, working.teams.bytes, working.teams.length)
                // Board, leave and skip may supersede this tick while it
                // waits for the main queue. Publish the train and all of its
                // passengers together, or keep both on their prior frame.
                let accepted = apply?() ?? true
                if accepted && count >= 0 && count <= working.pedestrians.length/(4*Wardrobe.recordWidth) {
                    let walkers = working.pedestrians.bytes.assumingMemoryBound(to:Float.self)
                    onWalkers?(UnsafeBufferPointer(start:walkers,count:count*Wardrobe.recordWidth),interval)
                }
                previousAnimals = published.animals
                published.animals = working.animals
                lastStep = interval
                ticks += steps
                streetTime = Float(Double(ticks)*Self.period)
                streetCost += latency
                publications += 1
                publishedSeconds += interval
                published.sample = working.sample
                published.ground = working.ground
                applyDrive?()
                if deferred != .zero {
                    let d = deferred
                    deferred = .zero
                    if !airborne, let next = step(d.x, d.y) { position = next }
                }
                // A draw may have supplied the next controls while this
                // solve ran. Do not lose another refresh waiting to begin.
                if pending >= Self.period {
                    launch(night:night,wetness:wetness,snow:snow,daypart:daypart,walking:walking,eye:eye,rail:rail,motor:motor)
                }
            }
            delivery.withLock { completed = publish }
            DispatchQueue.main.async { [self] in receive() }
        }
    }

    func wildlife(_ submit: (Int, SIMD3<Float>, simd_quatf, Float, Float) -> Void) {
        let alpha = interpolation
        for (id,pose) in published.animals {
            if let old = previousAnimals[id], old.model == pose.model || pose.startPhase != nil,
               simd_distance_squared(pose.point,old.point)<4 {
                let p = old.point+(pose.point-old.point)*alpha
                let angle = simd_slerp(old.angle,pose.angle,alpha)
                let scale = old.scale+(pose.scale-old.scale)*alpha
                // A change of gait keeps the root interpolating. Its first
                // stride starts on the distance clock, not the idle clock.
                let start = pose.startPhase ?? old.phase
                let turn = pose.phase-start
                let phase = start+(pose.model>=32 ? turn.remainder(dividingBy:1) : turn)*alpha
                submit(pose.model,p,angle,scale,phase)
            } else { submit(pose.model,pose.point,pose.angle,pose.scale,pose.phase) }
        }
    }

    func surroundings() -> (shore: Float, grass: Bool) { (published.ground.shore, published.ground.grass) }

    private func surroundings(_ p: SIMD3<Float>, _ approach: Bool) -> (shore: Float, grass: Bool, rise: Float, hover: Float) {
        let x = Double(p.x), z = Double(p.z), bed = street.height(x,z)
        let (shore,water) = street.waterSound(x,Double(p.y),z)
        var hover: Float = water > bed ? 1.5 : 0
        if approach && !canLand(x,z,bed) { hover = crowd.crowded(x,z) ? 3 : 1.5 }
        return (shore,!street.hard(x,z),Float(max(water,bed)-street.terrain(x,z)),hover)
    }

    private func step(_ dx: Float, _ dz: Float) -> SIMD3<Float>? {
        standing(at:position,dx:dx,dz:dz)
    }

    private func walkable(_ x: Double,_ z: Double, from: SIMD2<Double>? = nil) -> Bool {
        railway.crossingClear(x,z,from:from) && traffic.clearForWalker(x,z) &&
            traffic.freightClear(x,z) && railway.clear(x,z) && nature.clearOfCattle(x,z) && street.clear(x,z)
    }

    func standing(at p: SIMD3<Float>, dx: Float = 0, dz: Float = 0) -> SIMD3<Float>? {
        let point: SIMD3<Float>? = command {
            var at = SIMD2(Double(p.x),Double(p.z)), feet: Double? = Double(p.y)-1.65
            let n = Int(ceil(hypot(Double(dx),Double(dz))/0.075))
            // Resolve the axes separately. Each trial sees the most
            // recent position, including inside a closing crossing gate.
            func tryStep(_ x: Double,_ z: Double) -> Bool {
                if street.interior(x,z) {
                    let y = feet ?? street.height(at.x,at.y)
                    switch indoor.level(x,z,y,snap:n == 0,walkable:{ self.walkable($0,$1) },
                                        freightClear:traffic.freightClear) {
                    case .blocked: return false
                    case .floor(let level):
                        feet = level
                        at = SIMD2(x,z)
                        return true
                    case .street: break
                    }
                }
                guard walkable(x,z,from:n==0 ? nil : at) else { return false }
                at = SIMD2(x,z)
                feet = nil
                return true
            }
            if n == 0 {
                guard tryStep(at.x,at.y) else { return nil }
            } else {
                let u=Double(dx)/Double(n), v=Double(dz)/Double(n)
                for _ in 0..<n {
                    _ = tryStep(at.x+u,at.y)
                    _ = tryStep(at.x,at.y+v)
                }
                if feet == nil && !traffic.cabBusy { railway.enter(at.x,at.y,Double(dx),Double(dz)) }
            }
            let floor = feet ?? street.height(at.x,at.y)
            return SIMD3(Float(at.x),Float(floor+1.65),Float(at.y))
        }
        guard let point else { return nil }
        return yard?.clear(point) == false ? nil : point
    }

    func move(forward: Float, right: Float, up: Float, yaw turn: Float, pitch tilt: Float) {
        yaw = (yaw + turn).remainder(dividingBy: 2 * .pi)
        let vertical = Float.pi / 2 - 0.0001
        pitch = min(vertical, max(-vertical, pitch + tilt))
        guard forward != 0 || right != 0 || up != 0 else { return }
        let dx = forward * sin(yaw) + right * cos(yaw), dz = right * sin(yaw) - forward * cos(yaw)
        if airborne {
            let grid = position.z >= grids[1].y ? grids[1] : grids[0]
            position.x = min(grid.x + 4 * (grid.z - 1), max(grid.x, position.x + dx))
            position.z = min(grid.y + 4 * (grid.w - 1), max(grid.y, position.z + dz))
            let h = height(position.x, position.z)
            // The Thames valley overview starts at 2,900 m above ground.
            position.y = max(h + 1.65, min(3200, position.y + up))
        } else {
            walkDistance += hypot(dx,dz)
            if running {
                deferred += SIMD2(dx, dz)
            } else if let next = step(dx, dz) {
                position = next
            }
        }
    }
}

extension Navigation {
    private func canLand(_ x: Double,_ z: Double,_ y: Double) -> Bool {
        guard let roofs, walkable(x,z), !crowd.crowded(x,z),
              Double(roofs.roof(Float(x),Float(z))) <= y+0.4 else { return false }
        for i in 0..<12 {
            let angle = Double(i)*Double.pi/6
            let a = x+1.45*cos(angle), b = z+1.45*sin(angle)
            if !walkable(a,b) || abs(street.height(a,b)-y)>0.055 { return false }
        }
        return true
    }

    func landing(search: Bool, near: SIMD3<Float>? = nil) -> SIMD3<Float>? {
        guard roofs != nil else { return nil }
        let p = near ?? position
        return command {
            func site(_ x: Double,_ z: Double) -> SIMD3<Float>? {
                let y = street.height(x,z)
                return canLand(x,z,y) ? SIMD3(Float(x),Float(y),Float(z)) : nil
            }
            let x = Double(p.x), z = Double(p.z)
            if let here = site(x,z) { return here }
            guard search else { return nil }
            for r in stride(from:1.0,through:80,by:1.5) {
                var angle = 0.0
                while angle < 2*Double.pi {
                    if let next = site(x+r*cos(angle),z+r*sin(angle)) { return next }
                    angle += 1.6/r
                }
            }
            return nil
        }
    }

    func canLand() -> Bool { landing(search: false) != nil }

    func takeOff(near: SIMD3<Float>? = nil) -> Bool {
        guard let site = landing(search: true, near: near) else { return false }
        resetMovement()
        position = site + SIMD3(0,1.65,0)
        airborne = true
        published.sample = position
        published.ground.rise = site.y - Float(Self.ground(terrain, grids, Double(site.x), Double(site.z)))
        published.ground.hover = 0
        return true
    }

    func height(_ x: Float, _ z: Float) -> Float {
        let h = Float(Self.ground(terrain, grids, Double(x), Double(z)))
        // Apply the deck or pavement correction locally. The chase lens
        // farther from the skids still follows its own terrain samples.
        let d = hypot(x-published.sample.x,z-published.sample.z)
        return h + published.ground.rise * max(0,min(1,2-d))
    }

    var clearance: Float {
        position.y - 1.65 - height(position.x, position.z)
    }

    var hover: Float {
        simd_distance_squared(position, published.sample) < 4 ? published.ground.hover : 0
    }

    func jumpToMap(_ point: SIMD2<Float>) {
        resetMovement()
        let h = Float(Self.ground(terrain, grids, Double(point.x), Double(point.y)))
        position = SIMD3(point.x, h + 95, point.y)
        airborne = true
        yaw = atan2(0.235,0.972)
        pitch = -.pi/2
    }
}
