#if !os(tvOS)
import UniformTypeIdentifiers
import OxfordSimulation
import SwiftUI
import MetalKit
import GameController

enum Panel { case front, preferences, world, atlas, hire }

struct Preferences {
    static let music = ["", "first-snow", "cherwell", "after-evensong", "port-meadow", "lamplight"]
    var air = Atmosphere()
    var audio = true
    var track = 0
    var trains = true
    var graphics = Graphics.high
    var turnSpeed = 1
    var walkMotion = 2
    var fieldOfView = 0
    var centreDot = false
    var drivingBlur = true
    var memory = 0
}

@MainActor final class Session: ObservableObject {
    @Published var panel = Panel.front {
        didSet {
            if oldValue == .atlas && panel != .atlas {
                map?.close()
            }
            controls()
            pause()
        }
    }
    @Published var choice = Entry.explore
    @Published var settings = false {
        didSet { if settings { stopPilot(); engine.move(.zero); keys.removeAll() } }
    }
    @Published private(set) var gamepad: GCExtendedGamepad?
    @Published var collapsed = false
    @Published var ready = false
    @Published var started = false
    @Published var error: String?
    @Published var notice = ""
    @Published private(set) var selected: Place?
    @Published private(set) var routeNotice = ""
    @Published private(set) var reachable = true
    private(set) var fromMenu = false
    private(set) var cabChoices = [String]()
    private(set) var waiting = Set<String>()
    @Published var declined = false
    @Published var query = ""
    @Published var searchIndex = 0
    @Published var survey = false
    @Published var opacity = 0.65 { didSet { if overlay { renderer?.survey.opacity = Float(opacity) } } }
    @Published var overlay = false { didSet { renderer?.survey.opacity = overlay ? Float(opacity) : 0 } }
    @Published var contours = false { didSet { renderer?.survey.contours = contours } }
    @Published var plots = false { didSet { renderer?.survey.plots = plots } }
    @Published var prefs = Preferences() { didSet { apply() } }
    @Published var cabKind = ""
    @Published var vehicle = -1
    @Published var insideCellar = false
    @Published var writing = false
    @Published var nearMotor = false
    @Published var tramAction = ""
    var onTram: Bool { nav?.aboard == OX_KIND_TRAM }
    @Published var parkedName = ""
    @Published private(set) var nearMayfly = false
    @Published var driving = false
    @Published var chauffeur = false
    @Published var other = ""
    private(set) var directing = false
    private(set) var routingFlight = false
    var routing: Bool { directing || booking || routingFlight }
    var motor: SimulationDisplay? { renderer?.navigation }
    @Published var status = ""
    @Published var action = ""
    @Published var compass: Float = 0
    @Published var scale: Float = 0
    @Published var grounded = false

    let engine = SimulationSession()
    var renderer: Renderer? { engine.renderer }
    var screen: Display { engine.screen }
    var nav: SimulationDisplay? { engine.observer }
    var orbit: Orbit? { renderer?.orbit }
    var flying: Bool { nav?.aboard == OX_KIND_AIRCRAFT }
    var railRiding: Bool { nav?.aboard == OX_KIND_TRAIN }
    var aboard: Bool { nav?.aboard != nil && !flying }
    var cabRiding: Bool { nav?.aboard == OX_KIND_CARRIAGE }
    var mode: String {
        if insideCellar { return "Return to market" }
        if onTram { return tramAction.isEmpty ? "Top deck" : tramAction }
        if driving || aboard { return "Alight" }
        if flying { return "Land" }
        return orbit == nil ? "Orbit" : "Walk"
    }
    struct Lock {
        let pose: OxfordPose
        var manual: Bool { ox_manual(pose.flags) != 0 }
        func label(_ i:Int) -> String {
            if i>1 { return i==2 ? "Fill" : "Empty" }
            let open = i == 0 ? ox_gate_upper(pose.flags) : ox_gate_lower(pose.flags)
            return (open != 0 ? "Close " : "Open ") + (i == 0 ? "upper" : "lower")
        }
    }
    var lock: Lock? {
        guard !settings, !aboard, !flying, let p = nav?.nearestPose(OX_KIND_LOCK,range:65) else { return nil }
        return Lock(pose:p)
    }
    var lockID: UInt32? { lock?.pose.id }
    var train: OxfordPose? { nav?.nearestPose(OX_KIND_TRAIN,range:115,id:railRiding ? nav?.player?.parent : nil) }
    var onCourse: Bool { flying && nav?.onCourse == true }
    private var motorID: UInt32?
    @Published var hiring = false
    private var pilot = SIMD3<Int32>.zero
    private(set) var map: Map?
    private(set) var booking = false
    private(set) var booked = false
    private var previous = Panel.front
    private var pending: Entry?
    private var dismiss: DispatchWorkItem?
    private var nextReadout: Double = 0
    private var active = true
    private var startedLoading = false
    private var releaseFlightSticks = false
    let instruments = Instruments()
    var keys = Set<String>()
    var fast = false
    private var pendingTurn = SIMD2<Float>.zero
    var left = SIMD2<Float>.zero, right = SIMD2<Float>.zero
    var places: [Place] { renderer?.navigation.places ?? [] }

