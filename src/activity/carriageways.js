import {streets} from '../survey/plan.js'
import {world} from '../survey/southRoads.js'
import {mitres} from '../survey/streetProfile.js'
import {corners} from './cabRoads.js'
import {circuit,path} from './routes.js'
import {atRank} from './vehicleSpacing.js'
import {broadShelter} from '../survey/castleSurvey.js'

const {min,max,hypot}=Math
const fraction=x=>x-Math.floor(x)

// Preserve the cross-section when a round follows parts of several streets.
export function centreline(line){
  // Only the through services need this lookup, at population time.
  // At a shared point the last surveyed width takes precedence.
  const widths=new Map()
  for(const p of line)widths.set(p,undefined)
  for(const [points,width,,sections] of streets)for(let i=0;i<points.length;i++){
    if(widths.has(points[i]))widths.set(points[i],sections?.[i].width??width)
  }
  return corners(line.map(p=>{
    const [x,z]=world(...p)
    return {x,z,width:widths.get(p)}
  }))
}

// Work out the drivable strips once for the whole service. A tree, rank
// or island may have usable carriageway on BOTH sides. Keep the ends of
// the round and the inside of tight turns close to the centre.
function corridor(line,clear,survey){
  const normals=mitres(line),sections=[]
  const narrow=[[],[]]
  let distance=0
  for(let i=1;i<line.length;i++){
    const [a,b,w]=line[i-1],[x,z,width]=line[i]
    const [p,q]=normals[i-1],[r1,r2]=normals[i]
    const length=hypot(x-a,z-b)
    const widest=max(w,width)
    const n=max(1,Math.ceil(length/(widest>12?.68:widest>7.5?3:12)))
    for(let j=i===1?0:1;j<=n;j++){
      const t=j/n,X=a+t*(x-a),Z=b+t*(z-b)
      // Follow both mitres all the way around a bend. Switching back
      // to a segment normal mid-curve can fold a wide inside line back.
      const u=p+t*(r1-p),v=q+t*(r2-q)
      const r=(w+t*(width-w))/2
      // A snapped junction can be a metre off the measured crown.
      // Leave breathing room for through traffic where the width allows.
      // The chauffeur also uses single-track country lanes. Ease
      // towards the crown when there isn't room for two full lanes.
      const outer=r<2.4?max(0,r-1.08):max(1.32,r-1.55)
      const inner=atRank(X,Z)?broadShelter.lane:min(2,max(1.4,r*.42))
      // Renewed rounds often follow the same wide street, then branch
      // at a different junction. Reuse only exact cross-sections, before
      // the route-specific steering limits replace either side below.
      const row=r>6&&survey?.rows.get(X)
      const reuse=row&&row.z===Z&&row.u===u&&row.v===v&&row.r===r
      let spaces=r<=6?narrow:reuse?row.spaces.slice():[[],[]]
      // A fitted kerb can cut inside the nominal section (notably
      // outside H. Samuel). Keep the outside wheel on the road before
      // a driver even considers whether there's room to pull out.
      if(r<=6&&outer>inner)for(const k of [-1,1]){
        let hi=outer
        while(hi>inner&&!clear(X+k*u*(hi+1.2),Z+k*v*(hi+1.2)))hi-=.25
        if(hi===outer)continue
        if(spaces===narrow)spaces=[[],[]]
        spaces[k===1?0:1].push([inner,max(inner,hi)])
      }
      if(!reuse&&r>6){
        const centre=clear(X,Z)
        for(const k of [-1,1]){
          const gaps=spaces[k===1?0:1]
          let start=centre?inner:1.5
          for(let d=.5;d<=outer+1.3;d+=.5){
            if(clear(X+k*u*d,Z+k*v*d))continue
            if(d-1.5>=start)gaps.push([start,d-1.5])
            start=d+1.5
          }
          if(start<=outer)gaps.push([start,outer])
        }
        if(survey?.record)survey.rows.set(X,{z:Z,u,v,r,spaces:spaces.slice()})
      }
      sections.push({x:X,z:Z,u,v,at:distance+t*length,inner,outer,spaces})
    }
    distance+=length
  }
  // Work back from the exit. An apparently clear gap beside a tree
  // may close before there is room to steer out on the other side.
  for(let i=sections.length-2;i>=0;i--){
    const a=sections[i],b=sections[i+1],reach=.31*(b.at-a.at)
    for(let side=0;side<2;side++){
      if(!a.spaces[side].length)continue
      const gaps=[]
      const next=b.spaces[side].length?b.spaces[side]:[[min(b.inner,b.outer),b.outer]]
      for(const [lo,hi] of a.spaces[side])for(const [l,h] of next){
        const x=max(lo,l-reach),y=min(hi,h+reach)
        if(x>y)continue
        if(gaps.length&&gaps.at(-1)[1]>=x)gaps.at(-1)[1]=y
        else gaps.push([x,y])
      }
      if(gaps.length)a.spaces[side]=gaps
    }
  }
  return sections
}

