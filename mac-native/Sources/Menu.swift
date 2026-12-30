import UIKit

enum Choice: String, CaseIterable {
    case time = "Time of day", weather = "Weather", aurora = "Northern Lights"
    case sound = "Sound", music = "Music", trains = "Train sounds", graphics = "Graphics"
    case memory = "Memory", survey = "OS map", contours = "Contours", plots = "Plot outlines"
    case aircraft = "Flying machine", tour = "Mayfly tour", cab = "Hail a cab"
    case gondola = "Board gondola", circuit = "Imagined flight"
    case station = "Oxford station", map = "Map", places = "Places"
    case drive = "Drive", orbit = "Orbit", home = "Main menu", resume = "Resume"
    case custom = "Override presets", clock = "Solar time", day = "Play day", season = "Sun path"
    case bearing = "Bearing from north", altitude = "Elevation", clouds = "Cloud cover", haze = "Haze"
    case precipitation = "Precipitation", intensity = "Intensity"
    case find = "Find a place", locate = "Show my position", zoom = "Zoom"
    case walkHere = "Walk here", crosshair = "Fly here", driveHere = "Drive here", top = "Top view"
    case north = "Face north", view = "Change view", route = "Take a drive", guide = "Fly to…"
    case fast = "Fast"
    case service = "Railway service", skip = "Next stop", whistle = "Whistle", other = "Train action", connect = "Change train"
    case upper = "Upper gate", lower = "Lower gate", fill = "Fill", empty = "Empty", nextBoat = "Next boat"
    static let gear: [Choice] = [.upper,.lower,.fill,.empty]
}

final class Menu: UIView {
    private let heading = label(53, title: true)
    private var items = Choice.allCases
    private let rows = Choice.allCases.map { _ in (label(31),label(30)) }
    private let cursor = UIView()
    private let hint = label(26)
    private var index = 0
    var selected: Choice { items[index] }
    private let panel = UIView()
    private var service = 0
    var vehicle = 0
    private(set) var fast = false
    private let cabs = ["","hansom","victoria","brougham","landau","wagonette"]
    var cab: String { cabs[service] }
    private let songs = ["","after-evensong","cherwell","first-snow","lamplight","port-meadow"]
    private let blends: [Float] = [0,0.25,0.5,0.65,0.85,1]
    private let speeds = [15,60,300,3600,86400]
    private let seasons = [23.44,0,-23.44]

    init() {
        super.init(frame: .zero)
        isHidden = true
        addSubview(panel)
        panel.layer.cornerRadius = 28
        panel.backgroundColor = menuInk.withAlphaComponent(0.96)
        panel.layer.borderWidth = 1
        panel.layer.borderColor = gold.withAlphaComponent(0.35).cgColor
        panel.addSubview(heading)
        panel.addSubview(hint)
        panel.addSubview(cursor)
        heading.text = "Oxford"
        hint.textAlignment = .center
        hint.textColor = gold
        cursor.backgroundColor = gold
        cursor.layer.cornerRadius = 12
        for (name, value) in rows {
            panel.addSubview(name)
            panel.addSubview(value)
            value.textAlignment = .right
        }
    }

    required init?(coder: NSCoder) { fatalError() }

    override func layoutSubviews() {
        super.layoutSubviews()
        let safe = safeAreaLayoutGuide.layoutFrame
        let width = safe.width * 0.47
        let height = min(safe.height,184+CGFloat(items.count)*68)
        panel.frame = CGRect(x: safe.maxX-width, y: safe.midY-height/2, width: width, height: height)
        heading.frame = CGRect(x: 50, y: 18, width: width-100, height: 72)
        hint.frame = CGRect(x: 26, y: height-72, width: width-52, height: 60)
        let count = min(items.count,max(1,Int((height-184)/48)))
        let step = (height-184)/CGFloat(count)
        let start = min(items.count-count,max(0,index-count/2))
        for (i,(name,value)) in rows.enumerated() {
            name.isHidden = i < start || i >= start+count || i >= items.count
            value.isHidden = name.isHidden
            let top = 102+step*CGFloat(i-start)
            name.frame = CGRect(x: 50, y: top, width: width*0.47-50, height: step)
            value.frame = CGRect(x: width*0.47, y: top, width: width*0.53-50, height: step)
            if i == index { cursor.frame = CGRect(x: 22, y: top+2, width: width-44, height: step-4) }
        }
    }