    func open() {
        guard !startedLoading else { return }
        startedLoading = true
        screen.session = self
        screen.isPaused = true
        engine.report = { [weak self] text in
            guard let self else { return }
            if text == "Relocate" { self.renderer?.orbit = nil }
            if text == "Alighted" { self.hiring = false; self.booked = false }
            if text == "Alighted" || text == "Motor Arrived" || text == "Refused" { self.chauffeur = false }
            if text == "Refused" && self.hiring && !self.cabRiding { self.hiring = false }
            if text != "Relocate" { self.message(text) }
        }
        Task {
            await engine.start()
            guard engine.ready, let r = renderer, let client = engine.client else { error = engine.status; return }
            do {
                let nav = r.navigation
                let info = try await client.inspect(0)
                let summary = try JSONSerialization.jsonObject(with:info) as? [String:Any]
                motorID = (summary?["traffic"] as? [String:Any])?["motor"] as? UInt32
                let atlas = try Map(navigation:nav)
                map = atlas
                r.survey.use(atlas)
                atlas.onSelect = { [weak self] place,fit in self?.select(place,fit:fit) }
                let defaults = UserDefaults.standard
                prefs.air = r.atmosphere
                if let level = Graphics.allCases.first(where:{ $0.name == defaults.string(forKey:"graphics") }) { prefs.graphics = level }
                engine.input = { [weak self] dt in self?.step(dt) }
                apply()
                ready = true
                if defaults.string(forKey:"snapshot") != nil { return }
                let here = nav.places[nav.selected]
                if here.flying && !nav.follow { r.orbit = Orbit(nav,focus:here.focus) }
                pause()
                if let entry = pending { choose(entry) }
                else if defaults.string(forKey:"open") == "map" { self.atlas() }
                else if defaults.string(forKey:"place") != nil || defaults.string(forKey:"session") != nil ||
                        defaults.string(forKey:"vehicle") != nil { resume() }
            } catch { self.error = error.localizedDescription }
        }
    }

    func apply() {
        guard let r = renderer else { return }
        if ready && r.atmosphere.weather != prefs.air.weather {
            let sky = prefs.air.weather
            engine.send(.init(verb:OX_COMMAND_WEATHER,value:sky == 6 ? 2 : sky >= 4 ? 1 : 0))
        }
        if engine.followLight && (r.atmosphere.hour != prefs.air.hour || prefs.air.overridePresets || prefs.air.aurora) {
            engine.followLight = false
        }
        r.atmosphere = prefs.air
        r.sound.enabled = prefs.audio
        r.sound.music = prefs.track == 0 ? nil : Preferences.music[prefs.track]
        r.sound.trainSounds = prefs.trains
        r.graphics = prefs.graphics
        r.navigation.walkMotion = prefs.walkMotion
        let lens = prefs.fieldOfView == 0 ? nil : Float(40+5*prefs.fieldOfView)
        if r.navigation.fieldOfView != lens { r.navigation.flightLens = nil }
        r.navigation.fieldOfView = lens
        r.navigation.drivingBlur = prefs.drivingBlur
        r.navigation.turnScale = [0.65,1,1.5][prefs.turnSpeed]
        r.memory = prefs.memory
    }

    func controls() {
        pendingTurn = .zero
        stopPilot()
        engine.move(.zero)
        keys.removeAll()
        left = .zero
        right = .zero
        fast = false
        settings = false
    }

    func activate(_ value: Bool) {
        active = value
        if !active { controls() }
        bindController()
        pause()
    }

