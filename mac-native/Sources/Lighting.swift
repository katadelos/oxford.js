import Metal
import simd

// The first MiB is the packed 512 x 512 directory. Each bank of ten
// texture slices contains up to 1,024 blocks of 9 x 9 light probes.
final class Lighting {
    private let lamps, pages: MTLBuffer
    private let field: MTLTexture

    init(directory: URL, device: MTLDevice) throws {
        // The 1024-wide rows of float4 records are page-aligned. The
        // nearest eight-metre cell selects both lamps and illuminated panes.
        let archive = try NSData(contentsOf: directory.appendingPathComponent("lamps.bin"), options: .alwaysMapped)
        guard archive.length > (512*512 + 256*256 + 1025)*16, archive.length % 16384 == 0,
              let lights = device.makeBuffer(bytesNoCopy: UnsafeMutableRawPointer(mutating: archive.bytes),
                                             length: archive.length, options: .storageModeShared,
                                             deallocator: { [archive] _,_ in withExtendedLifetime(archive) {} })
        else { throw CocoaError(.fileReadCorruptFile) }
        lamps = lights
        let data = try Data(contentsOf: directory.appendingPathComponent("lighting.bin"), options: .alwaysMapped)
        let tableSize = 512 * 512 * 4, width = 288, plane = width * width * 4
        let volumeSize = data.count - tableSize
        guard volumeSize > 0, volumeSize % (10 * plane) == 0 else { throw CocoaError(.fileReadCorruptFile) }
        let spec = MTLTextureDescriptor()
        spec.textureType = .type3D
        spec.pixelFormat = .rgba8Unorm
        spec.width = width
        spec.height = width
        spec.depth = volumeSize / plane
        spec.usage = .shaderRead
        spec.storageMode = .shared
        guard let texture = device.makeTexture(descriptor: spec) else { throw CocoaError(.fileReadTooLarge) }
        field = texture
        pages = try data.withUnsafeBytes { bytes in
            let start = bytes.baseAddress!
            guard let directory = device.makeBuffer(bytes: start, length: tableSize, options: .storageModeShared)
            else { throw CocoaError(.fileReadTooLarge) }
            let region = MTLRegionMake3D(0, 0, 0, width, width, spec.depth)
            texture.replace(region: region, mipmapLevel: 0, slice: 0,
                            withBytes: start.advanced(by: tableSize), bytesPerRow: width * 4, bytesPerImage: plane)
            return directory
        }
    }

    #if os(macOS)
    func bindBounce(_ encoder: MTLComputeCommandEncoder) {
        encoder.setBuffer(lamps,offset:0,index:7)
    }

    func bindReturn(_ encoder: MTLRenderCommandEncoder, _ volume: MTLTexture?) {
        encoder.setFragmentTexture(volume ?? field,index:25)
    }
    #endif

    func bindParticles(_ encoder: MTLRenderCommandEncoder) {
        encoder.setVertexBuffer(lamps,offset:0,index:7)
    }

    // Match lightCell in Lighting.h. The packed atlas repeats the same
    // lantern key in every cell its light reaches, including split cells.
    // Look a few paces up the street, keeping the current lantern through
    // small changes of bearing at the crossing between two pools of light.
    func lantern(eye: SIMD3<Float>, forward: SIMD3<Float>, keeping: Float) -> SIMD4<Float> {
        let records = lamps.contents().assumingMemoryBound(to:SIMD4<Float>.self)
        let target = eye+forward*5
        let x = Int(floor(target.x/8)), z = Int(floor(target.z/8))
        var header: SIMD4<Float>
        if (-256..<256).contains(x) && (-256..<256).contains(z) {
            header = records[(z+256)*512+x+256]
        } else {
            let a = (x>>5)+128, b = (z>>5)+128
            guard (0..<256).contains(a), (0..<256).contains(b) else { return .zero }
            let page = records[512*512+b*256+a]
            guard page.w < 0 else { return .zero }
            let box = Int(page.z), width = 1+((box>>10)&31)
            let u = (x&31)-(box&31), v = (z&31)-((box>>5)&31)
            guard u>=0 && v>=0 && u<width && v<=box>>15 else { return .zero }
            header = records[v*width+u-Int(page.w)]
        }
        if header.w < 0 {
            let u = Int(floor(target.x/4)) & 1, v = Int(floor(target.z/4)) & 1
            header = records[v*2+u-Int(header.w)]
        }
        var selected = SIMD4<Float>.zero, best: Float = 0
        for i in Int(header.x)..<Int(header.y) {
            let lamp = records[i]
            let delta = SIMD3(lamp.x-target.x,lamp.y-eye.y,lamp.z-target.z)
            let kind = Int(abs(lamp.w))&3
            let radius = Self.reach(lamp.w)
            let d2 = simd_length_squared(delta)
            guard d2 < radius*radius, delta.y > -4 else { continue }
            let power: Float = kind == 2 ? 1200 : kind == 1 ? 60 : kind == 0 ? 35 : 15
            let score = power*(1-d2/(radius*radius))/(d2+3)*(keeping == lamp.w ? 1.5 : 1)
            if score > best { best = score; selected = lamp }
        }
        return selected
    }

    static func reach(_ code: Float) -> Float {
        [11,14,30,9][Int(abs(code))&3]
    }

    func bind(_ encoder: MTLRenderCommandEncoder) {
        encoder.setFragmentBuffer(lamps, offset: 0, index: 7)
        encoder.setFragmentBuffer(pages, offset: 0, index: 8)
        encoder.setFragmentTexture(field, index: 8)
    }
}

