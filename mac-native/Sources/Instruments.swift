import SwiftUI
import simd

struct Journey: Equatable {
    let point: SIMD2<Float>
    let heading: Float
    var mph: Float = 0
    var limit: Int = 0
}

final class Instruments: ObservableObject {
    @Published private(set) var reading: Journey?
    @Published private(set) var sheet: CGImage?
    private(set) var shift = SIMD2<Float>.zero
    private var centre = SIMD2<Float>.zero
    private var next: Double = 0
    private var focus = SIMD2<Float>.zero
    private var pending = false

    func update(_ renderer: Renderer, map: Map, visible: Bool) {
        let nav = renderer.navigation
        let allowed = nav.aboard != 4 && nav.aboard != 14
        guard visible, renderer.orbit == nil, !renderer.cellar.below, allowed, renderer.survey.opacity == 0 else {
            if reading != nil { reading = nil; sheet = nil }
            return
        }
        let now = CACurrentMediaTime()
        guard now >= next else { return }
        next = now+1/24.0
        let trip = Journey(point:SIMD2(nav.position.x,nav.position.z),heading:nav.yaw,
                           mph:Float(nav.player?.speed ?? 0)*0.002237,limit:nav.aboard == 3 ? 30 : 0)
        focus = map.grid(trip.point.x,trip.point.y)
        let span: Float = trip.limit > 0 ? 620 : 410
        let distance = simd_reduce_max(abs(focus-centre))
        if sheet != nil && (reading?.limit != trip.limit || distance > span*0.45) { sheet = nil }
        if !pending && (sheet == nil || distance > span*0.24) {
            // Path clipping and rasterization can take several display
            // intervals in town. Keep panning the existing print meanwhile.
            pending = true
            DispatchQueue.global(qos:.userInitiated).async { [weak self, paths = map.paths, focus] in
                let image = Map.miniature(focus,span:span,paths:paths)
                DispatchQueue.main.async { [weak self] in
                    guard let self else { return }
                    self.pending = false
                    guard self.reading?.limit == trip.limit, simd_reduce_max(abs(self.focus-focus)) < span*0.4 else { return }
                    self.centre = focus
                    self.shift = (focus-self.focus)*(2/span)
                    self.sheet = image
                }
            }
        }
        guard reading != trip else { return }
        shift = (centre-focus)*(2/span)
        reading = trip
    }

}

private let brass = Color(red:0.93,green:0.8,blue:0.52)
private let cream = Color(red:1,green:0.96,blue:0.84)
private let enamel = Color(red:0.13,green:0.09,blue:0.06)

private extension View {
    func bezel(_ side: CGFloat) -> some View {
        frame(width:side,height:side)
            .clipShape(Circle())
            .overlay(Circle().strokeBorder(enamel,lineWidth:5))
            .overlay(Circle().strokeBorder(brass,lineWidth:2))
            .overlay(Circle().inset(by:4).strokeBorder(brass,lineWidth:1))
            .shadow(color:.black.opacity(0.4),radius:5,y:3)
    }
}

struct Dials: View {
    @ObservedObject var instruments: Instruments
    let size: CGFloat
    var open: () -> Void = {}

    var body: some View {
        if let trip = instruments.reading, let sheet = instruments.sheet {
            HStack(alignment:.bottom) {
                ZStack(alignment:.top) {
                    Image(decorative:sheet,scale:1)
                        .resizable().frame(width:size*2,height:size*2)
                        .offset(x:CGFloat(instruments.shift.x)*size,y:CGFloat(instruments.shift.y)*size)
                        .frame(width:size,height:size)
                    Text("N").font(.custom("Georgia-Bold",fixedSize:size*0.105))
                        .foregroundStyle(cream).padding(.horizontal,7).padding(.vertical,4)
                        .background(enamel,in:Capsule())
                    Canvas { ctx, area in
                        ctx.translateBy(x:area.width/2,y:area.height/2)
                        ctx.rotate(by:.radians(Double(trip.heading-surveyNorth)))
                        let r = size*0.085
                        var p = Path()
                        p.move(to:CGPoint(x:0,y:-r))
                        p.addLine(to:CGPoint(x:r*0.8,y:r))
                        p.addLine(to:CGPoint(x:0,y:r*0.61))
                        p.addLine(to:CGPoint(x:-r*0.8,y:r))
                        p.closeSubpath()
                        ctx.fill(p,with:.color(Color(red:0.61,green:0.15,blue:0.1)))
                        ctx.stroke(p,with:.color(cream),lineWidth:1.4)
                    }.frame(width:size,height:size)
                }.bezel(size).contentShape(Circle()).onTapGesture(perform:open)
                    .accessibilityLabel("Open illustrated map").accessibilityAddTraits(.isButton)
                Spacer()
                if trip.limit > 0 { speedometer(trip).bezel(size*0.9) }
            }
        }
    }

    private func speedometer(_ trip: Journey) -> some View {
        Canvas { ctx, area in
            let centre = CGPoint(x:area.width/2,y:area.height/2)
            let k = area.width/120
            ctx.translateBy(x:centre.x,y:centre.y)
            ctx.scaleBy(x:k,y:k)
            ctx.fill(Path(ellipseIn:CGRect(x:-60,y:-60,width:120,height:120)),
                     with:.radialGradient(Gradient(colors:[Color(red:0.28,green:0.2,blue:0.16),enamel]),
                                          center:.zero,startRadius:0,endRadius:60))
            func point(_ value: CGFloat,_ r: CGFloat) -> CGPoint {
                let t = (value/CGFloat(trip.limit)-0.5)*4*CGFloat.pi/3
                return CGPoint(x:sin(t)*r,y:-cos(t)*r)
            }
            var rim = Path()
            rim.addArc(center:.zero,radius:54,startAngle:.degrees(-210),endAngle:.degrees(30),clockwise:false)
            ctx.stroke(rim,with:.color(brass),lineWidth:1.5)
            for i in 0...trip.limit {
                let v = CGFloat(i), major = i%5 == 0
                var tick = Path()
                tick.move(to:point(v,52))
                tick.addLine(to:point(v,major ? 44 : 48))
                ctx.stroke(tick,with:.color(brass),lineWidth:major ? 1.5 : 0.7)
                if i%(trip.limit/4) == 0 {
                    ctx.draw(Text(String(i)).font(.custom("Georgia",fixedSize:12)).foregroundColor(cream),
                             at:point(v,35))
                }
            }
            var hand = Path()
            hand.move(to:point(min(CGFloat(trip.limit),CGFloat(trip.mph)),51))
            hand.addLine(to:CGPoint(x:0,y:0))
            ctx.stroke(hand,with:.color(Color(red:0.94,green:0.38,blue:0.2)),lineWidth:2.6)
            ctx.fill(Path(ellipseIn:CGRect(x:-4,y:-4,width:8,height:8)),with:.color(brass))
            ctx.draw(Text(String(Int(trip.mph.rounded()))).font(.custom("Georgia",fixedSize:24)).foregroundColor(cream),
                     at:CGPoint(x:0,y:20))
            ctx.draw(Text("mph").font(.custom("Georgia-Italic",fixedSize:14)).foregroundColor(brass),at:CGPoint(x:0,y:40))
        }.accessibilityLabel("\(Int(trip.mph.rounded())) miles per hour")
    }
}
