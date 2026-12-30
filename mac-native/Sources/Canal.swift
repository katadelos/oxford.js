import Metal
import simd

final class LockDisplay {
    private struct Site: Decodable {
        let name, number: String
        let x, z, high, low, axis: Double
        var centre: SIMD3<Float> { SIMD3(Float(x),Float(high),Float(z)) }
    }

    private let halfLength, halfWidth: Double
    private let sites: [Site]

    init(directory: URL, names: [String]) throws {
        struct Chart: Decodable {
            let halfLength, halfWidth: Double
            let locks: [Site]
        }
        let data = try Data(contentsOf: directory.appendingPathComponent("canal.json"))
        let chart = try JSONDecoder().decode(Chart.self, from: data)
        halfLength = chart.halfLength
        halfWidth = chart.halfWidth
        sites = try names.map { name in
            guard let site = chart.locks.first(where: { $0.name == name }) else { throw CocoaError(.fileReadCorruptFile) }
            return site
        }
    }

    func place(_ index: Int, water: Double, flags: UInt32, action: UInt32, progress: Double, activity: Activity) {
        guard sites.indices.contains(index) else { return }
        var gates = SIMD2<Double>.zero, paddles = SIMD2<Double>.zero
        for i in 0..<2 {
            let turn = action == UInt32(i+1) ? progress : 0
            gates[i] = flags & (4 << i) == 0 ? turn : 1-turn
            if action == UInt32(i+3) { paddles[i] = max(0, min(1, progress/0.08, (1-progress)/0.08)) }
        }
        show(sites[index], water: water, gates: gates, paddles: paddles, activity: activity)
    }

    // Match the packed Vertex and Pose used by the building pipeline.
    // A movable chamber writes both the depth prepass and river surface.
    private struct Corner {
        var point: MTLPackedFloat3
        let normal: UInt32 = 0x7f00
        let colour: UInt32 = 0x0000ffff
        let uv: SIMD2<Float16>
        init(_ x: Float, _ z: Float) {
            point = MTLPackedFloat3Make(x,0,z)
            uv = SIMD2(Float16(x),Float16(z))
        }
    }
    private struct Pond {
        let x, y, z, position: MTLPackedFloat3
        let tint: UInt32
        let flags: UInt32 = 1
    }
    private var pools: [Pond] = []
    private lazy var corners: [Corner] = {
        let x = Float(halfLength+0.02), z = Float(halfWidth+0.06)
        return [Corner(-x,-z),Corner(-x,z),Corner(x,-z),Corner(x,z)]
    }()
    var seesWater: Bool { !pools.isEmpty }

    func water(_ encoder: MTLRenderCommandEncoder) {
        guard seesWater else { return }
        corners.withUnsafeBytes { bytes in
            encoder.setVertexBytes(bytes.baseAddress!,length:bytes.count,index:1)
        }
        pools.withUnsafeBytes { bytes in
            encoder.setVertexBytes(bytes.baseAddress!,length:bytes.count,index:2)
            // No growth instances. The shared vertex function still
            // requires a bound shoot buffer on an otherwise empty pass.
            encoder.setVertexBytes(bytes.baseAddress!,length:bytes.count,index:6)
        }
        encoder.drawPrimitives(type:.triangleStrip,vertexStart:0,vertexCount:4,instanceCount:pools.count)
    }

    func begin() { pools.removeAll(keepingCapacity: true) }

    private func show(_ site: Site, water: Double, gates: SIMD2<Double>,
                          paddles: SIMD2<Double>, activity: Activity) {
        let centre = site.centre
        let c = Float(cos(site.axis)), s = Float(sin(site.axis))
        let head = paddles.x>0
        let difference = head ? site.high-water : water-site.low
        let flow = max(paddles.x,paddles.y)*min(1,sqrt(max(0,difference)))
        // Linear flow through the head and tail paddles occupies the
        // two otherwise empty colour channels of a level pool.
        let byte = UInt32((255*sqrt(flow)).rounded())
        pools.append(Pond(x:MTLPackedFloat3Make(c,0,s),y:MTLPackedFloat3Make(0,1,0),
                          z:MTLPackedFloat3Make(-s,0,c),position:MTLPackedFloat3Make(centre.x,Float(water),centre.z),
                          tint:0x09000000 | (head ? byte : byte<<8)))
        let frame = yAxis(-Float(site.axis)), side = Float(halfLength)
        let upper = centre+frame.act(SIMD3(-side,0,1.32))
        let lower = centre+frame.act(SIMD3(side,0,1.32))
        let tail = frame*yAxis(Float(gates.y)*(.pi/2))
        activity.place("lock head",at:upper,rotation:frame*yAxis(Float(gates.x)*(.pi/2)),scale:1)
        activity.place("tail-"+site.number,at:lower,rotation:tail,scale:1)
        let racks = centre+frame.act(SIMD3(-11.62,0.63*Float(paddles.x),0))
        activity.place("lock racks",at:racks,rotation:frame,scale:1)
        activity.place("lock paddles",at:lower+SIMD3(0,0.51*Float(paddles.y),0),rotation:tail,scale:1)
    }
}
