import {site} from '../../core/site.js'
import {sides,iron,oak} from '../../architecture/range.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {path,gravel} from '../../landscape/cover.js'
import {grid} from '../../survey/southRoads.js'
import {track,ballast} from './valeTrack.js'
import {formation,station,local} from '../../survey/burfordValeRail.js'
import {railBridges,crown} from '../../survey/burfordValeLevels.js'
import {stationDrive} from '../../survey/burfordValeSouth.js'
import {material} from '../../architecture/materials.js'

const pier=material('rubble','#9f907b'),cap=material('ashlar','#c5b59b')
const clamp=t=>Math.min(1,Math.max(0,t))

// Restore the formation under the four later infills. The flat goods
// yard beside the station ends before the rising entrance drive.
export function gradeRail(){
  for(let i=1;i<formation.length;i++){
    const [a,b,y]=formation[i-1],[A,B,Y]=formation[i],dx=A-a,dz=B-b
    gradeTerrain(A-15,b-15,a+15,B+15,(X,Z,h)=>{
      const [u,v]=grid(X,Z)
      const t=clamp(((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz))
      const d=Math.hypot(u-a-dx*t,v-b-dz*t)
      return h+(y+(Y-y)*t-h)*clamp((14-d)/9)
    })
  }
  gradeTerrain(-23485,2285,-23210,2540,(X,Z,h)=>{
    const [a,b]=grid(X,Z),[x,z]=local(a,b)
    const edge=Math.max(-x-214,x-60,-z,z-22)
    return h+(14.34-h)*clamp(1-edge/7)
  })
  for(const q of railBridges){
    const r=Math.max(q.west,q.east)+16
    gradeTerrain(q.a-r,q.b-r,q.a+r,q.b+r,(X,Z,h)=>{
      const [a,b]=grid(X,Z),u=a-q.a,v=b-q.b,x=u*q.c+v*q.s,z=v*q.c-u*q.s
      if(x< -q.west||x>q.east)return h
      const fill=Math.min(clamp((Math.abs(x)-7)/8),clamp((14-Math.abs(z))/9))
      return h+(crown(q,x)-.1-h)*fill
    })
  }
  const q=railBridges[1],[[a,b]]=stationDrive
  const top=crown(q,(a-q.a)*q.c+(b-q.b)*q.s)
  gradeTerrain(-23266,2303,-23204,2341,(X,Z,h)=>{
    const [u,v]=grid(X,Z)
    let best=9,y=h
    for(let i=1;i<stationDrive.length;i++){
      const [a,b]=stationDrive[i-1],[A,B]=stationDrive[i],dx=A-a,dz=B-b
      const t=clamp(((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz))
      const d=Math.hypot(u-a-dx*t,v-b-dz*t)
      if(d<best){
        best=d
        // Keep the mouth of the drive level with the crown until
        // the carriage has cleared the south-eastern edge of the road.
        const slope=i===1?clamp((t-.245)/.755):i-1+t
        y=14.34+(top-14.34)*clamp(1-slope/3)
      }
    }
    return h+(y-h)*clamp((9-best)/5)
  })
}

// BM on the approach at Alvescot and paired hachures at all four
// crossings. Infer iron spans on stepped masonry abutments, with a
// gravel crown between the parapets. Keep the station drive open.
export function overbridge(q){
  const f=site(0,0,q.a,q.b,q.angle),h=q.y-f.height,w=q.w
  for(const k of sides){
    const end=k<0?q.west:q.east
    const z=k*(w/2-.17)
    for(const [from,to] of [[7,17],[17,end]]){
      const rise=crown(q,k*to)-crown(q,k*from),angle=Math.atan2(k*rise,to-from)
      const span=Math.hypot(rise,to-from),x=k*(from+to)/2,m=crown(q,x)-f.height
      f.box(x,m-.147,0,span+.04,.294,w,'#af9f86',0,angle)
      if(from===7)f.box(x,m-2.95,0,span+.04,5.52,w-.09,pier,0,angle)
      if(from===7)for(const side of sides){
        f.box(x,m+.45,side*z,span,.99,.34,pier,0,angle)
        f.box(x,m+1,side*z,span+.03,.14,.429,cap,0,angle)
        f.obstacle(x,side*z,span,.35)
      }
    }
    f.box(0,h+.19,z,14.1,1.64,.178,iron)
    f.box(0,h+1.04,z,14.24,.107,.274,'#535752')
    f.obstacle(0,z,14,.22)
    for(let i=-7;i<=7;i++){
      f.box(i,h+.128,z+.097*k,.11,1.687,.08,iron)
      for(const y of [-.52,.77])f.cyl(i,h+y,z+k*.145,.023,.023,.046,iron,8,0,Math.PI/2)
    }
    for(let i=0;i<3;i++)f.box(k*(6.04+i*.07),h-4.71+i*1.65,0,2.93-i*.14,1.69,w+1.45-i*.32,pier)
    f.box(k*6.21,h-.692,0,2.68,.246,w+1.06,cap)
    for(const side of sides)f.box(k*7,h+.537,side*z,.46,1.23,.53,cap)
  }
  f.box(0,h-.145,0,14.05,.29,w,'#af9f86')
  for(let j=-5;j<=5;j++)f.box(j*1.06,h-.394,0,.208,.294,w-.21,iron)
}

export function build(){
  track(formation)
  path(formation.map(([a,b])=>[a,b]),4.1,{...gravel,colour:ballast},'track')
  // SP2704, parcels 115 and 50. Both goods roads are stub sidings.
  // The outer road stops before the weigh house.
  const siding=points=>points.map(([x,z])=>[...station(x,z),14.34])
  track(siding([[-211,0],[-182,2.93],[-168,3.68],[-40,3.68]]))
  track(siding([[-172,3.58],[-147,4.98],[-124,7.92],[-106,8.65],[-28,8.65]]))
  for(const [x,z] of [[-40,3.68],[-28,8.65]]){
    const p=site(0,0,...station(x,z),-Math.atan2(58.9,60)),h=14.34-p.height
    for(const k of sides){
      p.box(0,h+.59,k*.75,.18,1.08,.145,iron)
      p.beam(0,h+.89,k*.75,1.11,h,k*.75,.134,iron)
    }
    p.box(0,h+1,0,.29,.26,2.7,oak)
  }
  for(const q of railBridges)overbridge(q)
}
