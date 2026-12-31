import Metal
import simd

// Keep one exposure history per camera. Reusing it for the full-resolution
// photograph preserves the eye's state at the instant the shutter opens.
final class Eye {
    private let meter, inscatter: MTLComputePipelineState
    #if os(tvOS)
    private let localShade, precipitation, cloudBank: MTLComputePipelineState
    private let drops, rainDraw: MTLBuffer
    private(set) var contacts, clouds: MTLTexture!
    #endif
    let stops: MTLBuffer
    private(set) var sunlight: MTLTexture!

    init(device: MTLDevice, library: MTLLibrary) throws {
        guard let adapt = library.makeFunction(name:"adapt"),
              let scatter = library.makeFunction(name:"inscatter"),
              let buffer = device.makeBuffer(length:2*MemoryLayout<SIMD4<Float>>.stride,options:.storageModePrivate)
        else { throw CocoaError(.executableLoad) }
        meter = try device.makeComputePipelineState(function:adapt)
        inscatter = try device.makeComputePipelineState(function:scatter)
        #if os(tvOS)
        guard let local = library.makeFunction(name:"localShade"),
              let volume = library.makeFunction(name:"precipitationVolume"),
              let bank = library.makeFunction(name:"cloudBank"),
              let arguments = device.makeBuffer(length:MemoryLayout<MTLDrawPrimitivesIndirectArguments>.stride,options:.storageModePrivate),
              let particles = device.makeBuffer(length:32768*3*MemoryLayout<SIMD4<Float>>.stride,options:.storageModePrivate)
        else { throw CocoaError(.executableLoad) }
        localShade = try device.makeComputePipelineState(function:local)
        precipitation = try device.makeComputePipelineState(function:volume)
        cloudBank = try device.makeComputePipelineState(function:bank)
        rainDraw = arguments
        drops = particles
        #endif
        stops = buffer
    }

