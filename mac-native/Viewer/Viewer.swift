import SwiftUI
import GameController
import simd
import ImageIO

private let paper = Color(red:1,green:0.976,blue:0.91)
private let ink = Color(red:0.059,green:0.129,blue:0.122)
private let gold = Color(red:0.957,green:0.839,blue:0.60)
private let amber = Color(red:0.93,green:0.726,blue:0.317)

struct ToolStyle: ButtonStyle {
    var active = false
    @State private var hover = false
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size:14,weight:active ? .semibold : .medium))
            .padding(.horizontal,12).frame(minWidth:40,minHeight:40)
            .foregroundStyle(active || configuration.isPressed ? ink : paper)
            .background(active || configuration.isPressed ? gold : Color.white.opacity(hover ? 0.09 : 0),
                        in:RoundedRectangle(cornerRadius:9))
            .contentShape(Rectangle()).onHover { hover = $0 }
    }
}

extension View {
    func panel(_ padding: CGFloat = 5) -> some View {
        self.padding(padding)
            .background(ink.opacity(0.94),in:RoundedRectangle(cornerRadius:15))
            .overlay(RoundedRectangle(cornerRadius:15).stroke(gold.opacity(0.23)))
            .shadow(color:.black.opacity(0.18),radius:8,y:4)
    }
}

struct Viewer: View {
    @StateObject private var s = Session()
    @Environment(\.scenePhase) private var phase
    var body: some View {
        ZStack {
            ink.ignoresSafeArea()
            WorldView(session:s).ignoresSafeArea()
            switch s.panel {
            case .front,.preferences: Front(s:s)
            case .world:
                if s.writing, let r = s.renderer {
                    VStack {
                        Spacer()
                        CellarWriter(cellar:r.cellar) { s.controls(); s.updateStatus() }.padding()
                    }
                } else { Controls(s:s) }
            case .atlas: IllustratedMap(s:s)
            case .hire: Hire(s:s)
            }
            if !s.notice.isEmpty {
                VStack {
                    Spacer()
                    Text(s.notice).foregroundStyle(gold).panel(12).padding(.bottom,86)
                }.allowsHitTesting(false)
            }
        }
        .foregroundStyle(paper)
        .preferredColorScheme(.dark)
        .tint(gold)
        .buttonStyle(ToolStyle())
        .onAppear { s.open(); s.bindController() }
        .onReceive(NotificationCenter.default.publisher(for:.GCControllerDidConnect)) { _ in s.bindController() }
        .onReceive(NotificationCenter.default.publisher(for:.GCControllerDidDisconnect)) { _ in s.bindController() }
        .onReceive(NotificationCenter.default.publisher(for:.GCControllerDidBecomeCurrent)) { _ in s.bindController() }
        .onChange(of:phase) { _,value in s.activate(value == .active) }
    }
}

private struct Pointer: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path()
        path.move(to:.zero)
        path.addLine(to:CGPoint(x:rect.maxX,y:rect.midY))
        path.addLine(to:CGPoint(x:0,y:rect.maxY))
        path.addLine(to:CGPoint(x:rect.width*0.32,y:rect.midY))
        path.closeSubpath()
        return path
    }
}

private struct Front: View {
    @ObservedObject var s: Session
    private static let painting: Image = {
        let url = Bundle.main.url(forResource:"menu",withExtension:"webp")!
        let src = CGImageSourceCreateWithURL(url as CFURL,nil)!
        return Image(decorative:CGImageSourceCreateImageAtIndex(src,0,nil)!,scale:1)
    }()

