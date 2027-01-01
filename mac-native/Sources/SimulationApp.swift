import OxfordSimulation
import SwiftUI
import MetalKit
import UniformTypeIdentifiers
#if os(tvOS)
import GameController
#endif

#if os(tvOS)
@main
struct OxfordSimulationApp: App {
    var body: some Scene {
        WindowGroup { SimulationView() }
    }
}

private struct Surface: UIViewRepresentable {
    let screen: MTKView
    func makeUIView(context: Context) -> MTKView { screen }
    func updateUIView(_ view: MTKView, context: Context) {}
}

#else
struct SessionFile: FileDocument {
    static var readableContentTypes: [UTType] { [.data] }
    let data: Data
    init(_ data: Data) { self.data = data }
    init(configuration: ReadConfiguration) throws {
        guard let bytes = configuration.file.regularFileContents else { throw CocoaError(.fileReadCorruptFile) }
        data = bytes
    }
    func fileWrapper(configuration: WriteConfiguration) throws -> FileWrapper {
        FileWrapper(regularFileWithContents: data)
    }
}
#endif

@MainActor
final class SimulationSession: ObservableObject {
    #if os(tvOS)
    let screen = MTKView(frame: .zero, device: MTLCreateSystemDefaultDevice())
    #else
    let screen = Display(frame: .zero, device: MTLCreateSystemDefaultDevice())
    var input: ((Float) -> Void)?
    var report: ((String) -> Void)?
    #endif
    private(set) var renderer: Renderer?
    private(set) var client: SimulationClient?
    var observer: SimulationDisplay? { renderer?.navigation }
    private var area: SimulationInterest?
    @Published var ready = false
    @Published var status = "" {
        didSet {
            #if !os(tvOS)
            report?(status)
            #endif
        }
    }
    @Published private(set) var minute = 0
    @Published private(set) var clockGoal: Int?
    @Published var followLight = true {
        didSet { observer?.liveSky = followLight }
    }
    private var viewing = true
    private var foreground = true
    var clock: String { timeLabel(minute) }

    func timeLabel(_ target: Int) -> String {
        String(format:"%02d:%02d",target/60,target%60) + (target < minute ? " tomorrow" : "")
    }

    private func readTime(_ tick: UInt64) {
        let current = Int(tick / (UInt64(OX_UNIT_HZ) * 60) % 1440)
        if minute != current { minute = current }
    }
    @Published var speed = SimulationClient.Rate.normal {
        didSet { observer?.playbackRate = Double(speed.rawValue) }
    }
    var paused: Bool { speed == .paused }
    private var movement = SIMD2<Float>.zero
    private var walkingVelocity = SIMD2<Float>.zero
    private var lastWalk = SIMD2<Int32>.zero
    private var wheel = SIMD2<Int32>.zero
    private var braking = false
    #if os(tvOS)
    // tvOS can reclaim this directory. The simulator exposes the same file
    // through its data container for offline transfer to another host.
    private let slot = URL.cachesDirectory.appendingPathComponent("Oxford.oxsession")
    @Published private(set) var transferring = false
    @Published private(set) var controls = true

    func toggleControls() {
        move(.zero)
        controls.toggle()
    }

    private func remote(_ seconds: Float) {
        guard !controls, let nav = observer, let pad = GCController.current ?? GCController.controllers().first else { return }
        if let gamepad = pad.extendedGamepad {
            nav.yaw += gamepad.rightThumbstick.xAxis.value * seconds * 1.7
            nav.pitch = simd_clamp(nav.pitch + gamepad.rightThumbstick.yAxis.value * seconds * 1.4,-1.51,1.51)
            let steer = gamepad.leftThumbstick.xAxis.value
            if nav.aboard == OX_KIND_MOTOR {
                let throttle = gamepad.rightTrigger.value - gamepad.leftTrigger.value
                drive(SIMD2(steer, throttle), brake: gamepad.buttonA.isPressed)
            } else {
                walk(SIMD2(steer,gamepad.leftThumbstick.yAxis.value), fast:gamepad.rightShoulder.isPressed)
            }
        } else if let remote = pad.microGamepad {
            let horizontal = remote.dpad.xAxis.value
            let vertical = remote.dpad.yAxis.value
            if nav.aboard == OX_KIND_MOTOR { drive(SIMD2(horizontal,vertical), brake:false) }
            else {
                nav.yaw += horizontal * seconds * 1.7
                walk(SIMD2(0,vertical), fast:false)
            }
        }
    }

