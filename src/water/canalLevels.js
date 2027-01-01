import {rampFraction} from '../survey/bridgeGrade.js'
import {millWalk,lockBridge,waltonBridge,waltonPoint,worcesterBridge,wharfSection} from '../survey/canalSurvey.js'
import {canalLevel} from '../survey/lockSites.js'
import {mitres} from '../survey/streetProfile.js'

// OS 25-inch SP5006, F.B. beside BM 189.8. The crossing doglegs
// along the shoulder of the upper pound. Timber trestles, plank pitch
// and interpolated rise above Castle Mill Stream are reconstructions.
const levels=[canalLevel+.48,-5.89,-5.87,-6.28,-6.62]
const joints=mitres(millWalk)
export const spans=millWalk.slice(1).map(([A,B],i)=>{
  const [a,b]=millWalk[i],w=Math.hypot(A-a,B-b)
  const c=(A-a)/w,s=(B-b)/w
  const skew=([x,z])=>x*c+z*s
  return {a,b,A,B,w,c,s,y:levels[i],rise:levels[i+1]-levels[i],start:skew(joints[i]),end:skew(joints[i+1])}
})
function millWalkDeck(a,b){
  for(const p of spans){
    const x=(a-p.a)*p.c+(b-p.b)*p.s,z=(b-p.b)*p.c-(a-p.a)*p.s
    if(Math.abs(z)>.9)continue
    const t=(x-p.start*z)/(p.w+(p.end-p.start)*z)
    if(t>=0&&t<=1)return p.y+p.rise*t
  }
  return null
}

// OS Osney and Jericho plates. Keep the deck independent of the bed.
// Seat the two ends on the dry road, beyond the retaining walls. EA
// samples at the canal edges are bed heights. Crown and kerbs inferred.
export const bridges=[
  {...waltonBridge,w:16,y:-2.68,ends:[-2.71,-5.18]},
  {...worcesterBridge,w:16,y:-4.08,ends:[-5.54,-5.42],parapet:[9,12]},
  {x:lockBridge[0],z:lockBridge[1],yaw:.675,w:4.6,d:1.66,y:-4.04,ramp:2.7}
].map(p=>({...p,c:Math.cos(p.yaw),t:Math.sin(p.yaw)}))
export function canalRoad(p,u){
  const seat=u<0?p.west:p.east
  return p.y+(p.ends[Number(u>0)]-p.y)*rampFraction((Math.abs(u)-2)/(seat-2),.22)
}
// Steps on the OS Jericho plate from the south-east corner of Walton
// Bridge to the works. The horse road continues on the west bank.
const head=canalRoad(bridges[0],10.5)
const [x,z]=waltonPoint(10.5,waltonBridge.d/2)
export const steps={x,z,y:head,drop:head+5.96,length:8.4}
export function canalDeck(a,b){
  if(a< -616||a> -84||b< -829||b>222)return null
  for(const p of bridges){
    const {x,z,c,t,w,d,y,ramp}=p
    const u=(a-x)*c-(b-z)*t,v=(a-x)*t+(b-z)*c
    if(p.kerb){
      if(u< -p.west||u>p.east)continue
      const {centre,road,edge}=wharfSection(u),offset=Math.abs(v-centre)
      if(offset<=edge)return canalRoad(p,u)+(offset>=road?.1:0)
      continue
    }
    if(Math.abs(v)>d/2)continue
    if(x===lockBridge[0]){
      // The route turns on the level pad beyond the bottom newel.
      // Foot contacts follow the actual stone nosings, including the
      // two half risers, so a walker never meets a double-height step.
      const run=Math.abs(u)-w/2
      if(run>ramp+1.23)continue
      const toe=canalLevel+.48
      if(run<=0)return y
      if(run>=ramp)return toe
      return y+(toe-y)*(Math.floor(11*run/ramp)+.5)/11
    }
    if(u>=-p.west&&u<=p.east)return canalRoad(p,u)
  }
  if(a> -491&&a< -478)return millWalkDeck(a,b)
  const {c,t}=bridges[0],dx=a-steps.x,dz=b-steps.z,run=dx*t+dz*c
  if(run>=0&&run<=steps.length&&Math.abs(dx*c-dz*t)<1.16)
    return steps.y-steps.drop*(Math.min(15,Math.floor(16*run/steps.length))+.5)/16
  return null
}
