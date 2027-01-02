import MetalKit
import simd
import os

#if os(macOS)
// Material bytes store a tangent slope or a road height. Retain the
// subpixel variance lost by ordinary linear filtering of those channels.
private func mineralVariance(_ queue: MTLCommandQueue, _ library: MTLLibrary, _ scans: MTLTexture) throws -> MTLTexture {
    let desc = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.r16Float,width:scans.width/2,height:scans.height/2,mipmapped:true)
    desc.textureType = .type2DArray
    desc.arrayLength = scans.arrayLength
    desc.storageMode = .private
    desc.usage = [.shaderRead,.shaderWrite]
    guard let texture = queue.device.makeTexture(descriptor:desc),
          let kernel = library.makeFunction(name:"mineralVariance"),
          let command = queue.makeCommandBuffer(), let encoder = command.makeComputeCommandEncoder()
    else { throw CocoaError(.executableLoad) }
    encoder.setComputePipelineState(try queue.device.makeComputePipelineState(function:kernel))
    encoder.setTexture(scans,index:0)
    encoder.setTexture(texture,index:1)
    encoder.setTexture(texture,index:2)
    for level in 0..<texture.mipmapLevelCount {
        var mip = UInt32(level)
        encoder.setBytes(&mip,length:4,index:0)
        encoder.dispatchThreads(MTLSize(width:texture.width >> level,height:texture.height >> level,depth:desc.arrayLength),
                                threadsPerThreadgroup:MTLSize(width:8,height:8,depth:1))
        encoder.memoryBarrier(scope:.textures)
    }
    encoder.endEncoding()
    command.commit()
    return texture
}
#endif

var reduceMotion: Bool {
    #if os(macOS)
    return NSWorkspace.shared.accessibilityDisplayShouldReduceMotion
    #else
    return UIAccessibility.isReduceMotionEnabled
    #endif
}

struct ViewState {
    var eye, right, up, forward, sunOrigin, field, town, horizon, labels, sun, weather, lightRight, lightUp, probe: SIMD4<Float>
    var district, lantern, roofOrigin: SIMD4<Float>
    var air, climate, solar: SIMD4<Float>
    var skyLight: SkyLight
    #if os(macOS)
    var priorProbe = SIMD4<Float>.zero
    var panes = (MirrorPlane(),MirrorPlane(),MirrorPlane(),MirrorPlane())
    var clipPlane = SIMD4<Float>(0,0,0,1)
    var mirrorWeights = SIMD4<Float>.zero
    var bounce = SIMD4<Float>.zero
    #endif
}

#if os(macOS)
// RGB is linear scene light. Alpha is its diffuse ambient fraction.
private let sceneFormat = MTLPixelFormat.rgba16Float

// Only the resolved street survives the pass. Reuse the same tile storage
// for static geometry and the live pass with people, leaves and glass.
private let streetSamples = 4
private struct StreetTiles {
    let colours: [MTLTexture], depth: MTLTexture

    init(_ device: MTLDevice, _ width: Int, _ height: Int) {
        func tile(_ format: MTLPixelFormat) -> MTLTexture {
            let spec = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:format,width:width,height:height,mipmapped:false)
            spec.textureType = .type2DMultisample
            spec.sampleCount = streetSamples
            spec.storageMode = .memoryless
            spec.usage = .renderTarget
            return device.makeTexture(descriptor:spec)!
        }
        colours = [tile(sceneFormat),tile(.rg11b10Float),tile(.r8Unorm)]
        depth = tile(.depth32Float)
    }

    func resolving(_ target: MTLRenderPassDescriptor) -> MTLRenderPassDescriptor {
        let pass = MTLRenderPassDescriptor()
        for (i, texture) in colours.enumerated() {
            let attachment = pass.colorAttachments[i]!
            attachment.texture = texture
            attachment.resolveTexture = target.colorAttachments[i].texture
            attachment.loadAction = .clear
            attachment.clearColor = MTLClearColorMake(0,0,0,0)
            attachment.storeAction = .multisampleResolve
        }
        pass.depthAttachment.texture = depth
        pass.depthAttachment.resolveTexture = target.depthAttachment.texture
        pass.depthAttachment.loadAction = .clear
        pass.depthAttachment.clearDepth = 0
        pass.depthAttachment.storeAction = .multisampleResolve
        // Reversed Z. A single covered sample still occludes the sky.
        pass.depthAttachment.depthResolveFilter = .max
        return pass
    }
}
#else
private let sceneFormat = MTLPixelFormat.rg11b10Float
#endif

// A moving horse should only redraw the horse, its shadow and the final
// exposure. Keep the static colour and depth until the next camera change.
private func renderTarget(_ device: MTLDevice, _ width: Int, _ height: Int, colour: Bool) -> MTLRenderPassDescriptor {
    let pass = MTLRenderPassDescriptor()
    func texture(_ format: MTLPixelFormat) -> MTLTexture {
        let desc = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: format, width: width, height: height, mipmapped: false)
        desc.storageMode = .private
        desc.usage = [.shaderRead, .renderTarget]
        return device.makeTexture(descriptor: desc)!
    }
    pass.depthAttachment.texture = texture(.depth32Float)
    pass.depthAttachment.loadAction = .clear
    pass.depthAttachment.storeAction = .store
    pass.depthAttachment.clearDepth = 0
    if colour {
        pass.colorAttachments[0].texture = texture(sceneFormat)
        pass.colorAttachments[0].loadAction = .clear
        pass.colorAttachments[0].clearColor = MTLClearColorMake(0,0,0,0)
        pass.colorAttachments[0].storeAction = .store
        #if os(macOS)
        // Only the contribution from the light casting the live shadow.
        // Keep its colour through the cache, including warm raking sun.
        pass.colorAttachments[1].texture = texture(.rg11b10Float)
        pass.colorAttachments[1].loadAction = .clear
        pass.colorAttachments[1].clearColor = MTLClearColorMake(0,0,0,0)
        pass.colorAttachments[1].storeAction = .store
        // Fraction of the pixel occupied by the city. The sky stays live.
        pass.colorAttachments[2].texture = texture(.r8Unorm)
        #endif
    }
    return pass
}

// Each independently compressed layer (or group of light slices) is copied
// straight into its texture. The rest of the file can stay mapped.
struct TexturePages {
    let file: NSData
    let count: Int
    private let start: Int

    init(_ url: URL, prefix: Int = 0) throws {
        file = try NSData(contentsOf: url, options: .alwaysMapped)
        start = prefix + 4
        guard file.length >= start else { throw CocoaError(.fileReadCorruptFile) }
        count = Int(file.bytes.loadUnaligned(fromByteOffset: prefix, as: UInt32.self))
        guard (1...2048).contains(count) else { throw CocoaError(.fileReadCorruptFile) }
    }

    func load(_ size: Int, _ upload: (Int, UnsafeRawPointer) -> Void) throws {
        let scratch = UnsafeMutableRawPointer.allocate(byteCount: size, alignment: 16)
        defer { scratch.deallocate() }
        var offset = start
        for i in 0..<count {
            guard offset+4 <= file.length else { throw CocoaError(.fileReadCorruptFile) }
            let length = Int(file.bytes.loadUnaligned(fromByteOffset: offset, as: UInt32.self))
            offset += 4
            guard offset+length <= file.length, inflate(file,offset,length,scratch,size)
            else { throw CocoaError(.fileReadCorruptFile) }
            upload(i,scratch)
            offset += length
        }
        guard offset == file.length else { throw CocoaError(.fileReadCorruptFile) }
    }
}

private func swatches(_ directory: URL, _ device: MTLDevice, _ queue: MTLCommandQueue, _ file: String, _ side: Int) throws -> MTLTexture {
    let pages = try TexturePages(directory.appendingPathComponent(file))
    let stride = side*side*4
    let desc = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .rgba8Unorm, width: side, height: side, mipmapped: true)
    desc.textureType = .type2DArray
    desc.arrayLength = pages.count
    desc.storageMode = .shared
    desc.usage = .shaderRead
    guard let texture = device.makeTexture(descriptor: desc) else { throw CocoaError(.fileReadTooLarge) }
    try pages.load(stride) { i, bytes in
        texture.replace(region: MTLRegionMake2D(0,0,side,side), mipmapLevel: 0, slice: i,
                        withBytes: bytes, bytesPerRow: side*4, bytesPerImage: stride)
    }
    let command = queue.makeCommandBuffer()!
    let blit = command.makeBlitCommandEncoder()!
    blit.generateMipmaps(for: texture)
    blit.endEncoding()
    command.commit()
    return texture
}

