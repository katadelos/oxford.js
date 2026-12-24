import {Color} from 'three'
import {placed} from '../../core/placement.js'
import {mouldings} from '../nearby.js'
import {cap,loft} from '../geometry/surfaces.js'
import {roofSkeleton} from './roofSkeleton.js'
import {roofMargins} from './leadRoof.js'
import {roofPlanes,subtractPlan} from './roofPlanes.js'
import {scupper} from './rainwater.js'

const next=(path,i)=>path[(i+1)%path.length]
const mix=([x,z],[u,v],t)=>[x+t*(u-x),z+t*(v-z)]
const eps=1e-6

// Convex fitting masks use their actual cheeks and ridges. Resolve the
// separating distance in plan before any cutting or flashing is emitted.
export function roofClearance(openings,clearance=0){
  if(!(clearance>=0))throw Error('Invalid roof clearance')
  const cuts=openings.map((op,i)=>({id:op.id??i,plan:op.plan??op,gap:op.clearance??clearance}))
  for(const {id,plan,gap} of cuts){
    if(!(gap>=0&&plan.length>=3&&plan.every(([x,z],i)=>{
      const [u,v]=next(plan,i)
      return Math.hypot(u-x,v-z)>eps
    })))throw Error('Invalid roof opening '+id)
  }
  for(const [i,a] of cuts.entries())for(const b of cuts.slice(i+1)){
    const gap=Math.max(a.gap,b.gap)
    let separated=false
    for(const loop of [a.plan,b.plan]){
      for(const [j,[x,z]] of loop.entries()){
        const [u,v]=next(loop,j),length=Math.hypot(u-x,v-z)
        const project=p=>p.map(([s,t])=>((s-x)*(v-z)-(t-z)*(u-x))/length)
        const p=project(a.plan),q=project(b.plan)
        if(Math.max(Math.min(...p)-Math.max(...q),Math.min(...q)-Math.max(...p))>=gap-eps){
          separated=true
          break
        }
      }
      if(separated)break
    }
    if(!separated)throw Error('Roof clearance between '+a.id+' and '+b.id+' below '+gap+' m')
  }
}

// A chimney can straddle a ridge. Add the bearing on both pitches,
// including the pieces left by a split event, before testing coverage.
function checkBearings(faces,openings){
  const area=plan=>Math.abs(plan.reduce((s,[x,z],i)=>{
    const [u,v]=next(plan,i)
    return s+x*v-z*u
  },0))*.5
  const panels=faces.map(f=>f.points.map(([x,,z])=>[x,z]))
  for(const [i,cut] of openings.entries()){
    const plan=cut.plan??cut
    const bearing=panels.reduce((total,p)=>total+area(subtractPlan(p,plan).overlap),0)
    if(area(plan)-bearing>eps)throw Error('Roof opening outside bearing at '+(cut.id??i))
  }
}

