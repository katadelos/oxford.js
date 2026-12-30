import Foundation
import simd

// The street queue owns all mutable railway state. Commands and ticks
// return value snapshots that can be published on the main thread.
final class Railway {
    enum Command {
        case tick, leave, service(Int), change, action, other, whistle, board, alight, skip, toggle
    }
    struct Input {
        let command: Command
        let dt: Double
        let point: SIMD3<Double>
        let look: SIMD2<Double>
        let flying: Bool
        let movement: SIMD4<Double>
    }
    struct Frame {
        var riding = false, canAlight = false, outside = false
        var status: String?, prompt: String?, secondary: String?
        var view: (SIMD3<Float>,Float,Float)?
        var services = [String]()
        var selected = -1, connection = "", calling = "", next = ""
        var callLabel = "Whistle"
        var sound: RailSound?
        var poses = [RailPose]()
        var clock: Double
    }
    private struct Departure {
        let run: RailTrain
        let index: Int
        let title: String
        var leg: RailPlan.Leg { run.service.legs[index] }
        var atPlatform: Bool { run.motion.leg == index && run.motion.wait > 0 }
        var ready: Bool { atPlatform && run.motion.wait > 1.2 }
        var boardable: Bool { ready && run.detailed && run.available }
        func due(_ clock: Double) -> Double {
            railMod(run.service.phase+leg.start-clock,run.service.period)
        }
    }
    private final class Station {
        let name: String
        var list = [Departure]()
        var titles = [String]()
        init(_ name: String) { self.name = name }
    }

    let crossings: [RailCrossing]
    private(set) var clock = 2.0
    private let fleet: [RailTrain]
    private let ground: StreetGround
    private var stations = [Station]()
    private var station: Station?
    private var selection = 0
    private var selected: Departure? {
        guard let station, station.list.indices.contains(selection) else { return nil }
        return station.list[selection]
    }
    private var aboard: RailTrain?, nearest: RailTrain?, entry: RailTrain?
    private var crossing: RailCrossing?
    private var eye = SIMD3<Double>.zero, look = SIMD2<Double>.zero
    private var whistling = false
    private var location: SIMD2<Double> { SIMD2(eye.x,eye.z) }

    init(ground: StreetGround, directory: URL) throws {
        let data = try Data(contentsOf:directory.appendingPathComponent("railway.json"),options:.mappedIfSafe)
        let plan = try JSONDecoder().decode(RailPlan.self,from:data)
        try plan.validate()
        self.ground = ground
        crossings = plan.gates
        fleet = plan.services.map { RailTrain(service:$0,layout:plan.layout) }
        for run in fleet {
            let service = run.service
            let type = service.motor != nil ? "Railmotor" : service.kind == "local" ? "517 tank" : "Small Prairie"
            for (i,leg) in service.legs.enumerated() {
                let name = leg.stop.name
                let stop: Station
                if let known = stations.first(where:{ $0.name == name }) { stop = known }
                else { stop = Station(name); stations.append(stop) }
                let via = leg.destination == "Radley" ? (service.origin == "Oxford" ? " for Abingdon" : " for Oxford") : ""
                let title = leg.destination+via+" · "+type+" "+service.number
                stop.list.append(Departure(run:run,index:i,title:title))
                stop.titles.append(title)
            }
            run.advance(clock)
        }
        for gate in crossings { gate.advance(clock,dt:0,walker:nil,skipping:true) }
    }

    // Sample the actual outbound or return track of this service. The
    // other direction can be on the opposite side of a passing loop.
    func itinerary() -> (points:[StreetPoint], stations:[String])? {
        guard let run = aboard ?? selected?.run, let leg = aboard?.leg ?? selected?.leg else { return nil }
        let legs = run.service.legs.filter { $0.dir == leg.dir }
        guard let first = legs.first?.stop, let last = legs.last?.next else { return nil }
        let track = run.service.road(leg).knots
        let count = max(1,Int(ceil(abs(last.s-first.s)/20)))
        let points = (0...count).map { i -> StreetPoint in
            let p = track.railPoint(first.s+(last.s-first.s)*Double(i)/Double(count))
            return StreetPoint(p.x,p.z)
        }
        let stops = (legs.map { $0.stop.name }+[last.name]).map { name -> String in
            if name == "Oxford" { return "Oxford station" }
            if name == "Horsepath Halt" { return "Horspath Halt" }
            return name.hasSuffix("Halt") || name.hasSuffix("Platform") ? name : name+" Station"
        }
        return (points,stops)
    }