// A road's original 512² height field tiles each 1024² mineral sheet
// four times. Pack its four adjacent heights for the one-texel cross.
// Keep the scalar field for fractional offsets and the parallax search,
// which otherwise pull all four albedo channels through the texture cache.
private func roadNeighbours(_ minerals: MTLTexture, _ device: MTLDevice, _ queue: MTLCommandQueue) throws -> (MTLTexture, MTLTexture) {
    let side = 512, mask = side-1, stride = side*4
    // Keep the three road heights immediately before roomArt's 24
    // 512² panels, four per 1024² page (MaterialAtlas.h).
    let scanCount = 24, roomPanels = 24
    let roadBase = 1 + scanCount + (scanCount+3)/4
    guard minerals.arrayLength == roadBase + 3 + roomPanels/4 else { throw CocoaError(.fileReadCorruptFile) }
    let desc = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .rgba8Unorm, width: side, height: side, mipmapped: false)
    desc.textureType = .type2DArray
    desc.arrayLength = 3
    desc.storageMode = .shared
    desc.usage = .shaderRead
    guard let rims = device.makeTexture(descriptor:desc) else { throw CocoaError(.fileReadTooLarge) }
    desc.pixelFormat = .r8Unorm
    desc.mipmapLevelCount = 10
    guard let field = device.makeTexture(descriptor:desc) else { throw CocoaError(.fileReadTooLarge) }
    let cross = UnsafeMutablePointer<SIMD4<UInt8>>.allocate(capacity:side*side)
    let scalar = UnsafeMutablePointer<UInt8>.allocate(capacity:side*side)
    let pixels = UnsafeMutablePointer<UInt8>.allocate(capacity:side*stride)
    defer { cross.deallocate(); scalar.deallocate(); pixels.deallocate() }
    for layer in 0..<3 {
        let region = MTLRegionMake2D(0,0,side,side)
        minerals.getBytes(pixels, bytesPerRow:stride, bytesPerImage:side*stride, from:region, mipmapLevel:0, slice:roadBase+layer)
        let height = pixels + 3
        for y in 0..<side {
            let row = height + y*stride
            let above = height + ((y-1)&mask)*stride
            let below = height + ((y+1)&mask)*stride
            for x in 0..<side {
                scalar[y*side+x] = row[x*4]
                cross[y*side+x] = SIMD4(row[((x-1)&mask)*4],row[((x+1)&mask)*4],above[x*4],below[x*4])
            }
        }
        rims.replace(region:region, mipmapLevel:0, slice:layer, withBytes:cross, bytesPerRow:side*4, bytesPerImage:side*side*4)
        field.replace(region:region, mipmapLevel:0, slice:layer, withBytes:scalar, bytesPerRow:side, bytesPerImage:side*side)
    }
    let command = queue.makeCommandBuffer()!
    let blit = command.makeBlitCommandEncoder()!
    blit.generateMipmaps(for:field)
    blit.endEncoding()
    command.commit()
    return (rims,field)
}

typealias SceneNavigation = SimulationDisplay

final class Renderer: NSObject, MTKViewDelegate {
    let navigation: SceneNavigation
    var onFrame: ((Float) -> Void)?
    private let city: City
    private let queue: MTLCommandQueue
    private let heights: MTLBuffer
    private let meter: Eye
    private var wakes = [SIMD4<Float>]()
    // Build both variants before the first frame so a passing shower
    // never asks the render thread to compile a new shader.
    private struct Surfaces {
        let scene, rigid, cutout, land, carriageway, growth, blades, wood, sprays: MTLRenderPipelineState
        let actor, maskedActor, clothes: MTLRenderPipelineState
    }
    private let daylight, allWeather: Surfaces
    private let precipitation, steam, river, shadow, leafShadow, plate: MTLRenderPipelineState
    private let weatherRoof, actorRoof, weatherPane, vehiclePane: MTLRenderPipelineState
    private var paneDepth: MTLRenderPassDescriptor?
    #if os(macOS)
    private let reflectedWalker: MTLRenderPipelineState
    private let skylight: Skylight
    private let skyCaster, restore: MTLRenderPipelineState
    private var tiles: StreetTiles?
    private var history: ViewState?
    private var resolvedFrames = 0
    private let bounce: StreetBounce?
    private let moments: MTLTexture
    #endif
    private let terrain = TerrainStrip()
    private let glassDepth: MTLDepthStencilState
    private let depth: MTLDepthStencilState
    var atmosphere = Atmosphere()
    let survey = SurveyOverlay()
    var orbit: Orbit?
    var graphics = Graphics.high
    var memory = 0 {
        didSet { city.compact = memory == 1 || (memory == 0 && ProcessInfo.processInfo.physicalMemory < 8_000_000_000) }
    }
    private var photo: Photograph?
    private var offscreen: MTLTexture?
    private let slots = DispatchSemaphore(value:2)
    #if os(macOS)
    // A command-line photograph can develop even without a display clock.
    // Wait for streamed geometry, all six probe faces and the exposure meter.
    func export(_ file: URL, in view: MTKView, completion: @escaping (Result<URL,Error>)->Void) {
        var stable = 0
        let delay = max(0,UserDefaults.standard.float(forKey:"delay"))
        // An offscreen drive has no visible window to keep App Nap from
        // demoting the render and street queues partway through a route.
        let task = ProcessInfo.processInfo.beginActivity(options:.userInitiatedAllowingIdleSystemSleep,
                                                        reason:"Rendering Oxford photograph")
        func frame() {
            stable = city.settled ? stable+1 : 0
            if time >= delay && (stable >= 14 || time > 12) {
                photo = Photograph(file:file) { result in
                    ProcessInfo.processInfo.endActivity(task)
                    completion(result)
                }
                draw(in:view,drawable:nil,offline:true)
                return
            }
            // Let street and streaming completions queued during draw
            // run before the next frame, as they do between display ticks.
            draw(in:view,drawable:nil,offline:true)
            if timings && delay > 0 {
                DispatchQueue.main.async(execute:frame)
            } else {
                DispatchQueue.main.asyncAfter(deadline:.now()+1.0/30,execute:frame)
            }
        }
        frame()
    }
    #endif
    private var lastSize: CGSize = .zero
    private var lastGraphics: Graphics?
    private var nextProfile = 0.0
    private var lastProfile = ""
    #if os(tvOS)
    private var displayRate = 0
    var onFirstScene: (() -> Void)?
    private var startupFrames = 0
    #endif
    private var lastScale: CGFloat = 0

    func restartClock() { lastTime = 0 }

    func photograph(completion: @escaping (Result<URL,Error>)->Void) {
        #if os(macOS)
        let folder = URL.downloadsDirectory
        #else
        let folder = URL.documentsDirectory
        #endif
        let stamp = Date.now.ISO8601Format().replacingOccurrences(of:":",with:"-")
        photo = Photograph(file:folder.appendingPathComponent("Oxford-\(stamp).png"),completion:completion)
    }
    private var previous: Atmosphere?
    private let cover: Cover
    private let activity: Activity
    private let wardrobe: Wardrobe
    private let clothingShadow: MTLRenderPipelineState
    private let materials, vapour, foliage, fabrics: MTLTexture
    private let roadRims, roadHeights: MTLTexture
    private let streetNoise: StreetNoise
    private let movingGlass, movingShadow, develop, flightDevelop: MTLRenderPipelineState
    private var flightMap: MTLRenderPassDescriptor?
    #if os(tvOS)
    private let clearSky, clearFlight: MTLRenderPipelineState
    #endif
    private let sun, overhead, movement, lamplight: MTLRenderPassDescriptor
    private var lantern = SIMD4<Float>.zero
    private var districtMap: MTLRenderPassDescriptor
    private var district = SIMD4<Float>.zero
    private var districtStamp: Float = 0
    private var roofOrigin = SIMD4<Float>.zero
    private var roofPending = false
    private var districtPending = false
    private var fixed, live, travel: MTLRenderPassDescriptor!
    private var outputWidth = 0, outputHeight = 0
    private var targetMoving = false, targetSwitched: Float = 0
    private var cached = false
    private var time: Float = 0
    private var lastTime: CFTimeInterval = 0
    private let timings = UserDefaults.standard.bool(forKey: "timings")
    private var sampleStart: Double = 0, encoding: Double = 0, gpuSeconds: Double = 0
    private var intervals: [Double] = [], previousStamp: Double = 0
    private var frames = 0, sceneFrames = 0, samples = [String]()
    private var eye = SIMD3<Float>(repeating: .infinity)
    private var sunOrigin = SIMD3<Float>(repeating: .infinity)
    private var heading = SIMD3<Float>.zero, horizontal = SIMD3<Float>.zero
    let sound: Soundscape
    let cellar: Cellar
    var canal: LockDisplay { navigation.canal }
    var door: String? { orbit == nil && navigation.aboard == nil ? cellar.action(navigation) : nil }
    private var motionUntil: Float = 0
    private var lastFov: Float = 0
    private let mirrors: Mirrors
    private let reflection: MTLRenderPipelineState
    #if os(macOS)
    private let reflectionSky: MTLRenderPipelineState
    #endif
    private let lighting: Lighting

