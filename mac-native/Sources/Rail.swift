import Foundation
import simd

struct RailSound {
    enum Effect {
        case signal(gong: Bool, short: Bool), bell(Int)
        case release, buffer, doors(open: Bool), seat, latch, close
    }
    let source: String
    var position: SIMD3<Float>
    var distance, coachPosition: Float
    let motor, inside: Bool
    let speed, pivot, datum: Float
    let effects: [Effect]
}

final class Rail {
    let exhaust = Exhaust()
    private let yard: Yard
    private let navigation: Navigation
    private var models = [RailPose]()
    private var previous = [String:RailPose]()
    private var oldSeat: (SIMD3<Float>,Float,Float)?
    var viewpoint: (point: SIMD3<Float>, yaw: Float, pitch: Float) {
        let eye = navigation.cameraPosition, yaw = navigation.yaw, pitch = navigation.pitch
        guard riding, let (p,y,t) = oldSeat else { return (eye,yaw,pitch) }
        let alpha = navigation.interpolation
        return (p+(eye-p)*alpha,y+(yaw-y).remainder(dividingBy:2 * .pi)*alpha,t+(pitch-t)*alpha)
    }
    private var movement = SIMD4<Float>.zero
    private var revision = 0
    private(set) var riding = false
    private(set) var canAlight = false
    private(set) var status: String?
    private(set) var prompt: String?
    private(set) var secondary: String?
    private(set) var outside = false
    private(set) var sound: RailSound?
    private(set) var callLabel = "Whistle"
    private var latestSound: RailSound?, priorSound: RailSound?
    private var effects = [RailSound.Effect]()
    private(set) var services = [String]()
    private(set) var selected = -1
    private(set) var connection = "", calling = "", next = ""

    init(navigation: Navigation) throws {
        self.navigation = navigation
        yard = try Yard(Bundle.main.resourceURL!.appendingPathComponent("World"))
        navigation.yard = yard
    }

    // Capture controls on the main thread. Navigation runs this closure
    // before advancing the crowd and publishes both snapshots together.
    func tick(_ dt: Float) -> () -> (() -> Bool) {
        let input = arguments(.tick,dt:dt), railway = navigation.railway
        movement = .zero
        return { [self, revision] in
            let state = railway.advance(input)
            return {
                guard self.revision == revision else { return false }
                self.apply(state,render:true)
                return true
            }
        }
    }

    func action() { update(.action) }
    func change() { if !connection.isEmpty { update(.change) } }
    func choose(_ index: Int) { if services.indices.contains(index) { update(.service(index)) } }
    func boardNext() { update(.board) }
    func other() { update(.other) }
    func whistle() { if riding { update(.whistle) } }
    func takeEffects() -> [RailSound.Effect] {
        guard !effects.isEmpty else { return [] }
        defer { effects = [] }
        return effects
    }
    func skip() { update(.skip) }
    func toggle() { update(.toggle) }
    func alight() { update(.alight) }
    func leave() {
        update(.leave)
        sound = nil
        priorSound = nil
        latestSound = nil
        effects.removeAll(keepingCapacity:true)
        models.removeAll(keepingCapacity:true)
        previous.removeAll(keepingCapacity:true)
    }
    func move(forward: Float, right: Float, yaw: Float, pitch: Float) {
        if riding { movement += SIMD4(forward,right,yaw,pitch) }
    }
    private func arguments(_ command: Railway.Command, dt: Float) -> Railway.Input {
        Railway.Input(command:command,dt:Double(dt),point:SIMD3<Double>(navigation.position),
                      look:SIMD2(Double(navigation.yaw),Double(navigation.pitch)),
                      flying:navigation.flying,movement:SIMD4<Double>(movement))
    }
    private func update(_ command: Railway.Command) {
        revision += 1
        movement = .zero
        let input = arguments(command,dt:0)
        let state = navigation.command { navigation.railway.advance(input) }
        apply(state,render:false)
    }
    private func apply(_ state: Railway.Frame, render: Bool) {
        let continuation = render && riding && state.riding
        oldSeat = nil
        riding = state.riding
        yard.advance(state.clock,walker:riding || navigation.flying ? nil : navigation.position)
        selected = state.selected
        connection = state.connection
        calling = state.calling
        callLabel = state.callLabel
        next = state.next
        services = state.services
        secondary = state.secondary
        outside = state.outside
        canAlight = state.canAlight
        status = state.status
        prompt = state.prompt
        if let (point,yaw,pitch) = state.view {
            if continuation && simd_distance_squared(navigation.position,point) < 49 {
                oldSeat = (navigation.position,navigation.yaw,navigation.pitch)
            }
            navigation.ride(position:point,yaw:yaw,pitch:pitch)
        }
        if render {
            previous.removeAll(keepingCapacity:true)
            for model in models { previous[model.name] = model }
            models = state.poses
            priorSound = latestSound
            latestSound = state.sound
            if let train = state.sound { effects.append(contentsOf:train.effects) }
        }
    }

    func place(_ activity: Activity, time: Float, eye: SIMD3<Float>, forward: SIMD3<Float>) {
        exhaust.begin()
        yard.place(activity,exhaust:exhaust,time:time,eye:eye,forward:forward)
        let behind = 1-navigation.interpolation
        // Match the sound source to the exact displayed engine frame.
        // At line speed the simulation can already be a metre ahead.
        sound = latestSound
        for pose in models {
            var point = pose.point, heading = pose.yaw, slope = pose.pitch, phase = pose.phase
            if behind > 0, let old = previous[pose.name] {
                let delta = old.point-point
                if simd_length_squared(delta) < 49 {
                    point += delta*behind
                    heading += (old.yaw-heading).remainder(dividingBy:2 * .pi)*behind
                    slope += (old.pitch-slope)*behind
                    phase += (old.phase-phase)*behind
                }
            }
            if pose.name == sound?.source {
                sound?.position = point
                if let old = priorSound, let current = latestSound,
                   old.source == current.source && abs(old.distance-current.distance) < 6 {
                    sound?.distance = current.distance+(old.distance-current.distance)*behind
                    sound?.coachPosition = current.coachPosition+(old.coachPosition-current.coachPosition)*behind
                }
            }
            let rotation = simd_quatf(angle:heading,axis:SIMD3(0,1,0))*simd_quatf(angle:slope,axis:SIMD3(1,0,0))
            activity.place(pose.name,at:point,rotation:rotation,scale:1,cycles:phase)
            exhaust.emit(pose.name,at:point,rotation:rotation,turns:phase,time:time,
                         sound:sound,eye:eye,forward:forward)
        }
    }
}