    func clear(_ x: Double, _ z: Double) -> Bool {
        for train in fleet where !train.clear(x,z,ground:ground) { return false }
        return true
    }
    func crossingClear(_ x: Double, _ z: Double, from: SIMD2<Double>?) -> Bool {
        let p = SIMD2(x,z)
        return crossings.first { $0.near(p) }?.clear(p,from:from) ?? true
    }
    func enter(_ x: Double, _ z: Double, _ dx: Double, _ dz: Double) {
        if aboard == nil && nearest?.entry(x,z,dx,dz) == true { entry = nearest }
    }
    func writeRiders(_ output: NSMutableData, baseID: Int) -> Int {
        let buffer = UnsafeMutableBufferPointer(start:output.mutableBytes.assumingMemoryBound(to:Float.self),count:output.length/4)
        var offset = 0
        for (i,run) in fleet.enumerated() where run.detailed {
            run.travellers.write(buffer,offset:&offset,baseID:baseID+i*RailRiders.capacity)
        }
        return offset/20
    }

    private func nearby() -> Station? {
        guard eye.y <= 16 else { return nil }
        for station in stations {
            for departure in station.list {
                let p = departure.leg.stop
                if abs(eye.x-p.x) > 125 || abs(eye.z-p.z) > 125 { continue }
                let uv = p.local(eye.x,eye.z)
                if abs(uv.x-p.side*3) < 10 && abs(uv.y) < (station.name == "Oxford" ? 113 : 66) { return station }
            }
        }
        return nil
    }
    private func choose(_ stop: Station?) {
        if station === stop { return }
        station = stop
        selection = 0
        guard let list = stop?.list else { return }
        if let i = list.firstIndex(where:{ $0.run === nearest && $0.ready }) ?? list.firstIndex(where:{ $0.ready }) {
            selection = i
        } else {
            for i in list.indices where list[i].due(clock) <= list[selection].due(clock) { selection = i }
        }
    }

    private func connection() -> (Station,Int)? {
        guard let train = aboard, train.available else { return nil }
        let name = train.leg.stop.name
        guard name == "Radley" || (name == "Yarnton" && train.leg.dir < 0),
              let station = stations.first(where:{ $0.name == name }),
              let next = station.list.firstIndex(where:{ $0.run !== train && (name == "Radley" || $0.leg.dir > 0) })
        else { return nil }
        return (station,next)
    }

    private func step(_ dt: Double = 0, flying: Bool = false, jump: Double? = nil) {
        let held = aboard.map { $0.doorway && $0.motion.wait <= 2 } ?? false
        let seconds = held ? 0 : dt
        if let jump { clock += jump }
        else if !crossings.contains(where:{ $0.holdsTrain }) { clock += seconds }
        let walker = aboard == nil && !flying ? location : nil
        for gate in crossings { gate.advance(clock,dt:seconds,walker:walker,skipping:jump != nil) }
        nearest = aboard
        for run in fleet {
            run.advance(clock)
            run.range = simd_distance(eye,run.point)
            if aboard == nil && run.range < min(160,nearest?.range ?? .infinity) { nearest = run }
        }
        crossing = walker.flatMap { p in crossings.first { $0.near(p) } }
        if aboard == nil {
            choose(flying || crossing != nil ? nil : nearby())
            if let selected, selected.ready && selected.run.range < 18 { nearest = selected.run }
        }
        for run in fleet where run === nearest || run.range < 360 {
            run.place(dt,near:run === nearest || run.range < 95,ground:ground)
        }
    }

    private func stand(_ stop: RailPlan.Stop, at p: SIMD2<Double>) {
        eye = SIMD3(p.x,ground.height(p.x,p.y)+1.65,p.y)
        look = SIMD2((stop.side > 0 ? -2.67 : 2.67)-stop.angle,0)
    }
    @discardableResult
    private func alight() -> Bool {
        guard let train = aboard, train.available, let player = train.player else { return false }
        let stop = train.leg.stop
        stand(stop,at:stop.platform(stop.side*2.42,train.nearestDoor(player.z)))
        train.leave()
        aboard = nil
        choose(stations.first { $0.name == stop.name })
        return true
    }
    private func skip() {
        if let train = aboard {
            if train.doorway { return }
            let m = train.motion
            step(jump:m.wait > 0 ? m.wait+0.1 : m.remaining+1)
        } else if let selected {
            let p = selected.leg.stop
            stand(p,at:p.platform(p.side*2.54,-9))
            step(jump:!selected.ready || selected.run.motion.wait < 6 ? selected.due(clock)+1 : 0)
        } else if let gate = crossing, !gate.stopping && !gate.contains(location) && gate.due > gate.warning+3 {
            step(jump:gate.due-gate.warning-2)
        }
    }
    private func action(other: Bool = false) {
        if let aboard {
            if let angle = aboard.interact(other:other) { look = angle }
        } else if let selected {
            if selected.atPlatform && !selected.ready { return }
            if !selected.boardable { skip() }
            else {
                aboard = selected.run
                look = selected.run.board(eye,walkIn:false)
            }
        } else if crossing != nil { skip() }
    }
    private func toggle() {
        if let aboard { look = aboard.toggle(look) }
        else if let station { selection = (selection+1)%station.list.count }
    }