    var hasSavedSession: Bool { FileManager.default.fileExists(atPath: slot.path) }

    func saveSlot() {
        guard let client, !transferring else { return }
        transferring = true
        Task {
            defer { transferring = false }
            do {
                try await client.save(to: slot)
                status = "Saved Oxford.oxsession locally. Apple TV may clear it when space runs low."
            } catch { status = error.localizedDescription }
        }
    }

    func resumeSlot() {
        guard let client, !transferring else { return }
        guard hasSavedSession else { status = "No saved session on this Apple TV"; return }
        transferring = true
        Task {
            defer { transferring = false }
            do {
                try await restore(slot)
                try await client.play(.normal)
                speed = .normal
                status = "Resumed Oxford.oxsession"
            } catch { status = error.localizedDescription }
        }
    }
    #endif

    func start() async {
        guard client == nil else { return }
        screen.isPaused = true
        let defaults = UserDefaults.standard
        do {
            guard screen.device != nil, let root = Bundle.main.resourceURL else { throw CocoaError(.executableLoad) }
            let chosen = defaults.string(forKey: "time")
            let clock = defaults.string(forKey:"start").flatMap(UInt64.init)
            let sky = defaults.string(forKey:"weather")
            let config = SimulationConfig(seed: defaults.string(forKey: "seed").flatMap(UInt64.init),
                                          count: defaults.string(forKey: "count").flatMap(UInt32.init),
                                          start: clock,
                                          scenario: defaults.string(forKey: "scenario"),
                                          weather: sky == "Snow" ? "Snow" : sky == "Rain" || sky == "Thunderstorm" ? "Rain" : "Clear")
            let engine = try await SimulationClient.open(city: root.appendingPathComponent("world.oxcity"), config: config,
                eventKinds: [OX_EVENT_REFUSED,OX_EVENT_CAB_READY,OX_EVENT_BOARDED,OX_EVENT_ALIGHTED,OX_EVENT_CAB_ARRIVED,OX_EVENT_BLOCKED,OX_EVENT_RELOCATE,
                             OX_EVENT_MOTOR_ARRIVED,OX_EVENT_LOCK_MANUAL,OX_EVENT_LOCK_AUTO,OX_EVENT_INPUT_REQUIRED,OX_EVENT_TAKEOFF,OX_EVENT_LANDED],
                onEvents: { [weak self] events, _ in
                    for e in events {
                        self?.status = e.kind.replacingOccurrences(of: "_", with: " ").capitalized
                        if e.kind == OX_EVENT_RELOCATE || e.kind == OX_EVENT_BOARDED { self?.observer?.follow = true }
                    }
                }, onError: { [weak self] error in self?.status = error.localizedDescription })
            client = engine
            if let session = defaults.string(forKey: "session") {
                try await engine.restore(from: URL(fileURLWithPath: session))
            }
            let models = try await engine.inspect(OX_ENTITY_META)
            let nav = try await Task.detached(priority: .userInitiated) {
                try SimulationDisplay(root.appendingPathComponent("World"), models: models)
            }.value
            try await engine.bindSurfaces(to: nav.presentation)
            let graphics = try Renderer(view: screen, navigation: nav)
            renderer = graphics
            #if os(tvOS)
            graphics.sound.enabled = true
            #endif
            graphics.atmosphere.weather = sky.flatMap { Atmosphere.skies.firstIndex(of:$0) } ?? 0
            followLight = chosen == nil
            if config.weather == "Rain" || config.weather == "Snow" {
                graphics.atmosphere.custom.type = config.weather == "Rain" ? 4 : 6
                graphics.atmosphere.custom.setAmount(0.7, at: CACurrentMediaTime())
            }
            graphics.onFrame = { [weak self] seconds in self?.step(seconds) }
            try await watch()
            if defaults.string(forKey:"session") == nil, let make = defaults.string(forKey:"vehicle"),
               let index = nav.vehicles.firstIndex(where:{ $0.make == make }) {
                let p = nav.location
                _ = try await engine.enqueue([.init(verb:OX_COMMAND_DRIVE,x:p.x,z:p.y,value:Int32(index+1))])
            } else if defaults.bool(forKey: "walk") || (defaults.string(forKey:"session") == nil && nav.places[nav.selected].flying == false) {
                let p = nav.location
                let floor = Int32(((nav.position.y-1.65)*1000).rounded())
                _ = try await engine.enqueue([.init(verb:OX_COMMAND_RELOCATE,actor:OX_ENTITY_PLAYER,x:p.x,z:p.y,value:floor)])
            }
            if defaults.string(forKey: "session") != nil { nav.follow = true }
            try await engine.play(.normal)
            screen.delegate = graphics
            ready = true
            #if os(tvOS)
            if defaults.bool(forKey: "resume") { resumeSlot() }
            #endif
            #if os(macOS)
            if let file = defaults.string(forKey: "snapshot") {
                graphics.export(URL(fileURLWithPath: file), in: screen) { result in
                    NSLog("Simulation photograph %@", String(describing: result))
                    NSApp.terminate(nil)
                }
                return
            }
            #endif
            #if os(tvOS)
            screen.isPaused = false
            #endif
        } catch {
            status = error.localizedDescription
            NSLog("Oxford simulation failed to open %@", status)
        }
    }

