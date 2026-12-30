import Compression
import Metal
import OxfordSimulation
import simd

private struct Street: Decodable {
    let left, top, right, bottom: Float
    let start, count, page: Int
    let reach, maximum: Float
    let water, road, casts, skyline, doors, field: Bool

    init(from decoder: Decoder) throws {
        var row = try decoder.unkeyedContainer()
        left = try row.decode(Float.self)
        top = try row.decode(Float.self)
        right = try row.decode(Float.self)
        bottom = try row.decode(Float.self)
        start = try row.decode(Int.self)
        count = try row.decode(Int.self)
        page = try row.decode(Int.self)
        let kind = try row.decode(String.self)
        water = kind == "water"
        road = kind == "road"
        doors = kind == "doors"
        field = kind == "field"
        skyline = kind == "skyline" || kind == "structure" || water
        // The native road and channel sheets only receive shadows.
        // Don't fault whole offscreen surface pages into the wider map.
        casts = kind != "water" && kind != "road"
        switch kind {
        case "fine": (reach, maximum) = (90, 90)
        case "bank": (reach, maximum) = (190, 210)
        case "near", "ornament": (reach, maximum) = (145, 145)
        case "skyline": (reach, maximum) = (540, 2240)
        case "structure", "water", "road": (reach, maximum) = (540, .infinity)
        case "field": (reach, maximum) = (340, 920)
        default: (reach, maximum) = (340, 340)
        }
    }

    func distance(_ eye: SIMD3<Float>) -> Float {
        let dx = max(0, left - eye.x, eye.x - right)
        let dz = max(0, top - eye.z, eye.z - bottom)
        return dx*dx + dz*dz
    }

    func range(_ horizon: Float, _ sightline: Float, trees: Bool) -> Float {
        // Keep the distant landmark and river packets independent of
        // the surrounding streets. Preserve the full valley on a climb.
        if skyline { return min(sightline,max(maximum,reach*horizon)) }
        if trees { return min(sightline,2700) }
        return min(maximum,reach*horizon)
    }
}

// A packet can be several streets wide. Its survey rectangle determines
// streaming priority, but the union of the actual draw volumes determines
// whether it can reach a camera plane or a shadow map.
private struct StreetBounds {
    let centre, half: SIMD3<Float>
    let trees: Bool
    let firstWall, endWall: Int32

    init(_ street: Street, _ draws: UnsafePointer<Draw>, _ forms: [UInt8], _ walls: inout [Int32]) {
        var low = SIMD3<Float>(repeating:.infinity), high = -low
        var grove = false
        firstWall = Int32(walls.count)
        for i in street.start..<street.start+street.count {
            let d = draws[i], b = d.bounds
            if street.field && forms[i] != 0 { grove = true }
            // Keep eligible unit boxes in draw order. Their geometry
            // and projected coverage are still checked when resident.
            if d.length == 36 && d.indices == d.vertices+24*24 && d.far >= 300 &&
                d.near == 0 && d.shape & 0xe0000000 == 0 {
                walls.append(Int32(i))
            }
            let p = SIMD3(b.x,b.y,b.z)
            low = simd_min(low,p-b.w)
            high = simd_max(high,p+b.w)
        }
        endWall = Int32(walls.count)
        centre = (low+high)*0.5
        half = (high-low)*0.5+0.05
        trees = grove
    }
}

// The layout of each 48-byte draw is shared with tools/pack.js.
private struct Draw {
    var bounds: SIMD4<Float>
    let near, far: Float
    let shape: UInt32
    var vertices, indices, length: UInt32
    var first, count: UInt32
    var shapeIndex: Int { Int(shape & 0x1fffffff) }
    var form: SIMD2<UInt32> { SIMD2(UInt32(shapeIndex),vertices) }
    var specimen: Bool { shape & 0x20000000 != 0 }
}

private struct Catalogue: Decodable {
    let streets: [Street]
    let pages: [[Int]]
    let atlas: Atlas
}

// Each mesh has a single map. Keep the type and painted panel at their
// authored resolution, but page them independently of the street meshes.
private struct Atlas: Decodable {
    let width, height, layers, cell, rows: Int

    func index(_ pose: UnsafeMutableRawPointer) -> Int? {
        let tag = pose.load(fromByteOffset:51,as:UInt8.self)
        guard tag != 7, tag != 16, pose.load(fromByteOffset:52,as:UInt8.self)&24 == 0 else { return nil }
        let label = Int(pose.load(fromByteOffset:54,as:UInt16.self))
        if label == 0 { return nil }
        if label&0x8000 == 0 { return (label-1)/((width/cell)*rows) }
        let i = label&4095, panel = label&0x1000 == 0 ? i : i>>4
        return layers-1-panel
    }

    func directory(_ file: NSData) throws -> [Range<Int>] {
        var offset = 0
        return try (0..<layers).map { _ in
            guard offset+4 <= file.length else { throw CocoaError(.fileReadCorruptFile) }
            let size = Int(file.bytes.loadUnaligned(fromByteOffset:offset,as:UInt32.self))
            offset += 4
            guard offset+size <= file.length else { throw CocoaError(.fileReadCorruptFile) }
            defer { offset += size }
            return offset..<offset+size
        }
    }

    func texture(_ file: NSData, _ part: Range<Int>, _ device: MTLDevice, _ queue: MTLCommandQueue) throws -> MTLTexture {
        let desc = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba8Unorm_srgb,width:width,height:height,mipmapped:true)
        desc.storageMode = .private
        desc.usage = .shaderRead
        let size = width*height*4
        guard let texture = device.makeTexture(descriptor:desc),
              let pixels = device.makeBuffer(length:size,options:.storageModeShared),
              inflate(file,part.lowerBound,part.count,pixels.contents(),size),
              let command = queue.makeCommandBuffer(), let copy = command.makeBlitCommandEncoder()
        else { throw CocoaError(.fileReadCorruptFile) }
        copy.copy(from:pixels,sourceOffset:0,sourceBytesPerRow:width*4,sourceBytesPerImage:size,
                  sourceSize:MTLSize(width:width,height:height,depth:1),to:texture,
                  destinationSlice:0,destinationLevel:0,destinationOrigin:MTLOrigin())
        copy.generateMipmaps(for:texture)
        copy.endEncoding()
        command.commit()
        command.waitUntilCompleted()
        guard command.status == .completed else { throw CocoaError(.fileReadCorruptFile) }
        return texture
    }
}

private final class Artwork {
    var lastSeen = 0
    var loading = false
    var texture: MTLTexture?
}

func inflate(_ data: NSData, _ offset: Int, _ length: Int, _ dst: UnsafeMutableRawPointer, _ size: Int) -> Bool {
    let source = data.bytes.advanced(by: offset).assumingMemoryBound(to: UInt8.self)
    return compression_decode_buffer(dst.assumingMemoryBound(to: UInt8.self), size, source, length, nil, COMPRESSION_ZLIB) == size
}

// Each lane holds the wrapping byte differences between successive rows.
private func restoreLanes(_ source: UnsafePointer<UInt8>, _ target: UnsafeMutablePointer<UInt8>,
                          _ start: inout Int, _ width: Int, _ runs: [Range<Int>]) {
    if runs.isEmpty { return }
    for lane in 0..<width {
        var value: UInt8 = 0
        for run in runs {
            var i = run.lowerBound+lane
            while i < run.upperBound {
                value &+= source[start]
                target[i] = value
                start += 1
                i += width
            }
        }
    }
}

// Single-mesh surfaces have an implicit split at the first index.
// Mixed streets carry their run lengths ahead of the byte columns.
// Road contacts and Metal draws decode the same bytes on separate queues.
private struct PackedPage {
    let offset, length, size, vertices, laneBytes: Int
    let bankStride: Int?

    init(_ values: [Int]) {
        offset = values[0]
        length = values[1]
        size = values[2]
        vertices = values.count >= 5 ? values[3] : 0
        laneBytes = values.count >= 5 ? values[4] : size
        bankStride = values.count == 6 ? values[5] : nil
    }

    // Contacts and rendering read identical sections. The draw queue
    // additionally constructs the seeds' visible stones on the bank.
    func bankRecipe(_ archive: NSData) -> NSData? {
        guard let width = bankStride, offset >= 0, length > 0, offset <= archive.length-length,
              laneBytes >= 24, laneBytes <= Int(UInt32.max),
              let data = NSMutableData(length:laneBytes) else { return nil }
        if width == 0 {
            return inflate(archive,offset,length,data.mutableBytes,laneBytes) ? data : nil
        }
        guard width == 20, (laneBytes-24)%width == 0 else { return nil }
        let lanes = UnsafeMutablePointer<UInt8>.allocate(capacity:laneBytes)
        defer { lanes.deallocate() }
        guard inflate(archive,offset,length,lanes,laneBytes) else { return nil }
        data.mutableBytes.copyMemory(from:lanes,byteCount:24)
        var start = 24
        restoreLanes(lanes,data.mutableBytes.assumingMemoryBound(to:UInt8.self),&start,width,[24..<laneBytes])
        return data
    }

    func decode(_ archive: NSData, into target: UnsafeMutableRawPointer) -> Bool {
        if bankStride != nil {
            guard size > 56, size <= Int(UInt32.max), let recipe = bankRecipe(archive) else { return false }
            let capacity = UInt32(size-56)
            let data = recipe.bytes.assumingMemoryBound(to:UInt8.self)
            guard ox_landscape_mesh(data,UInt32(laneBytes),target.assumingMemoryBound(to:UInt8.self),capacity,24) == capacity
            else { return false }
            // One level, white-tinted riparian instance in the page's local frame.
            let model = target.advanced(by:size-56)
            model.initializeMemory(as:UInt8.self,repeating:0,count:56)
            let matrix = model.assumingMemoryBound(to:Float.self)
            matrix[0] = 1; matrix[4] = 1; matrix[8] = 1
            matrix[9] = Float(recipe.bytes.loadUnaligned(fromByteOffset:8,as:Double.self))
            matrix[11] = Float(recipe.bytes.loadUnaligned(fromByteOffset:16,as:Double.self))
            model.storeBytes(of:SIMD4<UInt8>(255,255,255,17),toByteOffset:48,as:SIMD4<UInt8>.self)
            model.storeBytes(of:UInt8(1),toByteOffset:52,as:UInt8.self)
            return true
        }
        if vertices == 0 && laneBytes == size { return inflate(archive,offset,length,target,size) }
        guard vertices >= 0, vertices <= size/24, size % 4 == 0, laneBytes >= size, laneBytes%4 == 0 else { return false }
        let lanes = UnsafeMutablePointer<UInt8>.allocate(capacity:laneBytes)
        defer { lanes.deallocate() }
        guard inflate(archive,offset,length,lanes,laneBytes) else { return false }
        let bytes = target.assumingMemoryBound(to:UInt8.self)
        var source = 0
        func restore(_ width: Int, _ runs: [Range<Int>]) {
            restoreLanes(lanes,bytes,&source,width,runs)
        }
        if vertices == 0 {
            // Scatter straight into the original Metal layout, including
            // each shoot table immediately before its leaf vertices.
            source = laneBytes-size
            let header = UnsafeRawPointer(lanes)
            var points = [Range<Int>](), indices = [Range<Int>]()
            var poses = [Range<Int>](), shoots = [Range<Int>]()
            var start = 0
            for offset in stride(from:0,to:source,by:4) {
                let run = header.loadUnaligned(fromByteOffset:offset,as:UInt32.self)
                let width = Int(run&63)
                let end = start+Int(run>>6)*width
                guard end > start, end <= size else { return false }
                switch width {
                case 24: points.append(start..<end)
                case 4: indices.append(start..<end)
                case 56: poses.append(start..<end)
                case 52: shoots.append(start..<end)
                default: return false
                }
                start = end
            }
            guard start == size else { return false }
            restore(24,points)
            restore(4,indices)
            restore(56,poses)
            restore(52,shoots)
            return true
        }
        restore(24,[0..<vertices*24])
        restore(4,[vertices*24..<size])
        return true
    }
}

// A camera or tow horse can arrive before the streaming queue. Resolve
// the top of the local section from its small physical recipe alone.
// Only the render queue ever has to allocate the expanded mesh.
final class BankSurface {
    private struct Sheet {
        let bounds: SIMD4<Float>
        let packet: PackedPage
    }
    private var sheets = [Sheet]()
    private var cells = [Int:[Int]]()
    private let resident = NSCache<NSNumber,NSData>()
    private let archive: NSData

    init(_ archive: NSData) {
        self.archive = archive
        resident.totalCostLimit = 2 * 1024 * 1024
        resident.countLimit = 32
    }

    fileprivate func register(_ streets: [Street], pages: [Page]) {
        sheets.removeAll()
        cells.removeAll()
        resident.removeAllObjects()
        for street in streets {
            let packet = pages[street.page].packet
            if packet.bankStride == nil { continue }
            let id = sheets.count
            sheets.append(Sheet(bounds:SIMD4(street.left,street.top,street.right,street.bottom),packet:packet))
            for j in Int(floor(street.top/32))...Int(floor(street.bottom/32)) {
                for i in Int(floor(street.left/32))...Int(floor(street.right/32)) {
                    cells[i+j*65536,default:[]].append(id)
                }
            }
        }
    }

    func height(_ x: Float, _ z: Float, above ground: Float) -> Float {
        guard let nearby = cells[Int(floor(x/32))+65536*Int(floor(z/32))] else { return ground }
        var top = ground
        for id in nearby {
            let sheet = sheets[id], b = sheet.bounds
            guard x >= b.x, x <= b.z, z >= b.y, z <= b.w else { continue }
            let key = NSNumber(value:id), data: NSData
            if let hit = resident.object(forKey:key) {
                data = hit
            } else {
                guard let page = sheet.packet.bankRecipe(archive) else { fatalError("Corrupt bank section") }
                resident.setObject(page,forKey:key,cost:page.length)
                data = page
            }
            let u = Double(x)-data.bytes.loadUnaligned(fromByteOffset:8,as:Double.self)
            let v = Double(z)-data.bytes.loadUnaligned(fromByteOffset:16,as:Double.self)
            let y = ox_landscape_height(data.bytes.assumingMemoryBound(to:UInt8.self),UInt32(data.length),u,v)
            if y.isFinite { top = max(top,Float(y)) }
        }
        return top
    }
}

// Survey road pages double as the wheel and hoof contact mesh. Their
// four-metre cells point straight into the Metal index buffer. Keep this
// small working set on the street queue, independent of camera visibility.
final class RoadSurface {
    private struct Sheet {
        let packet: PackedPage
        let indices, cells: Int
        init(_ row: [Int], _ limit: Int) throws {
            guard row.count == 6 else { throw CocoaError(.fileReadCorruptFile) }
            packet = PackedPage(Array(row.dropFirst()))
            indices = packet.vertices*24
            cells = packet.size-1025*4
            guard packet.offset >= 0, packet.length > 0, packet.offset <= limit-packet.length,
                  packet.laneBytes == packet.size, indices > 0, cells > indices+56, (cells-indices-56)%12 == 0
            else { throw CocoaError(.fileReadCorruptFile) }
        }
    }

    let archive: NSData
    private var sheets = [Int:Sheet]()
    private var resident = [Int:NSData]()
    private var ring = [Int]()
    private var next = 0

    init(_ directory: URL) throws {
        archive = try NSData(contentsOf:directory.appendingPathComponent("streets.bin"),options:.alwaysMapped)
        let data = try Data(contentsOf:directory.appendingPathComponent("roads.json"))
        for row in try JSONDecoder().decode([[Int]].self,from:data) {
            let sheet = try Sheet(row,archive.length)
            sheets[row[0]] = sheet
        }
    }

