import {clearSites} from '../../world/obstacles.js'
import {spatialIndex} from '../../core/spatial.js'
import {boundaries} from '../../data/fields.js'
import {westFields,westOrchards,westPaths,westEdges} from '../../survey/oxfordWestFields.js'
import {streets} from '../../survey/plan.js'
import {nearestBank} from '../../water/valley.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {run,groundLevel} from '../../architecture/range.js'
import {bulstakeBanks} from './bulstakeBanks.js'
import {botleyMeadows} from './botleyMeadows.js'
import {botleyOutskirts} from './botleyOutskirts.js'

// Keep paths clear and let the valley planting supply parallel stretches
// of the same boundary. Perpendicular returns can meet the existing hedge.
function margins(){
  const edges=spatialIndex(24)
  function add(x,z,X,Z,r,field=false){
    const l=Math.min(x,X)-r,t=Math.min(z,Z)-r,h=Math.max(x,X)+r,b=Math.max(z,Z)+r
    if(l> -915||t>1010||b< -265)return
    if(h< -3260&&(field||l> -5640||h< -5850||t>110))return
    const dx=X-x,dz=Z-z
    edges.add({x,z,dx,dz,r,field},l,t,h,b)
  }
  const reach=section=>section.width/2+Math.max(section.left,section.right)+.6
  for(const [line,width,,sections] of streets)for(let i=1;i<line.length;i++){
    const r=sections?Math.max(reach(sections[i-1]),reach(sections[i])):width/2+2
    add(...line[i-1],...line[i],r)
  }
  for(const {points,width} of westPaths)for(let i=1;i<points.length;i++)
    add(...points[i-1],...points[i],width/2+1.4)
  for(const sheet of [boundaries,westFields])for(const line of sheet)
    for(let i=2;i<line.length;i+=2)add(line[i-2],line[i-1],line[i],line[i+1],3.5,true)
  return (a,b,u=0,v=0)=>edges.at(a,b)?.some(({x,z,dx,dz,r,field})=>{
    const len=dx*dx+dz*dz
    if(field&&(u*dz-v*dx)**2>=.25*len*(u*u+v*v))return false
    const t=Math.max(0,Math.min(1,((a-x)*dx+(b-z)*dz)/(len||1)))
    return (a-x-t*dx)**2+(b-z-t*dz)**2<r*r
  })
}

// Three rails on the byres and paddocks, raked between the actual
// post feet. The open gate in 75 belongs to the surveyed division.
function rails(points){
  const wood='#695342'
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.ceil(f.w/2.8)
    const step=f.w/n
    let y=0
    for(let j=0;j<=n;j++){
      const x=step*j-f.w/2,Y=groundLevel(f,x,0)
      if(j||i===1)f.box(x,Y+.51,0,.12,1.2,.12,wood)
      if(j)for(const h of [.35,.68,1])f.beam(x-step,y+h,0,x,Y+h,0,.084,wood)
      y=Y
    }
    f.obstacle(0,0,f.w,.14)
  }
}

// Clip before laying. Only a genuine gap or turn should break the
// binders, even when an extracted boundary runs partway alongside.
function lengths(line,clear,emit){
  let points=[]
  function end(){
    if(points.length)emit(points)
    points=[]
  }
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[A,B]=line[i],dx=A-a,dz=B-b
    const n=Math.ceil(Math.hypot(dx,dz)/1.3)
    let last=clear(a,b,dx,dz)
    for(let j=1;j<=n;j++){
      const x=a+j*dx/n,z=b+j*dz/n,ok=clear(x,z,dx,dz)
      if(last&&ok){
        if(!points.length)points.push([a+(j-1)*dx/n,b+(j-1)*dz/n])
        if(j===n)points.push([A,B])
      }else if(points.length){
        if(j>1)points.push([a+(j-1)*dx/n,b+(j-1)*dz/n])
        end()
      }
      last=ok
    }
  }
  end()
}

export function* botleyLandscape(s){
  const near=margins(),stand=[],parcels=[...westOrchards],edges=[...westEdges]
  const clear=(a,b,u,v)=>!near(a,b,u,v)&&(nearestBank(a,b)?.distance??6)>.65&&s.free(a,b)&&clearSites(a,b)
  function standard(a,b,height,species='ash'){
    if(clear(a,b))stand.push({species,a,b,height,seed:(Math.imul(a,73856093)^Math.imul(b,19349663))>>>0})
  }
  function hedge(line,height=1.25,management='trimmed',brush=1){
    lengths(line,clear,points=>edges.push({kind:'hedge',points,height,management,brush}))
  }
  const tools={
    standard,hedge,
    pollard:(a,b,h)=>standard(a,b,h,'pollard'),
    fruit:(a,b,h)=>standard(a,b,h,'orchard'),
    rail:line=>lengths(line,clear,rails),
    field:(id,use,points)=>parcels.push({id,use,points})
  }
  for(const build of [bulstakeBanks,botleyMeadows,botleyOutskirts]){
    build(tools)
    plantStand(s,stand)
    stand.length=0
    yield
  }
  farmlandV2(s,{parcels,paths:westPaths,boundaries:edges})
}
