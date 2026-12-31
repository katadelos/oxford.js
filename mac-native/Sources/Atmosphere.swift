import Foundation
import simd

// Linear radiance shared by the sky, surfaces, glass and water. Keep the
// aligned triples and the final four parameters in sync with Lighting.h.
struct SkyLight {
    let rim, glow, top: SIMD3<Float>
    let direct: SIMD4<Float> // Disc tint and pre-exposure per cd/m².
    let zenith, ground, beam: SIMD3<Float>
    let side, forward, diagonal, cross: SIMD3<Float>
    let sky: SIMD4<Float>

    // Blend the two metering ranges over eight stops of incident light.
    // A closed cloud deck changes the adaptation even at a fixed hour.
    var darkAdaptation: Float { smooth(-9,-1,log2(direct.w)) }

    // The sky is symmetric about the solar meridian. Each point stands
    // for the pair at +/- azimuth. Equal steps in sin(elevation) and
    // azimuth cover equal solid angles. The solar disc is kept separate.
    private static let directions: [SIMD3<Float>] = {
        var rays = [SIMD3<Float>]()
        for row in 0..<8 {
            let up = (Float(row)+0.5)/8
            let radius = sqrt(1-up*up)
            for column in 0..<12 {
                let phi = (Float(column)+0.5)*Float.pi/12
                rays.append(SIMD3(radius*cos(phi),up,radius*sin(phi)))
            }
        }
        return rays
    }()

    // Cosine-convolve the disc-free sky in Sky.h up to spherical harmonic
    // band 2 (Ramamoorthi & Hanrahan, 2001). In the sun's frame the
    // azimuthally odd terms vanish. The remaining polynomial interpolates
    // the measured horizontal illuminance and zero at the nadir exactly.
    init(rim: SIMD3<Float>, glow: SIMD3<Float>, top: SIMD3<Float>, direct: SIMD4<Float>,
         beam: SIMD3<Float>, sun: SIMD4<Float>, diffuse: Float, albedo: SIMD3<Float>, clear: Float) {
        typealias RGB = SIMD3<Float>
        let slope = SIMD2(sun.x,sun.z)
        let length = simd_length(slope)
        let bearing = slope/max(length,1e-6)
        let g = 0.34+0.31*clear
        sky = SIMD4(bearing.x,bearing.y,clear,g)
        var up = RGB.zero, side = RGB.zero, forward = RGB.zero, diagonal = RGB.zero, cross = RGB.zero
        for ray in Self.directions {
            let x = ray.x, y = ray.y, z = ray.z
            let u = x*length+y*sun.y
            let t = y+clear*(1-y)*y/(y+0.3)
            let path = 1+g*g-2*g*u
            let overhead = top*(1+clear*(0.36*u*u-0.12))
            let base = rim+(overhead-rim)*t
            let radiance = base+glow*((1-g*g)/(path*sqrt(path)))
            // The clamped cosine kernel on the upper hemisphere is
            // 3/16 + cos(theta) + 15/16 cos²(theta) with this quadrature.
            up += radiance*(2*y)
            side += radiance*(0.1875+0.9375*z*z-y)
            forward += radiance*x
            diagonal += radiance*(0.9375*(x*x-z*z))
            cross += radiance*(1.875*x*y)
        }
        let weight = diffuse/max(1e-6,simd_dot(up,RGB(0.2126,0.7152,0.0722)))
        let gain = weight*Float(Self.directions.count)
        self.top = top*gain
        self.rim = rim*gain
        self.glow = glow*gain
        self.direct = direct
        self.beam = beam
        self.zenith = up*weight
        self.ground = (up*weight+beam*max(0,sun.y))*albedo
        self.side = side*weight
        self.forward = forward*weight
        self.diagonal = diagonal*weight
        self.cross = cross*weight
    }
}

// Local solar time. The declination chooses a season independently of the
// date of any building. Manual angles are measured from survey north.
struct SolarClock: Equatable {
    var minutes = 720.0
    var length = 60
    var declination = 23.44
    var manual = false
    var bearing = 180.0, elevation = 61.69
    var start: Double?

    func time(at now: Double, projected: Bool = false) -> Double {
        guard let start else { return minutes }
        var dt = max(0,now-start)
        // Cache the city between shadow updates, including in real time
        // when the light takes six seconds to move 0.025 degrees.
        if projected {
            let step = max(0.16,Double(length)/14400)
            dt = floor(dt/step)*step
        }
        return (minutes+dt*1440/Double(length)).truncatingRemainder(dividingBy:1440)
    }

    mutating func pause(at now: Double) {
        minutes = time(at:now)
        start = nil
    }