    func refresh(_ r: Renderer, gamepad: Bool, flight: Flight, map: Map?, opening: Bool, booked: Bool, start: Bool) {
        let now = CACurrentMediaTime()
        let keep = selected
        let air = r.atmosphere, sun = air.clock.angles(at:now)
        let sky: [Choice] = air.overridePresets ?
            [.custom,.clock,.day,.season,.bearing,.altitude,.clouds,.haze,.precipitation,.intensity] : [.time,.weather,.aurora,.custom]
        let atlas = map?.isHidden == false
        heading.text = atlas ? "Map" : "Oxford"
        items = []
        if atlas, let map {
            items = [.find,.zoom,.locate]
            switch map.action {
            case .visit: items += [.walkHere,.top,.crosshair,.driveHere]
            case .startDrive: items.append(.driveHere)
            case .hire: items += [.crosshair,.route]
            case .chauffeur,.fly: items.append(.crosshair)
            }
            items.append(.resume)
        } else {
            if !opening {
                if r.motor.active || r.traffic.riding || r.airship.mode != .off || r.rail.riding { items.append(.view) }
                if r.airship.mode == .mayfly { items.append(.circuit) }
                else if r.nearMayfly { items += [.gondola,.circuit] }
                if r.traffic.busy && !r.traffic.riding && !booked { items.append(.route) }
                if r.airship.mode == .screw { items += [.guide,.aircraft,.north,.zoom] }
                if r.orbit != nil { items += [.north,.zoom] }
                if r.rail.status != nil && r.airship.mode == .off && !r.motor.active && !r.traffic.busy && r.orbit == nil {
                    if !r.rail.riding && !r.rail.services.isEmpty { items.append(.service) }
                    if r.rail.secondary != nil { items.append(.other) }
                    if !r.rail.connection.isEmpty { items.append(.connect) }
                    if r.rail.riding { items.append(.whistle) }
                    if !r.rail.next.isEmpty || !r.rail.services.isEmpty { items.append(.skip) }
                }
                if let lock = r.workingLock {
                    if lock.manual { items += Choice.gear }
                    if lock.canSkip { items.append(.nextBoat) }
                }
                if r.airship.mode != .screw { items.append(.map) }
                if !r.motor.active && !r.traffic.riding && r.airship.mode != .mayfly && r.orbit == nil { items.append(.fast) }
            }
            items += sky + [.sound,.music,.trains,.graphics,.memory,.survey,.contours,.plots]
            if !r.cellar.below { items.append(.top) }
            if !items.contains(.aircraft) { items.append(.aircraft) }
            if !items.contains(.gondola) { items.append(.tour) }
            items += [.cab,.station]
            if opening { items.append(.map) }
            items += [.places,.drive,.orbit,.home,.resume]
        }
        index = start ? 0 : items.firstIndex(of:keep) ?? 0
        hint.text = gamepad ? "↑↓  Browse     ←→  Change     A  Select     B  Back" : "↑↓  Browse     ←→  Change     Select     Back"
        if selected == .zoom { hint.text = gamepad ? "←→  Zoom     A  Done" : "←→  Zoom     Select  Done" }
        for (i,(name,value)) in rows.prefix(items.count).enumerated() {
            let item = items[i]
            name.text = item.rawValue
            name.textColor = i == index ? menuInk : menuPaper
            value.textColor = i == index ? menuInk : gold
            var text = "›"
            switch item {
            case .time: text = Atmosphere.times[r.atmosphere.hour]
            case .weather: text = Atmosphere.skies[r.atmosphere.weather]
            case .aurora: text = r.atmosphere.aurora ? "On" : "Off"
            case .custom: text = air.overridePresets ? "On" : "Off"
            case .clock:
                let minutes = Int(air.clock.time(at:now))
                text = String(format:"%02d:%02d",minutes/60,minutes%60)
            case .day:
                text = air.clock.start == nil ? "Paused" : ["15 seconds","1 minute","5 minutes","1 hour","Real time"][speeds.firstIndex(of:air.clock.length)!]
            case .season: text = ["June","Equinox","December"][seasons.firstIndex(of:air.clock.declination)!]
            case .bearing: text = String(format:"%.1f°",sun.bearing)
            case .altitude: text = String(format:"%.1f°",sun.elevation)
            case .clouds: text = "\(Int((100*air.custom.cover).rounded()))%"
            case .haze: text = "\(Int((100*air.custom.haze).rounded()))%"
            case .precipitation: text = Atmosphere.skies[air.custom.type]
            case .intensity: text = "\(Int((100*air.custom.amount).rounded()))%"
            case .music: text = r.sound.music?.replacingOccurrences(of: "-", with: " ").capitalized ?? "Off"
            case .trains: text = r.sound.trainSounds ? "On" : "Off"
            case .graphics: text = r.graphics.name
            case .memory: text = ["Automatic","Compact","Full"][r.memory]
            case .survey: text = r.survey.opacity == 0 ? "Off" : "\(Int((100*r.survey.opacity).rounded()))%"
            case .contours: text = r.survey.contours ? "On" : "Off"
            case .plots: text = r.survey.plots ? "On" : "Off"
            case .orbit: if r.orbit != nil { name.text = "Walk" }
            case .drive:
                if r.motor.active { name.text = "Get out" }
                else { text = r.motor.vehicles[vehicle].make }
            case .sound: text = r.sound.enabled ? "On" : "Off"
            case .cab:
                if r.traffic.busy { name.text = r.traffic.riding ? "Leave carriage" : "Cancel cab" }
                else { text = cab.isEmpty ? "Any carriage" : cab.capitalized }
            case .aircraft:
                if r.airship.mode == .screw {
                    text = flight.landing ? "Take over" : r.navigation.clearance < 0.08 ? "Step off" : "Land"
                } else { text = "Take off" }
            case .tour: text = r.airship.mode == .mayfly ? "Leave" : "Board"
            case .circuit: name.text = r.airship.tourAction
            case .view where r.airship.mode == .mayfly: name.text = r.airship.inside ? "Outside" : "Gondola"
            case .station: if r.rail.riding { name.text = "Alight" }
            case .service: if r.rail.services.indices.contains(r.rail.selected) { text = r.rail.services[r.rail.selected] }
            case .whistle: name.text = r.rail.callLabel
            case .skip: name.text = r.rail.next.isEmpty ? "Next train" : r.rail.next
            case .fast: text = fast ? "On" : "Off"
            case .other: name.text = r.rail.secondary
            case .connect: name.text = "Change for " + r.rail.connection
            case .upper,.lower,.fill,.empty:
                if let lock = r.workingLock, let gear = Choice.gear.firstIndex(of:item) {
                    name.text = lock.label(gear) + (gear < 2 ? " gate" : " chamber")
                }
            case .crosshair: if map?.action == .hire || map?.action == .chauffeur { name.text = "Drive to crosshair" }
            case .driveHere: text = r.motor.vehicles[vehicle].make
            case .zoom: text = "−            +"
            case .top: if !atlas { name.text = "OS map top view" }
            case .resume: if atlas { name.text = "Back to map" }
            default: break
            }
            value.text = text == "›" || item == .aircraft || item == .tour ? text : "‹   " + text + "   ›"
        }
        setNeedsLayout()
    }

