import simd
import GameController
import ImageIO
#if os(macOS)
import AppKit
private typealias Ink = NSColor
private typealias Typeface = NSFont
typealias AtlasView = NSView
#else
import UIKit
private typealias Ink = UIColor
private typealias Typeface = UIFont
typealias AtlasView = UIView
#endif

private func drawImage(_ image: CGImage, _ rect: CGRect, _ g: CGContext, alpha: CGFloat = 1) {
    g.saveGState()
    g.setAlpha(alpha)
    g.translateBy(x: rect.minX, y: rect.maxY)
    g.scaleBy(x: 1, y: -1)
    g.draw(image, in: CGRect(origin: .zero, size: rect.size))
    g.restoreGState()
}

struct SurveySheet: Decodable {
    let key: String
    let x, y, width, height: CGFloat
    let start: UInt64
    let size: Int
    var rect: CGRect { CGRect(x: x, y: y, width: width, height: height) }

    // Both the atlas and the terrain projection read only this plate.
    func image(maxSide: Int) -> CGImage? {
        let url = Bundle.main.resourceURL!.appendingPathComponent("World/sheets.bin")
        guard let file = try? FileHandle(forReadingFrom:url) else { return nil }
        defer { try? file.close() }
        guard (try? file.seek(toOffset:start)) != nil,
              let data = try? file.read(upToCount:size),
              let source = CGImageSourceCreateWithData(data as CFData,nil) else { return nil }
        let options: [CFString:Any] = [
            kCGImageSourceCreateThumbnailFromImageAlways:true,
            kCGImageSourceThumbnailMaxPixelSize:maxSide, kCGImageSourceShouldCacheImmediately:true
        ]
        return CGImageSourceCreateThumbnailAtIndex(source,0,options as CFDictionary)
    }
}

struct SurveyAtlas: Decodable {
    let frame: SIMD4<Float>
    let icons: [String: Int]
    let aliases: [String: String]
    let stations: [String]
    let sheets: [SurveySheet]

    func grid(_ x: Float, _ z: Float) -> SIMD2<Float> {
        SIMD2(frame.x + frame.z * x + frame.w * z, frame.y - frame.w * x + frame.z * z)
    }

    func world(_ p: SIMD2<Float>) -> SIMD2<Float> {
        let x = p.x - frame.x, y = p.y - frame.y
        return SIMD2(frame.z * x - frame.w * y, frame.w * x + frame.z * y)
    }
}

private func paint(_ rgb: Int, _ opacity: CGFloat = 1) -> Ink {
    Ink(red: CGFloat(rgb >> 16) / 255, green: CGFloat(rgb >> 8 & 255) / 255,
            blue: CGFloat(rgb & 255) / 255, alpha: opacity)
}

private let ink = paint(0x163d36), paper = paint(0xfff3d3), rust = paint(0xa33e27)

struct Engraving: Decodable {
    let y,w,h: Int
    let title,caption: String?
}

final class Map: AtlasView {
    #if os(macOS)
    override var isFlipped: Bool { true }
    override var isOpaque: Bool { true }
    private func setNeedsDisplay() { needsDisplay = true }
    private var dragged: CGFloat = 0
    override func mouseDown(with event: NSEvent) {
        window?.makeFirstResponder(nil)
        dragged = 0
    }
    override func mouseDragged(with event: NSEvent) {
        dragged += abs(event.deltaX)+abs(event.deltaY)
        pan(CGSize(width:event.deltaX,height:event.deltaY))
    }
    override func mouseUp(with event: NSEvent) {
        if dragged < 4 { pick(convert(event.locationInWindow,from:nil)) }
    }
    override func scrollWheel(with e: NSEvent) {
        let amount = Float(e.scrollingDeltaY)*(e.hasPreciseScrollingDeltas ? 0.004 : 0.12)
        zoom(exp(simd_clamp(amount,-1,1)),at:convert(e.locationInWindow,from:nil))
    }
    override func magnify(with e: NSEvent) {
        zoom(exp(Float(e.magnification)),at:convert(e.locationInWindow,from:nil))
    }
    override func setFrameSize(_ size: NSSize) {
        super.setFrameSize(size)
        if !isHidden { refresh() }
    }
    #endif
    var onSelect: ((Place?,Bool) -> Void)?
    private var pin: SIMD2<Float>?
    private var line: CGPath?
    private var stops = [Int]()
    private var pendingFit: CGRect?
    private(set) var timetable: String?
    private(set) var illustrations = [String:CGImage]()
    let printInfo: [String:Engraving]
    var fromMenu = false
    var centred = false { didSet { setNeedsDisplay() } }
    #if os(tvOS)
    weak var chauffeur: Motor?
    weak var coachman: Traffic?
    private(set) var proposed: Chauffeur?
    private var planUpdate: DispatchWorkItem?
    private var preview = ""
    #endif
    private var marks: [(CGRect,Int)] = []
    private var selectedPoint = false
    private let navigation: SceneNavigation
    private let directory = Bundle.main.resourceURL!.appendingPathComponent("World")
    let atlas: SurveyAtlas
    private let points: [SIMD2<Float>]
    private let labels: [Int]
    private var icons: [Int: CGImage] = [:]
    private(set) var paths: [[CGPath]] = []
    private var link: CADisplayLink?
    private var lastFrame: CFTimeInterval = 0
    private var centre = SIMD2<Float>.zero
    private var scale: Float = 1.25
    private(set) var selection = 0
    #if os(tvOS)
    enum Action { case visit, startDrive, chauffeur, hire, fly }
    var action = Action.visit
    var browsing = false {
        didSet { if oldValue != browsing { trackController() } }
    }
    private var routeError: String?

