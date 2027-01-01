import simd

// Positions and times travel with the castings from breweryMachinery.js.
// The connecting rod runs from the crank pin to a sliding crosshead.
// Its projected length changes as the pin moves above and below the guide.
struct BreweryMachine: Decodable {
    struct Linkage: Decodable {
        enum Piece: String, Decodable { case rod, slider }
        let `throw`, length: Float
        let part: Piece
    }
    struct Gauge: Decodable {
        let reading, ripple: Float
    }
    let gauge: Gauge?
    let name: String
    let at, axis: SIMD3<Float>
    let yaw, rpm, start, end: Float
    let linkage: Linkage?

    func draw(_ activity: Activity, seconds: Float) {
        let bearing = yAxis(yaw)
        let phase = (min(end,max(start,seconds))-start) * rpm * .pi / 30
        var point = at
        var rotation = bearing
        if let gauge {
            let load = max(0, min(1, (seconds-start)/60, (end-seconds)/60))
            let reading = load*(gauge.reading+gauge.ripple*sin(phase))
            rotation *= zAxis((30-reading) * .pi/40)
        } else if let link = linkage {
            let y = link.throw * cos(phase), z = link.throw * sin(phase)
            switch link.part {
            case .rod:
                point += bearing.act(SIMD3(0,y,z))
                rotation *= xAxis(asin(y/link.length))
            case .slider:
                point += bearing.act(SIMD3(0,0,z+sqrt(link.length*link.length-y*y)))
            }
        } else {
            rotation *= simd_quatf(angle:phase,axis:axis)
        }
        activity.place(name,at:point,rotation:rotation,scale:1)
    }
}
