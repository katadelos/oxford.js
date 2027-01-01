import {rampFraction} from '../survey/bridgeGrade.js'
import {heightAt} from '../landscape/terrain.js'
import {world} from '../survey/southRoads.js'
import {northLocks} from '../survey/northCanal.js'
import {along,isis,wolvercot} from '../survey/lockSites.js'

const [roundham,green,duke,stop]=northLocks
const sides=[-1,1]
const ground=(a,b)=>heightAt(...world(a,b))
const turf=[roundham,green,duke].map(lock=>({
  lock,c:Math.cos(lock.angle),s:Math.sin(lock.angle)
}))

// OS 25 inch SP 48 14, 49 13, 48 11 and 48 10. Cherwell Oxford
// Canal appraisal (2012) §§6.35–38, 7.19–21. Fixed crossings include
// both the stone arches at Yarnton Lane (NHLE 1290142) and King's
// Wharf, and the red brick towpath arch across the Cut (NHLE 1286500).
// Widths at the crown from OS, rises, parapets and approach grades inferred.
const arches=[
  [226,-2624.3,-7494.4,-.431,5.7,roundham.low,23],
  [227,-2282,-7003,-.614,2.33,roundham.low,19],
  [228,-2089.35,-6826,-1.153,5.7,roundham.low,20,true],
  [230,-2026,-5066,.81,7.8,green.low,30,true],
  [232,-2215.4,-4130.3,.965,2.35,stop.high,16]
].map(([number,a,b,angle,width,level,length,stone=false])=>({
  number,a,b,angle,width,level,length,stone,c:Math.cos(angle),s:Math.sin(angle),
  top:level+3.53,ends:[level+.45,level+.45]
}))
function roadHeight(arch,x){
  const t=Math.abs(x)/arch.length
  return arch.top+(arch.ends[Number(x>0)]-arch.top)*rampFraction(t,.19)
}

// At Yarnton the road turns off the axis of the arch before reaching
// the foot of the incline. Splay the earthen approach outside the
// parapets. Use the same section for the visible bank and walking.
const vergeWidth=3.8
function approachHeight(arch,x,z){
  const u=Math.abs(x),edge=arch.width/2+.17
  const beyond=Math.abs(z)-edge
  if(u>=arch.length||beyond>=vergeWidth||beyond>0&&u<=9)return null
  const y=roadHeight(arch,x),tail=Math.min(1,(arch.length-u)/3)
  if(beyond<=0&&tail===1)return y
  const {a,b,c,s}=arch
  const terrain=ground(a+c*x-s*z,b+s*x+c*z)
  const bank=beyond>0?Math.min(1,(u-9)/4)*(1-beyond/vergeWidth):1
  const rise=Math.max(0,y-terrain)
  return terrain+rise*bank*tail
}

// Join the level coping at the ends of each chamber. The retaining
// walls splay out into the wider pounds. At Roundham the tail walk
// drops more rapidly to pass under the arch of Begbroke Lane.
const landings=[]
for(const lock of [...northLocks,wolvercot,isis])for(const end of sides){
  // The tail at Wolvercot has its own steps to the road bridge.
  if(lock===wolvercot&&end>0)continue
  const d=end>0?lock.low:lock.high
  const narrow=lock===roundham&&end>0
  const stations=lock===isis&&end<0?[[16.3,2.41],[19.2,3.55]]:
    lock===isis?[[16.3,2.41],[20,4.08],[25,4.89]]:
    lock===wolvercot?[[16.3,2.5],[24,4.22],[34,4.86]]:
    narrow?[[16.3,2.7],[20,3.89],[28,3.55]]:
    lock===stop?[[16.3,2.7],[25,4.72],[35,5.21]]:
    [[16.3,2.7],[24,5.65],[36,6.94]]
  for(const side of sides)for(let i=1;i<stations.length;i++){
    const point=([x,z])=>along(lock,x*end,z*side)
    const [a,b]=point(stations[i-1]),[A,B]=point(stations[i])
    const h=([x])=>lock.high+.48+(d-lock.high-.08)*(x-16.3)/(stations.at(-1)[0]-16.3)
    const w=Math.hypot(A-a,B-b)
    const apron=lock===green&&end<0&&side>0&&i===stations.length-1?2.8:0
    landings.push({a,b,w,c:(A-a)/w,s:(B-b)/w,h:h(stations[i-1]),H:h(stations[i]),side:side*end,apron})
  }
}

// Splay the banked earth behind each pair of retaining walls. The
// original level of the earthwork is lost under the dredged margins in
// the EA terrain. Keep both coping edges and the side spills clear.
const outerBank=(lock,z)=>lock===green&&z>0||lock===duke&&z<0?7.83:10.9
const innerBank=(lock,x)=>3.41+Math.max(0,Math.abs(x)-16.3)*(lock===roundham&&x>0?.13:.368)
function shoulder(lock,x,z){
  const dx=Math.max(0,Math.abs(x)-16.3)
  const toe=outerBank(lock,z),edge=innerBank(lock,x)
  const t=Math.min(1,Math.max(0,(Math.abs(z)-edge)/(toe-edge)))
  const h=lock.high+.41-(x>0?(lock.high-lock.low)*dx/(lock===roundham?11.7:19.7):0)
  const base=ground(...along(lock,x,z))
  return base+Math.max(0,h-base)*(1-t)*(1-dx/10.7)
}

// Behind the head of Green Lock the 4 m terrain samples span both
// pound and side spill, leaving a 26 cm lip at the brickwork. Carry
// the towing gravel up to the coping. Length and batter inferred.
function apronLevel(p,x,z){
  const base=ground(p.a+x*p.c-z*p.s,p.b+x*p.s+z*p.c)
  const crown=Math.min(1,(1.62-Math.abs(z))/.72)
  return base+(p.H-base)*crown*(1-(x-p.w)/p.apron)
}

export function northCanalDeck(a,b){
  if(a< -2810||a> -430||b< -7800||b> -85)return null
  for(const arch of arches){
    const u=a-arch.a,v=b-arch.b
    if(Math.abs(u)>34||Math.abs(v)>34)continue
    const x=u*arch.c+v*arch.s,z=v*arch.c-u*arch.s
    const h=approachHeight(arch,x,z)
    if(h!==null)return h
  }
  for(const p of landings){
    const u=a-p.a,v=b-p.b
    if(Math.abs(u)>14+p.apron||Math.abs(v)>14+p.apron)continue
    const x=u*p.c+v*p.s,z=v*p.c-u*p.s
    if(p.apron&&x>p.w&&x<p.w+p.apron&&Math.abs(z)<1.62)return apronLevel(p,x,z)
    if(x>=-.15&&x<=p.w+.15&&Math.abs(z)<1.08)return p.h+(p.H-p.h)*x/p.w
  }
  for(const {lock,c,s} of turf){
    const u=a-lock.a,v=b-lock.b
    if(Math.abs(u)>30||Math.abs(v)>30)continue
    const x=u*c+v*s,z=v*c-u*s
    if(Math.abs(x)<27&&Math.abs(z)<outerBank(lock,z)&&Math.abs(z)>=innerBank(lock,x))
      return shoulder(lock,x,z)
  }
  return null
}

export {ground,turf,arches,approachHeight,vergeWidth,landings,outerBank,
  innerBank,shoulder,apronLevel}