    var body: some View {
        GeometryReader { geo in
            let w = geo.size.width, h = geo.size.height, portrait = w < h
            let size = max(23,min(62,w*(portrait ? 0.078 : 0.0272),h*0.049))
            let gutter = w*(portrait ? 0.06 : 0.036)
            ZStack(alignment:.topLeading) {
                Self.painting.resizable().scaledToFill()
                    .frame(width:w,height:h,alignment:Alignment(horizontal:.center,vertical:.top)).clipped()
                LinearGradient(stops:[
                    .init(color:Color(red:0.063,green:0.039,blue:0.024).opacity(0.93),location:0),
                    .init(color:.black.opacity(0.67),location:0.21),
                    .init(color:.black.opacity(0.35),location:0.39),
                    .init(color:.clear,location:portrait ? 0.95 : 0.65)
                ],startPoint:.leading,endPoint:.trailing)
                if s.panel == .preferences {
                    VStack(alignment:.leading,spacing:12) {
                        Text("Settings").font(.custom("Baskerville",size: min(50,h*0.06)))
                        Divider().overlay(amber)
                        ScrollView { Options(s:s,front:true) }.frame(maxHeight:360)
                        Divider().overlay(amber)
                        Button("‹   Back") { s.back() }.buttonStyle(.plain).font(.custom("Baskerville",size:24))
                    }.padding(20).frame(maxWidth:min(w-2*gutter,465),maxHeight:h)
                        .background(.black.opacity(0.32)).padding(.leading,gutter)
                } else {
                    VStack(alignment:.leading,spacing:0) {
                        Text("OXFORD").tracking(w*0.0013)
                            .font(.custom("Baskerville",size:min(w*(portrait ? 0.17 : 0.0718),h*0.13)))
                            .padding(.bottom,h*0.078)
                        if let error = s.error {
                            Text(error).font(.title3).frame(maxWidth:420,alignment:.leading)
                        } else {
                            if portrait { Spacer() }
                            ForEach(Entry.allCases,id:\.self) { entry in
                                let selected = s.choice == entry
                                Button { s.choose(entry) } label: {
                                    HStack(spacing:size*0.46) {
                                        Pointer().fill(amber).frame(width:size*0.52,height:size*0.65).opacity(selected ? 1 : 0)
                                        Text(entry.rawValue).tracking(size*0.025)
                                        LinearGradient(colors:[amber,.clear],startPoint:.leading,endPoint:.trailing)
                                            .frame(width:size*(portrait ? 3 : 5),height:2).opacity(selected ? 1 : 0)
                                    }.contentShape(Rectangle()).frame(minHeight:max(37,h*0.0685))
                                }
                                .buttonStyle(.plain)
                                .font(.custom("Baskerville",size:size))
                                .onHover { if $0 { s.choice = entry } }
                                .padding(.top,entry == .settings ? h*0.06 : 0)
                            }
                        }
                        Spacer()
                        HStack(spacing:20) {
                            #if os(macOS)
                            HStack {
                                Text("Enter").padding(.horizontal,8).padding(.vertical,1)
                                    .overlay(RoundedRectangle(cornerRadius:5).stroke(amber,lineWidth:1.5))
                                Text("Select")
                            }
                            #endif
                            if s.started { Button("‹   Resume") { s.resume() }.buttonStyle(.plain) }
                            if !s.ready && s.error == nil { Text("Loading Oxford…").foregroundStyle(amber) }
                        }.font(.custom("Baskerville",size:max(17,w*0.0154)))
                    }
                    .shadow(color:.black.opacity(0.65),radius:4,y:2)
                    .padding(.leading,gutter).padding(.top,h*0.076).padding(.bottom,h*0.064)
                }
            }.frame(width:w,height:h)
        }
    }
}

private struct CityClock: View {
    @ObservedObject var engine: SimulationSession
    @Binding var air: Atmosphere
    @State private var draft: Int?
    @State private var editing = false

    private func jump() {
        if let minute = draft { engine.jump(to: minute) }
        draft = nil
    }

    var body: some View {
        let selected = engine.clockGoal ?? draft ?? engine.minute
        HStack {
            Text("Simulation time")
            Spacer()
            Text(engine.timeLabel(selected)).monospacedDigit().foregroundStyle(gold)
        }
        Slider(value:Binding(get:{ Double(selected) },set:{ draft = Int($0) }),
               in:0...1439,step:1,onEditingChanged:{ dragging in
            editing = dragging
            if !dragging { jump() }
        })
        .accessibilityLabel("Simulation time")
        .accessibilityValue(engine.timeLabel(selected))
        .disabled(!engine.ready || engine.clockGoal != nil)
        Text("Release to start a new timeline and pause. Save first to keep this run.")
            .font(.caption).fixedSize(horizontal:false, vertical:true)
        if engine.clockGoal != nil {
            ProgressView("Setting simulation time")
        } else if !editing && draft != nil {
            Button("Jump to " + engine.timeLabel(selected),action:jump)
        } else if engine.paused {
            Button("Resume at 1×") { engine.play(.normal) }
        }
        Toggle("Follow city light",isOn:Binding(get:{ engine.followLight },set:{ enabled in
            if enabled {
                air.overridePresets = false
                air.aurora = false
            }
            engine.followLight = enabled
        }))
    }
}

