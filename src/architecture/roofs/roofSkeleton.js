// Inward wavefront, with height as the clock. An eave travels by one
// metre in plan per pitch metres of rise, from its own release level.
// Each active contour has the building to its right. Between events
// the corners are linear, so the swept faces are exact trapezoids.
const eps=1e-7
const cross=([x,z],[u,v])=>x*v-z*u
const dot=([x,z],[u,v])=>x*u+z*v
const sub=([x,z],[u,v])=>[x-u,z-v]
const length=p=>Math.hypot(...p)
const next=(list,i)=>list[(i+1)%list.length]
const area=loop=>loop.reduce((s,p,i)=>s+cross(p,next(loop,i)),0)/2

function corner(a,b,t){
  const [x,z]=a.normal,[u,v]=b.normal,k=x*v-z*u
  if(Math.abs(k)<eps)throw Error('Parallel adjacent bearing lines')
  const solve=(r,s)=>[(r*v-s*z)/k,(s*x-r*u)/k]
  const p=solve(a.offset(t),b.offset(t)),speed=solve(a.speed(t),b.speed(t))
  return {p,speed,reflex:k>0,at:d=>[p[0]+d*speed[0],p[1]+d*speed[1]]}
}

// Find edge collapses and live reflex corners hitting non-adjacent
// segments. Comparing to the infinite line alone gives false valleys.
function advance(lines,t){
  const vertices=lines.map((l,i)=>corner(lines.at(i-1),l,t))
  let dt=Infinity
  for(const [i,l] of lines.entries()){
    if(l.start>t+eps)dt=Math.min(dt,l.start-t)
    const a=vertices[i],b=next(vertices,i)
    const closing=dot(sub(a.speed,b.speed),l.axis)
    if(closing>eps)dt=Math.min(dt,dot(sub(b.p,a.p),l.axis)/closing)
    for(const [j,v] of vertices.entries()){
      if(!v.reflex||j===i||j===(i+1)%lines.length)continue
      const approach=l.speed(t)-dot(v.speed,l.normal)
      if(approach<=eps)continue
      const d=(dot(v.p,l.normal)-l.offset(t))/approach
      if(d<=eps||d>dt)continue
      const hit=v.at(d)
      if(dot(sub(hit,a.at(d)),l.axis)>=-eps&&dot(sub(hit,b.at(d)),l.axis)<=eps)dt=d
    }
  }
  if(!(dt>eps&&Number.isFinite(dt)))throw Error('Roof has no closing pitch at '+t)
  return {dt,vertices}
}

// At a simultaneous event split every struck edge at the shared node.
// Cancel doubled-back lengths (including partial overlaps) before walking
// the bounded contours. This also resolves an entire ridge at one height.
function contours(points,lines,t,arcs){
  const nodes=[],links=[]
  const indices=points.map(p=>{
    const j=nodes.findIndex(q=>length(sub(p,q))<eps)
    return j<0?nodes.push(p)-1:j
  })
  for(const [i,edge] of lines.entries()){
    const a=indices[i],b=next(indices,i)
    if(a===b)continue
    const seats=[a,b]
    for(const [j,p] of nodes.entries()){
      if(j===a||j===b)continue
      const u=sub(p,nodes[a]),v=sub(p,nodes[b])
      if(Math.abs(dot(u,edge.normal))<eps&&dot(u,v)<0)seats.push(j)
    }
    seats.sort((j,k)=>dot(sub(nodes[j],nodes[k]),edge.axis))
    for(let j=1;j<seats.length;j++){
      const u=seats[j-1],v=seats[j]
      const reverse=links.findIndex(l=>l.u===v&&l.v===u)
      if(reverse<0)links.push({u,v,edge})
      else{
        // A level ridge is consumed in one instant. It is not traced
        // by any moving corner, even on a plain rectangular roof.
        const [opposite]=links.splice(reverse,1)
        const xyz=i=>[nodes[i][0],t,nodes[i][1]]
        if(edge.speed(t)&&opposite.edge.speed(t))
          arcs.push({a:xyz(u),b:xyz(v),kind:'ridge',valley:false,edges:[opposite.edge.i,edge.i]})
      }
    }
  }
  const turn=(a,b)=>Math.atan2(cross(a,b),dot(a,b))+Math.PI
  for(const l of links){
    const candidates=links.filter(other=>other.u===l.v)
    if(!candidates.length)throw Error('Open roof contour at '+t)
    const score=q=>turn(l.edge.axis,q.edge.axis)
    l.next=candidates.sort((a,b)=>score(a)-score(b))[0]
  }
  const loops=[]
  for(const start of links){
    if(start.used)continue
    let l=start
    const loop=[]
    do{
      if(l.used)throw Error('Ambiguous roof node at '+t)
      l.used=true
      const a=l.edge,b=l.next.edge
      if(Math.abs(cross(a.axis,b.axis))>eps)loop.push(a)
      else if(dot(a.axis,b.axis)<0||Math.abs(1/a.pitch-1/b.pitch)>eps||Math.max(a.start,t)!==Math.max(b.start,t))
        throw Error('Incompatible collinear pitches at '+t)
      l=l.next
    }while(l!==start)
    if(loop.length>=3)loops.push(loop)
  }
  return loops
}