    func move(_ delta: Int) { index = (index + delta + items.count) % items.count }

    func change(_ delta: Int, in r: Renderer, map: Map? = nil) {
        func cycle(_ i: Int, _ n: Int) -> Int { (i+delta+n)%n }
        let now = CACurrentMediaTime()
        func change(_ value: Float) -> Float { min(1,max(0,value+Float(delta)*0.05)) }
        switch selected {
        case .fast: fast.toggle()
        case .custom:
            r.atmosphere.clock.pause(at:now)
            r.atmosphere.overridePresets.toggle()
        case .day:
            var clock = r.atmosphere.clock
            let i = clock.start == nil ? 0 : 1+speeds.firstIndex(of:clock.length)!
            let next = cycle(i,speeds.count+1)
            clock.pause(at:now)
            clock.manual = false
            if next>0 { clock.length = speeds[next-1]; clock.start = now }
            r.atmosphere.clock = clock
        case .clock:
            var clock = r.atmosphere.clock
            clock.pause(at:now)
            clock.manual = false
            clock.minutes = (clock.minutes+Double(15*delta)+1440).truncatingRemainder(dividingBy:1440)
            r.atmosphere.clock = clock
        case .season:
            let index = seasons.firstIndex(of:r.atmosphere.clock.declination)!
            r.atmosphere.clock.declination = seasons[cycle(index,seasons.count)]
            r.atmosphere.clock.manual = false
        case .bearing,.altitude:
            var clock = r.atmosphere.clock
            clock.pause(at:now)
            let sun = clock.angles(at:now)
            clock.manual = true
            clock.bearing = (sun.bearing+360+Double(selected == .bearing ? delta*5 : 0)).truncatingRemainder(dividingBy:360)
            clock.elevation = min(90,max(-90,sun.elevation+Double(selected == .altitude ? delta*2 : 0)))
            r.atmosphere.clock = clock
        case .clouds: r.atmosphere.custom.cover = change(r.atmosphere.custom.cover)
        case .haze: r.atmosphere.custom.haze = change(r.atmosphere.custom.haze)
        case .precipitation: r.atmosphere.custom.type = 4+cycle(r.atmosphere.custom.type-4,3)
        case .intensity:
            let amount = change(r.atmosphere.custom.amount)
            r.atmosphere.custom.setAmount(amount,at:now)
        case .time:
            r.atmosphere.hour = cycle(r.atmosphere.hour,Atmosphere.times.count)
            if r.atmosphere.hour != 5 { r.atmosphere.aurora = false }
        case .weather: r.atmosphere.weather = cycle(r.atmosphere.weather,Atmosphere.skies.count)
        case .aurora:
            r.atmosphere.aurora.toggle()
            if r.atmosphere.aurora {
                r.atmosphere.hour = 5
                if r.atmosphere.weather == 5 { r.atmosphere.weather = 0 }
            }
        case .drive,.driveHere: vehicle = cycle(vehicle,r.motor.vehicles.count)
        case .zoom:
            let factor: Float = delta > 0 ? 1.28 : 1/1.28
            if let map, !map.isHidden { map.zoom(factor) }
            else if let orbit = r.orbit { orbit.zoom(1/factor) }
            else { r.airship.zoom(1/factor) }
        case .service:
            if !r.rail.services.isEmpty { r.rail.choose(cycle(r.rail.selected,r.rail.services.count)) }
        case .trains: r.sound.trainSounds.toggle()
        case .graphics: r.graphics = Graphics(rawValue:cycle(r.graphics.rawValue,Graphics.allCases.count))!
        case .memory: r.memory = cycle(r.memory,3)
        case .survey: r.survey.opacity = blends[cycle(blends.firstIndex(of:r.survey.opacity) ?? 0,blends.count)]
        case .contours, .plots:
            if r.survey.opacity == 0 { r.survey.opacity = 0.65 }
            if selected == .contours { r.survey.contours.toggle() } else { r.survey.plots.toggle() }
        case .sound: r.sound.enabled.toggle()
        case .music:
            let track = songs[cycle(songs.firstIndex(of: r.sound.music ?? "") ?? 0,songs.count)]
            r.sound.music = track.isEmpty ? nil : track
            if !track.isEmpty { r.sound.enabled = true }
        case .cab: service = cycle(service,cabs.count)
        default: break
        }
    }
}

