import {streets} from '../survey/plan.js'
import {stationMouth} from '../survey/canalSurvey.js'
import {broad,newWalk,world} from '../survey/southRoads.js'
import {spatialIndex} from '../core/spatial.js'

const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
const along=(a,b,t)=>({x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z)})
function project({x,z},{a,b}){
  const dx=b.x-a.x,dz=b.z-a.z
  return Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)))
}

// Most roads share survey vertices. A side street can also end at the
// kerb between two vertices. Split the through road there and at true
// crossroads (particularly the long straight streets off Cowley Road).
function network(){
  const index=spatialIndex(8),segments=[]
  function node(x,z){
    const match=index.at(x,z)?.find(p=>(x-p.x)**2+(z-p.z)**2<1.5**2)
    if(match)return match
    const p={x,z,links:[]}
    index.add(p,x-1.5,z-1.5,x+1.5,z+1.5)
    return p
  }
  // The station drive and Botley Road share a paved mouth east of the
  // retaining wall. A westbound cab turns across it before the two
  // surveyed centrelines meet at the acute, city-facing end.
  const stationTurn=[[stationMouth,[stationMouth[0],247.1]],6]
  for(const [line,maxWidth,,sections] of [...streets,stationTurn]){
    // Christ Church Meadow's two broad walks are pedestrian avenues.
    if(maxWidth<4.8||[broad,newWalk].some(([[u,v]])=>Math.hypot(u-line[0][0],v-line[0][1])<.1))continue
    let a=node(...world(...line[0]))
    for(let i=1;i<line.length;i++){
      const b=node(...world(...line[i]))
      if(a===b)continue
      const width=sections?Math.min(sections[i-1].width,sections[i].width):maxWidth
      if(width<4.8){a=b;continue}
      segments.push({a,b,width,first:sections?.[i-1].width??width,last:sections?.[i].width??width,points:[a,b],left:Math.min(a.x,b.x),right:Math.max(a.x,b.x),
        top:Math.min(a.z,b.z),bottom:Math.max(a.z,b.z)})
      a=b
    }
  }
  function join(p,road){
    const t=project(p,road)
    if(t>0&&t<1&&distance(p,along(road.a,road.b,t))<2.5)road.points.push(p)
  }
  segments.sort((a,b)=>a.left-b.left)
  for(let i=0;i<segments.length;i++){
    const r=segments[i],{a,b}=r
    for(let j=i+1;j<segments.length;j++){
      const s=segments[j],{a:c,b:d}=s
      if(s.left>r.right+2.5)break
      if(s.top>r.bottom+2.5||r.top>s.bottom+2.5||a===c||a===d||b===c||b===d)continue
      const dx=b.x-a.x,dz=b.z-a.z,u=d.x-c.x,v=d.z-c.z,det=dx*v-dz*u
      if(Math.abs(det)>.001){
        const t=((c.x-a.x)*v-(c.z-a.z)*u)/det,f=((c.x-a.x)*dz-(c.z-a.z)*dx)/det
        if(t>0&&t<1&&f>0&&f<1){
          const p=node(a.x+t*dx,a.z+t*dz)
          r.points.push(p)
          s.points.push(p)
          continue
        }
      }
      join(a,s);join(b,s);join(c,r);join(d,r)
    }
  }
  for(const road of segments){
    const {points,width}=road
    points.sort((p,q)=>project(p,road)-project(q,road))
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i]
      if(a===b||a.links.some(e=>e.a===b||e.b===b))continue
      const length=distance(a,b)
      const at=p=>road.first+(road.last-road.first)*project(p,road)
      const edge={a,b,width,first:at(a),last:at(b),length,cost:length*Math.max(1,7/width)}
      a.links.push(edge)
      b.links.push(edge)
    }
  }
  // Isolated village roads and drives must never be offered as stops.
  const reached=new Set([node(...world(333,323))]),edges=[]
  for(const p of reached)for(const edge of p.links){
    if(edge.a===p)edges.push(edge)
    reached.add(edge.a)
    reached.add(edge.b)
  }
  return edges
}

// Round a turn within the available carriageway. Limit the tangent
// lengths on short streets so adjacent turns cannot double back.
export function corners(route){
  // Some junctions such as Carfax have a short link between surveys.
  // Treat it as part of one turn so the inner lane cannot fold back.
  const points=[route[0]]
  function straight(a,b,c){
    return (b.x-a.x)*(c.x-b.x)+(b.z-a.z)*(c.z-b.z)>.94*distance(a,b)*distance(b,c)
  }
  for(let i=1;i<route.length-1;i++){
    const p=route[i],a=points.at(-1),b=route[i+1]
    if(distance(p,route.at(-1))<=4.5)continue
    // At the station mouth a short link meets a right-angle turn.
    // Keep the corner from either approach, trimming the straight leg
    // instead. Otherwise the two drivers turn about different centres.
    if(distance(p,a)<=4.5){
      const before=points.at(-2)
      if(before&&!straight(before,a,p))continue
      if(!straight(a,p,b)){
        if(!before)continue
        points.pop()
      }
    }
    points.push(p)
  }
  points.push(route.at(-1))
  const out=[]
  for(let i=0;i<points.length;i++){
    const b=points[i],a=points[i-1],c=points[i+1]
    if(!a||!c){out.push([b.x,b.z,b.width]);continue}
    const dx=b.x-a.x,dz=b.z-a.z,u=c.x-b.x,v=c.z-b.z
    const heading=Math.atan2(dz,dx),turn=Math.atan2(dx*v-dz*u,dx*u+dz*v)
    if(Math.abs(turn)<.14){
      out.push([b.x,b.z,b.width])
      continue
    }
    const d=distance(a,b),trim=Math.min(8,b.width*.83,d*.45,distance(b,c)*.45)
    const entry=along(b,a,trim/d),radius=trim/Math.tan(turn/2)
    const x=entry.x-radius*dz/d,z=entry.z+radius*dx/d
    // On an inside turn leave the cab room to track the arc. The
    // usable width here is smaller than the distance between kerbs.
    const width=Math.min(b.width,3+Math.abs(radius))
    const steps=Math.max(2,Math.ceil(Math.abs(turn)/.3))
    for(let j=0;j<=steps;j++){
      const angle=heading+turn*j/steps
      out.push([x+radius*Math.sin(angle),z-radius*Math.cos(angle),width])
    }
  }
  return out
}