    func active(_ active: Bool, foreground: Bool = true) {
        guard ready else { return }
        self.foreground = foreground
        viewing = active
        if !active { move(.zero) }
        #if os(tvOS)
        screen.isPaused = !active
        #else
        screen.setSuspended(!active)
        #endif
        client?.suspend(!foreground || !viewing)
        renderer?.restartClock()
    }

    private func watch() async throws {
        guard let observer, let client else { return }
        let p = observer.location
        let next = SimulationInterest(x: p.x, z: p.y, radius: 480_000)
        area = next
        // Clock jumps publish a fresh frame even with Metal paused.
        try await client.watch(next, into: observer.samples) { [weak self] tick in
            self?.readTime(tick)
        }
    }

    func visit(_ place: Place) {
        guard let observer, let i = observer.places.firstIndex(where: { $0.anchor == place.anchor }) else { return }
        move(.zero)
        observer.visit(i)
        Task { do { try await watch() } catch { status = error.localizedDescription } }
    }

    func walk(_ direction: SIMD2<Float>, fast: Bool) {
        let speed: Float = observer?.follow == true
            ? Float(fast ? OX_WALK_SPEED_FAST : OX_WALK_SPEED_NORMAL) / 1000
            : (fast ? 18.75 : 9.75)
        movement = direction * speed / max(1,simd_length(direction))
    }

    func move(_ v: SIMD2<Float>) {
        movement = v
        walkingVelocity = .zero
        if v == .zero && (wheel != .zero || braking) {
            wheel = .zero
            braking = false
            send(.init(verb: OX_COMMAND_BRAKE))
        }
        if v == .zero && lastWalk != .zero {
            lastWalk = .zero
            send(.init(verb: OX_COMMAND_WALK))
        }
    }

