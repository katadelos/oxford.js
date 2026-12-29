import {loadOutlines} from '../core/districts.js'
import {grid,angle} from '../survey/southRoads.js'
import {illustrationMap} from './illustration.js'
import {mph} from '../activity/transmission.js'

export function minimap(motor,cab){
  const map=document.getElementById('minimap'),canvas=map.querySelector('canvas'),pointer=map.querySelector('svg')
  const dial=document.getElementById('speedometer'),needle=document.getElementById('speedNeedle'),speed=dial.querySelector('output')
  map.onclick=()=>document.getElementById('atlasButton').click()
  let draw,east,south,span,lastX,lastZ,lastYaw,lastSpeed,scale
  return (visible,pos,yaw)=>{
    if(map.hidden===visible){
      map.hidden=!visible
      if(visible)loadOutlines()?.then(()=>{draw=null})
      else{
        draw=null
        canvas.width=0
        dial.hidden=true
      }
    }
    if(!visible)return
    // Keep the axle and direction of travel fixed as the player swings
    // the chase camera round a standing team.
    const vehicle=motor.active?motor:cab.car?cab:null
    if(dial.hidden===!!vehicle)dial.hidden=!vehicle
    if(vehicle){
      pos=vehicle.car
      yaw=vehicle===cab?Math.PI-pos.heading:pos.heading
      const maximum=vehicle===motor&&!motor.team?20*Math.ceil(pos.spec.drive.top/(20*mph)):40
      if(scale!==maximum){
        scale=maximum
        dial.querySelectorAll('text').forEach((label,i)=>label.textContent=i*scale/4)
        dial.querySelectorAll('path[pathLength]').forEach(path=>path.setAttribute('pathLength',scale))
        lastSpeed=undefined
      }
      const reading=Math.abs(vehicle.speed)/mph
      if(reading!==lastSpeed){
        needle.style.transform='rotate('+(Math.min(1,reading/scale)*240-120)+'deg)'
        if(Math.round(lastSpeed)!==Math.round(reading))speed.value=Math.round(reading)
        lastSpeed=reading
      }
    }
    if(yaw!==lastYaw){
      pointer.style.transform='rotate('+(yaw-angle)+'rad)'
      lastYaw=yaw
    }
    // Print twice the visible diameter, then pan the sheet under the
    // compass. Even at a trot we only cross the margin every few blocks.
    const width=vehicle?620:410
    if(draw&&lastX===pos.x&&lastZ===pos.z&&span===width)return
    lastX=pos.x;lastZ=pos.z
    const [x,z]=grid(pos.x,pos.z)
    if(!draw||span!==width||Math.max(Math.abs(x-east),Math.abs(z-south))>width*.24){
      draw??=illustrationMap(canvas)
      span=width;east=x;south=z
      draw(x,z,340/span,340,340)
    }
    canvas.style.transform='translate('+((east-x)/span*100)+'%,'+((south-z)/span*100)+'%)'
  }
}
