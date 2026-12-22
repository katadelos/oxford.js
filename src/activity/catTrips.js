import {nearbyStreets} from './routes.js'

const {sin,cos,hypot,atan2}=Math
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const bearing=(a,b)=>atan2(b.x-a.x,b.z-a.z)
export function random(cat){
  cat.rng=(Math.imul(cat.rng,1664525)+1013904223)>>>0
  return cat.rng/4294967296
}

// Follow the surveyed kerbs from one junction to the next. Look along
// both sides of each nearby segment, including through short bends.
function outward(cat,clear){
  const options=[]
  for(const edge of nearbyStreets(cat.x,cat.z)){
    const length=hypot(edge.dx,edge.dz)
    if(length<.1)continue
    const dx=edge.dx/length,dz=edge.dz/length
    const u=cat.x-edge.x,v=cat.z-edge.z
    const s=Math.min(length,Math.max(0,u*dx+v*dz))
    if(hypot(u-s*dx,v-s*dz)>edge.width*.5+16)continue
    for(const side of [-1,1]){
      const offset=side*(edge.width*.5-.34)
      for(const direction of [-1,1]){
        const t=Math.min(length,Math.max(0,s+direction*19))
        const p={x:edge.x+t*dx+offset*dz,z:edge.z+t*dz-offset*dx}
        const d=distance(cat,p)
        if(d<4||d>27)continue
        const course=bearing(cat,p)
        const gain=distance(cat.home,p)-distance(cat.home,cat)
        p.score=gain+.42*d+7*cos(course-cat.course)+4*random(cat)
        if(cat.stops.some(q=>distance(p,q)<3))p.score-=30
        options.push(p)
      }
    }
  }
  options.sort((a,b)=>b.score-a.score)
  return options.slice(0,6).find(p=>clear(cat,p))
}

export function excursion(cat,time,clear){
  if(!cat.stops.length){
    cat.stops.push(cat.home)
    cat.course=cat.yaw+(random(cat)<.5?Math.PI:0)
    cat.returning=false
  }
  if(distance(cat,cat.home)>cat.range||cat.stops.length>=18)cat.returning=true
  let goal
  if(!cat.returning){
    goal=outward(cat,clear)
    if(!goal)cat.returning=true
  }
  // Keep the outward route so a return trip can negotiate the same
  // corners. Shorten it only when the full intervening line is clear.
  if(cat.returning){
    while(cat.stops.length&&distance(cat,cat.stops.at(-1))<.55)cat.stops.pop()
    if(!cat.stops.length)return false
    for(let i=Math.max(0,cat.stops.length-3);i<cat.stops.length;i++){
      if(clear(cat,cat.stops[i])){
        goal=cat.stops[i]
        cat.stops.length=i+1
        break
      }
    }
    if(!goal)return false
  }else{
    cat.course=bearing(cat,goal)
    cat.stops.push({x:cat.x,z:cat.z})
  }
  cat.mode='explore'
  cat.goal=goal
  cat.pace=.92+.64*random(cat)
  cat.until=time+distance(cat,goal)/cat.pace+3
  return true
}

// Quiet ground lies beyond the carriageway on every nearby road,
// including the cross street at a corner. Rank a sheltered recess
// above open paving, leaving enough level space for the whole body.
export function quietSpot(cat,clear,free,elevation,disturbance,eye,active){
  const edges=nearbyStreets(cat.x,cat.z)
  const start=random(cat)*2*Math.PI
  let choice,best=-Infinity
  for(let i=0;i<18;i++){
    const a=start+i*2.4,d=1.5+random(cat)*(cat.kitten?2:6)
    const x=cat.x+sin(a)*d,z=cat.z+cos(a)*d
    const p={x,z}
    if(distance(eye,p)<2.4||!free(x,z)||active.some(c=>c!==cat&&distance(c,p)<.85))continue
    let margin=5
    for(const e of edges){
      const u=x-e.x,v=z-e.z
      const t=Math.max(0,Math.min(1,(u*e.dx+v*e.dz)/(e.dx**2+e.dz**2)))
      margin=Math.min(margin,hypot(u-e.dx*t,v-e.dz*t)-e.width*.5)
      if(margin<.42)break
    }
    if(margin<.42)continue
    const y=elevation(x,z)
    if(disturbance(x,y,z)||!clear(cat,p))continue
    let shelter=0,level=true
    for(let j=0;j<4;j++){
      const dx=cos(j*Math.PI/2),dz=sin(j*Math.PI/2)
      if(!free(x+.34*dx,z+.34*dz)||Math.abs(elevation(x+.34*dx,z+.34*dz)-y)>.06)level=false
      if(!free(x+dx,z+dz))shelter++
    }
    const score=margin+1.5*shelter-.18*d
    if(level&&score>best){choice=p;best=score}
  }
  return choice
}
