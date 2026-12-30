import SwiftUI
import MetalKit
import GameController

enum Panel { case front, preferences, world, atlas, hire }

struct Preferences {
    static let music = ["", "first-snow", "cherwell", "after-evensong", "port-meadow", "lamplight"]
    var air = Atmosphere()
    var audio = true
    var track = 1
    var trains = true
    var graphics = Graphics.high
    var memory = 0
}

final class Session: ObservableObject {
    @Published var panel = Panel.front {
        didSet {
            if panel != .world { renderer?.canal.automatic() }
            if oldValue == .atlas && panel != .atlas {
                planning?.cancel()
                planning = nil
                proposed = nil
                map?.close()
            }
            controls()
            pause()
        }
    }
    @Published var choice = Entry.explore
    @Published var settings = false {
        didSet { if settings { motor?.releaseControls(); keys.removeAll() } }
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
    private var planning: DispatchWorkItem?
    private var proposed: Chauffeur?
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
    var lock: Canal.Lock? { settings ? nil : renderer?.workingLock }
    @Published var nearMotor = false
    @Published private(set) var nearMayfly = false
    @Published var driving = false
    @Published var chauffeur = false
    @Published var other = ""
    private(set) var directing = false
    private(set) var routingFlight = false
    var routing: Bool { directing || booking || routingFlight }
    var motor: Motor? { renderer?.motor }
    @Published var status = ""
    @Published var action = ""
    @Published var compass: Float = 0
    @Published var scale: Float = 0
    @Published var grounded = false

    private(set) var renderer: Renderer?
    private(set) var map: Map?
    private(set) var booking = false
    private(set) var booked = false
    private var previous = Panel.front
    private var pending: Entry?
    private var dismiss: DispatchWorkItem?
    private var nextReadout: Double = 0
    private var active = true
    private var startedLoading = false
    let flight = Flight()
    private var releasingMapStick = false
    let instruments = Instruments()
    let screen = Display(frame: .zero, device: MTLCreateSystemDefaultDevice())
    var keys = Set<String>()
    var fast = false
    var left = SIMD2<Float>.zero, right = SIMD2<Float>.zero
    var places: [Place] { renderer?.navigation.places ?? [] }
    var flying: Bool { renderer?.airship.mode == .screw }
    var touring: Bool { renderer?.airship.mode == .mayfly }
    var orbit: Orbit? { renderer?.orbit }
    var cab: Traffic? { renderer?.traffic }
    var rail: Rail? { renderer?.rail }
    var aboard: Bool { driving || touring || rail?.riding == true || cab?.riding == true }
    var mode: String {
        if insideCellar { return "Return to market" }
        if driving { return "Get out" }
        if touring { return "Alight" }
        if flying { return flight.landing ? "Cancel" : grounded ? "Walk" : "Land" }
        return orbit == nil ? "Orbit" : "Walk"
    }

    func open() {
        guard !startedLoading else { return }
        startedLoading = true
        screen.session = self
        screen.isPaused = true
        guard screen.device != nil else { error = "Metal is unavailable on this device."; return }
        let directory = Bundle.main.resourceURL!.appendingPathComponent("World")
        DispatchQueue.global(qos: .userInitiated).async {
            let result = Result { try Navigation(directory: directory) }
            DispatchQueue.main.async {
                do {
                    let nav = try result.get()
                    let r = try Renderer(view: self.screen, navigation: nav)
                    self.renderer = r
                    let map = try Map(navigation: nav)
                    self.map = map
                    r.survey.use(map)
                    map.onSelect = { [weak self] place,fit in self?.select(place,fit:fit) }
                    let defaults = UserDefaults.standard
                    if defaults.string(forKey:"time") != nil || defaults.string(forKey:"weather") != nil || defaults.bool(forKey:"aurora") {
                        self.prefs.air = r.atmosphere
                    }
                    if let name = defaults.string(forKey:"graphics"),
                       let level = Graphics.allCases.first(where:{ $0.name == name }) { self.prefs.graphics = level }
                    self.apply()
                    r.onFrame = { [weak self] dt in self?.step(dt) }
                    self.screen.delegate = r
                    self.ready = true
                    if let id = try r.startVehicle(defaults) { self.vehicle = id }
                    self.booked = r.traffic.busy
                    if nav.flying && r.airship.mode == .off && !r.motor.active { r.orbit = Orbit(nav) }
                    try self.flight.startJourney(defaults,in:r)
                    #if os(macOS)
                    if let path = defaults.string(forKey:"snapshot") {
                        r.cellar.inspect(nav)
                        r.sound.enabled = false
                        if self.flight.travelling {
                            // Offline photographs keep the window on the front page.
                            // Advance the trip from the renderer's own frame clock.
                            r.onFrame = { [weak r, flight = self.flight] dt in
                                guard let r else { return }
                                flight.step(dt,renderer:r,steering:0,lift:0,motion:.zero,tilt:0,fast:false)
                            }
                        }
                        if let amount = defaults.string(forKey:"survey"), let percent = Double(amount) {
                            self.opacity = min(1,max(0,percent/100))
                            self.contours = defaults.bool(forKey:"contours")
                            self.plots = defaults.bool(forKey:"plots")
                            self.overlay = true
                        }
                        r.export(URL(fileURLWithPath:path),in:self.screen) {
                            NSLog("Photograph %@",String(describing:$0))
                            NSApp.terminate(nil)
                        }
                        return
                    }
                    #endif
                    if let entry = self.pending { self.choose(entry) }
                    else if defaults.string(forKey:"open") == "map" { self.atlas() }
                    else if defaults.string(forKey:"place") != nil || defaults.string(forKey:"flight") != nil || r.motor.active {
                        self.resume()
                    }
                } catch {
                    self.error = error.localizedDescription
                    NSLog("Oxford failed to load %@", error.localizedDescription)
                    #if os(macOS)
                    if UserDefaults.standard.string(forKey:"snapshot") != nil { NSApp.terminate(nil) }
                    #endif
                }
            }
        }
    }

    func apply() {
        guard let r = renderer else { return }
        r.atmosphere = prefs.air
        r.sound.enabled = prefs.audio
        r.sound.music = prefs.track == 0 ? nil : Preferences.music[prefs.track]
        r.sound.trainSounds = prefs.trains
        r.graphics = prefs.graphics
        r.memory = prefs.memory
    }

    func controls() {
        motor?.releaseControls()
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
        motor?.releaseControls()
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
        if lock != nil && (button === pad.buttonA || button === pad.buttonX) {
            if button === pad.buttonX { renderer?.canal.nextBoat() } else { renderer?.operateLock() }
            updateStatus()
            return
        }
        if button === pad.buttonX { changeView() }
        if button === pad.rightShoulder && rail?.riding == true { rail?.skip() }
        if button === pad.rightThumbstickButton { rail?.whistle() }
        if button === pad.leftThumbstickButton && rail?.riding == true {
            if rail?.connection.isEmpty == false { rail?.change() } else { rail?.other() }
        }
        if button === pad.leftShoulder {
            if driving { atlas() } else { changeView() }
        }
        if button === pad.buttonA && !driving {
            if flying { atlas() }
            else if renderer?.door != nil { useDoor() }
            else if touring { toggleTour() }
            else if nearMayfly && !nearMotor { tour(moored:true) }
            else if orbit != nil { changeMode() }
            else if nearMotor || rail?.status != nil { _ = press("e") }
            else { atlas() }
        }
    }

    private func pause() {
        let stopped = !active || panel != .world
        screen.setSuspended(stopped)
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
            go("bodleian")
            fly()
        }
    }

