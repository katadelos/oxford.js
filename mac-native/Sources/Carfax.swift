import simd

extension Activity {
    // East face of St Martin's. Same pivots and lever throw as carfaxMovement.js.
    func carfax(at base: SIMD3<Float>, seconds: Float) {
        let face = yAxis(0.316 + .pi/2 - surveyNorth)
        func turn(_ name: String, _ x: Float, _ y: Float, _ z: Float, _ angle: Float) {
            let at = base + face.act(SIMD3(x,y,3.19+z))
            let rotation = face * simd_quatf(angle:angle,axis:SIMD3(0,0,1))
            place(name,at:at,rotation:rotation,scale:1)
        }
        func recoil(_ t: Float) -> Float {
            if t < 0.32 { return 0.21*sin(t * .pi/0.64) }
            if t < 0.54 { return 0.16 + 0.05*cos((t-0.32) * .pi/0.44) }
            if t < 899.3 { return 0.16 }
            if t < 899.87 { return 0.16 + 0.22*(t-899.3)/0.57 }
            return 0.38*(900-t)/0.13
        }
        turn("hour-hand",0,11.82,0.693,-seconds * .pi/21600)
        turn("minute-hand",0,11.82,0.728,-seconds * .pi/1800)
        turn("jack-small",-0.577,9.717,0.566,recoil(seconds.truncatingRemainder(dividingBy:900)))
        turn("jack-large",0.577,9.717,0.566,-recoil((seconds+899).truncatingRemainder(dividingBy:900)))
    }
}
