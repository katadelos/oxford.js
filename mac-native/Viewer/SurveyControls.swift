import SwiftUI

// Same control points and compass convention as viewer/map.js.
struct SurveyCamera {
    let lat, lon: String
    let altitude, heading, tilt: Double

    @MainActor init?(_ session: Session) {
        guard let nav = session.renderer?.navigation, let map = session.map else { return nil }
        let p = nav.position
        let grid = map.grid(p.x,p.z)
        let a = Double(grid.x), b = Double(grid.y)
        lat = String(format:"%.7f",51.75488176-0.00000009171*a-0.00000899051*b)
        lon = String(format:"%.7f",-1.26253608+0.00001448614*a-0.00000014631*b)
        altitude = Double(p.y)
        heading = (360+Double(nav.yaw-surveyNorth)*180 / .pi).truncatingRemainder(dividingBy:360)
        tilt = 90+Double(nav.pitch)*180 / .pi
    }

    var street: URL {
        URL(string:"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=\(lat),\(lon)&heading=\(heading)")!
    }
    var earth: URL {
        URL(string:"https://earth.google.com/web/@\(lat),\(lon),65a,225d,35y,346h,55t,0r")!
    }
    var library: URL {
        let zoom = min(18,max(14,log2(940000/max(altitude,1))))
        return URL(string:"https://maps.nls.uk/geo/explore/#zoom=\(zoom)&lat=\(lat)&lon=\(lon)&layers=168&b=ESRIWorld&o=100")!
    }
    func save() throws -> URL {
        let data = """
        <?xml version="1.0" encoding="UTF-8"?>
        <kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>oxford.js</name>
        <Camera><longitude>\(lon)</longitude><latitude>\(lat)</latitude><altitude>\(altitude)</altitude>
        <heading>\(heading)</heading><tilt>\(tilt)</tilt><altitudeMode>relativeToGround</altitudeMode></Camera>
        <Placemark><visibility>0</visibility><Point><coordinates>\(lon),\(lat)</coordinates></Point></Placemark>
        </Document></kml>
        """
        #if os(macOS)
        let root = URL.downloadsDirectory
        #else
        let root = URL.documentsDirectory
        #endif
        let stamp = Date.now.ISO8601Format().replacingOccurrences(of:":",with:"-")
        let file = root.appendingPathComponent("Oxford-\(stamp).kml")
        try Data(data.utf8).write(to:file,options:.withoutOverwriting)
        return file
    }
}

struct SurveyControls: View {
    @ObservedObject var s: Session

    var body: some View {
        VStack(alignment:.leading,spacing:5) {
            HStack {
                Text("Map opacity").fontWeight(.medium)
                Spacer()
                Text("\(Int((s.opacity*100).rounded()))%").monospacedDigit()
                Button { s.overlay = false } label: { Image(systemName:"xmark") }.help("Close OS map")
            }
            Slider(value:$s.opacity,in:0...1)
            HStack {
                Button("Top view") { s.showSurvey(top:true) }
                Button("Contours") { s.contours.toggle() }.tint(s.contours ? .yellow : .white)
                Button("KML") {
                    do {
                        if let file = try SurveyCamera(s)?.save() { s.message("Camera saved to "+file.lastPathComponent) }
                    } catch { s.message(error.localizedDescription) }
                }
            }
            Toggle("Plot outlines",isOn:$s.plots).toggleStyle(.switch)
            if s.plots { Text("Red plots · Blue centres · Green model kerbs").font(.caption) }
            if let camera = SurveyCamera(s) {
                Link("OS 25 inch · National Library of Scotland ↗",destination:camera.library).font(.caption)
            }
            Text("Includes revisions after 1897").font(.caption)
        }.frame(width:274)
    }
}