    private func load(_ key: Int, _ sheet: Sheet) -> NSData {
        if let data = resident[key] { return data }
        let data = NSMutableData(length:sheet.packet.size)!
        guard sheet.packet.decode(archive,into:data.mutableBytes) else {
            fatalError("Corrupt street page \(key)")
        }
        // One 56-byte identity pose follows the draw indices.
        let offsets = data.bytes.advanced(by:sheet.cells).assumingMemoryBound(to:UInt32.self)
        precondition(Int(offsets[1024])*4 == sheet.cells-sheet.indices-56)
        if ring.count == 32 {
            resident.removeValue(forKey:ring[next])
            ring[next] = key
            next = (next+1)%ring.count
        } else { ring.append(key) }
        resident[key] = data
        return data
    }

    func height(_ x: Double,_ z: Double) -> Double? {
        let i = Int(floor(x/4)), j = Int(floor(z/4)), key = (i>>5)+65536*(j>>5)
        guard let sheet = sheets[key] else { return nil }
        let page = load(key,sheet)
        let cell = (i&31)+32*(j&31)
        let offsets = page.bytes.advanced(by:sheet.cells).assumingMemoryBound(to:UInt32.self)
        let start = Int(offsets[cell]), end = Int(offsets[cell+1])
        if start == end { return nil }
        let index = page.bytes.advanced(by:sheet.indices).assumingMemoryBound(to:UInt32.self)
        let vertices = page.bytes.assumingMemoryBound(to:Float.self)
        for k in stride(from:start,to:end,by:3) {
            let a = Int(index[k])*6, b = Int(index[k+1])*6, c = Int(index[k+2])*6
            let ax = Double(vertices[a])-x, az = Double(vertices[a+2])-z
            let bx = Double(vertices[b])-x, bz = Double(vertices[b+2])-z
            let cx = Double(vertices[c])-x, cz = Double(vertices[c+2])-z
            // Upward winding in XZ. Include ties on the diagonal and
            // along the kerb so a stationary wheel keeps its bearing.
            let u = bz*cx-bx*cz, v = cz*ax-cx*az, w = az*bx-ax*bz
            if u>=0 && v>=0 && w>=0 {
                return (u*Double(vertices[a+1])+v*Double(vertices[b+1])+w*Double(vertices[c+1]))/(u+v+w)
            }
        }
        return nil
    }
}

#if os(macOS)
// Signs of x, y and z in the low three bits, in the six BoxGeometry
// face charts. Each spatial corner has three distinct shoulder normals.
private let boxCorners = [7,3,5,1, 2,6,0,4, 2,3,6,7, 4,5,0,1, 6,7,4,5, 3,2,1,0]
private func boxBevel(_ device: MTLDevice) -> MTLBuffer? {
    var index = [UInt32]()
    index.reserveCapacity(132)
    func point(_ axis: Int, _ corner: Int) -> UInt32 {
        let start = axis*8
        return UInt32(boxCorners[start..<start+8].firstIndex(of:corner)!)
    }
    func triangle(_ a: UInt32, _ b: UInt32, _ c: UInt32, _ reverse: Bool = false) {
        index.append(a)
        index.append(reverse ? c : b)
        index.append(reverse ? b : c)
    }
    for face in 0..<6 {
        let i = UInt32(face*4)
        triangle(i,i+2,i+1)
        triangle(i+2,i+3,i+1)
    }
    for corner in 0..<8 {
        let reverse = corner.nonzeroBitCount % 2 == 0
        triangle(point(0,corner),point(1,corner),point(2,corner),reverse)
        for axis in 0..<3 where corner & (1<<axis) == 0 {
            let end = corner | (1<<axis)
            let u = (axis+1)%3, v = (axis+2)%3
            let a = point(u,corner), b = point(v,corner), c = point(u,end), d = point(v,end)
            triangle(a,b,c,!reverse)
            triangle(c,b,d,!reverse)
        }
    }
    return device.makeBuffer(bytes:index,length:index.count*4,options:.storageModeShared)
}
#endif

private final class Page {
    let packet: PackedPage
    var size: Int { packet.size }
    var buffer: MTLBuffer? {
        didSet {
            address = buffer?.contents()
            if buffer == nil {
                clusters.removeAll()
                walls.removeAll()
                paneRanges.removeAll()
                branches.removeAll()
                wood.removeAll()
            }
        }
    }
    // The page owns the buffer for the whole visibility walk. Shared
    // geometry has a stable CPU address until this page is evicted.
    private(set) var address: UnsafeMutableRawPointer?
    var clusters: [SIMD4<UInt32>:Clusters] = [:]
    var boxShapes = Set<UInt32>()
    #if os(macOS)
    var bevels = Set<UInt32>()
    var profiles = [UInt32:SIMD2<UInt32>]()
    #endif
    var specimens = [UInt32:Draw]()
    var wood = [UInt32:Boughs]()
    var branches = [UInt32:[Run]]()
    var walls: [Int:[WallPanel]] = [:]
    var paneRanges: [UInt32:[Range<UInt32>]] = [:]
    var doorBounds: [UInt32:SIMD4<Float>] = [:]
    var rigid: [UInt32:Bool] = [:]
    var loading = false
    var frame = 0, casterFrame = -1, districtFrame = -1

    init(_ values: [Int]) { packet = PackedPage(values) }

    // The same pose can carry a box at one range and a cut profile at
    // another. Mark the shape, never the pose. Stage this on the loader
    // before Metal can read the page. A blade already owns normal.w = 1.
    private func markBox(_ vertices: UnsafeMutableRawPointer, at start: UInt32) {
        for face in 0..<6 {
            let axis = face/2, sign = face%2 == 0 ? 1 : -1
            var corners = 0, chart = 0
            for i in face*4..<face*4+4 {
                let p = vertices.advanced(by:i*24)
                let xyz = p.assumingMemoryBound(to:Float.self)
                let normal = p.load(fromByteOffset:12,as:SIMD4<Int8>.self)
                let uv = p.load(fromByteOffset:20,as:SIMD2<UInt16>.self)
                let a = xyz[(axis+1)%3], b = xyz[(axis+2)%3]
                guard xyz[axis] == Float(sign)*0.5, abs(a) == 0.5, abs(b) == 0.5,
                      normal[axis] == Int8(127*sign), normal.w == 0,
                      normal[(axis+1)%3] == 0, normal[(axis+2)%3] == 0,
                      uv.x == 0 || uv.x == 0x3c00, uv.y == 0 || uv.y == 0x3c00 else { return }
                corners |= 1 << ((a > 0 ? 1 : 0)+(b > 0 ? 2 : 0))
                chart |= 1 << ((uv.x != 0 ? 1 : 0)+(uv.y != 0 ? 2 : 0))
            }
            guard corners == 15, chart == 15 else { return }
        }
        for i in 0..<24 { vertices.storeBytes(of:UInt8(2),toByteOffset:i*24+15,as:UInt8.self) }
        #if os(macOS)
        // Only replace complete stock topology, excluding painted
        // hardware, alternate charts, open returns and masked facets.
        let tint = vertices.load(fromByteOffset:16,as:UInt32.self)
        guard tint>>24 == 0, Int(start)+24*24+36*4 <= size else { return }
        for i in 0..<24 {
            let p = vertices.advanced(by:i*24)
            let a = p.assumingMemoryBound(to:Float.self)
            let corner = (a[0]>0 ? 1 : 0) | (a[1]>0 ? 2 : 0) | (a[2]>0 ? 4 : 0)
            guard corner == boxCorners[i], p.load(fromByteOffset:16,as:UInt32.self) == tint else { return }
        }
        let index = vertices.advanced(by:24*24).assumingMemoryBound(to:UInt32.self)
        var faces: UInt32 = 0
        for i in stride(from:0,to:36,by:6) {
            let a = index[i]
            guard a <= 20, a%4 == 0, index[i+1] == a+2, index[i+2] == a+1,
                  index[i+3] == a+2, index[i+4] == a+3, index[i+5] == a+1 else { return }
            faces |= 1 << (a/4)
        }
        if faces == 63 { bevels.insert(start) }
        #endif
    }

    #if os(macOS)
    // A moulded section is often a sequence of independent flat quads.
    // Reconnect matching half-edges in this one shape, before upload.
    // A shared point alone must never smooth a junction or a mitre.
    private func profileNormals(_ data: UnsafeMutableRawPointer, _ offset: Int, _ indices: Int, _ length: Int) {
        let count = (indices-offset)/24
        guard count >= 8, count <= length, indices+4*length <= size else { return }
        let vertices = data.advanced(by:offset)
        let words = vertices.assumingMemoryBound(to:UInt32.self)
        let list = data.advanced(by:indices).assumingMemoryBound(to:UInt32.self)
        var corner = [Int](repeating:0,count:count)
        var points = [SIMD4<UInt32>:Int](minimumCapacity:count/2)
        var normal = [SIMD3<Float>]()
        normal.reserveCapacity(count)
        for i in 0..<count {
            let k = 6*i
            let n = vertices.load(fromByteOffset:i*24+12,as:SIMD4<Int8>.self)
            guard n.w == 0, words[k+4]>>24 == 0 else { return }
            let key = SIMD4(words[k],words[k+1],words[k+2],words[k+4])
            if let other = points[key] { corner[i] = other }
            else { points[key] = i; corner[i] = i }
            let axis = SIMD3(Float(n.x),Float(n.y),Float(n.z))
            normal.append(axis/max(1,simd_length(axis)))
        }
        guard points.count < count else { return }
        struct Edge {
            let a,b: Int
            var c = -1, d = -1
        }
        var edges = [Int:Edge](minimumCapacity:length/2)
        func edge(_ a: Int, _ b: Int) {
            let u = corner[a], v = corner[b]
            let key = (min(u,v)<<16) | max(u,v)
            if var first = edges[key] {
                // A non-manifold joint or an overlapping sheet does
                // not specify a unique neighbouring face.
                if first.c != -1 || corner[first.a] != v { first.c = -2 }
                else { first.c = b; first.d = a }
                edges[key] = first
            } else { edges[key] = Edge(a:a,b:b) }
        }
        func point(_ i: Int) -> SIMD3<Float> {
            let k = i*6
            return SIMD3(Float(bitPattern:words[k]),Float(bitPattern:words[k+1]),Float(bitPattern:words[k+2]))
        }
        var flat = [Bool](repeating:true,count:count)
        var sum = [SIMD3<Float>](repeating:.zero,count:count)
        for f in stride(from:0,to:length,by:3) {
            let a = Int(list[f]), b = Int(list[f+1]), c = Int(list[f+2])
            guard max(a,b,c) < count else { return }
            let p = point(a), u = point(b)-p, v = point(c)-p
            let cross = simd_cross(u,v), area = simd_length(cross)
            if area < 1e-10 { continue }
            // Preserve authored smooth normals. Weight by face area
            // and actual corner angle, avoiding diagonal bias on quads.
            let axis = cross/area
            if simd_dot(axis,normal[a]) < 0.998 { flat[a] = false }
            if simd_dot(axis,normal[b]) < 0.998 { flat[b] = false }
            if simd_dot(axis,normal[c]) < 0.998 { flat[c] = false }
            let alpha = atan2f(area,simd_dot(u,v)), beta = atan2f(area,simd_dot(u,u-v))
            sum[a] += cross*alpha
            sum[b] += cross*beta
            sum[c] += cross*(Float.pi-alpha-beta)
            edge(a,b); edge(b,c); edge(c,a)
        }
        var parent = Array(0..<count)
        func root(_ vertex: Int) -> Int {
            var i = vertex
            while parent[i] != i { i = parent[i] }
            return i
        }
        func join(_ a: Int, _ b: Int) {
            let x = root(a), y = root(b)
            parent[max(x,y)] = min(x,y)
        }
        for e in edges.values where e.c >= 0 {
            let a = e.a, b = e.b, c = e.c, d = e.d
            // Colour is part of the position key. Preserve section
            // offsets, UV seams and distinct cuts above 35 degrees.
            guard flat[a] && flat[b] && flat[c] && flat[d],
                  words[a*6+5] == words[c*6+5], words[b*6+5] == words[d*6+5],
                  simd_dot(normal[a],normal[c]) > 0.8192,
                  simd_dot(normal[b],normal[d]) > 0.8192 else { continue }
            join(a,c); join(b,d)
        }
        var smooth = [Bool](repeating:false,count:count)
        for i in 0..<count where parent[i] != i {
            let k = root(i)
            parent[i] = k
            sum[k] += sum[i]
            smooth[k] = true
        }
        // Don't close a fan over the tip of a pinnacle. A chain of
        // shallow turns there can span a much larger angle at its apex.
        for k in 0..<count where smooth[k] { sum[k] = simd_normalize(sum[k]) }
        for i in 0..<count where smooth[parent[i]] {
            let n = sum[parent[i]]
            if !(simd_dot(n,normal[i]) > 0.866) { smooth[parent[i]] = false }
        }
        func byte(_ value: Float) -> Int8 { Int8((127*value).rounded()) }
        for i in 0..<count where smooth[parent[i]] {
            let n = sum[parent[i]]
            let packed = SIMD4<Int8>(byte(n.x),byte(n.y),byte(n.z),0)
            vertices.storeBytes(of:packed,toByteOffset:i*24+12,as:SIMD4<Int8>.self)
        }
    }
    #endif

    func unpack(_ archive: NSData, into target: UnsafeMutableRawPointer, device: MTLDevice) -> Bool {
        guard packet.decode(archive,into:target) else { return false }
        for start in boxShapes where Int(start)+24*24 <= size {
            markBox(target.advanced(by:Int(start)),at:start)
        }
        #if os(macOS)
        for (start,span) in profiles {
            profileNormals(target,Int(start),Int(span.x),Int(span.y))
        }
        #endif
        for (start,draw) in specimens {
            wood[start] = Boughs(draw,target,device)
        }
        return true
    }


}

private struct Specimen {
    let bounds: SIMD4<Float>
    let range: Float
    var parts: [Int]
}

// A field can extend across several hundred metres. Share the three
// profiles of each species and seed, but choose them at each rooted stem.
private final class TreeForm: Decodable {
    struct Profile {
        let vertices, indices, length: UInt32
    }
    let middle: SIMD2<UInt32>
    let close, distant: Profile
    let low, high: SIMD3<Float>
    let stands = [Stand(),Stand(),Stand()]
    let moving = Stand()

    init(from decoder: Decoder) throws {
        var row = try decoder.unkeyedContainer()
        func offset() throws -> UInt32 { try row.decode(UInt32.self) }
        func profile() throws -> Profile {
            try Profile(vertices:offset(),indices:offset(),length:offset())
        }
        func corner() throws -> SIMD3<Float> {
            try SIMD3(row.decode(Float.self),row.decode(Float.self),row.decode(Float.self))
        }
        middle = try SIMD2(offset(),offset())
        close = try profile()
        distant = try profile()
        low = try corner()
        high = try corner()
    }
}

// The bark and foliage colours are in the pose, so instances of
// one tree shape can cross district boundaries in a single camera draw.
// Keep the shadow maps on their original pages. They outlive this frame.
private final class Stand {
    private struct Row {
        let page: Page
        let offset, count: UInt32
    }
    private var rows = [Row]()
    private var prototype: Batch?
    private var count = 0

    func append(_ item: Batch, first: UInt32, end: UInt32, make: () -> Batch) {
        if rows.isEmpty { prototype = make() }
        rows.append(Row(page:item.page,offset:item.draw.first+56*first,count:end-first))
        count += Int(end-first)
    }

    func drain(_ stream: PoseStream, _ device: MTLDevice, into list: inout [Batch]) {
        guard var part = prototype else { return }
        if rows.count == 1 {
            list.append(part)
        } else if let packed = stream.pack(part,count:count,device:device,write:{ start in
            var dst = start
            for row in rows {
                let length = 56*Int(row.count)
                dst.copyMemory(from:row.page.address!+Int(row.offset),byteCount:length)
                dst += length
            }
        }) {
            list.append(packed)
        } else {
            for row in rows {
                part.poses = row.page.buffer!
                part.draw.first = row.offset
                part.draw.count = row.count
                list.append(part)
            }
        }
        rows.removeAll(keepingCapacity:true)
        count = 0
        prototype = nil
    }
}