    func bindController() {
        let pad = active ? GCController.current?.extendedGamepad ?? GCController.controllers().compactMap(\.extendedGamepad).first : nil
        guard gamepad !== pad else { return }
        gamepad?.valueChangedHandler = nil
        engine.move(.zero)
        gamepad = pad
        if panel == .atlas { map?.trackController() }
        guard let pad else { return }
        pad.controller?.handlerQueue = .main
        pad.valueChangedHandler = { [weak self] pad, element in
            guard let self, self.active, self.gamepad === pad else { return }
            if element === pad.dpad && (self.panel == .front || self.panel == .hire) {
                let y = pad.dpad.yAxis.value
                if y != 0 { _ = self.press(y > 0 ? "up" : "down") }
            }
            guard let button = element as? GCControllerButtonInput, button.isPressed else { return }
            self.button(button,pad)
        }
    }

    private func button(_ button: GCControllerButtonInput,_ pad: GCExtendedGamepad) {
        if writing {
            if button === pad.buttonB { renderer?.cellar.stand(); updateStatus() }
            return
        }
        if button === pad.buttonB { back(); return }
        if panel == .hire {
            if button === pad.buttonA { hail() }
            return
        }
        if button === pad.buttonMenu {
            if panel == .atlas { back() } else { atlas() }
            return
        }
        if panel == .atlas {
            if button === pad.buttonA { _ = press("return") }
            if button === pad.buttonY { _ = press("m") }
            if button === pad.leftShoulder && routing { map?.dropAtCentre() }
            if !routing, let motor, button === pad.leftShoulder || button === pad.rightShoulder {
                let n = motor.vehicles.count+1
                vehicle = (vehicle+1+(button === pad.rightShoulder ? 1 : n-1))%n-1
            }
            return
        }
        if panel == .front && button === pad.buttonA { choose(choice); return }
        guard panel == .world else { return }
        if button === pad.buttonY || button === pad.buttonOptions { panel = .front; return }
        guard !settings else { return }
        if button === pad.buttonX { changeView() }
        if button === pad.rightShoulder && driving { engine.driveKey("h") }
        if button === pad.rightShoulder && railRiding { _ = press("n") }
        if button === pad.leftShoulder { if driving { atlas() } else { changeView() } }
        if button === pad.buttonA && !driving {
            if flying { atlas() }
            else if orbit != nil { changeMode() }
            else if renderer?.door != nil || !tramAction.isEmpty || nearMotor || train != nil { _ = press("e") }
            else if lock != nil { _ = press("l") }
            else { atlas() }
        }
    }

    private func pause() {
        let stopped = !active || panel != .world
        engine.active(!stopped, foreground:active)
        if stopped { renderer?.sound.pause() }
        else { renderer?.restartClock() }
    }

    func resume() {
        started = true
        panel = .world
        updateStatus()
    }

    func message(_ text: String) {
        dismiss?.cancel()
        notice = text
        let item = DispatchWorkItem { [weak self] in self?.notice = "" }
        dismiss = item
        DispatchQueue.main.asyncAfter(deadline: .now()+3, execute: item)
    }

    func choose(_ entry: Entry) {
        choice = entry
        if entry == .settings { panel = .preferences; return }
        guard ready else { pending = entry; return }
        pending = nil
        switch entry {
        case .settings: break
        case .explore: atlas(explore: true)
        case .railway: go("oxford-station")
        case .orbit: go("radcliffe-square-from-above")
        case .fly:
            resume()
            if !flying { fly() }
        }
    }

    func atlas(explore: Bool = false, survey: Bool = false, booking: Bool = false) {
        guard let map else { return }
        directing = !explore && !booking && driving
        previous = panel
        self.booking = booking || (!explore && hiring && !booked && !cabRiding)
        routingFlight = !explore && !directing && !self.booking && flying
        self.survey = survey
        fromMenu = explore && previous == .front
        map.fromMenu = fromMenu
        selected = nil
        query = ""
        routeNotice = ""
        reachable = true
        panel = .atlas
        map.open(railway:!explore && !routing && train != nil)
        if explore, let i = places.firstIndex(where:{ $0.anchor == "radcliffe-camera" }) { map.focus(i) }
        map.opacity(survey ? opacity : 0)
    }

    func back() {
        if settings { settings = false; return }
        if panel == .world, let r = renderer {
            if r.cellar.writing { r.cellar.stand(); updateStatus(); return }
            if r.cellar.below { leaveCellar(); return }
            if lock?.manual == true { engine.near(OX_KIND_LOCK,OX_COMMAND_LOCK_AUTO); updateStatus(); return }
        }
        if panel == .world && overlay { overlay = false; return }
        switch panel {
        case .atlas: panel = previous
        case .preferences: panel = .front
        case .hire: resume()
        case .front: if started { resume() }
        case .world:
            if hiring || cabRiding { leaveCab() }
            else if driving {
                if chauffeur { takeOver() } else { alight() }
            }
            else if flying { keys.removeAll(); releaseFlightSticks = true; stopPilot(force:true) }
            else if orbit == nil { enableOrbit() }
            else { panel = .front }
        }
    }