#if os(macOS)
// One draw per batch instanced into eight 1,152 px views of the sky.
// The other slice resolves a 20.5 m patch of direct light at 5.93 mm.
final class Skylight {
    private let atlas: MTLTexture
    private let sky, sun: MTLRenderPassDescriptor
    private let views: [MTLViewport]
    private var origin = SIMD4<Float>.zero
    private var incomplete = false
    private var stamp: Float = 0
    private(set) var needsSun = false
    private var lastSun = SIMD4<Float>.zero, lastCentre = SIMD4<Float>.zero
    private var aperture = [SIMD4<Float>](repeating:.zero,count:9)
    private static let directions: [SIMD3<Float>] = (0..<8).map { i in
        let a = (Float(i)+0.5)*Float.pi/4
        let y: Float = i%2 == 0 ? 0.4 : 0.8
        let radius = sqrt(1-y*y)
        return SIMD3(radius*cos(a),y,radius*sin(a))
    }

    init(device: MTLDevice) {
        let tile = 1152, size = 3*tile
        let spec = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.depth32Float,
                                                            width:size,height:size,mipmapped:false)
        spec.textureType = .type2DArray
        spec.arrayLength = 2
        spec.storageMode = .private
        spec.usage = [.renderTarget,.shaderRead]
        let texture = device.makeTexture(descriptor:spec)!
        texture.label = "Architectural skylight and fine sun"
        atlas = texture
        func pass(_ slice: Int) -> MTLRenderPassDescriptor {
            let target = MTLRenderPassDescriptor()
            target.depthAttachment.texture = texture
            target.depthAttachment.slice = slice
            target.depthAttachment.loadAction = .clear
            target.depthAttachment.clearDepth = 0
            target.depthAttachment.storeAction = .store
            return target
        }
        sky = pass(0)
        sun = pass(1)
        views = (0..<8).map { index in
            MTLViewport(originX: Double(index%3*tile),originY: Double(index/3*tile),
                        width: Double(tile),height: Double(tile),znear: 0,zfar: 1)
        }
    }

    // Called with a newly prepared set of street casters. A change of
    // sun direction alone leaves the hemispherical visibility bake valid.
    func update(_ command: MTLCommandBuffer, view: ViewState, city: City, heights: MTLBuffer,
                shadow: MTLRenderPipelineState, depth: MTLDepthStencilState) {
        func project(_ target: MTLRenderPassDescriptor, centre: SIMD3<Float>, dome: Bool) {
            var camera = view
            camera.sunOrigin = SIMD4(centre,dome ? origin.w : 0)
            let encoder = command.makeRenderCommandEncoder(descriptor:target)!
            encoder.setDepthStencilState(depth)
            encoder.setRenderPipelineState(shadow)
            encoder.setVertexBytes(&camera,length:MemoryLayout<ViewState>.stride,index:0)
            encoder.setVertexBuffer(heights,offset:0,index:3)
            if dome { encoder.setViewports(views) }
            city.encode(encoder,shadows:true,origin:centre,architecture:(dome ? 18 : 16,dome ? views.count : 1))
            encoder.endEncoding()
        }
        let eye = SIMD3(view.eye.x,view.eye.y,view.eye.z)
        if city.aboveArchitecture(eye) {
            origin = .zero
            incomplete = false
            needsSun = false
            return
        }
        let last = SIMD3(origin.x,origin.y,origin.z)
        let travel = simd_distance_squared(eye,last)
        // Coalesce arrivals during a teleport, always taking the final
        // complete set. Keep both maps registered to their own origins.
        let loaded = incomplete && !city.missingCasters
        if !incomplete && city.missingCasters { stamp = view.eye.w }
        incomplete = city.missingCasters
        let wait = incomplete && view.eye.w-stamp < 0.30
        if wait && (origin.w == 0 || travel > 225) {
            origin = .zero
            needsSun = false
            return
        }
        if !wait && (origin.w == 0 || travel > 5.5*5.5 || loaded || incomplete) {
            origin = SIMD4(eye,16)
            project(sky,centre:eye,dome:true)
            stamp = view.eye.w
        }
        // The weather can reveal the disc without changing its direction.
        guard view.skyLight.beam.x > 0 else { needsSun = true; return }
        if wait && !needsSun && view.sun == lastSun && view.sunOrigin == lastCentre { return }
        needsSun = false
        lastSun = view.sun
        lastCentre = view.sunOrigin
        project(sun,centre:SIMD3(view.sunOrigin.x,view.sunOrigin.y,view.sunOrigin.z),dome:false)
    }

    func bind(_ encoder: MTLRenderCommandEncoder, view: ViewState) {
        // Sample clearSky once for each sector instead of repeating its
        // optical calculations at every surface fragment. The disc has
        // its own projection and is excluded from this distribution.
        aperture[0] = origin
        let light = view.skyLight, clear = light.sky.z, g = light.sky.w
        let source = SIMD3(view.solar.x,view.solar.y,view.solar.z)
        for (i,dir) in Self.directions.enumerated() {
            let u = simd_dot(dir,source), y = dir.y
            let t = y+clear*(1-y)*y/(y+0.3)
            let path = 1+g*g-2*g*u
            let top = light.top*(1+clear*(0.36*u*u-0.12))
            let base = light.rim+(top-light.rim)*t
            let glow = light.glow*((1-g*g)/(path*sqrt(path)))
            aperture[i+1] = SIMD4(base+glow,0)
        }
        aperture.withUnsafeBytes {
            encoder.setFragmentBytes($0.baseAddress!,length:$0.count,index:17)
        }
        encoder.setFragmentTexture(atlas,index:23)
    }
}
#endif