    func angles(at now: Double, projected: Bool = false) -> (bearing: Double, elevation: Double) {
        if manual { return (bearing,elevation) }
        let rad = Double.pi/180
        let latitude = 51.75*rad, season = declination*rad
        let hour = (time(at:now,projected:projected)*0.25-180)*rad
        let equatorial = cos(season)*cos(hour)
        let east = -cos(season)*sin(hour)
        let south = sin(latitude)*equatorial-cos(latitude)*sin(season)
        let up = cos(latitude)*equatorial+sin(latitude)*sin(season)
        return (180-atan2(east,south)/rad,asin(min(1,max(-1,up)))/rad)
    }
}

private func smooth(_ a: Float, _ b: Float, _ x: Float) -> Float {
    let t = max(0,min(1,(x-a)/(b-a)))
    return t*t*(3-2*t)
}

struct SkyWeather: Equatable {
    var cover: Float = 0.04, haze: Float = 0.07
    var type = 4
    private(set) var amount: Float = 0
    private var start = 0.0
    private var front: Float = 0, rate: Float = 0

    mutating func setAmount(_ value: Float, at now: Double) {
        (front,rate) = precipitation(at:now)
        start = now
        amount = value
    }

    // Let the cloud deck close before raindrops or snow appear. Reversing
    // the slider mid-transition keeps the current cloud and particle load.
    func precipitation(at now: Double) -> (Float,Float) {
        let step = Float(max(0,now-start))*3
        let f = amount>0 ? min(1,front+step) : max(0,front-step)
        let falling = smooth(0.5,1,f)
        return (f,min(falling,max(rate-step,min(rate+step,amount*falling))))
    }
}

struct Atmosphere: Equatable {
    static let times = ["Morning", "Midday", "Afternoon", "Sunset", "Twilight", "Night"]
    static let skies = ["Clear", "Scattered", "Overcast", "Mist", "Rain", "Thunderstorm", "Snow"]
    var hour = 0
    var weather = 6
    var aurora = false
    var overridePresets = false
    var cityMinute: Int?
    var clock = SolarClock()
    var custom = SkyWeather()

    // Beam and sky transmission, overcast fraction and extinction per
    // metre. Apply weather compensation once in photometry, as on the web.
    private static let lights: [SIMD4<Float>] = [
        [1,1,0,0.00014], [0.94,1.14,0.10,0.00023], [0.025,0.58,0.84,0.00058],
        [0.12,0.82,0.72,0.0041], [0.012,0.34,0.97,0.00162], [0.004,0.12,1,0.00185],
        [0.018,0.51,0.94,0.0032]
    ]
    private struct Sample: Equatable {
        var sun, sky, air, climate: SIMD4<Float>
        var altitude: Float
    }
    private var sampled: Sample?

    private static func direction(_ azimuth: Double, _ height: Double, _ hour: Int) -> SIMD4<Float> {
        let bearing = Float(azimuth)*Float.pi/180 + atan2(0.235,0.972)
        // Keep the light's right axis well-defined even directly overhead.
        let altitude = Float(max(-89.9999,min(89.9999,height)))*Float.pi/180
        return SIMD4(sin(bearing)*cos(altitude),sin(altitude),-cos(bearing)*cos(altitude),Float(hour))
    }

    private static func source(_ angles: (bearing: Double, elevation: Double), _ hour: Int) -> SIMD4<Float> {
        // Exchange the sun and moon while both discs are below the skyline.
        let moon = Double(smooth(2,5,-Float(angles.elevation)))
        return direction(angles.bearing+180*moon,angles.elevation*(1-2*moon),hour)
    }

    // The sky is drawn every frame even when the masonry is cached.
    func sunDirection(at now: Double, projected: SIMD4<Float>) -> SIMD4<Float> {
        guard overridePresets, clock.start != nil else { return projected }
        return Self.source(clock.angles(at:now),Int(projected.w))
    }