// One simple perimeter. Edges[i] describes plan[i] to plan[i+1].
// An infinite pitch is a stationary gable or party wall. The optional
// vertical closure faces are kept separate from the slate polygons.
export function roofSkeleton(plan,{y=0,pitch=.7,edges=[]}={}){
  const size=area(plan)
  if(plan.length<3||!Number.isFinite(size)||Math.abs(size)<eps||edges.length>plan.length)
    throw Error('Invalid roof perimeter')
  const lines=plan.map((p,i)=>{
    const a=size<0?p:next(plan,i),b=size<0?next(plan,i):p
    const d=sub(b,a),span=length(d),axis=d.map(x=>x/span),normal=[axis[1],-axis[0]]
    const {eaves:start=y,pitch:r=pitch}=edges[i]??{}
    if(!(span>eps&&r>0&&Number.isFinite(start)))throw Error('Invalid roof edge '+i)
    const origin=dot(normal,a)
    return {i,axis,normal,start,pitch:r,offset:t=>origin+Math.max(0,t-start)/r,
      speed:t=>t+eps<start?0:1/r}
  })
  if(size>0)lines.reverse()
  const faces=[],walls=[],events=[],arcs=[]
  const queue=[{lines,t:Math.min(...lines.map(l=>l.start))}]
  while(queue.length){
    const {lines,t}=queue.pop()
    const {vertices,dt}=advance(lines,t)
    const top=t+dt,ends=vertices.map(v=>v.at(dt))
    const xyz=([x,z],h)=>[x,h,z]
    for(const [i,l] of lines.entries()){
      const p=vertices[i].p,q=next(vertices,i).p,a=ends[i],b=next(ends,i)
      const points=[xyz(p,t),xyz(q,t),xyz(b,top)]
      if(length(sub(a,b))>=eps)points.push(xyz(a,top))
      const moving=l.speed(t)>0,previous=lines.at(i-1)
      const target=moving?faces:walls
      target.push({points,edge:l.i})
      if(moving&&previous.speed(t)>0){
        const valley=vertices[i].reflex
        arcs.push({a:xyz(p,t),b:xyz(a,top),kind:valley?'valley':'hip',valley,edges:[previous.i,l.i]})
      }
    }
    const loops=contours(ends,lines,top,arcs)
    events.push({y:top,remaining:loops.map(loop=>loop.map(l=>l.i))})
    for(const lines of loops)queue.push({lines,t:top})
  }
  const covered=faces.reduce((sum,f)=>sum+Math.abs(area(f.points.map(([x,,z])=>[x,z]))),0)
  if(Math.abs(covered-Math.abs(size))>eps*Math.max(1,covered))
    throw Error('Incomplete roof coverage')
  events.sort((a,b)=>a.y-b.y)
  return {faces,walls,events,arcs}
}
