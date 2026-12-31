import Metal
import simd

// Share the weather pass's plan projection (snowExposure in Shaders.metal).
// The central 41 m includes a 13 m footstep radius plus the 6 m the eye
// can move before the next roof pass. Never wait for a frame to complete.
struct SoundRoof {
    private struct Patch {
        let buffer: MTLBuffer
        let origin: SIMD4<Float>
    }
    private var current, next: Patch?
    private var copying: MTLCommandBuffer?
    private var dirty = true
    private let side = 512

    mutating func update(_ command: MTLCommandBuffer, from roof: MTLTexture,
                         origin: SIMD4<Float>, changed: Bool, needed: Bool) {
        if changed { dirty = true }
        if let copying {
            switch copying.status {
            case .completed: swap(&current,&next)
            case .error: dirty = true
            default: return
            }
            self.copying = nil
        }
        guard needed else { current = nil; next = nil; dirty = true; return }
        guard dirty else { return }
        let row = side*MemoryLayout<Float>.stride
        guard let buffer = next?.buffer ?? roof.device.makeBuffer(length:side*row,options:.storageModeShared),
              let copy = command.makeBlitCommandEncoder() else { return }
        let start = (roof.width-side)/2
        copy.copy(from:roof,sourceSlice:0,sourceLevel:0,sourceOrigin:MTLOrigin(x:start,y:start,z:0),
                  sourceSize:MTLSize(width:side,height:side,depth:1),to:buffer,destinationOffset:0,
                  destinationBytesPerRow:row,destinationBytesPerImage:side*row)
        copy.endEncoding()
        next = Patch(buffer:buffer,origin:origin)
        copying = command
        dirty = false
    }

    func covered(_ p: SIMD3<Float>) -> Bool {
        guard let current else { return false }
        let o = current.origin
        let x = Int(floor((p.x-o.x)*1024/82))+side/2
        let z = Int(floor((p.z-o.z)*1024/82))+side/2
        guard (0..<side).contains(x), (0..<side).contains(z) else { return false }
        let depth = current.buffer.contents().assumingMemoryBound(to:Float.self)[x+side*z]
        return (depth-0.5)*160+o.y > p.y+0.12
    }
}