    func drive(_ input: SIMD2<Float>, brake: Bool) {
        guard let observer, observer.driver != nil else { return }
        movement = .zero
        let next = SIMD2<Int32>(brake ? 0 : observer.requestedSpeed(input.y), Int32(1000*input.x))
        guard next != wheel || braking != brake else { return }
        wheel = next
        braking = brake
        send(.init(verb: brake ? OX_COMMAND_BRAKE : OX_COMMAND_STEER, x: next.x, value: next.y))
    }

    private func step(_ seconds: Float) {
        guard let observer else { return }
        #if os(tvOS)
        remote(seconds)
        #else
        input?(seconds)
        #endif
        if !observer.follow || observer.aboard != nil {
            walkingVelocity = .zero
            lastWalk = .zero
        }
        if movement != .zero || walkingVelocity != .zero {
            let a = observer.yaw
            let dx = cos(a)*movement.x + sin(a)*movement.y
            let dz = sin(a)*movement.x - cos(a)*movement.y
            if observer.follow && observer.aboard == nil {
                // Match the browser's input ramp in world metres. Explicit
                // stops from the menu or focus loss bypass this in move().
                let goal = SIMD2(dx*cos(surveyNorth)+dz*sin(surveyNorth),dz*cos(surveyNorth)-dx*sin(surveyNorth))
                let delta = goal-walkingVelocity
                let distance = simd_length(delta)
                let slowing = simd_dot(delta,walkingVelocity) < 0
                let hurry = max(simd_length(goal),simd_length(walkingVelocity)) > Float(OX_WALK_SPEED_NORMAL)*0.001+0.001
                let limit: Float = (hurry ? 28 : 16)*(slowing ? 2 : 1)*min(seconds,0.05)
                walkingVelocity = distance > limit ? walkingVelocity+delta*(limit/distance) : goal
                let velocity = SIMD2<Int32>(Int32((1000*walkingVelocity.x).rounded()),Int32((1000*walkingVelocity.y).rounded()))
                if velocity != lastWalk {
                    lastWalk = velocity
                    send(.init(verb: OX_COMMAND_WALK, x: velocity.x, z: velocity.y))
                }
            } else if !observer.follow {
                observer.position += SIMD3(dx, 0, dz) * seconds
            }
        }
        let p = observer.location
        if let area, abs(area.x-p.x) > 120_000 || abs(area.z-p.y) > 120_000 {
            self.area = nil
            Task { do { try await watch() } catch { status = error.localizedDescription } }
        }
    }

    func play(_ rate: SimulationClient.Rate) {
        Task {
            do { try await client?.play(rate); speed = rate }
            catch { status = error.localizedDescription }
        }
    }

    func jump(to target: Int) {
        guard let client, (0..<1440).contains(target), minute != target, clockGoal == nil else { return }
        clockGoal = target
        Task {
            defer { clockGoal = nil }
            do {
                let tick = try await client.jump(to: UInt32(target))
                readTime(tick)
                speed = .paused
                status = "New timeline paused at " + clock
            } catch { status = error.localizedDescription }
        }
    }

    func wait(_ kind: String, id: UInt32 = 0) {
        guard let client else { return }
        Task {
            do {
                speed = .maximum
                status = "Waiting for " + kind.replacingOccurrences(of: "_", with: " ")
                let end = try await client.wait(until: .init(kind: kind, id: id))
                guard end.reason != "interrupted" else { return }
                speed = .paused
                status = "\(end.reason.capitalized) · tick \(end.tick)"
            } catch {
                speed = .paused
                status = error.localizedDescription
            }
        }
    }

    func boardTram() {
        guard let observer, let tram = observer.stoppedTram else { status = "Move closer to a stopped tram"; return }
        var steps: [SimulationCommand] = []
        if !observer.follow {
            let p = observer.location
            steps.append(.init(verb:OX_COMMAND_RELOCATE,x:p.x,z:p.y))
        }
        steps.append(.init(verb:OX_COMMAND_BOARD,target:tram.id))
        renderer?.orbit = nil
        send(steps)
    }

