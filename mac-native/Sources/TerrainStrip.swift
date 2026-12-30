import Metal
import simd

// The terrain mesh follows the eye in whole survey cells. In plan every
// visible point lies between the two outermost projected corner rays,
// regardless of the elevation of the land or the bank of the aircraft.
final class TerrainStrip {
    static func spacing(height: Float, skyline: Float) -> SIMD2<Float> {
        let step = 4 * max(1, ceil((height-320)/210+1))
        let rim = 4 * max(1, ceil((skyline-135*step)/96))
        return SIMD2(step,rim)
    }

    private struct Sector: Equatable {
        let spacing: SIMD2<Float>
        let left, right: Float

        init(_ view: ViewState) {
            spacing = TerrainStrip.spacing(height:view.eye.y,skyline:view.forward.w)
            let ahead = SIMD2(view.forward.x, view.forward.z)
            let width = SIMD2(view.right.x, view.right.z) * view.right.w
            let height = SIMD2(view.up.x, view.up.z) * view.up.w
            let centre = atan2(ahead.x,ahead.y)
            var lo: Float = 0, hi: Float = 0
            for ray in [ahead+width+height, ahead+width-height, ahead-width+height, ahead-width-height] {
                let angle = atan2(ray.x*ahead.y-ray.y*ahead.x, simd_dot(ray,ahead))
                lo = min(lo,angle)
                hi = max(hi,angle)
            }
            // A cell boundary or a small camera turn can reuse the same
            // strip. Round both edges outwards. Looking past the vertical
            // puts ground on all sides of the eye in the picture.
            let bin = Float.pi/36
            let a = floor((centre+lo)/bin)*bin, b = ceil((centre+hi)/bin)*bin
            if b-a >= .pi-0.0001 || simd_length_squared(ahead) < 0.0001 {
                left = -.pi
                right = .pi
            } else {
                left = a
                right = b
            }
        }

        func makeStrip(_ device: MTLDevice) -> MTLBuffer {
            let step = spacing.x, rim = spacing.y
            // Inverse of the survey grid in terrain(). The outer 24
            // cells on each edge are stretched to the horizon.
            func column(_ x: Float) -> Float {
                let core = min(136*step,max(-136*step,x))
                return 160 + core/step + (x-core)/rim
            }
            func northing(_ row: Int) -> Float {
                let z = Float(row-160), core = min(136,max(-136,z))
                return core*step + (z-core)*rim
            }
            let edges = right-left < .pi
                ? [SIMD2(cos(left),-sin(left)), SIMD2(-cos(right),sin(right))] : []
            let extent = northing(320)
            var strip = [UInt32]()
            strip.reserveCapacity(edges.isEmpty ? 320*643 : 128*643)
            for row in 0..<320 {
                let z0 = northing(row), z1 = northing(row+1)
                var first = -extent, last = extent
                for n in edges {
                    // Keep the entire quad if either end of the row can
                    // meet this plane. The snapped eye can be anywhere
                    // inside a step by step square.
                    let d = max(n.y*z0,n.y*z1) + 1.5*step
                    if n.x > 0 { first = max(first,-d/n.x) }
                    else if n.x < 0 { last = min(last,-d/n.x) }
                    else if d < 0 { last = -extent-1 }
                }
                guard first < last else { continue }
                let start = Int(floor(column(first))), end = Int(ceil(column(last)))
                for i in start...end {
                    let k = UInt32(row*321+i)
                    strip.append(k)
                    strip.append(k+321)
                }
                strip.append(.max)
            }
            return device.makeBuffer(bytes:strip,length:strip.count*4,options:.storageModeShared)!
        }
    }

    private var current: Sector?
    private var indices: MTLBuffer!

    func encode(_ encoder: MTLRenderCommandEncoder, view: ViewState) {
        let sector = Sector(view)
        if current != sector {
            indices = sector.makeStrip(encoder.device)
            current = sector
        }
        var spacing = sector.spacing
        encoder.setVertexBytes(&spacing,length:MemoryLayout<SIMD2<Float>>.stride,index:9)
        encoder.drawIndexedPrimitives(type:.triangleStrip,indexCount:indices.length/4,
                                      indexType:.uint32,indexBuffer:indices,indexBufferOffset:0)
    }
}
