import {streets,roadSurfaces} from '../survey/plan.js'
import {gilesAvenue} from '../survey/gilesSurvey.js'
import {gilesDrives} from './gilesDrives.js'
import {stationMouth} from '../survey/canalSurvey.js'
import {broad,newWalk,bankWalk,world} from '../survey/southRoads.js'
import {spatialIndex} from '../core/spatial.js'

const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
const walks=new Set([broad,newWalk,bankWalk])
// Witney's High Street and Bridge Street stop at the two abutments.
// The 30 m span between them has its own kerbs and surface in
// witneyBridgeLevels, so only the route crosses the gap in road paint.
const witneyBridge=[[[-15245.25,-3677.55],[-15227.95,-3702.05]],7.8]
const along=(a,b,t)=>({x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z)})
function project({x,z},{a,b}){
  const dx=b.x-a.x,dz=b.z-a.z
  return Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)))
}

// Most roads share survey vertices. A side street can also end at the
// kerb between two vertices. Split the through road there and at true
// crossroads (particularly the long straight streets off Cowley Road).
function network(local){
  const index=spatialIndex(8),segments=[]
  const drives=gilesDrives()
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
  const lines=streets.slice(0,local?roadSurfaces.length:streets.length)
  lines.splice(lines.indexOf(gilesAvenue),1,...drives)
  if(local)lines.push(witneyBridge)
  for(const road of [...lines,stationTurn]){
    const [line,maxWidth,,sections]=road
    const minimum=drives.includes(road)?2.9:local?3.3:4.8
    if(maxWidth<minimum||walks.has(line))continue
    let a=node(...world(...line[0]))
    for(let i=1;i<line.length;i++){
      const b=node(...world(...line[i]))
      if(a===b)continue
      const width=sections?Math.min(sections[i-1].width,sections[i].width):maxWidth
      if(width<minimum){a=b;continue}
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
  const edges=[]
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
      if(local)edges.push(edge)
    }
  }
  if(local)return edges
  // A hired cab must be able to reach the stop from Oxford.
  const reached=new Set([node(...world(333,323))])
  for(const p of reached)for(const edge of p.links){
    if(edge.a===p)edges.push(edge)
    reached.add(edge.a)
    reached.add(edge.b)
  }
  return edges
}

export function motorRoads(){
  return {edges:network(true)}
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

export function cabRoads(){
  const edges=network(false)
  function nearest(x,z){
    let best=Infinity,stop
    for(const edge of edges.keys()){
      const r=edges[edge],{a,b}=r,t=project({x,z},r),width=r.first+(r.last-r.first)*t
      const u=a.x+t*(b.x-a.x),v=a.z+t*(b.z-a.z),d=(u-x)**2+(v-z)**2
      // On a broad avenue a distant side-street centreline may be
      // nearer than the crown of the road we are actually standing on.
      const gap=Math.sqrt(d)-width/2
      const score=Math.max(0,gap)+.01*Math.sqrt(d)
      if(score>=best)continue
      best=score
      stop={x:u,z:v,edge,width,heading:Math.atan2(b.x-a.x,b.z-a.z)}
    }
    return stop
  }

  // Dijkstra from the projected pickup to the projected destination.
  // Partial first and last edges allow both directions without detours
  // to a junction. Prefer the wider carriageways on longer journeys.
  function trip(from,to){
    const start=edges[from.edge],end=edges[to.edge]
    const queue=new Set(),cost=new Map(),prev=new Map()
    function visit(p,q,edge){
      const a=p===edge.a?0:p===edge.b?1:project(p,edge)
      const b=q===edge.a?0:q===edge.b?1:project(q,edge)
      const next=(cost.get(p)??0)+Math.abs(b-a)*edge.cost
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
  return {nearest,trip,edges}
}