    func send(_ command: SimulationCommand) { send([command]) }

    private func send(_ commands: [SimulationCommand]) {
        guard let client else { return }
        Task {
            do {
                if speed != .normal {
                    try await client.play(.normal)
                    speed = .normal
                }
                if let refusal = try await client.enqueue(commands).compactMap({ $0.error }).first { status = refusal }
            } catch { status = error.localizedDescription }
        }
    }

    func walkHere() {
        guard let observer else { return }
        let p = observer.location
        send(.init(verb: OX_COMMAND_RELOCATE, x: p.x, z: p.y))
    }

    func visitAircraft() {
        struct Aircraft: Decodable {
            struct Position: Decodable { let x, z: Int32 }
            let pose: Position
        }
        guard let client else { return }
        Task {
            do {
                let data = try await client.inspect(OX_ENTITY_AIRCRAFT)
                let p = try JSONDecoder().decode(Aircraft.self, from: data).pose
                send(.init(verb: OX_COMMAND_RELOCATE, x: p.x, z: p.z))
            } catch { status = error.localizedDescription }
        }
    }

    func restore(_ url: URL) async throws {
        guard let client else { return }
        try await client.restore(from: url)
        movement = .zero
        walkingVelocity = .zero
        lastWalk = .zero
        wheel = .zero
        braking = false
        speed = .paused
        observer?.follow = true
        status = url.lastPathComponent
    }

    func travel(_ place: Place, by verb: String, value: Int32 = 0) {
        let p = StreetGround.grid(Double(place.x), Double(place.z))
        send(.init(verb: verb, x: Int32((p.x*1000).rounded()), z: Int32((p.y*1000).rounded()),value:value))
    }

    func near(_ kind: UInt32, _ verb: String, value: Int32 = 0) {
        guard let target = observer?.nearest(kind) else {
            status = kind == OX_KIND_TRAIN ? "No nearby train" : "No nearby lock"
            return
        }
        send(.init(verb: verb, target: target, value: value))
    }
}

#if os(tvOS)
private struct SimulationView: View {
    @StateObject private var session = SimulationSession()
    @Environment(\.scenePhase) private var phase
    @State private var replacing = false
    @State private var tvMinute: Int?
    private var stops: [Place] {
        let anchors = ["carfax", "broad-street-shops", "broad-street-cab-rank", "oxford-station", "station-cab-rank",
                       "high-street", "magdalen-bridge", "wolvercot-lock", "roundham-lock", "eynsham-station"]
        return session.observer?.places.filter { anchors.contains($0.anchor) } ?? []
    }

    var body: some View {
        ZStack(alignment: .bottom) {
            Surface(screen: session.screen).ignoresSafeArea()
            if session.controls {
                panel
            } else {
                Text("Play/Pause for controls").font(.caption).padding().allowsHitTesting(false)
            }
        }
        .task { await session.start() }
        .onChange(of: phase) { _, next in session.active(next == .active,foreground:next == .active) }
        .onPlayPauseCommand { tvMinute = nil; session.toggleControls() }
        .onExitCommand {
            if tvMinute != nil { tvMinute = nil }
            else if !session.controls { session.toggleControls() }
        }
    }

    private func timePicker(_ minute: Int) -> some View {
        VStack {
            Text("Left or right for minutes · Up or down for hours · Back to cancel")
            GeometryReader { geometry in
                let offset = (geometry.size.width-24)*CGFloat(minute)/1439
                Capsule().fill(.secondary).frame(height:6).offset(y:9)
                Circle().fill(.white).frame(width:24,height:24).offset(x:offset)
            }.frame(width:940,height:24)
            Text("A jump starts a new timeline and pauses. Save first to keep this run.")
            Button("Jump to " + session.timeLabel(minute)) {
                tvMinute = nil
                session.jump(to:minute)
            }
            .accessibilityAdjustableAction { direction in
                tvMinute = (minute + (direction == .increment ? 1 : 1439)) % 1440
            }
            .onMoveCommand { direction in
                switch direction {
                case .left: tvMinute = (minute+1439)%1440
                case .right: tvMinute = (minute+1)%1440
                case .up: tvMinute = (minute+60)%1440
                case .down: tvMinute = (minute+1380)%1440
                @unknown default: break
                }
            }
        }
    }

