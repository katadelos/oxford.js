import Foundation
import simd

final class Flight {
    private struct Approach {
        let destination: SIMD2<Float>
        let bearing: Float? // A local landing keeps the pilot's heading.
        let length, speed, cruise: Float
        let transfer: Bool
        var altitude, hover: Float
        var checked = false
    }

    private var velocity = SIMD3<Float>.zero
    private var turn: Float = 0
    private var approach: Approach?
    private(set) var remaining: Float = 0
    var landing: Bool { approach != nil }
    var travelling: Bool { approach?.bearing != nil }
    var speed: Float { hypot(velocity.x,velocity.z) }

    func cancel() {
        approach = nil
        remaining = 0
    }

    func reset() {
        velocity = .zero
        turn = 0
        cancel()
    }

    func startJourney(_ defaults: UserDefaults, in renderer: Renderer) throws {
        guard renderer.airship.mode == .screw, let anchor = defaults.string(forKey:"destination") else { return }
        let nav = renderer.navigation
        guard let place = nav.places.first(where:{ $0.anchor == anchor }),
              nav.clearance >= 5 || nav.takeOff(), travel(to:place,renderer:renderer) else {
            throw NSError(domain:"Oxford",code:6,userInfo:[NSLocalizedDescriptionKey:"No flight to "+anchor])
        }
    }

    func land(_ nav: Navigation) -> Bool {
        if landing { cancel(); return true }
        guard let roofs = nav.roofs, let p = nav.landing(search:true) else { return false }
        route(to:SIMD2(p.x,p.z),bearing:nil,hover:0,nav:nav,roofs:roofs,topSpeed:10)
        return true
    }

    // The map also shows the coarse horizon outside the flight grids.
    // Never route towards a point beyond Navigation.move's hard boundary.
    func reachable(_ place: Place, _ nav: Navigation) -> Bool {
        let grid = nav.grids[place.z >= nav.grids[1].y ? 1 : 0]
        return place.x >= grid.x && place.x <= grid.x+4*(grid.z-1)
            && place.z >= grid.y && place.z <= grid.y+4*(grid.w-1)
    }

    @discardableResult
    func travel(to place: Place, renderer: Renderer) -> Bool {
        let nav = renderer.navigation, ship = renderer.airship
        guard ship.mode == .screw, reachable(place,nav) else { return false }
        let x = place.x, z = place.z, ground = nav.height(x,z)
        let height = place.anchor.isEmpty ? 1.7 : place.y-ground
        let destination: SIMD2<Float>, hover: Float
        if height < 6, let site = nav.landing(search:true,near:SIMD3(x,ground,z)) {
            destination = SIMD2(site.x,site.z)
            hover = 0
        } else {
            destination = SIMD2(x,z)
            hover = simd_clamp(max(height,ship.roofs.roof(x,z)+5-ground),8,450)
        }
        route(to:destination,bearing:place.heading,hover:hover,nav:nav,roofs:ship.roofs,topSpeed:ship.topSpeed)
        ship.following = !ship.inside
        return true
    }

    private func route(to destination: SIMD2<Float>, bearing: Float?, hover: Float,
                       nav: Navigation, roofs: Roofs, topSpeed: Float) {
        let start = SIMD2(nav.position.x,nav.position.z), delta = destination-start
        remaining = simd_length(delta)
        let n = Int(ceil(remaining)), length = Float(n), trip = bearing != nil
        let transfer = (start.y >= nav.grids[1].y) != (destination.y >= nav.grids[1].y)
        // As in viewer/flight.js, inspect every metre of a short approach.
        // On long journeys follow the terrain mesh with generous headroom,
        // then sweep the actual flight path for roof strikes as we fly.
        var altitude = -Float.infinity
        if transfer || n > 900 {
            altitude = max(nav.height(start.x,start.y)+80,roofs.roof(start.x,start.y)+8)
            if !transfer {
                for i in stride(from:4,to:n,by:4) {
                    let p = start+delta*(Float(i)/length)
                    altitude = max(altitude,nav.height(p.x,p.y)+80)
                }
                altitude = max(altitude,nav.height(destination.x,destination.y)+80,roofs.roof(destination.x,destination.y)+8)
            }
        } else {
            for i in 0...n {
                let p = start+delta*(Float(i)/max(length,1))
                altitude = max(altitude,nav.height(p.x,p.y)+(trip ? 24 : 4),roofs.roof(p.x,p.y)+(trip ? 7 : 2))
            }
        }
        velocity = .zero
        turn = 0
        approach = Approach(destination:destination,bearing:bearing,length:length,
                            speed:trip ? simd_clamp(length/8,18,topSpeed) : 10,
                            cruise:trip ? simd_clamp(length/28,topSpeed,600) : 10,
                            transfer:transfer,altitude:altitude,hover:hover)
    }

