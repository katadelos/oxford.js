import SwiftUI

private let pine = Color(red:0.098,green:0.235,blue:0.212)
private let parchment = Color(red:1,green:0.953,blue:0.828)
private let umber = Color(red:0.161,green:0.122,blue:0.09)
private let gilt = Color(red:0.957,green:0.824,blue:0.55)

private extension View {
    func printPanel(dark: Bool = false, explore: Bool = false) -> some View {
        let shape = RoundedRectangle(cornerRadius:14)
        return foregroundStyle(dark ? parchment : umber)
            .background(dark ? (explore ? umber : pine) : parchment,in:shape)
            .overlay(shape.stroke(dark ? gilt : umber.opacity(0.68),lineWidth:1))
            .shadow(color:umber.opacity(0.24),radius:5,y:3)
    }
}

private struct MapButton: ButtonStyle {
    var primary = false
    @Environment(\.isEnabled) private var enabled
    @State private var hovered = false
    func makeBody(configuration: Configuration) -> some View {
        let over = hovered || configuration.isPressed
        configuration.label
            .font(.custom("Georgia",size:17))
            .padding(.horizontal,13).frame(minWidth:42,minHeight:44)
            .foregroundStyle(primary ? umber : parchment)
            .background(primary ? (over ? parchment : gilt) : Color.white.opacity(over ? 0.17 : 0.065),
                        in:RoundedRectangle(cornerRadius:9))
            .opacity(enabled ? 1 : 0.53).contentShape(Rectangle())
            .onHover { hovered = $0 }
    }
}

private struct PlaceSearch: View {
    @ObservedObject var s: Session
    @FocusState private var editing: Bool
    private func key(_ text: String) -> String {
        text.folding(options:[.caseInsensitive,.diacriticInsensitive],locale:Locale(identifier:"en_GB"))
            .filter { $0.isLetter || $0.isNumber }
    }
    private var results: [Int] {
        var q = key(s.query)
        if q.isEmpty { return [] }
        if q.hasPrefix("horsepath") { q.remove(at:q.index(q.startIndex,offsetBy:4)) }
        let places = s.places
        var ranked = [(index:Int,score:Int)]()
        for (id,place) in places.enumerated() {
            let name = key(place.name), alias = s.map?.atlas.aliases[place.name].map(key)
            func score(_ k: String) -> Int? {
                guard let range = k.range(of:q) else { return nil }
                return k.distance(from:k.startIndex,to:range.lowerBound)
            }
            if let position = alias.flatMap(score) ?? score(name) {
                ranked.append((id,name == q ? -1 : position))
            }
        }
        return ranked.sorted { $0.score < $1.score }.prefix(8).map(\.index)
    }
    private func choose(_ index: Int) {
        editing = false
        s.map?.focus(index)
    }
    var body: some View {
        let matches = results
        VStack(alignment:.leading,spacing:6) {
            HStack(spacing:9) {
                Image(systemName:"magnifyingglass")
                TextField("Find a place…",text:$s.query)
                    .environment(\.colorScheme,.light)
                    .textFieldStyle(.plain).foregroundStyle(umber).font(.custom("Georgia",size:16))
                    .focused($editing)
                    .onChange(of:s.query) { _,query in
                        s.searchIndex = 0
                        if query.isEmpty { editing = false }
                    }
                    .onSubmit { if matches.indices.contains(s.searchIndex) { choose(matches[s.searchIndex]) } }
                    .onKeyPress(keys:[.upArrow,.downArrow]) { press in
                        guard !matches.isEmpty else { return .ignored }
                        s.searchIndex = (s.searchIndex+matches.count+(press.key == .upArrow ? -1 : 1))%matches.count
                        return .handled
                    }
                if !s.query.isEmpty {
                    Button { s.query = "" } label: { Image(systemName:"xmark.circle.fill") }
                        .accessibilityLabel("Clear search")
                }
            }.padding(.horizontal,14).frame(height:45).printPanel()
            if !s.query.isEmpty {
                ScrollViewReader { proxy in
                    ScrollView {
                        VStack(spacing:0) {
                            ForEach(matches.indices,id:\.self) { row in
                                let id = matches[row]
                                Button { choose(id) } label: {
                                    Text(s.places[id].name).font(.custom("Georgia",size:16))
                                        .padding(.horizontal,11).frame(maxWidth:.infinity,minHeight:43,alignment:.leading)
                                        .background(umber.opacity(row == s.searchIndex ? 0.11 : 0),in:RoundedRectangle(cornerRadius:8))
                                        .contentShape(Rectangle())
                                }.onHover { if $0 { s.searchIndex = row } }.id(row)
                            }
                            if matches.isEmpty { Text("No places found").padding(12) }
                        }
                    }.frame(maxHeight:CGFloat(max(1,matches.count))*44)
                        .onChange(of:s.searchIndex) { _,index in proxy.scrollTo(index) }
                }.padding(6).printPanel()
            }
        }.tint(pine).frame(maxWidth:294)
    }
}

