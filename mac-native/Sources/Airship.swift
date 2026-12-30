import simd

func xAxis(_ a: Float) -> simd_quatf { simd_quatf(angle: a, axis: SIMD3(1,0,0)) }
func yAxis(_ a: Float) -> simd_quatf { simd_quatf(angle: a, axis: SIMD3(0,1,0)) }
func zAxis(_ a: Float) -> simd_quatf { simd_quatf(angle: a, axis: SIMD3(0,0,1)) }

enum Airship {
    struct Sunlight {
        let origin, spar: SIMD4<Float>

        func projection(_ state: ViewState) -> ViewState {
            var light = state
            light.lantern = .zero
            light.sunOrigin = origin
            // actorSun uses at least a 41 m half-span for a city view.
            // Zoom its transverse axes to fit the much smaller screw.
            let zoom = max(1,41/origin.w)
            light.lightRight *= zoom
            light.lightUp *= zoom
            return light
        }
    }
    struct Camera {
        let eye, right, forward: SIMD3<Float>
        let fov: Float

        init(_ centre: SIMD3<Float>, _ basis: simd_quatf, _ fov: Float, distance: Float = 0) {
            right = basis.act(SIMD3(1,0,0))
            forward = basis.act(SIMD3(0,0,-1))
            eye = centre - forward * distance
            self.fov = fov
        }
    }
}