private struct Options: View {
    @ObservedObject var s: Session
    @Environment(\.accessibilityReduceMotion) private var reduced
    var front: Bool
    private func select(_ title: String, _ choices: [String], _ binding: Binding<Int>) -> some View {
        HStack {
            Text(title)
            Spacer()
            Picker(title,selection:binding) {
                ForEach(choices.indices,id:\.self) { i in Text(choices[i]).tag(i) }
            }.labelsHidden().frame(width:front ? 178 : 150)
        }.frame(minHeight:34)
    }
    var body: some View {
        VStack(alignment:.leading,spacing:5) {
            CityClock(engine:s.engine,air:$s.prefs.air)
            Group {
                select("Lighting preview",Atmosphere.times,Binding(get:{ s.prefs.air.hour },set:{ hour in
                    s.engine.followLight = false
                    var air = s.prefs.air
                    air.hour = hour
                    if hour != 5 { air.aurora = false }
                    s.prefs.air = air
                }))
                select("Weather",Atmosphere.skies,$s.prefs.air.weather)
                Toggle("Northern Lights",isOn:Binding(get:{ s.prefs.air.aurora },set:{ enabled in
                    var air = s.prefs.air
                    air.aurora = enabled
                    if enabled {
                        air.hour = 5
                        if air.weather == 5 { air.weather = 0 }
                    }
                    s.prefs.air = air
                }))
            }.disabled(s.prefs.air.overridePresets)
            Toggle("Sound",isOn:$s.prefs.audio)
            select("Music",Preferences.music.map { $0.isEmpty ? "Off" : $0.replacingOccurrences(of:"-",with:" ").capitalized },$s.prefs.track)
            Toggle("Train sounds",isOn:$s.prefs.trains)
            select("Graphics",Graphics.allCases.map(\.name),Binding(get:{ s.prefs.graphics.rawValue },set:{ s.prefs.graphics = Graphics(rawValue:$0)! }))
            select("Field of view",["Auto"] + stride(from:45,through:90,by:5).map { "\($0)°" },$s.prefs.fieldOfView)
                .accessibilityHint("Vertical field of view")
            select("Turn speed",["Gentle","Standard","Fast"],$s.prefs.turnSpeed)
            select("Walk motion",["Steady","Breathing","Breathing + steps"],reduced ? .constant(0) : $s.prefs.walkMotion)
                .disabled(reduced)
            Toggle("Centre dot",isOn:$s.prefs.centreDot)
            Toggle("Driving blur",isOn:reduced ? .constant(false) : $s.prefs.drivingBlur)
                .disabled(reduced)
            select("Memory",["Automatic","Compact","Full"],$s.prefs.memory)
            SkyControls(air:$s.prefs.air)
        }.toggleStyle(.switch).pickerStyle(.menu)
            .font(front ? .custom("Baskerville",size:20) : .system(size:14,weight:.medium))
    }
}

private struct Controls: View {
    @ObservedObject var s: Session
    private var hint: String {
        if let lock = s.lock {
            if s.gamepad != nil { return "A to work the lock · X for the next boat · B for automatic" }
            return lock.manual ? "1 / 2 for gates · ↑ / ↓ to fill or empty · Space for next action · Esc for automatic" : "L to work the lock"
        }
        if s.chauffeur {
            return s.gamepad != nil ? "LB to change destination · B to take over · X for view" :
                "G to change destination · Esc to take over · C to switch views"
        }
        if s.gamepad != nil && s.driving { return "Left stick to steer · RT to accelerate · LT to brake or reverse · A for handbrake · X for view · LB for chauffeur · B to get out" }
        if s.gamepad != nil && s.orbit != nil { return "Left stick to pan · Right stick to orbit · Triggers to zoom · A to walk" }
        if s.gamepad != nil && !s.flying && !s.aboard { return "Left stick to walk · Right stick to look · RB to run · Menu for map" }
        if s.driving { return "W/S to drive · A/D to steer · Space to brake · G for chauffeur · C to switch views · E to get out" }
        if s.flying {
            if s.onCourse {
                return s.gamepad != nil ? "Right stick to look · A to change destination · B to take over" :
                    "Drag to look · G to change destination · Esc or WASD to take over"
            }
            return s.gamepad != nil ? "Left stick to lift and turn · Right stick to fly · A for destinations · X for view" :
                "W/S to fly · A/D to turn · E/Q for height · Shift for speed · C for view · G for destinations · L to land"
        }
        if s.orbit != nil { return "Drag to orbit · WASD or right drag to pan · Scroll to zoom · Double-click to approach" }
        if s.railRiding { return "Drag to look around · C to switch views · N for the next stop · B to alight" }
        if s.aboard { return "Drag to look around · C to switch views · Esc to alight" }
        return "Drag to look · WASD to move · Shift to hurry"
    }