struct IllustratedMap: View {
    @ObservedObject var s: Session

    private var hint: String {
        if s.directing { return "Where shall the chauffeur take you?" }
        if s.booking { return "Where shall the coachman take you?" }
        if s.routingFlight { return "Where would you like to fly?" }
        if let service = s.map?.timetable { return service }
        return s.fromMenu ? "Choose where to start" : "Choose a place to visit"
    }

    private var travel: some View {
        let motors = s.motor?.vehicles ?? []
        let vehicle = motors.indices.contains(s.vehicle) ? motors[s.vehicle] : nil
        return Menu {
            Button("On foot") { s.vehicle = -1 }
            ForEach(["Motor cars","Horse-drawn"],id:\.self) { name in
                Section(name) {
                    ForEach(motors.indices.filter { (motors[$0].kind == nil) == (name == "Motor cars") },id:\.self) { id in
                        Button { s.vehicle = id } label: {
                            if s.vehicle == id { Label(motors[id].make,systemImage:"checkmark") }
                            else { Text(motors[id].make) }
                        }
                    }
                }
            }
        } label: {
            HStack(spacing:8) {
                Image(systemName:vehicle == nil ? "figure.walk" : vehicle?.kind == nil ? "car.side" : "figure.equestrian.sports")
                Text(vehicle?.make ?? "On foot").lineLimit(1).minimumScaleFactor(0.72)
                Spacer(minLength:0)
                Image(systemName:"chevron.down").font(.caption)
            }.font(.custom("Georgia",size:16)).padding(.horizontal,12)
                .frame(width:204,height:44)
                .background(Color.white.opacity(0.075),in:RoundedRectangle(cornerRadius:9))
        }
        #if os(macOS)
        .menuStyle(.borderlessButton)
        #endif
        .menuIndicator(.hidden).fixedSize()
            .accessibilityLabel("How to travel")
    }

    @ViewBuilder private func choice(_ place: Place, compact: Bool) -> some View {
        let layout = compact ? AnyLayout(VStackLayout(spacing:6)) : AnyLayout(HStackLayout(spacing:7))
        let routing = s.routing
        let walk = s.map?.atlas.stations.contains(place.name) == true ? "To platform" : "Go on foot"
        let action = s.routingFlight ? "Fly here" : routing ? "Drive here" : s.vehicle == -1 ? walk : "Drive"
        layout {
            VStack(alignment:compact ? .center : .leading,spacing:2) {
                Text(place.name).font(.custom("Georgia",size:compact ? 17 : 20))
                    .lineLimit(2).minimumScaleFactor(0.8)
                if !s.routeNotice.isEmpty {
                    Text(s.routeNotice).foregroundStyle(gilt).font(.custom("Georgia",size:14))
                }
            }.padding(.horizontal,11)
            if !routing { travel }
            HStack(spacing:7) {
                if !routing { Button("View") { s.travel(view:true) }.buttonStyle(MapButton()) }
                Button(action) { s.travel() }
                    .buttonStyle(MapButton(primary:true)).disabled(!s.reachable)
            }
        }.padding(7).printPanel(dark:true,explore:true)
    }

