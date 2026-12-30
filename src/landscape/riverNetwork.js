// Survey metres, east and south. Looking downstream, positive offsets
// are on the left bank. Water levels and bed ordinates share the datum
// used by the rest of the city (64 m OD = 0).
const clamp=t=>Math.max(0,Math.min(1,t))
const mix=(a,b,t)=>a+(b-a)*t

function stations(points){
  let station=0
  return points.map(([a,b],i)=>{
    if(i){
      const [x,z]=points[i-1],length=Math.hypot(a-x,b-z)
      if(!(length>0))throw Error('Empty channel segment at '+[a,b])
      station+=length
    }
    return {a,b,station}
  })
}

function segmentsOf(sections){
  return sections.slice(1).map((e,i)=>{
    const s=sections[i],length=e.station-s.station
    return {s,e,length,dx:(e.a-s.a)/length,dz:(e.b-s.b)/length,slope:(s.y-e.y)/length}
  })
}

function nearestLevel(segments){
  return (b,a)=>{
    let best=Infinity,y
    for(const {s,length,dx,dz,slope} of segments){
      const x=a-s.a,z=b-s.b,t=length*clamp((x*dx+z*dz)/length)
      const d=(x-t*dx)**2+(z-t*dz)**2
      if(d<best){best=d;y=s.y-slope*t}
    }
    return y
  }
}

// Short surveyed feeders with only two known water levels use the
// same longitudinal interpolation as a reach between two controls.
export function riverGrade(points,head,tail){
  const rows=stations(points),length=rows.at(-1).station
  if(!length||!(head>=tail))throw Error('Invalid downstream grade at '+points[0])
  for(const row of rows)row.y=mix(head,tail,row.station/length)
  return nearestLevel(segmentsOf(rows))
}

// A wall owns just its surveyed side. The two faces meet along the
// coping with separate normals. Break the strip between vertices 1 and 2.
export function retainingBank(from,to,{crest,toe,width}){
  if(!(crest>toe&&width>0&&Math.hypot(to[0]-from[0],to[1]-from[1])>0))
    throw Error('Invalid retaining bank at '+from)
  return {type:'wall',from,to,crest,toe,width}
}

export function wallSection({from,to,crest,toe,width},t,side){
  const x=mix(from[0],to[0],t),z=mix(from[1],to[1],t)
  const u=to[0]-from[0],v=to[1]-from[1],k=side*width/Math.hypot(u,v)
  return {x,z,firm:true,breaks:[2],points:[
    [x,z,toe,0,0,0],[x,z,crest,0,0,0],
    [x,z,crest,0,0,0],[x+v*k,z-u*k,crest,width,0,0]
  ]}
}

// A plumb line can cross both the turf and the recess beneath it.
// Resolve the highest contact on the very same diagonal used by the mesh.
export function sectionContact(prev,row,side,east,south){
  let sample
  function triangle(p,q,r,y,Y){
    const u=q[0]-p[0],v=q[1]-p[1],x=r[0]-p[0],z=r[1]-p[1]
    const area=u*z-v*x
    if(Math.abs(area)<1e-8)return
    const s=((east-p[0])*z-(south-p[1])*x)/area,t=((south-p[1])*u-(east-p[0])*v)/area
    if(s< -1e-7||t< -1e-7||s+t>1.0000001)return
    const at=i=>p[i]+s*(q[i]-p[i])+t*(r[i]-p[i])
    const height=at(2)
    if(sample&&sample.height>=height)return
    const water=mix(y,Y,t)
    sample={height,water,side,distance:at(3),gravel:at(4),turf:at(5),
      moisture:clamp(1-(height-water)/.44),firm:!!row.firm,tread:0}
  }
  const l=prev.points,r=row.points
  for(let j=1;j<l.length;j++){
    if(row.breaks?.includes(j))continue
    triangle(l[j-1],l[j],r[j-1],prev.y,row.y)
    triangle(r[j-1],r[j],l[j],row.y,prev.y)
  }
  return sample
}

function stationAt(sections,[a,b]){
  const index=sections.findIndex(s=>s.a===a&&s.b===b)
  if(index<0)throw Error('Missing river station at '+[a,b])
  return index
}

function retainingSpans(sections,segments,side,bank){
  if(!bank)return
  for(const span of Array.isArray(bank)?bank:[bank]){
    const start=span.start?stationAt(sections,span.start):0
    const end=span.end?stationAt(sections,span.end):segments.length
    if(start>=end||span.type!=='wall')throw Error('Invalid '+side+' bank at '+span.from)
    const origin=sections[start].station,length=sections[end].station-origin
    for(let i=start;i<end;i++){
      const segment=segments[i]
      if(segment[side])throw Error('Overlapping '+side+' bank at '+span.from)
      const point=s=>{
        const t=(s.station-origin)/length
        return span.from.map((x,k)=>mix(x,span.to[k],t))
      }
      segment[side]={...span,from:point(segment.s),to:point(segment.e)}
    }
  }
}