    func go(_ anchor: String) {
        if let index = places.firstIndex(where: { $0.anchor == anchor }) { visit(index) }
    }

    func leaveCab() {
        engine.send(.init(verb:cabRiding ? OX_COMMAND_ALIGHT : OX_COMMAND_CANCEL))
        booked = false
        hiring = false
    }
    func useDoor() {
        guard let r = renderer else { return }
        overlay = false
        r.cellar.use(r.navigation)
        controls()
        updateStatus()
    }

    private func leaveCellar() {
        guard let r = renderer else { return }
        r.cellar.leave(r.navigation)
        controls()
        updateStatus()
    }


    func select(_ place: Place?, fit: Bool) {
        query = ""
        selected = place
        if routing, let place, let nav {
            let a = StreetPoint(Double(nav.position.x),Double(nav.position.z))
            let b = StreetPoint(Double(place.x),Double(place.z))
            routeNotice = String(format:"%.1f km in a straight line",simd_distance(a,b)/1000)
            if routingFlight { map?.showRoute([a,b],to:place,fit:fit) }
        }
    }
    private func walk(_ p: SIMD3<Float>, heading: Float, deck: Bool = true) {
        pendingTurn = .zero
        let q = StreetGround.grid(Double(p.x),Double(p.z))
        renderer?.orbit = nil
        nav?.yaw = heading
        engine.send(.init(verb:OX_COMMAND_RELOCATE,actor:deck ? OX_ENTITY_PLAYER : 0,
                          x:Int32((q.x*1000).rounded()),z:Int32((q.y*1000).rounded()),value:Int32(((p.y-1.65)*1000).rounded())))
    }
    func travel(view: Bool = false) {
        guard let place = selected, let r = renderer else { return }
        if routing {
            engine.travel(place,by:routingFlight ? OX_COMMAND_FLY : directing ? OX_COMMAND_CHAUFFEUR : OX_COMMAND_BOOK)
            if booking { booked = true }
            if routingFlight { releaseFlightSticks = true }
        } else if vehicle >= 0 && !view {
            engine.travel(place,by:OX_COMMAND_DRIVE,value:Int32(vehicle+1))
        } else if !place.anchor.isEmpty, let i = map?.selection {
            visit(i,walk:!view)
            return
        } else if view { top(); return }
        else { walk(SIMD3(place.x,0,place.z),heading:place.heading,deck:false) }
        r.orbit = nil
        resume()
    }

    func alight() { engine.send(.init(verb:OX_COMMAND_ALIGHT)); controls() }
    func visit(_ index: Int, walk: Bool = false) {
        guard let r = renderer else { return }
        controls()
        overlay = false
        r.orbit = nil
        let nav = r.navigation
        nav.visit(index)
        if nav.places[index].flying {
            let orbit = Orbit(nav,focus:nav.places[index].focus)
            if walk { self.walk(orbit.target,heading:nav.yaw,deck:false) }
            else { r.orbit = orbit }
        } else { self.walk(nav.position,heading:nav.yaw) }
        resume()
    }

    func top() {
        guard let r = renderer, let p = map?.crosshair else { return }
        let y = r.navigation.height(p.x,p.y)
        r.navigation.observe(SIMD3(p.x,y+150,p.y),yaw:surveyNorth,pitch:-1.569)
        r.orbit = Orbit(r.navigation)
        overlay = true
        resume()
    }