    func sample(at now: Double) -> Atmosphere {
        guard overridePresets || cityMinute != nil else { return self }
        var result = self
        let solar = cityMinute.map { SolarClock(minutes:Double($0),declination:clock.declination) } ?? clock
        let angles = solar.angles(at:now,projected:true)
        let h = Float(angles.elevation)
        result.hour = h < -8 ? 5 : h < 0 ? 4 : h < 12 ? 3 : angles.bearing < 148 ? 0 : angles.bearing > 212 ? 2 : 1
        // Interpolate the colours through sunrise, full day and dusk.
        let phase = smooth(-12,-5,h)+smooth(-5,7,h)+smooth(7,22,h)+smooth(22,45,h)
        // Following the city sun leaves the selected weather intact.
        if cityMinute != nil {
            result.sampled = Sample(sun:Self.source(angles,result.hour), sky:sky, air:transmission,
                                    climate:SIMD4(phase,climate.y,climate.z,0), altitude:h)
            return result
        }
        let (front,rate) = custom.precipitation(at:now)
        let deck = smooth(0,0.5,front)
        let c = custom.cover, m = custom.haze
        let mist = smooth(0.77,0.95,m)*(1-deck)
        let skies = Self.lights
        var light = c < 0.46 ? simd_mix(skies[0],skies[1],SIMD4(repeating:c/0.46))
                             : simd_mix(skies[1],skies[2],SIMD4(repeating:(c-0.46)/0.54))
        // Ordinary humidity has little effect on a long view. Reserve
        // the steep part of the control for a genuinely misty morning.
        light.w += (skies[3].w-light.w)*m*m*m
        // Closing the fog over a clear sky also diffuses the beam.
        // Keep an existing overcast layer if it is already denser.
        light.x += (min(light.x,skies[3].x)-light.x)*mist
        light.y += (min(light.y,skies[3].y)-light.y)*mist
        light.z += (max(light.z,skies[3].z)-light.z)*mist
        light += (skies[2]-light)*deck
        light += (skies[custom.type]-light)*rate
        light.x *= front<=0.5 ? 1-deck : smooth(0.5,1,front)
        let cover = c+(0.99-c)*deck
        let haze = m+(0.44-m)*deck
        let cloud = cover+(1-cover)*rate
        let humidity = haze+(Self.haze[custom.type]-haze)*rate
        result.weather = rate>0 ? custom.type : mist>0 ? 3 : cloud>=0.98 ? 2 : cloud>0.04 ? 1 : 0
        result.sampled = Sample(sun:Self.source(angles,result.hour),
                                sky:SIMD4(cloud,humidity,Float(result.weather),0),air:light,
                                climate:SIMD4(phase,rate,mist,1),altitude:h)
        return result
    }

    var sun: SIMD4<Float> {
        sampled?.sun ?? Self.direction([98,180,232,296,306,142][hour],[22,61,45,7,-5,34][hour],hour)
    }

    private static let haze: [Float] = [0.07,0.14,0.44,0.93,0.72,0.75,0.81]
    var sky: SIMD4<Float> {
        if let sampled { return sampled.sky }
        let cloud: [Float] = [0.04,0.46,0.99,0.68,1,1,1]
        return SIMD4(cloud[weather],Self.haze[weather], Float(weather), aurora ? 1 : 0)
    }

    private var transmission: SIMD4<Float> { sampled?.air ?? Self.lights[weather] }
    private var solarAltitude: Float { sampled?.altitude ?? [22,61,45,7,-5,-34][hour] }

    // Match the cloud deck and mist in skyRadiance. A hidden disc can
    // brighten the dome but cannot project a silhouette onto a street.
    private var discAccess: Float {
        let elevation = solarAltitude
        let lunar = elevation < -5
        // The northern lights add diffuse illumination without opening
        // a path through the clouds for the moon.
        let deck = (1-smooth(0.46,0.98,sky.x))*(1-climate.z)
        return deck*(lunar ? 1 : smooth(0,0.055,sin(elevation*Float.pi/180)))
    }

    var air: SIMD4<Float> {
        var result = transmission
        result.x *= discAccess
        return result
    }

    // src/lighting/photometry.js. Solar elevation, direct normal and
    // diffuse horizontal lux, then pre-exposure per cd/m². Interpolate in
    // stops through dusk. A nominal 34° full moon lights the night preset.
    private static let daylight: [SIMD4<Float>] = [
        [-12,0,0.001,0.55], [-9,0,0.14,0.22], [-6,0,3.4,0.062],
        [-5,0,8,0.036], [-2,0,95,0.0046], [0,320,400,0.0013],
        [3,5600,2200,0.00028], [7,15200,5900,0.00012],
        [22,51800,17500,0.000054], [45,74200,23400,0.000044],
        [61,81500,26400,0.000042]
    ]

    private func photometry(_ air: SIMD4<Float>) -> (beam: Float, sky: Float, gain: Float) {
        let height = solarAltitude
        let data = Self.daylight
        var i = 1
        while i+1<data.count && height>data[i].x { i+=1 }
        let a = data[i-1], b = data[i]
        let t = min(1,max(0,(height-a.x)/(b.x-a.x)))
        let direct = a.y>0 ? a.y*pow(b.y/a.y,t) : b.y*t
        let diffuse = a.z*pow(b.z/a.z,t)
        let up = max(0,sin(-height*Float.pi/180))
        let moon = 0.2*pow(up,0.6)*smooth(5,12,-height)
        let transmission = 0.73*air.x+0.27*air.y
        // Use the same weather compensation under a fully risen moon.
        // The lamp table already includes the Lambertian 1/pi.
        let adaptation = min(1,max(0,height/16))+smooth(5,12,-height)
        let gain = a.w*pow(b.w/a.w,t)*pow(transmission,-0.61*adaptation)
        let curtains: Float = sky.w>0 && weather != 5 ? 0.002*smooth(5,12,-height) : 0
        let source = (direct+moon)*air.x
        let beam = source*discAccess
        let scattered = (source-beam)*max(0,sun.y)
        let diffuseSky = (diffuse+0.14*moon*up)*air.y+curtains+scattered
        return (beam*gain/Float.pi,diffuseSky*gain/Float.pi,gain)
    }