    func atlas(explore: Bool = false, survey: Bool = false, booking: Bool = false) {
        guard let map else { return }
        directing = !explore && !booking && motor?.active == true
        previous = panel
        self.booking = booking || (!explore && cab?.busy == true && !booked && cab?.riding != true)
        routingFlight = !explore && !directing && !self.booking && flying
        self.survey = survey
        fromMenu = explore && previous == .front
        map.fromMenu = fromMenu
        selected = nil
        query = ""
        routeNotice = ""
        reachable = true
        panel = .atlas
        map.open(railway:!explore && !routing && rail?.status != nil)
        if explore, let i = places.firstIndex(where:{ $0.anchor == "radcliffe-camera" }) { map.focus(i) }
        map.opacity(survey ? opacity : 0)
    }

    func back() {
        if settings { settings = false; return }
        if panel == .world, let r = renderer {
            if r.cellar.writing { r.cellar.stand(); updateStatus(); return }
            if r.cellar.below { leaveCellar(); return }
            if lock?.manual == true { r.canal.automatic(); updateStatus(); return }
        }
        if panel == .world && overlay { overlay = false; return }
        switch panel {
        case .atlas: panel = previous
        case .preferences: panel = .front
        case .hire: resume()
        case .front: if started { resume() }
        case .world:
            if cab?.busy == true { leaveCab() }
            else if driving {
                if chauffeur { motor?.takeOver(); updateStatus() } else { alight() }
            }
            else if touring { tour() }
            else if flying && flight.landing { flight.cancel(); updateStatus() }
            else if orbit == nil { enableOrbit() }
            else { panel = .front }
        }
    }

