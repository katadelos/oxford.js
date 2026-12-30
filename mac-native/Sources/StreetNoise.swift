import Metal
import simd

// A 256² neighbourhood of the exact integer corners on each road grid.
// Store a single float per corner. The fragment gathers four of them and
// applies its own weights, even when looking nearly along the carriageway.
final class StreetNoise {
    private let lattice: MTLComputePipelineState
    private let samples: MTLTexture
    private var centre = SIMD2<Float>.zero
    private var layers = 0

    init(device: MTLDevice, library: MTLLibrary) throws {
        let desc = MTLTextureDescriptor()
        desc.textureType = .type2DArray
        desc.pixelFormat = .r32Float
        desc.width = 256
        desc.height = 256
        desc.arrayLength = 8
        desc.storageMode = .private
        desc.usage = [.shaderRead, .shaderWrite]
        guard let texture = device.makeTexture(descriptor:desc) else { throw CocoaError(.fileReadTooLarge) }
        samples = texture
        lattice = try device.makeComputePipelineState(function:library.makeFunction(name:"roadLattice")!)
    }

    func prepare(_ command: MTLCommandBuffer, eye: SIMD3<Float>, weather: Float) {
        let point = SIMD2(eye.x,eye.z)
        let rain = weather == 4 || weather == 5
        let needed = rain ? 6 : weather == 6 ? 8 : 3
        // The shortest wavelength determines the useful neighbourhood.
        // A camera turn, or driving back across a grid line, costs nothing.
        let margin: Float = rain ? 5 : weather == 6 ? 14 : 32
        guard layers < needed || simd_reduce_max(abs(point-centre)) > margin else { return }
        let encoder = command.makeComputeCommandEncoder()!
        centre = point
        layers = needed
        encoder.setComputePipelineState(lattice)
        encoder.setTexture(samples,index:0)
        encoder.setBytes(&centre,length:MemoryLayout<SIMD2<Float>>.stride,index:0)
        encoder.dispatchThreadgroups(MTLSize(width:16,height:16,depth:layers),
                                     threadsPerThreadgroup:MTLSize(width:16,height:16,depth:1))
        encoder.endEncoding()
    }

    func bind(_ encoder: MTLRenderCommandEncoder) {
        encoder.setFragmentTexture(samples,index:17)
        encoder.setFragmentBytes(&centre,length:MemoryLayout<SIMD2<Float>>.stride,index:16)
    }
}
