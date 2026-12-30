import Foundation
import simd

struct Fleet: Decodable {
    struct Horse: Decodable {
        let clip: String
        let offset, phase: Float
    }
    struct Team: Decodable {
        let horses: [Horse]
        let kind: String
        let front, duty: Bool
    }
    struct Box: Decodable {
        let coat: Int
        let road: String
        let phase: Float
    }
    let drivers: [Team]
    let boxes: [Box]
    let anchors: [String:[SIMD3<Float>]]

    func anchor(_ key: String, _ cycles: Float) -> SIMD3<Float>? {
        guard let samples = anchors[key], !samples.isEmpty else { return nil }
        let frame = (cycles-floor(cycles))*Float(samples.count)
        let first = Int(frame)%samples.count
        let a = samples[first], b = samples[(first+1)%samples.count]
        return a + (b-a)*(frame-floor(frame))
    }

    let stride, backStride: Float

    func gait(_ travel: Float, _ pace: Float) -> HorseGait {
        HorseGait(travel:travel,pace:pace,stride:pace < 0 ? -backStride : stride)
    }
}

// The wheels always turn with the signed odometer. A rein-back is a
// shorter, diagonal gait that advances its own cycle as distance decreases.
struct HorseGait {
    let travel, pace, stride: Float
    var standing: Bool { abs(pace) < 0.001 }
    var cycle: Float { travel/stride }
    // Hooves and wheels stop together. At rest the bit, ears and tail
    // keep moving, with the driver's reins on the same clock.
    func motion(_ time: Float,_ seed: Float) -> Float {
        standing ? time/8.4+seed : cycle
    }
    private var walking: Bool { pace >= 0 && pace < 2.24 }
    var foreContact: Float { walking ? 0.241 : 0.485 }
    private var suffix: String { pace < 0 ? "-back" : walking ? "-walk" : "" }
    var teamClip: String { standing ? "-rank" : suffix }
    var drayClip: String { standing ? "dray horse rest" : "dray horse"+suffix }

    // Project the centre of the shoe, relative to the saddle. In a
    // rein-back the feet load in diagonal pairs without suspension.
    func shoe(_ i: Int,_ offset: Float) -> (z:Float,weight:Float) {
        let fore = i%2 == 1
        let z: Float = fore ? 0.589 : -0.679
        if standing {
            return (z+(i < 2 ? -1 : 1)*(fore ? -0.044 : 0.062),1)
        }
        let phase = cycle+offset-(i >= 2 ? 0.5 : 0)-(fore ? foreContact : 0)
        let t = phase-floor(phase), support: Float = walking || pace < 0 ? 0.58 : 0.428
        let swing = max(0,(t-support)/(1-support)), lift = sin(.pi*swing)
        let shift = support/2+swing*swing*(3-2*swing)-t
        let rise: Float = pace < 0 ? 0.12 : walking ? 0.17 : 0.22
        return (z+stride*shift,1-Float(walkEase(Double(lift*lift*rise),0.016,0.163)))
    }
}

// Street rows are compacted every tick. The driver's number survives
// culling, hiring a cab, and returning it to its ordinary round.
private struct Carriage {
    var axle = SIMD3<Float>.zero
    var heading: Float = 0, grade: Float = 0, roll: Float = 0
    var travel: Float = 0, pace: Float = 0
    var frontY: Float = 0, frontRoll: Float = 0

    func towards(_ next: Carriage, _ t: Float) -> Carriage {
        if t >= 1 { return next }
        var pose = self
        pose.axle += (next.axle-axle)*t
        pose.heading += (next.heading-heading).remainder(dividingBy:2 * .pi)*t
        pose.grade += (next.grade-grade)*t
        pose.roll += (next.roll-roll)*t
        pose.travel += (next.travel-travel)*t
        // Travel is linear over this interval. Use its actual signed
        // derivative throughout, including the first frame of a retreat.
        pose.pace = next.pace
        pose.frontY += (next.frontY-frontY)*t
        pose.frontRoll += (next.frontRoll-frontRoll)*t
        return pose
    }
}

private struct TeamMotion {
    var stamp: Float = -.infinity
    var previous = Carriage(), current = Carriage(), display = Carriage()
}

