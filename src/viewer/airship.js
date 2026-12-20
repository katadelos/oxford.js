import * as T from 'three'
import {world} from '../survey/southRoads.js'
import {mayfly} from '../activity/mayfly.js'

export const mooring=['HMA No. 1 Mayfly',770,966,0,5,3]

// Optional imagined circuit. The tangents on either side of the mast
// follow the bearing of the moored ship. Climb over open meadow before
// setting out over the towers, then descend vertically to the same berth.
export function airship(scene,camera){
  const {position,group,root,seat,update}=mayfly(scene)
  const course=new T.CatmullRomCurve3([
    [750,812],[620,737],[365,505],[284,220],[228,-177],[385,-435],
    [764,-389],[1006,-71],[1174,354],[1110,764],[947,876],[880,887]
  ].map(([a,b])=>{const [x,z]=world(a,b);return new T.Vector3(x,position.y,z)}),true)
  const cruise=course.getLength()/17+10,climb=28,duration=cruise+climb*2
  const {smoothstep,clamp}=T.MathUtils
  const panel=document.getElementById('airship'),info=document.getElementById('shipInfo')
  const gondola=document.getElementById('gondola'),tour=document.getElementById('tour')
  const view=document.getElementById('shipView'),exit=document.getElementById('disembark')
  const tangent=new T.Vector3()
  const berth=new T.Sphere(position,100) // Include the 90 m guy ropes.
  const motion={airship:true,travel:0}
  let aboard=false,external=false,look,tilt,clock=0,elapsed=0
  function enter(outside=false){
    aboard=true
    external=outside
    look=outside?.99:0
    tilt=outside?-.28:-.24
    camera.near=outside?.3:.05
    camera.fov=outside?clamp(78/camera.aspect,56,90):80
    camera.updateProjectionMatrix()
    view.textContent=external?'Gondola':'Outside'
  }
  function fly(){
    if(!aboard)enter(true)
    elapsed=elapsed?0:.001
    tour.textContent=elapsed?'Return to mooring':'Imagined flight'
  }
  function leave(){
    aboard=false
    if(elapsed)flyHome()
  }
  function flyHome(){
    elapsed=0
    tour.textContent='Imagined flight'
    update(clock)
  }
  function drag(dx,dy){
    look+=dx*.004
    tilt=clamp(tilt+dy*.004,-1.39,external?-.04:1.1)
  }
  function step(dt){
    clock+=dt
    if(!root.visible&&!aboard)return
    if(elapsed){
      elapsed+=dt
      if(elapsed>=duration)flyHome()
      else{
        const t=clamp(elapsed-climb,0,cruise),edge=Math.min(t,cruise-t,10)
        const ramp=edge*edge/20
        const u=(t<10?ramp:t>cruise-10?cruise-10-ramp:t-5)/(cruise-10)
        motion.travel=17*edge/10
        course.getPointAt(u,group.position)
        group.position.y+=106*smoothstep(Math.min(elapsed,duration-elapsed),0,climb)
        course.getTangentAt(u,tangent)
        group.rotation.set(0,Math.atan2(-tangent.z,tangent.x),.006*Math.sin(clock*.53),'YXZ')
      }
    }
    update(clock,elapsed>0)
  }
  function display(inView){
    const wasVisible=root.visible
    root.visible=aboard||inView(berth)
    if(root.visible&&!wasVisible&&!aboard)update(clock)
  }
  function ride(pos,patron){
    const yaw=Math.PI/2-group.rotation.y+look
    camera.rotation.set(tilt,-yaw,0,'YXZ')
    camera.position.copy(seat).applyMatrix4(group.matrixWorld)
    patron.ride(camera.position,group.rotation.y+Math.PI/2,!external)
    if(external){
      // Fit the entire hull across the narrower axis. A wider lens on a
      // phone keeps the camera close enough to see through winter fog.
      const halfField=Math.tan(T.MathUtils.degToRad(camera.fov/2))*Math.min(1.5,camera.aspect)
      const range=Math.hypot(86,86/halfField)
      camera.position.set(0,0,range).applyQuaternion(camera.quaternion).add(group.position)
    }
    pos.copy(camera.position)
    return yaw
  }
  function controls(available){
    panel.hidden=!aboard&&(!available||camera.position.distanceTo(position)>178)
    if(panel.hidden)return
    gondola.hidden=aboard
    exit.hidden=view.hidden=!aboard
    const label=elapsed?'Mayfly · '+Math.round(group.position.y-position.y+14)+' m':'Mayfly · Moored'
    if(info.value!==label)info.value=label
  }
  return {enter,leave,step,display,ride,drag,controls,fly,toggle:()=>enter(!external),
    get aboard(){return aboard},get motion(){return elapsed?motion:null}}
}
