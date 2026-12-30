import Metal
import simd

#if os(macOS)
struct MirrorPlane {
    var equation = SIMD4<Float>.zero
    // Centre and half-size of the visible glass in camera NDC.
    var frame = SIMD4<Float>.zero
}
#endif

// Keep the opposite frontage in view even when the viewer looks straight
// into a shop window. Publish colour and radial distance together, only
// after all six sides have been taken about the same point.
final class Mirrors {
    private var staging: MTLTexture
    private let pass = MTLRenderPassDescriptor()
    private var next = 0
    private var dirty = true
    private var deferred = false
    private var centre = SIMD3<Float>.zero
    private(set) var survey = SIMD4<Float>.zero
    private(set) var streets: MTLTexture
    #if os(macOS)
    private let filter: MTLComputePipelineState
    let response, walkers: MTLTexture
    private(set) var environment, previousEnvironment, previous: MTLTexture
    private let reflection = MTLRenderPassDescriptor()
    private var published: Float = 0
    private(set) var prior = SIMD4<Float>.zero
    private(set) var panes: [MirrorPlane] = []
    private var lastFrame: Float = 0
    // Incoming and outgoing frontage coverage, and outgoing pane index.
    private(set) var weights = SIMD4<Float>.zero
    #endif

    init(_ queue: MTLCommandQueue, library: MTLLibrary) throws {
        let device = queue.device
        // At 20 metres a 768 px face resolves a 52 mm sash rail.
        // Retain the smaller probe on memory-constrained devices.
        #if os(macOS)
        let side = 768
        let people = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba16Float,width:768,height:512,mipmapped:false)
        people.textureType = .type2DArray
        // Four live pedestrian layers and two frontage views during a handover.
        people.arrayLength = 6
        people.storageMode = .private
        people.usage = [.renderTarget,.shaderRead]
        walkers = device.makeTexture(descriptor:people)!
        let z = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.depth32Float,width:people.width,height:people.height,mipmapped:false)
        z.storageMode = .private
        z.usage = .renderTarget
        reflection.depthAttachment.texture = device.makeTexture(descriptor:z)
        reflection.depthAttachment.clearDepth = 0
        reflection.depthAttachment.loadAction = .clear
        reflection.depthAttachment.storeAction = .dontCare
        reflection.colorAttachments[0].texture = walkers
        reflection.colorAttachments[0].loadAction = .clear
        reflection.colorAttachments[0].storeAction = .store
        reflection.colorAttachments[0].clearColor = MTLClearColorMake(0,0,0,0)
        let cube = MTLTextureDescriptor.textureCubeDescriptor(pixelFormat:.rgba16Float,size:128,mipmapped:true)
        cube.mipmapLevelCount = 6
        cube.storageMode = .private
        cube.usage = [.shaderRead,.shaderWrite]
        let table = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rg16Float,width:128,height:128,mipmapped:false)
        table.storageMode = .private
        table.usage = [.shaderRead,.shaderWrite]
        guard let env = device.makeTexture(descriptor:cube), let lut = device.makeTexture(descriptor:table),
              let convolve = library.makeFunction(name:"filterStreet"),
              let integrate = library.makeFunction(name:"integrateReflectance"),
              let command = queue.makeCommandBuffer(), let encoder = command.makeComputeCommandEncoder()
        else { throw CocoaError(.executableLoad) }
        environment = env
        previousEnvironment = device.makeTexture(descriptor:cube)!
        response = lut
        filter = try device.makeComputePipelineState(function:convolve)
        encoder.setComputePipelineState(try device.makeComputePipelineState(function:integrate))
        encoder.setTexture(lut,index:0)
        encoder.dispatchThreadgroups(MTLSize(width:lut.width/8,height:lut.height/8,depth:1),
                                     threadsPerThreadgroup:MTLSize(width:8,height:8,depth:1))
        encoder.endEncoding()
        command.commit()
        #else
        let side = 256
        #endif
        let desc = MTLTextureDescriptor.textureCubeDescriptor(pixelFormat: .rgba16Float, size: side, mipmapped: true)
        desc.storageMode = .private
        desc.usage = [.shaderRead, .renderTarget]
        streets = device.makeTexture(descriptor: desc)!
        staging = device.makeTexture(descriptor: desc)!
        #if os(macOS)
        previous = device.makeTexture(descriptor:desc)!
        #endif
        let depth = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .depth32Float, width: side, height: side, mipmapped: false)
        depth.storageMode = .private
        depth.usage = .renderTarget
        pass.depthAttachment.texture = device.makeTexture(descriptor: depth)
        pass.depthAttachment.clearDepth = 0
        pass.depthAttachment.loadAction = .clear
        pass.depthAttachment.storeAction = .dontCare
        pass.colorAttachments[0].loadAction = .clear
        pass.colorAttachments[0].storeAction = .store
        pass.colorAttachments[0].clearColor = MTLClearColorMake(0,0,0,0)
    }

    #if os(macOS)
    // Reversing handedness is intentional. Both reflection passes draw
    // two-sided triangles. Off-axis projections fill a layer with just
    // the glass, including a guard band for waves and water droplets.
    func reflectStreet(in view: ViewState, city: City, changed: Bool,
                       render: (MTLRenderPassDescriptor,ViewState,Bool) -> Void)
        -> (MirrorPlane,MirrorPlane,MirrorPlane,MirrorPlane) {
        // Follow the plane itself across changes of ranking. Reproject
        // both views with this frame's eye while the old one fades away.
        let step = min(0.32,max(0,view.eye.w-lastFrame)/0.14)
        lastFrame = view.eye.w
        if changed {
            let selected = city.reflectionPlanes(view,previous:panes)
            var nextWeights = SIMD4<Float>(0,0,-1,0)
            for (i,pane) in selected.enumerated() {
                guard let old = panes.firstIndex(where: { $0.equation == pane.equation }) else { continue }
                let weight = old == 0 ? weights.x : old == Int(weights.z) ? weights.y : 0
                if i == 0 { nextWeights.x = weight }
                else if weight > nextWeights.y { nextWeights.y = weight; nextWeights.z = Float(i) }
            }
            panes = selected
            weights = nextWeights
        }
        weights.x = min(1,weights.x+step)
        weights.y = max(0,weights.y-step)
        var result = [MirrorPlane](repeating:MirrorPlane(),count:4)
        for (i,pane) in panes.enumerated() {
            result[i] = pane
            let plane = pane.equation
            let n = SIMD4(plane.x,plane.y,plane.z,Float(0))
            func reflect(_ vector: SIMD4<Float>) -> SIMD4<Float> {
                vector - (2*simd_dot(vector,n))*n
            }
            var camera = view
            camera.eye = reflect(view.eye) - (2*plane.w)*n
            camera.forward = reflect(view.forward)
            var axis = camera.forward
            axis.w = 0
            camera.right = reflect(view.right)-axis*(pane.frame.x*view.right.w)
            camera.up = reflect(view.up)-axis*(pane.frame.y*view.up.w)
            camera.right.w *= pane.frame.z
            camera.up.w *= pane.frame.w
            camera.clipPlane = plane
            if changed && (i == 0 || (i == Int(weights.z) && weights.y > 0)) {
                reflection.colorAttachments[0].slice = i == 0 ? 4 : 5
                render(reflection,camera,true)
            }
            reflection.colorAttachments[0].slice = i
            render(reflection,camera,false)
        }
        return (result[0],result[1],result[2],result[3])
    }
    #endif

    func update(_ command: MTLCommandBuffer, eye: SIMD3<Float>, time: Float, changed: Bool, reset: Bool, busy: Bool,
                render: (MTLRenderPassDescriptor,SIMD3<Float>,SIMD3<Float>,SIMD3<Float>) -> Void) -> Bool {
        // Never finish a daytime capture with three faces of night sky.
        let distance = simd_distance(centre,eye)
        if reset || distance > 18 { next = 0; survey = .zero; dirty = true }
        if changed { dirty = true }
        #if os(macOS)
        let spacing: Float = 0.9
        // Capture the next six faces while both published views are
        // readable. A fast camera can otherwise outrun the nearer probe.
        if survey.w == 0 { prior = .zero }
        let blending = prior.w > 0
        if prior.w > 0 {
            prior.w = 1-simd_smoothstep(Float(0),Float(0.10),time-published)
            if next == 5 && prior.w > 0 { return true }
        }
        #else
        let spacing: Float = 4
        let blending = false
        #endif
        if busy && !deferred { deferred = true; return blending }
        deferred = false
        if next == 0 {
            guard dirty || distance > spacing else { return blending }
            dirty = false
            centre = eye
            next = 0
        }
        let x = SIMD3<Float>(1,0,0), y = SIMD3<Float>(0,1,0), z = SIMD3<Float>(0,0,1)
        let face = [x,-x,y,-y,z,-z][next]
        let up = [y,y,-z,z,y,y][next]
        pass.colorAttachments[0].texture = staging
        pass.colorAttachments[0].slice = next
        render(pass,centre,face,up)
        next += 1
        guard next == 6 else { return blending }
        let blit = command.makeBlitCommandEncoder()!
        blit.generateMipmaps(for: staging)
        blit.endEncoding()
        #if os(macOS)
        // Publish the filtered lobes and the sharp depth cube together.
        // Only a complete six-face update incurs this cost.
        swap(&environment,&previousEnvironment)
        let encoder = command.makeComputeCommandEncoder()!
        encoder.setComputePipelineState(filter)
        encoder.setTexture(staging,index:0)
        encoder.setTexture(environment,index:1)
        for mip in 0..<environment.mipmapLevelCount {
            let groups = max(1,(environment.width >> mip)/8)
            var index = UInt32(mip)
            encoder.setBytes(&index,length:MemoryLayout<UInt32>.stride,index:0)
            encoder.dispatchThreadgroups(MTLSize(width:groups,height:groups,depth:6),
                                         threadsPerThreadgroup:MTLSize(width:8,height:8,depth:1))
        }
        encoder.endEncoding()
        prior = survey
        swap(&streets,&previous)
        published = time
        #endif
        swap(&streets,&staging)
        survey = SIMD4(centre,1)
        next = 0
        return true
    }
}