// Row zero holds the fare. StreetTraffic publishes complete team poses
// after each street tick, including any driver who has left their rank to
// pick up the viewer. The same solver owns the cab and the passing traffic.
final class Traffic {
    private let fleet: Fleet
    private let rows: UnsafeMutableBufferPointer<Float>
    private var freight: Freight
    private var teams: [TeamMotion]
    private var visible: [Int] = []
    private var stamp: Float = -1, interval: Float = 0
    private var hired: Int?
    private var cab = Carriage()
    private let navigation: Navigation
    private var reset = true
    private var lastYaw: Float = 0, lastPitch: Float = 0
    private var look: Float = 0, tilt: Float = 0
    private var listener = SIMD3<Float>.zero

    init(navigation: Navigation, directory: URL) throws {
        let data = try Data(contentsOf: directory.appendingPathComponent("traffic.json"))
        fleet = try JSONDecoder().decode(Fleet.self, from: data)
        rows = navigation.trafficBuffer
        freight = Freight(rows, stride: fleet.stride)
        guard fleet.stride > 0, fleet.backStride > 0, fleet.drivers.count <= rows.count/12 - 27 else { throw CocoaError(.fileReadCorruptFile) }
        teams = Array(repeating:TeamMotion(),count:fleet.drivers.count)
        self.navigation = navigation
    }

    var state: String { ["idle","coming","waiting","riding","arrived"][Int(rows[1])] }
    var busy: Bool { rows[1] > 0 }
    var riding: Bool { rows[1] >= 3 }
    var distanceLeft: Float { rows[2] }
    private var teamCount: Int {
        guard let count = Int(exactly:rows[0]), count >= 0, count <= fleet.drivers.count else { return 0 }
        return count
    }
    var outside: Bool { rows[3] != 0 }
    var instruments: Journey {
        Journey(point:SIMD2(cab.axle.x,cab.axle.z),heading:.pi-cab.heading,mph:abs(cab.pace)*2.23694,limit:40)
    }

    private var location: StreetPoint {
        let eye = navigation.position
        return StreetPoint(Double(eye.x),Double(eye.z))
    }

    func roadside() -> Bool {
        let eye = location, street = navigation.traffic
        return navigation.command { street.nearestRoad(eye,pickup:true,on:street.cabs) != nil }
    }

    func waiting() -> Set<String> {
        let eye = location
        return navigation.command { navigation.traffic.waiting(eye) }
    }

    func hail(_ eye: SIMD3<Float>, yaw: Float, kind: String = "") -> Bool {
        reset = true
        let point = StreetPoint(Double(eye.x),Double(eye.z))
        return navigation.cab { $0.hail(point,yaw:Double(yaw),kind:kind) }
    }

    func canBook(_ place: Place) -> Bool {
        let point = StreetPoint(Double(place.x),Double(place.z))
        return navigation.command { navigation.traffic.proposedRide(point) != nil }
    }

    func preview(_ place: Place) -> (points: [StreetPoint], length: Double)? {
        let point = StreetPoint(Double(place.x),Double(place.z))
        return navigation.command {
            guard let ride = navigation.traffic.proposedRide(point) else { return nil }
            return (ride.route.pathPoints(through:ride.length),ride.length)
        }
    }

    func book(_ place: Place) -> Bool {
        let point = StreetPoint(Double(place.x),Double(place.z))
        return navigation.cab { $0.book(point) }
    }

    func bookRoute() -> Bool {
        navigation.cab { $0.book() }
    }

    func toggle() {
        navigation.cab { $0.toggleFare() }
        reset = true
    }

    @discardableResult func leave() -> SIMD3<Float>? {
        navigation.cab { $0.leaveCab() }
    }

    private func position(_ k: Int) -> SIMD3<Float> {
        SIMD3(rows[k], rows[k+1], rows[k+2])
    }

    // Sample once before choosing the eye. Wheels, driver, passenger, horses,
    // hoof sounds and both camera positions then share the same axle pose.
    private func present() {
        let time = navigation.streetTime
        if stamp != time {
            interval = time-stamp
            visible.removeAll(keepingCapacity:true)
            hired = nil
            for i in 0..<teamCount {
                let k = 24+i*12
                guard let id = Int(exactly:rows[k]), teams.indices.contains(id) else { continue }
                let pose = Carriage(axle:position(k+1),heading:rows[k+4],grade:rows[k+5],roll:rows[k+6],
                                    travel:rows[k+7],pace:rows[k+8],frontY:rows[k+9],frontRoll:rows[k+10])
                let last = teams[id].current
                // A newly dispatched team may have moved to a different
                // street off camera. Never sweep it across the city.
                let continuous = teams[id].stamp == stamp && simd_distance_squared(last.axle,pose.axle) < 4
                    && abs(last.travel-pose.travel) < 2
                teams[id].previous = continuous ? last : pose
                teams[id].current = pose
                teams[id].stamp = time
                visible.append(id)
                if rows[k+11] != 0 { hired = id }
            }
            freight.advance()
            stamp = time
        }
        let t = interval > 0 ? simd_clamp(1-(time-navigation.presentationTime)/interval,0,1) : 1
        for id in visible {
            let track = teams[id]
            teams[id].display = track.previous.towards(track.current,t)
        }
        freight.present(t)
        if let hired {
            cab = teams[hired].display
        } else if riding {
            // A synchronous booking can precede the first published team.
            cab = Carriage(axle:position(4),heading:rows[7],grade:rows[8],roll:rows[14])
        }
    }

