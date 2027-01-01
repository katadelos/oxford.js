import {yardPoint,stableRoster,looseMounts,tieRing} from '../survey/newInnYard.js'
import {world} from '../survey/southRoads.js'
const {atan2,PI}=Math
const at=(u,f)=>world(...yardPoint(u,f))
const [x0,z0]=at(0,0),[x1,z1]=at(1,0)
const east=atan2(z0-z1,x1-x0),inward=east-PI/2

export function stableBoxes(elevation){
  const boxes=stableRoster.map(h=>{
    const {id,coat,phase,u}=h
    const [x,z]=world(...h.point),[a,b]=world(...h.ring)
    const ring={x:a,z:b,y:elevation(a,b)+tieRing.y}
    const away=!looseMounts.includes(h)
    return {id,u,coat,phase,ring,tie:away?null:ring,x,z,yaw:inward,away,
      pace:0,odometer:0,rest:away?0:480+id*63,harness:+away,hitch:+away,feed:0}
  })
  // Two further halters in the ranges across St Thomas's Street.
  // Rig coordinates relative to each animal match the Taylor tether.
  for(const coat of [3,4]){
    const id=boxes.length
    boxes.push({id,coat,phase:id*.173,away:true})
  }
  return boxes
}