    private func enableOrbit() {
        guard let r = renderer, orbit == nil else { return }
        controls()
        r.navigation.follow = false
        r.orbit = Orbit(r.navigation)
    }
    func showSurvey(top: Bool = false) {
        settings = false
        if top { enableOrbit(); orbit?.north(top:true) }
        overlay = top || !overlay
    }
    func changeMode() {
        if insideCellar { leaveCellar(); return }
        if aboard { alight(); return }
        if flying {
            // LAND brakes the machine. A subsequent zero PILOT would cancel it.
            pilot = .zero
            releaseFlightSticks = true
            controls()
            engine.send(.init(verb:OX_COMMAND_LAND))
            return
        }
        if let orbit { walk(orbit.target,heading:orbit.yaw,deck:false) }
        else { enableOrbit() }
    }
    func fly() {
        if flying { enableOrbit(); return }
        controls()
        if nav?.player?.parent == OX_ENTITY_AIRCRAFT {
            renderer?.orbit = nil
            nav?.follow = true
            return
        }
        guard let client = engine.client else { return }
        Task {
            do {
                let info = try await client.inspect(OX_ENTITY_AIRCRAFT)
                let data = try JSONSerialization.jsonObject(with:info) as? [String:Any]
                guard let p = data?["pose"] as? [String:Any], let x = p["x"] as? Int32, let z = p["z"] as? Int32 else {
                    message("Flying machine unavailable")
                    return
                }
                guard p["action"] as? UInt32 == OX_FLIGHT_ACTION_PARK else {
                    message("Wait for the flying machine to land")
                    return
                }
                let replies = try await client.enqueue([.init(verb:OX_COMMAND_RELOCATE,x:x,z:z),.init(verb:OX_COMMAND_FLY,x:x,z:z)])
                if let error = replies.compactMap({ $0.error }).first { message(error); return }
                renderer?.orbit = nil
                nav?.follow = true
                engine.play(.normal)
            } catch { message(error.localizedDescription) }
        }
    }
    func hire() {
        guard !aboard, !flying else { return }
        cabChoices = nav?.seats ?? []
        cabChoices.append("")
        declined = false
        panel = .hire
    }
    func hail() {
        engine.send(.init(verb:OX_COMMAND_HAIL,value:Int32((nav?.seats.firstIndex(of:cabKind) ?? -1)+1)))
        hiring = true
        booked = false
        resume()
        atlas(booking:true)
    }
    func boardMotor() {
        if let id = motorID { engine.send(.init(verb:OX_COMMAND_DRIVE,target:id)) }
    }
    func takeOver() {
        chauffeur = false
        engine.send(.init(verb:OX_COMMAND_BRAKE))
    }
    func changeView() { nav?.outside.toggle(); objectWillChange.send() }
    func north() { if flying { nav?.yaw = surveyNorth } else { enableOrbit(); orbit?.north() } }
    func zoom(_ factor: Float, at point: SIMD2<Float>? = nil) {
        if flying, let nav {
            nav.flightLens = simd_clamp(nav.camera.fov*factor,30,100)
            return
        }
        if point == nil || orbit != nil { enableOrbit(); orbit?.zoom(factor,at:point) }
    }
    func drag(_ delta: CGSize, height: CGFloat, pan: Bool) {
        let x = Float(delta.width), y = Float(delta.height)
        if let orbit {
            let fraction = SIMD2(x,y)/Float(max(1,height))
            if pan { orbit.pan(SIMD2(-fraction.x,fraction.y)) }
            else { pendingTurn += fraction*1.7 }
        } else {
            pendingTurn += SIMD2(x,-y)*0.0024
        }
    }
    func photo() {
        guard let r = renderer else { return }
        settings = false
        message("Taking photograph…")
        r.photograph { [weak self] result in
            switch result {
            case .success(let url): self?.message("Photograph saved to " + url.lastPathComponent)
            case .failure(let error): self?.message(error.localizedDescription)
            }
        }
    }