// Distances along an edge run from its midpoint, as on an elevation.
// Cross sections end on the common mitres, not on square box ends.
// Each outlet cuts the outer lip and passes through the parapet bed.
function drain(f,margins,i,edge,y,lead,draw){
  const {support,inside,eaves,spans}=margins
  const {length,yaw,depth,gutter}=spans[i],j=(i+1)%spans.length
  const {outlets=[],parapet=0,fall=1/320}=edge
  if(!(fall>=0))throw Error('Invalid gutter fall')
  const middle=mix(support[i],support[j],.5)
  const along=([x,z])=>(x-middle[0])*Math.cos(yaw)-(z-middle[1])*Math.sin(yaw)
  const point=(ring,x)=>{
    const a=ring[i],b=ring[j]
    return mix(a,b,x===-Infinity?0:x===Infinity?1:(x-along(a))/(along(b)-along(a)))
  }
  const low=Math.max(...[inside,eaves,support].map(r=>along(r[i])))
  const high=Math.min(...[inside,eaves,support].map(r=>along(r[j])))
  const cuts=[-Infinity]
  const drains=[...outlets].sort((a,b)=>a-b)
  for(const x of drains){
    if(!(gutter>.13&&x-.126>Math.max(low,cuts.at(-1))&&x+.126<high))
      throw Error('Drain outlet outside clear gutter on edge '+i)
    cuts.push(x-.126,x+.126)
    const [a,z]=mix(point(inside,x),point(eaves,x),.05)
    scupper(placed(f,a,y-.08,z,yaw),{width:.249,length:depth+.297+.05*gutter,colour:lead})
  }
  cuts.push(Infinity)
  const stone=new Color(edge.stone??'#c6b692')
  for(let k=1;k<cuts.length;k++){
    const gap=k%2===0
    const row=x=>{
      const a=point(inside,x),b=point(eaves,x)
      const run=Math.max(0,Math.min(...drains.map(d=>Math.abs(along(a)-d)))-.126)
      const lift=drains.length?run*fall:0
      if(lift>.053)throw Error('Gutter needs another outlet to maintain its fall')
      return (t,h)=>{
        const [u,v]=mix(a,b,t)
        return [u,y+h+(h<-.05?lift:0),v]
      }
    }
    if(gutter){
      // The watershed lies halfway between the neighbouring scuppers.
      const stations=[cuts[k-1],cuts[k]]
      if(!gap&&Number.isFinite(stations[0]+stations[1]))
        stations.splice(1,0,(stations[0]+stations[1])*.5)
      const section=[[0,.133],[.04,.133],[.04,-.106],[.95,-.076],[.95,-.018],[1,-.018]]
      if(gap)section.splice(0,2)
      for(let j=1;j<stations.length;j++){
        const left=row(stations[j-1]),right=row(stations[j])
        for(let n=1;n<section.length;n++){
          const a=section[n-1],b=section[n]
          draw(lead,left(...a),right(...a),right(...b),left(...b))
        }
      }
    }
    if(parapet){
      if(!(depth>0&&parapet>.18))throw Error('Parapet needs height and depth')
      const profile=x=>{
        const a=point(support,x),b=point(inside,x)
        const at=(d,h)=>{
          const [u,v]=mix(a,b,d/depth)
          return [u,y+h,v]
        }
        const base=gap?.003:-.31
        return [at(0,base),at(0,parapet-.092),at(-.048,parapet-.092),at(-.048,parapet),
          at(depth+.055,parapet+.024),at(depth+.055,parapet-.092),at(depth,parapet-.092),at(depth,base)]
      }
      const rings=[profile(cuts[k-1]),profile(cuts[k])]
      loft(f,stone,rings,{smooth:false,caps:true})
      if(gap){
        const sill=rings.map(ring=>[ring[0],ring.at(-1)].flatMap(([x,,z],i)=>
          [i?-.158:-.31,i?-.31:-.158].map(h=>[x,y+h,z])))
        loft(f,stone,sill,{smooth:false})
      }
    }
  }
}

// Clockwise simple plan in local metres. Edge pitch is rise/run. The
// eave level is measured at the inner lip when a channel is specified.
// Additional pitched wings meet the same facets before masks are cut.
export function roofOnPlan(f,{plan,y=0,pitch=.7,edges=[],openings=[],clearance=0,
    abutments=[],wings=[],flashing='#858585',wall='#b7a68a',...spec}){
  roofClearance(openings,clearance)
  const margins=roofMargins(plan,edges,{reflex:true})
  const skeleton=roofSkeleton(margins.eaves,{y,pitch,edges})
  checkBearings(skeleton.faces,openings)
  const draw=mouldings(f,1500),lead=new Color(flashing),stone=new Color(wall.tint??wall)
  for(const {points,edge} of skeleton.walls)
    if(edges[edge]?.close!==false)cap(draw,stone,points)
  for(const [i,edge] of edges.entries()){
    if(edge&&(edge.gutter||edge.parapet))
      drain(f,margins,i,edge,edge.eaves??y,lead,draw)
  }
  const roof=roofPlanes(f,{...spec,wings,faces:skeleton.faces,flashing,
    openings:[...openings,...abutments]})
  return {...roof,margins,skeleton}
}
