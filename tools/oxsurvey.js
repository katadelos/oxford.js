import {outlines,streets} from '../src/survey/plan.js'
import {reaches,nearestBank} from '../src/water/valley.js'
import {grid,world} from '../src/survey/southRoads.js'
import {heightAt} from '../src/landscape/terrain.js'
import {spatialIndex} from '../src/core/spatial.js'
import {architectureSurvey} from './oxarchitecture.js'
import {owner,errors} from './oxowners.js'

const round=n=>Math.round(n*100)/100
const point=(a,b)=>[round(a),round(b)]
const clamp=t=>Math.min(1,Math.max(0,t))

// Compare water levels at actual confluences. Separate reaches can meet on
// a continuous grade or represent controls such as a lock or a weir.
function hydrography(elevation,issues){
  const index=spatialIndex(24),water=[]
  for(const [id,{points,width,level}] of reaches.entries()){
    water.push(points.map(([a,b,w=width])=>[...point(a,b),round(w),round(level(b,a)),round(heightAt(...world(a,b)))]))
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i]
      const dx=u-x,dz=v-z
      if(dx||dz)index.add({id,x,z,dx,dz,level},Math.min(x,u)-3,Math.min(z,v)-3,Math.max(x,u)+3,Math.max(z,v)+3)
    }
  }
  for(const [id,{points,level}] of reaches.entries()){
    for(const [a,b] of [points[0],points.at(-1)]){
      let nearest
      for(const s of index.at(a,b)??[]){
        if(id===s.id)continue
        const t=clamp(((a-s.x)*s.dx+(b-s.z)*s.dz)/(s.dx*s.dx+s.dz*s.dz))
        const d=Math.hypot(a-s.x-t*s.dx,b-s.z-t*s.dz)
        if(!nearest||nearest.d>d)nearest={id:s.id,d,h:s.level(s.z+t*s.dz,s.x+t*s.dx)}
      }
      if(!nearest||nearest.d>3)continue
      const drop=Math.abs(level(b,a)-nearest.h)
      if(drop>.12)issues.push({kind:'water',at:point(a,b),reason:'Check level change or control',reaches:[id,nearest.id],drop:round(drop)})
    }
  }
  // Sample the navigable surface, not only the river bed. Group adjacent
  // samples so a long ford produces one review site per crossing.
  const crossings=[]
  for(const [street,[line]] of streets.entries()){
    let crossing
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[u,v]=line[i],n=Math.ceil(Math.hypot(u-a,v-b))
      for(let j=0;j<n;j++){
        const x=a+(u-a)*j/n,z=b+(v-b)*j/n,bank=nearestBank(x,z)
        if(!bank||bank.distance>=-.25){crossing=null;continue}
        const clearance=round(elevation(...world(x,z))-bank.y)
        if(!crossing){
          crossing={street,at:point(x,z),clearance}
          crossings.push(crossing)
        }else if(clearance<crossing.clearance){
          crossing.at=point(x,z)
          crossing.clearance=clearance
        }
      }
    }
  }
  for(const c of crossings)if(c.clearance<=.1)issues.push({...c,kind:'bridge',reason:'Walking surface at or below water'})
  return {water,crossings}
}

// Look for interrupted centre lines pointing at another road. A near
// miss is a candidate for inspection, as some paths stop at gates.
function roadEnds(issues){
  const segments=spatialIndex(20)
  for(const [id,[line,width]] of streets.entries()){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[u,v]=line[i],dx=u-x,dz=v-z
      const pad=width/2+6
      if(dx||dz)segments.add({id,x,z,dx,dz,width},Math.min(x,u)-pad,Math.min(z,v)-pad,
        Math.max(x,u)+pad,Math.max(z,v)+pad)
    }
  }
  for(const [id,[line,width]] of streets.entries()){
    if(line.length<2)continue
    for(const [p,q] of [[line[0],line[1]],[line.at(-1),line.at(-2)]]){
      const [x,z]=p,dx=x-q[0],dz=z-q[1],len=Math.hypot(dx,dz)
      let nearest
      for(const s of segments.at(x,z)??[]){
        if(s.id===id)continue
        const t=clamp(((x-s.x)*s.dx+(z-s.z)*s.dz)/(s.dx*s.dx+s.dz*s.dz))
        const a=s.x+s.dx*t-x,b=s.z+s.dz*t-z,d=Math.hypot(a,b)
        const gap=d-s.width/2-width/2
        if(!nearest||gap<nearest.gap)nearest={id:s.id,gap,aim:(a*dx+b*dz)/(d*len),target:point(x+a,z+b)}
      }
      if(nearest&&nearest.gap>.5&&nearest.gap<=3&&nearest.aim>.94)
        issues.push({kind:'road',at:point(x,z),street:id,other:nearest.id,target:nearest.target,
          reason:'Check gap between street ends and carriageway',gap:round(nearest.gap)})
    }
  }
}

export function agentSurvey(scene,elevation){
  const issues=[]
  roadEnds(issues)
  for(const [index,polygon] of outlines.entries()){
    if(polygon.every(([x,z])=>Number.isFinite(x+z)))continue
    const p=polygon.find(([x,z])=>Number.isFinite(x+z))
    issues.push({kind:'invalid',reason:'Non-finite footprint',outline:index,
      at:p?point(...grid(...p)):null,owner:owner(polygon)})
  }
  for(const {shape,x,z,owner} of errors){
    const at=Number.isFinite(x+z)?point(...grid(x,z)):null
    issues.push({kind:'invalid',reason:'Non-finite transform',shape,at,owner})
  }
  const roads=streets.map(([line])=>owner(line))
  // Each road sample records ground elevation relative to the 64 m datum.
  const ground=streets.map(([line])=>line.map(p=>round(heightAt(...world(...p)))))
  return {architecture:architectureSurvey(scene,issues),owners:outlines.map(owner),roadOwners:roads,ground,issues,...hydrography(elevation,issues)}
}
