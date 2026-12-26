// Inspect geometry emitted by the chosen device. No second survey,
// production instrumentation or draw pass. All distances are survey m.
import {Box3,Vector3,Triangle,Ray} from 'three'
import {pieces,address,inside,selected,mm,metres} from './oxmembers.js'
export {inventory} from './oxmembers.js'

const tolerance=.002
const rigid=o=>o.label.stack||['BoxGeometry','CylinderGeometry','SphereGeometry'].includes(o.shape)||o.profile==='gable'

// Spatial splits only reject pairs. An overlap in plan cannot establish
// that a chimney meets a sloping roof or a finial bears on its shaft.
function tree(objects){
  const bounds=new Box3()
  for(const o of objects)bounds.union(o.bounds)
  if(objects.length<=12)return {bounds,objects}
  const d=bounds.getSize(new Vector3())
  const axis=d.x>d.z?(d.x>d.y?'x':'y'):(d.z>d.y?'z':'y')
  objects.sort((a,b)=>a.centre[axis]-b.centre[axis])
  const mid=objects.length>>1
  return {bounds,left:tree(objects.slice(0,mid)),right:tree(objects.slice(mid))}
}
function visit(node,area,fn){
  if(!node.bounds.intersectsBox(area))return false
  if(node.objects)return node.objects.some(o=>o.bounds.intersectsBox(area)&&fn(o))
  return visit(node.left,area,fn)||visit(node.right,area,fn)
}
function triangles(o,fn){
  const t=new Triangle()
  for(let j=o.start;j<o.end;j+=3){
    o.point(j,t.a);o.point(j+1,t.b);o.point(j+2,t.c)
    if(fn(t))return true
  }
  return false
}

function boxContact(box,other){
  if(!box.local){
    const size=new Vector3().setFromMatrixScale(box.pose)
    const r=new Vector3(tolerance/size.x,tolerance/size.y,tolerance/size.z).addScalar(.5)
    box.local=new Box3(r.clone().negate(),r)
    box.inverse=box.pose.clone().invert()
  }
  return triangles(other,t=>{
    t.a.applyMatrix4(box.inverse)
    t.b.applyMatrix4(box.inverse)
    t.c.applyMatrix4(box.inverse)
    return box.local.intersectsTriangle(t)
  })
}

// Face axes, edge pairs, then in-plane axes for coplanar triangles.
// Only needed for contacts without an oriented box on either side.
function triangleContact(t,u){
  function edges({a,b,c}){return [b.clone().sub(a),c.clone().sub(b),a.clone().sub(c)]}
  function separate(n){
    if(n.lengthSq()<1e-24)return false
    n.normalize()
    const a=t.a.dot(n),b=t.b.dot(n),c=t.c.dot(n),x=u.a.dot(n),y=u.b.dot(n),z=u.c.dot(n)
    return Math.min(a,b,c)>Math.max(x,y,z)+tolerance||Math.min(x,y,z)>Math.max(a,b,c)+tolerance
  }
  const n=t.getNormal(new Vector3()),m=u.getNormal(new Vector3())
  if(separate(n)||separate(m))return false
  const p=edges(t),q=edges(u),v=new Vector3()
  for(const e of p){
    if(separate(v.crossVectors(n,e)))return false
    for(const f of q)if(separate(v.crossVectors(e,f)))return false
  }
  return !q.some(e=>separate(v.crossVectors(m,e)))
}
function contact(a,b){
  // A terrain-following box bends with the terrain at its vertices.
  // Its undeformed matrix cannot be used as an inverse contact frame.
  const boxA=a.shape==='BoxGeometry'&&!a.followGround,boxB=b.shape==='BoxGeometry'&&!b.followGround
  if(boxA)return boxContact(a,b)||boxB&&boxContact(b,a)
  if(boxB)return boxContact(b,a)
  const area=new Box3(),bounds=new Box3()
  return triangles(a,t=>{
    area.setFromPoints([t.a,t.b,t.c]).expandByScalar(tolerance)
    if(!area.intersectsBox(b.bounds))return false
    return triangles(b,u=>bounds.setFromPoints([u.a,u.b,u.c]).intersectsBox(area)&&triangleContact(t,u))
  })
}

function root(o){
  if(o.link)o.link=root(o.link)
  return o.link??o
}
function connect(a,b){
  a=root(a);b=root(b)
  if(a===b)return
  if(a.weight<b.weight)[a,b]=[b,a]
  b.link=a
  a.weight+=b.weight
  a.seated||=b.seated
}