private struct Batch {
    var vertices: MTLBuffer
    var poses: MTLBuffer
    var draw: Draw
    let page: Page
    var artwork: MTLTexture?
    var profile: MTLBuffer?
    var rigid = false
    var planted = false
    var twigStart = 0
    var boughs: [Run]?
    var fold: Float = 0

    func section(_ start: UInt32, _ end: UInt32, detailed: Bool = false) -> Batch {
        var sub = self
        sub.draw.first += 56*start
        sub.draw.count = end-start
        if detailed { sub.profile = nil }
        return sub
    }
}

// The camera may see just a few scattered placements of a shared shape.
// Keep their order and the original geometry, but submit one compact range
// rather than drawing all the hidden examples or issuing one call apiece.
private final class PoseStream {
    private var buffers = [MTLBuffer]()
    private var page = 0, used = 0
    var empty: Bool { page == 0 && used == 0 }
    func reset() { page = 0; used = 0 }

    func gather(_ batch: Batch,_ visible: [Range<UInt32>],_ device: MTLDevice) -> Batch? {
        let count = visible.reduce(0) { $0 + $1.count }
        return pack(batch,count:count,device:device) { start in
            let source = batch.poses.contents().advanced(by:Int(batch.draw.first))
            var target = start
            for range in visible {
                let length = range.count*56
                target.copyMemory(from:source.advanced(by:Int(range.lowerBound)*56),byteCount:length)
                target += length
            }
        }
    }

    func pack(_ batch: Batch, count: Int, device: MTLDevice, write: (UnsafeMutableRawPointer) -> Void) -> Batch? {
        let size = count*56
        if page < buffers.count && used+size > buffers[page].length { page += 1; used = 0 }
        if page == buffers.count || size > buffers[page].length {
            guard let buffer = device.makeBuffer(length:max(256*1024,size),options:[.storageModeShared,.cpuCacheModeWriteCombined])
            else { return nil }
            if page == buffers.count { buffers.append(buffer) }
            else { buffers[page] = buffer }
        }
        let buffer = buffers[page]
        write(buffer.contents().advanced(by:used))
        var copy = batch
        copy.poses = buffer
        copy.draw.first = UInt32(used)
        copy.draw.count = UInt32(count)
        used += size
        return copy
    }
}

// The index and compressed archive stay memory mapped. Only visible streets
// and the shape libraries that they use get decompressed into Metal buffers.
final class City {
    let signs: MTLTexture
    private let atlas: Atlas
    private let artFile: NSData
    private let sheets: [Range<Int>]
    private let artwork: [Artwork]
    private let painting = DispatchQueue(label:"Oxford sign painting",qos:.userInitiated)
    private let upload: MTLCommandQueue
    let labelLayout: SIMD4<Float>
    private let device: MTLDevice
    private let navigation: SceneNavigation
    private let archive, records: NSData
    private let streets: [Street]
    private let volumes: [StreetBounds]
    private let wallDraws: [Int32]
    private var neighbourhood = [Int]()
    private var centre = SIMD2<Float>(repeating:.infinity)
    private var ceiling: Float = 0, skylineLimit: Float = 0
    private let pages: [Page]
    private var candidates: [(priority: Float, reach: Float, index: Int)] = []
    private var visible: [Batch] = []
    private var levelBatches: [Batch] = []
    private var retained: [Batch] = []
    private var profiles: [SIMD4<UInt32>:MTLBuffer] = [:]
    #if os(macOS)
    private let bevel: MTLBuffer?
    #endif
    private var viewpoint = SIMD3<Float>.zero
    private var joineryRange: Float = 0
    private var streamPool = [PoseStream]()
    private var stream: PoseStream?
    private var selected = [Range<UInt32>]()

    // Each submission, including one reusing cached visibility, holds the
    // current stream through completion. A slow frame cannot be overtaken
    // by a ring index wrapping around on the CPU.
    func retainPlacements(until command: MTLCommandBuffer) {
        guard let stream, !stream.empty else { return }
        command.addCompletedHandler { [stream] _ in withExtendedLifetime(stream) {} }
    }

    private func beginPlacements() {
        stream = nil
        for i in streamPool.indices where isKnownUniquelyReferenced(&streamPool[i]) {
            let available = streamPool[i]
            available.reset()
            stream = available
            return
        }
        let next = PoseStream()
        if streamPool.count < 4 { streamPool.append(next) }
        stream = next
    }
    private var cutouts: [Batch] = []
    private var roads: [Batch] = []
    private var growth: [Batch] = []
    private var blades: [Batch] = []
    enum Canopy { case wood, sprays, movingSprays }
    private var woodwork: [Batch] = []
    private var sprays: [Batch] = []
    private var movingSprays: [Batch] = []
    private var pixelsPerMetre: Float = 0
    private var plates: [Batch] = []
    fileprivate var windows: [Batch] = []
    private var rivers: [Batch] = []
    var seesWater: Bool { !rivers.isEmpty }

    // Sample the prepared camera lists in the rolling frame meter.
    // Count the actual indexed profile, including every visible instance.
    var cameraWork: String {
        var draws = 0, solid = 0, boxes = 0, sheets = 0, wood = 0, shoots = 0, planted = 0
        for batches in [visible,levelBatches,cutouts,roads,plates,windows,growth,blades,woodwork,sprays,movingSprays] {
            draws += batches.count
            for item in batches {
                let d = item.draw
                let n = (item.profile.map { $0.length/4 } ?? Int(d.length))*Int(d.count)/3
                if d.near == -3 { shoots += n }
                else if d.specimen { wood += n }
                else if item.planted { planted += n }
                else if d.length == 36 && d.indices == d.vertices+24*24 { boxes += n }
                else if item.artwork != nil || d.shape&0xc0000000 != 0 { sheets += n }
                else { solid += n }
            }
        }
        let totals = [solid,boxes,sheets,wood,shoots,planted].map { String(($0+500)/1000) }
        return "\(draws) city draws · k tris solid/boxes/sheets/tree/blades/field "+totals.joined(separator:"/")
    }
    private var casters: [Batch] = []
    private var shelterGlass: [Batch] = []
    private var leaves: [Batch] = []
    private var lightCentre = SIMD3<Float>.zero
    private var lightRight = SIMD3<Float>.zero
    private var lightUp = SIMD3<Float>.zero
    private var districtWalls: [Batch] = []
    private var districtLeaves: [Batch] = []
    private var trees: [Specimen] = []
    private let forms: [TreeForm]
    private let treeIndex: [UInt8]
    private let crowns: MTLBuffer
    var compact = ProcessInfo.processInfo.physicalMemory < 8_000_000_000
    private let loader: OperationQueue = {
        let queue = OperationQueue()
        queue.name = "Oxford street decompression"
        queue.qualityOfService = .userInitiated
        queue.maxConcurrentOperationCount = min(4,max(1,ProcessInfo.processInfo.activeProcessorCount/3))
        return queue
    }()
    private var frame = 0, outstanding = 0, queuedBytes = 0, bytes = 0
    private var casterFrame = 0, districtFrame = 0
    private var resident: [Page] = []
    private(set) var changed = true
    var settled: Bool { outstanding == 0 && !changed }
    private(set) var missingCasters = false
    private(set) var missingDistrict = false

    init(directory: URL, device: MTLDevice, queue: MTLCommandQueue, navigation: SceneNavigation) throws {
        self.navigation = navigation
        self.device = device
        #if os(macOS)
        bevel = boxBevel(device)
        #endif
        let index = try JSONDecoder().decode(Catalogue.self, from: Data(contentsOf: directory.appendingPathComponent("city.json")))
        let shapes = try JSONDecoder().decode([TreeForm].self, from: Data(contentsOf:directory.appendingPathComponent("crowns.json")))
        forms = shapes
        let wood = try NSData(contentsOf:directory.appendingPathComponent("crowns.bin"),options:.alwaysMapped)
        guard let canopy = device.makeBuffer(bytes:wood.bytes,length:wood.length,options:.storageModeShared)
        else { throw CocoaError(.fileReadTooLarge) }
        crowns = canopy
        archive = navigation.archive
        records = try NSData(contentsOf: directory.appendingPathComponent("draws.bin"), options: .alwaysMapped)
        pages = index.pages.map(Page.init)
        streets = index.streets
        navigation.banks.register(streets,pages:pages)
        let draws = records.bytes.assumingMemoryBound(to: Draw.self)
        let variants = Dictionary(uniqueKeysWithValues:shapes.enumerated().map { ($1.middle,UInt8($0+1)) })
        var planting = [UInt8](repeating:0,count:records.length/MemoryLayout<Draw>.stride)
        for street in streets where street.field {
            for i in street.start..<street.start+street.count { planting[i] = variants[draws[i].form] ?? 0 }
        }
        treeIndex = planting
        var walls = [Int32]()
        volumes = index.streets.map { StreetBounds($0,draws,planting,&walls) }
        wallDraws = walls
        for i in 0..<(records.length / MemoryLayout<Draw>.stride) {
            let d = draws[i]
            if d.length == 36 && d.indices == d.vertices+24*24 && !d.specimen && pages[d.shapeIndex].packet.vertices == 0 {
                pages[d.shapeIndex].boxShapes.insert(d.vertices)
            }
            #if os(macOS)
            // Limit reconstruction to compact sections and repeated
            // components. Large terrain, plants, panes and the jointed
            // slate profiles retain their own topology and corner data.
            if d.shape & 0xe0000000 == 0 && d.length >= 18 && d.length <= 6144 &&
                (d.count > 1 || d.length <= 288) && d.length%3 == 0 &&
                d.indices > d.vertices && (d.indices-d.vertices)%24 == 0 &&
                d.length != 840 && d.length != 1284 && d.length != 1680 && d.length != 1968 &&
                (d.length != 36 || d.indices != d.vertices+576) && pages[d.shapeIndex].packet.vertices == 0 {
                pages[d.shapeIndex].profiles[d.vertices] = SIMD2(d.indices,d.length)
            }
            #endif
            if d.specimen && (d.near == -3 || d.length >= 6144) {
                pages[d.shapeIndex].specimens[d.vertices] = d
            }
            guard d.specimen, d.near == -1 || d.near == -3 else { continue }
            if trees.last?.bounds != d.bounds {
                trees.append(Specimen(bounds:d.bounds, range:d.far, parts:[]))
            }
            trees[trees.count-1].parts.append(d.shapeIndex)
        }
        atlas = index.atlas
        artFile = try NSData(contentsOf:directory.appendingPathComponent("signs.bin"),options:.alwaysMapped)
        sheets = try atlas.directory(artFile)
        artwork = sheets.map { _ in Artwork() }
        upload = device.makeCommandQueue()!
        labelLayout = SIMD4(Float(atlas.width/atlas.cell), Float(atlas.rows), Float(atlas.cell), Float(atlas.height/atlas.rows))
        signs = try atlas.texture(artFile,sheets[0],device,upload)
        artwork[0].texture = signs
    }

    // The light probes can still see behind the camera. A retained caster
    // holds its own sheet until the next sun update removes that batch.
    private func image(_ index: Int) -> MTLTexture? {
        let slot = artwork[index]
        slot.lastSeen = frame
        if let texture = slot.texture { return texture }
        if !slot.loading {
            slot.loading = true
            outstanding += 1
            painting.async { [self] in
                let texture = try? atlas.texture(artFile,sheets[index],device,upload)
                DispatchQueue.main.async { [self] in
                    outstanding -= 1
                    slot.loading = false
                    slot.texture = texture
                    changed = true
                }
            }
        }
        return nil
    }

    private func request(_ page: Page) -> MTLBuffer? {
        // Completions publish on the main queue between visibility walks.
        // A page refused by this frame's queue cannot become ready mid-walk.
        if page.frame == frame { return page.buffer }
        page.frame = frame
        if let buffer = page.buffer { return buffer }
        // A valley panorama can see well over a thousand tiny river and
        // lane packets. Fill the queue by bytes as well as by page count.
        if !page.loading && outstanding < 128 && queuedBytes < 16 * 1024 * 1024 {
            outstanding += 1
            queuedBytes += page.size
            page.loading = true
            loader.addOperation { [device, archive] in
                let buffer = device.makeBuffer(length: page.size, options: .storageModeShared)
                let ready = buffer.map { page.unpack(archive,into:$0.contents(),device:device) } ?? false
                DispatchQueue.main.async {
                    self.outstanding -= 1
                    self.queuedBytes -= page.size
                    page.loading = false
                    if ready {
                        page.buffer = buffer
                        self.bytes += page.size
                        self.resident.append(page)
                        self.changed = true
                    }
                }
            }
        }
        return nil
    }

    private(set) var pressureEvents = 0
    var residentMiB: Int { bytes >> 20 }
    var artworkMiB: Int { artwork.reduce(0) { $0+($1.texture?.allocatedSize ?? 0) } >> 20 }

    func trimMemory(background: Bool) {
        // A foreground warning must never unload the street we're looking
        // at. Doing so would immediately queue the entire working set again.
        for slot in artwork.dropFirst() where background || slot.lastSeen < frame { slot.texture = nil }
        if !background {
            pressureEvents += 1
            resident.removeAll { page in
                guard page.frame < frame && page.casterFrame != casterFrame else { return false }
                bytes -= page.size
                page.buffer = nil
                return true
            }
            return
        }
        for page in resident {
            page.buffer = nil
        }
        resident.removeAll()
        visible.removeAll()
        levelBatches.removeAll()
        cutouts.removeAll()
        roads.removeAll()
        growth.removeAll()
        blades.removeAll()
        woodwork.removeAll()
        sprays.removeAll()
        movingSprays.removeAll()
        plates.removeAll()
        windows.removeAll()
        rivers.removeAll()
        casters.removeAll()
        shelterGlass.removeAll()
        leaves.removeAll()
        releaseDistrict()
        stream = nil
        streamPool.removeAll()
        selected.removeAll()
        bytes = 0
        changed = true
    }

    private func evict() {
        let limit = (compact ? 224 : 768) * 1024 * 1024
        guard bytes > limit else { return }
        // Hold the recently seen side of a turning view. When the working
        // set itself is large, discard only pages outside this frame.
        // The local caster lists hold their buffers for several metres,
        // including surfaces behind the camera for the next mirror face.
        // Dropping the page's reference cannot free that memory. It would
        // instead force a second copy as soon as the camera turns around.
        let cold = resident.filter { $0.frame < frame && $0.casterFrame != casterFrame }.sorted { $0.frame < $1.frame }
        for page in cold {
            bytes -= page.size
            page.buffer = nil
            if bytes <= limit - 16 * 1024 * 1024 { break }
        }
        resident.removeAll { $0.buffer == nil }
    }

    // Swap complete crowns. Keep the district tree until every part is resident.
    private func closeTrees(_ eye: SIMD3<Float>, _ forward: SIMD3<Float>) -> Set<SIMD4<Float>> {
        var close: [(Float, Int)] = []
        for (i, tree) in trees.enumerated() {
            let b = tree.bounds
            let delta = SIMD3(b.x,b.y,b.z) - eye
            let d = simd_length(delta)
            if d < tree.range+4 {
                close.append((d + max(0,-simd_dot(delta,forward)),i))
            }
        }
        var ready = Set<SIMD4<Float>>()
        close.sort { $0.0 < $1.0 }
        for (_, i) in close.prefix(compact ? 3 : 7) {
            let tree = trees[i], b = tree.bounds
            var loaded = true
            for part in tree.parts where request(pages[part]) == nil { loaded = false }
            if loaded && simd_distance(SIMD3(b.x,b.y,b.z),eye) < tree.range { ready.insert(b) }
        }
        return ready
    }

