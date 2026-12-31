import {cameraCentre,cameraYaw} from '../../survey/radcliffeSurvey.js'
import {world} from '../../survey/southRoads.js'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {repeatRelief} from '../../architecture/nearby.js'
import {pi,sides} from '../../architecture/range.js'
import {basementFace,halfBay,basement,seat} from './cameraExteriorBasement.js'
import {gate} from './cameraExteriorGates.js'
import {northEntry} from './cameraExteriorEntry.js'
import {glazeSashes,libraryBay} from './cameraExteriorBays.js'
import {pane} from './cameraExteriorStone.js'
import {cameraOrder} from './cameraExteriorOrder.js'
import {cameraDome} from './cameraExteriorDome.js'
import {cameraRooms} from './cameraRooms.js'

// Radcliffe Camera c.1905. Gibbs, Bibliotheca Radcliviana (1747), III–VIII,
// checked against Taunt POX0110019, POX0110237 and Hall POX0119058.
// The 1863 glazing and door are in place, before the underground stacks.
// Each pattern has its own height and distance bounds. The two stair
// turrets interrupt the blind bays, either side of the one open entrance.
const bays=Array.from({length:16},(_,i)=>({yaw:i*pi/8,i}))
const windows=bays.filter(p=>!(p.i%2)),niches=bays.filter(p=>p.i%2)
const stairs=niches.filter(p=>p.i===7||p.i===9)
const blind=niches.filter(p=>!stairs.includes(p))
const gates=windows.filter(p=>p.i!==8)

export function* radcliffeCamera(s,x=cameraCentre[0],z=cameraCentre[1],angle=cameraYaw){
  const m=site(0,0,x,z,-angle)
  const perimeter=[]
  for(const {i,yaw} of bays){
    const f=placed(m,0,0,yaw,0),v=basementFace(i),w=halfBay(i)
    for(const k of sides)perimeter.push(world(...f.survey(k*w,v)))
    // Only the shell is solid. The inserted north door has two jambs
    // and the flight has cheeks, leaving the full passage between them.
    if(i===8){
      for(const k of sides)f.obstacle(k*(w+1.37)/2,(13.1+v)/2,w-1.37,v-13.1)
      northEntry(f)
    }else f.obstacle(0,(13.1+v)/2,2*w,v-13.1)
    if(i%2)f.obstacle(0,(v+15.20)/2,2.16,15.20-v)
    if(i%2===0){
      if(i!==8)pane(f,14.479,1.37,.32,4,true)
      glazeSashes(f,8.97,10.37)
      glazeSashes(f,12.18,15.06)
    }else if(i===7||i===9){
      pane(f,13.71,.23,4,4,true)
      glazeSashes(f,9.37,10.05,.205)
      pane(f,13.203,.19,14.47,14.47,true)
    }
  }
  s.footprintPolygon(perimeter)
  yield
  repeatRelief(m,windows,f=>basement(f,true),f=>basement(f,true,true))
  repeatRelief(m,niches,f=>basement(f,false),f=>basement(f,false,true))
  yield
  repeatRelief(m,blind,f=>seat(f,false))
  repeatRelief(m,stairs,f=>seat(f,true))
  repeatRelief(m,gates,gate)
  yield
  for(const group of [windows,blind,stairs]){
    const bay=(f,far)=>libraryBay(f,group===windows,group===stairs,far)
    repeatRelief(m,group,f=>bay(f,false),f=>bay(f,true))
  }
  yield
  yield* cameraOrder(m)
  yield* cameraDome(m)
  yield
  cameraRooms(m)
}