    private var panel: some View {
        VStack {
            if !session.status.isEmpty { Text(session.status) }
            if let tvMinute {
                timePicker(tvMinute)
            } else if let goal = session.clockGoal {
                ProgressView("Jumping to " + session.timeLabel(goal))
            } else if session.ready {
                HStack {
                    Text(session.clock).monospacedDigit()
                    Button("Explore") { session.toggleControls() }
                        .accessibilityHint("Use the remote to move. Play or Pause returns to controls.")
                    Button(session.paused ? "Play" : "Pause") { session.play(session.paused ? .normal : .paused) }
                    Menu("Time") {
                        Button("Simulation time") { tvMinute = session.minute }
                        Toggle("Follow city light",isOn:$session.followLight)
                        Menu("Lighting preview") {
                            ForEach(Atmosphere.times.indices,id:\.self) { i in
                                Button(Atmosphere.times[i]) {
                                    session.followLight = false
                                    session.renderer?.atmosphere.hour = i
                                }
                            }
                        }
                        Button("1×") { session.play(.normal) }
                        Button("2×") { session.play(.twice) }
                        Button("4×") { session.play(.four) }
                        Button("8×") { session.play(.eight) }
                        Button("Maximum") { session.play(.maximum) }
                        Button("Wait for train") { session.wait(OX_EVENT_TRAIN_ARRIVED) }
                        Button("Wait for carriage") { session.wait(OX_EVENT_CAB_READY) }
                        Button("Wait for destination") { session.wait(OX_EVENT_CAB_ARRIVED) }
                        Button("Wait for cart") { session.wait(OX_EVENT_CART_CLEAR) }
                    }
                    Menu("Place") {
                        ForEach(stops, id: \.anchor) { place in Button(place.name) { session.visit(place) } }
                        Menu("All places") {
                            let places = session.observer?.places ?? []
                            let groups = Dictionary(grouping:places) { String($0.name.prefix(1)).uppercased() }
                            ForEach(groups.keys.sorted(),id: \.self) { letter in
                                Menu(letter) {
                                    ForEach(groups[letter] ?? [],id: \.anchor) { p in
                                        Button(p.name) { session.visit(p) }
                                    }
                                }
                            }
                        }
                        Button("Walk here") { session.walkHere() }
                        Button("Follow traveller") { session.observer?.follow = true }
                        Button("Free camera") { session.move(.zero); session.observer?.follow = false }
                    }
                    Menu("Travel") {
                        Menu("Cab") {
                            Button("Hail") { session.send(.init(verb: OX_COMMAND_HAIL)) }
                            ForEach(stops, id: \.anchor) { place in Button(place.name) { session.travel(place, by: OX_COMMAND_BOOK) } }
                            Button("Cancel") { session.send(.init(verb: OX_COMMAND_CANCEL)) }
                        }
                        Button("Board tram upstairs") { session.boardTram() }
                        Button("Board train") { session.near(OX_KIND_TRAIN, OX_COMMAND_BOARD) }
                        Button("Alight") { session.send(.init(verb: OX_COMMAND_ALIGHT)) }
                        Menu("Drive") {
                            let fleet = session.observer?.vehicles ?? []
                            ForEach(fleet.indices,id:\.self) { index in
                                Menu(fleet[index].make) {
                                    ForEach(stops,id:\.anchor) { place in
                                        Button(place.name) { session.travel(place,by:OX_COMMAND_DRIVE,value:Int32(index+1)) }
                                    }
                                }
                            }
                            Button("Drive parked vehicle") { session.send(.init(verb: OX_COMMAND_DRIVE)) }
                            DrivingControls(session:session)
                            Button("Brake") { session.send(.init(verb: OX_COMMAND_BRAKE)) }
                            Menu("Chauffeur") {
                                ForEach(stops, id: \.anchor) { place in Button(place.name) { session.travel(place, by: OX_COMMAND_CHAUFFEUR) } }
                            }
                            Button("Wait for destination") { session.wait(OX_EVENT_MOTOR_ARRIVED) }
                        }
                        Menu("Canal lock") {
                            Button("Automatic") { session.near(OX_KIND_LOCK, OX_COMMAND_LOCK_AUTO) }
                            Button("Manual") { session.near(OX_KIND_LOCK, OX_COMMAND_LOCK_MANUAL) }
                            Button("Upper gate") { session.near(OX_KIND_LOCK, OX_COMMAND_LOCK, value: 0) }
                            Button("Lower gate") { session.near(OX_KIND_LOCK, OX_COMMAND_LOCK, value: 1) }
                            Button("Fill") { session.near(OX_KIND_LOCK, OX_COMMAND_LOCK, value: 2) }
                            Button("Empty") { session.near(OX_KIND_LOCK, OX_COMMAND_LOCK, value: 3) }
                            Button("Wait for gear") {
                                if let id = session.observer?.nearest(OX_KIND_LOCK) { session.wait(OX_EVENT_LOCK_FINISHED, id: id) }
                            }
                        }
                        Menu("Flight") {
                            Button("Walk to aircraft") { session.visitAircraft() }
                            ForEach(stops, id: \.anchor) { place in Button(place.name) { session.travel(place, by: OX_COMMAND_FLY) } }
                            Button("Land") { session.send(.init(verb: OX_COMMAND_LAND)) }
                            Button("Wait for landing") { session.wait(OX_EVENT_LANDED) }
                        }
                    }
                    Menu("Session") {
                        Button("Save on Apple TV") {
                            if session.hasSavedSession { replacing = true }
                            else { session.saveSlot() }
                        }
                        .accessibilityHint("Saves one local session. Apple TV may clear it to free space.")
                        Button("Resume saved session") { session.resumeSlot() }
                            .accessibilityHint("Loads Oxford.oxsession and continues at normal speed.")
                    }
                    .disabled(session.transferring)
                    .confirmationDialog("Replace the saved session on this Apple TV?", isPresented: $replacing, titleVisibility: .visible) {
                        Button("Replace saved session", role: .destructive) { session.saveSlot() }
                        Button("Cancel", role: .cancel) {}
                    }
                }
            } else if session.status.isEmpty { ProgressView() }
        }.padding().background(.regularMaterial, in: RoundedRectangle(cornerRadius: 14)).padding()
    }
}
#endif