    // cover.js jointed() repeats a section through a row of slates or
    // ridge tiles. Below the resolving power of the display, bridge the
    // narrow mortar cuts with the actual end vertices. The original end
    // caps, drip, soffit and all changes of surface normal remain intact.
    private func roofProfile(_ batch: Batch, kind: UInt8) -> MTLBuffer? {
        let d = batch.draw
        let sides: Int
        switch (kind,d.length,(d.indices-d.vertices)/24) {
        case (54,840,678): sides = 11
        case (54,1284,1004): sides = 12
        case (43,1680,1398): sides = 13
        case (43,1968,1578): sides = 15
        default: return nil
        }
        let key = SIMD4(d.shape,d.vertices,d.indices,d.length)
        if let buffer = profiles[key] { return buffer }
        let mesh = batch.vertices.contents()
        let vertices = mesh.advanced(by:Int(d.vertices)).assumingMemoryBound(to:UInt32.self)
        let indices = mesh.advanced(by:Int(d.indices)).assumingMemoryBound(to:UInt32.self)
        func x(_ i: UInt32) -> Float { Float(bitPattern:vertices[6*Int(i)]) }
        func section(_ i: UInt32) -> SIMD3<UInt32> {
            let k = 6*Int(i)
            return SIMD3(vertices[k+1],vertices[k+2],vertices[k+3])
        }
        var opposite = [SIMD3<UInt32>:UInt32]()
        for i in 0..<(d.indices-d.vertices)/24 where x(i) == 0.5 {
            opposite[section(i)] = i
        }
        var strip = [UInt32]()
        strip.reserveCapacity((4*sides-4)*3)
        for k in stride(from:0,to:Int(d.length),by:3) {
            let a = indices[k], b = indices[k+1], c = indices[k+2]
            if abs(x(a)) == 0.5 && x(a) == x(b) && x(b) == x(c) {
                strip.append(contentsOf:[a,b,c])
                continue
            }
            let u: UInt32, v: UInt32
            if x(a) == -0.5 && x(b) == -0.5 { (u,v) = (a,b) }
            else if x(b) == -0.5 && x(c) == -0.5 { (u,v) = (b,c) }
            else if x(c) == -0.5 && x(a) == -0.5 { (u,v) = (c,a) }
            else { continue }
            guard let w = opposite[section(u)], let t = opposite[section(v)] else { return nil }
            strip.append(contentsOf:[u,v,w,w,v,t])
        }
        guard strip.count == (4*sides-4)*3 else { return nil }
        let buffer = device.makeBuffer(bytes:strip,length:strip.count*4,options:.storageModeShared)
        profiles[key] = buffer
        return buffer
    }

    func prepare(eye: SIMD3<Float>, forward: SIMD3<Float>, right: SIMD3<Float>, aspect: Float, slope: Float, height: Float,
                 skyline: Float, updateSun: Bool, district: SIMD4<Float>?, sunRight: SIMD3<Float>, sunUp: SIMD3<Float>) {
        frame += 1
        viewpoint = eye
        // Roof joints are about 11-14 mm wide. Keep the full cuts while
        // they occupy half a pixel, with margin for the edge of the lens.
        pixelsPerMetre = height/(2*slope)
        joineryRange = max(9,0.035*pixelsPerMetre)
        visible.removeAll(keepingCapacity: true)
        levelBatches.removeAll(keepingCapacity:true)
        cutouts.removeAll(keepingCapacity: true)
        roads.removeAll(keepingCapacity: true)
        growth.removeAll(keepingCapacity: true)
        blades.removeAll(keepingCapacity:true)
        woodwork.removeAll(keepingCapacity:true)
        sprays.removeAll(keepingCapacity:true)
        movingSprays.removeAll(keepingCapacity:true)
        plates.removeAll(keepingCapacity: true)
        windows.removeAll(keepingCapacity:true)
        rivers.removeAll(keepingCapacity: true)
        if updateSun {
            casterFrame = frame
            lightCentre = eye
            lightRight = sunRight
            lightUp = sunUp
            casters.removeAll(keepingCapacity: true)
            shelterGlass.removeAll(keepingCapacity:true)
            leaves.removeAll(keepingCapacity: true)
            missingCasters = false
        }
        if district != nil {
            districtFrame = frame
            missingDistrict = false
        }
        candidates.removeAll(keepingCapacity: true)
        changed = false
        // Match the altitude scale of the haze in Shaders.metal. Preserve
        // the original far cutoffs inside the skyline and structure batches.
        let detailed = closeTrees(eye,forward)
        let horizon = 1 + max(0, eye.y - 85) * 0.007
        let target = eye + forward * (max(0, eye.y - 100) / max(0.35, -forward.y))
        // Carry a conservative apron while walking or flying. An 80 m move
        // cannot bring a page just outside this apron into drawing range.
        let here = SIMD2(eye.x,eye.z)
        if simd_distance_squared(centre,here) >= 80*80 || horizon > ceiling || skyline > skylineLimit ||
            ceiling-horizon > 0.5 || skylineLimit-skyline > 256 {
            centre = here
            ceiling = horizon+0.125
            skylineLimit = skyline+80
            neighbourhood.removeAll(keepingCapacity:true)
            for (index,street) in streets.enumerated() {
                let radius = street.range(ceiling,skylineLimit,trees:street.field && volumes[index].trees)+80
                if street.distance(eye) < radius*radius { neighbourhood.append(index) }
            }
        }
        let up = simd_cross(right, forward)
        let horizontal = slope*aspect
        let clip = Aperture(forward:forward, right:right, up:up, horizontal:horizontal, vertical:slope)
        for index in neighbourhood {
            let street = streets[index]
            // Roofs and structural masonry travel together. Lengthening
            // their sightline need not load the fittings in every street.
            let reach = street.range(horizon,skyline,trees:street.field && volumes[index].trees)
            let distance = street.distance(eye)
            guard distance < reach * reach else { continue }
            // A moving door carries local bounds until its pose is loaded.
            if !street.doors {
                let volume = volumes[index], q = volume.centre-eye
                if !clip.intersects(q,volume.half) && !(updateSun && simd_reduce_max(abs(q)-volume.half) < 57) {
                    guard let district, street.casts else { continue }
                    let p = volume.centre-SIMD3(district.x,district.y,district.z)
                    if simd_reduce_max(abs(p)-volume.half) > 2*district.w { continue }
                }
            }
            candidates.append((eye.y <= 100 ? distance : street.distance(target), reach, index))
        }
        candidates.sort { $0.0 < $1.0 }
        let xs = sqrt(1+horizontal*horizontal), ys = sqrt(1+slope*slope)
        let draws = records.bytes.assumingMemoryBound(to: Draw.self)
        // Check resident masonry first, before requesting the pages of
        // hidden courtyards and fittings. A newly loaded wall contributes
        // on the next prepare. A missing wall never hides a distant draw.
        let walls: WallMask?
        if eye.y < 42 {
            var mask = WallMask()
            // At street level candidates are already sorted by distance
            // from the eye. No farther packet can supply a local face.
            for (distance,reach,index) in candidates {
                if distance >= 116*116 { break }
                let volume = volumes[index]
                guard volume.firstWall != volume.endWall else { continue }
                let poses = pages[streets[index].page]
                guard let instances = poses.address else { continue }
                for j in Int(volume.firstWall)..<Int(volume.endWall) {
                    let i = Int(wallDraws[j])
                    let d = draws[i]
                    let b = d.bounds, r = b.w, delta = SIMD3(b.x,b.y,b.z)-eye
                    let depth = simd_dot(forward,delta), limit = min(116,reach)+r
                    guard simd_length_squared(delta) < limit*limit, depth+r > 0,
                          abs(simd_dot(right,delta)) <= depth*horizontal+r*xs,
                          abs(simd_dot(up,delta)) <= depth*slope+r*ys,
                          let shape = pages[d.shapeIndex].address else { continue }
                    let panels: [WallPanel]
                    if let cached = poses.walls[i] { panels = cached }
                    else {
                        panels = WallPanel.collect(d,shape,instances)
                        poses.walls[i] = panels
                    }
                    mask.project(panels,eye:eye,navigation:navigation)
                }
            }
            mask.summarise()
            walls = mask
        } else { walls = nil }
        // Choose a stem's tier by its apparent size. Keep more of the
        // branch structure on high density displays and with a long lens.
        let treeScale = (0.58/slope)*min(1.45,height/1080)
        let close = 165*treeScale, far = 900*treeScale
        for (_, reach, packet) in candidates {
            let street = streets[packet]
            let poses = pages[street.page]
            let field = street.field && volumes[packet].trees
            let meadow = field ? street.range(horizon,skyline,trees:false) : reach
            // Every draw in the packet shares this placement page. Doors
            // need it before culling, the rest only after a draw survives.
            var placement: MTLBuffer?
            var requested = street.doors
            if street.doors {
                placement = request(poses)
                guard placement != nil else {
                    if updateSun && street.distance(eye)<57*57 {
                        poses.casterFrame = casterFrame
                        missingCasters = true
                    }
                    if district != nil {
                        poses.districtFrame = districtFrame
                        missingDistrict = true
                    }
                    continue
                }
            }
            for index in street.start ..< street.start + street.count {
                var draw = draws[index]
                // Door packets carry the local leaf's sphere. Each leaf
                // is placed independently along the actual frontage.
                if street.doors, let instances = placement {
                    draw.bounds = poses.doors(draw, instances)
                }
                let b = draw.bounds, radius = b.w
                let delta = SIMD3(b.x, b.y, b.z) - eye
                let distance = simd_length(delta) - radius
                let variant = field ? treeIndex[index] : 0
                if distance > meadow && variant == 0 { continue }
                if draw.specimen {
                    // All wood and leaf tiers compare the eye to the same
                    // planted stem. The sphere is only for visibility tests.
                    let metres = distance + radius
                    if distance > reach || metres >= draw.far || metres < draw.near { continue }
                    if (draw.near == -1 || draw.near == -3) && !detailed.contains(b) { continue }
                    if draw.near == -2 && detailed.contains(b) { continue }
                } else if distance > min(draw.far, reach) || (draw.near > 0 && distance < draw.near) { continue }
                let depth = simd_dot(forward, delta)
                let inFrame = depth + radius > 0 && abs(simd_dot(right, delta)) <= depth*horizontal + radius*xs &&
                    abs(simd_dot(up, delta)) <= depth*slope + radius*ys
                let inSight = inFrame && walls?.hides(b,eye:eye) != true
                let plate = draw.shape & 0x80000000 != 0
                // The roof plan sees even an off-camera glazed ridge.
                // Keep the same residency and refresh interval as casters.
                let local = updateSun && distance < 57
                let shadow = local && !plate
                // The district map is shared by a whole stretch of street.
                // Include a caster behind the eye when its projection falls
                // on the street in front, before the camera wall test.
                var broad = false
                if let district, street.casts && !plate && (inFrame || distance < 57 || street.reach >= 300) {
                    let q = SIMD3(b.x-district.x,b.y-district.y,b.z-district.z)
                    let limit = district.w + radius
                    broad = abs(simd_dot(q,sunRight)) <= limit && abs(simd_dot(q,sunUp)) <= limit &&
                        simd_length_squared(q) <= (limit+district.w)*(limit+district.w)
                }
                if !inSight && !local && !broad { continue }
                let library = pages[draw.shapeIndex]
                // Hold each half of a pending caster independently. A
                // deferred shadow pass may skip a frame while the other
                // page is still decompressing.
                if local {
                    poses.casterFrame = casterFrame
                    library.casterFrame = casterFrame
                }
                if broad {
                    poses.districtFrame = districtFrame
                    library.districtFrame = districtFrame
                }
                if !requested {
                    placement = request(poses)
                    requested = true
                }
                guard let shape = library === poses ? placement : request(library),
                      let instances = placement else {
                    if local { missingCasters = true }
                    if broad { missingDistrict = true }
                    continue
                }
                var batch = Batch(vertices: shape, poses: instances, draw: draw, page: poses)
                let pose = poses.address!.advanced(by:Int(draw.first))
                let kind = pose.load(fromByteOffset:51,as:UInt8.self)
                let flags = pose.load(fromByteOffset:52,as:UInt8.self)
                if plate {
                    // Kind 16 is translucent artwork. Only shop plates
                    // and transparent sheets stop precipitation.
                    if local && (kind == 15 || kind == 24) { shelterGlass.append(batch) }
                    if !inSight { continue }
                }
                if variant != 0 {
                    let form = forms[Int(variant)-1]
                    plant(batch,form:form,close:close,far:far,reach:reach,flags:flags,clip:clip,walls:walls,
                          camera:inSight,shadow:shadow,district:broad ? district : nil,sunRight:sunRight,sunUp:sunUp)
                    continue
                }
                if draw.near == -3 { batch.twigStart = Int(draw.vertices)-52*Int(draw.count) }
                if draw.specimen, flags&3 == 1, let mesh = library.wood[draw.vertices] {
                    batch.boughs = poses.bounds(mesh,draw.first,pose)
                    if draw.near == -3 {
                        batch.profile = mesh.flat
                        batch.fold = mesh.fold*mesh.stretch(pose)
                    }
                }
                if draw.length == 840 || draw.length == 1284 || draw.length == 1680 || draw.length == 1968 {
                    batch.profile = roofProfile(batch,kind:kind)
                }
                if shadow && flags&4 == 0 {
                    for range in poses.panes(draw,kind:kind) {
                        shelterGlass.append(batch.section(range.lowerBound,range.upperBound))
                    }
                }
                if (inSight || shadow), let id = atlas.index(pose) {
                    guard let sheet = image(id) else {
                        if shadow { missingCasters = true }
                        if broad { missingDistrict = true }
                        continue
                    }
                    batch.artwork = sheet
                }
                if plate { plates.append(batch); continue }
                if broad && flags&4 != 0 {
                    if draw.shape & 0x40000000 != 0 { districtLeaves.append(batch) }
                    else { districtWalls.append(batch) }
                }
                if shadow {
                    if draw.shape & 0x40000000 != 0 { leaves.append(batch) }
                    else { casters.append(batch) }
                }
                if inSight {
                    let plant = kind==7
                    let tree = plant && draw.specimen && draw.count == 1 && draw.near != -3
                    let label = pose.load(fromByteOffset:54,as:UInt16.self)
                    let bake = pose.load(fromByteOffset:53,as:UInt8.self)
                    #if os(macOS)
                    let panes = poses.panes(draw,kind:kind)
                    if !panes.isEmpty {
                        // Only the camera draw splits. Every light and
                        // reflection projection retains the original batch.
                        var start: UInt32 = 0
                        for range in panes {
                            if start < range.lowerBound { visible.append(batch.section(start,range.lowerBound)) }
                            windows.append(batch.section(range.lowerBound,range.upperBound))
                            start = range.upperBound
                        }
                        if start < draw.count { visible.append(batch.section(start,draw.count)) }
                        continue
                    }
                    #endif
                    if draw.near == -3 && flags&25 == 9 && label&0x8000 != 0 {
                        blades.append(batch)
                    } else if tree && flags&27 == 1 && (label&0x4000 != 0 || (label&0x8000 == 0 && bake == 0)) {
                        // Bark has three projections. The other solid limbs
                        // have either bare pigment or a zero cutoff sheet.
                        woodwork.append(batch)
                    } else if tree && flags&27 == 9 && label != 0 && label&0xc000 == 0 && bake != 0 {
                        if distance < 95 { movingSprays.append(batch) }
                        else { sprays.append(batch) }
                    } else if street.road { roads.append(batch) }
                    else if distance < 95 && plant && flags&24 != 0 {
                        growth.append(batch)
                    } else if plant || (flags&24 == 0 && label != 0) {
                        // Atlas label and alpha testing are per mesh. A lamp
                        // fixture reuses the same word for its room number.
                        cutouts.append(batch)
                    } else {
                        batch.rigid = !street.doors && !draw.specimen && poses.isRigid(batch)
                        visible.append(batch)
                    }
                    if street.water { rivers.append(batch) }
                }
            }
        }
        func inFrame(_ run: Run) -> Bool {
            let b = run.bounds, delta = SIMD3(b.x,b.y,b.z)-eye
            return clip.intersects(delta,run.half) && walls?.hides(b,eye:eye,height:run.half.y) != true
        }
        beginPlacements()
        prune(&visible, camera:true, accepting:{ _ in .partial }, intersects:inFrame)
        prune(&cutouts, accepting:{ _ in .partial }, intersects:inFrame)
        prune(&roads, accepting:{ _ in .partial }, intersects:inFrame)
        prune(&growth, accepting:{ _ in .partial }, intersects:inFrame)
        prune(&blades, accepting:{ _ in .partial }, intersects:inFrame)
        prune(&woodwork, accepting:{ _ in .partial }, intersects:inFrame)
        prune(&sprays, accepting:{ _ in .partial }, intersects:inFrame)
        prune(&movingSprays, accepting:{ _ in .partial }, intersects:inFrame)
        prune(&plates, accepting:{ _ in .partial }, intersects:inFrame)
        prune(&windows, accepting:{ _ in .partial }, intersects:inFrame)
        if let stream {
            for form in forms {
                for stand in form.stands { stand.drain(stream,device,into:&cutouts) }
                form.moving.drain(stream,device,into:&growth)
            }
        }
        if let district {
            // The shadow map has a different eye. Buildings behind the
            // camera and outside the street wall mask still cast into it.
            let origin = SIMD3(district.x,district.y,district.z)
            let x = abs(sunRight), y = abs(sunUp)
            func onMap(_ run: Run) -> Bool {
                let b = run.bounds, q = SIMD3(b.x,b.y,b.z)-origin
                return abs(simd_dot(q,sunRight)) <= district.w+simd_dot(run.half,x) &&
                       abs(simd_dot(q,sunUp)) <= district.w+simd_dot(run.half,y)
            }
            func districtCoverage(_ item: Batch) -> Coverage {
                let b = item.draw.bounds, q = SIMD3(b.x,b.y,b.z)-origin
                let edge = max(abs(simd_dot(q,sunRight)),abs(simd_dot(q,sunUp)))
                return edge+b.w < district.w ? .inside : .partial
            }
            prune(&districtWalls, viewer:false, accepting:districtCoverage, intersects:onMap)
            prune(&districtLeaves, viewer:false, accepting:districtCoverage, intersects:onMap)
        }
        for slot in artwork.dropFirst() where slot.lastSeen+120 < frame { slot.texture = nil }
        evict()
    }