    var body: some View {
        GeometryReader { geo in
            let compact = geo.size.width < 740
            #if os(macOS)
            let dial = min(172,max(122,geo.size.height*0.19))
            #else
            let dial = min(112,max(70,min(geo.size.width,geo.size.height)*0.18))
            #endif
            if s.prefs.centreDot && !s.overlay {
                Circle().fill(.white.opacity(0.9)).frame(width:5,height:5)
                    .overlay(Circle().stroke(.black.opacity(0.75),lineWidth:1))
                    .position(x:geo.size.width/2,y:geo.size.height/2)
                    .allowsHitTesting(false).accessibilityHidden(true)
            }
            VStack(spacing:10) {
                HStack(spacing:3) {
                    if !s.collapsed {
                        Button { s.panel = .front } label: {
                            if compact { Image(systemName:"line.3.horizontal") } else { Label("Menu",systemImage:"line.3.horizontal") }
                        }
                        Button { s.atlas() } label: {
                            if compact { Image(systemName:"map") } else { Label("Map",systemImage:"map") }
                        }.help("Map (G)")
                        Button { s.photo() } label: { Image(systemName:"camera").foregroundStyle(gold) }.help("Save photograph (P)")
                        Button(s.mode) { s.changeMode() }.buttonStyle(ToolStyle(active:true))
                        if s.flying && !compact { Button(s.renderer?.navigation.outside == false ? "Outside" : "Pilot view") { s.changeView() } }
                        if !compact {
                            if !s.aboard { Button(s.flying ? "Orbit" : "Fly") { s.fly() } }
                            Button("Train") { s.go("oxford-station") }
                        }
                        Button { s.settings.toggle() } label: { Image(systemName:"slider.horizontal.3") }.help("More controls")
                    }
                    Button { s.collapsed.toggle(); s.settings = false } label: {
                        Image(systemName:s.collapsed ? "chevron.down" : "chevron.up")
                    }.help(s.collapsed ? "Show toolbar" : "Collapse toolbar")
                }.panel()
                if !s.collapsed && !s.settings {
                    if s.overlay {
                        HStack { SurveyControls(s:s).panel(12); Spacer() }
                    } else if compact || s.lock != nil {
                        ScrollView(.horizontal,showsIndicators:false) { travel }.fixedSize(horizontal:false,vertical:true)
                    } else { travel }
                }
                Spacer()
                if !s.collapsed {
                    HStack(alignment:.bottom) {
                        if s.orbit != nil && s.scale > 0 {
                            let units: [Float] = [0.01,0.02,0.05,0.1,0.2,0.25,0.5,1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000]
                            let span = units.first { $0*s.scale > 63 } ?? 5000
                            VStack {
                                Text(span < 1 ? "\(Int((100*span).rounded())) cm" : "\(Int(span)) m")
                                Rectangle().frame(width:CGFloat(s.scale*span),height:2)
                            }.panel(10)
                        }
                        Spacer()
                        #if os(macOS)
                        Text(hint).font(.system(size:13,weight:.medium)).multilineTextAlignment(.center)
                            .frame(maxWidth:max(220,geo.size.width-2*dial-90)).panel(12).allowsHitTesting(false)
                        #endif
                        Spacer()
                        if s.orbit != nil || s.flying {
                            VStack(spacing:0) {
                                Button { s.north() } label: {
                                    VStack(spacing:0) { Text("N").font(.caption); Image(systemName:"location.north.fill") }
                                        .rotationEffect(.degrees(-Double(s.compass)))
                                }.help("Face north")
                                Button { s.zoom(0.67) } label: { Image(systemName:"plus") }
                                Button { s.zoom(1.5) } label: { Image(systemName:"minus") }
                            }.panel()
                        }
                    }
                }
            }.padding(compact ? 8 : 18).frame(width:geo.size.width,height:geo.size.height)
            if !s.collapsed && !s.settings && !s.overlay {
                Dials(instruments:s.instruments,size:dial) { s.atlas() }
                    #if os(macOS)
                    .padding(18).frame(maxHeight:.infinity,alignment:.bottom)
                    #else
                    .padding(.horizontal,12).padding(.top,64)
                    .frame(maxHeight:.infinity,alignment:.top)
                    #endif
            }
            #if !os(macOS)
            if s.orbit == nil && !s.settings { Sticks(s:s) }
            #endif
            if s.settings {
                ScrollView {
                    HStack {
                        #if os(macOS)
                        Button("Fullscreen") { s.screen.window?.toggleFullScreen(nil) }
                        #endif
                        if !s.insideCellar { Button("OS map") { s.showSurvey() } }
                    }
                    Options(s:s,front:false)
                    Divider()
                    if compact {
                        if s.flying { Button("Change view") { s.changeView() } }
                        Button(s.flying ? "Orbit" : "Fly") { s.fly() }
                        Button("Railway") { s.go("oxford-station") }
                    }
                    SimulationControls(s:s)
                    if let camera = SurveyCamera(s) {
                        HStack {
                            Link("Street View ↗",destination:camera.street)
                            Spacer()
                            Link("Earth ↗",destination:camera.earth)
                        }.padding(8)
                    }
                }.frame(width:290,height:min(geo.size.height-108,460)).panel(12)
                    .position(x:min(geo.size.width-166,geo.size.width/2+130),y:min(geo.size.height-108,460)/2+92)
            }
        }
    }

