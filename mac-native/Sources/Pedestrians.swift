import Foundation
import simd

// The same wardrobe index follows an individual between street and train.
struct WalkIdentity {
    let seed, style: Int
    let lady, scholar: Bool
    let phase, build, scale: Double
    init(_ id: Int, vendor: Bool = false) {
        let index = (id*37+(id/17)*13)%120
        seed = Int(UInt32(index+1) &* 0x9e3779b1)
        style = index+(vendor ? 120 : 0)
        lady = index%5 < 2
        scholar = !vendor && index%10 == 9
        phase = Double(id)*2.39
        build = 0.89+0.034*Double((seed >> 20)&7)
        scale = (lady ? 0.87 : 0.93)+Double(id*7%11)*0.014
    }
}

final class WalkingParty {
    let id, size: Int
    var head: Int
    var pace = 0.0, file = 0.0, squeeze = 0.0, check = 0.0, factor = 1.0, opposed = 0.0
    var members: Range<Int> { id..<(id+size) }
    init(_ leader: Int, _ count: Int) { id = leader; head = leader; size = count }
}

struct WalkPassing {
    let other: Int, axis: WalkPoint, until: Double
    var side: Double, committed = false
}

struct WalkEscape {
    var path: [WalkPoint], expires: Double
    var index = 0, other: Int?, hand = 0.0, withdraw = false, nearest = Double.infinity
    var slip: Bool { (other != nil || withdraw) && index == 0 }
}

struct WalkMeeting {
    let start, end: WalkPoint, until: Double
    var wait = 0.0, returning = false
}

enum WalkPhase { case clear, assessing, waiting, committed, passing }
enum WalkLimit { case wall, team, level, observer, walker }

final class StreetWalker {
    let id, style, slot: Int
    let identity: WalkIdentity, party: WalkingParty?
    let child, umbrella, casework, vendor, counter, market: Bool
    let scale, build, wait: Double
    var talking: Bool
    var position, base, aim, goal: WalkPoint
    var groundPoint: WalkPoint?
    var height = 0.0, heading: Double, axis: WalkPoint
    var pace, step: Double
    var route: WalkRoute?, arrival: WalkRoute?, purpose: WalkUse?, intent: WalkUse?
    var along = 0.0, urgency = 1.0, release: Double?, seenAt: Double?, restUntil = 0.0
    var finished = false, tracked = false, focused = false, paved = false
    var departures = 1, day = -1, lastFrame = -2, inStreet = -2, localFrame = -2
    var distance = Double.infinity, progress: Double?, start = 0.0, speed = 1.0, gait = 0.0
    var motion = 0.0, walkSpeed = 0.0, cruise = 1.0, target = 1.0, nextSight = 0.0, lookAhead = 2.5
    var direction: Double?, velocity: WalkPoint?, planned: WalkPoint?, turn = 0.0, nextPlan = 0.0
    var anchor = WalkPoint.zero, progressAt = 0.0, fraction = 1.0, delta = WalkPoint.zero, stepY = 0.0
    var braking = false, stuck = false, aside = false, limit: WalkLimit?
    var offerAgain = 0.0, checkDetour = 0.0, nextCorner = 0.0, escape: WalkEscape?, passing: WalkPassing?
    var verge: WalkPoint?, vergeUntil = 0.0, vergeCheck = 0.0, opposed = 0.0
    var inFile = false, filePoint = WalkPoint.zero, fileAxis = WalkPoint.zero, queueProgress = 0.0
    var speaking = false, interest = 0.0, socialLook = 0.0, hello = -10.0, gatherStart = -10.0, gatherUntil = -10.0
    var nextHello = 0.0, nextSearch = 0.0, nextBrowse = 0.0, browseUntil = 0.0, noticeAt = 0.0
    var checkUntil = 0.0, kerbCheck = 0.0, chatUntil = 0.0, friend: Int?, waitFor: Int?
    var pauseUntil = 0.0, pause = WalkPoint.zero, meeting: WalkMeeting?
    var approach = WalkPoint.zero, approachSpeed = 0.0, approachPace = 0.0
    var trafficPace = Double.infinity, yielding = false, crossing = WalkPhase.clear
    var driver: Int?, eta = Double.infinity, passPoint: WalkPoint?, side = 0.0
    var stepAside: Int?, stepAsideUntil = 0.0
    var motorSide = 0.0, motorUntil = 0.0, motorPoint = WalkPoint.zero
    var teams = [StreetCart]()
    var neighbours = [Int]()
    var bounds: SIMD4<Int>?
    var group: Int { party?.id ?? id }
    var moving: Bool { route != nil }
    func together(_ q: StreetWalker) -> Bool { party != nil && party === q.party }