    private func orientation(_ heading: Float, _ grade: Float) -> simd_quatf {
        simd_quatf(angle: heading, axis: SIMD3(0,1,0)) * simd_quatf(angle: -grade, axis: SIMD3(1,0,0))
    }

    // The seat in cart.js lies over the passenger's hips. The aviator's
    // forward axis is +Z, the coachbuilder's is +X.
    private var passenger: (SIMD3<Float>,simd_quatf) {
        let rotation = orientation(cab.heading,cab.grade) * zAxis(cab.roll)
        let facing = rotation * simd_quatf(angle: rows[13], axis: SIMD3(0,1,0))
        let seat = rotation.act(SIMD3(-rows[11],rows[10],rows[9]))
        return (cab.axle + seat + facing.act(SIMD3(0,-1.17,-0.045)), facing)
    }

    func camera(yaw: Float, pitch: Float, aspect: Float) -> Airship.Camera? {
        present()
        guard riding else { return nil }
        if reset {
            look = outside ? 0.35 : rows[15]
            tilt = outside ? -0.28 : -0.09
            reset = false
        } else {
            look += (yaw - lastYaw).remainder(dividingBy: 2 * .pi)
            tilt = simd_clamp(tilt + pitch - lastPitch, -1.23, outside ? -0.12 : 1.25)
        }
        lastYaw = yaw
        lastPitch = pitch
        let heading = cab.heading, basis = orientation(heading - .pi - look, -tilt)
        if outside {
            let target = cab.axle + SIMD3(1.32*sin(heading),1.39,1.32*cos(heading))
            return Airship.Camera(target, basis, 82, distance: rows[12]/min(1,aspect*1.52))
        }
        let (origin, pose) = passenger
        return Airship.Camera(origin + pose.act(SIMD3(0,1.22,0.19)), basis, 84)
    }

    func hooves(_ sound: Soundscape) {
        freight.hooves(sound)
        for driver in visible {
            let pose = teams[driver].display
            // Soundscape cuts off at 42 m. Include the shaft length and
            // the outer horse of a pair in the axle test.
            if abs(pose.pace) <= 0.1 || simd_distance_squared(pose.axle,listener)>48*48 { continue }
            let gait = fleet.gait(pose.travel,pose.pace)
            let heading = pose.heading
            let horse = pose.axle + SIMD3(sin(heading),tan(pose.grade),cos(heading))*2.91
            for member in fleet.drivers[driver].horses {
                let shift = SIMD3(-cos(heading),0,sin(heading))*member.offset
                sound.horse(at:horse+shift,gait:gait,phase:member.phase)
            }
        }
    }