    private func transfer(_ leg: Approach, bearing: Float, nav: Navigation, ship: Airship) {
        // Oxford and Wallingford are disconnected. Resume on the destination
        // grid on the final bearing, with a visible approach to the site.
        let grid = nav.grids[leg.destination.y >= nav.grids[1].y ? 1 : 0]
        let x = simd_clamp(leg.destination.x-150*sin(bearing),grid.x,grid.x+4*(grid.z-1))
        let z = simd_clamp(leg.destination.y+150*cos(bearing),grid.y,grid.y+4*(grid.w-1))
        let deck = max(nav.height(x,z)+80,ship.roofs.roof(x,z)+8)
        nav.observe(SIMD3(x,deck+1.13,z),yaw:nav.yaw,pitch:nav.pitch)
        route(to:leg.destination,bearing:bearing,hover:leg.hover,nav:nav,roofs:ship.roofs,topSpeed:ship.topSpeed)
    }

    private func guide(_ leg: Approach, _ nav: Navigation, _ roofs: Roofs) -> SIMD3<Float> {
        let p = nav.position, deck = p.y-1.13
        let delta = leg.destination-SIMD2(p.x,p.z)
        remaining = simd_length(delta)
        if let bearing = leg.bearing {
            let aim = remaining > 1 ? atan2(delta.x,-delta.y) : bearing
            turn = simd_clamp((aim-nav.yaw).remainder(dividingBy:2 * .pi)*3,-1.5,1.5)
        }
        if leg.transfer { return SIMD3(0,simd_clamp((leg.altitude-deck)*4,-30,28),0) }
        if remaining < 0.05 {
            velocity.x = 0
            velocity.z = 0
            let x = leg.destination.x, z = leg.destination.y
            nav.observe(SIMD3(x,p.y,z),yaw:nav.yaw,pitch:nav.pitch)
            // A passenger or cart may have occupied the landing during the
            // flight. Check on arrival, then use live street clearance below
            // 5 m rather than synchronising the simulation every frame.
            let height = nav.clearance
            var hover = leg.hover
            if hover == 0 {
                if (!leg.checked && !nav.canLand()) || (height < 5 && nav.hover > 0) {
                    hover = max(8,roofs.roof(x,z)+5-nav.height(x,z))
                    approach?.hover = hover
                }
                approach?.checked = true
            }
            if hover > 0 {
                if abs(hover-height) < 0.1 { reset(); return .zero }
                return SIMD3(0,simd_clamp((hover-height)*1.4,-30,24),0)
            }
            if height <= 0.001 { reset(); return .zero }
            return SIMD3(0,-simd_clamp(height,5,30),0)
        }
        if deck < leg.altitude-0.01 {
            return SIMD3(0,min(leg.length > 900 ? 28 : 16,(leg.altitude-deck)*4),0)
        }
        let rate = min(leg.speed,sqrt(38*remaining),2.6*remaining)/remaining
        return SIMD3(delta.x*rate,0,delta.y*rate)
    }