    // Size the angular grid once per drawable change. Travelling, coming
    // to rest and taking a full-size photograph share the same rays.
    func resize(width: Int, height: Int, graphics: Graphics) {
        #if os(macOS)
        let limit = [160,256,400,480][graphics.rawValue]
        let layers = graphics.rawValue < Graphics.high.rawValue ? 9 : 13
        #else
        let limit = [128,160,176,192][graphics.rawValue]
        let layers = 9
        #endif
        let divisor = max(5, (max(width,height)+limit-1)/limit)
        let spec = MTLTextureDescriptor()
        spec.textureType = .type3D
        spec.pixelFormat = .rg16Float
        spec.width = (width+divisor-1)/divisor
        spec.height = (height+divisor-1)/divisor
        spec.depth = layers
        spec.usage = [.shaderWrite,.shaderRead]
        spec.storageMode = .private
        sunlight = meter.device.makeTexture(descriptor:spec)!
        #if os(tvOS)
        let cloud = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba16Float,width:(width+1)/2,
                                                             height:(height+1)/2,mipmapped:false)
        cloud.storageMode = .private
        cloud.usage = [.shaderRead,.shaderWrite]
        clouds = meter.device.makeTexture(descriptor:cloud)!
        #endif
    }

    // Only the three completed shadow maps and the camera feed this
    // integral. It can run while the city is being binned for rendering.
    func scatter(_ command: MTLCommandBuffer, view: inout ViewState,
                 sun: MTLTexture, district: MTLTexture, moving: MTLTexture, vapour: MTLTexture) {
        #if !os(macOS)
        guard view.lightRight.w == 0 && view.weather.x < 0.97 else { return }
        #endif
        let encoder = command.makeComputeCommandEncoder()!
        encoder.setComputePipelineState(inscatter)
        encoder.setBytes(&view,length:MemoryLayout<ViewState>.stride,index:0)
        encoder.setTexture(sunlight,index:0)
        encoder.setTexture(sun,index:1)
        encoder.setTexture(district,index:2)
        encoder.setTexture(moving,index:3)
        encoder.setTexture(vapour,index:4)
        encoder.dispatchThreadgroups(MTLSize(width:(sunlight.width+7)/8,height:(sunlight.height+7)/8,depth:1),
                                     threadsPerThreadgroup:MTLSize(width:8,height:8,depth:1))
        encoder.endEncoding()
    }

    func adapt(_ command: MTLCommandBuffer, source: MTLRenderPassDescriptor, seconds: Float,
               view: inout ViewState, expose: Bool, wheels: NSData,
               moving: MTLTexture, vapour: MTLTexture, roof: MTLTexture, count: Int) {
        // Balance a diffuse white surface lit by the sky and sun. Take
        // two thirds of the upper hemisphere and one third of the ground
        // return, between vertical masonry and horizontal paving. Use
        // the illuminant rather than letting grass, red brick or a shop
        // window decide the white point as the viewer turns.
        let light = view.skyLight, night = view.skyLight.darkAdaptation
        let luma = SIMD3<Float>(0.2126,0.7152,0.0722)
        let height = max(0, view.sun.y)
        let diffuse = (light.zenith * 2 + light.ground) / 3
        let white = diffuse + light.beam * (0.32 + 0.44 * height)
        let unit = SIMD3<Float>(repeating:1)
        let ratio = simd_dot(white,luma) * unit / simd_max(white, unit * 0.001)
        // Keep the character of low sunlight. Gaslight and moonlight
        // are separate illuminants, so leave their relative colour alone.
        let amount = (1-night) * (0.35 + 0.26 * height)
        var balance = unit + simd_clamp(ratio-unit,unit * -0.18,unit * 0.18) * amount
        balance /= simd_dot(balance,luma)
        let vault = simd_dot((light.rim * 2 + light.top) / 3,luma)
        var eye = SIMD4(seconds,night,vault,view.lightUp.w)
        #if os(tvOS)
        // Meter, contact shade and clouds all read the completed scene.
        // Only the rain draw count needs a barrier between dispatches.
        let encoder = command.makeComputeCommandEncoder(dispatchType:.concurrent)!
        #else
        let encoder = command.makeComputeCommandEncoder()!
        #endif
        encoder.setComputePipelineState(meter)
        encoder.setTexture(source.colorAttachments[0].texture,index:0)
        encoder.setTexture(source.depthAttachment.texture,index:1)
        encoder.setBuffer(stops,offset:0,index:0)
        encoder.setBytes(&eye,length:MemoryLayout<SIMD4<Float>>.stride,index:1)
        encoder.setBytes(&balance,length:MemoryLayout<SIMD3<Float>>.stride,index:3)
        #if os(tvOS)
        encoder.setBuffer(rainDraw,offset:0,index:2)
        #endif
        encoder.dispatchThreadgroups(MTLSize(width:1,height:1,depth:1),
                                     threadsPerThreadgroup:MTLSize(width:128,height:1,depth:1))
        #if os(tvOS)
        if expose, let depth = source.depthAttachment.texture {
            let w = (depth.width+1)/2, h = (depth.height+1)/2
            if contacts?.width != w || contacts?.height != h {
                // Depth and visibility loss share one unfiltered 32-bit gather.
                let spec = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.r32Uint,width:w,height:h,mipmapped:false)
                spec.storageMode = .private
                spec.usage = [.shaderRead,.shaderWrite]
                contacts = meter.device.makeTexture(descriptor:spec)!
            }
            encoder.setComputePipelineState(localShade)
            encoder.setBytes(wheels.bytes,length:wheels.length,index:1)
            encoder.setBytes(&view,length:MemoryLayout<ViewState>.stride,index:0)
            encoder.setTexture(moving,index:2)
            encoder.setTexture(contacts,index:3)
            encoder.dispatchThreadgroups(MTLSize(width:(w+7)/8,height:(h+7)/8,depth:1),
                                         threadsPerThreadgroup:MTLSize(width:64,height:1,depth:1))
            // Mirror cloudBankVisible before scheduling the entire field.
            let lit = view.climate.x>=1 || (view.weather.x>=0.98 && (view.weather.w==0 || view.weather.z==5))
            if lit && view.weather.x>0.04 && view.climate.z<1 {
                encoder.setComputePipelineState(cloudBank)
                encoder.setTexture(vapour,index:4)
                encoder.setTexture(clouds,index:8)
                encoder.dispatchThreadgroups(MTLSize(width:(clouds.width+7)/8,height:(clouds.height+7)/8,depth:1),
                                             threadsPerThreadgroup:MTLSize(width:64,height:1,depth:1))
            }
            if count>0 {
                // Metering resets the indirect draw count. Keep this
                // dispatch behind it, before the consuming render pass.
                encoder.memoryBarrier(resources:[rainDraw])
                var instances = UInt32(count)
                encoder.setComputePipelineState(precipitation)
                encoder.setBytes(&instances,length:MemoryLayout<UInt32>.stride,index:1)
                encoder.setBuffer(drops,offset:0,index:3)
                encoder.setTexture(roof,index:10)
                encoder.dispatchThreadgroups(MTLSize(width:(count+127)/128,height:1,depth:1),
                                             threadsPerThreadgroup:MTLSize(width:128,height:1,depth:1))
            }
        }
        #endif
        encoder.endEncoding()
    }

    #if os(tvOS)
    func precipitate(_ encoder: MTLRenderCommandEncoder) {
        encoder.setVertexBuffer(drops,offset:0,index:4)
        encoder.drawPrimitives(type:.triangleStrip,indirectBuffer:rainDraw,indirectBufferOffset:0)
    }
    #endif
}