    func press(_ key: String) -> Bool {
        if writing { return false }
        if key == "esc" {
            if panel == .atlas && !query.isEmpty { query = "" } else { back() }
            return true
        }
        if panel == .hire {
            if key == "return" { hail(); return true }
            if ["up","down"].contains(key), let i = cabChoices.firstIndex(of:cabKind) {
                cabKind = cabChoices[(i+cabChoices.count+(key == "up" ? -1 : 1))%cabChoices.count]
                declined = false
                return true
            }
        }
        if panel == .front {
            if key == "return" { choose(choice); return true }
            if ["up","down"].contains(key) {
                let items = Entry.allCases
                let i = items.firstIndex(of:choice)!
                choice = items[(i + items.count + (key == "up" ? -1 : 1)) % items.count]
                return true
            }
        }
        if panel == .atlas {
            if key == "g" { back(); return true }
            if key == "return" {
                if map?.centred == true || selected == nil { map?.dropAtCentre() }
                else { travel() }
                return true
            }
            if key == "+" || key == "=" || key == "-" { map?.zoom(key == "-" ? 1/1.5 : 1.5); return true }
            if ["up","down","left","right"].contains(key) {
                map?.pan(CGSize(width:key == "left" ? 90 : key == "right" ? -90 : 0,
                                height:key == "up" ? 90 : key == "down" ? -90 : 0))
                map?.centred = true
                return true
            }
            if key == "m" { survey.toggle(); map?.opacity(survey ? opacity : 0); return true }
        }
        guard panel == .world else { return false }
        if driving && engine.driveKey(key) { return true }
        if let lock {
            if key == "l" { engine.near(OX_KIND_LOCK,lock.manual ? OX_COMMAND_LOCK_AUTO:OX_COMMAND_LOCK_MANUAL); return true }
            if key == "n" { engine.wait(OX_EVENT_BOAT_ENTERED,id:lock.pose.id); return true }
            if lock.manual, let i = ["1","2","up","down"].firstIndex(of:key) { engine.near(OX_KIND_LOCK,OX_COMMAND_LOCK,value:Int32(i)); return true }
        }
        switch key {
        case "e" where flying: keys.insert(key)
        case "e" where renderer?.door != nil: useDoor()
        case "g": atlas()
        case "m": showSurvey()
        case "p": photo()
        case "t": go("oxford-station")
        case "f": fly()
        case "l" where flying: changeMode()
        case "c": changeView()
        case "e" where driving, "b" where aboard: alight()
        case "b" where !tramAction.isEmpty, "e" where !tramAction.isEmpty:
            if onTram { alight() } else { engine.boardTram() }
        case "e" where nearMotor: boardMotor()
        case "n" where train != nil: engine.wait(OX_EVENT_TRAIN_ARRIVED,id:train?.id ?? 0)
        case "e" where !flying: engine.near(OX_KIND_TRAIN,OX_COMMAND_BOARD)
        case "h" where railRiding: nav?.signal()
        case "h": hire()
        case "+","=": zoom(0.67)
        case "-": zoom(1.5)
        case "home": go("bodleian")
        case "w","a","s","d","q","e"," ","up","down","left","right": keys.insert(key)
        default: return false
        }
        return true
    }
    func updateStatus() {
        guard let r = renderer else { return }
        let nav = r.navigation
        let car = nav.aboard == OX_KIND_MOTOR
        if driving != car { driving = car }
        let driver = nav.driver
        let automatic = driver?.action == OX_VEHICLE_ACTION_CHAUFFEUR
        if chauffeur != automatic { chauffeur = automatic }
        if r.cellar.below != insideCellar { insideCellar = r.cellar.below }
        if r.cellar.writing != writing { writing = r.cellar.writing }
        let parked = !aboard && !flying ? motorID.flatMap { nav.nearestPose(OX_KIND_MOTOR,range:5.5,id:$0) } : nil
        let name = nav.vehicle(parked)?.make ?? ""
        if parkedName != name { parkedName = name }
        if nearMotor != (parked != nil) { nearMotor = parked != nil }
        var line = ""
        var tramButton = ""
        if !hiring, let tram = nav.tram {
            let route = ["Cowley Road","Railway Stations","New Hinksey","Banbury Road"][Int(tram.flags)]
            if onTram {
                switch nav.player?.action {
                case OX_VEHICLE_ACTION_BOARDING: line = "Boarding · " + route
                case OX_VEHICLE_ACTION_ALIGHTING: line = "Alighting · " + route
                case OX_VEHICLE_ACTION_STOP_REQUESTED:
                    line = "Stop requested · " + route
                    tramButton = "Cancel stop"
                default:
                    line = "Top deck · " + route
                    tramButton = tram.speed == 0 ? "Alight" : "Request stop"
                }
            } else {
                line = "Tram · " + route
                tramButton = "Board upstairs"
            }
        }
        if tramAction != tramButton { tramAction = tramButton }
        if let lock {
            line = nav.lockName(lock.pose.id) + (lock.manual ? " · Manual" : " · Automatic")
        } else if let door = r.door { line = door }
        else if driving { line = engine.drivingLine }
        else if flying, let craft = nav.aircraft {
            let phase: String
            switch craft.action {
            case OX_FLIGHT_ACTION_BOARD: phase = "Boarding"
            case OX_FLIGHT_ACTION_CLIMB: phase = "Climbing"
            case OX_FLIGHT_ACTION_CRUISE: phase = "On course"
            case OX_FLIGHT_ACTION_DESCEND, OX_FLIGHT_ACTION_ALIGHT: phase = "Landing"
            case OX_FLIGHT_ACTION_HOVER: phase = "Hovering"
            default: phase = "Piloting"
            }
            let p = craft.position
            let height = max(0,p.y-nav.height(p.x,p.z))
            line = String(format:"%@ · %.0f m above ground · %.0f mph",phase,height,Float(craft.speed)*0.002237)
        }
        else if cabRiding || hiring { line = cabRiding ? "Carriage" : "Cab requested" }
        else if line.isEmpty, let p = train, let service = nav.service(p.id) { line = "Train " + service.number }
        if status != line { status = line }
        let angle = round((nav.yaw-surveyNorth)*180 / .pi)
        if compass != angle { compass = angle }
        if let orbit {
            let pixels = Float(screen.bounds.height)/(2*orbit.radius*tan(orbit.fov * .pi/360))
            if abs(scale-pixels)>0.001 { scale = pixels }
        }
    }