    private var survey: some View {
        VStack(alignment:.leading,spacing:6) {
            Button(s.survey ? "Hide OS map" : "OS map") { _ = s.press("m") }
                .font(.custom("Georgia",size:16)).padding(.horizontal,12).frame(minHeight:41)
            if s.survey {
                VStack(alignment:.leading,spacing:8) {
                    Text("Map opacity   \(Int(s.opacity*100))%")
                    Slider(value:$s.opacity,in:0...1).frame(width:184)
                        .onChange(of:s.opacity) { _,v in s.map?.opacity(v) }
                    Button("Top view") { s.top() }.buttonStyle(MapButton())
                    Text("OS 25-inch · National Library of Scotland\nIncludes later revisions").font(.caption)
                }.padding(10)
            }
        }.printPanel(dark:true,explore:s.fromMenu)
    }

    private func tool(_ image: String,_ description: String,_ action: @escaping () -> Void) -> some View {
        Button(action:action) {
            Image(systemName:image).font(.system(size:19)).frame(width:43,height:43).contentShape(Rectangle())
        }.help(description).accessibilityLabel(description)
    }

    var body: some View {
        GeometryReader { geometry in
            let compact = geometry.size.width < 726
            let lower: CGFloat = compact && s.selected != nil ? (s.routing ? 114 : 146) : 0
            ZStack {
                if let map = s.map {
                    #if os(macOS)
                    PlanView(map:map)
                    #else
                    PlanView(map:map).ignoresSafeArea()
                    #endif
                }
                VStack {
                    HStack(alignment:.top) {
                        PlaceSearch(s:s)
                        Spacer(minLength:10)
                        Button { s.back() } label: {
                            if s.fromMenu { Label("Menu",systemImage:"arrow.left").padding(.horizontal,12).font(.custom("Georgia",size:18)) }
                            else { Image(systemName:"xmark").font(.system(size:17)) }
                        }.frame(minWidth:44,minHeight:44).printPanel(dark:true,explore:s.fromMenu).help("Close map")
                    }
                    Spacer(minLength:0)
                }.padding(18).zIndex(2)
                VStack(spacing:8) {
                    Spacer(minLength:0)
                    HStack(alignment:.bottom) {
                        survey
                        Spacer(minLength:8)
                        VStack(spacing:0) {
                            if !s.fromMenu { tool("location","Show my position") { s.map?.locate() } }
                            tool("plus","Zoom in") { s.map?.zoom(1.5) }
                            tool("minus","Zoom out") { s.map?.zoom(1/1.5) }
                        }.padding(3).printPanel(dark:true,explore:s.fromMenu)
                    }.padding(.bottom,lower)
                }.padding(18)
                VStack(spacing:8) {
                    Spacer(minLength:0)
                    if s.gamepad != nil && geometry.size.height > 540 {
                        Text(s.routingFlight ? "LB to mark the crosshair · A to fly · B to go back" :
                            s.routing ? "LB to mark the crosshair · A to drive · B to go back" :
                            "LB / RB to change vehicle · A to travel · B to go back")
                            .font(.callout).padding(9).printPanel()
                    }
                    if let place = s.selected { choice(place,compact:compact) }
                    else {
                        Text(hint).font(.custom("Georgia-Italic",size:16)).padding(.horizontal,16)
                            .padding(.vertical,10).printPanel()
                    }
                }.padding(.horizontal,compact ? 0 : 114).padding(18)
            }.buttonStyle(.plain).tint(parchment)
        }
    }
}

struct Hire: View {
    @ObservedObject var s: Session