function side(sections,k,seed,points,origin,destination){
  const last=sections.at(-1).at
  function approach(p,{x,z,u,v}){
    return p?k*((p.x-x)*u+(p.z-z)*v):1.85
  }
  const start=approach(origin,sections[0]),end=approach(destination,sections.at(-1))
  const preference=fraction(seed*.61803399+k*.21)
  // Drivers choose a side of each obstruction and start easing over
  // before a narrowing. A faster cab can still pass on the open side.
  const n=sections.length,offsets=new Float64Array(n),low=new Float64Array(n),high=new Float64Array(n)
  let shift=start,previous=0
  for(let i=0;i<n;i++){
    const {at,inner,outer,spaces}=sections[i]
    const spread=min(.96,max(.035,preference+.13*Math.sin(at/45+seed)))
    const target=inner+spread*(outer-inner)
    const depart=.26*at,arrive=.26*(last-at)
    const aim=max(start-depart,end-arrive,min(target,start+depart,end+arrive))
    const reach=.31*(at-previous)
    previous=at
    let best=Infinity,left=min(inner,outer),right=outer,d=max(left,min(outer,aim))
    for(const [lo,hi] of spaces[k===1?0:1]){
      const q=max(lo,min(hi,aim)),cost=Math.abs(q-aim)+10*max(0,Math.abs(q-shift)-reach)
      if(cost<best){best=cost;d=q;left=lo;right=hi}
    }
    offsets[i]=shift=d
    low[i]=left;high[i]=right
  }
  // Propagate a pinch in both directions, limiting the steering angle.
  for(const step of [1,-1]){
    for(let i=step>0?1:offsets.length-2;i>=0&&i<offsets.length;i+=step){
      const j=i-step,reach=.31*Math.abs(sections[i].at-sections[j].at)
      low[i]=min(high[i],max(low[i],low[j]-reach))
      high[i]=max(low[i],min(high[i],high[j]+reach))
      offsets[i]=max(low[i],min(high[i],offsets[i]))
    }
  }
  // Soften the entry and exit without smoothing back through the tree.
  for(let pass=0;pass<5;pass++)for(let i=1;i<offsets.length-1;i++){
    const d=(offsets[i-1]+2*offsets[i]+offsets[i+1])/4
    offsets[i]=max(low[i],min(high[i],d))
  }
  for(let i=0;i<n;i++){
    const {x,z,u,v}=sections[i],p=points[i]??=[]
    p[0]=x+k*offsets[i]*u
    p[1]=z+k*offsets[i]*v
  }
  return points
}

export function drivingLine(line,clear,origin,destination,seed){
  return side(corridor(line,clear),-1,seed,[],origin,destination)
}

export function round(line,clear,survey){
  // Once path has packed the steering samples, use the same point pairs
  // for the next driver on this service.
  const sections=corridor(line,clear,survey),out=[],back=[]
  return seed=>path(circuit(side(sections,-1,seed,out),side(sections,1,seed,back).reverse()))
}

// Start district traffic along the connected cab graph, weighted by
// street length. Pick fresh turns at junctions and prefer unserved roads.
// Return along the other side, so cul-de-sacs can have deliveries too.
export function neighbourhoods(edges,clear,add){
  const [x,z]=world(333,323)
  const use=new Map()
  // Some surveyed centre lines pass through a wall or a private drive.
  // Check both directions before sending regular traffic down a narrow
  // street. Wide streets have their own continuous clearance survey.
  const eligible=new Map()
  function open(edge){
    if(eligible.has(edge))return eligible.get(edge)
    const {a,b,length,first,last}=edge
    const u=(b.x-a.x)/length,v=(b.z-a.z)/length
    const steps=Math.ceil(length/3)
    let blocked=0
    for(let i=0;i<steps;i++){
      const t=(i+.5)/steps,w=first+t*(last-first)
      if(w>12)continue
      const x=a.x+u*t*length,z=a.z+v*t*length,d=min(1.7,max(1.32,w/2-1.55))
      if(clear(x+v*d,z-u*d)&&clear(x-v*d,z+u*d))blocked=0
      else if(++blocked>=2)break
    }
    const passable=blocked<2
    eligible.set(edge,passable)
    return passable
  }
  let seed=1897
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  function course(first,reverse){
    let edge=first,a=reverse?edge.b:edge.a
    const route=[{x:a.x,z:a.z,width:reverse?edge.last:edge.first}]
    const reach=370+random()*480
    for(let distance=0;;){
      const forward=edge.a===a,b=forward?edge.b:edge.a
      distance+=edge.length
      use.set(edge,(use.get(edge)??0)+1)
      const end={x:b.x,z:b.z,width:forward?edge.last:edge.first}
      route.push(end)
      let best=0,next
      if(distance<reach||distance<reach+100&&atRank(b.x,b.z))for(const link of b.links){
        if(link===edge||!open(link))continue
        const c=link.a===b?link.b:link.a
        const dot=((b.x-a.x)*(c.x-b.x)+(b.z-a.z)*(c.z-b.z))/(link.length*edge.length)
        if(dot<-.48)continue
        const score=(.6+dot)*(.4+random())/(1+(use.get(link)??0))
        if(score>best){best=score;next=link}
      }
      if(!next)break
      end.width=min(end.width,next.a===b?next.first:next.last)
      a=b;edge=next
    }
    // Turn before the end wall or crossing. Leave room for the horse.
    for(const [i,j] of [[0,1],[route.length-1,route.length-2]]){
      const p=route[i],q=route[j],t=min(.32,6/hypot(q.x-p.x,q.z-p.z))
      p.x+=(q.x-p.x)*t;p.z+=(q.z-p.z)*t
    }
    return corners(route)
  }
  let density=0
  for(const edge of edges){
    const {a,b,length}=edge,d=hypot((a.x+b.x)/2-x,(a.z+b.z)/2-z)
    if(d>4200)continue
    density+=length/(d<950?235:d<2200?410:810)
    if(density<1||length<19||atRank(a.x,a.z)||atRank(b.x,b.z)||!open(edge))continue
    density--
    const reverse=random()<.5
    const next=()=>course(edge,reverse)
    const line=next()
    if(line.length>=3)add(line,next,random(),edge,reverse)
  }
  return {seed,use,eligible}
}