    private func countdown(_ seconds: Double) -> String {
        let t = Int(ceil(seconds))
        return t < 60 ? "\(t) s" : String(format:"%d min %02d s",t/60,t%60)
    }
    private func status(_ frame: inout Frame) {
        if let p = crossing {
            let text: String
            if p.opening { text = p.foot ? "Train clear" : "Gates opening" }
            else if p.contains(location) && p.stopping { text = "Clear the crossing" }
            else if p.stopping { text = p.passed ? "Train clear" : p.due <= 0 ? "Train passing" : "Train approaching" }
            else { text = "Next train in "+countdown(p.due) }
            frame.status = p.opening ? text : text+" · "+p.destination
            if !p.stopping && !p.contains(location) && p.due > p.warning+3 { frame.prompt = "Watch train" }
            return
        }
        guard let run = aboard ?? selected?.run else { return }
        let m = run.motion, leg = run.leg, trip = aboard != nil ? leg : selected!.leg
        let label = trip.stop.name+" → "+trip.destination+" · "+run.service.number+" · "
        if aboard == nil, let selected, let station {
            frame.services = station.titles
            frame.selected = selection
            frame.calling = selected.leg.via
            if !selected.atPlatform {
                frame.status = label+"Due in "+countdown(selected.due(clock))
                frame.prompt = "Next train"
                return
            }
            if selected.ready { frame.prompt = selected.boardable ? "Board train" : "Next train" }
        } else {
            frame.callLabel = run.gong ? "Gong" : "Whistle"
            frame.prompt = run.primary?.label
            frame.secondary = run.secondary?.label
            if !run.doorway { frame.next = m.wait > 0 ? "Depart" : "Next stop" }
            if let (stop,i) = connection() { frame.connection = stop.list[i].leg.destination }
        }
        if m.wait > 0 {
            let timing: String
            if run.doorway { timing = "Clear the doorway" }
            else if m.wait <= 1.2 { timing = "Closing doors" }
            else if m.opening < 0.96 { timing = "Opening doors" }
            else { timing = (m.since < leg.turn ? "Running round · " : "")+countdown(m.wait) }
            frame.status = label+timing
        } else {
            let metres = abs(leg.next.s-m.s).rounded(), mph = Int((abs(m.speed)*2.237).rounded())
            let dist = metres < 1000 ? "\(Int(metres)) m" : String(format:"%.1f km",metres/1000)
            frame.status = "Next · "+leg.next.name+" · "+dist+" · \(mph) mph"
        }
    }

    private func publish(_ frame: inout Frame) {
        for run in fleet where run === aboard || run.range <= 1600 {
            run.appendPoses(to:&frame.poses)
        }
        for p in crossings where !p.foot && hypot(eye.x-p.x,eye.z-p.z) < 550 {
            let point = SIMD3<Float>(Float(p.x),Float(p.head-0.04),Float(p.z))
            frame.poses.append(RailPose(name:p.name,point:point,yaw:Float(-atan2(p.s,p.c)),pitch:0,phase:Float(p.amount*0.5)))
        }
        if let source = nearest ?? fleet.min(by:{ $0.range < $1.range }), aboard != nil || source.range < 360 {
            frame.sound = source.sound(manual:whistling)
        }
        whistling = false
    }

    func advance(_ input: Input) -> Frame {
        eye = input.point
        look = input.look
        var tick = false, moveCamera = true
        switch input.command {
        case .leave:
            whistling = false
            entry = nil
            aboard?.leave()
            aboard = nil
            station = nil
            nearest = nil
            crossing = nil
            return Frame(clock:clock)
        case .tick:
            tick = true
            if let train = entry, aboard == nil {
                if !input.flying && train.available {
                    choose(stations.first { $0.name == train.leg.stop.name })
                    if let i = station?.list.firstIndex(where:{ $0.run === train && $0.index == train.motion.leg }) {
                        selection = i
                    }
                    aboard = train
                    look = train.board(eye,walkIn:true)
                }
                entry = nil
            }
            moveCamera = aboard != nil
            if let train = aboard {
                let m = input.movement
                look.x += m.z
                look.y = railClamp(look.y+m.w,-1.57,1.57)
                if train.walk(m.x,m.y,look.x) { alight() }
            }
            step(input.dt,flying:input.flying)
        case .service(let i):
            if aboard == nil && station?.list.indices.contains(i) == true { selection = i }
        case .change:
            if let (stop,i) = connection(), alight() {
                choose(stop)
                selection = i
                skip()
            }
        case .action: action()
        case .other: action(other:true)
        case .whistle: if aboard != nil { whistling = true }
        case .board:
            step()
            if selected != nil {
                skip()
                if let selected, selected.boardable { action() }
            }
        case .alight: alight()
        case .skip: skip()
        case .toggle: toggle(); moveCamera = aboard != nil
        }
        if let aboard {
            aboard.ride(&eye,look:&look)
            aboard.choices(look.x)
        }
        var frame = Frame(clock:clock)
        frame.riding = aboard != nil
        frame.canAlight = aboard?.available == true
        frame.outside = aboard?.outside == true
        if moveCamera { frame.view = (SIMD3<Float>(eye),Float(look.x),Float(look.y)) }
        status(&frame)
        if tick { publish(&frame) }
        return frame
    }
}
