import {placed} from '../../core/placement.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'

// North jamb to No 50. The boundary against Wellington Place turns
// away from the perpendicular (Insall, phase plan p.49 and GF p.62).
export const origin=[150.03,-262.89],width=Math.hypot(1.65,8.47),yaw=Math.atan2(8.47,-1.65)
const c=Math.cos(yaw),s=Math.sin(yaw)
export const entry=-2.98,depth=6.35,step=.095
export const north=z=>.16*z,south=z=>-5.71+.16*Math.min(0,z+depth)
export const barEnd=z=>z< -8.35?-3.32+.16*(z+10.16):north(z)
function station(x,z){
  return [origin[0]+c*x+s*z,origin[1]-s*x+c*z]
}
const sill=world(...station(entry,0))
export const floorHeight=()=>heightAt(...sill)+2*step
export const eagleThreshold={kind:'st-giles/49/entry',at:station(entry,-.27),normal:[s,c],
  width:1.09,height:2.22,level:floorHeight}

export function eagleFrame(s){
  const base=s.level(...origin)
  return placed(base,...origin,yaw,floorHeight()-base.datum)
}

// The registered lane continues west from the junction along the
// cottage gardens. The short run of stone flags ends at that junction.
export const yardLine=[station(-6.26,-depth),[136,-252.1],[134.11,-251.65],[126,-244.5],[119,-241.9]]
export const flagRise=.04
// Back edge of the registered west flags between the St Giles stations
// [183,-260] and [179.3,-280], expressed in the house frame.
export const apron=x=>3.0044+.090923*x
export const apronRise=(x,z)=>flagRise+(.126-flagRise)*z/apron(x)
export function eagleFloor(a,b){
  if(a<118||a>154.1||b< -264||b> -241)return
  const u=a-origin[0],v=b-origin[1],x=c*u-s*v,z=s*u+c*v
  if(z>0){
    if(z<=.34&&Math.abs(x-entry)<=.62)return floorHeight()-step
    if(x<=0&&x>=-width&&z<=apron(x))return heightAt(...world(a,b))+apronRise(x,z)
    return
  }
  if(z>=-10.16&&x>=south(z)&&x<=barEnd(z))return floorHeight()
  if(z>=-depth){
    if(x>=-6.81&&x<=-5.71)return heightAt(...world(a,b))+flagRise
    return
  }
  for(let i=1;i<yardLine.length;i++){
    const [p,q]=yardLine[i-1],[r,t]=yardLine[i],dx=r-p,dz=t-q
    const f=Math.max(0,Math.min(1,((a-p)*dx+(b-q)*dz)/(dx*dx+dz*dz)))
    if((a-p-f*dx)**2+(b-q-f*dz)**2<=.56**2)return heightAt(...world(a,b))+flagRise
  }
}