// Drive the instruments and pedals from the sampled vehicle. The same
// controls work after stepping out and returning to the parked car.
extension SimulationSession {
    var drivingLine: String {
        guard let nav = observer, let p = nav.driver, let model = nav.vehicle(p) else { return "" }
        let mph = String(format:"%.1f mph", Double(p.speed) * 0.00223694)
        let controls = p.controls
        if model.drive == nil {
            let gait = p.speed < 0 ? "Rein-back" : p.speed == 0 ? "Standing" : p.speed < 2200 ? "Walk" : "Trot"
            let state = ox_alert(controls) > 40 ? " · Alert" : ox_exhausted(controls) != 0 ? " · Tired" : ""
            return "\(model.make) · \(mph) · \(gait)\(state)"
        }
        let gear = ox_gear(p.power)
        let ratio = gear == 0 ? "N" : gear < 0 ? "R" : String(gear)
        let rpm = ox_rpm(p.power)
        let motor = ox_crank(controls) != 0 ? "Cranking" : rpm == 0 ? "Stopped" : "\(ratio) · \((rpm+5)/10*10) rpm"
        let state = ox_heat(controls) > 100 ? " · Hot" : ox_clutch(controls) != 0 ? " · Clutch in" : ""
        return "\(model.make) · \(mph) · \(motor)\(state)"
    }