    func step(_ dt: Float, renderer: Renderer, steering: Float, lift: Float,
              motion: SIMD2<Float>, tilt: Float, fast: Bool) {
        if landing && (motion != .zero || steering != 0 || lift != 0) { cancel() }
        if tilt != 0 || !travelling { renderer.airship.following = false }
        let count = max(1,Int(ceil(dt/0.05)))
        for _ in 0..<count {
            advance(dt/Float(count),renderer,steering,lift,motion,tilt,fast)
        }
        renderer.airship.velocity = velocity
    }

    private func advance(_ dt: Float, _ renderer: Renderer, _ turnInput: Float, _ lift: Float,
                         _ motion: SIMD2<Float>, _ tilt: Float, _ fast: Bool) {
        let nav = renderer.navigation, ship = renderer.airship, roofs = ship.roofs
        if let leg = approach, leg.transfer, let bearing = leg.bearing,
           nav.position.y-1.13 >= leg.altitude-0.01 {
            transfer(leg,bearing:bearing,nav:nav,ship:ship)
        }
        var target: SIMD3<Float>
        if let leg = approach {
            target = guide(leg,nav,roofs)
        } else {
            let h = simd_clamp((nav.clearance-0.45)/5.55,0,1)
            let speed = (fast ? ship.topSpeed : 16)*h*h*(3-2*h)/max(1,simd_length(motion))
            turn += (1.36*turnInput-turn)*(1-exp(-6*dt))
            let heading = nav.yaw+turn*dt, s = sin(heading), c = cos(heading)
            target = SIMD3((s*motion.y+c*motion.x)*speed,lift*(fast ? 19 : 9),(s*motion.x-c*motion.y)*speed)
        }
        let p = nav.position
        let deck = p.y - 1.13
        let ground = nav.height(p.x,p.z)
        let obstruction = roofs.roof(p.x,p.z)
        let bottom = max(obstruction > ground+0.4 ? obstruction+1 : ground, ground+0.52+nav.hover)
        if !landing && nav.clearance > 5 && motion != .zero {
            for i in 1...8 {
                let t = Float(i)*0.25
                let top = roofs.roof(p.x+velocity.x*t,p.z+velocity.z*t)
                if top+2 > deck { target.y = max(target.y,min(17,(top+2-deck)/t)) }
            }
        }
        velocity += (target-velocity)*(1-exp(-4*dt))
        velocity.y = max(velocity.y,-max(0.55,(deck-bottom)*1.5))
        if simd_length_squared(velocity)<0.0001 { velocity = .zero }
        if abs(turn)<0.0001 { turn = 0 }
        let climb = max(velocity.y*dt, bottom-deck)
        nav.move(forward: 0, right: 0, up: climb,
                 yaw: turn*dt, pitch: tilt*dt)
        guard speed > 0 else { return }
        // Compress only horizontal cruise, leaving climb, approach, sail
        // rotation and manual takeover at physical speed.
        var travel = dt
        if let leg = approach {
            let edge = min(remaining,leg.length-remaining)
            let t = simd_clamp((edge-45)/255,0,1)
            travel = min(remaining/speed,dt*(1+(leg.cruise/leg.speed-1)*t*t*(3-2*t)))
        }
        let legs = max(1,Int(ceil(speed*travel/1.5)))
        let step = SIMD2(velocity.x,velocity.z)*(travel/Float(legs))
        var offset = SIMD2<Float>.zero
        for i in 1...legs {
            let next = step*Float(i)
            let x = p.x+next.x, z = p.z+next.y
            let floor = max(roofs.roof(x,z)+1,nav.height(x,z)+2.02)
            if nav.position.y-1.13 < floor {
                if let leg = approach { approach?.altitude = max(leg.altitude,floor+6) }
                velocity.x = 0
                velocity.z = 0
                break
            }
            offset = next
        }
        let s = sin(nav.yaw), c = cos(nav.yaw)
        nav.move(forward:s*offset.x-c*offset.y,right:c*offset.x+s*offset.y,up:0,yaw:0,pitch:0)
    }
}