    // Neighbouring stems can share a draw only if they share a profile
    // and a set of passes. A wall hiding a tree from the viewer does not
    // stop its shadow reaching the street or its reflection in a window.
    private func plant(_ item: Batch, form: TreeForm, close: Float, far: Float, reach: Float, flags: UInt8,
                       clip: Aperture, walls: WallMask?, camera: Bool, shadow: Bool,
                       district: SIMD4<Float>?, sunRight: SIMD3<Float>, sunUp: SIMD3<Float>) {
        let runs = item.page.runs(item,navigation:navigation,tree:form).parts
        let poses = item.page.address!.advanced(by:Int(item.draw.first))
        let leaf = item.draw.shape & 0x40000000 != 0
        enum Tier: Int { case close, middle, distant }
        var tier = Tier.middle
        var visible = false, local = false, broad = false
        var first: UInt32 = 0
        var low = SIMD3<Float>(repeating:.infinity), high = -low
        func part(_ end: UInt32) -> Batch {
            var part = item.section(first,end)
            part.planted = true
            part.draw.bounds = SIMD4((low+high)*0.5,simd_length(high-low)*0.5)
            if tier != .middle {
                let profile = tier == .close ? form.close : form.distant
                part.vertices = crowns
                part.draw.vertices = profile.vertices
                part.draw.indices = profile.indices
                part.draw.length = profile.length
            }
            return part
        }
        func flush(_ end: UInt32) {
            guard end > first else { return }
            if visible {
                let stand = flags&24 != 0 && tier == .close ? form.moving : form.stands[tier.rawValue]
                stand.append(item,first:first,end:end) { part(end) }
            }
            guard local || broad else { return }
            let part = part(end)
            if local {
                if leaf { leaves.append(part) } else { casters.append(part) }
            }
            if broad {
                if leaf { districtLeaves.append(part) } else { districtWalls.append(part) }
            }
        }
        for run in runs {
            let b = run.bounds, centre = SIMD3(b.x,b.y,b.z), q = centre-viewpoint
            let edge = simd_reduce_max(abs(q)-run.half)
            let seen = camera && edge <= reach && clip.intersects(q,run.half) &&
                walls?.hides(b,eye:viewpoint,height:run.half.y) != true
            let nearby = shadow && edge < 57
            var onMap = false
            if let district, flags&4 != 0 {
                let p = centre-SIMD3(district.x,district.y,district.z)
                onMap = abs(simd_dot(p,sunRight)) <= district.w+simd_dot(run.half,abs(sunRight)) &&
                        abs(simd_dot(p,sunUp)) <= district.w+simd_dot(run.half,abs(sunUp))
            }
            var next = Tier.middle
            if seen || nearby || onMap {
                let pos = poses.advanced(by:56*Int(run.end-1)+36).assumingMemoryBound(to:Float.self)
                var origin = SIMD3(pos[0],pos[1],pos[2])
                if flags&1 == 0 {
                    origin.y += Float(Navigation.ground(navigation.terrain,navigation.grids,Double(origin.x),Double(origin.z)))
                }
                let d = simd_distance_squared(origin,viewpoint)
                next = d < close*close ? .close : d >= far*far ? .distant : .middle
            }
            if next != tier || seen != visible || nearby != local || onMap != broad {
                flush(run.end-1)
                first = run.end-1
                tier = next
                visible = seen
                local = nearby
                broad = onMap
                low = centre-run.half
                high = centre+run.half
            } else {
                low = simd_min(low,centre-run.half)
                high = simd_max(high,centre+run.half)
            }
        }
        flush(item.draw.count)
    }

    // Preserve instance order, including translucent layers. Bridge small
    // gaps to avoid a command per fitting, but omit long hidden ranges
    // between two visible ends of an instanced terrace or planting bed.
    private enum Coverage { case outside, partial, inside }

    private func prune(_ list: inout [Batch], camera: Bool = false, viewer: Bool = true, accepting: (Batch) -> Coverage, intersects: (Run) -> Bool) {
        guard !list.isEmpty else { return }
        retained.reserveCapacity(list.count)
        sections(list, camera:camera, viewer:viewer, accepting:accepting, intersects:intersects) { batch in
            if camera && batch.rigid { levelBatches.append(batch) }
            else { retained.append(batch) }
        }
        swap(&list,&retained)
        retained.removeAll(keepingCapacity:true)
    }

    // Only level, rigidly placed geometry uses this finer camera test.
    // Draping, articulated sections, water, cutouts and wind keep their
    // original conservative ranges, as do all light and reflection passes.
    private func cameraSections(_ item: Batch, intersects: (Run) -> Bool, submit: (Batch) -> Void) {
        let d = item.draw
        let groups = item.page.runs(item,navigation:navigation,camera:true)
        let placements = groups.parts
        guard !placements.isEmpty else { submit(item); return }
        let profile = item.profile != nil
        let b = d.bounds, reach = joineryRange+b.w
        let whole = profile && (d.count == 1 || b.w <= 1 || UInt64(d.count)*UInt64(d.length) <= 6000) &&
            simd_distance_squared(viewpoint,SIMD3(b.x,b.y,b.z)) < reach*reach
        var detailed = whole
        var start: UInt32 = 0, end: UInt32 = 0
        selected.removeAll(keepingCapacity:true)
        func flush() {
            guard start < end else { return }
            let range = item.section(selected.first?.lowerBound ?? start,end,detailed:detailed)
            if !selected.isEmpty, let stream {
                selected.append(start..<end)
                var source = item
                if detailed { source.profile = nil }
                submit(stream.gather(source,selected,device) ?? range)
            } else { submit(range) }
            end = 0
            selected.removeAll(keepingCapacity:true)
        }
        // Keep adjacent placements in their original order. One whole
        // terrace often survives, requiring no copy or per-pose storage.
        var first: UInt32 = 0
        var index = 0
        while index < placements.count {
            // A neighbouring frontage can hide a whole row of sills,
            // joints or ridge tiles. Only descend into a visible row.
            if !groups.rows.isEmpty && index & 7 == 0 {
                let row = groups.rows[index >> 3]
                if !intersects(row) {
                    first = row.end
                    index += 8
                    continue
                }
            }
            let run = placements[index]
            if intersects(run) {
                if profile && !whole {
                    let p = run.bounds
                    let delta = abs(SIMD3(p.x,p.y,p.z)-viewpoint)-run.half
                    let near = simd_reduce_max(delta) < joineryRange
                    if near != detailed { flush(); detailed = near }
                }
                if end == 0 { start = first }
                else if end != first {
                    selected.append(start..<end)
                    start = first
                }
                end = run.end
            }
            first = run.end
            index += 1
        }
        flush()
    }

    // Each close leaf has a 3 × 3 chart. Once its crease is smaller
    // than a pixel use the web's four original corner samples. The
    // canopy still has every blade at its own angle on the parent twig.
    private func crownSections(_ item: Batch, _ runs: [Run], viewer: Bool,
                               intersects: (Run) -> Bool, submit: (Batch) -> Void) {
        let shoots = item.draw.near == -3
        let range = viewer ? max(3,pixelsPerMetre*item.fold) : 0
        var first: UInt32 = 0, last: UInt32 = 0, start: UInt32 = 0
        var folded = false
        func flush() {
            guard last > first else { return }
            var part = item
            part.boughs = nil
            if shoots {
                part.twigStart += 52*Int(first)
                part.draw.count = last-first
                if folded { part.profile = nil }
            } else {
                part.draw.indices += 4*first
                part.draw.length = last-first
            }
            submit(part)
        }
        for run in runs {
            if intersects(run) {
                var keep = false
                if viewer && shoots {
                    let b = run.bounds
                    let gap = simd_max(abs(viewpoint-SIMD3(b.x,b.y,b.z))-run.half,.zero)
                    keep = simd_length_squared(gap) < range*range
                }
                if last == 0 { first = start }
                else if folded != keep || (start-last)*(shoots ? item.draw.length : 1) > 6144 {
                    flush()
                    first = start
                }
                last = run.end
                folded = keep
            }
            start = run.end
        }
        flush()
    }

    // Light, shelter and reflection passes share the original instance
    // pages. Walk those ranges directly for each projection, without
    // materialising a copy of the draw list for each of the cube faces.
    private func sections(_ list: [Batch], camera: Bool = false, viewer: Bool = false, accepting: (Batch) -> Coverage,
                          intersects: (Run) -> Bool, submit: (Batch) -> Void) {
        for item in list {
            switch accepting(item) {
            case .outside: continue
            case .inside: submit(item); continue
            case .partial: break
            }
            let d = item.draw
            if item.planted { submit(item); continue }
            if let runs = item.boughs {
                crownSections(item,runs,viewer:viewer,intersects:intersects,submit:submit)
                continue
            }
            if camera && viewpoint.y < 42 && !d.specimen && d.near != -3 &&
                (d.count > 1 || d.length > 192) {
                let pose = item.page.address!.advanced(by:Int(d.first))
                let kind = pose.load(fromByteOffset:51,as:UInt8.self)
                if kind != 7 && kind != 8 && kind != 9 && pose.load(fromByteOffset:52,as:UInt8.self)&3 == 1 {
                    cameraSections(item,intersects:intersects,submit:submit)
                    continue
                }
            }
            let profile = camera && item.profile != nil
            guard d.near != -3, d.count > 1, d.bounds.w > 1,
                  UInt64(d.count)*UInt64(d.length) > 6000 else {
                if profile {
                    let b = d.bounds, r = joineryRange+b.w
                    let near = simd_distance_squared(viewpoint,SIMD3(b.x,b.y,b.z)) < r*r
                    submit(item.section(0,d.count,detailed:near))
                } else { submit(item) }
                continue
            }
            let runs = item.page.runs(item,navigation:navigation).parts
            if runs.isEmpty { submit(item); continue }
            var first: UInt32 = 0, end: UInt32 = 0, start: UInt32 = 0
            var detailed = false
            for run in runs {
                if intersects(run) {
                    var near = false
                    if profile {
                        let b = run.bounds
                        let delta = abs(SIMD3(b.x,b.y,b.z)-viewpoint)-run.half
                        near = simd_reduce_max(delta) < joineryRange
                    }
                    if end == 0 { first = start }
                    else if near != detailed || UInt64(start-end)*UInt64(d.length) >= 12000 {
                        submit(item.section(first,end,detailed:detailed))
                        first = start
                    }
                    detailed = near
                    end = run.end
                }
                start = run.end
            }
            if end != 0 { submit(item.section(first,end,detailed:detailed)) }
        }
    }

    // Only the depth image survives across frames. Let decompressed
    // streets leave the working set independently of this shadow cache.
    func releaseDistrict() {
        districtWalls.removeAll(keepingCapacity:true)
        districtLeaves.removeAll(keepingCapacity:true)
    }

    #if os(macOS)
    func aboveArchitecture(_ eye: SIMD3<Float>) -> Bool {
        eye.y-navigation.height(eye.x,eye.z) > 96
    }

    // The caster pages also hold unflagged mouldings. Include these
    // and the full joinery profiles even on the far side of the camera.
    private func localArchitecture(centre: SIMD3<Float>, radius: Float, submit: (Batch) -> Void) {
        architectureBatches(centre:centre,radius:radius) { batch in
            var full = batch
            full.profile = nil
            submit(full)
        }
    }

    private func architectureBatches(centre: SIMD3<Float>, radius: Float, submit: (Batch) -> Void) {
        sections(casters, accepting: { item in
            let d = item.draw, b = d.bounds
            if d.specimen || item.planted || d.near == -3 { return .outside }
            let q = SIMD3(b.x,b.y,b.z)-centre
            if simd_length_squared(q) > (radius+b.w)*(radius+b.w) { return .outside }
            let kind = item.poses.contents().load(fromByteOffset:Int(d.first)+51,as:UInt8.self)
            if kind == 7 || kind == 8 || kind == 9 { return .outside }
            return b.w < radius && simd_length_squared(q) <= (radius-b.w)*(radius-b.w) ? .inside : .partial
        }, intersects: { run in
            let b = run.bounds
            let delta = simd_max(.zero,abs(SIMD3(b.x,b.y,b.z)-centre)-run.half)
            return simd_length_squared(delta) <= radius*radius
        }, submit:submit)
    }
    #endif