    private func step(_ dt: Float) {
        let drag = pendingTurn
        pendingTurn = .zero
        guard let r = renderer, panel == .world else { return }
        if let map { instruments.update(r,map:map,visible:!collapsed && !settings && !overlay) }
        let now = CACurrentMediaTime()
        if now >= nextReadout {
            nextReadout = now+0.08
            updateStatus()
        }
        func k(_ key: String) -> Float { keys.contains(key) ? 1 : 0 }
        guard !settings && !writing else { return }
        let pad = gamepad
        func stick(_ stick: GCControllerDirectionPad?) -> SIMD2<Float> {
            guard let stick else { return .zero }
            let v = SIMD2(stick.xAxis.value,stick.yAxis.value)
            return simd_length_squared(v) < 0.025 ? .zero : v
        }
        let helm = stick(pad?.leftThumbstick)
        var l = left+helm, h = right+stick(pad?.rightThumbstick)
        if !flying || (l == .zero && h == .zero) { releaseFlightSticks = false }
        if releaseFlightSticks { l = .zero; h = .zero }
        let hurry = fast || pad?.rightShoulder.isPressed == true
        let arrows = SIMD2(k("right")-k("left"),k("up")-k("down"))
        let move = SIMD2(k("d")-k("a"),k("w")-k("s"))

        // Combine stick and pointer input once per frame. Drop the excess
        // from a flick or slow frame instead of playing it back on release.
        func turn(_ rate: SIMD2<Float>) {
            let delta = drag + rate*dt
            let length = simd_length(delta)
            guard length > 0 else { return }
            let limit: Float = (orbit == nil ? 2.35 : 1.8)*min(dt,1/30)
            let angle = delta * (min(1,limit/length)*r.navigation.turnScale)
            if let orbit { orbit.rotate(angle) }
            else if r.cellar.below { r.cellar.move(forward:0,right:0,yaw:angle.x,pitch:angle.y) }
            else {
                r.navigation.yaw += angle.x
                r.navigation.pitch = simd_clamp(r.navigation.pitch+angle.y,-1.51,1.51)
            }
        }
        if let orbit {
            let zoom = (pad?.leftTrigger.value ?? 0)-(pad?.rightTrigger.value ?? 0)
            if abs(zoom)>0.05 { orbit.zoom(exp(zoom*dt*1.6)) }
            turn(h*1.6)
            let pan = l+arrows+move
            if pan != .zero { orbit.pan(pan*(dt/max(1,simd_length(pan)))) }
        } else if flying {
            // Keep held keys through boarding. The simulation cannot accept
            // a pilot command until lift-off, so don't cache one yet.
            guard r.navigation.canPilot else { pilot = .zero; return }
            let look = onCourse ? h : .zero
            turn((look+SIMD2(move.x+arrows.x+l.x,0))*1.6)
            let a = r.navigation.yaw - surveyNorth
            let direction = h-look+SIMD2(0,move.y+arrows.y)
            let v = direction*((hurry ? Float(35000) : 14000)/max(1,simd_length(direction)))
            let lift = simd_clamp(k("e")+k(" ")-k("q")+l.y,-1,1)*9000
            let next = SIMD3<Int32>(Int32(cos(a)*v.x+sin(a)*v.y),Int32(sin(a)*v.x-cos(a)*v.y),Int32(lift))
            if next != pilot || (onCourse && (move.x != 0 || arrows.x != 0 || l.x != 0)) {
                pilot = next
                engine.send(.init(verb:OX_COMMAND_PILOT,x:next.x,z:next.y,value:next.z))
            }
        } else if driving {
            let gas = (pad?.rightTrigger.value ?? 0)-(pad?.leftTrigger.value ?? 0)
            let brake = k(" ")>0 || pad?.buttonA.isPressed == true
            let drive = left+move+arrows+SIMD2(helm.x,gas)
            if (brake || drive != .zero) && chauffeur { takeOver() }
            engine.drive(drive, brake:brake)
            turn(h*SIMD2(1.5,1.3))
        } else {
            let drive = l+move+SIMD2(0,arrows.y)
            let direction = drive/max(1,simd_length(drive))
            turn(SIMD2(h.x+arrows.x,h.y)*1.6)
            if r.cellar.below { r.cellar.move(forward:direction.y*dt*2.6,right:direction.x*dt*2.6,yaw:0,pitch:0) }
            else { engine.walk(drive,fast:hurry) }
        }
    }
    private func stopPilot(force:Bool = false) {
        guard force || pilot != .zero else { return }
        pilot = .zero
        guard nav?.canPilot == true else { return }
        engine.send(.init(verb:OX_COMMAND_PILOT))
    }
}