    private func choice(_ kind: String, compact: Bool) -> some View {
        let key = kind.isEmpty ? "first" : kind
        let info = s.map?.printInfo[key]
        let waiting = kind.isEmpty ? !s.waiting.isEmpty : s.waiting.contains(kind)
        let selected = s.cabKind == kind
        let title = info?.title ?? kind.capitalized
        let caption = waiting ? "Awaiting hire at the rank" : info?.caption ?? ""
        return Button {
            s.cabKind = kind
            s.declined = false
        } label: {
            HStack(spacing:10) {
                if let print = s.map?.illustrations[key] {
                    Image(decorative:print,scale:3).resizable().scaledToFit().frame(width:compact ? 68 : 96)
                }
                VStack(alignment:.leading,spacing:3) {
                    Text(title).font(.custom("Georgia",size:18))
                    Text(caption).font(.custom("Georgia-Italic",size:14)).foregroundStyle(waiting ? pine : umber.opacity(0.78))
                }
                Spacer(minLength:0)
                Image(systemName:selected ? "largecircle.fill.circle" : "circle")
                    .foregroundStyle(pine).font(.system(size:18))
            }
            .padding(.horizontal,9).frame(minHeight:compact ? 54 : 72)
            .background(selected ? Color(red:0.91,green:0.85,blue:0.72) : .clear,in:RoundedRectangle(cornerRadius:9))
            .overlay(RoundedRectangle(cornerRadius:9).stroke(selected ? Color(red:0.62,green:0.5,blue:0.28) : .clear))
            .contentShape(Rectangle())
        }.accessibilityLabel(title+", "+caption).accessibilityAddTraits(selected ? .isSelected : [])
    }

    var body: some View {
        GeometryReader { geometry in
            let compact = geometry.size.height < 540 || geometry.size.width < 390
            let height = CGFloat(s.cabChoices.count)*(compact ? 55 : 73)+8
            let border = Color(red:0.69,green:0.59,blue:0.38)
            let card = UnevenRoundedRectangle(topLeadingRadius:20,topTrailingRadius:20)
            ZStack(alignment:.bottom) {
                pine.opacity(0.38).ignoresSafeArea().onTapGesture { s.back() }
                VStack(spacing:6) {
                    Text("Carriages for Hire").font(.custom("Georgia",size:23))
                        .frame(maxWidth:.infinity,minHeight:compact ? 44 : 52)
                        .overlay(alignment:.trailing) {
                            Button { s.back() } label: {
                                Image(systemName:"xmark").frame(width:44,height:44).contentShape(Rectangle())
                            }.accessibilityLabel("Close")
                        }
                    VStack(spacing:2) { Rectangle().frame(height:1); Rectangle().frame(height:1) }
                        .foregroundStyle(border)
                    ScrollViewReader { proxy in
                        ScrollView {
                            VStack(spacing:0) {
                                ForEach(s.cabChoices,id:\.self) { kind in
                                    choice(kind,compact:compact).id(kind)
                                    if kind != s.cabChoices.last { Divider().overlay(border.opacity(0.48)) }
                                }
                            }.padding(.vertical,4)
                        }.scrollBounceBehavior(.basedOnSize)
                            .onChange(of:s.cabKind) { _,kind in proxy.scrollTo(kind) }
                    }.frame(height:max(58,min(height,geometry.size.height-163)))
                    Button { s.hail() } label: {
                        Text(s.declined ? "No cab free · Try again" : s.cabKind.isEmpty ? "Hail the first cab" : "Hail a "+s.cabKind.capitalized)
                            .font(.custom("Georgia",size:18)).frame(maxWidth:.infinity,minHeight:49)
                            .foregroundStyle(parchment).background(pine)
                            .overlay(Rectangle().strokeBorder(gilt,lineWidth:1))
                            .overlay(Rectangle().inset(by:3).stroke(gilt,lineWidth:1))
                    }
                }.buttonStyle(.plain).padding(.horizontal,14).padding(.bottom,15)
                    .frame(maxWidth:440).foregroundStyle(umber)
                    .background(Color(red:0.969,green:0.937,blue:0.851),in:card)
                    .overlay(card.stroke(border)).shadow(color:umber.opacity(0.18),radius:14,y:-6)
            }.frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.bottom)
        }
    }
}