    func encode(_ encoder: MTLRenderCommandEncoder, shadows: Bool, face: SIMD3<Float>? = nil, origin: SIMD3<Float> = .zero, mirror: ViewState? = nil, glazing: Bool = false, windows: Bool = false, foliage: Bool = false, water: Bool = false, vegetation: Bool = false, blades: Bool = false, masked: Bool = false, district: Bool = false, lantern: SIMD4<Float>? = nil, overhead: Bool = false, road: Bool = false, level: Bool = false, canopy: Canopy? = nil, architecture: (radius: Float, views: Int)? = nil) {
        var vertexBuffer: MTLBuffer?, poseBuffer: MTLBuffer?
        // A ray down a shopfront reaches beyond the facing shop. On Mac
        // the larger cube can resolve the full set of local casters.
        #if os(macOS)
        let reflectionRange: Float = 57
        let solidCamera = !shadows && !glazing && !windows && !road && !water &&
            !masked && !vegetation && !blades && canopy == nil && !district
        #else
        let reflectionRange: Float = 39
        #endif
        let solids = district ? (foliage ? districtLeaves : districtWalls) :
            shadows ? (foliage ? leaves : casters) : (glazing ? plates : windows ? self.windows : visible)
        var hadShoots = false
        var currentSheet: MTLTexture?
        func submit(_ batch: Batch) {
            if let sheet = batch.artwork, (!shadows || face != nil || mirror != nil), currentSheet !== sheet {
                encoder.setFragmentTexture(sheet,index:1)
                currentSheet = sheet
            }
            let d = batch.draw
            if d.near == -3 {
                encoder.setVertexBuffer(batch.vertices, offset:batch.twigStart, index:6)
                hadShoots = true
            } else if vertexBuffer == nil && !hadShoots {
                encoder.setVertexBuffer(batch.vertices, offset:0, index:6)
            }
            if vertexBuffer === batch.vertices {
                encoder.setVertexBufferOffset(Int(d.vertices), index: 1)
            } else {
                vertexBuffer = batch.vertices
                encoder.setVertexBuffer(vertexBuffer, offset: Int(d.vertices), index: 1)
            }
            if poseBuffer === batch.poses {
                encoder.setVertexBufferOffset(Int(d.first), index: 2)
            } else {
                poseBuffer = batch.poses
                encoder.setVertexBuffer(poseBuffer, offset: Int(d.first), index: 2)
            }
            #if os(macOS)
            // Only the two solid camera shaders accept a base vertex.
            // Keep the same draw count, transforms and page offsets. The
            // shader has already faded the cut to zero before this limit.
            if solidCamera && d.length == 36 && d.indices == d.vertices+576, let bevel {
                let b = d.bounds, range = b.w+17
                if simd_distance_squared(viewpoint,SIMD3(b.x,b.y,b.z)) < range*range &&
                   pages[d.shapeIndex].bevels.contains(d.vertices) {
                    encoder.drawIndexedPrimitives(type:.triangle,indexCount:bevel.length/4,indexType:.uint32,
                        indexBuffer:bevel,indexBufferOffset:0,instanceCount:Int(d.count),baseVertex:1,baseInstance:0)
                    return
                }
            }
            #endif
            let index = batch.profile
            encoder.drawIndexedPrimitives(type: .triangle, indexCount: index.map { $0.length/4 } ?? Int(d.length), indexType: .uint32,
                indexBuffer: index ?? batch.vertices, indexBufferOffset: index == nil ? Int(d.indices) : 0, instanceCount: Int(d.count)*(architecture?.views ?? 1))
        }
        #if os(macOS)
        if let architecture {
            // The 28 mm sky texels cannot resolve individual slate
            // joints. Keep the full profile for the 6 mm solar map.
            if architecture.views > 1 {
                architectureBatches(centre:origin,radius:architecture.radius,submit:submit)
            } else {
                localArchitecture(centre:origin,radius:architecture.radius,submit:submit)
            }
            return
        }
        #endif
        if let canopy {
            switch canopy {
            case .wood: for batch in woodwork { submit(batch) }
            case .sprays: for batch in sprays { submit(batch) }
            case .movingSprays: for batch in movingSprays { submit(batch) }
            }
            return
        }
        if !shadows || district {
            let camera = level ? levelBatches : road ? roads : masked ? cutouts : solids
            for batch in water ? rivers : blades ? self.blades : vegetation ? growth : camera { submit(batch) }
            return
        }
        if overhead && !foliage {
            for batch in shelterGlass { submit(batch) }
        }
        func casts(_ batch: Batch) -> Bool {
            batch.poses.contents().load(fromByteOffset:Int(batch.draw.first)+52,as:UInt8.self)&4 != 0
        }
        #if os(macOS)
        if let mirror {
            // Only draw the cone leaving the visible part of the pane.
            // Include the clip plane in both the coarse and run tests so
            // that an entire street behind a display need not be submitted.
            func xyz(_ p: SIMD4<Float>) -> SIMD3<Float> { SIMD3(p.x,p.y,p.z) }
            let eye = xyz(mirror.eye), forward = xyz(mirror.forward)
            func edge(_ axis: SIMD4<Float>, _ sign: Float) -> SIMD4<Float> {
                let n = simd_normalize(forward*axis.w+xyz(axis)*sign)
                return SIMD4(n,-simd_dot(n,eye))
            }
            let edges = [mirror.clipPlane,edge(mirror.right,1),edge(mirror.right,-1),
                         edge(mirror.up,1),edge(mirror.up,-1)]
            sections(solids,accepting:{ item in
                let b = item.draw.bounds, centre = SIMD4(xyz(b),1)
                var inside = true
                for plane in edges {
                    let d = simd_dot(centre,plane)
                    if d < -b.w { return .outside }
                    if d < b.w { inside = false }
                }
                return inside ? .inside : .partial
            },intersects:{ run in
                let p = SIMD4(xyz(run.bounds),1)
                for plane in edges where simd_dot(plane,p) < -simd_dot(abs(xyz(plane)),run.half) { return false }
                return true
            },submit:submit)
            return
        }
        #endif
        if let face {
            // The cube requires non-casters too. Keep the range test on
            // the complete assembly. Only clip parts outside this face.
            let axis = abs(face)
            sections(solids, accepting:{ item in
                let b = item.draw.bounds
                let q = SIMD3(b.x,b.y,b.z)-origin
                let z = simd_dot(q,face), reach = reflectionRange+b.w
                let side = simd_reduce_max(abs(q)*(1-axis))
                if z+b.w <= 0 || side > z+1.42*b.w || simd_length_squared(q) > reach*reach { return .outside }
                return side+1.42*b.w < z ? .inside : .partial
            }, intersects:{ run in
                let b = run.bounds, q = SIMD3(b.x,b.y,b.z)-origin
                let z = simd_dot(q,face)+simd_dot(run.half,axis)
                return z > 0 && simd_reduce_max(abs(q)-run.half) <= z
            }, submit:submit)
        } else if let lantern {
            // Downward perspective with a 4:1 tangent and a 42 cm near
            // plane, matching lanternProjection in Lighting.h.
            sections(solids, accepting:{ item in
                let b = item.draw.bounds, q = b-lantern
                let reach = b.w+lantern.w
                if q.y >= b.w || q.x*q.x+q.y*q.y+q.z*q.z > reach*reach || !casts(item) { return .outside }
                let side = max(abs(q.x),abs(q.z))
                if side > -4*q.y+4.13*b.w { return .outside }
                return side+4.13*b.w < -4*q.y && -q.y-b.w >= 0.42 ? .inside : .partial
            }, intersects:{ run in
                let q = run.bounds-lantern
                let depth = run.half.y-q.y
                return depth >= 0.42 && abs(q.x)-run.half.x <= 4*depth && abs(q.z)-run.half.z <= 4*depth
            }, submit:submit)
        } else {
            // Independently clip the sun and overhead projections. The
            // extra 125 mm covers both light-grid and plan-grid snapping.
            let right = overhead ? SIMD3<Float>(1,0,0) : lightRight
            let up = overhead ? SIMD3<Float>(0,0,-1) : lightUp
            let x = abs(right), y = abs(up), centre = lightCentre
            let half: Float = 41.125
            sections(solids, accepting:{ item in
                let b = item.draw.bounds, q = SIMD3(b.x,b.y,b.z)-centre
                let edge = max(abs(simd_dot(q,right)),abs(simd_dot(q,up)))
                if edge > half+b.w || !casts(item) { return .outside }
                return edge+b.w < half ? .inside : .partial
            }, intersects:{ run in
                let b = run.bounds, q = SIMD3(b.x,b.y,b.z)-centre
                return abs(simd_dot(q,right)) <= half+simd_dot(run.half,x) &&
                       abs(simd_dot(q,up)) <= half+simd_dot(run.half,y)
            }, submit:submit)
        }
    }
}

// Test unbroken masonry once per resident pose range. A nearby street
// contains thousands of small boxes, most too low, narrow or open to
// occlude anything. Keep projections and ground samples eye-dependent.
private struct WallPanel {
    let centre, x, z, limit: SIMD2<Float>
    let top, bottom, offset: Float
    let level: Bool

    static func collect(_ d: Draw, _ shape: UnsafeRawPointer, _ instances: UnsafeRawPointer) -> [WallPanel] {
        // Verify the unbroken pairs of triangles on the four sides.
        let vertices = shape.advanced(by: Int(d.vertices))
        let indices = shape.advanced(by: Int(d.indices)).assumingMemoryBound(to: UInt32.self)
        var faces = 0
        for i in stride(from: 0, to: 36, by: 6) {
            let v = Int(indices[i])
            guard v == 0 || v == 4 || v == 16 || v == 20 else { continue }
            let axis = v < 8 ? 0 : 2, sign: Float = v%8 == 0 ? 0.5 : -0.5
            var valid = true
            for j in 0..<4 {
                let p = vertices.advanced(by:(v+j)*24).assumingMemoryBound(to: Float.self)
                let along: Float = j%2 == 0 ? sign : -sign
                if p[axis] != sign || p[1] != (j<2 ? 0.5 : -0.5) || p[2-axis] != (axis==0 ? along : -along) { valid=false }
            }
            if valid && indices[i+1] == v+2 && indices[i+2] == v+1 &&
                indices[i+3] == v+2 && indices[i+4] == v+3 && indices[i+5] == v+1 { faces += 1 }
        }
        guard faces == 4 else { return [] }
        var panels = [WallPanel]()
        for i in 0..<Int(d.count) {
            let start = instances.advanced(by:Int(d.first)+56*i)
            let m = start.assumingMemoryBound(to: Float.self)
            let kind = start.load(fromByteOffset:51,as:UInt8.self)
            guard m[4] >= 0.65, m[1] == 0, m[3] == 0, m[5] == 0, m[7] == 0,
                  m[0]*m[8] > m[2]*m[6], kind < 6 || kind >= 12 else { continue }
            if kind >= 64 && (kind & 7 == 4 || kind & 56 == 32) { continue }
            let flags = start.load(fromByteOffset:52,as:UInt8.self)
            guard flags&2 == 0, flags&24 != 0 || start.load(fromByteOffset:54,as:UInt16.self) == 0 else { continue }
            let x = SIMD2(m[0],m[2])*0.5, z = SIMD2(m[6],m[8])*0.5
            let a = simd_length_squared(x), b = simd_length_squared(z)
            guard max(a,b) >= 0.0625 else { continue }
            let limit = SIMD2<Float>(a >= 0.0625 ? 0.2*sqrt(a) : .infinity,
                                     b >= 0.0625 ? 0.2*sqrt(b) : .infinity)
            panels.append(WallPanel(centre:SIMD2(m[9],m[11]),x:x,z:z,limit:limit,
                                    top:m[10]+m[4]*0.5,bottom:m[10]-m[4]*0.5,
                                    offset:x.x*z.y-x.y*z.x,level:flags&1 != 0))
        }
        return panels
    }
}

// A compact version of core/occlusion.js. Only full, opaque unit-box
// faces contribute, and only angular bins completely inside one face.
// Any uncovered bearing, including the gap beneath an arch, keeps a draw.
private struct WallMask {
    private static let bins = 2048
    // Project directions onto the four sides of a diamond. Each side
    // has 512 equal intervals. Use the inverse projection for the rays
    // so a bin always certifies the entire wedge between its boundaries.
    private static let quarter = bins/4
    @inline(__always) private static func bearing(_ p: SIMD2<Float>) -> Float {
        let v = p.y / (abs(p.x)+abs(p.y))
        return (p.x < 0 ? 2-v : v) * Float(quarter)
    }
    private static let rays: [SIMD2<Float>] = (0..<bins).map {
        let v = Float($0%quarter)/Float(quarter)
        let p = simd_normalize(SIMD2(1-v,v))
        switch $0/quarter {
        case 0: return p
        case 1: return SIMD2(-p.y,p.x)
        case 2: return -p
        default: return SIMD2(p.y,-p.x)
        }
    }
    // Top slope, bottom slope and negative distance all increase as
    // coverage improves. One vector comparison tests a complete band.
    // Keep both bands on the same cache line for a direction lookup.
    private struct Sector {
        var lower = SIMD3<Float>(0,0,-.infinity)
        var upper = SIMD3<Float>(0,0,-.infinity)

        @inline(__always) func hides(_ limit: SIMD3<Float>) -> Bool {
            all(lower .> limit) || all(upper .> limit)
        }
    }
    private var bearings = [Sector](repeating:Sector(),count:bins)
    private var sectors = [Sector]()
    private var nearest = Float.infinity
    private var active = false

    mutating func project(_ panels: [WallPanel], eye: SIMD3<Float>, navigation: SceneNavigation) {
        let origin = SIMD2(eye.x,eye.z)
        for panel in panels {
            let delta = panel.centre-origin
            guard simd_length_squared(delta)<116*116 else { continue }
            let y = panel.top-eye.y
            if panel.level && y <= 0.04 { continue }
            for i in 0..<2 {
                let v = i == 0 ? panel.x : panel.z, w = i == 0 ? panel.z : panel.x
                let side = delta.x*v.y-delta.y*v.x
                guard abs(side)-panel.offset > panel.limit[i] else { continue }
                let offset = i == 0 ? -panel.offset : panel.offset
                let normal = side*offset > 0 ? -w : w
                var top = y, bottom = panel.bottom-eye.y
                if !panel.level {
                    let p = panel.centre+normal-v, q = panel.centre+normal+v
                    let a = Float(Navigation.ground(navigation.terrain,navigation.grids,Double(p.x),Double(p.y)))
                    let b = Float(Navigation.ground(navigation.terrain,navigation.grids,Double(q.x),Double(q.y)))
                    top += min(a,b)
                    bottom += max(a,b)
                }
                if top > 0.04 && top-bottom > 0.08 {
                    add(delta+normal-v, delta+normal+v, top-0.04, -bottom-0.04)
                }
            }
        }
    }

    private mutating func add(_ p: SIMD2<Float>, _ q: SIMD2<Float>, _ top: Float, _ base: Float) {
        // A face narrower than one bin contributes no complete interval.
        // The smallest interval is at an axis, just over 1/512 radian.
        let normal = SIMD2(q.y-p.y,p.x-q.x)
        let offset = simd_dot(p,normal)
        if abs(offset) < 0.0019 * simd_dot(p,q) { return }
        var a = Self.bearing(p), b = Self.bearing(q)
        if a-b > Float(Self.bins/2) { b += Float(Self.bins) }
        if b-a > Float(Self.bins/2) { a += Float(Self.bins) }
        let start = Int(ceil(min(a,b)+0.001)), end = Int(floor(max(a,b)-0.001))
        guard end > start else { return }
        active = true
        // A long facade viewed obliquely can run from two metres to
        // thirty. Bound its distance independently in each angular bin.
        var previous = offset/simd_dot(Self.rays[start & (Self.bins-1)],normal)
        for index in start..<end {
            let k = index & (Self.bins-1)
            let next = offset/simd_dot(Self.rays[(index+1) & (Self.bins-1)],normal)
            let depth = max(previous,next)+0.04
            let near = min(previous,next)*0.99998-0.04
            previous = next
            guard near>0, depth.isFinite else { continue }
            let slope = SIMD2(top,base)/SIMD2(depth,base < 0 ? near : depth)
            let wall = SIMD3(slope,-depth)
            guard wall.x > -wall.y else { continue }
            if base>0 && wall.z > bearings[k].lower.z { bearings[k].lower = wall }
            // The first floor can hide the next street even through an
            // open shop door. Join intervals only where they overlap.
            let other = bearings[k].upper
            if other.x > 0 && wall.x >= -other.y && other.x >= -wall.y {
                // A back wall entirely inside the silhouette of a nearer
                // frontage cannot push that frontage farther away.
                if all(wall .<= other) { continue }
                if all(wall .>= other) { bearings[k].upper = wall }
                else { bearings[k].upper = SIMD3(max(other.x,wall.x),max(other.y,wall.y),min(other.z,wall.z)) }
            } else if wall.x > other.x {
                bearings[k].upper = wall
            }
        }
    }

