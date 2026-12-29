// The modeller and the moving blades share this set-out. Work in survey
// coordinates and horizontal chainage. An end switch reads its two roads
// backwards, so that the positive direction is always towards the vee.
import {mainLines,railHead} from './line.js'
import {pointwork} from './network.js'
import {extensions} from './formation.js'
import {yardRoads} from './sidings.js'

const half=.748,bed=([x,z,h])=>[x,z,h-railHead]
const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
export const roadKey=([x,z])=>x+','+z

export function road(line){
  let length=0
  const metre=line.map((p,i)=>i?length+=distance(p,line[i-1]):0)
  function at(s,w=0){
    let i=0,j=metre.length-1
    while(j-i>1){
      const mid=(i+j)>>1
      if(s<metre[mid])j=mid
      else i=mid
    }
    const [x,z,h]=line[i],[X,Z,H]=line[j],d=metre[j]-metre[i]
    const u=(X-x)/d,v=(Z-z)/d,t=(s-metre[i])/d
    return [x+t*(X-x)+w*v,z+t*(Z-z)-w*u,h+t*(H-h),u,v]
  }
  function project(p){
    let best=Infinity,s=0
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[x,z]=line[i]
      const dx=x-a,dz=z-b
      const t=Math.max(0,Math.min(1,((p[0]-a)*dx+(p[1]-b)*dz)/(dx*dx+dz*dz)))
      const d=(a+t*dx-p[0])**2+(b+t*dz-p[1])**2
      if(d<best){s=metre[i-1]+(metre[i]-metre[i-1])*t;best=d}
    }
    return s
  }
  return {line,metre,length,at,project}
}

function findHost(roads,leg,end){
  const p=leg.at(end)
  let host,start,close=.22
  for(const candidate of roads){
    if(candidate===leg)continue
    const s=candidate.project(p),q=candidate.at(s),d=distance(p,q)
    if(d<close&&Math.abs(p[2]-q[2])<.32){
      host=candidate;start=s;close=d
    }
  }
  if(!host)return
  const q=host.at(start),dir=end?-1:1
  const facing=dir*Math.sign(p[3]*q[3]+p[4]*q[4])
  const span=Math.min(leg.length,facing>0?host.length-start:start,105)
  if(span<7)return
  function width(d){
    const a=leg.at(end+dir*d),b=host.at(start+facing*d)
    return facing*((a[0]-b[0])*b[4]-(a[1]-b[1])*b[3])
  }
  let d=3
  while(d<span&&Math.abs(width(d))<1.496)d++
  if(d>=span)return
  const side=Math.sign(width(d))
  function seek(w){
    let a=0,b=span
    for(let j=0;j<18;j++){
      const t=(a+b)/2
      if(side*width(t)>w)b=t
      else a=t
    }
    return (a+b)/2
  }
  // Start the blades where a long transition has opened enough to
  // accept the heel. Keep fast yard leads at the registered origin.
  const toe=Math.max(0,seek(.16)-4.2672)
  const heel=toe+Math.min(4.2672,d-toe-1.65)
  const far=Math.min(seek(2.89),leg.length*.5)
  const frog=seek(1.496)
  const through=(s,k=0)=>host.at(start+s*facing,k*half*facing*side)
  const lead=(s,k=0)=>leg.at(end+s*dir,k*half*dir*side)
  // Both pairs of rails arrive on the same gauge at the toe. A
  // straight switch has room for its key at the heel before the
  // remaining lead eases onto the surveyed chord.
  const blend=Math.max(heel+1,Math.min(frog-1.8,heel+5))
  function bladeRoad(s,k){
    if(s>=blend)return lead(s,k)
    const p=through(s,k),q=lead(s,k)
    const t=(s-toe)/(heel-toe),u=Math.max(0,(s-heel)/(blend-heel))
    const w=(t*.16)*(1-u)+u*((q[0]-p[0])*p[4]-(q[1]-p[1])*p[3])*side*facing
    return [p[0]+side*facing*w*p[4],p[1]-side*facing*w*p[3],p[2]+u*(q[2]-p[2])]
  }
  const [a,b]=through(toe)
  return {a,b,origin:p,side,host,leg,start,end,dir,facing,toe,heel,far,frog,blend,through,lead,bladeRoad}
}

export function turnoutPlan(){
  const main=mainLines.map(road),roads=main.slice(),switches=[]
  for(const section of extensions){
    const {down,up,tracks}=section
    roads.push(road(down.map(bed)))
    if(tracks===2)roads.push(road(up.map(bed)))
  }
  function add(leg,end,crossover=false){
    const turn=findHost(roads,leg,end)
    if(turn)switches.push({...turn,crossover})
  }
  add(main[3],main[3].length)
  add(main[5],main[5].length)
  for(const line of pointwork){
    const leg=road(line.map(bed))
    add(leg,0,true)
    add(leg,leg.length)
    roads.push(leg)
  }
  for(const {line} of yardRoads){
    const leg=road(line)
    add(leg,0)
    add(leg,leg.length)
    roads.push(leg)
  }
  return {roads,switches}
}
