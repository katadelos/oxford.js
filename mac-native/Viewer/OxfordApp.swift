import SwiftUI
import MetalKit

@main
struct OxfordApp: App {
    var body: some Scene {
        #if os(macOS)
        Window("Oxford", id: "oxford") {
            Viewer().frame(minWidth: 800, minHeight: 550)
        }
        .defaultSize(width: 1280, height: 800)
        #else
        WindowGroup { Viewer() }
        #endif
    }
}

final class Display: MTKView {
    weak var session: Session?
    #if os(macOS)
    private var link: CAMetalDisplayLink?

    func setSuspended(_ value: Bool) {
        if link == nil, let layer = layer as? CAMetalLayer {
            // Receive a drawable with the refresh notification. Blocking
            // nextDrawable on the event loop also blocks keyboard and drag.
            let clock = CAMetalDisplayLink(metalLayer:layer)
            let hz = Float(window?.screen?.maximumFramesPerSecond ?? 60)
            clock.preferredFrameRateRange = CAFrameRateRange(minimum:min(60,hz),maximum:hz,preferred:hz)
            clock.preferredFrameLatency = 2
            clock.delegate = self
            clock.add(to:.main,forMode:.common)
            link = clock
        }
        link?.isPaused = value
    }

    override func viewWillMove(toWindow newWindow: NSWindow?) {
        if newWindow == nil { link?.invalidate(); link = nil }
        super.viewWillMove(toWindow:newWindow)
    }

    override var acceptsFirstResponder: Bool { true }
    override func mouseDown(with event: NSEvent) {
        window?.makeFirstResponder(self)
        session?.settings = false
        if event.clickCount == 2 { session?.orbit?.approach(cursor(event)) }
    }
    private func cursor(_ e: NSEvent) -> SIMD2<Float> {
        let p = convert(e.locationInWindow, from:nil)
        let y = Float(2*p.y/bounds.height-1)
        return SIMD2(Float(2*p.x/bounds.width-1),isFlipped ? -y : y)
    }
    override func mouseDragged(with event: NSEvent) {
        let delta = CGSize(width:event.deltaX,height:event.deltaY)
        session?.drag(delta,height:bounds.height,pan:event.buttonNumber != 0 || event.modifierFlags.contains(.shift))
    }
    override func rightMouseDragged(with event: NSEvent) { mouseDragged(with:event) }
    override func otherMouseDragged(with event: NSEvent) { mouseDragged(with:event) }
    override func scrollWheel(with event: NSEvent) {
        let amount = Float(event.scrollingDeltaY)*(event.hasPreciseScrollingDeltas ? 0.004 : 0.1)
        session?.zoom(exp(-simd_clamp(amount,-1,1)),at:cursor(event))
    }
    override func magnify(with event: NSEvent) { session?.zoom(exp(-Float(event.magnification)),at:cursor(event)) }
    #else
    func setSuspended(_ value: Bool) { isPaused = value }
    override func didMoveToWindow() {
        super.didMoveToWindow()
        if gestureRecognizers?.isEmpty != false {
            addGestureRecognizer(UIPanGestureRecognizer(target:self,action:#selector(drag)))
            addGestureRecognizer(UIPinchGestureRecognizer(target:self,action:#selector(pinch)))
            let tap = UITapGestureRecognizer(target:self,action:#selector(approach))
            tap.numberOfTapsRequired = 2
            addGestureRecognizer(tap)
        }
    }
    @objc private func drag(_ g: UIPanGestureRecognizer) {
        let p = g.translation(in:self)
        session?.drag(CGSize(width:p.x,height:p.y),height:bounds.height,pan:g.numberOfTouches > 1)
        g.setTranslation(.zero,in:self)
    }
    @objc private func pinch(_ g: UIPinchGestureRecognizer) {
        session?.zoom(1/Float(g.scale),at:.zero)
        g.scale = 1
    }
    @objc private func approach(_ g: UITapGestureRecognizer) {
        let p = g.location(in:self)
        session?.orbit?.approach(SIMD2(Float(2*p.x/bounds.width-1),Float(1-2*p.y/bounds.height)))
    }
    #endif
}

#if os(macOS)
extension Display: CAMetalDisplayLinkDelegate {
    func metalDisplayLink(_ link: CAMetalDisplayLink, needsUpdate update: CAMetalDisplayLink.Update) {
        session?.renderer?.draw(in:self, drawable:update.drawable, presentation:update.targetPresentationTimestamp)
    }
}

struct WorldView: NSViewRepresentable {
    let session: Session
    func makeNSView(context: Context) -> Display {
        context.coordinator.install(session)
        return session.screen
    }
    func updateNSView(_ view: Display, context: Context) {}
    func makeCoordinator() -> Keyboard { Keyboard() }

    final class Keyboard {
        private var monitor: Any?
        deinit { if let monitor { NSEvent.removeMonitor(monitor) } }
        @MainActor func install(_ session: Session) {
            monitor = NSEvent.addLocalMonitorForEvents(matching:[.keyDown,.keyUp,.flagsChanged]) { [weak session] e in
                guard let s = session, !s.writing, s.screen.window?.isKeyWindow == true else { return e }
                s.fast = e.modifierFlags.contains(.shift)
                guard e.type != .flagsChanged else { return e }
                let key: String
                switch e.keyCode {
                case 53: key = "esc"
                case 36,76: key = "return"
                case 123: key = "left"
                case 124: key = "right"
                case 125: key = "down"
                case 126: key = "up"
                case 115: key = "home"
                default: key = e.charactersIgnoringModifiers?.lowercased() ?? ""
                }
                if e.type == .keyUp { s.keys.remove(key); return e }
                if key != "esc" && (s.screen.window?.firstResponder is NSTextView ||
                    !e.modifierFlags.intersection([.command,.option,.control]).isEmpty) { return e }
                if e.isARepeat && s.panel == .world { return nil }
                return s.press(key) ? nil : e
            }
        }
    }
}

struct PlanView: NSViewRepresentable {
    let map: Map
    func makeNSView(context: Context) -> Map { map }
    func updateNSView(_ view: Map, context: Context) {}
}
#else
struct WorldView: UIViewRepresentable {
    let session: Session
    func makeUIView(context: Context) -> Display { session.screen }
    func updateUIView(_ view: Display, context: Context) {}
}
struct PlanView: UIViewRepresentable {
    let map: Map
    func makeUIView(context: Context) -> Map {
        map.isUserInteractionEnabled = true
        return map
    }
    func updateUIView(_ view: Map, context: Context) {}
}
#endif