    init(view: MTKView, navigation: SceneNavigation) throws {
        let directory = Bundle.main.resourceURL!.appendingPathComponent("World")
        self.navigation = navigation
        if let anchor = UserDefaults.standard.string(forKey: "place"),
           let i = navigation.places.firstIndex(where: { $0.anchor == anchor }) {
            navigation.visit(i)
        }
        sound = try Soundscape(directory: directory)
        sound.enabled = false
        let defaults = UserDefaults.standard
        if let value = defaults.string(forKey: "weather"), let i = Atmosphere.skies.firstIndex(of: value) { atmosphere.weather = i }
        if let value = defaults.string(forKey: "time"), let i = Atmosphere.times.firstIndex(of: value) { atmosphere.hour = i }
        atmosphere.aurora = defaults.bool(forKey: "aurora")
        let device = view.device!
        lighting = try Lighting(directory: directory, device: device)
        let commandQueue = device.makeCommandQueue()!
        queue = commandQueue
        view.colorPixelFormat = .bgra8Unorm_srgb
        #if os(macOS)
        view.colorspace = CGColorSpace(name:CGColorSpace.sRGB)
        view.preferredFramesPerSecond = view.window?.screen?.maximumFramesPerSecond ?? 60
        #else
        (view.layer as? CAMetalLayer)?.colorspace = CGColorSpace(name:CGColorSpace.sRGB)
        view.preferredFramesPerSecond = 60
        #endif
        view.autoResizeDrawable = false

        let library = try device.makeDefaultLibrary(bundle: .main)
        mirrors = try Mirrors(commandQueue,library:library)
        cellar = try Cellar(directory:directory,device:device,library:library)
        meter = try Eye(device:device,library:library)
        func pipeline(_ vertex: String, _ fragment: String?, masked: Bool = false, kind: UInt32 = 0, dryDay: Bool = false,
                      flight: Bool = false) throws -> MTLRenderPipelineState {
            let output = fragment == "develop" || fragment == "weatherDrop" || fragment == "river" || fragment == "exhaustCloud"
            let pass = MTLRenderPipelineDescriptor()
            pass.vertexFunction = library.makeFunction(name: vertex)
            if let fragment {
                if fragment == "surface" {
                    let values = MTLFunctionConstantValues()
                    var mask = masked
                    values.setConstantValue(&mask,type:.bool,index:0)
                    var animated = vertex == "streetActor" || vertex == "walker"
                    values.setConstantValue(&animated,type:.bool,index:1)
                    var material = kind
                    values.setConstantValue(&material,type:.uint,index:2)
                    var dry = dryDay
                    values.setConstantValue(&dry,type:.bool,index:3)
                    pass.fragmentFunction = try library.makeFunction(name:fragment,constantValues:values)
                } else if fragment == "develop" {
                    let values = MTLFunctionConstantValues()
                    #if os(tvOS)
                    var clear = dryDay
                    values.setConstantValue(&clear,type:.bool,index:4)
                    #endif
                    var airborne = flight
                    values.setConstantValue(&airborne,type:.bool,index:5)
                    pass.fragmentFunction = try library.makeFunction(name:fragment,constantValues:values)
                } else {
                    pass.fragmentFunction = library.makeFunction(name:fragment)
                }
                if fragment != "leafMask" && fragment != "weatherPane" {
                    let cube = fragment == "opposite" || fragment == "probeSky"
                    pass.colorAttachments[0].pixelFormat = output ? view.colorPixelFormat : cube ? .rgba16Float : sceneFormat
                }
                #if os(macOS)
                if fragment == "surface" || fragment == "shopPlate" || fragment == "restoreStreet" {
                    pass.rasterSampleCount = streetSamples
                    pass.colorAttachments[1].pixelFormat = .rg11b10Float
                    pass.colorAttachments[2].pixelFormat = .r8Unorm
                    if fragment == "shopPlate" {
                        pass.colorAttachments[2].isBlendingEnabled = true
                        pass.colorAttachments[2].sourceRGBBlendFactor = .sourceAlpha
                        pass.colorAttachments[2].destinationRGBBlendFactor = .oneMinusSourceAlpha
                        pass.colorAttachments[1].isBlendingEnabled = true
                        pass.colorAttachments[1].sourceRGBBlendFactor = .zero
                        pass.colorAttachments[1].destinationRGBBlendFactor = .oneMinusSourceAlpha
                    }
                }
                #endif
                if fragment == "shopPlate" || fragment == "weatherDrop" || fragment == "exhaustCloud" {
                    pass.colorAttachments[0].isBlendingEnabled = true
                    pass.colorAttachments[0].sourceRGBBlendFactor = .sourceAlpha
                    pass.colorAttachments[0].destinationRGBBlendFactor = .oneMinusSourceAlpha
                    pass.colorAttachments[0].writeMask = [.red,.green,.blue]
                }
            }
            if !output { pass.depthAttachmentPixelFormat = .depth32Float }
            return try device.makeRenderPipelineState(descriptor: pass)
        }
        func surfaces(dryDay: Bool) throws -> Surfaces {
            try Surfaces(
                scene: pipeline("building", "surface", dryDay:dryDay),
                rigid: pipeline("rigidBuilding", "surface", kind:255, dryDay:dryDay),
                cutout: pipeline("building", "surface", masked:true, dryDay:dryDay),
                land: pipeline("terrain", "surface", kind:10, dryDay:dryDay),
                carriageway: pipeline("roadVertex", "surface", kind:8, dryDay:dryDay),
                growth: pipeline("building", "surface", masked:true, kind:7, dryDay:dryDay),
                blades: pipeline("shootVertex", "surface", masked:true, kind:254, dryDay:dryDay),
                wood: pipeline("woodVertex", "surface", kind:253, dryDay:dryDay),
                sprays: pipeline("sprayVertex", "surface", masked:true, kind:252, dryDay:dryDay),
                actor: pipeline("streetActor", "surface", dryDay:dryDay),
                maskedActor: pipeline("streetActor", "surface", masked:true, dryDay:dryDay),
                clothes: pipeline("walker", "surface", dryDay:dryDay))
        }
        daylight = try surfaces(dryDay:true)
        allWeather = try surfaces(dryDay:false)
        plate = try pipeline("building", "shopPlate")
        precipitation = try pipeline("weatherParticle", "weatherDrop")
        steam = try pipeline("exhaustVertex", "exhaustCloud")
        river = try pipeline("rigidBuilding", "river")
        reflection = try pipeline("building", "opposite")
        #if os(macOS)
        reflectionSky = try pipeline("skyVertex", "probeSky")
        reflectedWalker = try pipeline("walker", "opposite")
        skylight = Skylight(device:device)
        skyCaster = try pipeline("skylightVertex",nil)
        restore = try pipeline("skyVertex","restoreStreet")
        bounce = device.supportsFamily(.apple9) && device.supportsRaytracing ?
            try StreetBounce(device:device,library:library) : nil
        #endif
        shadow = try pipeline("sunVertex", nil)
        weatherRoof = try pipeline("roofVertex",nil)
        actorRoof = try pipeline("actorRoof",nil)
        weatherPane = try pipeline("building","weatherPane")
        vehiclePane = try pipeline("streetActor","weatherPane")
        leafShadow = try pipeline("leafVertex","leafMask")
        clothingShadow = try pipeline("walkerShadow",nil)
        movingGlass = try pipeline("streetActor", "shopPlate")
        movingShadow = try pipeline("actorSun", nil)
        develop = try pipeline("skyVertex", "develop")
        flightDevelop = try pipeline("skyVertex", "develop", flight:true)
        #if os(tvOS)
        clearSky = try pipeline("skyVertex", "develop", dryDay:true)
        clearFlight = try pipeline("skyVertex", "develop", dryDay:true, flight:true)
        #endif
        let state = MTLDepthStencilDescriptor()
        state.depthCompareFunction = .greaterEqual
        state.isDepthWriteEnabled = true
        depth = device.makeDepthStencilState(descriptor: state)!
        state.isDepthWriteEnabled = false
        glassDepth = device.makeDepthStencilState(descriptor: state)!
        #if os(macOS)
        sun = renderTarget(device,4096,4096,colour: false)
        #else
        sun = renderTarget(device,2048,2048,colour: false)
        #endif
        let districtSize = ProcessInfo.processInfo.physicalMemory < 8_000_000_000 ? 1536 : 3072
        districtMap = renderTarget(device,districtSize,districtSize,colour:false)
        overhead = renderTarget(device,1024,1024,colour: false)
        movement = renderTarget(device,1024,1024,colour: false)
        let side = ProcessInfo.processInfo.physicalMemory < 8_000_000_000 ? 768 : 1536
        lamplight = renderTarget(device,side,side,colour:false)
        fabrics = try swatches(directory,device,commandQueue,"fabrics.bin",2048)
        materials = try swatches(directory,device,commandQueue,"materials.bin",1024)
        #if os(macOS)
        moments = try mineralVariance(commandQueue,library,materials)
        #endif
        (roadRims,roadHeights) = try roadNeighbours(materials,device,commandQueue)
        streetNoise = try StreetNoise(device:device,library:library)
        foliage = try swatches(directory,device,commandQueue,"foliage.bin",512)
        let cloud = try Data(contentsOf: directory.appendingPathComponent("vapour.bin"))
        let bank = MTLTextureDescriptor()
        bank.textureType = .type3D
        bank.pixelFormat = .r8Unorm
        bank.width = 64
        bank.height = 64
        bank.depth = 64
        bank.storageMode = .shared
        bank.usage = .shaderRead
        guard cloud.count == 64*64*64, let volume = device.makeTexture(descriptor: bank) else { throw CocoaError(.fileReadCorruptFile) }
        cloud.withUnsafeBytes {
            volume.replace(region: MTLRegionMake3D(0,0,0,64,64,64), mipmapLevel: 0, slice: 0, withBytes: $0.baseAddress!, bytesPerRow: 64, bytesPerImage: 4096)
        }
        vapour = volume
        cover = try Cover(directory: directory, device: device)
        activity = try Activity(directory: directory, device: device)
        wardrobe = try Wardrobe(directory:directory,device:device)

        // Metal reads the same mapped terrain samples as the Swift ground solver.
        let samples = navigation.terrain
        guard let buffer = device.makeBuffer(bytesNoCopy: samples.base,
                                              length: samples.mappedLength, options: .storageModeShared,
                                              deallocator: { [samples] _, _ in withExtendedLifetime(samples) {} })
        else { throw CocoaError(.fileReadTooLarge) }
        heights = buffer
        city = try City(directory: directory, device: device, queue: commandQueue, navigation: navigation)
        super.init()
        mtkView(view, drawableSizeWillChange: view.bounds.size)
    }