    var light: SkyLight {
        typealias RGB = SIMD3<Float>
        let state = climate, phase = state.x, sky = transmission
        let energy = photometry(sky)
        func mix(_ a: RGB, _ b: RGB, _ t: Float) -> RGB { a+(b-a)*t }
        func ramp(_ a: RGB, _ b: RGB, _ c: RGB, _ d: RGB, _ e: RGB) -> RGB {
            if phase>=3 { return mix(d,e,phase-3) }
            if phase>=2 { return mix(c,d,phase-2) }
            if phase>=1 { return mix(b,c,phase-1) }
            return mix(a,b,phase)
        }
        // Relative luminance and colour only. SkyLight normalises the
        // whole distribution, including the forward-scattered aureole.
        let clear = 1-sky.z
        let horizon = ramp([0.013,0.023,0.056],[0.268,0.172,0.226],[0.71,0.453,0.372],
                           [0.736,0.7,0.683],[0.545,0.71,0.925])
        let blue = ramp([0.0014,0.0031,0.012],[0.015,0.035,0.102],[0.059,0.113,0.286],
                        [0.05,0.163,0.445],[0.021,0.126,0.408])
        // Under cloud, the brightest part of the dome is above the
        // roofs. Mist scatters that light back towards the horizon.
        let deck = ramp([0.016,0.021,0.034],[0.115,0.132,0.19],[0.57,0.516,0.49],
                        [0.74,0.80,0.90],[0.74,0.8,0.9])
        let rim = mix(deck*(0.34+0.57*state.z),horizon,clear)
        let top = mix(deck,blue,clear)
        let bright = ramp([0.001,0.0016,0.0028],[0.035,0.012,0.005],[0.14,0.071,0.028],
                          [0.109,0.083,0.057],[0.062,0.061,0.057])
        let glow = bright*(0.48+0.52*clear)
        let slant = max(0,phase-3)*(1-smooth(0.55,0.86,sun.y))
        let tint = ramp([0.045,0.061,0.096],[0.408,0.193,0.148],[1.52,0.573,0.183],
                        [1.19,0.813,0.464],[1.02,0.986,0.91])+RGB(0.051,-0.051,-0.18)*slant
        let direct = mix(tint,RGB(repeating:simd_dot(tint,[0.2126,0.7152,0.0722])),sky.z)
        // Retain cool moonlight while the sky is still warm at dusk.
        let source = phase<1 ? RGB(0.045,0.061,0.096) : direct
        let beam = source*(energy.beam/simd_dot(source,[0.2126,0.7152,0.0722]))
        // Mixed pavement, soil and vegetation under the lower hemisphere.
        // Snow lies between the traffic lanes, rain darkens the substrate.
        let ground = mix(RGB(0.185,0.159,0.132)*(1-0.32*rain),[0.51,0.54,0.58],snow)
        return SkyLight(rim:rim,glow:glow,top:top,direct:SIMD4(direct,energy.gain),beam:beam,
                        sun:sun,diffuse:energy.sky,albedo:ground,clear:clear)
    }
    // Colour stop, precipitation intensity, mist and custom-weather flag.
    var climate: SIMD4<Float> {
        sampled?.climate ?? SIMD4([3,4,4,2,1,0][hour],weather>=4 ? 1 : 0,weather==3 ? 1 : 0,0)
    }
    var night: Float {
        let phase = climate.x
        return phase < 1 ? 1-0.42*phase : max(0,0.58*(2-phase))
    }
    var rain: Float { weather == 5 ? climate.y : weather == 4 ? (overridePresets ? climate.y : 0.64) : 0 }
    var snow: Float { weather == 6 ? climate.y : 0 }
    var particleCount: Int { Int(((weather == 5 ? 32768 : 24576)*climate.y).rounded()) }
    func flash(_ time: Float) -> Float {
        guard weather == 5 else { return 0 }
        let phase = (time+6).truncatingRemainder(dividingBy: 10.4)
        return climate.y*max(0, 1-min(phase*6, abs(phase-0.29)*12))
    }
}