    func unavailable(_ reason: String) {
        routeError = reason
        setNeedsDisplay()
    }
    #endif
    private var blend: CGFloat = 0
    private var loading = false
    private var images: [Int: CGImage] = [:]
    private var wanted: [Int] = []
    private var gamepad: GCExtendedGamepad?
    var crosshair: SIMD2<Float> { atlas.world(centre) }
    func grid(_ x: Float, _ z: Float) -> SIMD2<Float> { atlas.grid(x,z) }

    init(navigation: SceneNavigation) throws {
        self.navigation = navigation
        let data = try Data(contentsOf: directory.appendingPathComponent("map.json"))
        let plan = try JSONDecoder().decode(SurveyAtlas.self, from: data)
        atlas = plan
        points = navigation.places.map { plan.grid($0.x, $0.z) }
        let names = navigation.places.map { plan.icons[$0.name] }
        labels = names.indices.filter { names[$0] != nil } + names.indices.filter { names[$0] == nil }
        let art = try Data(contentsOf: directory.appendingPathComponent("miniatures.bin"))
        guard let source = CGImageSourceCreateWithData(art as CFData, nil),
              let designs = CGImageSourceCreateImageAtIndex(source, 0, nil)
        else { throw CocoaError(.fileReadCorruptFile) }
        for i in Set(plan.icons.values) {
            let box = CGRect(x: 0, y: i * 148, width: 192, height: 148)
            if let art = designs.cropping(to: box) { icons[i] = art }
        }
        let captions = try Data(contentsOf:directory.appendingPathComponent("illustrations.json"))
        printInfo = try JSONDecoder().decode([String:Engraving].self,from:captions)
        let printData = try Data(contentsOf:directory.appendingPathComponent("illustrations.bin"))
        guard let sheet = CGImageSourceCreateWithData(printData as CFData,nil),
              let page = CGImageSourceCreateImageAtIndex(sheet,0,nil) else { throw CocoaError(.fileReadCorruptFile) }
        for (key,box) in printInfo {
            illustrations[key] = page.cropping(to:CGRect(x:0,y:box.y,width:box.w,height:box.h))
        }
        let lines = try Data(contentsOf: directory.appendingPathComponent("map.bin"), options: .alwaysMapped)
        paths = try Self.readPaths(lines)
        super.init(frame: .zero)
        isHidden = true
        #if !os(macOS)
        isOpaque = true
        isUserInteractionEnabled = false
        contentMode = .redraw
        #if !os(tvOS)
        addGestureRecognizer(UIPanGestureRecognizer(target:self,action:#selector(drag)))
        addGestureRecognizer(UIPinchGestureRecognizer(target:self,action:#selector(pinch)))
        addGestureRecognizer(UITapGestureRecognizer(target:self,action:#selector(tap)))
        #endif
        #endif
    }

    required init?(coder: NSCoder) { fatalError() }

    // Group by ink and locality so each redraw can skip whole districts.
    private static func readPaths(_ data: Data) throws -> [[CGPath]] {
        try data.withUnsafeBytes { bytes in
            let values = bytes.bindMemory(to: Float.self)
            var groups = Array(repeating: [Int: CGMutablePath](), count: 13)
            var i = 0
            while i < values.count {
                guard i + 2 <= values.count else { throw CocoaError(.fileReadCorruptFile) }
                let layer = Int(values[i]), count = Int(values[i + 1])
                i += 2
                guard groups.indices.contains(layer), count > 0, i + count*2 <= values.count else {
                    throw CocoaError(.fileReadCorruptFile)
                }
                let tile = Int(floor(values[i] / 500)) + 1024 * Int(floor(values[i + 1] / 500))
                let path = groups[layer][tile] ?? CGMutablePath()
                for n in 0..<count {
                    let p = CGPoint(x: CGFloat(values[i]), y: CGFloat(values[i + 1]))
                    if n == 0 { path.move(to: p) } else { path.addLine(to: p) }
                    i += 2
                }
                if (4...8).contains(layer) { path.closeSubpath() }
                groups[layer][tile] = path
            }
            return groups.map { Array($0.values) }
        }
    }

    func focus(_ index: Int) {
        #if os(tvOS)
        routeError = nil
        // A search sets selection before refresh compares it to the
        // nearest pin. Discard any route priced for the previous pin.
        planUpdate?.cancel()
        planUpdate = nil
        #endif
        centre = points[index]
        scale = max(0.85,scale)
        choose(index)
        refresh()
    }

    private func choose(_ index: Int) {
        selection = index
        selectedPoint = true
        pin = nil
        centred = false
        onSelect?(navigation.places[index],true)
    }

    func pick(_ point: CGPoint) {
        if let (_,index) = marks.first(where:{ $0.0.contains(point) }) { choose(index) }
        else { drop(at:centre+offset(point)/scale) }
    }

    func dropAtCentre() { drop(at:centre) }

    private func destination(at p: SIMD2<Float>) -> Place? {
        let q = atlas.world(p)
        guard let horizon = navigation.grids.last, q.x >= horizon.x, q.y >= horizon.y,
              q.x <= horizon.x+(horizon.z-1)*20, q.y <= horizon.y+(horizon.w-1)*20 else { return nil }
        return Place(name:"Map point",anchor:"",x:q.x,y:0,z:q.y,heading:atan2(atlas.frame.w,atlas.frame.z),
                     pitch:0,flying:false)
    }

    var centrePlace: Place? { destination(at:centre) }

    private func drop(at p: SIMD2<Float>) {
        guard let place = destination(at:p) else { return }
        selectedPoint = true
        pin = p
        centred = false
        onSelect?(place,true)
    }

    func showRoute(_ path: [StreetPoint], to place: Place? = nil, fit: Bool) {
        line = nil
        pendingFit = nil
        guard path.count > 1 else { setNeedsDisplay(); return }
        let stroke = CGMutablePath()
        for (i,p) in path.enumerated() {
            let q = atlas.grid(Float(p.x),Float(p.y))
            let xy = CGPoint(x:CGFloat(q.x),y:CGFloat(q.y))
            if i == 0 { stroke.move(to:xy) } else { stroke.addLine(to:xy) }
        }
        line = stroke
        if fit {
            var box = stroke.boundingBoxOfPath
            if let place {
                let q = atlas.grid(place.x,place.z)
                box = box.union(CGRect(x:CGFloat(q.x),y:CGFloat(q.y),width:1,height:1))
            }
            pendingFit = box
        }
        refresh()
    }

    private func showRailway() {
        guard let trip = navigation.itinerary() else { return }
        stops = trip.stations.compactMap { name in navigation.places.firstIndex { $0.name == name } }
        if let first = trip.stations.first, let last = trip.stations.last { timetable = first+" → "+last }
        showRoute(trip.points,fit:true)
    }

    static func summary(_ points: [StreetPoint], length: Double, place: Place) -> String {
        var text = length > 1000 ? String(format:"%.1f km",length/1000) : "\(Int(ceil(length))) m"
        if let end = points.last {
            let walk = Int(distance(end,StreetPoint(Double(place.x),Double(place.z))).rounded())
            if walk > 15 { text += " · \(walk) m on foot" }
        }
        return text
    }

    private func offset(_ point: CGPoint) -> SIMD2<Float> {
        SIMD2(Float(point.x - canvas.midX), Float(point.y - canvas.midY))
    }

    func pan(_ delta: CGSize) {
        centre -= SIMD2(Float(delta.width), Float(delta.height)) / scale
        #if os(tvOS)
        routeError = nil
        centre = simd_clamp(centre, SIMD2(-27000,-14500),SIMD2(11400,18300))
        #endif
        refresh()
    }

    func zoom(_ factor: Float, at point: CGPoint? = nil) {
        let before = scale
        scale = min(7, max(line == nil ? 0.03 : 0.012, scale*factor))
        if let point { centre += offset(point) * (1/before - 1/scale) }
        refresh()
    }

    func opacity(_ amount: CGFloat) {
        blend = amount
        refresh()
    }

    func locate() {
        #if os(tvOS)
        routeError = nil
        #endif
        pin = nil
        centred = false
        onSelect?(nil,false)
        scale = max(scale,0.85)
        centre = atlas.grid(navigation.position.x, navigation.position.z)
        selectedPoint = false
        refresh()
    }

    #if !os(tvOS) && !os(macOS)
    @objc private func tap(_ g: UITapGestureRecognizer) { pick(g.location(in:self)) }
    @objc private func drag(_ g: UIPanGestureRecognizer) {
        let d = g.translation(in:self)
        pan(CGSize(width:d.x,height:d.y))
        g.setTranslation(.zero,in:self)
    }
    @objc private func pinch(_ g: UIPinchGestureRecognizer) {
        zoom(Float(g.scale),at:g.location(in:self))
        g.scale = 1
    }
    override func layoutSubviews() {
        super.layoutSubviews()
        if !isHidden { refresh() }
    }
    #endif

    func open(railway: Bool = false) {
        selectedPoint = false
        centred = false
        pin = nil
        stops.removeAll()
        line = nil
        pendingFit = nil
        timetable = nil
        centre = atlas.grid(navigation.position.x, navigation.position.z)
        selection = navigation.selected
        isHidden = false
        #if os(tvOS)
        routeError = nil
        preview = ""
        contentScaleFactor = 1
        #endif
        if railway { showRailway() }
        trackController()
        refresh()
    }

    func trackController() {
        link?.invalidate()
        link = nil
        gamepad = GCController.current?.extendedGamepad ?? GCController.controllers().compactMap(\.extendedGamepad).first
        #if os(tvOS)
        setNeedsDisplay()
        if browsing { return }
        #endif
        guard !isHidden, gamepad != nil else { return }
        lastFrame = 0
        #if os(macOS)
        let timer = displayLink(target:self,selector:#selector(frameTick))
        #else
        let timer = CADisplayLink(target: self, selector: #selector(frameTick))
        #endif
        timer.preferredFrameRateRange = CAFrameRateRange(minimum:30,maximum:30,preferred:30)
        timer.add(to: .main, forMode: .common)
        link = timer
    }

    func close() {
        #if os(tvOS)
        planUpdate?.cancel()
        planUpdate = nil
        chauffeur = nil
        coachman = nil
        proposed = nil
        browsing = false
        #endif
        line = nil
        pendingFit = nil
        link?.invalidate()
        link = nil
        isHidden = true
        images.removeAll()
        wanted.removeAll()
        gamepad = nil
    }

    func visit() { navigation.visit(selection) }

    func toggleSurvey() {
        blend = blend == 0 ? 0.65 : blend < 1 ? 1 : 0
        refresh()
    }

    @objc private func frameTick(_ timer: CADisplayLink) {
        let dt = lastFrame == 0 ? 0 : Float(timer.timestamp - lastFrame)
        lastFrame = timer.timestamp
        let current = GCController.current?.physicalInputProfile as? GCExtendedGamepad
        if gamepad == nil || gamepad !== current {
            gamepad = current ?? GCController.controllers().compactMap { $0.physicalInputProfile as? GCExtendedGamepad }.first
        }
        guard let pad = gamepad else { return }
        func axis(_ value: Float) -> Float {
            guard abs(value) > 0.14 else { return 0 }
            let amount = (abs(value) - 0.14) / 0.86
            return value < 0 ? -amount*amount : amount*amount
        }
        let x = axis(pad.leftThumbstick.xAxis.value) + pad.dpad.xAxis.value * 0.35
        let y = axis(pad.leftThumbstick.yAxis.value) + pad.dpad.yAxis.value * 0.35
        move(x: x, y: y, zoom: axis(pad.rightTrigger.value) - axis(pad.leftTrigger.value), dt: dt)
    }

    func move(x: Float, y: Float, zoom: Float, dt: Float) {
        guard x != 0 || y != 0 || zoom != 0 else { return }
        #if os(tvOS)
        if x != 0 || y != 0 { routeError = nil }
        #endif
        let step = min(dt, 0.08)
        scale = min(7, max(line == nil ? 0.03 : 0.012, scale * exp(zoom * step * 1.65)))
        centre += SIMD2(x, -y) * (step * 930 / scale)
        centre = simd_clamp(centre, SIMD2(-27000, -14500), SIMD2(11400, 18300))
        #if !os(tvOS)
        let old = selection
        nearestPlace()
        if !selectedPoint || old != selection || pin != nil {
            pin = nil
            onSelect?(navigation.places[selection],false)
        }
        selectedPoint = true
        #endif
        refresh()
    }

    private var canvas: CGRect {
        #if os(tvOS)
        return CGRect(x: 0, y: 0, width: bounds.width, height: bounds.height - 170)
        #else
        return bounds
        #endif
    }
    private var visible: CGRect {
        let w = canvas.width / CGFloat(scale), h = canvas.height / CGFloat(scale)
        return CGRect(x: CGFloat(centre.x) - w/2, y: CGFloat(centre.y) - h/2, width: w, height: h)
    }

    private func nearestPlace() {
        var best = simd_distance_squared(centre, points[selection])
        for i in points.indices {
            let d = simd_distance_squared(centre, points[i])
            if d < best { best = d; selection = i }
        }
    }

    private func refresh() {
        if let rect = pendingFit, canvas.width > 180, canvas.height > 250 {
            centre = SIMD2(Float(rect.midX),Float(rect.midY))
            let x = (canvas.width-175)/max(rect.width,1)
            let y = (canvas.height-225)/max(rect.height,1)
            scale = max(0.012,min(1.9,Float(min(x,y))))
            pendingFit = nil
        }
        #if os(tvOS)
        let old = selection
        nearestPlace()
        if (chauffeur != nil || coachman != nil) && (old != selection || planUpdate == nil) {
            // Wait for the cursor to settle before pricing a new route.
            planUpdate?.cancel()
            proposed = nil
            line = nil
            preview = ""
            let target = selection
            let work = DispatchWorkItem { [weak self] in
                guard let self, !self.isHidden, self.selection == target else { return }
                let place = self.navigation.places[target]
                if let plan = self.chauffeur?.plan(to:.init(place.x,place.z)) {
                    self.proposed = plan
                    let path = plan.route.pathPoints
                    self.preview = Self.summary(path,length:plan.route.length,place:place)
                    self.showRoute(path,fit:false)
                } else if let trip = self.coachman?.preview(place) {
                    self.preview = Self.summary(trip.points,length:trip.length,place:place)
                    self.showRoute(trip.points,fit:false)
                } else {
                    self.preview = "No route to this place"
                    self.setNeedsDisplay()
                }
            }
            planUpdate = work
            DispatchQueue.main.asyncAfter(deadline:.now()+0.18,execute:work)
        }
        #endif
        let window = visible
        if blend > 0 {
            // At county scale many plates fit the screen. First cover the
            // crosshair, then fill the widest visible gaps with overviews.
            let cursor = CGPoint(x: window.midX, y: window.midY)
            let order = atlas.sheets.indices.reversed().compactMap { i -> (Int, CGFloat)? in
                let box = atlas.sheets[i].rect.intersection(window)
                guard !box.isNull else { return nil }
                let priority = box.contains(cursor) ? window.width * window.height : 0
                return (i, priority + box.width * box.height)
            }.sorted { $0.1 > $1.1 }
            wanted = order.prefix(5).map { $0.0 }
        } else { wanted.removeAll() }
        images = images.filter { wanted.contains($0.key) }
        loadSheet()
        setNeedsDisplay()
    }

    // Decode one inset at a time and retain only the sheets in view.
    private func loadSheet() {
        guard !loading, let i = wanted.first(where: { images[$0] == nil }) else { return }
        loading = true
        let sheet = atlas.sheets[i]
        DispatchQueue.global(qos: .userInitiated).async {
            let image = autoreleasepool { sheet.image(maxSide:1856) }
            DispatchQueue.main.async { [weak self] in
                guard let self else { return }
                self.loading = false
                if let image, self.wanted.contains(i) {
                    self.images[i] = image
                    self.setNeedsDisplay()
                } else { self.wanted.removeAll { $0 == i } }
                self.loadSheet()
            }
        }
    }

    // The circular map pans a double-width print of the same paths as
    // the atlas. Redraw only after the axle crosses the inner margin.
    nonisolated static func miniature(_ point: SIMD2<Float>, span: Float, paths: [[CGPath]]) -> CGImage? {
        let size = 512, zoom = CGFloat(size)/CGFloat(span)
        guard let g = CGContext(data:nil,width:size,height:size,bitsPerComponent:8,bytesPerRow:0,
                                space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)
        else { return nil }
        let rect = CGRect(x:CGFloat(point.x-span/2),y:CGFloat(point.y-span/2),width:CGFloat(span),height:CGFloat(span))
        g.translateBy(x:0,y:CGFloat(size))
        g.scaleBy(x:zoom,y:-zoom)
        g.translateBy(x:-rect.minX,y:-rect.minY)
        g.setFillColor(paint(0xeddfac).cgColor)
        g.fill(rect)
        illustration(g,in:rect,zoom:zoom,paths:paths)
        return g.makeImage()
    }

    nonisolated private static func illustration(_ g: CGContext,in window: CGRect,zoom: CGFloat,paths: [[CGPath]]) {
        g.setLineJoin(.round)
        g.setLineCap(.round)
        func draw(_ i: Int, _ colour: Ink, width: CGFloat = 0) {
            if width > 0 { g.setLineWidth(width); g.setStrokeColor(colour.cgColor) }
            else { g.setFillColor(colour.cgColor) }
            for p in paths[i] where p.boundingBox.intersects(window) { g.addPath(p) }
            g.drawPath(using: width > 0 ? .stroke : .fill)
        }
        let pen = 1 / zoom
        if zoom >= 0.1 { draw(0, paint(0x8d9351, 0.5), width: pen) }
        for (i,w) in [7.0, 17.0, 31.0].enumerated() {
            draw(i+1, paint(0x588984), width: w + 4*pen)
            draw(i+1, paint(0x8ec6c0), width: w + 2*pen)
        }
        draw(4, paint(0x86bdb8))
        if zoom > 0.14 {
            for (i,c) in [0xdb905a,0xdaa976,0xbb7554,0xefbf86].enumerated() {
                draw(i+5, paint(c))
                if zoom > 0.7 { draw(i+5, paint(0x8d6247,0.64), width: min(2,0.8*pen)) }
            }
        }
        for edge in [true,false] {
            for i in 9...10 {
                let size = i == 10 ? 12 + 2*pen : 5 + pen
                draw(i, edge ? paint(0xad9066) : paint(0xfff4d6), width: size + (edge ? 1.8*pen : 0))
            }
        }
        draw(11, paint(0x674e3e), width: 4 + 2*pen)
        g.setLineDash(phase: 0, lengths: [5*pen,6*pen])
        draw(11, paper, width: 2*pen)
        g.setLineDash(phase: 0, lengths: [])
    }

    override func draw(_ rect: CGRect) {
        #if os(macOS)
        guard let g = NSGraphicsContext.current?.cgContext else { return }
        #else
        guard let g = UIGraphicsGetCurrentContext() else { return }
        #endif
        paint(0xeddfac).setFill()
        g.fill(bounds)
        g.saveGState()
        g.clip(to: canvas)
        let zoom = CGFloat(scale), window = visible
        g.saveGState()
        g.translateBy(x: canvas.midX, y: canvas.midY)
        g.scaleBy(x: zoom, y: zoom)
        g.translateBy(x: -CGFloat(centre.x), y: -CGFloat(centre.y))
        Self.illustration(g,in:window,zoom:zoom,paths:paths)
        for i in images.keys.sorted() {
            let sheet = atlas.sheets[i]
            g.saveGState()
            if sheet.key == "cherwell" {
                g.clip(to: [CGRect(x: 1050, y: -1600, width: 1500, height: 1750),
                            CGRect(x: 150, y: -1650, width: 1300, height: 1500),
                            CGRect(x: 1050, y: -150, width: 1500, height: 300),
                            CGRect(x: 1450, y: 50, width: 650, height: 550)])
            }
            if let image = images[i] { drawImage(image, sheet.rect, g, alpha: blend) }
            g.restoreGState()
        }
        if let line {
            g.setLineCap(.round)
            g.setLineJoin(.round)
            for (colour,width) in [(paper,CGFloat(7)),(rust,CGFloat(3.4))] {
                colour.setStroke()
                g.setLineWidth(width/zoom)
                g.addPath(line)
                g.strokePath()
            }
        }
        g.restoreGState()
        drawPins(g)
        g.restoreGState()
        #if os(tvOS)
        drawKey(g)
        #endif
    }

    private func drawPins(_ g: CGContext) {
        marks.removeAll(keepingCapacity:true)
        let w = canvas.width, h = canvas.height
        let middle = CGPoint(x:canvas.midX,y:canvas.midY)
        func screen(_ p: SIMD2<Float>) -> CGPoint {
            let d = (p-centre)*scale
            return CGPoint(x:middle.x+CGFloat(d.x),y:middle.y+CGFloat(d.y))
        }
        let player = screen(atlas.grid(navigation.position.x,navigation.position.z))
        let target = screen(pin ?? points[selection])
        #if os(tvOS)
        let box = canvas.insetBy(dx:74,dy:48), emphasis = true, factor: CGFloat = 1.55
        let small = false
        #else
        let box = canvas.insetBy(dx:11,dy:12), emphasis = selectedPoint, factor: CGFloat = 1
        let small = w < 621 || h < 431
        #endif
        let art = min(small ? 58 : 83,max(small ? 34 : 44,68*sqrt(CGFloat(scale)/0.55)))*factor
        var used = [CGRect]()
        if !fromMenu { used.append(CGRect(x:player.x-19,y:player.y-19,width:38,height:38)) }
        func picture(_ key: String,_ rect: CGRect) {
            if let image = illustrations[key] { drawImage(image,rect,g) }
        }
        if scale >= 0.23 {
            let p = screen(SIMD2(1355,-139))
            picture("balloon",CGRect(x:p.x-0.8*art,y:p.y-1.2*art,width:1.56*art,height:1.835*art))
        }
        #if !os(tvOS)
        used.append(CGRect(x:14,y:14,width:min(300,w-110),height:52))
        used.append(CGRect(x:w-110,y:14,width:100,height:52))
        used.append(CGRect(x:w-74,y:h-165,width:62,height:155))
        used.append(CGRect(x:14,y:h-74,width:w-89,height:64))
        if w > 820 && h > 430 {
            let title = CGRect(x:w/2-122,y:18,width:244,height:76)
            let rose = CGRect(x:24,y:h-178,width:88,height:102)
            used.append(title); used.append(rose)
            picture("cartouche",title)
            picture("rose",rose)
        }
        #else
        rust.setStroke()
        g.setLineWidth(2.4)
        g.move(to:middle); g.addLine(to:target); g.strokePath()
        #endif
        func dot(_ p: CGPoint, radius: CGFloat, colour: Ink) {
            let r = radius*factor
            g.setLineWidth(2*factor)
            paper.setStroke(); colour.setFill()
            g.addEllipse(in:CGRect(x:p.x-r,y:p.y-r,width:r*2,height:r*2))
            g.drawPath(using:.fillStroke)
        }
        func mark(_ id: Int?, selected: Bool, station: Bool = false) {
            let raw = id.map { screen(points[$0]) } ?? target
            guard canvas.contains(raw) else { return }
            let name = id.map { navigation.places[$0].name } ?? "Map point"
            let artImage = atlas.icons[name].flatMap { icons[$0] }
            let minor = artImage == nil
            if minor && !selected && scale <= 0.74 && marks.count >= 5 { return }
            let title = (station ? name.replacingOccurrences(of:" [Ss]tation$",with:"",options:.regularExpression)
                : atlas.aliases[name] ?? name) as NSString
            let size: CGFloat = (minor ? 13 : small ? 14 : 16)*factor
            let type = Typeface(name:"Georgia-Bold",size:size) ?? Typeface.boldSystemFont(ofSize:size)
            let text: [NSAttributedString.Key:Any] = [.font:type,.foregroundColor:selected ? paper : paint(0x352d23)]
            let t = title.size(withAttributes:text)
            let height = (minor ? 42*factor : art+25*factor)
            let half = max(minor ? 0 : art*0.65,t.width/2+10*factor)
            let x = selected || station ? min(box.maxX-half,max(box.minX+half,raw.x)) : raw.x
            var y = raw.y
            if name == "Bodleian" { y -= max(0,height*0.32+15-20*CGFloat(scale)) }
            if name == "Radcliffe Camera" { y += max(0,height*0.68+10-117*CGFloat(scale)) }
            let shifts = station ? [0,-1,1,-2,2,-3,3] : [0]
            for shift in shifts {
                let top = y-height*(id == nil ? 1 : 0.68)+CGFloat(shift)*(height+8)
                var mark = CGRect(x:x-half,y:top,width:half*2,height:height)
                if selected {
                    mark.origin.y = min(box.maxY-height,max(box.minY,top))
                } else if !box.contains(mark) || used.contains(where:{ $0.intersects(mark) }) { continue }
                used.append(mark.insetBy(dx:-6,dy:-5))
                if let id { marks.append((mark,id)) }
                if station && (shift != 0 || x != raw.x) {
                    paint(0x7c4c31).setStroke()
                    g.setLineWidth(1.2*factor)
                    g.move(to:raw); g.addLine(to:CGPoint(x:x,y:mark.midY)); g.strokePath()
                }
                if let artImage {
                    let a = selected ? art*1.06 : art
                    let r = CGRect(x:x-a*48/74,y:mark.maxY-a-25*factor,width:a*96/74,height:a)
                    g.saveGState()
                    g.setShadow(offset:CGSize(width:0,height:2),blur:2,color:paint(0x734323,0.34).cgColor)
                    drawImage(artImage,r,g)
                    g.restoreGState()
                } else if id != nil {
                    dot(CGPoint(x:x,y:mark.minY+6*factor),radius:5,colour:rust)
                }
                let label = CGRect(x:x-t.width/2,y:mark.maxY-t.height-5*factor,width:t.width,height:t.height)
                g.addPath(CGPath(roundedRect:label.insetBy(dx:-7*factor,dy:-3*factor),
                                 cornerWidth:4*factor,cornerHeight:4*factor,transform:nil))
                (selected ? ink : paint(0xfff0c9)).setFill()
                paint(0x977543).setStroke()
                g.setLineWidth(factor)
                g.drawPath(using:.fillStroke)
                title.draw(in:label,withAttributes:text)
                if id == nil { dot(raw,radius:5,colour:rust) }
                break
            }
        }
        for id in stops { dot(screen(points[id]),radius:4.5,colour:rust) }
        let chosen: Int? = emphasis && pin == nil ? selection : nil
        if emphasis { mark(chosen,selected:true,station:chosen.map(stops.contains) ?? false) }
        for id in stops where id != chosen { mark(id,selected:false,station:true) }
        if blend < 1 && (stops.isEmpty || scale > 0.19) {
            for id in labels where id != chosen && !stops.contains(id) { mark(id,selected:false) }
        }
        if !fromMenu {
            paint(0x226b86,0.24).setFill()
            let r = factor*14
            g.fillEllipse(in:CGRect(x:player.x-r,y:player.y-r,width:r*2,height:r*2))
            dot(player,radius:8,colour:paint(0x226b86))
        }
        #if os(tvOS)
        g.translateBy(x:middle.x,y:middle.y)
        rust.setStroke()
        g.setLineWidth(4)
        g.strokeEllipse(in:CGRect(x:-26,y:-26,width:52,height:52))
        for _ in 0..<4 {
            g.move(to:CGPoint(x:0,y:-35)); g.addLine(to:CGPoint(x:0,y:-19)); g.strokePath()
            g.rotate(by:.pi/2)
        }
        #else
        if centred || gamepad != nil {
            g.setLineWidth(2); rust.setStroke()
            g.strokeEllipse(in:CGRect(x:middle.x-7,y:middle.y-7,width:14,height:14))
        }
        for (inset,colour) in [(5,0x684c2f),(7,0xf5dfaa),(9,0x684c2f)] {
            g.setLineWidth(inset == 9 ? 1 : 2)
            paint(colour).setStroke()
            g.stroke(bounds.insetBy(dx:CGFloat(inset),dy:CGFloat(inset)))
        }
        #endif
    }

    #if os(tvOS)
    private func drawKey(_ g: CGContext) {
        let edge = max(100, safeAreaInsets.left + 10)
        let y = canvas.maxY
        ink.setFill()
        g.fill(CGRect(x: 0, y: y, width: bounds.width, height: bounds.height-y))
        func caption(_ value: String, _ x: CGFloat, _ y: CGFloat, _ colour: Ink, size: CGFloat = 26) {
            (value as NSString).draw(at: CGPoint(x: x, y: y), withAttributes: [
                .font: Typeface.systemFont(ofSize: size, weight: .medium), .foregroundColor: colour
            ])
        }
        let distance = simd_distance(crosshair, SIMD2(navigation.position.x, navigation.position.z))
        let length = distance > 1000 ? String(format: "%.1f km", distance/1000) : "\(Int(distance)) m"
        let source = blend == 0 ? "Illustrated map" : "OS 25-inch · National Library of Scotland · Includes later revisions · \(Int(blend*100))%"
        let confirm: String, shoulder: String
        switch action {
        case .visit: confirm = "Visit place"; shoulder = "Fly here"
        case .startDrive: confirm = "Start drive"; shoulder = "Drive here"
        case .fly: confirm = "Fly to place"; shoulder = "Fly to crosshair"
        case .chauffeur, .hire: confirm = "Drive to place"; shoulder = "Drive to crosshair"
        }
        caption(routeError ?? (preview.isEmpty ? (timetable ?? source) : preview), edge, y+15, paper, size: 29)
        caption("\(length) from you", bounds.width - edge - 310, y+15, paper, size: 29)
        let controls: String
        if gamepad != nil {
            let extra = shoulder.isEmpty ? "" : "      LB   \(shoulder)"
            controls = "Stick   Pan     LT / RT   Zoom     RB   OS map     A   \(confirm)\(extra)     X   Actions     B   Close"
        } else {
            controls = "Arrows   Pan     Play/Pause   OS map     Select   \(confirm)     Hold Select   Actions & zoom     Back   Close"
        }
        let width = (controls as NSString).size(withAttributes:[.font:Typeface.systemFont(ofSize:28,weight:.medium)]).width
        caption(controls, edge, y+68, paint(0xf4d699), size: 28*min(1,(bounds.width-2*edge)/max(1,width)))
        let marks = [10,20,50,100,200,500,1000,2000,5000]
        let span = marks.first(where: { Float($0)*scale >= 85 }) ?? 5000
        let line = CGFloat(Float(span)*scale)
        let origin = CGPoint(x: edge, y: safeAreaInsets.top + 40)
        paper.setFill()
        UIBezierPath(roundedRect: CGRect(x: origin.x-15, y: origin.y-10, width: line+164, height: 48), cornerRadius: 16).fill()
        ink.setFill()
        g.fill(CGRect(x: origin.x, y: origin.y+12, width: line, height: 4))
        caption(span >= 1000 ? "\(span/1000) km" : "\(span) m", origin.x+line+16, origin.y-2, ink)
        caption("↑ N", origin.x+line+96, origin.y-2, ink)
    }
    #endif
}