// Sample across the foot. Probe up first so the diagonal corners
// of a survey-aligned box never count as the soffit of a rotated beam.
function gapBelow(index,assembly,foot){
  const ray=new Ray(),hit=new Vector3()
  let gap=Infinity,seat,probe
  for(const x of [.25,.5,.75])for(const z of [.25,.5,.75]){
    ray.origin.lerpVectors(foot.min,foot.max,x)
    ray.origin.z=foot.min.z+z*(foot.max.z-foot.min.z)
    ray.origin.y=foot.min.y-.01
    ray.direction.set(0,1,0)
    const area=new Box3(ray.origin.clone(),ray.origin.clone())
    let bottom=Infinity
    area.max.y=foot.max.y
    visit(index,area,o=>{
      if(root(o)!==assembly)return
      triangles(o,({a,b,c})=>{
        if(ray.intersectTriangle(a,b,c,false,hit))bottom=Math.min(bottom,hit.y)
      })
    })
    if(!Number.isFinite(bottom))continue
    area.max.y=ray.origin.y=bottom
    area.min.y=bottom-4
    ray.direction.y=-1
    visit(index,area,o=>{
      if(root(o)===assembly||o.bounds.max.y<=bottom-gap)return
      triangles(o,({a,b,c})=>{
        if(ray.intersectTriangle(a,b,c,false,hit)&&bottom-hit.y<Math.min(gap,4)){
          gap=bottom-hit.y
          seat=o
          probe=ray.origin.toArray().map(metres)
        }
      })
    })
  }
  return seat?{below:seat.label,probe,gap_mm:mm(gap)}:{}
}

function attachments(objects,index,summary,findings){
  const parts=objects.filter(rigid)
  for(const [i,o] of parts.entries()){
    o.number=i
    o.weight=1
    o.seated=o.followGround?o.groundClearance<=.02:o.bounds.min.y<=(o.model?.datum??0)+.02
    o.area=o.bounds.clone().expandByScalar(tolerance)
  }
  // Resolve rigid chains first. A cap, a shaft and two pots can all
  // touch one another while the entire stack floats above its flashing.
  for(const a of parts)visit(index,a.area,b=>{
    if(b.number===undefined||b.number>=a.number)return
    const u=root(a),v=root(b)
    if(u===v||u.seated&&v.seated)return
    if(contact(a,b))connect(u,v)
  })
  // Relief, custom roof planes and joinery can close an apparent gap.
  // Test the local triangles, never the bounds of their shared batch.
  for(const a of parts)if(!root(a).seated&&visit(index,a.area,b=>
    b.number===undefined&&b.shape!=='Sign'&&contact(a,b)))root(a).seated=true

  const targets=parts.filter(o=>o.selected)
  summary.rigid=targets.length
  summary.stacks=new Set(targets.filter(o=>o.label.stack)
    .map(o=>[o.label.building,o.label.elevation,o.label.stack].join('/'))).size
  summary.detached=0
  const groups=new Map()
  for(const o of parts){
    const r=root(o)
    if(r.seated)continue
    const group=groups.get(r)??{bounds:new Box3(),members:[]}
    group.bounds.union(o.bounds)
    if(o.selected)group.members.push(o)
    groups.set(r,group)
  }
  for(const [r,{members,bounds}] of groups){
    if(!members.length)continue
    summary.detached+=members.length
    const size=bounds.getSize(new Vector3()),bottom=bounds.min.y
    const flue=members.some(o=>o.flue)
    const footing=members.reduce((a,b)=>a.bounds.min.y<=b.bounds.min.y?a:b)
    const stack=flue||members.some(o=>o.label.stack)||bottom>(footing.model?.datum??0)+(footing.model?.eaves??Infinity)-.25&&
      size.y>.38&&size.y>Math.max(size.x,size.z)*.67
    findings.push({...address(footing),kind:'attachment',reason:stack?
      'Check stack or roof fitting for missing support':'No contact with host',
      members:r.weight,flue,bottom:metres(bottom),span_mm:size.toArray().map(mm),
      ...gapBelow(index,r,bounds)})
  }
}

