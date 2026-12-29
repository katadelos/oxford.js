import {loadOutlines} from '../core/districts.js'
import {grid,angle} from '../survey/southRoads.js'
import {illustrationMap} from './illustration.js'

export function minimap(motor,cab){
  const map=document.getElementById('minimap'),canvas=map.querySelector('canvas'),pointer=map.querySelector('svg')
  const dial=document.getElementById('speedometer'),needle=document.getElementById('speedNeedle'),speed=dial.querySelector('output')
  map.onclick=()=>document.getElementById('atlasButton').click()
  let draw,east,south,span,lastX,lastZ,lastYaw,lastSpeed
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
      const mph=Math.abs(vehicle.speed)*2.23694
      if(mph!==lastSpeed){
        needle.style.transform='rotate('+(Math.min(40,mph)*6-120)+'deg)'
        if(Math.round(lastSpeed)!==Math.round(mph))speed.value=Math.round(mph)
        lastSpeed=mph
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