    func drive(_ kind: String, at p: SIMD3<Float>, heading: Float, pitch: Float, bank: Float,
               draught: Draught, travel: Float, speed: Float, activity: Activity, contacts: VehicleContacts, sound: Soundscape) {
        let root = yAxis(-heading)*xAxis(pitch)*zAxis(bank)
        func place(_ name: String, _ point: SIMD3<Float>, _ pose: simd_quatf, _ cycles: Float = 0) {
            activity.place(name,at:point,rotation:pose,scale:1,cycles:cycles)
        }
        let steer = draught.angle
        if kind == "dray" {
            let gait = fleet.gait(draught.distance,speed)
            contacts.team(kind,p,root,steer:steer,front:true,pair:0)
            let frame = root*yAxis(.pi/2), axle = frame*yAxis(-steer)
            let pivot = p+frame.act(SIMD3(1.26,0,0))
            let suffix = gait.standing ? " rest" : ""
            place("dray bed",p,frame)
            let motion = gait.motion(navigation.presentationTime,0)
            place("carter"+suffix,p,frame,gait.standing ? motion : travel/(4*fleet.stride))
            place("dray rear",p+frame.act(SIMD3(-1.26,0.52,0)),frame*zAxis(-travel/0.52))
            place("dray front",pivot+axle.act(SIMD3(0,0.43,0)),axle*zAxis(-travel/0.43))
            place("dray shafts",pivot,axle)
            let horse = pivot+axle.act(SIMD3(2.91,0,0))
            place(gait.drayClip,horse,axle,motion)
            contacts.horse(horse,axle*yAxis(.pi/2),gait,0)
            sound.horse(at:horse,gait:gait)
            for j in 0..<6 {
                place("blanket",p+frame.act(SIMD3(Float(j%3-1)*1.027-0.369,j>=3 ? 2.061 : 1.19,0)),frame)
            }
            return
        }
        let name = kind == "cart" ? "carrier" : kind
        guard let team = fleet.drivers.first(where: { $0.kind == name }) else { return }
        contacts.team(kind,p,root,steer:steer,front:team.front,pair:team.horses.first?.offset ?? 0)
        let frame = root*yAxis(.pi), standing = fleet.gait(travel,speed).standing
        let suffix = standing ? "-rank" : ""
        let pivot = p+frame.act(SIMD3(0,0,1.38)), front = frame*yAxis(-steer)
        for horse in team.horses {
            let gait = fleet.gait(draught.track(horse.offset),speed)
            let position = pivot+front.act(SIMD3(-horse.offset,0,-1.38))
            place(horse.clip+gait.teamClip,position,front,gait.motion(navigation.presentationTime,0)+horse.phase)
            let saddle = position+front.act(SIMD3(0,0,2.91))
            contacts.horse(saddle,front,gait,horse.phase)
            sound.horse(at:saddle,gait:gait,phase:horse.phase)
        }
        place("driver-"+name+suffix,p,frame,standing ? navigation.presentationTime/8.4 : travel/(4*fleet.stride))
        place(name+"-0",p,frame)
        place(name+"-1",p,frame,travel/(2 * .pi * 0.73))
        if team.front { place(name+"-11",pivot-front.act(SIMD3(0,0,1.38)),front,travel/(2 * .pi * 0.47)) }
    }

    func draw(eye: SIMD3<Float>, forward: SIMD3<Float>, right: SIMD3<Float>, slope: Float,
              aspect: Float, sun: SIMD3<Float>, contacts: VehicleContacts,
              _ add: (String,SIMD3<Float>,simd_quatf,Float) -> Void) {
        listener = eye
        freight.draw(contacts,navigation.presentationTime,add)
        let up = simd_cross(right,forward), side = slope*aspect
        // The axle surrounds the whole team. Keep the same six-metre
        // allowance as Activity.place plus offset and grade at the front.
        let across = 9*sqrt(1+side*side), above = 9*sqrt(1+slope*slope)
        for driver in visible {
            let pose = teams[driver].display, axle = pose.axle
            if simd_distance_squared(axle,sun)>67*67 {
                let delta = axle-eye, depth = simd_dot(delta,forward)
                if depth < -9 || abs(simd_dot(delta,right)) > depth*side+across ||
                    abs(simd_dot(delta,up)) > depth*slope+above { continue }
            }
            let team = fleet.drivers[driver]
            let grade = pose.grade
            let frame = orientation(pose.heading,grade)
            let root = frame * zAxis(pose.roll)
            contacts.team(team.kind,axle,root*yAxis(.pi),steer:0,front:team.front,pair:team.horses.first?.offset ?? 0)
            let travel = pose.travel, gait = fleet.gait(travel,pose.pace)
            let suffix = gait.standing ? "-rank" : ""
            let motion = gait.motion(navigation.presentationTime,Float(driver)*0.618034)
            for horse in team.horses {
                let origin = axle + root.act(SIMD3(-horse.offset,0,0))
                add(horse.clip + gait.teamClip, origin, root, motion + horse.phase)
                contacts.horse(origin+root.act(SIMD3(0,0,2.91)),root,gait,horse.phase)
            }
            add("driver-" + team.kind + suffix, axle, root, gait.standing ? motion : travel/(4*fleet.stride))
            add(team.kind + "-0", axle, root, 0)
            add(team.kind + "-1", axle, root, travel/(2 * .pi * 0.73))
            if team.front {
                let crossfall = zAxis(pose.frontRoll)
                var front = axle
                front.y = pose.frontY - 1.38*sin(grade)
                add(team.kind + "-11", front, frame * crossfall, travel/(2 * .pi * 0.47))
            }
        }
        if riding {
            let (origin, pose) = passenger
            add(outside ? "fare" : "fare POV", origin, pose, navigation.presentationTime/7.2)
        }
    }
}
