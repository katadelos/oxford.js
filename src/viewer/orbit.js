import * as T from 'three'
import {OrbitControls} from '../../lib/OrbitControls.js'
import {angle} from '../survey/southRoads.js'
import {inTown,viewX,viewZ} from '../landscape/terrain.js'

const {clamp,lerp,smoothstep,degToRad}=T.MathUtils
// Oxford measures pitch up from the horizon. The polar angle of the
// camera behind the target grows with pitch, for mouse and finger alike.
class OxfordOrbit extends OrbitControls {
  // OrbitControls reports radians, with a full revolution per window
  // height. Apply the drag once per displayed frame, as in first person.
  turn=new T.Vector2()
  speed=1
  fieldOfView=0
  lastTime=0
  _rotateLeft(delta){this.turn.x+=delta*1.7/(2*Math.PI)}
  _rotateUp(delta){this.turn.y+=delta*1.7/(2*Math.PI)}
  takeTurn(time){
    const dt=clamp((time-this.lastTime)*.001,0,1/30)
    this.lastTime=time
    // Limit the combined angular change. Discard excess input so a
    // flick cannot keep turning the camera after the pointer stops.
    const delta=this.turn.clone().clampLength(0,(this.enabled?1.8:2.35)*dt)
    this.turn.set(0,0)
    return delta.multiplyScalar(this.speed)
  }
  orbitFrame(time){
    const turn=this.takeTurn(time)
    if(!turn.x&&!turn.y)return
    super._rotateLeft(turn.x)
    super._rotateUp(-turn.y)
    this.update()
  }
}
export function orbit(camera,canvas,elevation,ground){
  const controls=new OxfordOrbit(camera,canvas)
  controls.mouseButtons.MIDDLE=T.MOUSE.PAN
  controls.minPolarAngle=.001
  controls.minDistance=7
  controls.maxPolarAngle=degToRad(107)
  controls.screenSpacePanning=false
  controls.zoomToCursor=true
  controls.zoomSpeed=1.22
  controls.panSpeed=1.15
  const target=controls.target,eye=camera.position
  const sphere=()=>new T.Spherical().setFromVector3(eye.clone().sub(target))
  let flight
  function pose(focus,s){
    target.copy(focus)
    eye.setFromSpherical(s).add(target)
    controls.update()
  }
  function fly(to,end,ms){
    controls.turn.set(0,0)
    if(!ms||matchMedia('(prefers-reduced-motion: reduce)').matches){
      flight=null
      pose(to,end)
      return
    }
    const from=target.clone(),begin=sphere()
    end.theta=begin.theta+Math.atan2(Math.sin(end.theta-begin.theta),Math.cos(end.theta-begin.theta))
    // Smoothstep reaches 1.5 times the mean speed halfway through.
    ms=Math.max(ms,1500*Math.hypot(end.theta-begin.theta,end.phi-begin.phi)/(1.8*controls.speed))
    flight={from,begin,to,end,start:performance.now(),ms,arc:from.distanceTo(to)*.29}
  }
  controls.addEventListener('start',()=>flight=null)
  function resize(){
    controls.maxDistance=Math.min(20500,Math.max(6400,5700/camera.aspect))
  }
  function zoom(by){
    const s=sphere()
    s.radius=clamp(s.radius*by,controls.minDistance,controls.maxDistance)
    fly(target.clone(),s,315)
  }
  function north(top){
    const s=sphere()
    if(top){
      s.phi=.001
      // A pedestrian view starts only 12 m from its target, below roof height.
      s.radius=Math.max(s.radius,118/Math.min(1,camera.aspect))
    }
    s.theta=-angle
    fly(target.clone(),s,top?620:540)
  }
  canvas.addEventListener('dblclick',e=>{
    if(!controls.enabled)return
    const ray=new T.Raycaster()
    ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-2*e.clientY/innerHeight},camera)
    const hit=ray.intersectObjects(ground,false)[0]
    if(!hit)return
    const s=sphere()
    s.radius=Math.max(16,s.radius*.46)
    hit.point.y+=2
    fly(hit.point,s,730)
  })
  function visit(x,z,height,yaw,pitch,ms,distance){
    const focus=new T.Vector3(x,height,z)
    // Looking down at a small fitting with the street radius would put
    // the target under the floor and lift the eye through the ceiling.
    controls.minDistance=distance ? .5 : 7
    const radius=distance??(pitch<-.15?Math.max(10,(height-elevation(x,z)-3)/-Math.sin(pitch)):12)
    const s=new T.Spherical(radius,Math.min(controls.maxPolarAngle,Math.PI/2+pitch),-yaw)
    focus.sub(new T.Vector3().setFromSpherical(s))
    fly(focus,s,inTown(z)===inTown(target.z)?ms:0)
  }
  // Project a tilt along its sphere. A cursor dolly follows the eye's
  // actual ray instead. Require successive estimates to agree before
  // spending any of the street cache on a manual gesture.
  const previous=new T.Vector3(),estimate=new T.Vector3(),landing=new T.Vector3()
  let previousTime=-Infinity,previousRadius=0,confidence=0,validUntil=0,stableSince=0
  const drop={x:0,z:0,committed:false}
  function aim(x,z,commit){
    drop.x=x;drop.z=z;drop.committed=commit
    return drop
  }
  function predict(time,height){
    const dt=time-previousTime,fall=previous.y-eye.y
    const radius=controls.getDistance()
    const oldRadius=previousRadius,dx=eye.x-previous.x,dz=eye.z-previous.z
    previous.copy(eye)
    previousRadius=radius
    previousTime=time
    if(flight){
      confidence=validUntil=0
      const {to,end}=flight
      landing.setFromSpherical(end).add(to)
      return landing.y-elevation(landing.x,landing.z)<100?aim(landing.x,landing.z,true):null
    }
    if(dt>160||height<8||fall<-.25){
      confidence=validUntil=0
      return null
    }
    if(time>validUntil){
      drop.committed=false
      if(confidence>=3)confidence=0
    }
    if(fall>.1&&dt>0){
      const span=Math.hypot(eye.x-target.x,eye.z-target.z)
      let x,z
      if(Math.abs(radius-oldRadius)<.025*fall&&span>1){
        const factor=radius/span
        x=target.x+(eye.x-target.x)*factor
        z=target.z+(eye.z-target.z)*factor
      }else{
        const frames=(height-2)/fall
        x=eye.x+dx*frames
        z=eye.z+dz*frames
      }
      if(Math.hypot(x-estimate.x,z-estimate.z)>28){
        confidence=validUntil=0
      }
      estimate.set(x,0,z)
      if(++confidence>=3&&height*dt<fall*2300&&Math.hypot(x-eye.x,z-eye.z)<1400){
        if(time>validUntil||Math.hypot(x-drop.x,z-drop.z)>48){
          aim(x,z,false)
          stableSince=time
        }
        // Only transfer the working set once the approach is sustained
        // and a landing is imminent. A short tilt uses spare space only.
        // A dense approach can take over a second to admit at the
        // normal per-frame upload budget. Start earlier only when the
        // projected endpoint has held steady through a sustained descent.
        const sustained=time-stableSince>650&&confidence>=16
        if(confidence>=7&&height<(sustained?480:215)&&height*dt<fall*(sustained?1450:1150))drop.committed=true
        validUntil=time+220
      }
    }
    return time<validUntil?drop:null
  }
  function frame(time,right=0,ahead=0,dt=0){
    controls.orbitFrame(time)
    if(right||ahead){
      flight=null
      // The follow camera can move between OrbitControls updates.
      const a=Math.atan2(eye.x-target.x,eye.z-target.z),c=Math.cos(a),s=Math.sin(a)
      const step=2.3*controls.getDistance()*Math.tan(degToRad(camera.fov/2))*dt/Math.hypot(right,ahead)
      const x=(right*c-ahead*s)*step,z=(-right*s-ahead*c)*step
      eye.x+=x;target.x+=x
      eye.z+=z;target.z+=z
    }
    if(flight){
      const {from,to,begin,end,start,ms,arc}=flight
      const t=smoothstep(time-start,0,ms)
      const s=new T.Spherical(lerp(begin.radius,end.radius,t),lerp(begin.phi,end.phi,t),lerp(begin.theta,end.theta,t))
      const p=from.clone().lerp(to,t)
      p.y+=arc*4*t*(1-t)
      if(t===1)flight=null
      pose(p,s)
    }else{
      const anchor=target.clone()
      anchor.x=viewX(target.x,target.z)
      anchor.z=viewZ(target.z)
      const h=elevation(anchor.x,anchor.z)
      anchor.y=clamp(target.y,h+.2,h+17)
      eye.add(anchor.clone().sub(target));target.copy(anchor)
    }
    const floor=elevation(eye.x,eye.z)+1.7
    if(eye.y<floor){eye.y=floor;camera.lookAt(target)}
    // A round trip through spherical coordinates moves the last few
    // bits of the radius. Keep the projection stable during pure turns.
    const k=Math.round(controls.getDistance()*1e6)/1e6
    const close=(1-smoothstep(k,26,67))*(1-smoothstep((eye.y-target.y)/k,.1,.25))
    camera.fov=controls.fieldOfView||lerp(43,clamp(54/camera.aspect,55,78),close)
    camera.near=clamp(k*.001,.25,10)
    camera.updateProjectionMatrix()
    return k
  }
  return {controls,frame,predict,north,zoom,resize,visit,elevation}
}
