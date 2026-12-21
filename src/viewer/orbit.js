import * as T from 'three'
import {OrbitControls} from '../../lib/OrbitControls.js'
import {angle} from '../survey/southRoads.js'
import {inTown,viewX,viewZ} from '../landscape/terrain.js'

const {clamp,lerp,smoothstep,degToRad}=T.MathUtils
export function orbit(camera,canvas,elevation,ground){
  const controls=new OrbitControls(camera,canvas)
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
    if(!ms||matchMedia('(prefers-reduced-motion: reduce)').matches){
      flight=null
      pose(to,end)
      return
    }
    const from=target.clone(),begin=sphere()
    end.theta=begin.theta+Math.atan2(Math.sin(end.theta-begin.theta),Math.cos(end.theta-begin.theta))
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
  function visit(x,z,height,yaw,pitch,ms){
    const focus=new T.Vector3(x,height,z)
    const radius=pitch<-.15?Math.max(10,(height-elevation(x,z)-3)/-Math.sin(pitch)):12
    const s=new T.Spherical(radius,Math.min(controls.maxPolarAngle,Math.PI/2+pitch),-yaw)
    focus.sub(new T.Vector3().setFromSpherical(s))
    fly(focus,s,inTown(z)===inTown(target.z)?ms:0)
  }
  function frame(time){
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
    camera.fov=lerp(43,clamp(54/camera.aspect,55,78),close)
    camera.near=clamp(k*.001,.25,10)
    camera.updateProjectionMatrix()
    return k
  }
  return {controls,frame,north,zoom,resize,visit}
}