// Compare delay in metres, with the same allowance for a stationary
// line when pricing a new journey and when reconsidering a round.
// A brief stop for a crossing costs less than a detour round the block.
export function queueDelay(c){
  const wait=Math.max(0,(c.held??0)-6)
  return 40*(1-c.pace/2.8)**2+Math.min(150,wait*3)
}

export function cabRoads(){
  const edges=network()
  // Include the mouths of side streets, even when the approaching
  // horse is following the straight arm of a junction.
  const junctions=spatialIndex(16)
  for(const edge of edges)for(const p of [edge.a,edge.b]){
    if(p.links.length<3||p.links[0]!==edge)continue
    const r=3+Math.max(...p.links.map(e=>e.a===p?e.first:e.last))/2
    junctions.add({x:p.x,z:p.z,r},p.x-r,p.z-r,p.x+r,p.z+r)
  }
  function junction(x,z){
    const near=junctions.at(x,z)
    if(near)for(const p of near)if((p.x-x)**2+(p.z-z)**2<p.r*p.r)return true
    return false
  }
  // Include the pavement up to three metres beyond either kerb.
  const pickups=spatialIndex(16)
  edges.forEach(({a,b,first,last},i)=>{
    const reach=Math.max(first,last)/2+3
    pickups.add(i,Math.min(a.x,b.x)-reach,Math.min(a.z,b.z)-reach,
      Math.max(a.x,b.x)+reach,Math.max(a.z,b.z)+reach)
  })
  function nearest(x,z,pickup=false){
    let best=Infinity,stop
    for(const edge of pickup?pickups.at(x,z)??[]:edges.keys()){
      const r=edges[edge],{a,b}=r,t=project({x,z},r),width=r.first+(r.last-r.first)*t
      const u=a.x+t*(b.x-a.x),v=a.z+t*(b.z-a.z),d=(u-x)**2+(v-z)**2
      // On a broad avenue a distant side-street centreline may be
      // nearer than the crown of the road we are actually standing on.
      const gap=Math.sqrt(d)-width/2
      const score=Math.max(0,gap)+.01*Math.sqrt(d)
      if(score>=best||pickup&&gap>3)continue
      best=score
      stop={x:u,z:v,edge,width,heading:Math.atan2(b.x-a.x,b.z-a.z)}
    }
    return stop
  }

  // Price queues in equivalent metres of unobstructed travel. A team at a
  // walking pace adds a small delay; a stopped line can justify another street.
  function delays(carts,driver){
    const queues=new Map()
    for(const c of carts){
      if(!c.body||c===driver||c.parked||c.away||c.pace>=2.8)continue
      const {x,z,u,v}=c.body,p=nearest(x,z,true)
      if(!p||distance(p,c.body)>p.width/2)continue
      const along=u*Math.sin(p.heading)+v*Math.cos(p.heading)
      if(Math.abs(along)<.7)continue
      const edge=edges[p.edge]
      if(!queues.has(edge))queues.set(edge,[])
      queues.get(edge).push({at:project(p,edge),forward:along>0,delay:4+queueDelay(c)})
    }
    return queues
  }

  // Dijkstra from the projected pickup to the projected destination.
  // Partial first and last edges allow both directions without detours
  // to a junction. Prefer the wider carriageways on longer journeys.
  function trip(from,to,carts,driver){
    const queues=delays(carts,driver)
    const start=edges[from.edge],end=edges[to.edge]
    const queue=new Set(),cost=new Map(),prev=new Map()
    function visit(p,q,edge){
      const a=p===edge.a?0:p===edge.b?1:project(p,edge)
      const b=q===edge.a?0:q===edge.b?1:project(q,edge)
      let next=(cost.get(p)??0)+Math.abs(b-a)*edge.cost
      if(queues.has(edge))for(const team of queues.get(edge)){
        if(team.forward===(b>a)&&team.at>=Math.min(a,b)&&team.at<=Math.max(a,b))next+=team.delay
      }
      if(next>=(cost.get(q)??Infinity))return
      cost.set(q,next)
      prev.set(q,{p,first:edge.first+(edge.last-edge.first)*a,last:edge.first+(edge.last-edge.first)*b})
      queue.add(q)
    }
    if(start===end)visit(from,to,start)
    for(const q of [start.a,start.b])visit(from,q,start)
    while(queue.size){
      let p
      for(const q of queue)if(!p||cost.get(q)<cost.get(p))p=q
      if(p===to)break
      queue.delete(p)
      if(p===end.a||p===end.b)visit(p,to,end)
      for(const e of p.links)visit(p,p===e.a?e.b:e.a,e)
    }
    const points=[to]
    let q=to
    while(q!==from){
      const {p,first}=prev.get(q)
      if(p!==from&&distance(p,to)>.2&&distance(p,from)>.2)
        points.push({x:p.x,z:p.z,width:Math.min(first,prev.get(p).last)})
      q=p
    }
    points.push(from)
    return corners(points.reverse())
  }
  return {nearest,trip,edges,junction}
}