    func go(_ anchor: String) {
        if let index = places.firstIndex(where: { $0.anchor == anchor }) { visit(index) }
    }

    func leaveCab() {
        guard let r = renderer else { return }
        if let p = r.traffic.leave() { r.navigation.ride(position:p, yaw:r.navigation.yaw, pitch:0) }
        booked = false
        updateStatus()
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

    private func reset() {
        guard let r = renderer else { return }
        overlay = false
        r.cellar.leave(r.navigation)
        r.canal.automatic()
        if r.traffic.busy { leaveCab() }
        r.motor.stop()
        r.rail.leave()
        r.airship.start(.off)
        r.orbit = nil
        flight.reset()
        notice = ""
        booking = false
        controls()
    }

    func select(_ place: Place?, fit: Bool) {
        planning?.cancel()
        planning = nil
        proposed = nil
        query = ""
        selected = place
        routeNotice = ""
        reachable = true
        guard routing else { return }
        map?.showRoute([],fit:false)
        guard let place else { return }
        if fit { preview(place,fit:true) }
        else {
            // Panning through scores of labelled places should not price
            // every intervening journey under the controller's crosshair.
            let update = DispatchWorkItem { [weak self] in self?.preview(place,fit:false) }
            planning = update
            DispatchQueue.main.asyncAfter(deadline:.now()+0.16,execute:update)
        }
    }

    private func preview(_ place: Place, fit: Bool) {
        planning = nil
        let path: [StreetPoint], length: Double
        if routingFlight, let nav = renderer?.navigation {
            guard flight.reachable(place,nav) else {
                reachable = false
                routeNotice = "Outside the flying area. Choose a nearer point."
                return
            }
            let start = StreetPoint(Double(nav.position.x),Double(nav.position.z))
            let end = StreetPoint(Double(place.x),Double(place.z))
            path = [start,end]
            length = simd_distance(start,end)
        } else if directing, let plan = motor?.plan(to:SIMD2(place.x,place.z)) {
            proposed = plan
            path = plan.route.pathPoints
            length = plan.route.length
        } else if booking, let trip = cab?.preview(place) {
            path = trip.points
            length = trip.length
        } else {
            reachable = false
            routeNotice = "No road route here. Choose another stop."
            return
        }
        map?.showRoute(path,to:place,fit:fit)
        routeNotice = Map.summary(path,length:length,place:place)
    }

    func travel(view: Bool = false) {
        guard let r = renderer, let place = selected else { return }
        if let planning {
            planning.cancel()
            preview(place,fit:false)
        }
        guard reachable else { return }
        if routingFlight {
            guard flight.travel(to:place,renderer:r) else { message("Choose a point within the flying area"); return }
            releasingMapStick = gamepad != nil
            overlay = false
        } else if directing {
            guard r.motor.book(proposed) else { message("No road route to this stop"); return }
        } else if booking {
            guard r.traffic.book(place) else { message("No road to this stop. Choose a different place."); return }
            booked = true
        } else if vehicle >= 0 && !view {
            if r.cellar.below { leaveCellar() }
            if r.traffic.busy { leaveCab() }
            guard r.motor.start(vehicle,at:place) else {
                message("No clear road nearby. Choose another place or walk.")
                return
            }
            r.rail.leave()
            r.airship.start(.off)
            r.orbit = nil
            flight.reset()
        } else if place.anchor.isEmpty {
            let at = SIMD2(place.x,place.z)
            if view {
                reset()
                r.navigation.jumpToMap(at)
                r.orbit = Orbit(r.navigation)
            } else {
                guard r.navigation.walkAt(at,heading:place.heading,leaving:reset) else {
                    message("No clear ground nearby")
                    return
                }
            }
        } else if let index = map?.selection {
            visit(index,walk:!view)
            return
        }
        resume()
    }

    func alight() {
        if motor?.alight() != true { message("Find open ground beside the vehicle") }
        controls()
        updateStatus()
    }

    func visit(_ index: Int, walk: Bool = false) {
        guard let r = renderer else { return }
        reset()
        let nav = r.navigation
        nav.visit(index)
        if walk && nav.flying {
            let orbit = Orbit(nav)
            if !nav.walkNear(orbit.target) { r.orbit = orbit; message("No clear ground nearby") }
        } else if nav.flying { r.orbit = Orbit(nav) }
        resume()
    }

    func top() {
        guard let r = renderer, let map else { return }
        reset()
        r.navigation.jumpToMap(map.crosshair)
        r.orbit = Orbit(r.navigation)
        overlay = true
        resume()
    }

    func showSurvey(top: Bool = false) {
        settings = false
        if top { enableOrbit() }
        overlay = top || !overlay
        if top { orbit?.north(top:true) }
    }

    private func enableOrbit() {
        guard let r = renderer, orbit == nil else { return }
        reset()
        r.orbit = Orbit(r.navigation)
        updateStatus()
    }

    func changeMode() {
        guard let r = renderer else { return }
        if r.cellar.below { leaveCellar(); return }
        if driving { alight(); return }
        if touring { tour(); return }
        if r.traffic.busy { leaveCab(); return }
        let nav = r.navigation
        if let orbit {
            guard nav.walkNear(orbit.target) else { message("Move closer to the modelled streets to walk"); return }
            r.orbit = nil
        } else if flying {
            if grounded && !flight.landing {
                guard nav.canLand() else { message("Find open ground"); return }
                nav.flying = false
                if !nav.flying { r.airship.start(.off); flight.reset() }
            } else if !flight.land(nav) { message("No clear landing site nearby") }
        } else { enableOrbit() }
        controls()
        updateStatus()
    }

    func fly() {
        guard let r = renderer, !aboard else { return }
        if r.cellar.below { leaveCellar() }
        if flying { enableOrbit(); return }
        let nav = r.navigation
        guard nav.takeOff(near: nav.clearance > 15 ? orbit?.target : nil) else {
            message("Move closer to an open street to fly")
            return
        }
        reset()
        r.airship.start(.screw)
        updateStatus()
    }

    func tour(moored: Bool = false) {
        settings = false
        if touring, let index = places.firstIndex(where:{ $0.anchor == "hma-no-1-mayfly" }) {
            visit(index,walk:true)
            return
        }
        reset()
        renderer?.airship.start(.mayfly,moored:moored)
        updateStatus()
    }

    func toggleTour() {
        renderer?.airship.toggleTour()
        updateStatus()
    }

    func hire() {
        guard let r = renderer, !r.cellar.below, !aboard, !flying, orbit == nil, !r.traffic.busy else { return }
        waiting = r.traffic.waiting()
        let roadside = r.traffic.roadside()
        guard roadside || !waiting.isEmpty else { message("Try a main street or a cab rank."); return }
        cabChoices = ["hansom","victoria","brougham","landau","wagonette",""].filter {
            roadside || waiting.contains($0) || $0.isEmpty
        }
        if !cabChoices.contains(cabKind) { cabKind = "" }
        declined = false
        panel = .hire
    }

    func hail() {
        guard let r = renderer else { return }
        if r.traffic.hail(r.navigation.position, yaw:r.navigation.yaw, kind:cabKind) {
            booked = false
            resume()
            atlas(booking:true)
        } else { declined = true }
    }

    func usualRoute() {
        if cab?.bookRoute() == true { booked = true; updateStatus() }
    }

    func changeView() {
        objectWillChange.send()
        guard let r = renderer else { return }
        if driving { r.motor.toggle() }
        else if r.traffic.riding { r.traffic.toggle() }
        else if r.airship.mode != .off { r.airship.toggle() }
        else if r.rail.status != nil { r.rail.toggle() }
        updateStatus()
    }

    func north() {
        if flying, let r = renderer {
            flight.cancel()
            r.airship.faceNorth()
            r.navigation.move(forward:0,right:0,up:0,yaw:surveyNorth-r.navigation.yaw,pitch:0)
        } else { enableOrbit(); orbit?.north() }
    }

    func zoom(_ factor: Float, at point: SIMD2<Float>? = nil) {
        if flying { renderer?.airship.zoom(factor) }
        else if point == nil || orbit != nil { enableOrbit(); orbit?.zoom(factor,at:point) }
    }

    func drag(_ delta: CGSize, height: CGFloat, pan: Bool) {
        guard let r = renderer else { return }
        let x = Float(delta.width), y = Float(delta.height)
        if r.cellar.below { r.cellar.move(forward:0,right:0,yaw:x*0.0035,pitch:-y*0.0035) }
        else if driving { r.motor.drag(x,-y) }
        else if let orbit { orbit.drag(SIMD2(x,y)/Float(max(1,height)),pan:pan) }
        else if flying { r.airship.drag(x,-y) }
        else if r.rail.riding { r.rail.move(forward:0,right:0,yaw:x*0.0035,pitch:-y*0.0035) }
        else { r.navigation.move(forward:0,right:0,up:0,yaw:x*0.0035,pitch:-y*0.0035) }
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
        if let lock, let r = renderer {
            if key == "l" { r.canal.toggle() }
            else if key == "n" && lock.canSkip { r.canal.nextBoat() }
            else if lock.manual, let i = ["1","2","up","down"].firstIndex(of:key) { r.canal.use(i) }
            else if lock.manual && key == " " { r.operateLock() }
            else { return worldKey(key) }
            updateStatus()
            return true
        }
        return worldKey(key)
    }

    private func worldKey(_ key: String) -> Bool {
        switch key {
        case "e" where renderer?.door != nil: useDoor()
        case "m" where insideCellar: return false
        case "g": atlas()
        case "m": showSurvey()
        case "p": photo()
        case "t": go("oxford-station")
        case "f": fly()
        case "l" where flying: changeMode()
        case "c": changeView()
        case "e" where driving: alight()
        case "e" where nearMotor: motor?.board(); updateStatus()
        case "e" where touring: toggleTour()
        case "e" where nearMayfly: tour(moored:true)
        case "h" where rail?.riding == true: rail?.whistle()
        case "r" where rail?.riding == true: rail?.other()
        case "n" where rail?.status != nil: rail?.skip()
        case "b" where rail?.canAlight == true: rail?.alight()
        case "e" where !flying, "b": rail?.action()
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
        var line = "", button = ""
        if driving != r.motor.active { driving = r.motor.active }
        if chauffeur != r.motor.travelling { chauffeur = r.motor.travelling }
        if r.cellar.below != insideCellar { insideCellar = r.cellar.below }
        if r.cellar.writing != writing { writing = r.cellar.writing }
        if lock == nil { r.canal.automatic() }
        let near = !insideCellar && orbit == nil && !flying && !aboard && !r.traffic.busy && r.motor.nearby
        if near != nearMotor { nearMotor = near }
        if nearMayfly != r.nearMayfly { nearMayfly = r.nearMayfly }
        if (r.rail.secondary ?? "") != other { other = r.rail.secondary ?? "" }
        if let lock {
            line = lock.status
            button = lock.manual ? "Auto" : "Work lock"
        } else if let prompt = r.door {
            line = prompt
            button = prompt
        } else if insideCellar { line = "" }
        else if driving { line = r.motor.status }
        else if flying {
            if grounded != (nav.clearance < 0.08) { grounded.toggle() }
            let label: String
            if flight.travelling {
                label = flight.remaining < 1 ? "Approaching" : "\(Int(ceil(flight.remaining))) m to go"
            } else { label = grounded ? "Grounded" : flight.landing ? "Landing" : "In flight" }
            line = "\(label)  ·  \(Int(max(0,nav.clearance))) m  ·  \(Int(flight.speed * 2.237)) mph"
        } else if r.traffic.busy {
            let cab = r.traffic
            let distance = cab.distanceLeft.isFinite ? Int(cab.distanceLeft) : 0
            switch cab.state {
            case "arrived": line = "Arrived"
            case "riding": line = "Carriage  ·  \(distance) m remaining"
            case "coming": line = "Cab approaching  ·  \(distance) m"
            default: line = "Cab waiting"
            }
        } else if touring { line = r.airship.status }
        else if nearMayfly { line = r.airship.status }
        else if orbit == nil, let service = r.rail.status {
            line = service
            button = r.rail.prompt ?? ""
        }
        if status != line { status = line }
        if action != button { action = button }
        let angle = round((nav.yaw-surveyNorth)*180 / .pi)
        if compass != angle { compass = angle }
        if let orbit {
            let pixels = Float(screen.bounds.height)/(2*orbit.radius*tan(orbit.fov * .pi/360))
            if abs(scale-pixels)>0.001 { scale = pixels }
        }
    }

    private func step(_ dt: Float) {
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
        if helm == .zero || !flight.travelling { releasingMapStick = false }
        let l = left+(releasingMapStick ? .zero : helm), h = right+stick(pad?.rightThumbstick)
        let hurry = fast || pad?.rightShoulder.isPressed == true
        let arrows = SIMD2(k("right")-k("left"),k("up")-k("down"))
        let move = SIMD2(k("d")-k("a"),k("w")-k("s"))
        if r.motor.active {
            r.motor.control(pad,axes:left+move+arrows,brake:k(" ")>0,dt:dt)
            if right != .zero { r.motor.drag(right.x*dt*360,right.y*dt*280) }
        } else if let orbit {
            let zoom = (pad?.leftTrigger.value ?? 0)-(pad?.rightTrigger.value ?? 0)
            if abs(zoom)>0.05 { orbit.zoom(exp(zoom*dt*1.6)) }
            if h != .zero { orbit.drag(h*dt*0.32,pan:false) }
            if l != .zero || arrows != .zero { orbit.drag((l+arrows)*dt,pan:true) }
        } else if flying {
            let look = flight.travelling
            if look && h != .zero { r.airship.drag(h.x*dt*340,h.y*dt*240) }
            flight.step(dt,renderer:r,steering:simd_clamp(move.x+arrows.x+l.x,-1,1),
                        lift:simd_clamp(k("e")+k(" ")-k("q")+l.y,-1,1),
                        motion:SIMD2(0,move.y+arrows.y)+(look ? .zero : h),
                        tilt:(pad?.rightTrigger.value ?? 0)-(pad?.leftTrigger.value ?? 0),fast:hurry)
        } else {
            let passenger = touring || r.traffic.riding
            let look = h + SIMD2(arrows.x,passenger ? arrows.y : 0)
            let drive = passenger ? .zero : l+move+SIMD2(0,arrows.y)
            guard look != .zero || drive != .zero else { return }
            let step = drive*(dt*(hurry ? 6.5 : 2.6)/max(1,simd_length(drive)))
            if r.cellar.below { r.cellar.move(forward:step.y,right:step.x,yaw:look.x*dt*1.6,pitch:look.y*dt*1.6) }
            else if r.rail.riding { r.rail.move(forward:step.y,right:step.x,yaw:look.x*dt*1.6,pitch:look.y*dt*1.6) }
            else { r.navigation.move(forward:step.y,right:step.x,up:0,yaw:look.x*dt*1.6,pitch:look.y*dt*1.6) }
        }
    }
}