    @discardableResult
    func driveKey(_ key: String) -> Bool {
        guard let nav = observer, let p = nav.driver, let model = nav.vehicle(p) else { return false }
        let manual = ox_manual_gears(p.controls) != 0
        switch key {
        case "l": send(.init(verb:OX_COMMAND_LAMPS))
        case "[","]":
            let signal: Int32 = key == "[" ? -1 : 1
            send(.init(verb:OX_COMMAND_SIGNAL,value:ox_signal(p.controls) == signal ? 0 : signal))
        case "h" where model.drive != nil: send(.init(verb:OX_COMMAND_HORN))
        case "v" where model.drive != nil: send(.init(verb:OX_COMMAND_GEAR,value:manual ? -2 : -3))
        case "j" where manual: send(.init(verb:OX_COMMAND_CLUTCH,value:ox_clutch(p.controls) == 0 ? 1 : 0))
        case "k" where manual: send(.init(verb:OX_COMMAND_CRANK))
        default:
            guard manual, let count = model.drive?.gears.count,
                  let gear = ["r","n","1","2","3","4"].firstIndex(of:key), gear <= count+1 else { return false }
            send(.init(verb:OX_COMMAND_GEAR,value:Int32(gear-1)))
        }
        return true
    }
}

struct DrivingControls: View {
    @ObservedObject var session: SimulationSession
    var body: some View {
        Menu("Controls") {
            if let nav = session.observer, let p = nav.driver, let model = nav.vehicle(p) {
                let manual = ox_manual_gears(p.controls) != 0
                let closed = ox_clutch(p.controls) == 0
                let ford = ox_ford(p.controls) != 0
                Button(ox_lamp(p.controls) == 0 ? "Light lamps" : "Extinguish lamps") { session.driveKey("l") }
                Button("Signal left") { session.driveKey("[") }
                Button("Signal right") { session.driveKey("]") }
                if let drive = model.drive {
                    Button("Horn") { session.driveKey("h") }
                    if p.action != OX_VEHICLE_ACTION_CHAUFFEUR {
                        Button(manual ? "Assisted" : "Manual start") { session.driveKey("v") }
                            .disabled(!manual && p.speed != 0)
                        if manual {
                            Button("Crank in neutral") { session.driveKey("k") }
                                .disabled(p.speed != 0 || ox_rpm(p.power) != 0 || ox_crank(p.controls) != 0)
                            Button(closed ? "Disengage clutch" : "Engage clutch") { session.driveKey("j") }
                            let names = ford ? ["Reverse","Neutral","Low","High"] : ["Reverse","Neutral","1","2","3","4"]
                            ForEach(0..<(drive.gears.count+2),id:\.self) { i in
                                Button(names[i]) { session.send(.init(verb:OX_COMMAND_GEAR,value:Int32(i-1))) }
                                    .disabled(!ford && closed)
                            }
                        }
                        Button("Service · \(ox_heat(p.controls)) °C · \(ox_wear(p.controls))% wear") {
                            session.send(.init(verb:OX_COMMAND_SERVICE))
                        }.disabled(p.speed != 0)
                    }
                } else {
                    let effort = ox_effort(p.power)*100/127
                    Text("\(effort)% effort · \(ox_wear(p.controls))% fatigue")
                }
                Menu("Ride motion") {
                    Button("Full") { nav.rideMotion = 1 }
                    Button("Reduced") { nav.rideMotion = 0.4 }
                    Button("Off") { nav.rideMotion = 0 }
                }
            }
        }
    }
}