    func trimMemory(background: Bool = false) {
        city.trimMemory(background:background)
        activity.trimMemory(background:background)
        if background || targetMoving {
            fixed = nil; live = nil; cached = false
            #if os(macOS)
            history = nil
            #endif
        }
        if background || !targetMoving {
            travel = nil
            #if os(macOS)
            history = nil
            #endif
        }
        guard background else { return }
        cached = false
        eye = SIMD3(repeating:.infinity)
        sunOrigin = eye
        district = .zero
    }

    func mtkView(_ view: MTKView, drawableSizeWillChange size: CGSize) {
        #if os(macOS)
        let scale = view.window?.backingScaleFactor ?? 1
        #else
        let scale = view.contentScaleFactor
        #endif
        let bounds = view.bounds.size
        guard bounds.width > 1, bounds.height > 1 else { return }
        let unchanged = lastGraphics == graphics && bounds == lastSize && scale == lastScale
        #if os(tvOS)
        displayRate = view.window?.screen.maximumFramesPerSecond ?? 0
        #endif
        if unchanged { return }
        let ratio = min(scale,sqrt(graphics.pixels/(bounds.width*bounds.height)))
        lastSize = bounds
        lastScale = scale
        lastGraphics = graphics
        let w = max(2,Int((bounds.width*ratio).rounded())), h = max(2,Int((bounds.height*ratio).rounded()))
        let target = CGSize(width:w,height:h)
        if view.drawableSize != target { view.drawableSize = target }
        meter.resize(width:w,height:h,graphics:graphics)
        outputWidth = w
        outputHeight = h
        fixed = nil
        live = nil
        travel = nil
        #if os(macOS)
        history = nil
        #endif
        cached = false
        eye = SIMD3(repeating: .infinity)
    }

    private func prepareTargets(_ moving: Bool) {
        if targetMoving != moving { targetMoving = moving; targetSwitched = time }
        #if os(macOS)
        // A pair of opaque buffers alternate while moving. The latest
        // becomes the still cache. Glass and people only ever enter live.
        if fixed == nil {
            tiles = StreetTiles(queue.device,outputWidth,outputHeight)
            fixed = renderTarget(queue.device,outputWidth,outputHeight,colour:true)
            live = renderTarget(queue.device,outputWidth,outputHeight,colour:true)
            history = nil
            cached = false
        }
        // Keep the spare attachment through a pause between gestures.
        // trimMemory and a resize still release it.
        if moving && travel == nil {
            travel = renderTarget(queue.device,outputWidth,outputHeight,colour:true)
        }
        #else
        if moving {
            if travel == nil {
                let w = Int(CGFloat(outputWidth)*graphics.motionScale)
                let h = Int(CGFloat(outputHeight)*graphics.motionScale)
                travel = renderTarget(queue.device,w,h,colour:true)
            }
            if city.compact && time-targetSwitched > 1 { fixed = nil; live = nil }
        } else {
            if fixed == nil {
                fixed = renderTarget(queue.device,outputWidth,outputHeight,colour:true)
                live = renderTarget(queue.device,outputWidth,outputHeight,colour:true)
                live.colorAttachments[0].loadAction = .load
                live.depthAttachment.loadAction = .load
                cached = false
            }
            if city.compact && time-targetSwitched > 1 { travel = nil }
        }
        #endif
    }

    // Aim at the ground below the route ahead. At altitude this moves
    // the second map off the aircraft and onto the visible streets. Hold
    // it through small turns and snap both transverse axes on a rebase.
    private func aimDistrict(_ position: SIMD3<Float>, _ forward: SIMD3<Float>,
                             _ right: SIMD3<Float>, _ up: SIMD3<Float>, reset: Bool) -> Bool {
        let size = city.compact ? 1536 : 3072
        if size != districtMap.depthAttachment.texture!.width {
            districtMap = renderTarget(queue.device,size,size,colour:false)
            district.w = 0
        }
        let ground = Float(Navigation.ground(navigation.terrain,navigation.grids,Double(position.x),Double(position.z)))
        let height = max(0,position.y-ground)
        let radius: Float = height < 145 ? (city.compact ? 136 : 176) : height < 300 ? 288 : 448
        let ahead = min(radius*0.83, max(52,height/max(0.36,-forward.y)))
        var focus = position + forward*ahead
        focus.y = ground + 10
        let prior = SIMD3(district.x,district.y,district.z)
        if !reset && district.w == radius && simd_distance(focus,prior) < radius*0.21 { return false }
        let texel = 2*radius/Float(size)
        let x = simd_dot(focus,right), y = simd_dot(focus,up)
        focus += right*((x/texel).rounded()*texel-x)
        focus += up*((y/texel).rounded()*texel-y)
        district = SIMD4(focus,radius)
        return true
    }

    func draw(in view: MTKView) {
        draw(in:view,drawable:nil)
    }