struct SimulationTravel: View {
    @ObservedObject var s: Session
    var body: some View {
        if let lock = s.lock {
            HStack {
                Text(s.status)
                Button(lock.manual ? "Auto" : "Work lock") { _ = s.press("l") }
                if lock.manual {
                    ForEach(0..<4,id:\.self) { i in Button(lock.label(i)) { s.engine.near(OX_KIND_LOCK,OX_COMMAND_LOCK,value:Int32(i)) } }
                }
                Button("Next boat") { _ = s.press("n") }
            }.panel()
        } else if let action = s.renderer?.door {
            Button(action) { s.useDoor() }.panel()
        } else if !s.status.isEmpty {
            HStack {
                Text(s.status)
                if s.onTram {
                    Button(s.nav?.outside == true ? "Top deck" : "Outside") { s.changeView() }
                } else if !s.tramAction.isEmpty {
                    Button(s.tramAction) { s.engine.boardTram() }
                } else if s.driving {
                    DrivingControls(session:s.engine)
                    Button(s.chauffeur ? "Take over" : "Chauffeur") {
                        if s.chauffeur { s.takeOver() } else { s.atlas() }
                    }
                    Button(s.nav?.outside == true ? "Driver’s seat" : "Outside") { s.changeView() }
                } else if s.flying {
                    Button("Destination") { s.atlas() }
                    Button("Land") { s.changeMode() }
                } else if s.hiring || s.cabRiding {
                    if !s.booked && !s.cabRiding { Button("Give directions") { s.atlas(booking:true) } }
                    else if s.cabRiding { Button("Change view") { s.changeView() } }
                    Button(s.cabRiding ? "Alight" : "Cancel") { s.leaveCab() }
                } else if let train = s.train {
                    if s.railRiding { Button("Change view") { s.changeView() } }
                    Button(s.railRiding ? "Alight" : "Board") { if s.railRiding { s.alight() } else { _ = s.press("e") } }
                    Button("Next stop") { s.engine.wait(OX_EVENT_TRAIN_ARRIVED,id:train.id) }
                }
            }.panel()
        } else if s.orbit == nil {
            HStack {
                Button("Hail a carriage") { s.hire() }.panel()
                if s.nearMotor { Button("Drive " + s.parkedName) { s.boardMotor() }.panel() }
                Spacer()
            }
        }
    }
}

struct SimulationControls: View {
    let s: Session
    @ObservedObject private var engine: SimulationSession
    @State private var importing = false
    @State private var exporting = false
    @State private var document: SessionFile?
    init(s: Session) { self.s = s; engine = s.engine }
    var body: some View {
        HStack {
            Text(engine.clock).monospacedDigit()
            Button(engine.paused ? "Play" : "Pause") { engine.play(engine.paused ? .normal : .paused) }
            Menu("Speed") {
                Button("1×") { engine.play(.normal) }
                Button("2×") { engine.play(.twice) }
                Button("4×") { engine.play(.four) }
                Button("8×") { engine.play(.eight) }
                Button("Maximum") { engine.play(.maximum) }
            }
        }
        HStack {
            Button("Open session") { importing = true }
            Button("Save session") {
                Task {
                    do {
                        if let bytes = try await engine.client?.checkpoint() {
                            document = SessionFile(bytes)
                            exporting = true
                        }
                    } catch { s.message(error.localizedDescription) }
                }
            }
        }
        .fileImporter(isPresented:$importing,allowedContentTypes:[.data]) { result in
            Task {
                do {
                    let file = try result.get()
                    let access = file.startAccessingSecurityScopedResource()
                    defer { if access { file.stopAccessingSecurityScopedResource() } }
                    try await engine.restore(file)
                    s.renderer?.orbit = nil
                } catch { s.message(error.localizedDescription) }
            }
        }
        .fileExporter(isPresented:$exporting,document:document,contentType:.data,defaultFilename:"Oxford.oxsession") { result in
            document = nil
            if case .failure(let error) = result { s.message(error.localizedDescription) }
        }
    }
}
#endif