// Elevation-normal visibility of the actual glass. A rectangular backing
// sheet in a round fanlight also spans the solid spandrels, so accept
// only samples clear of the doorcase and its own glazing bars.
function glazing(index,models,id,detail,scope,summary,findings){
  const cols=41,rows=29
  summary.lights=0
  summary.unmeasured=0
  for(const model of models){
    if(id&&id!==model.id)continue
    for(const f of model.elevations)for(const part of [...f.parts,...f.openings]){
      if(detail&&!detail.assembly&&(detail.elevation!==f.id||detail.part!==part.id))continue
      if(!part.fanlight&&part.kind!=='fan')continue
      const w=part.width,h=part.fanHeight??part.height
      if(!(w>0&&h>0))continue
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw)
      const x=f.origin[0]+c*part.x,z=f.origin[1]-s*part.x
      if(!inside(scope,x,z))continue
      const y=f.datum+part.y+part.height/2-h
      const datum=part.z??0
      const glass=new Float64Array(cols*rows).fill(-Infinity)
      const frame=glass.slice(),front=glass.slice(),hits=[]
      const area=new Box3()
      for(const a of [-w/2,w/2])for(const b of [-.35,1.05])
        area.expandByPoint(new Vector3(x+a*c+(b+datum)*s,y,z-a*s+(b+datum)*c))
      area.max.y+=h
      function project(p){
        const dx=p.x-x,dz=p.z-z
        p.x=((dx*c-dz*s)/w+.5)*cols-.5
        p.y=(p.y-y)/h*rows-.5
        p.z=dx*s+dz*c-datum
      }
      visit(index,area,o=>{
        const own=!o.label.inferredPart&&o.label.building===model.id&&o.label.elevation===f.id&&o.label.part===part.id
        const pane=o.glass||part.fanlight&&o.shape==='BoxGeometry'&&
          o.centre.y>y&&o.centre.y<y+h
        if((!own&&o.glass)||o.shape==='Sign')return
        const depths=own?pane?glass:frame:front
        triangles(o,({a,b,c})=>{
          project(a);project(b);project(c)
          const l=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))),r=Math.min(cols-1,Math.max(a.x,b.x,c.x))
          const low=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y))),top=Math.min(rows-1,Math.max(a.y,b.y,c.y))
          if(l>r||low>top)return
          b.sub(a);c.sub(a)
          const det=b.x*c.y-b.y*c.x
          if(Math.abs(det)<1e-9)return
          for(let j=low;j<=top;j++)for(let i=l;i<=r;i++){
            const u=((i-a.x)*c.y-(j-a.y)*c.x)/det,v=((j-a.y)*b.x-(i-a.x)*b.y)/det
            if(u<0||v<0||u+v>1)continue
            const d=a.z+u*b.z+v*c.z,k=j*cols+i
            if(d>depths[k]&&d<1.05){
              depths[k]=d
              if(depths===front)hits[k]=o
            }
          }
        })
      })
      const blockers=new Map()
      let first=rows,last=0,nearest=Infinity
      let total=0,covered=0
      for(let k=0;k<glass.length;k++){
        if(!Number.isFinite(glass[k])||frame[k]>glass[k]+tolerance)continue
        total++
        if(front[k]>glass[k]+tolerance){
          covered++
          first=Math.min(first,Math.floor(k/cols))
          last=Math.max(last,Math.floor(k/cols))
          nearest=Math.min(nearest,front[k]-glass[k])
          blockers.set(hits[k],(blockers.get(hits[k])??0)+1)
        }
      }
      if(!total){summary.unmeasured++;continue}
      summary.lights++
      if(covered<total*.04)continue
      const [blocker]=[...blockers].sort((a,b)=>b[1]-a[1])[0]
      findings.push({kind:'clearance',reason:'Geometry across fanlight glass',building:model.id,
        elevation:f.id,part:part.id,owner:model.owner,at:[metres(x),metres(z)],level:metres(y+h/2),
        affected_m:[metres(y+h*first/rows-f.datum),metres(y+h*(last+1)/rows-f.datum)],
        nearest_mm:mm(nearest),covered,total,percent:Math.round(covered/total*1000)/10,blocker:address(blocker)})
    }
  }
}

// Keep distinct parts and stack calls separate. A display containing
// forty copies of the same fitting should send the author to one joint,
// with the other positions still available for a check at either end.
function repetitions(findings){
  const groups=new Map(),rows=[]
  for(const f of findings){
    if(f.kind!=='attachment'||!f.part||f.stack){rows.push(f);continue}
    const key=JSON.stringify([f.building,f.elevation,f.part,f.profile,f.members,f.span_mm])
    const row=groups.get(key)
    if(row){
      const {at,level,probe,gap_mm,below}=f
      row.others??=[]
      row.others.push({at,level,probe,gap_mm,below})
      row.count=row.others.length+1
    }else{
      groups.set(key,f)
      rows.push(f)
    }
  }
  return rows
}

// Check the surviving solid members against their own declared minimum.
// A complete omission has no touch geometry to inspect here. The paired
// inventory reports that separately, including loss of a whole assembly.
function assemblySeats(objects,summary,findings){
  const groups=new Map()
  summary.retainedDetached=summary.belowMinimum=0
  for(const o of objects){
    if(!o.selected||!o.label.assembly||o.number===undefined)continue
    const key=JSON.stringify(o.label)
    if(!groups.has(key))groups.set(key,{...o.label,rigid:0,detached:0,belowMinimum:0})
    const g=groups.get(key)
    g.rigid++
    if(!root(o).seated){
      g.detached++
      summary.retainedDetached++
    }
    if(o.range<g.minimum_m){
      if(!g.belowMinimum)findings.push({...address(o),kind:'retention',
        reason:'Fitting falls short of assembly distance',range_m:o.range})
      g.belowMinimum++
      summary.belowMinimum++
    }
  }
  return [...groups.values()]
}

export function physical(units,id,detail,scope){
  const objects=Array.from(pieces(units,{drape:true})),findings=[]
  let unassigned=0
  for(const o of objects){
    const local=inside(scope,o.centre.x,o.centre.z)
    if(local&&!o.label.building)unassigned++
    o.selected=local&&selected(o,id,detail)
  }
  const index=tree(objects.slice())
  const summary={members:objects.filter(o=>o.selected).length,unassigned}
  attachments(objects,index,summary,findings)
  const assemblies=assemblySeats(objects,summary,findings)
  glazing(index,units.flatMap(u=>u.models),id,detail,scope,summary,findings)
  findings.sort((a,b)=>(b.percent??0)-(a.percent??0)||+!!b.flue-+!!a.flue||
    (b.gap_mm??0)-(a.gap_mm??0)||b.members-a.members)
  return {summary,assemblies,findings:repetitions(findings)}
}