    // A sector can only certify a complete cover. Keep the two bands
    // independent: a row of open arches must never become a solid wall.
    mutating func summarise() {
        guard active else { return }
        sectors.reserveCapacity(Self.bins/8)
        for start in stride(from:0,to:Self.bins,by:8) {
            var group = bearings[start]
            nearest = min(nearest,-max(group.lower.z,group.upper.z))
            for i in start+1..<start+8 {
                let pair = bearings[i]
                nearest = min(nearest,-max(pair.lower.z,pair.upper.z))
                group.lower = simd_min(group.lower,pair.lower)
                group.upper = simd_min(group.upper,pair.upper)
            }
            sectors.append(group)
        }
    }

    func hides(_ b: SIMD4<Float>, eye: SIMD3<Float>, height: Float? = nil) -> Bool {
        if !active { return false }
        let dx = b.x-eye.x, dz = b.z-eye.z, y = b.y-eye.y, radius = b.w+0.08
        let squared = dx*dx+dz*dz
        let first = max(0.1,nearest)+radius
        if squared <= first*first { return false }
        let direction = SIMD2(dx,dz)
        let middle = Int(floor(Self.bearing(direction))) & (Self.bins-1)
        let centre = bearings[middle]
        let d = sqrt(squared), near = d-radius
        if max(centre.lower.z,centre.upper.z) <= -near { return false }
        let h = height ?? radius
        let slope = SIMD2(y+h,h-y)/SIMD2(y+h < 0 ? d+radius : near,h-y < 0 ? d+radius : near)
        let limit = SIMD3(slope,-near)
        if !centre.hides(limit) { return false }
        // The two tangents to the horizontal footprint are the exact
        // ends of its projected arc. Only the south axis wraps around.
        let along = direction * sqrt(squared-radius*radius)
        let across = SIMD2(-dz,dx) * radius
        var i = Int(floor(Self.bearing(along-across)-0.001))
        let end = Int(floor(Self.bearing(along+across)+0.001))
        if i > end { i -= Self.bins }
        if i == end { return true }
        // A sector certified across its full width covers a partial
        // overlap too. Inspect individual bearings only near an opening.
        while i <= end {
            let k = i & (Self.bins-1)
            let sector = sectors[k>>3]
            let last = min(end,i|7)
            if !sector.hides(limit) {
                for j in k...k+(last-i) {
                    if !bearings[j].hides(limit) { return false }
                }
            }
            i = last+1
        }
        return true
    }
}

// Test against the support of the actual block in each clipping plane.
// A long shallow row of sashes can have a very loose bounding sphere.
private struct Aperture {
    let left, right, top, bottom: SIMD3<Float>
    let x0, x1, y0, y1: SIMD3<Float>

    init(forward: SIMD3<Float>, right: SIMD3<Float>, up: SIMD3<Float>, horizontal: Float, vertical: Float) {
        left = forward*horizontal+right
        self.right = forward*horizontal-right
        top = forward*vertical-up
        bottom = forward*vertical+up
        x0 = abs(left)
        x1 = abs(self.right)
        y0 = abs(top)
        y1 = abs(bottom)
    }

    func intersects(_ q: SIMD3<Float>, _ half: SIMD3<Float>) -> Bool {
        simd_dot(left,q)+simd_dot(x0,half) >= 0 && simd_dot(right,q)+simd_dot(x1,half) >= 0 &&
        simd_dot(top,q)+simd_dot(y0,half) >= 0 && simd_dot(bottom,q)+simd_dot(y1,half) >= 0
    }
}

// Large instance ranges can span both sides of a turning street. Compute
// smaller bounds once while their pose page is resident. Each shadow
// and reflection pass uses these bounds with its own projection.
private struct Run {
    let bounds: SIMD4<Float>
    // Store one cached placement in 32 bytes, including its endpoint.
    private let x, y, z: Float
    let end: UInt32
    var half: SIMD3<Float> { SIMD3(x,y,z) }

    init(bounds: SIMD4<Float>, half: SIMD3<Float>, end: UInt32) {
        self.bounds = bounds
        x = half.x; y = half.y; z = half.z
        self.end = end
    }
}

// Keep a two-level spatial index on the resident pose page. The parent
// includes the same padding as its children, including drape and wind.
private struct Clusters {
    let parts: [Run]
    var rows = [Run]()

    init(_ parts: [Run], camera: Bool) {
        self.parts = parts
        guard camera, parts.count >= 16 else { return }
        rows.reserveCapacity((parts.count+7)/8)
        for start in stride(from:0,to:parts.count,by:8) {
            let end = min(start+8,parts.count)
            var low = SIMD3<Float>(repeating:.infinity), high = -low
            for i in start..<end {
                let run = parts[i], b = run.bounds
                let point = SIMD3(b.x,b.y,b.z)
                low = simd_min(low,point-run.half)
                high = simd_max(high,point+run.half)
            }
            let half = (high-low)*0.5+0.001
            rows.append(Run(bounds:SIMD4((low+high)*0.5,hypot(half.x,half.z)),
                            half:half,end:parts[end-1].end))
        }
    }
}

// These bounds are shared by every occurrence of the same growth seed.
// A leaf shoot has a table of 52-byte transforms before its vertices.
// Branch wood and the lower-detail leaf sprays have an ordinary index
// stream. Partition the original order once on the decompression queue.
private struct Boughs {
    let runs: [Run]
    let flat: MTLBuffer?
    let fold: Float

    init(_ d: Draw, _ page: UnsafeRawPointer, _ device: MTLDevice) {
        let vertices = page+Int(d.vertices)
        let indices = (page+Int(d.indices)).assumingMemoryBound(to:UInt32.self)
        func position(_ i: Int) -> SIMD3<Float> {
            let v = (vertices+24*Int(indices[i])).assumingMemoryBound(to:Float.self)
            return SIMD3(v[0],v[1],v[2])
        }
        var parts = [Run]()
        var low = SIMD3<Float>(repeating:.infinity), high = -low
        func save(_ end: Int) {
            let half = (high-low)*0.5
            parts.append(Run(bounds:SIMD4((low+high)*0.5,0),half:half,end:UInt32(end)))
            low = SIMD3(repeating:.infinity)
            high = -low
        }
        let length = Int(d.length)
        if d.near == -3 {
            for i in 0..<length {
                let v = position(i)
                low = simd_min(low,v)
                high = simd_max(high,v)
            }
            let c = (low+high)*0.5, h = (high-low)*0.5
            let count = Int(d.count), source = vertices-52*count
            low = SIMD3(repeating:.infinity)
            high = -low
            var scale: Float = 0
            parts.reserveCapacity((count+31)/32)
            for i in 0..<count {
                let m = (source+52*i).assumingMemoryBound(to:Float.self)
                let x = SIMD3(m[0],m[1],m[2]), y = SIMD3(m[3],m[4],m[5]), z = SIMD3(m[6],m[7],m[8])
                let p = SIMD3(m[9],m[10],m[11])+x*c.x+y*c.y+z*c.z
                let half = abs(x)*h.x+abs(y)*h.y+abs(z)*h.z
                low = simd_min(low,p-half)
                high = simd_max(high,p+half)
                scale = max(scale,simd_length_squared(x),simd_length_squared(y),simd_length_squared(z))
                if i%32 == 31 || i+1 == count { save(i+1) }
            }
            // leaves.js leafShoot emits four two-triangle panes for
            // each blade. Read actual indices, including welded seams.
            var corners = [UInt32]()
            var bend: Float = 0
            if length%24 == 0 {
                for i in stride(from:0,to:length,by:24) {
                    let a = position(i), b = position(i+7), c = position(i+20), e = position(i+17)
                    let edge = max(simd_distance_squared(position(i+1),(a+b)*0.5),
                                   simd_distance_squared(position(i+14),(c+e)*0.5))
                    let mid = max(simd_distance_squared(position(i+5),a*0.46+e*0.54),
                                  simd_distance_squared(position(i+8),b*0.46+c*0.54))
                    bend = max(bend,edge,mid,simd_distance_squared(position(i+2),a*0.46+c*0.54))
                    corners += [indices[i],indices[i+7],indices[i+20],indices[i],indices[i+20],indices[i+17]]
                }
            }
            flat = corners.isEmpty ? nil : device.makeBuffer(bytes:corners,length:corners.count*4,options:.storageModeShared)
            fold = sqrt(bend*scale)
        } else {
            parts.reserveCapacity((length+1535)/1536)
            for i in 0..<length {
                let v = position(i)
                low = simd_min(low,v)
                high = simd_max(high,v)
                if i%1536 == 1535 || i+1 == length { save(i+1) }
            }
            flat = nil
            fold = 0
        }
        runs = parts
    }

    func stretch(_ pose: UnsafeRawPointer) -> Float {
        let m = pose.assumingMemoryBound(to:Float.self)
        return max(simd_length(SIMD3(m[0],m[1],m[2])),simd_length(SIMD3(m[3],m[4],m[5])),
                   simd_length(SIMD3(m[6],m[7],m[8])))
    }
}

private extension Page {
    // The exporter keeps both three-bit face finishes in one pose. A
    // terrace of otherwise plain boxes may have just one glazed return.
    // Only these rectangular runs can mix face pairs and ordinary bonds.
    func panes(_ draw: Draw, kind: UInt8) -> [Range<UInt32>] {
        guard kind == 6 || kind == 25 || kind == 26 || kind >= 64 ||
              (draw.length == 36 && draw.indices == draw.vertices+24*24 && (kind == 0 || kind >= 32))
        else { return [] }
        if let cached = paneRanges[draw.first] { return cached }
        var ranges = [Range<UInt32>]()
        var start: UInt32 = 0
        let pose = address!.advanced(by:Int(draw.first))
        for i in 0..<draw.count {
            let p = pose.advanced(by:56*Int(i))
            let k = p.load(fromByteOffset:51,as:UInt8.self)
            let flags = p.load(fromByteOffset:52,as:UInt8.self)
            let paired = k >= 64 && (k&7 == 4 || (k>>3)&7 == 4)
            if flags&16 == 0 && (k == 6 || k == 25 || k == 26 || paired) { continue }
            if i > start { ranges.append(start..<i) }
            start = i+1
        }
        if start < draw.count { ranges.append(start..<draw.count) }
        paneRanges[draw.first] = ranges
        return ranges
    }

    func bounds(_ mesh: Boughs, _ key: UInt32, _ pose: UnsafeRawPointer) -> [Run] {
        if let runs = branches[key] { return runs }
        let m = pose.assumingMemoryBound(to:Float.self)
        let x = SIMD3(m[0],m[1],m[2]), y = SIMD3(m[3],m[4],m[5]), z = SIMD3(m[6],m[7],m[8])
        let origin = SIMD3(m[9],m[10],m[11])
        let margin: SIMD3<Float> = pose.load(fromByteOffset:52,as:UInt8.self)&8 != 0
            ? SIMD3(0.24,0.08,0.12) : SIMD3(repeating:0.05)
        let result = mesh.runs.map { part -> Run in
            let b = part.bounds, h = part.half
            let p = origin+x*b.x+y*b.y+z*b.z
            let half = abs(x)*h.x+abs(y)*h.y+abs(z)*h.z+margin
            return Run(bounds:SIMD4(p,hypot(half.x,half.z)),half:half,end:part.end)
        }
        branches[key] = result
        return result
    }

    // Keep only plain bonds, their returns and authored finishes in the
    // architectural pass. No panes, deck material, lamps or face remapping.
    // Validate before splitting a batch into visible runs.
    func isRigid(_ item: Batch) -> Bool {
        let d = item.draw
        if let cached = rigid[d.first] { return cached }
        var p = item.poses.contents().advanced(by:Int(d.first))
        for _ in 0..<Int(d.count) {
            let kind = p.load(fromByteOffset:51,as:UInt8.self)
            let architecture = (1...4).contains(kind) || (12...14).contains(kind) || (32...54).contains(kind)
            if !architecture ||
                p.load(fromByteOffset:52,as:UInt8.self)&0xfb != 1 ||
                p.load(fromByteOffset:54,as:UInt16.self) != 0 {
                rigid[d.first] = false
                return false
            }
            p += 56
        }
        rigid[d.first] = true
        return true
    }

    func doors(_ d: Draw, _ instances: MTLBuffer) -> SIMD4<Float> {
        if let bounds = doorBounds[d.first] { return bounds }
        let base = instances.contents().advanced(by:Int(d.first))
        var low = SIMD3<Float>(repeating:.infinity), high = -low
        for i in 0..<Int(d.count) {
            let p = base.advanced(by:i*56).assumingMemoryBound(to:Float.self)
            let x = SIMD3(p[0],p[1],p[2]), y = SIMD3(p[3],p[4],p[5]), z = SIMD3(p[6],p[7],p[8])
            let b = d.bounds
            let centre = SIMD3(p[9],p[10],p[11])+b.x*x+b.y*y+b.z*z
            let span = x*x+y*y+z*z
            let extent = SIMD3(sqrt(span.x),sqrt(span.y),sqrt(span.z))*b.w
            low = simd_min(low,centre-extent)
            high = simd_max(high,centre+extent)
        }
        let bounds = SIMD4((low+high)*0.5,simd_length(high-low)*0.5)
        doorBounds[d.first] = bounds
        return bounds
    }