    @ViewBuilder var travel: some View {
        SimulationTravel(s:s)
    }
}

#if !os(macOS)
private struct Sticks: View {
    @ObservedObject var s: Session
    @State private var fast = false

    private func stick(_ label: String, update: @escaping (SIMD2<Float>)->Void) -> some View {
        Stick(label:label,update:update)
    }
    var body: some View {
        VStack {
            Spacer()
            HStack(alignment:.bottom) {
                VStack {
                    if s.driving {
                        Text("Brake").panel(12).gesture(DragGesture(minimumDistance:0)
                            .onChanged { _ in s.keys.insert(" ") }
                            .onEnded { _ in s.keys.remove(" ") })
                    } else if !s.aboard {
                        Button("Fast") { fast.toggle(); s.fast = fast }.buttonStyle(ToolStyle(active:fast)).panel()
                    }
                    stick(s.driving ? "Steer and accelerate" : s.flying ? "Turn and lift" : "Walk") { s.left = $0 }
                }
                Spacer()
                stick(s.flying && !s.onCourse ? "Fly" : "Look around") { s.right = $0 }
            }
        }.padding(.horizontal,18).padding(.bottom,10)
        .onDisappear { s.left = .zero; s.right = .zero; s.fast = false; s.keys.remove(" ") }
    }
}

private struct Stick: View {
    let label: String
    let update: (SIMD2<Float>)->Void
    @State private var offset = CGSize.zero
    var body: some View {
        ZStack {
            Circle().fill(ink.opacity(0.31)).overlay(Circle().stroke(paper.opacity(0.53)))
            Circle().stroke(paper.opacity(0.52),style:StrokeStyle(lineWidth:1,dash:[1,5])).padding(14)
            Circle().fill(gold.opacity(0.88)).frame(width:38,height:38).offset(offset)
        }.frame(width:116,height:116).contentShape(Circle())
            .accessibilityLabel(label)
            .gesture(DragGesture(minimumDistance:0,coordinateSpace:.local)
                .onChanged { g in
                    let v = SIMD2(Float(g.location.x-58),Float(58-g.location.y))
                    let unit = v/max(39,simd_length(v))
                    offset = CGSize(width:CGFloat(unit.x)*39,height:-CGFloat(unit.y)*39)
                    update(unit)
                }.onEnded { _ in offset = .zero; update(.zero) })
    }
}
#endif