// A control is a node id and the discharge (m³/s) leaving that node
// along this line. Interior controls without a discharge keep the flow.
// The stage override changes the water surface alone. A survey row may
// fix either bank offset and/or a bed ordinate in its fourth field.
function reachOf({id,points,width,controls,banks},nodes,links){
  const sections=stations(points)
  const knots=controls.map(([name,q])=>{
    const node=nodes[name]
    if(!node)throw Error('Unknown river node '+name)
    const i=stationAt(sections,node.at)
    sections[i].node=name
    return {i,node,q}
  })
  if(knots.length<2||knots[0].i!==0||knots.at(-1).i!==sections.length-1)
    throw Error('Missing endpoint on '+id)
  let q
  for(let k=1;k<knots.length;k++){
    const u=knots[k-1],v=knots[k]
    const first=sections[u.i].station,last=sections[v.i].station
    q=u.q??q
    if(last<=first)throw Error('Reversed stations on '+id)
    links.push({reach:id,from:u.node.id,to:v.node.id,q})
    for(let i=u.i;i<=v.i;i++){
      const s=sections[i],t=(s.station-first)/(last-first)
      s.reference=mix(u.node.reference,v.node.reference,t)
      s.y=mix(u.node.y,v.node.y,t)
      s.q=q
    }
  }
  const segments=segmentsOf(sections)
  for(const segment of segments)segment.reach=id
  retainingSpans(sections,segments,'left',banks?.left)
  retainingSpans(sections,segments,'right',banks?.right)
  for(let i=0;i<sections.length;i++){
    const s=sections[i],u=segments[Math.max(0,i-1)],v=segments[Math.min(i,segments.length-1)]
    const norm=Math.hypot(u.dx+v.dx,u.dz+v.dz)
    if(!norm)throw Error('Reversed tangent on '+id)
    s.dx=(u.dx+v.dx)/norm
    s.dz=(u.dz+v.dz)/norm
    s.mitre=1/Math.max(.72,norm*.5)
    s.bend=u.dx*v.dz-u.dz*v.dx
    const [,,w=width,fix]=points[i]
    s.left=fix?.left??w*.5
    s.right=fix?.right??w*.5
    s.width=s.left+s.right
    s.survey=fix
    // Infer the unmeasured bed from the reference gradient once.
    // A changing pool must never drag the underlying rock up or down.
    const slope=Math.max((u.s.reference-u.e.reference)/u.length,(v.s.reference-v.e.reference)/v.length)
    s.bed=fix?.bed??s.reference-(.28+.062*s.width)/Math.sqrt(1+Math.min(3,42*slope))
    if(!(s.left>0&&s.right>0&&s.bed<s.reference))throw Error('Invalid section on '+id+' at '+[s.a,s.b])
    s.depth=Math.max(0,s.y-s.bed)
    s.speed=s.depth?Math.min(2.5,s.q/(.72*s.width*s.depth)):0
    s.turbulence=clamp(9*Math.max(u.slope,v.slope)+.21*Math.abs(s.bend)+.18*s.speed)
  }
  return {id,points,width,sections,segments,level:nearestLevel(segments)}
}

// Named junctions share stage and conserve discharge. A covered wheel
// passage carries flow between open reaches without cutting the island.
export function compileRiverNetwork({nodes:controls,reaches:plans,passages=[],evidence},stage={}){
  const nodes=Object.fromEntries(Object.entries(controls).map(([id,node])=>[
    id,{...node,id,y:stage[id]??node.reference,incoming:[],outgoing:[]}
  ]))
  const links=[],reaches=new Map()
  for(const plan of plans){
    if(reaches.has(plan.id))throw Error('Repeated river reach '+plan.id)
    reaches.set(plan.id,reachOf(plan,nodes,links))
  }
  links.push(...passages)
  for(const link of links){
    const {from,to,q}=link,a=nodes[from],b=nodes[to]
    if(!a||!b||!(q>0&&a.reference>=b.reference&&a.y>=b.y))
      throw Error('Invalid downstream profile from '+from+' to '+to)
    a.outgoing.push(link)
    b.incoming.push(link)
  }
  for(const node of Object.values(nodes)){
    const flow=list=>list.reduce((q,link)=>q+link.q,0)
    if(Math.abs(flow(node.incoming)+(node.inflow??0)-flow(node.outgoing))>1e-8)
      throw Error('Unbalanced discharge at '+node.id)
  }
  return {nodes,links,reaches,evidence}
}
