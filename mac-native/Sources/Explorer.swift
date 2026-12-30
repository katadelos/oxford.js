import GameController
import AVKit
import MetalKit
import UIKit
import SwiftUI

final class Explorer: GCEventViewController, CAMetalDisplayLinkDelegate {
    private var clock: CAMetalDisplayLink?

    deinit { clock?.invalidate() }

    func metalDisplayLink(_ link: CAMetalDisplayLink, needsUpdate update: CAMetalDisplayLink.Update) {
        guard !link.isPaused else { return }
        renderer?.draw(in:screen,drawable:update.drawable)
    }

    override func didReceiveMemoryWarning() {
        super.didReceiveMemoryWarning()
        renderer?.trimMemory()
    }

    private let screen = MTKView(frame: .zero, device: MTLCreateSystemDefaultDevice())
    private var renderer: Renderer?
    private var places: Places?
    private var map: Map?
    private let options = Menu()
    private let opening = Opening()
    private let banner = label(28)
    private let flight = Flight()
    private let instruments = Instruments()
    private var booking = false, booked = false
    private let caption = Caption()
    private var held = Set<UIPress.PressType>()
    private var centreDown: CFTimeInterval?
    private var repeatKey: Timer?
    private var gamepad: GCExtendedGamepad?
    private var direction: UIPress.PressType?
    private var usingRemote = true
    private var nextStatus: CFTimeInterval = 0
    private var releasingMapStick = false

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = menuInk
        screen.isPaused = true
        screen.frame = view.bounds
        screen.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(screen)
        do {
            guard screen.device != nil else {
                throw NSError(domain: "Oxford", code: 1, userInfo: [
                    NSLocalizedDescriptionKey: "Metal is unavailable on this Apple TV."
                ])
            }
            let loading = label(52, title: true)
            loading.frame = view.bounds
            loading.textAlignment = .center
            loading.text = "Oxford"
            view.addSubview(loading)
            let directory = Bundle.main.resourceURL!.appendingPathComponent("World")
            DispatchQueue.global(qos: .userInitiated).async {
                let result = Result { try Navigation(directory: directory) }
                DispatchQueue.main.async {
                    self.begin(result, loading:loading)
                }
            }
        } catch { failure(error) }
    }

    private func begin(_ result: Result<Navigation, Error>, loading: UILabel) {
        do {
            let renderer = try Renderer(view: screen, navigation: result.get())
            renderer.sound.prepare()
            let defaults = UserDefaults.standard
            if let name = defaults.string(forKey:"graphics"), let level = Graphics.allCases.first(where:{ $0.name == name }) {
                renderer.graphics = level
            }
            if let id = try renderer.startVehicle(defaults) { options.vehicle = id }
            try flight.startJourney(defaults,in:renderer)
            booked = renderer.traffic.busy
            self.renderer = renderer
            // Keep the title behind menus and over the initial empty
            // street cache until Metal finishes the first occupied view.
            loading.backgroundColor = menuInk
            renderer.onFirstScene = { [weak loading] in
                guard let loading else { return }
                UIView.animate(withDuration:reduceMotion ? 0 : 0.2) { loading.alpha = 0 }
                    completion: { _ in loading.removeFromSuperview() }
            }
            renderer.onFrame = { [weak self] seconds in self?.step(seconds) }
            // Deliver the drawable with the refresh. Waiting for it inside
            // MTKView.draw also held up remote and controller events.
            let clock = CAMetalDisplayLink(metalLayer:screen.layer as! CAMetalLayer)
            // Request 60 Hz only on systems with content matching enabled.
            // tvOS remains in charge of the HDMI mode and any transitions.
            if let window = view.window {
                let manager = window.avDisplayManager
                var description: CMVideoFormatDescription?
                if window.screen.maximumFramesPerSecond < 60 && manager.isDisplayCriteriaMatchingEnabled,
                   CMVideoFormatDescriptionCreate(allocator:nil,codecType:kCVPixelFormatType_32BGRA,
                        width:1920,height:1080,extensions:nil,formatDescriptionOut:&description) == noErr,
                   let description {
                    manager.preferredDisplayCriteria = AVDisplayCriteria(refreshRate:60,formatDescription:description)
                }
            }
            clock.preferredFrameRateRange = CAFrameRateRange(minimum:60,maximum:60,preferred:60)
            clock.preferredFrameLatency = 2
            clock.delegate = self
            clock.add(to:.main,forMode:.common)
            self.clock = clock
            let picker = Places(renderer.navigation)
            let atlas = try Map(navigation: renderer.navigation)
            map = atlas
            renderer.survey.use(atlas)
            banner.frame = CGRect(x: 110,y: 72,width: view.bounds.width-220,height: 62)
            banner.autoresizingMask = [.flexibleWidth]
            banner.backgroundColor = menuInk.withAlphaComponent(0.91)
            banner.layer.cornerRadius = 16
            banner.clipsToBounds = true
            banner.textAlignment = .center
            banner.isHidden = true
            view.addSubview(banner)
            let gauges = UIHostingController(rootView:Dials(instruments:instruments,size:208))
            addChild(gauges)
            gauges.view.backgroundColor = .clear
            gauges.view.isUserInteractionEnabled = false
            view.addSubview(gauges.view)
            gauges.view.translatesAutoresizingMaskIntoConstraints = false
            let safe = view.safeAreaLayoutGuide
            NSLayoutConstraint.activate([
                gauges.view.leadingAnchor.constraint(equalTo:safe.leadingAnchor),
                gauges.view.trailingAnchor.constraint(equalTo:safe.trailingAnchor),
                gauges.view.bottomAnchor.constraint(equalTo:safe.bottomAnchor),
                gauges.view.heightAnchor.constraint(equalToConstant:208)
            ])
            gauges.didMove(toParent:self)
            for overlay in [caption as UIView, picker, atlas, opening, options] {
                overlay.frame = view.bounds
                overlay.autoresizingMask = [.flexibleWidth, .flexibleHeight]
                overlay.isUserInteractionEnabled = false
                view.addSubview(overlay)
            }
            places = picker
            view.addGestureRecognizer(UIPanGestureRecognizer(target: self, action: #selector(pan)))
            let notifications = NotificationCenter.default
            notifications.addObserver(self, selector: #selector(suspend), name: UIApplication.willResignActiveNotification, object: nil)
            notifications.addObserver(self, selector: #selector(background), name: UIApplication.didEnterBackgroundNotification, object: nil)
            notifications.addObserver(self, selector: #selector(resume), name: UIApplication.didBecomeActiveNotification, object: nil)
            for name in [Notification.Name.GCControllerDidConnect, .GCControllerDidDisconnect, .GCControllerDidBecomeCurrent] {
                notifications.addObserver(self, selector: #selector(controllerChanged), name: name, object: nil)
            }
            controllerChanged()
            caption.show(renderer.navigation, gamepad: !usingRemote)
            switch UserDefaults.standard.string(forKey: "open") {
            case "map": toggleMap()
            case "menu": toggleMenu()
            default:
                let args = UserDefaults.standard
                if !renderer.motor.active && args.string(forKey:"place") == nil && args.string(forKey:"flight") == nil { showOpening() }
                else if !renderer.motor.active && renderer.navigation.flying && renderer.airship.mode == .off { renderer.orbit = Orbit(renderer.navigation) }
            }
        } catch {
            loading.removeFromSuperview()
            failure(error)
        }
    }

    private func failure(_ error: Error) {
            screen.isHidden = true
            let message = label(40)
            message.frame = view.bounds.insetBy(dx: 150, dy: 100)
            message.numberOfLines = 0
            message.textAlignment = .center
            message.text = "Oxford couldn’t open.\n\n" + error.localizedDescription
            view.addSubview(message)
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        if !overlayOpen, let nav = renderer?.navigation { caption.show(nav, gamepad: !usingRemote) }
    }

    private func releaseControls() {
        renderer?.motor.releaseControls()
        held.removeAll()
        centreDown = nil
        direction = nil
        repeatKey?.invalidate()
        repeatKey = nil
    }

    @objc private func suspend() {
        releaseControls()
        clock?.isPaused = true
        renderer?.sound.pause()
    }

    @objc private func background() {
        renderer?.trimMemory(background:true)
    }

    @objc private func resume() {
        controllerChanged()
        renderer?.restartClock()
        clock?.isPaused = places?.isHidden != true || map?.isHidden != true || !opening.isHidden
    }

    private var overlayOpen: Bool {
        !opening.isHidden || places?.isHidden == false || map?.isHidden == false || !options.isHidden
    }

    private func showOpening() {
        releaseControls()
        caption.hide()
        banner.isHidden = true
        clock?.isPaused = true
        renderer?.sound.pause()
        opening.isHidden = false
        bindBrowsing()
    }

    private func chooseEntry() {
        guard let r = renderer else { return }
        releaseControls()
        let entry = opening.selected
        if entry == .settings { toggleMenu(); return }
        opening.isHidden = true
        r.restartClock()
        clock?.isPaused = false
        bindBrowsing()
        let nav = r.navigation
        if entry == .explore {
            toggleMap(.visit)
            if let i = nav.places.firstIndex(where: { $0.anchor=="radcliffe-camera" }) { map?.focus(i) }
            return
        }
        let anchor = entry == .fly ? "bodleian" : entry == .orbit ? "radcliffe-square-from-above" : "oxford-station"
        guard let i = nav.places.firstIndex(where:{ $0.anchor==anchor }) else { return }
        leaveVehicle()
        nav.visit(i)
        if entry == .fly && nav.takeOff() { r.airship.start(.screw) }
        if entry == .orbit { r.orbit = Orbit(nav) }
        if r.orbit != nil { orbitHelp() }
        else { caption.show(nav,gamepad:!usingRemote) }
    }

    private func orbitHelp() {
        notice("Orbit",usingRemote ? "Swipe   Pan      Arrows   Orbit      Play/Pause   Zoom & north      Select   Walk"
            : "Left stick   Pan      Right stick   Orbit      Triggers   Zoom      A   Walk")
    }

    private func walk() {
        guard let r = renderer, let orbit = r.orbit else { return }
        if r.navigation.walkNear(orbit.target) { r.orbit = nil }
        else { notice("Move closer to an open street") }
    }

    private func toggleMenu() {
        guard let renderer else { return }
        if renderer.cellar.writing { return }
        if places?.isHidden == false { back(); return }
        releaseControls()
        caption.hide()
        options.isHidden.toggle()
        if map?.isHidden == false { map?.browsing = !options.isHidden }
        if !options.isHidden { refreshMenu(start:true) }
        bindBrowsing()
    }

    private func refreshMenu(start: Bool = false) {
        guard let renderer else { return }
        options.refresh(renderer,gamepad:!usingRemote,flight:flight,map:map,opening:!opening.isHidden,booked:booked,start:start)
    }

    private func leaveCab() {
        guard let renderer, renderer.traffic.busy else { return }
        let nav = renderer.navigation
        if let p = renderer.traffic.leave() { nav.ride(position: p, yaw: nav.yaw, pitch: 0) }
        booked = false
    }

    private func useDoor(_ r: Renderer) {
        releaseControls()
        r.cellar.use(r.navigation)
        guard r.cellar.writing else { return }
        controllerUserInteractionEnabled = true
        let writer = UIHostingController(rootView:VStack {
            Spacer()
            CellarWriter(cellar:r.cellar) { [weak self] in self?.closeWriter() }
        })
        writer.view.backgroundColor = .clear
        writer.modalPresentationStyle = .overFullScreen
        present(writer, animated:false)
    }

    private func closeWriter() {
        renderer?.cellar.stand()
        dismiss(animated:false)
        controllerUserInteractionEnabled = usingRemote
        releaseControls()
    }

    private func leaveVehicle() {
        guard let renderer else { return }
        renderer.cellar.leave(renderer.navigation)
        renderer.canal.automatic()
        renderer.airship.start(.off)
        renderer.orbit = nil
        renderer.motor.stop()
        renderer.rail.leave()
        leaveCab()
        flight.reset()
    }

    private func boardMayfly(_ r: Renderer, moored: Bool) {
        if r.rail.riding { notice("Alight at a station first"); return }
        leaveVehicle()
        r.airship.start(.mayfly,moored:moored)
        notice("HMA No. 1 Mayfly",r.airship.status)
    }

    private func leaveMayfly(_ r: Renderer) {
        leaveVehicle()
        if let berth = r.navigation.places.firstIndex(where:{ $0.anchor == "hma-no-1-mayfly" }) {
            r.navigation.visit(berth)
        }
        if r.navigation.flying && !r.navigation.walkNear(r.navigation.position) { r.orbit = Orbit(r.navigation) }
    }

    private func land(_ r: Renderer) {
        let nav = r.navigation
        if flight.landing { flight.cancel(); return }
        if nav.clearance >= 0.08 {
            if flight.land(nav) { releasingMapStick = gamepad != nil }
            else { notice("No clear landing site nearby") }
            return
        }
        guard nav.canLand() else { notice("Find clear ground to step off"); return }
        nav.flying = false
        guard !nav.flying else { notice("Find clear ground to step off"); return }
        flight.reset()
        r.airship.start(.off)
        caption.show(nav,gamepad:!usingRemote,arrival:false)
    }

    private func selectOption() {
        guard let r = renderer else { return }
        let nav = r.navigation
        let item = options.selected
        switch item {
        case .time, .weather, .aurora, .sound, .music, .graphics, .trains, .memory, .survey, .contours, .plots, .fast,
             .custom, .day, .clock, .season, .bearing, .altitude, .clouds, .haze, .precipitation, .intensity:
            options.change(1, in: r)
            refreshMenu()
            return
        default: toggleMenu()
        }
        if !opening.isHidden {
            opening.isHidden = true
            r.restartClock()
            clock?.isPaused = false
            bindBrowsing()
        }
        if map?.isHidden == false {
            switch item {
            case .find: findPlace()
            case .locate: map?.locate()
            case .crosshair: confirmMap(atCrosshair:true)
            case .top,.walkHere,.driveHere: confirmMap(atCrosshair:true,choice:item)
            case .route: usualRoute()
            default: break
            }
            return
        }
        switch item {
        case .home: showOpening()
        case .resume: break
        case .orbit:
            if r.orbit != nil { walk() }
            else { leaveVehicle(); r.orbit = Orbit(nav); orbitHelp() }
        case .north:
            if let orbit = r.orbit { orbit.north() }
            else {
                r.airship.faceNorth()
                nav.move(forward:0,right:0,up:0,yaw:surveyNorth-nav.yaw,pitch:0)
            }
        case .top:
            if r.orbit == nil { leaveVehicle(); r.orbit = Orbit(nav) }
            if r.survey.opacity == 0 { r.survey.opacity = 0.65 }
            r.orbit?.north(top:true)
            orbitHelp()
        case .view: changeView()
        case .route: usualRoute()
        case .guide: toggleMap(.fly)
        case .skip: r.rail.skip()
        case .whistle: r.rail.whistle()
        case .other: r.rail.other()
        case .connect: r.rail.change()
        case .upper,.lower,.fill,.empty:
            if let action = Choice.gear.firstIndex(of:item) { r.canal.use(action) }
        case .nextBoat: r.canal.nextBoat()
        case .drive:
            if r.motor.active { if !r.motor.alight() { notice("Find clear ground to get out") } }
            else { toggleMap(.startDrive) }
        case .map: toggleMap()
        case .places: togglePlaces(visit: false)
        case .station:
            if r.rail.riding {
                if r.rail.canAlight { r.rail.alight() }
                else { notice("Wait for the next station") }
            } else if let index = nav.places.firstIndex(where: { $0.anchor == "oxford-station" }) {
                leaveVehicle()
                nav.visit(index)
                caption.show(nav, gamepad: !usingRemote)
            }
        case .aircraft:
            r.cellar.leave(nav)
            if r.rail.riding { notice("Alight at a station first"); return }
            if r.airship.mode == .mayfly { leaveMayfly(r) }
            leaveCab()
            if r.motor.active { notice("Get out before taking off"); return }
            if r.airship.mode == .screw { land(r); return }
            guard nav.takeOff(near:r.orbit?.target) else { notice("Find open ground to take off"); return }
            r.orbit = nil
            flight.reset()
            r.airship.start(.screw)
            caption.show(nav, gamepad: !usingRemote, arrival: false)
        case .tour:
            if r.airship.mode == .mayfly { leaveMayfly(r); return }
            boardMayfly(r,moored:false)
        case .gondola: boardMayfly(r,moored:true)
        case .circuit:
            if r.airship.mode == .mayfly { r.airship.toggleTour() }
            else { boardMayfly(r,moored:false) }
        case .cab:
            if r.cellar.below { notice("Return to the market to hail a cab"); return }
            if r.traffic.busy { leaveCab(); return }
            if r.motor.active || nav.flying || r.rail.riding || r.airship.mode != .off { notice("Hail a cab on foot"); return }
            if r.traffic.hail(nav.position, yaw: nav.yaw, kind: options.cab) {
                booked = false
                toggleMap(.hire)
            } else { notice("No cab in reach", "Try a main street or a cab rank") }
        default: break
        }
    }

    private func notice(_ text: String, _ help: String = "") { caption.message(text, help) }

    private func back() {
        guard let renderer else { return }
        if !options.isHidden { toggleMenu() }
        else if map?.isHidden == false { toggleMap() }
        else if places?.isHidden == false { togglePlaces(visit: false) }
        else if !opening.isHidden { opening.isHidden = true; renderer.restartClock(); clock?.isPaused = false; bindBrowsing() }
        else if renderer.cellar.writing { closeWriter() }
        else if renderer.cellar.below { renderer.cellar.leave(renderer.navigation) }
        else if renderer.workingLock?.manual == true { renderer.canal.automatic() }
        else if renderer.motor.active {
            if renderer.motor.travelling { renderer.motor.takeOver() }
            else if !renderer.motor.alight() { notice("Find clear ground to get out") }
        }
        else if renderer.orbit != nil { showOpening() }
        else if renderer.traffic.busy { leaveCab() }
        else if renderer.airship.mode == .mayfly { leaveMayfly(renderer) }
        else if renderer.airship.mode == .screw { land(renderer) }
        else if renderer.rail.riding {
            if renderer.rail.canAlight { renderer.rail.alight() }
            else { notice("Wait for the next station") }
        }
    }

    private func accept() {
        guard let r = renderer else { return }
        if !options.isHidden { selectOption() }
        else if !opening.isHidden { chooseEntry() }
        else if map?.isHidden == false { confirmMap() }
        else if places?.isHidden == false { togglePlaces(visit: true) }
        else if r.cellar.writing { return }
        else if r.door != nil { useDoor(r) }
        else if r.workingLock != nil { r.operateLock() }
        else if r.nearMayfly && !r.motor.nearby { boardMayfly(r,moored:true) }
        else if r.orbit != nil { walk() }
        else if r.motor.active { toggleMap() }
        else if r.airship.mode == .screw { toggleMap(.fly) }
        else if r.airship.mode == .mayfly { r.airship.toggle() }
        else if r.traffic.busy {
            if !booked && !r.traffic.riding { toggleMap(.hire) }
            else if r.traffic.state == "arrived" { leaveCab() }
            else if r.traffic.riding { r.traffic.toggle() }
        } else if r.rail.status != nil && r.airship.mode == .off { r.rail.action() }
        else if r.motor.nearby { r.motor.board() }
        else { togglePlaces(visit: false) }
    }

    private func secondary() {
        guard let r = renderer, options.isHidden else { return }
        if map?.isHidden == false { toggleMenu(); return }
        if !opening.isHidden { return }
        if r.cellar.writing { return }
        if !overlayOpen, r.workingLock != nil { r.canal.nextBoat(); return }
        if !overlayOpen, r.airship.mode == .mayfly { r.airship.toggleTour(); return }
        if !overlayOpen, r.nearMayfly { boardMayfly(r,moored:false); return }
        if r.motor.active { r.motor.toggle(); return }
        if r.rail.riding {
            if !r.rail.connection.isEmpty { r.rail.change() }
            else if r.rail.secondary != nil { r.rail.other() }
            else { r.rail.toggle() }
            return
        }
        if booking || (r.traffic.busy && !booked && !r.traffic.riding) {
            usualRoute()
        } else if places?.isHidden == true && (r.traffic.riding || r.rail.riding || r.airship.mode != .off) {
            changeView()
        }
    }

    private func usualRoute() {
        guard let r = renderer, !booked, r.traffic.busy, !r.traffic.riding else { return }
        guard r.traffic.bookRoute() else {
            if map?.isHidden == false { map?.unavailable("No usual round here. Choose a stop.") }
            else { notice("Choose a stop for the coachman") }
            return
        }
        booked = true
        if booking { togglePlaces(visit:false) }
        if map?.isHidden == false { toggleMap() }
    }

    private func changeView() {
        guard let r = renderer else { return }
        if r.motor.active { r.motor.toggle() }
        else if r.traffic.riding { r.traffic.toggle() }
        else if r.airship.mode != .off { r.airship.toggle() }
        else if r.rail.status != nil { r.rail.toggle() }
        else { r.atmosphere.hour = (r.atmosphere.hour+1)%Atmosphere.times.count }
    }

    private func toggleMap(_ action: Map.Action? = nil) {
        guard let renderer, !renderer.cellar.writing, let map, places?.isHidden == true else { return }
        if !options.isHidden { toggleMenu() }
        releaseControls()
        if !opening.isHidden { opening.isHidden = true; bindBrowsing() }
        if map.isHidden {
            clock?.isPaused = true
            renderer.sound.pause()
            caption.hide()
            let choosingFare = renderer.traffic.busy && !booked && !renderer.traffic.riding
            map.action = action ?? (renderer.motor.active ? .chauffeur : choosingFare ? .hire :
                                    renderer.airship.mode == .screw ? .fly : .visit)
            map.chauffeur = map.action == .chauffeur ? renderer.motor : nil
            map.coachman = map.action == .hire ? renderer.traffic : nil
            map.open(railway:map.action == .visit && renderer.rail.status != nil)
        } else {
            map.close()
            renderer.restartClock()
            clock?.isPaused = false
        }
    }

    private func findPlace() {
        guard let map, let r = renderer else { return }
        releaseControls()
        map.browsing = true
        controllerUserInteractionEnabled = true
        let finder = PlaceFinder(places:r.navigation.places,aliases:map.atlas.aliases) { [weak self] index in
            guard let self else { return }
            self.dismiss(animated:false) {
                if let index { self.map?.focus(index) }
                self.map?.browsing = false
                self.controllerUserInteractionEnabled = self.usingRemote
                self.controllerChanged()
                self.releaseControls()
            }
        }
        let search = UIHostingController(rootView:finder)
        search.modalPresentationStyle = .overFullScreen
        search.view.backgroundColor = .clear
        present(search,animated:false)
    }

    private func confirmMap(atCrosshair: Bool = false, choice: Choice? = nil) {
        guard let map, !map.isHidden, let r = renderer else { return }
        let nav = r.navigation
        guard let place = atCrosshair ? map.centrePlace : nav.places[map.selection] else {
            map.unavailable("Move the crosshair inside the survey.")
            return
        }
        let point = SIMD2(place.x,place.z)
        switch choice == .driveHere ? Map.Action.startDrive : map.action {
        case .hire:
            guard r.traffic.book(place) else {
                map.unavailable("No cab route here. Choose another stop.")
                return
            }
            booked = true
        case .chauffeur:
            let plan = atCrosshair ? r.motor.plan(to:point) : map.proposed ?? r.motor.plan(to:point)
            guard r.motor.book(plan) else {
                map.unavailable("No road route here. Choose another stop.")
                return
            }
        case .startDrive:
            guard r.motor.start(options.vehicle, at:place) else {
                map.unavailable("No open road nearby. Choose another start.")
                return
            }
            r.cellar.leave(nav)
            r.rail.leave()
            leaveCab()
            r.orbit = nil
            r.airship.start(.off)
            flight.reset()
        case .fly:
            guard flight.travel(to:place,renderer:r) else {
                map.unavailable("No flight path to this spot. Choose another destination.")
                return
            }
            releasingMapStick = gamepad != nil
        case .visit:
            if atCrosshair && !flight.reachable(place,nav) {
                map.unavailable("Choose a point inside the modelled area.")
                return
            }
            if choice == .walkHere {
                guard nav.walkAt(point,heading:place.heading,leaving:leaveVehicle) else {
                    map.unavailable("No clear ground nearby. Choose another spot.")
                    return
                }
                caption.show(nav,gamepad:!usingRemote,arrival:false)
            } else if atCrosshair {
                leaveVehicle()
                nav.jumpToMap(point)
                if choice == .top {
                    r.orbit = Orbit(nav)
                    orbitHelp()
                } else {
                    r.airship.start(.screw)
                    caption.show(nav,gamepad:!usingRemote,arrival:false)
                }
            } else {
                leaveVehicle()
                map.visit()
                if nav.flying { r.orbit = Orbit(nav); orbitHelp() }
                else { caption.show(nav, gamepad: !usingRemote) }
            }
        }
        toggleMap()
    }

    private func togglePlaces(visit: Bool) {
        guard let places, let r = renderer else { return }
        let nav = r.navigation
        releaseControls()
        if places.isHidden {
            clock?.isPaused = true
            r.sound.pause()
            caption.hide()
            booking = r.traffic.busy && !booked && !r.traffic.riding
            places.open(nav, gamepad: !usingRemote)
            if booking { places.destination() }
        } else {
            if visit && booking {
                guard r.traffic.book(nav.places[places.selection]) else { places.destination(unavailable: true); return }
                booked = true
            } else if visit {
                leaveVehicle()
                nav.visit(places.selection)
                if nav.flying { r.orbit = Orbit(nav); orbitHelp() }
                else { caption.show(nav, gamepad: !usingRemote) }
            }
            booking = false
            places.isHidden = true
            r.restartClock()
            clock?.isPaused = false
        }
        bindBrowsing()
    }

    private func travelStatus(_ r: Renderer) {
        if overlayOpen { banner.isHidden = true; return }
        let now = CACurrentMediaTime()
        guard now >= nextStatus else { return }
        nextStatus = now + 0.08
        let choose = usingRemote ? "Select" : "A"
        let leave = usingRemote ? "Back" : "B"
        let tools = usingRemote ? "Play/Pause" : "Y"
        var text: String?
        if let lock = r.workingLock {
            let action = lock.manual ? lock.next.map { lock.label($0) } ?? (lock.canSkip ? "Next boat" : "") : "Work lock"
            text = lock.status
            if !action.isEmpty { text! += (usingRemote ? "    Select   " : "    A   ")+action }
            if lock.manual { text! += "    \(tools)   Lock gear    \(leave)   Auto" }
            else if lock.canSkip && usingRemote { text! += "    Play/Pause   Next boat" }
            if lock.canSkip && !lock.manual && !usingRemote { text! += "    X   Next boat" }
        } else if let prompt = r.door {
            text = (usingRemote ? "Select   " : "A   ")+prompt
        } else if r.cellar.below {
            text = nil
        } else if r.motor.active {
            if r.motor.travelling {
                text = r.motor.status + (usingRemote ? "    Select   Change stop    Play/Pause   View    Back   Take over"
                    : "    X   View    LB   Change stop    B   Take over")
            } else {
                text = r.motor.status + (usingRemote ? "    ↑↓   Pedals    ←→   Steer    Hold Select   Brake    Select   Chauffeur    Play/Pause   View    Back   Get out"
                    : "    RT   Gas    LT   Brake / reverse    A   Handbrake    X   View    LB   Chauffeur    B   Get out")
            }
        } else if r.airship.mode == .screw {
            let grounded = r.navigation.clearance < 0.08
            let status = flight.travelling ? "Guided flight · \(Int(flight.remaining)) m left" :
                flight.landing ? "Landing" : grounded ? "Grounded" : "Flying · \(Int(r.navigation.clearance)) m"
            let action = flight.landing ? "Take over" : grounded ? "Step off" : "Land"
            let view = usingRemote ? "Play/Pause   View & zoom" : "LB   View    Y   Zoom & north"
            text = "\(status)    \(choose)   Fly to…    \(view)    \(leave)   \(action)"
        } else if r.airship.mode == .mayfly {
            let view = r.airship.inside ? "Outside" : "Gondola"
            let trip = usingRemote ? "Play/Pause   Tour controls" : "X   " + r.airship.tourAction
            text = "\(r.airship.status)    \(choose)   \(view)    \(trip)    \(leave)   Alight"
        } else if r.nearMayfly && !r.motor.nearby {
            let trip = usingRemote ? "Play/Pause   Tour controls" : "X   Imagined flight"
            text = "Mayfly · Moored    \(choose)   Board gondola    \(trip)"
        } else if r.traffic.busy {
            let cab = r.traffic
            let length = cab.distanceLeft.isFinite ? max(0,Int(cab.distanceLeft)) : 0
            switch cab.state {
            case "arrived": text = "Arrived      \(leave)   Alight"
            case "riding": text = "Carriage     \(length) m remaining      \(choose)   View      \(leave)   Alight"
            default:
                let usual = usingRemote ? tools : "X"
                let action = booked ? "\(leave)   Cancel" : "\(choose)   Destination      \(usual)   Usual round      \(leave)   Cancel"
                text = (cab.state == "coming" ? "Cab approaching     \(length) m" : "Cab waiting") + "      " + action
            }
        } else if r.orbit == nil, let line = r.rail.status {
            text = line
            if let prompt = r.rail.prompt { text! += "    \(choose)   " + prompt }
            if usingRemote && (r.rail.riding || !r.rail.services.isEmpty) {
                text! += r.rail.riding ? "    Play/Pause   View & train controls" : "    Play/Pause   Service & skip"
            } else if !usingRemote && (r.rail.riding || !r.rail.services.isEmpty) {
                text! += r.rail.riding ? "    LB   View    R3   \(r.rail.callLabel)" : "    LB   Service"
                if !r.rail.next.isEmpty || !r.rail.services.isEmpty { text! += "    RB   Skip" }
                if !r.rail.connection.isEmpty { text! += "    X   Change for "+r.rail.connection }
                else if let action = r.rail.secondary { text! += "    X   "+action }
                if r.rail.riding { text! += "    Y   Train controls" }
            }
            if r.rail.canAlight { text! += "    \(leave)   Alight" }
        } else if r.orbit == nil && r.motor.nearby {
            text = "\(choose)   Drive \(r.motor.spec.make)"
        }
        if banner.text != text { banner.text = text }
        banner.isHidden = text == nil || overlayOpen
    }

    @objc private func controllerChanged() {
        guard presentedViewController == nil else { return }
        // The controller that launched the app can be a Siri Remote. Keep
        // the physical sticks bound even when the remote takes focus.
        let connected = GCController.controllers().compactMap { $0.physicalInputProfile as? GCExtendedGamepad }
        let current = GCController.current?.physicalInputProfile
        let pad = connected.first { $0 === current } ?? connected.first { $0 is GCXboxGamepad } ?? connected.first
        // Controllers can expose multiple profiles. Only the actual remote
        // should send pan/arrow events through UIKit instead of stick input.
        let remote = pad == nil
        guard gamepad !== pad || usingRemote != remote || controllerUserInteractionEnabled != remote else { return }
        releaseControls()
        usingRemote = remote
        controllerUserInteractionEnabled = remote
        if !options.isHidden { refreshMenu() }
        if let nav = renderer?.navigation, view.window != nil {
            if places?.isHidden == true { caption.show(nav, gamepad: !remote, arrival: false) }
            else {
                places?.showHelp(nav, gamepad: !remote)
                if booking { places?.destination() }
            }
        }
        guard gamepad !== pad else { return }
        gamepad?.buttonA.pressedChangedHandler = nil
        gamepad?.buttonB.pressedChangedHandler = nil
        gamepad?.buttonX.pressedChangedHandler = nil
        gamepad?.buttonY.pressedChangedHandler = nil
        gamepad?.buttonMenu.pressedChangedHandler = nil
        gamepad?.rightThumbstickButton?.pressedChangedHandler = nil
        gamepad?.buttonOptions?.pressedChangedHandler = nil
        gamepad?.leftShoulder.pressedChangedHandler = nil
        gamepad?.rightShoulder.pressedChangedHandler = nil
        gamepad?.dpad.valueChangedHandler = nil
        gamepad?.leftThumbstick.valueChangedHandler = nil
        gamepad = pad
        renderer?.motor.releaseControls()
        if map?.isHidden == false { map?.trackController() }
        guard let pad else { return }
        pad.controller?.handlerQueue = .main
        pad.buttonA.pressedChangedHandler = { [weak self] _, _, pressed in
            guard let self, pressed, self.presentedViewController == nil, self.overlayOpen || self.renderer?.motor.active != true else { return }
            self.accept()
        }
        pad.buttonB.pressedChangedHandler = { [weak self] _, _, pressed in if pressed && self?.presentedViewController == nil { self?.back() } }
        pad.buttonX.pressedChangedHandler = { [weak self] _, _, pressed in if pressed && self?.presentedViewController == nil { self?.secondary() } }
        pad.buttonY.pressedChangedHandler = { [weak self] _, _, pressed in if pressed && self?.presentedViewController == nil { self?.toggleMenu() } }
        pad.buttonMenu.pressedChangedHandler = { [weak self] _, _, pressed in if pressed && self?.presentedViewController == nil { self?.toggleMap() } }
        pad.buttonOptions?.pressedChangedHandler = pad.buttonY.pressedChangedHandler
        pad.rightThumbstickButton?.pressedChangedHandler = { [weak self] _,_,pressed in
            if let self, pressed && !self.overlayOpen { self.renderer?.rail.whistle() }
        }
        bindBrowsing()
        for (button, key) in [(pad.leftShoulder, UIPress.PressType.pageUp), (pad.rightShoulder, .pageDown)] {
            button.pressedChangedHandler = { [weak self] _, _, pressed in
                guard let self, self.presentedViewController == nil, let renderer = self.renderer, self.options.isHidden, self.opening.isHidden else { return }
                if self.map?.isHidden == false {
                    if pressed && key == .pageDown { self.map?.toggleSurvey() }
                    if pressed && key == .pageUp {
                        self.confirmMap(atCrosshair:true)
                    }
                } else if self.places?.isHidden == false {
                    if pressed { self.browse(key) }
                    else if self.direction == key { self.releaseControls() }
                } else if pressed {
                    if key == .pageUp && renderer.motor.active { self.accept() }
                    else if key == .pageUp { self.changeView() }
                    else if renderer.rail.status != nil && !renderer.traffic.busy && renderer.airship.mode == .off && renderer.orbit == nil && !renderer.motor.active { renderer.rail.skip() }
                }
            }
        }
    }

    private func bindBrowsing() {
        guard let pad = gamepad else { return }
        // Places pauses Metal, so handle browsing via events only while
        // the list is open. In the world both sticks are polled each frame.
        guard places?.isHidden == false || !options.isHidden || !opening.isHidden else {
            pad.dpad.valueChangedHandler = nil
            pad.leftThumbstick.valueChangedHandler = nil
            return
        }
        pad.dpad.valueChangedHandler = { [weak self] _, _, _ in
            guard let self, let pad = self.gamepad, self.places?.isHidden == false || !self.options.isHidden || !self.opening.isHidden else { return }
            let axis = pad.dpad.xAxis.value != 0 || pad.dpad.yAxis.value != 0 ? pad.dpad : pad.leftThumbstick
            let x = axis.xAxis.value, y = axis.yAxis.value
            if max(abs(x), abs(y)) < 0.32, !pad.leftShoulder.isPressed, !pad.rightShoulder.isPressed {
                self.releaseControls()
            }
            if max(abs(x), abs(y)) > 0.65 {
                self.browse(abs(x) > abs(y) ? (x > 0 ? .rightArrow : .leftArrow) : (y > 0 ? .upArrow : .downArrow))
            }
        }
        pad.leftThumbstick.valueChangedHandler = pad.dpad.valueChangedHandler
    }

    private func browseOnce(_ key: UIPress.PressType) {
        guard let renderer else { return }
        if !options.isHidden {
            let delta = key == .leftArrow || key == .upArrow ? -1 : 1
            if key == .upArrow || key == .downArrow { options.move(delta) }
            else { options.change(delta, in: renderer,map:map) }
            refreshMenu()
        } else if !opening.isHidden {
            opening.move(key == .upArrow || key == .leftArrow ? -1 : 1)
        } else if map?.isHidden == false {
            map?.move(x: key == .leftArrow ? -1 : key == .rightArrow ? 1 : 0,
                      y: key == .upArrow ? 1 : key == .downArrow ? -1 : 0, zoom: 0, dt: 0.08)
        } else {
            places?.browse(key)
            if booking { places?.destination() }
        }
    }

    private func browse(_ key: UIPress.PressType) {
        guard direction != key else { return }
        releaseControls()
        direction = key
        browseOnce(key)
        let timer = Timer.scheduledTimer(withTimeInterval: options.isHidden ? 0.095 : 0.20, repeats: true) { [weak self] _ in
            self?.browseOnce(key)
        }
        timer.fireDate = Date(timeIntervalSinceNow: 0.4)
        repeatKey = timer
    }

    private func step(_ dt: Float) {
        guard let renderer else { return }
        if renderer.workingLock == nil { renderer.canal.automatic() }
        if let map { instruments.update(renderer,map:map,visible:!overlayOpen) }
        travelStatus(renderer)
        guard !renderer.cellar.writing, !overlayOpen else { return }
        let nav = renderer.navigation
        let pad = gamepad
        func stick(_ input: GCControllerDirectionPad?) -> SIMD2<Float> {
            guard let input else { return .zero }
            let v = SIMD2(input.xAxis.value, input.yAxis.value)
            let magnitude = simd_length(v)
            let deadZone: Float = 0.16
            guard magnitude > deadZone else { return .zero }
            return v * ((min(magnitude, 1) - deadZone) / ((1 - deadZone) * magnitude))
        }
        func down(_ key: UIPress.PressType) -> Float { held.contains(key) ? 1 : 0 }
        let left = stick(pad?.leftThumbstick)
        let right = stick(pad?.rightThumbstick)
        let fast = options.fast || pad?.rightShoulder.isPressed == true
        let arrows = SIMD2((pad?.dpad.xAxis.value ?? 0) + down(.rightArrow) - down(.leftArrow),
                           (pad?.dpad.yAxis.value ?? 0) + down(.upArrow) - down(.downArrow))
        let heldCentre = centreDown.map { CACurrentMediaTime() - $0 >= 0.42 } ?? false
        if renderer.motor.active {
            renderer.motor.control(pad,axes:arrows,brake:heldCentre,dt:dt)
            return
        }
        if let orbit = renderer.orbit {
            if left != .zero { orbit.drag(left*dt,pan:true) }
            let look = right+arrows
            if look != .zero { orbit.drag(look*dt*0.31,pan:false) }
            let zoom = (pad?.leftTrigger.value ?? 0)-(pad?.rightTrigger.value ?? 0)
            if zoom != 0 { orbit.zoom(exp(zoom*dt*1.5),at:.zero) }
            return
        }
        if renderer.airship.mode == .screw {
            // The same stick pans the map and can cancel a guided leg.
            // Finish the original gesture before arming manual takeover.
            if releasingMapStick && flight.landing && (left != .zero || arrows != .zero) {
                flight.step(dt,renderer:renderer,steering:0,lift:0,motion:.zero,tilt:0,fast:false)
                return
            }
            releasingMapStick = false
            // Same two sticks, gain, damping and low-speed takeoff as flight.js.
            let turnInput = simd_clamp(left.x + arrows.x,-1,1)
            let lift = simd_clamp(left.y + (usingRemote ? arrows.y : 0),-1,1)
            var motion = right
            if flight.travelling && motion != .zero {
                renderer.airship.drag(right.x*dt*360,right.y*dt*280)
                motion = .zero
            }
            if heldCentre { motion.y = 1 }
            let tilt = (pad?.rightTrigger.value ?? 0) - (pad?.leftTrigger.value ?? 0)
            flight.step(dt,renderer: renderer,steering: turnInput,lift: lift,motion: motion,
                        tilt: tilt+arrows.y*(usingRemote ? 0 : 1),fast: fast)
            return
        }
        let yaw = simd_clamp(right.x+arrows.x,-1,1)*1.6*dt
        let passenger = renderer.traffic.riding || renderer.airship.mode == .mayfly
        let tilt = simd_clamp(right.y+(passenger ? arrows.y : 0),-1,1)*dt*1.6
        let move = SIMD2(left.x,heldCentre ? 1 : left.y+arrows.y)
        let stride = dt*(fast ? 6.5 : 2.6)/max(1,simd_length(move))
        guard move != .zero || yaw != 0 || tilt != 0 else { return }
        if renderer.cellar.below {
            renderer.cellar.move(forward:move.y*stride,right:move.x*stride,yaw:yaw,pitch:tilt)
        } else if renderer.rail.riding {
            renderer.rail.move(forward: move.y*stride, right: move.x*stride, yaw: yaw, pitch: tilt)
        } else if passenger {
            nav.move(forward: 0, right: 0, up: 0, yaw: yaw, pitch: tilt)
        } else {
            nav.move(forward: move.y*stride, right: move.x*stride, up: 0, yaw: yaw, pitch: tilt)
        }
    }

    @objc private func pan(_ gesture: UIPanGestureRecognizer) {
        guard usingRemote, presentedViewController == nil, let r = renderer else { return }
        let delta = gesture.translation(in: view)
        let x = Float(delta.x), y = Float(delta.y)
        if !overlayOpen {
            if r.cellar.below { r.cellar.move(forward:0,right:0,yaw:x*0.0035,pitch:-y*0.0035) }
            else if let orbit = r.orbit { orbit.drag(SIMD2(x,y)/Float(view.bounds.height),pan:true) }
            else if r.motor.active { r.motor.drag(x,-y) }
            else if r.rail.riding { r.rail.move(forward:0,right:0,yaw:x*0.0035,pitch:-y*0.0035) }
            else if r.airship.mode == .screw { r.airship.drag(x,-y) }
            else { r.navigation.move(forward:0,right:0,up:0,yaw:x*0.0035,pitch:-y*0.0035) }
        } else if options.isHidden, let map, !map.isHidden {
            map.pan(CGSize(width:-delta.x,height:-delta.y))
        } else if abs(delta.y) > 45 {
            browseOnce(delta.y > 0 ? .downArrow : .upArrow)
        } else if abs(delta.x) > 75 {
            browseOnce(delta.x > 0 ? .rightArrow : .leftArrow)
        } else {
            return
        }
        gesture.setTranslation(.zero, in: view)
    }

    private var handlesBack: Bool {
        guard let r = renderer else { return false }
        return overlayOpen || r.cellar.below || r.workingLock?.manual == true || r.motor.active ||
               r.traffic.busy || r.rail.riding || r.airship.mode != .off || r.orbit != nil
    }

    override func pressesBegan(_ presses: Set<UIPress>, with event: UIPressesEvent?) {
        guard renderer != nil else { return super.pressesBegan(presses, with: event) }
        guard usingRemote else { return }
        for press in presses {
            let key = press.type
            switch key {
            case .upArrow, .downArrow, .leftArrow, .rightArrow:
                if !overlayOpen {
                    held.insert(key)
                } else {
                    browse(key)
                }
            case .select:
                centreDown = CACurrentMediaTime()
            case .playPause:
                break
            case .menu where handlesBack:
                break
            default:
                super.pressesBegan([press], with: event)
            }
        }
    }

    override func pressesEnded(_ presses: Set<UIPress>, with event: UIPressesEvent?) {
        guard renderer != nil else { return super.pressesEnded(presses, with: event) }
        guard usingRemote else { return }
        for press in presses {
            switch press.type {
            case .upArrow, .downArrow, .leftArrow, .rightArrow:
                held.remove(press.type)
                direction = nil
                repeatKey?.invalidate()
                repeatKey = nil
            case .select:
                if let start = centreDown {
                    let held = CACurrentMediaTime()-start >= 0.42
                    if held && options.isHidden && map?.isHidden == false { toggleMenu() }
                    else if overlayOpen || !held { accept() }
                }
                centreDown = nil
            case .playPause:
                if booking { usualRoute() }
                else if options.isHidden && map?.isHidden == false { map?.toggleSurvey() }
                else { toggleMenu() }
            case .menu where handlesBack:
                back()
            default:
                super.pressesEnded([press], with: event)
            }
        }
    }

    override func pressesCancelled(_ presses: Set<UIPress>, with event: UIPressesEvent?) {
        releaseControls()
        super.pressesCancelled(presses, with: event)
    }
}

// Give focus to the tvOS keyboard while searching. The chosen name
// centres the existing map, preserving its travel mode and route preview.
private struct PlaceFinder: View {
    private struct Result: Identifiable {
        let id: Int
        let name, key, alias: String
    }
    private let results: [Result]
    let finish: (Int?) -> Void
    @State private var query = ""

    private static func key(_ value: String) -> String {
        value.folding(options:[.caseInsensitive,.diacriticInsensitive],locale:Locale(identifier:"en_GB"))
            .filter { $0.isLetter || $0.isNumber }
    }

    init(places: [Place], aliases: [String:String], finish: @escaping (Int?) -> Void) {
        self.finish = finish
        results = places.indices.map { i in
            let name = places[i].name
            return Result(id:i,name:name,key:Self.key(name),alias:Self.key(aliases[name] ?? ""))
        }.sorted { $0.name.localizedStandardCompare($1.name) == .orderedAscending }
    }

    private var matches: [Result] {
        var q = Self.key(query)
        if q.isEmpty { return results }
        if q.hasPrefix("horsepath") { q.remove(at:q.index(q.startIndex,offsetBy:4)) }
        return results.filter { $0.key.contains(q) || $0.alias.contains(q) }
    }

    var body: some View {
        let rows = matches
        ZStack {
            Color.black.opacity(0.44).ignoresSafeArea()
            VStack(spacing:24) {
                HStack {
                    Text("Find a place").font(.custom("Baskerville",size:52)).foregroundStyle(Color(menuPaper))
                    Spacer()
                    Button("Back") { finish(nil) }
                }
                TextField("Place name",text:$query)
                if rows.isEmpty { Text("No places found").foregroundStyle(Color(gold)) }
                ScrollView {
                    LazyVStack(spacing:22) {
                        ForEach(rows) { row in
                            Button { finish(row.id) } label: {
                                Text(row.name).lineLimit(1).minimumScaleFactor(0.65)
                                    .frame(maxWidth:.infinity,alignment:.leading)
                            }
                        }
                    }.padding(24)
                }
            }.padding(48).frame(maxWidth:1080)
                .background(Color(menuInk),in:RoundedRectangle(cornerRadius:28))
        }.preferredColorScheme(.dark).onExitCommand { finish(nil) }
    }
}

// The same dark green, warm paper and gold used by the web viewer.
let menuInk = UIColor(red: 0.06, green: 0.13, blue: 0.12, alpha: 1)
let menuPaper = UIColor(red: 1, green: 0.97, blue: 0.9, alpha: 1)
let gold = UIColor(red: 0.96, green: 0.84, blue: 0.6, alpha: 1)

func label(_ size: CGFloat, title: Bool = false) -> UILabel {
    let text = UILabel()
    let font = UIFont.systemFont(ofSize: size, weight: title ? .regular : .medium)
    text.font = title ? UIFont(descriptor: font.fontDescriptor.withDesign(.serif)!, size: size) : font
    text.textColor = menuPaper
    text.adjustsFontSizeToFitWidth = true
    text.minimumScaleFactor = 0.65
    return text
}

private final class Caption: UIView {
    private let shade = CAGradientLayer()
    private let heading = label(72, title: true)
    private let hints = label(31)

    init() {
        super.init(frame: .zero)
        shade.colors = [menuInk.withAlphaComponent(0).cgColor, menuInk.withAlphaComponent(0.97).cgColor]
        layer.addSublayer(shade)
        addSubview(heading)
        addSubview(hints)
        hints.textColor = gold
    }

    required init?(coder: NSCoder) { fatalError() }

    override func layoutSubviews() {
        super.layoutSubviews()
        let safe = safeAreaLayoutGuide.layoutFrame.insetBy(dx: 25, dy: 23)
        shade.frame = CGRect(x: 0, y: bounds.height - 420, width: bounds.width, height: 420)
        heading.frame = CGRect(x: safe.minX, y: safe.maxY - 139, width: safe.width, height: 90)
        hints.frame = CGRect(x: safe.minX, y: safe.maxY - 42, width: safe.width, height: 42)
    }

    func show(_ nav: Navigation, gamepad: Bool, arrival: Bool = true, blocked: Bool = false) {
        hide()
        if blocked { heading.text = "Find open ground to land" }
        else if arrival { heading.text = nav.places[nav.selected].name }
        else { heading.text = nav.flying ? "In flight" : "On foot" }
        if gamepad {
            hints.text = nav.flying
                ? "Left stick   Lift & turn      Right stick   Move      Triggers   Tilt      RB   Boost      A   Fly to…      Y   Options"
                : "Left stick   Walk      Right stick   Look      RB   Run      A   Places      Menu   Map      Y   Options & flight"
        } else {
            hints.text = nav.flying
                ? "↑↓   Lift      ←→   Turn      Hold Select   Forward      Swipe   Look      Select   Fly to…"
                : "↑↓   Move       ←→   Turn       Swipe   Look       Play/Pause   Options       Select   Places"
        }
        alpha = 1
        UIView.animate(withDuration: 0.7, delay: arrival ? 8 : 4, options: [.curveEaseIn]) { self.alpha = 0 }
    }

    func message(_ text: String, _ help: String) {
        hide()
        heading.text = text
        hints.text = help
        alpha = 1
        UIView.animate(withDuration: 0.7, delay: 4, options: [.curveEaseIn]) { self.alpha = 0 }
    }

    func hide() {
        layer.removeAllAnimations()
        alpha = 0
    }
}

private final class Places: UIView {
    private let panel = UIView()
    private let title = label(58, title: true)
    private let letter = label(40)
    private let rows = (0..<9).map { _ in label(33) }
    private let highlight = UIView()
    private let footer = label(26)
    private let mode = label(60, title: true)
    private let help = label(32)
    private let order: [Int]
    private let names: [String]
    private var cursor = 0
    private var gamepad = false
    var selection: Int { order[cursor] }

    init(_ nav: Navigation) {
        let places = nav.places
        order = places.indices.sorted {
            places[$0].name.localizedStandardCompare(places[$1].name) == .orderedAscending
        }
        names = order.map { places[$0].name }
        super.init(frame: .zero)
        isHidden = true
        backgroundColor = menuInk.withAlphaComponent(0.69)
        addSubview(panel)
        addSubview(mode)
        addSubview(help)
        panel.addSubview(title)
        panel.addSubview(letter)
        panel.addSubview(highlight)
        panel.addSubview(footer)
        rows.forEach(panel.addSubview)
        panel.backgroundColor = menuInk
        panel.layer.cornerRadius = 28
        panel.layer.borderWidth = 1
        panel.layer.borderColor = gold.withAlphaComponent(0.45).cgColor
        title.text = "Places"
        letter.textColor = gold
        letter.textAlignment = .right
        footer.textAlignment = .center
        footer.textColor = gold
        highlight.backgroundColor = gold
        highlight.layer.cornerRadius = 14
        help.numberOfLines = 0
        mode.textColor = gold
    }

    required init?(coder: NSCoder) { fatalError() }

    override func layoutSubviews() {
        super.layoutSubviews()
        let safe = safeAreaLayoutGuide.layoutFrame
        let width = safe.width * 0.54
        panel.frame = CGRect(x: safe.maxX - width, y: safe.minY, width: width, height: safe.height)
        let left = safe.width - width - 70
        mode.frame = CGRect(x: safe.minX + 25, y: safe.midY - 248, width: left, height: 78)
        help.frame = CGRect(x: mode.frame.minX, y: safe.midY - 170, width: left, height: 425)
        title.frame = CGRect(x: 50, y: 24, width: width - 260, height: 80)
        letter.frame = CGRect(x: width - 210, y: 24, width: 160, height: 80)
        let stride = (safe.height - 220) / CGFloat(rows.count)
        for (i, row) in rows.enumerated() {
            row.frame = CGRect(x: 52, y: 125 + CGFloat(i) * stride, width: width - 104, height: stride)
        }
        footer.frame = CGRect(x: 35, y: safe.height - 73, width: width - 70, height: 50)
        highlight.frame = rows[focusedRow].frame.insetBy(dx: -24, dy: 3)
    }

    func open(_ nav: Navigation, gamepad: Bool) {
        cursor = order.firstIndex(of: nav.selected) ?? 0
        showHelp(nav, gamepad: gamepad)
        isHidden = false
        refresh()
    }

    func showHelp(_ nav: Navigation, gamepad: Bool) {
        self.gamepad = gamepad
        mode.text = nav.flying ? "In flight" : "On foot"
        title.text = "Places"
        if gamepad {
            footer.text = "↑↓  Browse     ←→  Letter     LB/RB  Page     A  Visit     B  Close"
            help.text = nav.flying
                ? "Left stick     Lift and turn\n\nRight stick     Move\n\nLT / RT     Camera tilt\n\nLB     Change view     RB     Boost\n\nY     Options and landing"
                : "Left stick     Walk\n\nRight stick     Look around\n\nRB     Run     LB     Time of day\n\nMenu     Map\n\nY     Weather, sound and travel"
        } else {
            footer.text = "↑↓  Browse      ←→  Letter      Select  Visit      Back  Close"
            help.text = "↑↓     Move\n\n←→     Turn\n\nSwipe to look around\n\nHold the centre to move forward\n\nPlay/Pause     Options"
        }
    }

    func destination(unavailable: Bool = false) {
        title.text = "Cab destination"
        mode.text = unavailable ? "No road to that stop" : "Where to?"
        let usual = gamepad ? "X" : "Play/Pause", wait = gamepad ? "B" : "Back"
        help.text = "Choose a place within reach of the road.\n\n\(usual)     Take the usual round\n\n\(wait)     Wait here"
        footer.text = gamepad ? "↑↓  Browse     ←→  Letter     LB/RB  Page     A  Book     B  Back"
                              : "↑↓  Browse     ←→  Letter     Select  Book     Back  Close"
    }

    func browse(_ key: UIPress.PressType) {
        let letter = names[cursor].prefix(1).uppercased()
        let jumpPage = key == .pageUp || key == .pageDown
        let backward = key == .upArrow || key == .leftArrow || key == .pageUp
        let step = (backward ? -1 : 1) * (jumpPage ? min(rows.count, names.count) : 1)
        let jump = key == .leftArrow || key == .rightArrow
        let start = cursor
        repeat {
            cursor = (cursor + step + names.count) % names.count
        } while jump && cursor != start && names[cursor].prefix(1).uppercased() == letter
        refresh()
    }

    private var firstRow: Int { max(0, min(cursor - rows.count / 2, names.count - rows.count)) }
    private var focusedRow: Int { cursor - firstRow }

    private func refresh() {
        letter.text = "‹   " + names[cursor].prefix(1).uppercased() + "   ›"
        for (i, row) in rows.enumerated() {
            let index = firstRow + i
            row.text = index < names.count ? names[index] : nil
            row.textColor = index == cursor ? menuInk : menuPaper
        }
        setNeedsLayout()
        UIAccessibility.post(notification: .announcement, argument: names[cursor])
    }
}