    init(_ id: Int, _ point: WalkPoint, _ heading: Double = 0, route: WalkRoute? = nil,
         party: WalkingParty? = nil, vendor: Bool = false, market: Bool = false, counter: Bool = false) {
        self.id = id
        self.party = party
        self.vendor = vendor
        self.market = market
        self.counter = counter
        self.heading = heading
        self.route = route
        talking = route == nil
        axis = walkAxis(heading)
        position = point; base = point; aim = point; goal = point
        slot = id-(party?.id ?? id)
        let actor = WalkIdentity(id,vendor:vendor)
        identity = actor
        step = actor.phase
        pace = 0.78 + 0.075*Double((actor.seed >> 16)%13)
        wait = 1.5 + 0.42*Double(id*13%6)
        if slot == 0 { party?.pace = pace }
        child = party != nil && slot == party!.size-1 && !actor.scholar && party!.id%5 == 2
        casework = !vendor && !actor.scholar && (actor.seed >> 8 & 3) == 0 && !child
        umbrella = route != nil && !market && !casework && (actor.seed >> 14 & 3) != 0 && slot == 0
        style = child ? 960+actor.style%120 : actor.style
        scale = actor.scale*(child ? 0.77 : 1)
        build = actor.build*(child ? 0.94 : 1)
    }
}

struct WalkSurvey: Decodable {
    struct Gate: Decodable { let id: String, points: [WalkPoint], stops: [Double], span: Double }
    let uses: [WalkUse], fixed, porters, forecourt, arrivals: [[Double]], gates: [Gate]
}

struct WalkGate {
    let gate: RailCrossing, people: [StreetWalker], stops: [Double], span, length: Double
    var jump: Int
}

final class Pedestrians {
    let ground: StreetGround, traffic: StreetTraffic, rail: Railway
    let output: NSMutableData
    let detours = WalkMesh()
    let network = WalkGraph(), plans = StreetPlans()
    var people = [StreetWalker](), travellers = [StreetWalker](), arrivals = [StreetWalker]()
    var gates = [WalkGate](), workings = [[Double]](), lastArrival = -1
    var streets = [Int:[Int]](), candidates = [StreetWalker](), local = [StreetWalker]()
    var near = [StreetWalker](), distant = [StreetWalker](), cohort = 0, frame = 0
    var encounters = [Int:[WalkEncounter]]()
    var cell: Int?, refreshAt = 0.0, origin = WalkPoint.zero, afterDark = false, nextCruise = 0.0
    var eye = WalkPoint.zero, eyeHeight = 0.0, walking = false, night = false, wet = false, snow = false
    var day = 0, time = 0.0, dt = 0.0
    let radius = 240.0, interaction = 90.0

    private init(_ ground: StreetGround, _ traffic: StreetTraffic,
                 _ rail: Railway, _ output: NSMutableData) {
        self.ground = ground
        self.traffic = traffic
        self.rail = rail
        self.output = output
    }

    // Only the authored anchors live in pedestrians.json. Keep the large
    // route graph in its original two columns in the shared walking survey.
    static func load(directory: URL, ground: StreetGround, traffic: StreetTraffic,
                     rail: Railway, output: NSMutableData) throws -> Pedestrians {
        struct Column: Decodable { let type: String, offset, length: Int }
        struct Walk: Decodable { let walks: [Column] }
        let decoder = JSONDecoder()
        let survey = try decoder.decode(WalkSurvey.self,from:Data(contentsOf:directory.appendingPathComponent("pedestrians.json")))
        let walk = try decoder.decode(Walk.self,from:Data(contentsOf:directory.appendingPathComponent("walk.json")))
        let data = try Data(contentsOf:directory.appendingPathComponent("walk.bin"),options:.alwaysMapped)
        guard walk.walks.count == 2, !survey.uses.isEmpty else { throw CocoaError(.fileReadCorruptFile) }
        func floats(_ column: Column, stride: Int) throws -> [Float] {
            let size = MemoryLayout<Float>.stride
            guard column.type == "Float32Array", column.offset >= 0, column.offset%size == 0,
                  column.length > 0, column.length%stride == 0,
                  column.length <= (data.count-column.offset)/size else { throw CocoaError(.fileReadCorruptFile) }
            return data.withUnsafeBytes { raw in
                let start = column.offset/size
                return Array(raw.bindMemory(to:Float.self)[start..<(start+column.length)])
            }
        }
        let street = Pedestrians(ground,traffic,rail,output)
        try street.network.install(floats(walk.walks[0],stride:6),floats(walk.walks[1],stride:3),survey.uses)
        street.populate(survey)
        return street
    }

