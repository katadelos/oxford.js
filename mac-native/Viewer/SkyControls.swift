import SwiftUI
import QuartzCore

struct SkyControls: View {
    @Binding var air: Atmosphere
    @State private var expanded = false

    private func dial(_ title: String, _ value: Binding<Double>, _ text: String,
                      _ range: ClosedRange<Double>, step: Double) -> some View {
        VStack(spacing:2) {
            HStack { Text(title); Spacer(); Text(text).monospacedDigit() }
            Slider(value:value,in:range,step:step) { Text(title) }.labelsHidden()
                .accessibilityValue(text)
        }.padding(.vertical,3)
    }

    private func percent(_ title: String, _ value: Binding<Float>) -> some View {
        dial(title,Binding(get:{ Double(value.wrappedValue) },set:{ value.wrappedValue = Float($0) }),
             "\(Int((100*value.wrappedValue).rounded()))%",0...1,step:0.01)
    }

    private func angle(_ field: WritableKeyPath<SolarClock,Double>, _ reading: Double) -> Binding<Double> {
        Binding(get:{ reading }, set:{ value in
            var clock = air.clock
            clock.pause(at:CACurrentMediaTime())
            let angles = clock.angles(at:0)
            clock.manual = true
            clock.bearing = angles.bearing
            clock.elevation = angles.elevation
            clock[keyPath:field] = value
            air.clock = clock
        })
    }

    @ViewBuilder
    private func sun(_ now: Double) -> some View {
        let minutes = air.clock.time(at:now)
        let time = air.clock.manual ? "Manual" : String(format:"%02d:%02d",Int(minutes)/60,Int(minutes)%60)
        let position = air.clock.angles(at:now)
        dial("Solar time",Binding(get:{ min(1439,minutes) },set:{ value in
            var clock = air.clock
            clock.start = nil
            clock.minutes = value
            clock.manual = false
            air.clock = clock
        }),time,0...1439,step:1)
        Picker("Sun path",selection:Binding(get:{ air.clock.declination },set:{ value in
            var clock = air.clock
            clock.declination = value
            clock.manual = false
            air.clock = clock
        })) {
            Text("June").tag(23.44)
            Text("Equinox").tag(0.0)
            Text("December").tag(-23.44)
        }
        dial("Bearing from north",angle(\.bearing,position.bearing),
             String(format:"%.1f°",position.bearing),0...360,step:0.1)
        dial("Elevation",angle(\.elevation,position.elevation),
             String(format:"%.1f°",position.elevation),-90...90,step:0.1)
    }

    var body: some View {
        DisclosureGroup("Dev tools",isExpanded:$expanded) {
            Toggle("Override presets",isOn:Binding(get:{ air.overridePresets },set:{ enabled in
                var next = air
                next.clock.pause(at:CACurrentMediaTime())
                next.overridePresets = enabled
                air = next
            }))
            if air.overridePresets {
                HStack {
                    Button(air.clock.start == nil ? "Play day" : "Pause") {
                        var clock = air.clock
                        if clock.start == nil {
                            clock.manual = false
                            clock.start = CACurrentMediaTime()
                        } else { clock.pause(at:CACurrentMediaTime()) }
                        air.clock = clock
                    }
                    Picker("Length of one day",selection:Binding(get:{ air.clock.length },set:{ value in
                        var clock = air.clock
                        if clock.start != nil {
                            let now = CACurrentMediaTime()
                            clock.pause(at:now)
                            clock.start = now
                        }
                        clock.length = value
                        air.clock = clock
                    })) {
                        Text("Day in 15 sec").tag(15)
                        Text("Day in 1 min").tag(60)
                        Text("Day in 5 min").tag(300)
                        Text("Day in 1 hour").tag(3600)
                        Text("Real time").tag(86400)
                    }.labelsHidden()
                }
                TimelineView(.animation(minimumInterval:0.1,paused:air.clock.start == nil)) { _ in
                    VStack(alignment:.leading,spacing:5) { sun(CACurrentMediaTime()) }
                }
                Text("Adjust either angle to pause the sun. Scrub time or press Play day to follow the Oxford sun path.")
                    .font(.caption).foregroundStyle(.secondary).fixedSize(horizontal:false,vertical:true)
                percent("Cloud cover",$air.custom.cover)
                percent("Haze",$air.custom.haze)
                Picker("Precipitation",selection:$air.custom.type) {
                    Text("Rain").tag(4)
                    Text("Snow").tag(6)
                    Text("Thunderstorm").tag(5)
                }
                percent("Intensity",Binding(get:{ air.custom.amount },set:{ value in
                    air.custom.setAmount(value,at:CACurrentMediaTime())
                }))
                Text("Rain and snow bring cloud and mist. Set intensity to zero for dry weather.")
                    .font(.caption).foregroundStyle(.secondary).fixedSize(horizontal:false,vertical:true)
            }
        }.padding(.vertical,6)
    }
}
