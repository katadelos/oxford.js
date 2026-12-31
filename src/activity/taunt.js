import * as T from 'three'
import {cameraCentre} from '../survey/radcliffeSurvey.js'
import {centre as theatre} from '../university/sheldonianPlan.js'
import {bridge} from '../survey/botanicSurvey.js'
import {photographer} from './people/palette.js'
import {cameraPitches,fieldCamera,cameraWait,photograph,exposure,stepLength} from './people/rig.js'

// Circa 1905. The visits and exact stations are imagined. Oxfordshire
// History Centre, Henry Taunt collection (glass negatives at Historic England).
export const stations=[
  [[583,201.5],cameraCentre,cameraPitches[0]],
  [[504.8,40.05],theatre,cameraPitches[1]],
  [bridge(62,-8),[1081.62,341.69],cameraPitches[2]]
]

// Travel is the walking odometer between stops and the camera tilt
// when planted. The same clock drives the hands, slide and shutter.
export function cameraRig(){
  const bounds=new T.Sphere(new T.Vector3(),1.55)
  const p={id:photographer,style:photographer,lady:false,scale:1,build:1,phase:0,clip:fieldCamera}
  return function render(stage,eye,view,shade,crowd){
    const {x,y,z,yaw,pitch,phase,flags,speed,travel}=stage
    bounds.center.set(x,y+.92,z)
    if(!view.intersectsSphere(bounds))return
    const packed=!!flags
    p.x=x;p.y=y;p.z=z;p.heading=yaw
    p.distance=eye.distanceTo(bounds.center)
    p.camera=packed?0:1
    p.casework=packed
    p.cycle=packed?travel/(2*stepLength[fieldCamera]):0
    p.weight=packed&&speed?1:0
    p.rest=packed?cameraWait:photograph+cameraPitches.indexOf(pitch)
    p.restCycle=packed?undefined:phase/exposure
    crowd.pose(p)
    if(!packed)shade(x+.68*Math.sin(yaw),y,z+.68*Math.cos(yaw),.61,.61,yaw)
  }
}
