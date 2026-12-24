// Local +Z points out from the door. Keep the walk surface independent
// of the rendering modules so the packed viewer can query it directly.
export function stairApproach({width,rise,count,tread,front,splay=0}){
  const landing=front-tread*count
  if(!(landing>0&&width>0&&rise>0&&Number.isInteger(count)&&count>0&&tread>0&&width+2*splay>0))
    throw Error('Invalid porch approach')
  const sections=Array.from({length:count+1},(_,i)=>[-1,1].map(k=>[k*(width/2+splay*(1-i/count)),front-tread*i]))
  function floor(x,z){
    if(z<0||z>front||Math.abs(x)>width/2+splay*Math.max(0,z-landing)/(tread*count))return null
    return Math.min(count,1+Math.floor((front-z)/tread))*rise/count
  }
  return {sections,floor,landing,rise,width,front}
}

// The top of the upper flight is z=0. Flights run down towards +Z.
// Each landing belongs to the flight immediately above it. A signed
// bend sweeps the complete stair and its guards around one plan centre.
export function monumentalPlan({width,rise,landing,flights,bend=0,nosing=.035}){
  if(!flights?.length||![width,rise,landing,bend,nosing].every(Number.isFinite)||
    width<=0||rise<=0||landing<0||Math.abs(bend)>=Math.PI||nosing<0)
    throw Error('Invalid monumental stair')
  let run=0,count=0
  for(const {length,steps,terrace=0} of flights){
    if(!(Number.isFinite(length+terrace)&&Number.isInteger(steps)&&steps>0&&
      length>steps*nosing&&terrace>=0))throw Error('Invalid stair flight')
    run+=length+terrace
    count+=steps
  }
  const step=rise/count,radius=bend?run/bend:Infinity
  if(Math.abs(radius)<=width/2)throw Error('Inside stair radius vanishes')
  function point(x,z){
    if(!bend)return [x,z]
    const a=z/radius
    return [radius+(x-radius)*Math.cos(a),(radius-x)*Math.sin(a)]
  }
  const section=z=>[point(-width/2,z),point(width/2,z)]
  let start=0,level=rise
  const stages=flights.map(({length,steps,terrace=0})=>{
    const tread=length/steps,end=start+length,foot=level-step*steps
    const sections=Array.from({length:steps+1},(_,i)=>section(end-i*tread))
    const lip=tread/2+nosing
    const stage={start,end,level,foot,sections,steps,tread,lip,terrace}
    start=end+terrace
    level=foot
    return stage
  })
  function floor(x,z){
    if(bend&&z>0){
      const sign=Math.sign(radius),distance=Math.hypot(radius-x,z)
      z=radius*Math.atan2(z*sign,(radius-x)*sign)
      x=radius-sign*distance
    }
    if(Math.abs(x)>width/2||z< -landing||z>run+stages.at(-1).lip)return null
    for(const s of stages){
      if(z<=s.end+s.lip)return s.level-step*Math.max(0,(z-s.start-s.lip)/s.tread)
      if(z<=s.end+s.terrace)return s.foot
    }
    return 0
  }
  return {width,run,rise,step,bend,landing,nosing,point,section,stages,floor}
}