    func draw(in view: MTKView, drawable supplied: CAMetalDrawable?, offline: Bool = false,
              presentation: CFTimeInterval? = nil) {
        mtkView(view,drawableSizeWillChange:view.bounds.size)
        guard outputWidth > 0, view.bounds.width > 1, view.bounds.height > 1 else { return }
        if offline && timings {
            slots.wait()
            let w = Int(view.drawableSize.width), h = Int(view.drawableSize.height)
            if offscreen?.width != w || offscreen?.height != h {
                let spec = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:view.colorPixelFormat,width:w,height:h,mipmapped:false)
                spec.storageMode = .private
                spec.usage = .renderTarget
                offscreen = queue.device.makeTexture(descriptor:spec)
                NSLog("Offscreen %@ %d × %d",graphics.name,w,h)
            }
        }
        let now = CACurrentMediaTime()
        // Sample at the display deadline. A late callback followed by an
        // early one should not turn two equal steps into a lurch and a pause.
        let frameTime = max(lastTime,presentation ?? now)
        navigation.display(at: frameTime, sky: &self.atmosphere, wardrobe: wardrobe)
        let atmosphere = self.atmosphere.sample(at:now)
        let movedLight = previous?.sun != atmosphere.sun
        // The simulation owns elapsed time. Limit long frames only for direct camera input.
        let seconds = lastTime == 0 ? 0 : min(0.25, Float(frameTime-lastTime))
        onFrame?(min(0.1,seconds))
        time += seconds
        lastTime = frameTime
        let aspect = Float(view.drawableSize.width / view.drawableSize.height)
        if cellar.below {
            guard let command = queue.makeCommandBuffer() else {
                if offline && timings { slots.signal() }
                return
            }
            if offline && timings { command.addCompletedHandler { [slots] _ in slots.signal() } }
            let drawable = offline ? nil : supplied ?? view.currentDrawable
            cellar.draw(command,to:drawable?.texture ?? offscreen,aspect:aspect,photo:photo,sound:sound)
            photo = nil
            if let drawable { command.present(drawable) }
            command.commit()
            return
        }
        orbit?.update(seconds, aspect: aspect)
        let camera = navigation.camera
        let fov = orbit?.fov ?? camera.fov
        let position = camera.eye, forward = camera.forward, right = camera.right
        var velocity = seconds > 0 ? (position-eye)/seconds : .zero
        if simd_length_squared(velocity) > 120*120 { velocity = .zero }
        let moved = eye != position || heading != forward || horizontal != right || lastFov != fov
        lastFov = fov
        // A street tick can span multiple refreshes. Don't rebuild and
        // blit both full-size static attachments between adjacent steps.
        if moved { motionUntil = time + 0.06 }
        let travelling = time < motionUntil
        let changed = previous != atmosphere || moved || city.changed
        let slope = tan(fov * .pi/360)
        let sunDistance = simd_distance(position, sunOrigin)
        let updateSun = movedLight || sunDistance > 6 || (city.changed && city.missingCasters)
        let refresh = previous != atmosphere || (updateSun && city.changed)
        guard let command = queue.makeCommandBuffer() else {
            if offline && timings { slots.signal() }
            return
        }
        if offline && timings { command.addCompletedHandler { [slots] _ in slots.signal() } }
        if survey.opacity > 0 { survey.prepare(command,eye:position,forward:forward,focus:orbit?.target) }
        let resetMeter = !atmosphere.overridePresets && previous?.hour != atmosphere.hour ||
            previous?.overridePresets != atmosphere.overridePresets
        let resetProbe = resetMeter || previous?.weather != atmosphere.weather ||
            previous.map { abs($0.night-atmosphere.night) > 0.2 } == true
        previous = atmosphere
        cover.update(eye: position, command: command)
        eye = position
        heading = forward
        horizontal = right
        if updateSun { sunOrigin = position }
        sound.night = atmosphere.night
        sound.rain = atmosphere.weather == 4 || atmosphere.weather == 5 ? atmosphere.climate.y : 0
        sound.snow = atmosphere.snow
        sound.thunder = atmosphere.flash(time)
        sound.wind = atmosphere.weather == 5 ? atmosphere.rain : 0
        sound.begin(navigation,time:time,eye:position,right:right,riding:navigation.aboard != nil)
        prepareTargets(travelling)
        #if os(macOS)
        let renderHeight = Float(outputHeight)
        #else
        let renderHeight = Float((travelling ? travel : live)!.depthAttachment.texture!.height)
        #endif
        activity.prepare(eye: position, sun: sunOrigin, forward: forward, right: right, slope: slope, aspect: aspect, height:renderHeight)
        navigation.draw(activity, wakes: &wakes, sound: sound)
        let flight: Airship.Sunlight? = nil
        let actorTime = navigation.presentationTime
        wardrobe.prepare(eye:position,forward:forward,right:right,slope:slope,aspect:aspect,
                         height:renderHeight,sun:sunOrigin,
                         sunVector:atmosphere.weather >= 4 ? SIMD4(0,1,0,0) : atmosphere.night > 0 ? .zero : atmosphere.sun,
                         time:actorTime,raining:atmosphere.rain>0,audio:sound)
        sound.finish()
        let grids = navigation.grids
        let sunVector = atmosphere.sun
        let dir = SIMD3(sunVector.x, sunVector.y, sunVector.z)
        let axis = abs(dir.y)>0.999999 ? SIMD3<Float>(0,0,1) : SIMD3<Float>(0,1,0)
        let across = simd_normalize(simd_cross(axis,dir))
        let upright = simd_cross(dir,across)
        // A single bend can invalidate the street sun, the overhead view,
        // the district and the reflection cube together. Keep each map
        // registered to its own last draw while sharing those sweeps over
        // adjacent frames. Jumps and new lighting need all maps immediately.
        let spread = travelling && !movedLight && sunDistance < 16 && district.w > 0
        let updateRoof = roofPending || (updateSun && !spread)
        roofPending = updateSun && !updateRoof
        let holdDistrict = spread && (updateSun || updateRoof) && !districtPending
        let rebase = !holdDistrict && aimDistrict(position,forward,across,upright,reset:movedLight)
        let needsDistrict = (city.changed || districtPending) && city.missingDistrict
        let updateDistrict = rebase || (!holdDistrict && needsDistrict)
        districtPending = holdDistrict
        // Open the horizon above the roofs. Street fittings retain their
        // own ranges. The terrain rim follows the same radius as the towers.
        // South Park is over 1.8 km from St Mary's. A hilltop or tower
        // looks across the city well before reaching airship height.
        let altitude = simd_smoothstep(Float(10),Float(38),position.y)
        let far: Float = [950,1240,1600,2040][graphics.rawValue]
        let range = far*(1+altitude)
        let mist = simd_clamp((atmosphere.sky.y-0.5)/0.43,0,1)
        let visibility = range + (620-range)*mist*mist
        let skyline = max(540*(1+max(0,position.y-85)*0.007),visibility)
        // Include the snapped strip, normal samples and draped tree clusters.
        let spacing = TerrainStrip.spacing(height:position.y,skyline:skyline)
        let apron = max(2700,skyline,137*spacing.x + 25*spacing.y) + 256
        navigation.terrain.prepare(eye:position,grid:navigation.grids[0],radius:apron)
        if changed || updateSun || updateDistrict {
            city.prepare(eye: position, forward: forward, right: right, aspect: aspect, slope: slope, height:renderHeight,
                         skyline: skyline, updateSun: updateSun, district: updateDistrict ? district : nil,
                         sunRight: across, sunUp: upright)
        }
        city.retainPlacements(until:command)
        // Keep the light grid registered to the masonry when recentering.
        let pitch = 82 / Float(sun.depthAttachment.texture!.width)
        let x = simd_dot(sunOrigin,across), y = simd_dot(sunOrigin,upright)
        let snapped = sunOrigin + across*((x/pitch).rounded()*pitch-x)
                                + upright*((y/pitch).rounded()*pitch-y)
        func planOrigin(_ pass: MTLRenderPassDescriptor) -> SIMD4<Float> {
            let pitch = 82 / Float(pass.depthAttachment.texture!.width)
            return SIMD4((snapped.x/pitch).rounded()*pitch,snapped.y,(snapped.z/pitch).rounded()*pitch,0)
        }
        if updateRoof { roofOrigin = planOrigin(overhead) }
        // A fixed standard can keep its perspective shadow as the viewer
        // walks around it. Wait for the local casters after a long jump.
        let previousLantern = lantern.w
        if changed {
            let source = atmosphere.night>0 ? lighting.lantern(eye:position,forward:forward,keeping:lantern.w) : .zero
            lantern = source.w != previousLantern && city.missingCasters ? .zero : source
        }
        let relight = previousLantern != lantern.w
        var state = ViewState(eye: SIMD4(position, time), right: SIMD4(right, slope * aspect),
            up: SIMD4(simd_cross(right, forward), slope), forward: SIMD4(forward, skyline),
            sunOrigin: SIMD4(snapped, 0), field: grids[0], town: grids[1], horizon: grids[2], labels: city.labelLayout,
            sun: sunVector, weather: atmosphere.sky,
            lightRight: SIMD4(across, atmosphere.night),
            lightUp: SIMD4(upright, reduceMotion ? 0 : atmosphere.flash(time)), probe: mirrors.survey,
            district: district, lantern: lantern, roofOrigin:roofOrigin, air:atmosphere.air, climate:atmosphere.climate,
            solar:self.atmosphere.sunDirection(at:now,projected:sunVector), skyLight:atmosphere.light)
        state.solar.w = reduceMotion ? 0 : time
        streetNoise.prepare(command,eye:position,weather:state.weather.z)
        // Sample a single frame of each measurement window. Stage times
        // can overlap, so keep them separate from whole-frame GPU time.
        let record = timings && time < 300
        var counters: MTLCounterSampleBuffer?
        if record && now >= nextProfile {
            nextProfile = now + 1.5
            let device = queue.device
            if device.supportsCounterSampling(.atStageBoundary),
               let timestamps = device.counterSets?.first(where:{ $0.name == MTLCommonCounterSet.timestamp.rawValue }) {
                let spec = MTLCounterSampleBufferDescriptor()
                spec.counterSet = timestamps
                spec.storageMode = .shared
                spec.sampleCount = 12
                counters = try? device.makeCounterSampleBuffer(descriptor:spec)
            }
        }
        func profile(_ pass: MTLRenderPassDescriptor, _ offset: Int) {
            guard let counters, let a = pass.sampleBufferAttachments[0] else { return }
            a.sampleBuffer = counters
            a.startOfVertexSampleIndex = offset
            a.endOfVertexSampleIndex = offset+1
            a.startOfFragmentSampleIndex = offset+2
            a.endOfFragmentSampleIndex = offset+3
        }
        func start(_ pass: MTLRenderPassDescriptor, street: Bool = false) -> MTLRenderCommandEncoder {
            if pass === movement { profile(pass,0) }
            if street { profile(pass,4) }
            let encoder = command.makeRenderCommandEncoder(descriptor: pass)!
            if counters != nil { pass.sampleBufferAttachments[0] = nil }
            encoder.setDepthStencilState(depth)
            encoder.setVertexBytes(&state, length: MemoryLayout<ViewState>.stride, index: 0)
            encoder.setVertexBuffer(heights, offset: 0, index: 3)
            return encoder
        }
        func cast(_ projection: City.Shadow) {
            let pass: MTLRenderPassDescriptor
            var light = state
            switch projection {
            case .sun: pass = sun
            case .overhead: pass = overhead; light = plan(overhead)
            case .district: pass = districtMap; light.sunOrigin = district
            case .lantern: pass = lamplight; light.sunOrigin.w = -1
            }
            let encoder = start(pass)
            encoder.setVertexBytes(&light, length: MemoryLayout<ViewState>.stride, index: 0)
            encoder.setRenderPipelineState(pass === overhead ? weatherRoof : shadow)
            #if os(macOS)
            if pass === sun {
                // The close map compares on the receiver plane. Preserve
                // contact at projecting stonework and narrow glazing bars.
                encoder.setDepthBias(-0.00008,slopeScale:-0.65,clamp:-0.00045)
            } else {
                encoder.setDepthBias(-0.00008,slopeScale:-1.15,clamp:-0.001)
            }
            #else
            encoder.setDepthBias(-0.00008,slopeScale:-1.15,clamp:-0.001)
            #endif
            city.encode(encoder, .shadow(projection, .walls))
            encoder.setRenderPipelineState(leafShadow)
            encoder.setFragmentTexture(foliage, index: 5)
            city.encode(encoder, .shadow(projection, .foliage))
            encoder.endEncoding()
        }
        func plan(_ pass: MTLRenderPassDescriptor) -> ViewState {
            var light = state
            // A roof may shelter the floor even when the low morning sun
            // reaches it. Share this plan projection across light and weather.
            light.sunOrigin = pass === overhead ? roofOrigin : planOrigin(pass)
            light.sun = SIMD4(0,1,0,0)
            light.lightRight = SIMD4(1,0,0,0)
            light.lightUp = SIMD4(0,0,-1,0)
            return light
        }
        if updateSun { cast(.sun) }
        #if os(macOS)
        if updateSun || (state.skyLight.beam.x > 0 && skylight.needsSun) {
            skylight.update(command,view:state,city:city,heights:heights,shadow:skyCaster,depth:depth)
        }
        #endif
        if updateRoof { cast(.overhead) }
        sound.roof.update(command,from:overhead.depthAttachment.texture!,origin:roofOrigin,changed:updateRoof,
                          needed:sound.enabled && (sound.rain > 0 || sound.snow > 0) && position.y < 76)
        #if os(macOS)
        // One diffuse trace must see both refreshed maps. Keep the
        // previous probe field registered while the roof pass is pending.
        bounce?.update(command,view:&state,city:city,heights:heights,lighting:lighting,
                       sun:sun.depthAttachment.texture!,roof:overhead.depthAttachment.texture!,
                       refresh:refresh || updateSun || updateRoof,deferTrace:roofPending,
                       high:position.y-navigation.height(position.x,position.z)>18)
        #endif
        if updateDistrict {
            // On a teleport the loader can deliver dozens of partial
            // page sets. Refresh once complete, throttling previews.
            if rebase || !city.missingDistrict || time-districtStamp > 0.25 {
                cast(.district)
                districtStamp = time
            }
            city.releaseDistrict()
        }
        if relight && lantern.w != 0 {
            var volume = lantern
            volume.w = Lighting.reach(lantern.w)
            cast(.lantern(volume))
        }
        func reflectionPass(_ pass: MTLRenderPassDescriptor, _ camera: ViewState,
                            _ pipeline: MTLRenderPipelineState) -> MTLRenderCommandEncoder {
            var probe = camera
            let encoder = start(pass)
            encoder.setRenderPipelineState(pipeline)
            lighting.bind(encoder)
            encoder.setFragmentTexture(overhead.depthAttachment.texture, index: 10)
            encoder.setFragmentTexture(lamplight.depthAttachment.texture, index: 14)
            encoder.setFragmentTexture(city.signs,index:1)
            encoder.setVertexBytes(&probe, length: MemoryLayout<ViewState>.stride, index: 0)
            encoder.setFragmentBytes(&probe, length: MemoryLayout<ViewState>.stride, index: 0)
            encoder.setFragmentTexture(materials, index: 2)
            #if os(macOS)
            encoder.setFragmentTexture(moments,index:24)
            #endif
            encoder.setFragmentBuffer(heights,offset:0,index:3)
            encoder.setFragmentTexture(sun.depthAttachment.texture, index: 0)
            encoder.setFragmentTexture(foliage, index: 5)
            return encoder
        }
        // Capture one face per frame. A complete survey is independent
        // of the live reflected people, so it can remain still at rest.
        let reflected = position.y < 85 && mirrors.update(command, eye: position, time:time,
            changed:refresh || relight, reset:resetProbe, busy:spread && (updateSun || updateDistrict || relight)) {
            pass, centre, face, up in
            var probe = state
            probe.eye = SIMD4(centre,time)
            probe.forward = SIMD4(face,0)
            probe.right = SIMD4(simd_cross(up,face),1)
            probe.up = SIMD4(up,1)
            let encoder = reflectionPass(pass,probe,reflection)
            city.encode(encoder, .cube(face:face, origin:centre))
            #if os(macOS)
            encoder.setRenderPipelineState(reflectionSky)
            encoder.setFragmentTexture(vapour,index:4)
            encoder.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:3)
            #endif
            encoder.endEncoding()
        }
        state.probe = mirrors.survey
        #if os(macOS)
        state.priorProbe = mirrors.prior
        let reflectedPlanes = mirrors.reflectStreet(in:state,city:city,changed:changed || updateSun || updateDistrict) {
            pass, camera, buildings in
            let encoder = reflectionPass(pass,camera,buildings ? reflection : reflectedWalker)
            if buildings {
                city.encode(encoder, .mirror(camera))
            } else {
                wardrobe.encode(encoder,shadows:false,mirror:true)
            }
            encoder.endEncoding()
        }
        state.panes = reflectedPlanes
        state.mirrorWeights = mirrors.weights
        #endif
        let silhouettes = start(movement)
        if atmosphere.weather >= 4 {
            // Under a closed sky, the same projection casts soft contact
            // shadows and keeps rain out of moving trains and carriages.
            var cover = plan(movement)
            silhouettes.setVertexBytes(&cover, length: MemoryLayout<ViewState>.stride, index: 0)
        }
        silhouettes.setRenderPipelineState(movingShadow)
        silhouettes.setDepthBias(-0.0002, slopeScale: -1.2, clamp: -0.002)
        activity.encode(silhouettes, shadows: true)
        if atmosphere.weather >= 4 {
            silhouettes.setRenderPipelineState(actorRoof)
            activity.encode(silhouettes,shadows:true,glass:true)
        }
        silhouettes.setRenderPipelineState(clothingShadow)
        wardrobe.encode(silhouettes,shadows:true)
        silhouettes.endEncoding()
        func scatter() {
            meter.scatter(command,view:&state,sun:sun.depthAttachment.texture!,
                          district:districtMap.depthAttachment.texture!,moving:movement.depthAttachment.texture!,
                          vapour:vapour)
        }
        // A display-link frame already has its drawable. Start integrating
        // the sunlit air now, without forcing an early drawable acquisition.
        if supplied != nil { scatter() }
        if let flight {
            // The chase camera and the meadow can both be outside the
            // street shadow map. Fit the light to the moving craft.
            if flightMap == nil { flightMap = renderTarget(queue.device,768,768,colour:false) }
            let encoder = start(flightMap!)
            var light = flight.projection(state)
            encoder.setVertexBytes(&light,length:MemoryLayout<ViewState>.stride,index:0)
            encoder.setRenderPipelineState(movingShadow)
            encoder.setDepthBias(-0.00004,slopeScale:-1.2,clamp:-0.0007)
            activity.encode(encoder,shadows:true,flight:true)
            encoder.endEncoding()
        } else if flightMap != nil { flightMap = nil }
        func surfacePass(_ pass: MTLRenderPassDescriptor) -> MTLRenderCommandEncoder {
            #if os(macOS)
            let size = pass.depthAttachment.texture!
            let storage = pass === live || pass === fixed || pass === travel
                ? tiles! : StreetTiles(command.device,size.width,size.height)
            let encoder = start(storage.resolving(pass),street:pass === (travelling ? travel : live))
            #else
            let encoder = start(pass,street:pass === (travelling ? travel : live))
            #endif
            encoder.setFragmentBytes(&state, length: MemoryLayout<ViewState>.stride, index: 0)
            encoder.setFragmentTexture(sun.depthAttachment.texture, index: 0)
            encoder.setFragmentTexture(districtMap.depthAttachment.texture, index: 11)
            encoder.setFragmentTexture(lamplight.depthAttachment.texture, index: 14)
            encoder.setFragmentTexture(city.signs, index: 1)
            encoder.setFragmentTexture(overhead.depthAttachment.texture, index: 10)
            encoder.setFragmentTexture(materials, index: 2)
            encoder.setFragmentTexture(roadRims, index: 15)
            encoder.setFragmentTexture(roadHeights, index: 16)
            streetNoise.bind(encoder)
            encoder.setFragmentTexture(foliage, index: 5)
            encoder.setFragmentTexture(mirrors.streets, index: 3)
            #if os(macOS)
            encoder.setFragmentTexture(mirrors.response,index:18)
            encoder.setFragmentTexture(mirrors.environment,index:19)
            encoder.setFragmentTexture(mirrors.previous,index:20)
            encoder.setFragmentTexture(mirrors.walkers,index:21)
            encoder.setFragmentTexture(mirrors.previousEnvironment,index:22)
            skylight.bind(encoder,view:state)
            encoder.setFragmentTexture(moments,index:24)
            lighting.bindReturn(encoder,bounce?.field)
            #endif
            encoder.setFragmentBuffer(heights, offset: 0, index: 3)
            lighting.bind(encoder)
            cover.bind(encoder)
            encoder.setFragmentTexture(fabrics,index:12)
            activity.bind(encoder)
            return encoder
        }
        let surfaces = atmosphere.night == 0 && atmosphere.weather < 4 ? daylight : allWeather
        func bodies(_ encoder: MTLRenderCommandEncoder) {
            activity.encode(encoder, shadows:false, solid:surfaces.actor, cutout:surfaces.maskedActor)
            encoder.setRenderPipelineState(surfaces.clothes)
            wardrobe.encode(encoder,shadows:false)
        }
        func scenery(_ encoder: MTLRenderCommandEncoder, moving: Bool = false) {
            encoder.setRenderPipelineState(surfaces.scene)
            city.encode(encoder, .scene)
            encoder.setRenderPipelineState(surfaces.rigid)
            city.encode(encoder, .level)
            encoder.setRenderPipelineState(surfaces.carriageway)
            city.encode(encoder, .road)
            encoder.setRenderPipelineState(surfaces.land)
            terrain.encode(encoder, view:state)
            encoder.setRenderPipelineState(surfaces.wood)
            city.encode(encoder, .wood)
            if moving { bodies(encoder) }
            encoder.setRenderPipelineState(surfaces.cutout)
            city.encode(encoder, .cutout)
            encoder.setRenderPipelineState(surfaces.sprays)
            city.encode(encoder, .sprays)
            #if !os(macOS)
            encoder.setRenderPipelineState(plate)
            encoder.setDepthStencilState(glassDepth)
            city.encode(encoder, .glazing)
            encoder.setDepthStencilState(depth)
            #endif
        }

        #if os(macOS)
        let target = live!
        #else
        let target: MTLRenderPassDescriptor = travelling ? travel : live
        #endif
        let rebuilt = !cached || changed || reflected || updateDistrict || updateRoof
        if !travelling {
            if rebuilt {
                let encoder = surfacePass(fixed)
                scenery(encoder)
                encoder.endEncoding()
            }
            #if !os(macOS)
            let copy = command.makeBlitCommandEncoder()!
            copy.copy(from: fixed.colorAttachments[0].texture!, to: live.colorAttachments[0].texture!)
            copy.copy(from: fixed.depthAttachment.texture!, to: live.depthAttachment.texture!)
            copy.endEncoding()
            #endif
        }
        cached = !travelling
        func travellers(_ encoder: MTLRenderCommandEncoder, moving: Bool = false) {
            if !moving { bodies(encoder) }
            encoder.setRenderPipelineState(surfaces.growth)
            city.encode(encoder, .vegetation)
            encoder.setRenderPipelineState(surfaces.sprays)
            city.encode(encoder, .movingSprays)
            encoder.setRenderPipelineState(surfaces.blades)
            city.encode(encoder, .blades)
            if canal.seesWater {
                encoder.setRenderPipelineState(surfaces.scene)
                canal.water(encoder)
            }
            #if os(macOS)
            // A fixed eye can still see a pedestrian move across the
            // window. Draw opaque panes before the transparent sheets.
            encoder.setRenderPipelineState(surfaces.scene)
            city.encode(encoder, .windows)
            #endif
            encoder.setDepthStencilState(glassDepth)
            #if os(macOS)
            encoder.setRenderPipelineState(plate)
            city.encode(encoder, .glazing)
            #endif
            encoder.setRenderPipelineState(movingGlass)
            activity.encode(encoder, shadows: false, glass:true)
        }
        #if os(macOS)
        let resolved = travelling && history != nil && !resetProbe && seconds > 0
        if travelling {
            let street = surfacePass(travel)
            scenery(street)
            street.endEncoding()
        }
        // Seed all live samples from the opaque cache. At rest this is
        // just a copy, with no feedback from moving figures or glazing.
        let street = travelling ? travel! : fixed!
        var old = history ?? state
        let prior = SIMD3(old.eye.x,old.eye.y,old.eye.z)
        let direction = SIMD3(old.forward.x,old.forward.y,old.forward.z)
        if !resolved || simd_distance_squared(position,prior)>9 || simd_dot(direction,forward)<0.88 ||
            abs(old.up.w-state.up.w)>0.12 { old.forward.w = 0 }
        let moving = surfacePass(target)
        moving.setRenderPipelineState(restore)
        moving.setFragmentBytes(&old,length:MemoryLayout<ViewState>.stride,index:18)
        moving.setFragmentTexture(street.colorAttachments[2].texture,index:31)
        moving.setFragmentTexture(street.colorAttachments[0].texture,index:26)
        moving.setFragmentTexture(street.colorAttachments[1].texture,index:27)
        moving.setFragmentTexture(street.depthAttachment.texture,index:28)
        moving.setFragmentTexture(fixed.colorAttachments[0].texture,index:29)
        moving.setFragmentTexture(fixed.depthAttachment.texture,index:30)
        moving.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:3)
        travellers(moving)
        moving.endEncoding()
        if travelling { swap(&travel,&fixed) }
        history = state
        #else
        let moving = surfacePass(target)
        if travelling { scenery(moving,moving:true) }
        travellers(moving,moving:travelling)
        moving.endEncoding()
        #endif

        // Record transparent glass separately. Using the opaque scene
        // depth for this would hide the shop interior, sky and water.
        if atmosphere.weather >= 4 {
            let size = target.depthAttachment.texture!
            if paneDepth?.depthAttachment.texture?.width != size.width ||
               paneDepth?.depthAttachment.texture?.height != size.height {
                paneDepth = renderTarget(queue.device,size.width,size.height,colour:false)
            }
            let panes = start(paneDepth!)
            panes.setRenderPipelineState(weatherPane)
            city.encode(panes, .glazing)
            panes.setRenderPipelineState(vehiclePane)
            activity.encode(panes,shadows:false,glass:true)
            panes.endEncoding()
        } else { paneDepth = nil }

        let drawable = offline ? nil : supplied ?? view.currentDrawable
        let output = drawable?.texture ?? (offline ? offscreen : nil)
        let contacts = navigation.contacts
        let wheels = contacts.bytes
        if output != nil || photo != nil {
            if supplied == nil { scatter() }
            contacts.prepare()
        }
        meter.adapt(command,source:target,seconds:resetMeter ? 0 : seconds,
                    view:&state,expose:output != nil || photo != nil,wheels:wheels,
                    moving:movement.depthAttachment.texture!,vapour:vapour,
                    roof:overhead.depthAttachment.texture!,count:atmosphere.particleCount)
        func expose(_ source: MTLRenderPassDescriptor, _ output: MTLRenderPassDescriptor, _ texture: MTLTexture) {
            if source === target { profile(output,8) }
            let finish = command.makeRenderCommandEncoder(descriptor: output)!
            #if os(tvOS)
            let clear = state.lightRight.w == 0 && state.weather.z == 0 && state.lantern.w == 0
            let pipeline = flight == nil ? (clear ? clearSky : develop) : (clear ? clearFlight : flightDevelop)
            #else
            let pipeline = flight == nil ? develop : flightDevelop
            #endif
            finish.setFragmentBytes(wheels.bytes,length:wheels.length,index:3)
            finish.setRenderPipelineState(pipeline)
            if var flight {
                finish.setFragmentBytes(&flight,length:MemoryLayout<Airship.Sunlight>.stride,index:5)
                finish.setFragmentTexture(flightMap?.depthAttachment.texture,index:11)
                finish.setFragmentTexture(districtMap.depthAttachment.texture,index:12)
            }
            finish.setVertexBytes(&state, length: MemoryLayout<ViewState>.stride, index: 0)
            finish.setFragmentBytes(&state, length: MemoryLayout<ViewState>.stride, index: 0)
            var pixel = SIMD2<Float>(1/Float(texture.width),1/Float(texture.height))
            finish.setFragmentBytes(&pixel, length: MemoryLayout<SIMD2<Float>>.stride, index: 1)
            finish.setFragmentTexture(source.colorAttachments[0].texture, index: 0)
            #if os(macOS)
            // Half a short shutter interval, projected into screen space.
            // Use the car's travel only. Turning the head must remain sharp.
            let road = navigation.roadVelocity
            var shutter = SIMD4<Float>.zero
            if source === target && road != .zero {
                let halfTime = simd_smoothstep(Float(3),Float(10),simd_length(road))/240
                shutter = SIMD4(simd_dot(right,road)*halfTime/(2*slope*aspect),
                                -simd_dot(simd_cross(right,forward),road)*halfTime/(2*slope),
                                simd_dot(forward,road)*halfTime,navigation.outside ? 7 : 1.8)
            }
            finish.setFragmentBytes(&shutter,length:MemoryLayout<SIMD4<Float>>.stride,index:6)
            finish.setFragmentTexture(source.colorAttachments[1].texture,index:16)
            finish.setFragmentTexture(source.colorAttachments[2].texture,index:17)
            #endif
            finish.setFragmentTexture(source.depthAttachment.texture, index: 1)
            finish.setFragmentTexture(movement.depthAttachment.texture, index: 2)
            finish.setFragmentTexture(sun.depthAttachment.texture, index: 3)
            finish.setFragmentTexture(vapour, index: 4)
            finish.setFragmentTexture(overhead.depthAttachment.texture,index:10)
            finish.setFragmentTexture(meter.sunlight,index:13)
            finish.setFragmentTexture(paneDepth?.depthAttachment.texture ?? source.depthAttachment.texture,index:15)
            #if os(tvOS)
            finish.setFragmentTexture(meter.contacts,index:6)
            finish.setFragmentTexture(meter.clouds,index:8)
            #endif
            finish.setFragmentBuffer(meter.stops,offset:0,index:2)
            finish.drawPrimitives(type: .triangle, vertexStart: 0, vertexCount: 3)
            let waterVisible = city.seesWater || canal.seesWater
            if waterVisible {
                // Reuse the full scene and its depth, including the boats.
                // Only the river mesh needs redrawing when the eye is still.
                finish.setRenderPipelineState(river)
                finish.setVertexBuffer(heights,offset:0,index:3)
                finish.setFragmentBuffer(heights,offset:0,index:3)
                wakes.withUnsafeBytes { bytes in
                    finish.setFragmentBytes(bytes.baseAddress!,length:bytes.count,index:4)
                }
                finish.setFragmentTexture(mirrors.streets,index:5)
                #if os(macOS)
                finish.setFragmentTexture(mirrors.previous,index:20)
                finish.setFragmentTexture(mirrors.walkers,index:21)
                #endif
                city.encode(finish, .water)
                canal.water(finish)
            }
            if navigation.exhaust.visible {
                finish.setRenderPipelineState(steam)
                lighting.bindParticles(finish)
                finish.setVertexTexture(sun.depthAttachment.texture,index:3)
                navigation.exhaust.draw(finish,forward:forward)
            }
            if atmosphere.weather >= 4 {
                finish.setRenderPipelineState(precipitation)
                finish.setVertexBytes(&pixel,length:MemoryLayout<SIMD2<Float>>.stride,index:1)
                finish.setVertexBuffer(meter.stops,offset:0,index:2)
                finish.setVertexBytes(&velocity,length:MemoryLayout<SIMD3<Float>>.stride,index:3)
                finish.setVertexTexture(movement.depthAttachment.texture,index:2)
                finish.setVertexTexture(overhead.depthAttachment.texture,index:10)
                lighting.bindParticles(finish)
                #if os(tvOS)
                meter.precipitate(finish)
                #else
                let count = atmosphere.particleCount
                finish.drawPrimitives(type:.triangleStrip,vertexStart:0,vertexCount:4,instanceCount:count)
                #endif
            }
            finish.endEncoding()
            if survey.opacity > 0 {
                survey.draw(command,to:texture,state:&state,heights:heights,vapour:vapour,stops:meter.stops)
            }
        }
        if let output {
            let pass = MTLRenderPassDescriptor()
            pass.colorAttachments[0].texture = output
            pass.colorAttachments[0].loadAction = .dontCare
            pass.colorAttachments[0].storeAction = .store
            expose(target,pass,output)
        }
        if let shot = photo {
            photo = nil
            let w = Int(3840*min(1,aspect)), h = Int(3840/max(1,aspect))
            let spec = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:view.colorPixelFormat,width:w,height:h,mipmapped:false)
            spec.storageMode = .shared
            spec.usage = .renderTarget
            if let image = command.device.makeTexture(descriptor:spec) {
                let photoScene = renderTarget(command.device,w,h,colour:true)
                let encoder = surfacePass(photoScene)
                scenery(encoder)
                travellers(encoder)
                encoder.endEncoding()
                let output = MTLRenderPassDescriptor()
                output.colorAttachments[0].texture = image
                output.colorAttachments[0].loadAction = .dontCare
                output.colorAttachments[0].storeAction = .store
                expose(photoScene,output,image)
                shot.save(image,after:command)
            } else { shot.completion(.failure(CocoaError(.fileWriteOutOfSpace))) }
        }
        #if os(tvOS)
        let startup = onFirstScene != nil
        if startup { startupFrames += 1 }
        let show = startup && (startupFrames >= 24 || (startupFrames >= 4 && city.settled))
        #else
        let show = false
        #endif
        if record || show {
            let sampled = counters != nil && output != nil
            let submit = CACurrentMediaTime()-now
            command.addCompletedHandler { [weak self, counters] buffer in
                let gpu = buffer.gpuEndTime-buffer.gpuStartTime
                let readings = try? counters?.resolveCounterRange(0..<12)
                DispatchQueue.main.async {
                    guard let self else { return }
                    if sampled, let readings, readings.count == 12*8 {
                        self.lastProfile = readings.withUnsafeBytes { bytes in
                            let values = bytes.bindMemory(to:UInt64.self)
                            let span = Double(max(1,values[11] &- values[0]))
                            let percent = stride(from:0,to:12,by:2).map { i in
                                String(format:"%.0f",100*Double(values[i+1] &- values[i])/span)
                            }
                            return "shadow/world/post V/F % "+percent.joined(separator:"/")
                        }
                    }
                    #if os(tvOS)
                    if show, let ready = self.onFirstScene {
                        self.onFirstScene = nil
                        ready()
                    }
                    #endif
                    #if os(macOS)
                    if record && resolved && self.sampleStart != 0 { self.resolvedFrames += 1 }
                    #endif
                    if record { self.measure(now,submit,gpu,rebuilt) }
                }
            }
        }
        if let drawable { command.present(drawable) }
        command.commit()
    }

    // Optional rolling meter for matched routes on each device.
    private func measure(_ stamp: Double, _ submit: Double, _ gpu: Double, _ rebuilt: Bool) {
        if sampleStart == 0 { sampleStart = stamp; previousStamp = stamp; return }
        intervals.append(1000*(stamp-previousStamp))
        previousStamp = stamp
        frames += 1
        if rebuilt { sceneFrames += 1 }
        encoding += submit
        gpuSeconds += gpu
        let elapsed = stamp - sampleStart
        guard elapsed >= 3 else { return }
        let ms = 1000 / Double(frames)
        intervals.sort()
        samples.append(String(format: "%.1f fps  %.1f ms submit  %.1f ms GPU  %.1f ms p95  %.1f ms max  %d/%d scenery",
                              Double(frames)/elapsed, encoding*ms, gpuSeconds*ms, intervals[frames*95/100], intervals.last!, sceneFrames, frames))
        #if os(tvOS)
        samples[samples.count-1] += "  \(displayRate)Hz \(graphics.name) \(outputHeight)p  \(os_proc_available_memory() >> 20) MiB free  city \(city.residentMiB) MiB art \(city.artworkMiB) MiB warnings \(city.pressureEvents)  \(sound.outputStatus)"
        #endif
        if !lastProfile.isEmpty { samples[samples.count-1] += "  " + lastProfile }
        samples[samples.count-1] += "  " + city.cameraWork
        #if os(macOS)
        samples[samples.count-1] += "  \(resolvedFrames) temporal frames, \(bounce?.traces ?? 0) total bounce updates"
        samples[samples.count-1] += "  \(graphics.name) \(outputWidth)×\(outputHeight) \(Atmosphere.skies[atmosphere.weather]) \(Atmosphere.times[atmosphere.hour])"
        resolvedFrames = 0
        #endif
        samples[samples.count-1] += "  \(navigation.cadence)"
        samples[samples.count-1] += " · \(wardrobe.report) · eye \(navigation.position), yaw \(navigation.yaw)"
        if let car = navigation.vehicle(navigation.driver) {
            samples[samples.count-1] += " · \(car.make) · \(sound.motorStatus)"
        }
        intervals.removeAll(keepingCapacity: true)
        if samples.count > 12 { samples.removeFirst() }
        #if os(macOS)
        NSLog("%@", samples.last!)
        #else
        let text = samples.joined(separator: "\n")
        DispatchQueue.global(qos: .utility).async {
            try? text.write(to: URL.cachesDirectory.appendingPathComponent("frames.txt"), atomically: true, encoding: .utf8)
        }
        #endif
        sampleStart = stamp
        frames = 0
        sceneFrames = 0
        gpuSeconds = 0
        encoding = 0
    }
}