    func runs(_ item: Batch, navigation: SceneNavigation, camera: Bool = false, tree: TreeForm? = nil) -> Clusters {
        let d = item.draw
        // Near and distant profiles may reuse one range of poses.
        // The index offset is four-byte aligned. Reserve the low bit for
        // finer camera bounds only when the normal stride is coarser.
        let group = max(1,768/Int(d.length))
        // Test small fittings together. A single roof profile, carving
        // or other expensive shape warrants an individual camera test.
        let stride = tree != nil ? 1 : camera ? min(10,max(1,360/Int(d.length))) : group
        let key = SIMD4(d.first,d.shape,d.vertices,d.indices | (stride != group ? 1 : 0))
        if let cached = clusters[key], cached.parts.last?.end == d.count { return cached }
        let poses = item.poses.contents().advanced(by:Int(d.first))
        // Section offsets depend on the individual frame dimensions.
        let flags = poses.load(fromByteOffset:52,as:UInt8.self)
        guard flags&2 == 0 else { return Clusters([],camera:false) }
        // Include the full wind envelope from Botany.h and the downward
        // bend of grass under snow before caching the static bounds.
        var margin = SIMD3<Float>(repeating:0.05)
        if poses.load(fromByteOffset:51,as:UInt8.self) == 7 {
            if flags&16 != 0 { margin += SIMD3(1.02,0.16,0.47) }
            else if flags&8 != 0 { margin += SIMD3(0.18,0.06,0.09) }
        }
        let vertices = item.vertices.contents().advanced(by:Int(d.vertices))
        let indices = item.vertices.contents().advanced(by:Int(d.indices)).assumingMemoryBound(to:UInt32.self)
        var low = SIMD3<Float>(repeating:.infinity), high = -low
        if let tree {
            low = tree.low
            high = tree.high
        } else {
            for i in 0..<Int(d.length) {
                let p = vertices.advanced(by:Int(indices[i])*24).assumingMemoryBound(to:Float.self)
                let v = SIMD3(p[0],p[1],p[2])
                low = simd_min(low,v)
                high = simd_max(high,v)
            }
        }
        let centre = (low+high)*0.5, half = (high-low)*0.5
        var result: [Run] = []
        result.reserveCapacity((Int(d.count)+stride-1)/stride)
        low = SIMD3(repeating:.infinity)
        high = -low
        for i in 0..<Int(d.count) {
            let ptr = poses.advanced(by:56*i)
            let m = ptr.assumingMemoryBound(to:Float.self)
            let x = SIMD3(m[0],m[1],m[2]), y = SIMD3(m[3],m[4],m[5]), z = SIMD3(m[6],m[7],m[8])
            let p = SIMD3(m[9],m[10],m[11]) + centre.x*x + centre.y*y + centre.z*z
            let e = abs(x)*half.x + abs(y)*half.y + abs(z)*half.z
            low = simd_min(low,p-e)
            high = simd_max(high,p+e)
            if (i+1)%stride != 0 && i+1 != Int(d.count) { continue }
            if ptr.load(fromByteOffset:52,as:UInt8.self)&1 == 0 {
                // For draped meshes every vertex lies between the lowest
                // and highest survey sample touching the run's footprint.
                let grid = navigation.grids[0]
                let a = Int(floor((low.x-grid.x)/4)), b = Int(floor((low.z-grid.y)/4))
                let c = Int(ceil((high.x-grid.x)/4)), f = Int(ceil((high.z-grid.y)/4))
                if a>=0 && b>=0 && c<Int(grid.z) && f<Int(grid.w) && c-a<32 && f-b<32 {
                    navigation.terrain.reserve(a,b,c,f)
                    let samples = navigation.terrain.samples
                    var base = UInt16.max, top = UInt16.min
                    for j in b...f {
                        let row = j*Int(grid.z)
                        for k in a...c {
                            let value = samples[row+k]
                            base = min(base,value)
                            top = max(top,value)
                        }
                    }
                    low.y += Float(base)/256-32
                    high.y += Float(top)/256-32
                } else {
                    low.y = d.bounds.y-d.bounds.w
                    high.y = d.bounds.y+d.bounds.w
                }
            }
            let size = (high-low)*0.5+margin
            result.append(Run(bounds:SIMD4((low+high)*0.5,hypot(size.x,size.z)),
                              half:size,end:UInt32(i+1)))
            low = SIMD3(repeating:.infinity)
            high = -low
        }
        let grouped = Clusters(result,camera:camera)
        clusters[key] = grouped
        return grouped
    }
}

#if os(macOS)
extension City {
    // Fit mirrored cameras to the largest areas of nearly upright glass.
    func reflectionPlanes(_ view: ViewState, previous: [MirrorPlane]) -> [MirrorPlane] {
        func xyz(_ v: SIMD4<Float>) -> SIMD3<Float> { SIMD3(v.x,v.y,v.z) }
        let eye = xyz(view.eye), forward = xyz(view.forward)
        let right = xyz(view.right)/view.right.w, up = xyz(view.up)/view.up.w
        func project(_ p: SIMD3<Float>) -> SIMD2<Float> {
            SIMD2(simd_dot(p,right),simd_dot(p,up))/max(0.05,simd_dot(p,forward))
        }
        // A run of shop lights, even in different draw packets, shares
        // one mirror. Keep the previous plane while competing
        // panes are of similar importance. Compare at the glass, since the
        // survey origin can be several kilometres from this street.
        var planes = previous.map { $0.equation }.filter { simd_dot(xyz($0),eye)+$0.w > 0.04 }
        let held = planes.count
        var scores = [Float](repeating:0,count:held)
        var lower = [SIMD2<Float>](repeating:SIMD2(repeating:1),count:held)
        var upper = [SIMD2<Float>](repeating:SIMD2(repeating:-1),count:held)
        func offer(_ a: SIMD3<Float>, _ b: SIMD3<Float>, _ c: SIMD3<Float>,
                   normal: SIMD3<Float>, weight: Float) {
            let centre = (a+b+c)/3
            let range2 = simd_length_squared(centre)
            guard range2 < 22*22, max(simd_dot(a,forward),simd_dot(b,forward),simd_dot(c,forward)) > 0.04 else { return }
            let offset = simd_dot(normal,a)
            guard abs(offset) > 0.04 else { return }
            let n = offset < 0 ? normal : -normal
            let p = project(a), q = project(b), r = project(c)
            let low = simd_min(p,simd_min(q,r)), high = simd_max(p,simd_max(q,r))
            let bottom = simd_max(low,SIMD2(repeating:-1)), top = simd_min(high,SIMD2(repeating:1))
            let span = top-bottom
            guard min(span.x,span.y) > 0 else { return }
            let extent = high-low, u = q-p, v = r-p
            let area = abs(u.x*v.y-u.y*v.x)*(span.x*span.y)/(extent.x*extent.y)
            // A high clerestory reflects mostly sky. Prefer another shop
            // at eye level even when its apparent area is a bit smaller.
            let lift = max(0,abs(centre.y)-1.25)
            let score = area*weight*(1-range2/(22*22))/(1+lift*lift)
            guard score > 0.000001 else { return }
            let point = SIMD4(eye+centre,1)
            for i in planes.indices where simd_dot(n,xyz(planes[i])) > 0.99997 &&
                    abs(simd_dot(planes[i],point)) < 0.04 {
                scores[i] += score
                lower[i] = simd_min(lower[i],bottom)
                upper[i] = simd_max(upper[i],top)
                return
            }
            planes.append(SIMD4(n,-simd_dot(n,eye+a)))
            scores.append(score)
            lower.append(bottom)
            upper.append(top)
        }
        for list in [plates,windows] {
            for batch in list {
                let draw = batch.draw, bounds = draw.bounds, reach = bounds.w+22
                if simd_distance_squared(xyz(bounds),eye) > reach*reach { continue }
                let base = batch.vertices.contents()
                let vertices = base.advanced(by:Int(draw.vertices))
                let indices = base.advanced(by:Int(draw.indices)).assumingMemoryBound(to:UInt32.self)
                let poses = batch.poses.contents().advanced(by:Int(draw.first))
                for i in 0..<Int(draw.count) {
                    let pose = poses.advanced(by:i*56)
                    let kind = pose.load(fromByteOffset:51,as:UInt8.self)
                    if kind == 16 { continue } // printed transparency
                    let flags = pose.load(fromByteOffset:52,as:UInt8.self)
                    let m = pose.assumingMemoryBound(to:Float.self)
                    let x = SIMD3(m[0],m[1],m[2]), y = SIMD3(m[3],m[4],m[5]), z = SIMD3(m[6],m[7],m[8])
                    let origin = SIMD3(m[9],m[10],m[11])-eye
                    let section = flags&2 != 0
                    let dx: Float = section ? 1/max(1e-5,simd_length(x))-1/1.2 : 0
                    let dy: Float = section ? 1/max(1e-5,simd_length(y))-1/1.8 : 0
                    func point(_ index: UInt32) -> SIMD3<Float> {
                        let v = vertices.advanced(by:24*Int(index))
                        let p = v.assumingMemoryBound(to:Float.self)
                        var q = origin+x*p[0]+y*p[1]+z*p[2]
                        if section {
                            let uv = v.load(fromByteOffset:20,as:SIMD2<Float16>.self)
                            q += x*(Float(uv.x)*dx)+y*(Float(uv.y)*dy)
                        }
                        if flags&1 == 0 {
                            q.y += Float(Navigation.ground(navigation.terrain,navigation.grids,Double(eye.x+q.x),Double(eye.z+q.z)))
                        }
                        return q
                    }
                    // One shop batch can include thousands of bottle facets.
                    // Reject those before projection and plane matching.
                    let minimum: Float = kind == 15 ? 0.0001 : 0.00000016
                    let weight: Float = kind == 15 ? 1.5 : kind == 25 || kind == 26 ? 0.55 : 1
                    for j in stride(from:0,to:Int(draw.length),by:3) {
                        if kind >= 64 {
                            let n = vertices.load(fromByteOffset:24*Int(indices[j])+12,as:SIMD4<Int8>.self)
                            let shift = abs(Int(n.x)) >= 64 ? 0 : 3
                            if abs(Int(n.y)) > 12 || (kind>>shift)&7 != 4 { continue }
                        }
                        let a = point(indices[j]), b = point(indices[j+1]), c = point(indices[j+2])
                        let axis = simd_cross(b-a,c-a), size = simd_length_squared(axis)
                        guard size > minimum, axis.y*axis.y < 0.35*0.35*size else { continue }
                        // A glazed box has two parallel faces. Only the one
                        // between the camera and the centre can be seen.
                        if kind >= 64 && simd_dot(axis,origin-a)*simd_dot(axis,a) < 0 { continue }
                        offer(a,b,c,normal:axis/sqrt(size),weight:weight)
                    }
                }
            }
        }
        for i in 0..<held { scores[i] *= i == 0 ? 1.8 : 1.4 }
        let ranked = scores.indices.filter { scores[$0] > 0.00025 }.sorted { scores[$0] > scores[$1] }
        return ranked.prefix(4).map { i in
            let centre = (upper[i]+lower[i])*0.5
            let radius = (upper[i]-lower[i])*0.5+0.09
            return MirrorPlane(equation:planes[i],frame:SIMD4(centre.x,centre.y,radius.x,radius.y))
        }
    }
}
#endif

#if os(macOS)
// Only structural casters contribute to the diffuse transfer. Preserve
// narrow kerbs, arches and the returns of actual openings. Decorative
// relief is already captured by the nearby directional visibility pass.
extension City {
    func gatherStreet(near centre: SIMD3<Float>, submit: (MTLBuffer,MTLBuffer,UInt32,UInt32,UInt32,UInt32,UInt32) -> Void) {
        localArchitecture(centre:centre,radius:20) { item in
            let d = item.draw
            guard d.far >= 130, d.length >= 3, d.count > 0,
                  item.poses.contents().load(fromByteOffset:Int(d.first)+52,as:UInt8.self)&4 != 0 else { return }
            submit(item.vertices,item.poses,d.vertices,d.indices,d.first,d.length/3,d.count)
        }
    }
}

final class StreetBounce {
    private let pack, trace: MTLComputePipelineState
    let field: MTLTexture
    private var anchor = SIMD4<Float>.zero
    private var scene: MTLAccelerationStructure?
    private var points, colours: MTLBuffer?
    private var pending = false
    private var emptyOrigin: SIMD3<Float>?
    private(set) var traces = 0

    init(device: MTLDevice, library: MTLLibrary) throws {
        let desc = MTLTextureDescriptor()
        desc.textureType = .type3D
        desc.pixelFormat = .rgba16Float
        desc.width = 24
        desc.height = 16
        desc.depth = 24*4
        desc.storageMode = .private
        desc.usage = [.shaderRead,.shaderWrite]
        guard let probes = device.makeTexture(descriptor:desc),
              let gather = library.makeFunction(name:"bounceTriangles"), let light = library.makeFunction(name:"traceStreet")
        else { throw CocoaError(.executableLoad) }
        field = probes
        pack = try device.makeComputePipelineState(function:gather)
        trace = try device.makeComputePipelineState(function:light)
    }

    // Build once per neighbourhood. A change of weather retraces the
    // probes against exactly the same geometry, without unpacking pages.
    func update(_ command: MTLCommandBuffer, view: inout ViewState, city: City, heights: MTLBuffer,
                lighting: Lighting, sun: MTLTexture, roof: MTLTexture, refresh: Bool, deferTrace: Bool, high: Bool) {
        if high { anchor = .zero; scene = nil; points = nil; colours = nil; emptyOrigin = nil; return }
        let eye = SIMD3(view.eye.x,view.eye.y,view.eye.z)
        let centre = SIMD3(floor(eye.x),floor(eye.y),floor(eye.z))
        let origin = centre-SIMD3<Float>(12,5,12)
        let previous = SIMD3(anchor.x,anchor.y,anchor.z)
        if simd_distance_squared(previous,origin)>15*15 { anchor = .zero }
        view.bounce = anchor
        if city.missingCasters { pending = true; return }
        if deferTrace { return }
        if let emptyOrigin, !pending && !refresh && simd_distance_squared(emptyOrigin,origin)<=25 { return }
        let rebuild = anchor.w == 0 || pending || simd_distance_squared(previous,origin)>5*5
        guard rebuild || refresh else { return }
        if rebuild {
            pending = false
            let device = command.device
            var batches = [(MTLBuffer,MTLBuffer,Int,Int,Int,UInt32,UInt32)]()
            var count = 0
            city.gatherStreet(near:centre) { v,p,vertices,indices,first,length,instances in
                batches.append((v,p,Int(vertices),Int(indices),Int(first),length,length*instances))
                count += Int(length*instances)
            }
            emptyOrigin = count == 0 ? origin : nil
            guard count>0, let coords = device.makeBuffer(length:36*count,options:.storageModePrivate),
                  let dye = device.makeBuffer(length:4*count,options:.storageModePrivate) else {
                scene = nil; points = nil; colours = nil; anchor = .zero; view.bounce = .zero; return
            }
            let triangles = MTLAccelerationStructureTriangleGeometryDescriptor()
            triangles.vertexBuffer = coords
            triangles.vertexStride = 12
            triangles.triangleCount = count
            triangles.opaque = true
            let geometry = MTLPrimitiveAccelerationStructureDescriptor()
            geometry.geometryDescriptors = [triangles]
            geometry.usage = .preferFastBuild
            let size = device.accelerationStructureSizes(descriptor:geometry)
            guard let acceleration = device.makeAccelerationStructure(size:size.accelerationStructureSize),
                  let scratch = device.makeBuffer(length:size.buildScratchBufferSize,options:.storageModePrivate),
                  let encoder = command.makeComputeCommandEncoder() else { return }
            encoder.setComputePipelineState(pack)
            encoder.setBytes(&view,length:MemoryLayout<ViewState>.stride,index:0)
            encoder.setBuffer(heights,offset:0,index:3)
            encoder.setBuffer(coords,offset:0,index:5)
            encoder.setBuffer(dye,offset:0,index:6)
            var start: UInt32 = 0
            for (v,p,vertices,indices,first,length,n) in batches {
                encoder.setBuffer(v,offset:vertices,index:1)
                encoder.setBuffer(p,offset:first,index:2)
                encoder.setBuffer(v,offset:indices,index:4)
                var batch = SIMD2(start,length)
                encoder.setBytes(&batch,length:8,index:7)
                encoder.dispatchThreads(MTLSize(width:Int(n),height:1,depth:1),threadsPerThreadgroup:MTLSize(width:64,height:1,depth:1))
                start += n
            }
            encoder.endEncoding()
            let build = command.makeAccelerationStructureCommandEncoder()!
            build.build(accelerationStructure:acceleration,descriptor:geometry,scratchBuffer:scratch,scratchBufferOffset:0)
            build.endEncoding()
            scene = acceleration
            points = coords
            colours = dye
            anchor = SIMD4(origin,1)
        }
        guard let scene, let encoder = command.makeComputeCommandEncoder() else { return }
        view.bounce = anchor
        encoder.setComputePipelineState(trace)
        encoder.setBytes(&view,length:MemoryLayout<ViewState>.stride,index:0)
        encoder.setAccelerationStructure(scene,bufferIndex:1)
        encoder.setBytes(&anchor,length:16,index:2)
        encoder.setBuffer(heights,offset:0,index:3)
        encoder.setBuffer(points,offset:0,index:5)
        encoder.setBuffer(colours,offset:0,index:6)
        lighting.bindBounce(encoder)
        encoder.setTexture(sun,index:0)
        encoder.setTexture(roof,index:1)
        encoder.setTexture(field,index:2)
        encoder.dispatchThreadgroups(MTLSize(width:field.width,height:field.height,depth:field.depth/4),
                                     threadsPerThreadgroup:MTLSize(width:32,height:1,depth:1))
        encoder.endEncoding()
        traces += 1
    }
}
#endif
