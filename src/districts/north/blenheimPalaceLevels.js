import {settingOut,line,plane,intersect} from '../../architecture/geometry/settingOut.js'
import {monumentalPlan} from '../../architecture/circulation/approach.js'
const a=-6891,b=-9577.5,bearing=-.567,c=Math.cos(bearing),s=Math.sin(bearing)
const point=(x,z)=>[a+c*x-s*z,b+s*x+c*z]
export function blenheimSteps(A,B){
  if(Math.abs(A-a)>43||Math.abs(B-b)>59)return null
  const x=Math.abs((A-a)*c+(B-b)*s),z=(B-b)*c-(A-a)*s
  for(const q of stairs){
    const floor=q.plan.floor(x,(z-q.z)*q.side)
    if(floor!==null)return 33+floor
  }
  return null
}

const levels=settingOut({north:12.15,south:44.11,depth:g=>g('south')-g('north'),
  eaves:17.93,clerestory:24.97,ridge:['clerestory',2.91],landing:2.65,
  hallFront:['north',0],hallBack:28.815,wall:20,axis:0,
  northPlane:g=>plane([0,0,g('north')],[0,0,1]),
  centre:g=>intersect(line([g('axis'),0,0],[g('axis'),0,1]),g('northPlane'))
})

function approachPlan(side,z,w,length,steps){
  const landing=Math.abs(z-(side<0?levels.north:levels.south))
  const plan=monumentalPlan({rise:levels.landing,width:w,landing,flights:[{length,steps}]})
  return {side,z,w,plan}
}
const stairs=[approachPlan(-1,6.1,15.6,5.95,16),approachPlan(1,49.4,18.2,7.05,18)]

export {a,b,bearing,point,levels,stairs}