    func simulate(_ dt: Double, eye: SIMD3<Double>, night: Double, wet: Double, snow: Double,
                  hour: Int, walking: Bool) -> Int {
        self.eye = WalkPoint(eye.x,eye.z)
        eyeHeight = eye.y
        self.walking = walking
        self.night = night != 0
        self.snow = snow != 0
        self.wet = wet != 0 || self.snow
        network.wet = self.wet
        day = hour
        advance(dt)
        return write()
    }

    func disturbance(_ x: Double, _ y: Double, _ z: Double) -> Bool {
        for p in near where p.moving && p.gait > 0.1 {
            let dy = p.height-y
            if (p.position-WalkPoint(x,z)).walkSquared+dy*dy < 2.3*2.3 { return true }
        }
        return traffic.disturbance(x,y,z)
    }

    func crowded(_ x: Double, _ z: Double) -> Bool {
        local.contains { ($0.position-WalkPoint(x,z)).walkSquared < 1.88*1.88 }
    }

    func clear(_ v: WalkPoint) -> Bool { ground.space(v.x,v.y) && ground.clear(v.x,v.y) }
    func free(_ v: WalkPoint) -> Bool {
        clear(v) && rail.clear(v.x,v.y) && (traffic.motor?.clear(v.x,v.y) ?? true)
    }
    func paved(_ v: WalkPoint, _ margin: Double = 0) -> Bool { ground.pavement(v.x,v.y,margin) != 0 }
    func elevation(_ v: WalkPoint) -> Double { ground.height(v.x,v.y) }

    func settleHeight(_ p: StreetWalker) {
        if p.position != p.groundPoint {
            p.height = elevation(p.position)
            p.groundPoint = p.position
        }
    }

    // Wardrobe instances are already interpolated by the renderer.
    private func write() -> Int {
        var count = rail.writeRiders(output,baseID:people.count)
        let limit = output.length/80
        let rows = output.mutableBytes.assumingMemoryBound(to:Float.self)
        for p in local {
            guard count < limit else { break }
            let row = rows.advanced(by:20*count), v = p.position
            row[0] = Float(p.style)
            row[1] = Float(v.x); row[2] = Float(p.height); row[3] = Float(v.y)
            row[4] = Float(p.heading)
            row[5] = Float(p.scale); row[6] = Float(p.build)
            row[7] = Float(p.party?.pace ?? p.pace)
            row[8] = Float(p.id)
            var mask = p.identity.lady ? 1 : 0
            if p.child { mask |= 2 }
            if p.casework { mask |= 4 }
            if p.umbrella { mask |= 8 }
            if p.vendor { mask |= 16 }
            if p.talking || p.speaking { mask |= 32 }
            if p.focused { mask |= 64 }
            if p.counter { mask |= 256 }
            if !p.moving { mask |= 512 }
            if p.aside { mask |= 2048 }
            row[9] = Float(mask)
            row[10] = Float(p.socialLook); row[11] = p.moving ? Float(p.gait) : 0
            row[12] = 0
            row[13] = Float(p.step/(2*Double.pi))
            if p.distance < 10 {
                let w = 0.092*p.scale*p.build, across = w*p.axis.walkRight, along = w*p.axis
                row[14] = Float(elevation(v-across)-p.height)
                row[15] = Float(elevation(v+across)-p.height)
                row[16] = Float((elevation(v+along)-elevation(v-along))/(2*w))
            } else { row[14] = 0; row[15] = 0; row[16] = 0 }
            row[17] = Float(time-p.hello); row[18] = Float(time-p.gatherStart)
            row[19] = Float(p.gatherUntil-time)
            count += 1
        }
        return count
    }
}
