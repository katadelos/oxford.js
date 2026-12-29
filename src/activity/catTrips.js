import {roadMargin} from '../landscape/carriageway.js'

const {sin,cos,hypot,atan2}=Math
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const bearing=(a,b)=>atan2(b.x-a.x,b.z-a.z)
export function random(cat){
  cat.rng=(Math.imul(cat.rng,1664525)+1013904223)>>>0
  return cat.rng/4294967296
}

// One family at most in each neighbourhood. Start the search for a
// sheltered home on a connected walk, favouring courts and passages.
export function homeWalk(nodes){
  let best=-Infinity,site
  for(const p of nodes){
    if(!p.kind||!p.edges.length||p.width<.4||p.kind==='platform')continue
    const seed=p.x*.38+p.z*.63
    const score=sin(3*seed)+(p.kind==='street'?0:1.6)+(p.doors.length?.5:0)
    if(score>best&&roadMargin(p.x,p.z)>=.15){
      site={x:p.x,z:p.z,seed}
      best=score
    }
  }
  return site
}

// A passage mouth can be very narrow. Offer the surveyed turns alongside
// free choices across a yard or garden, and check the complete approach.
function outward(cat,clear,walks){
  const options=[]
  function offer(x,z){
    const p={x,z},d=distance(cat,p)
    if(d<2||d>16||cat.stops.some(q=>distance(p,q)<2))return
    const margin=roadMargin(x,z)
    if(margin<.4)return
    const gain=distance(cat.home,p)-distance(cat.home,cat)
    p.score=.5*gain+4*cos(bearing(cat,p)-cat.course)+2*Math.min(3,margin)+5*random(cat)
    options.push(p)
  }
  walks.visit(cat.x,cat.z,16,nodes=>{
    for(const p of nodes)if(p.kind)offer(p.x,p.z)
  })
  for(let i=0;i<10;i++){
    const a=cat.course+2.4*i,d=3+random(cat)*12
    offer(cat.x+sin(a)*d,cat.z+cos(a)*d)
  }
  options.sort((a,b)=>b.score-a.score)
  return options.slice(0,6).find(p=>clear(cat,p))
}

export function excursion(cat,time,clear,walks){
  if(!cat.stops.length){
    cat.stops.push(cat.home)
    cat.course=cat.yaw+(random(cat)<.5?Math.PI:0)
    cat.returning=false
  }
  if(distance(cat,cat.home)>cat.range||cat.stops.length>=18)cat.returning=true
  let goal
  if(!cat.returning){
    goal=outward(cat,clear,walks)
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
  const start=random(cat)*2*Math.PI
  let choice,best=-Infinity
  for(let i=0;i<18;i++){
    const a=start+i*2.4,d=1.5+random(cat)*(cat.kitten?2:6)
    const x=cat.x+sin(a)*d,z=cat.z+cos(a)*d
    const p={x,z}
    if(distance(eye,p)<2.4||!free(x,z)||active.some(c=>c!==cat&&distance(c,p)<.85))continue
    const margin=Math.min(3,roadMargin(x,z))
    if(margin<.42)continue
    const y=elevation(x,z)
    if(disturbance(x,y,z))continue
    let shelter=0,level=true
    for(let j=0;j<4;j++){
      const dx=cos(j*Math.PI/2),dz=sin(j*Math.PI/2)
      if(!free(x+.34*dx,z+.34*dz)||Math.abs(elevation(x+.34*dx,z+.34*dz)-y)>.06)level=false
      if(!free(x+dx,z+dz))shelter++
    }
    const score=margin+1.5*shelter-.18*d
    if(level&&score>best&&clear(cat,p)){choice=p;best=score}
  }
  return choice
}