// Native remote focus follows the same five entries as the Mac menu.
final class Opening: UIView {
    private let art = UIImageView(image:UIImage(contentsOfFile:Bundle.main.path(forResource:"menu",ofType:"webp")!))
    private let shade = CAGradientLayer()
    private let title = label(134,title:true)
    private let pointer = label(48)
    private let actions = Entry.allCases.map { item -> UILabel in
        let row = label(54,title:true)
        row.text = item.rawValue
        return row
    }
    private var index = 0
    var selected: Entry { Entry.allCases[index] }

    init() {
        super.init(frame:.zero)
        isHidden = true
        art.contentMode = .scaleAspectFill
        art.clipsToBounds = true
        addSubview(art)
        shade.colors = [UIColor.black.withAlphaComponent(0.91).cgColor,UIColor.black.withAlphaComponent(0.56).cgColor,UIColor.clear.cgColor]
        shade.locations = [0,0.28,0.69]
        shade.startPoint = CGPoint(x:0,y:0.5)
        shade.endPoint = CGPoint(x:1,y:0.5)
        layer.addSublayer(shade)
        title.text = "OXFORD"
        pointer.text = "›"
        pointer.textColor = gold
        for row in [title,pointer]+actions { addSubview(row) }
    }
    required init?(coder:NSCoder) { fatalError() }
    func move(_ delta:Int) {
        index = (index+actions.count+delta)%actions.count
        setNeedsLayout()
    }
    override func layoutSubviews() {
        super.layoutSubviews()
        art.frame = bounds
        shade.frame = bounds
        let area = safeAreaLayoutGuide.layoutFrame
        let x = area.minX+12, h = area.height
        title.font = UIFont(name:"Baskerville",size:h*0.139) ?? title.font
        title.frame = CGRect(x:x,y:area.minY,width:area.width/2,height:h*0.23)
        for (i,row) in actions.enumerated() {
            let y = area.minY+h*(0.295+CGFloat(i)*0.085+(i==4 ? 0.07 : 0))
            row.frame = CGRect(x:x+54,y:y,width:area.width/3,height:h*0.081)
            row.font = UIFont(name:"Baskerville",size:h*0.054) ?? row.font
            row.textColor = i==index ? gold : menuPaper
            if i==index { pointer.frame = CGRect(x:x,y:y,width:45,height:row.frame.height) }
        }
    }
}
