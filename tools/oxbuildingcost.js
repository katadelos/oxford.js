import * as joints from './oxjoints.js'
export {joints}
// Only loaded in development workshops. Keep attribution out of both the
// scene's userData and the production material, instance and batching keys.
import * as T from 'three'
import {mark,owner as origin} from './oxowners.js'
import {submission} from './oxcost.js'
import {sourceMeshes} from './oxgeometry.js'

const labels=new WeakMap(),meshes=new WeakMap()
export let active
export function emit(owner,draw,...args){
  const previous=active
  active=owner
  try{return draw(...args)}
  finally{active=previous}
}

// The first call starts in the most specific frame. Ancestor frames
// subsequently rotate its arguments and must not replace that identity.
function watch(frame,owner){
  labels.set(frame,owner)
  joints.label(frame,owner)
  for(const method of ['box','sign','beam','cyl','ball','gable','add','opening']){
    const draw=frame[method]
    if(!draw)continue
    frame[method]=(...args)=>{
      if(active)return draw(...args)
      if(method==='box'||method==='beam')joints.capture(frame,owner,method,args)
      const slot=method==='opening'?Object.assign(Object.create(owner),{part:args[0].id}):owner
      return emit(slot,draw,...args)
    }
  }
  return frame
}
// A range may build its shell before declaring the model. Keep a live
// reference on the original frame and let returns inherit its label.
export function child(parent,frame){
  return watch(frame,Object.create(labels.get(parent)??null))
}
export function model(frame,{id,depth}){
  tag(frame,id)
  // Some towers and shelters stand on a centred chassis. Only accept
  // its immediate parent when exactly coincident and unshared.
  const parent=Object.getPrototypeOf(labels.get(frame))
  if(!parent)return
  const [x,z]=frame.point(0,-depth/2)
  parent.centre=!Object.hasOwn(parent,'centre')&&x===0&&z===0?id:null
}
function identity(owner){
  return owner?.id??owner?.centre
}
export function tag(frame,id,elevation){
  const owner={__proto__:null,id,elevation}
  if(labels.has(frame)){
    Object.assign(labels.get(frame),owner)
    return frame
  }
  return watch(frame,owner)
}
export function assembly(frame,result,id,minimum){
  const owner=Object.create(labels.get(frame)??null)
  owner.assembly=id
  owner.minimum=minimum
  owner.part??=id
  return watch(result,owner)
}
export function part(frame,name){
  const owner=labels.get(frame)
  return name&&owner?watch({...frame},Object.assign(Object.create(owner),{part:name})):frame
}

// The breast, offsets, caps and pots may end up in separate instanced
// draws and merged relief. Preserve the identity of this particular call.
export function stack(frame,kind,x,z){
  const label=Object.create(labels.get(frame)??null)
  const stack={kind,x,z}
  mark(stack)
  stack.owner=origin(stack)
  label.stack=stack
  return watch({...frame},label)
}

export function batch(mesh,owners,key,cell){
  meshes.set(mesh,{owners,key,cell})
}
export function custom(object){
  if(active)object.traverse(o=>{
    if(o.isMesh&&!meshes.has(o))meshes.set(o,{owner:active})
  })
}
export function portal(instances,frame,id){
  const owner=labels.get(frame)
  const tags=instances.owners??=[]
  tags.push(owner&&Object.assign(Object.create(owner),{part:id}))
}
export function globes(mesh,lamps){
  batch(mesh,lamps.map(l=>meshes.get(l)?.owner))
}
export function slice(group,frame,key){
  // The first entry starts at zero in either unit. A completed bay
  // appends indices and a gable appends unindexed triangle positions.
  const first=group.indices.length||group.vertices.length/3
  const pieces=group.pieces??=[]
  pieces.push({owner:labels.get(frame),first})
  group.kind=key.split('/')[0]
}
export function merged(mesh,group){
  meshes.set(mesh,{pieces:group.pieces,key:group.kind})
}

// Iterate ownership runs before any camera-dependent culling. The affine
// instance buffer on touch pages has 12 components rather than 16.
export function* members(mesh,g,count){
  const {owner,owners,pieces,key}=meshes.get(mesh)??{}
  const size=g.index?.count??g.attributes.position.count
  const first=Math.max(0,g.drawRange.start),end=Math.min(size,first+g.drawRange.count)
  for(let i=0;i<count;i++){
    const range=mesh.userData.levels?.find(l=>l.count>i)?.range??mesh.userData.maxRange
    if(pieces){
      for(const [j,p] of pieces.entries()){
        const a=Math.max(first,p.first),b=Math.min(end,pieces[j+1]?.first??size)
        if(b>a)yield {tag:p.owner,key,i,start:a,end:b,range}
      }
    }else if(end>first)yield {tag:owners?.[i]??owner,key,i,start:first,end,range}
  }
}

// Read only the aperture's own triangles, even when the sill and backing
// share an instanced draw or several stone profiles share one index buffer.
export function belongsTo(mesh,instance,element,detail){
  if(detail.assembly)return true
  const {owner,owners,pieces}=meshes.get(mesh)??{}
  const tag=pieces?pieces.findLast(p=>p.first<=element)?.owner:owners?.[instance]??owner
  return detail.part===tag?.part&&detail.elevation===tag.elevation
}

function kind(mesh,key){
  if(mesh.userData.sign)return 'Sign'
  const {type,userData:{joinery}}=mesh.geometry
  if(joinery)return type+' '+joinery.kind
  if(key?.startsWith('doorcase/')||key?.startsWith('leaf/'))return type+' '+key.split('/')[1]
  if(key==='gable'||key==='mouldings'||key==='portal')return key
  return type
}

function instanceBytes(mesh){
  let stride=0
  for(const attr of [mesh.instanceMatrix,mesh.instanceColor])
    if(attr)stride+=attr.itemSize*attr.array.BYTES_PER_ELEMENT
  return stride
}

// A whole room can switch out before its individual fittings would.
// Use the following LOD child's distance, not the room's entry distance.
function rangeLimit(mesh,root){
  let range=mesh.userData.maxRange??Infinity
  for(let child=mesh;child!==root;child=child.parent){
    if(!child.parent.isLOD)continue
    const {levels}=child.parent
    const i=levels.findIndex(level=>level.object===child)
    if(i>=0&&i+1<levels.length)range=Math.min(range,levels[i+1].distance)
  }
  return range
}

// Measure the assembled sources, including builders with no model tags.
// Each level is a cumulative prefix of the same transform and colour buffers.
export function streetCost(units){
  function row(){
    return {meshes:new Set(),buffers:new Set(),instances:0,triangles:0,bufferBytes:0}
  }
  const total=row(),bands=new Map()
  for(const {root} of units)for(const {mesh,g,count} of sourceMeshes(root)){
    const size=g.index?.count??g.attributes.position.count
    const {start,count:length}=g.drawRange
    const triangles=Math.floor(Math.min(size-start,length)/3)
    if(!count||triangles<=0)continue
    const stride=instanceBytes(mesh),limit=rangeLimit(mesh,root)
    const {levels,horizonShape}=mesh.userData
    const arrays=[]
    for(const shape of [g,horizonShape])if(shape){
      if(shape.index)arrays.push(shape.index.array)
      for(const attr of Object.values(shape.attributes))arrays.push(attr.array)
    }
    function add(target,n){
      target.instances+=n
      target.triangles+=n*triangles
      target.bufferBytes+=n*stride
      if(target.meshes.has(mesh))return
      target.meshes.add(mesh)
      for(const array of arrays)if(!target.buffers.has(array)){
        target.buffers.add(array)
        target.bufferBytes+=array.byteLength
      }
    }
    add(total,count)
    let first=0
    function band(range,end){
      if(end<=first)return
      if(!bands.has(range))bands.set(range,row())
      add(bands.get(range),end-first)
      first=end
    }
    if(levels)for(const level of levels)band(Math.min(limit,level.range),Math.min(count,level.count))
    band(limit,count)
  }
  function summary({meshes,buffers,...cost}){
    return {meshes:meshes.size,...cost}
  }
  return {...summary(total),bands:Array.from(bands).sort(([a],[b])=>b-a)
    .map(([range,r])=>({range:Number.isFinite(range)?range:null,...summary(r)})),
    scope:'All builder units before culling or extra passes. Bands group instances by maximum range in metres (null if unlimited). Meshes and shared buffers count once per row. Horizon variants add bytes only.'}
}

const metrics=['bufferBytes','subpixel25m','triangles','instances','calls','sharedCalls','single','geometries','materials']
function change(row,old,fields=metrics){
  return Object.fromEntries(fields.map(k=>[k,(row?.[k]??0)-(old?.[k]??0)]))
}
export function costDelta(report,previous,limit=8){
  if(!previous||previous.id!==report.id)return null
  const current=new Map(report.components.map(c=>[c.kind,c]))
  const last=new Map(previous.components.map(c=>[c.kind,c]))
  const updates=[]
  for(const kind of new Set([...current.keys(),...last.keys()])){
    const diff=change(current.get(kind),last.get(kind))
    if(Object.values(diff).some(Boolean))updates.push({kind,...diff})
  }
  updates.sort((a,b)=>Math.abs(b.triangles)-Math.abs(a.triangles)||Math.abs(b.calls)-Math.abs(a.calls))
  const workshop=change(report.workshop,previous.workshop,Object.keys(report.workshop))
  return {...change(report,previous),components:updates.slice(0,limit),workshop}
}

function totals(){
  return {bufferBytes:0,subpixel25m:0,area25m:0,triangles:0,instances:0,calls:0,sharedCalls:0,single:0,geometries:new Set(),materials:new Set()}
}
function numbers(row){
  return {...row,area25m:Math.round(row.area25m),geometries:row.geometries.size,materials:row.materials.size}
}
function rank(a,b){
  return b.triangles-a.triangles||(b.calls??0)-(a.calls??0)
}

// Attribute each additional submission once. First split by shape, then
// by material within that shape, stream, and finally the spatial cell.
function componentRow(kind,{paints,streams,cells,batches,...row}){
  const result={kind,...numbers(row)}
  const splits={
    geometry:row.geometries.size-1,
    material:paints.size-row.geometries.size,
    stream:streams.size-paints.size,
    cell:cells.size-streams.size,
    separateMeshes:batches-cells.size,
    extraPasses:row.calls+row.sharedCalls-batches
  }
  if(row.calls+row.sharedCalls>1)
    result.splits=Object.fromEntries(Object.entries(splits).filter(([,n])=>n))
  return result
}

// Report full source meshes before visibility, stream merging and LOD.
// Count only submissions that disappear if the building is removed as
// exclusive calls. Shared calls are touches, never additive across IDs.
export function buildingCost(root,id,{limit=8,previous,feature}={}){
  const total=totals(),components=new Map(),parts=new Map(),batches=[]
  const repeated=new Map(),opportunities=[]
  // Compare like for like at 1080p, 60 degrees vertical field of view.
  // Face-on surface area is an exposure estimate before depth rejection.
  const pixelsPerMetre=1080/(2*25*Math.tan(Math.PI/6))
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),matrix=new T.Matrix4()
  const workshop={calls:0,triangles:0,instances:0,unassignedTriangles:0}
  function count(mesh,material,group){
    const draw=submission(T,mesh,material,group)
    if(!draw)return
    const {triangles,passes,instances,first}=draw
    workshop.calls+=passes
    workshop.triangles+=triangles*instances*passes
    workshop.instances+=instances
    const {owners,owner,pieces,key,cell}=meshes.get(mesh)??{}
    let selected=0,selectedInstances=0,samplePart,small=0,area=0
    const {index,attributes}=mesh.geometry
    function point(p,i){
      return p.fromBufferAttribute(attributes.position,index?index.getX(i):i).applyMatrix4(matrix)
    }
    function contribute(tag,n,count,start=first,instance=0){
      const building=identity(tag)
      if(!building)workshop.unassignedTriangles+=n*passes
      if(building!==id||!n)return
      if(feature&&(feature.part!==tag.part||feature.elevation!==tag.elevation))return
      if(mesh.isInstancedMesh){
        mesh.getMatrixAt(instance,matrix)
        matrix.premultiply(mesh.matrixWorld)
      }else matrix.copy(mesh.matrixWorld)
      for(let i=start;i<start+3*n;i+=3){
        point(a,i)
        const pixels=point(b,i+1).sub(a).cross(point(c,i+2).sub(a)).length()*.5*pixelsPerMetre**2
        if(pixels<1)small++
        area+=pixels
      }
      selected+=n
      selectedInstances+=count
      const path=[tag.elevation,tag.part].filter(Boolean).join('/')||'shell'
      samplePart??=path
      parts.set(path,(parts.get(path)??0)+n*passes)
    }
    if(pieces){
      for(const [i,p] of pieces.entries()){
        const end=Math.min(first+triangles*3,pieces[i+1]?.first??Infinity)
        contribute(p.owner,Math.max(0,end-Math.max(first,p.first))/3,0,Math.max(first,p.first))
      }
      selectedInstances=1
    }else if(owners){
      for(let i=0;i<instances;i++)contribute(owners[i],triangles,1,first,i)
    }else{
      for(let i=0;i<instances;i++)contribute(owner,triangles,1,first,i)
    }
    if(!selected)return
    const name=kind(mesh,key)
    const shared=selected<triangles*instances
    const component=components.get(name)??{...totals(),paints:new Set(),streams:new Set(),cells:new Set(),batches:0}
    components.set(name,component)
    const signature=mesh.geometry.id+'/'+material.id
    const mode=mesh.userData.source??(mesh.userData.fittings?'detail':mesh.userData.shimmer?'shimmer':'fixed')
    const stream=signature+'/'+mode
    component.paints.add(signature)
    component.streams.add(stream)
    component.cells.add(stream+'/'+(cell??''))
    component.batches++
    for(const row of [total,component]){
      if(!row.geometries.has(mesh.geometry)){
        row.bufferBytes+=index?.array.byteLength??0
        for(const attr of Object.values(attributes))row.bufferBytes+=attr.array.byteLength
      }
      if(mesh.isInstancedMesh)row.bufferBytes+=selectedInstances*instanceBytes(mesh)
      row.subpixel25m+=small*passes
      row.area25m+=area*passes
      row.triangles+=selected*passes
      row.instances+=selectedInstances
      row[shared?'sharedCalls':'calls']+=passes
      if(!shared&&instances===1)row.single+=passes
      row.geometries.add(mesh.geometry)
      row.materials.add(material)
    }
    const entry={kind:name,triangles:selected*passes,instances:selectedInstances,shared,samplePart}
    if(key)entry.profile=key
    if(cell)entry.cell=cell
    if(mode!=='fixed')entry.stream=mode
    const range=mesh.userData.levels?.[0]?.range??mesh.userData.maxRange
    if(Number.isFinite(range))entry.range=range
    batches.push(entry)
    if(!shared&&!mesh.isInstancedMesh&&!material.transparent&&!Array.isArray(mesh.material)){
      const items=repeated.get(signature)??[]
      items.push(entry)
      repeated.set(signature,items)
    }
    if(!entry.range&&!mesh.userData.levels&&entry.triangles>=256)
      opportunities.push({kind:name,samplePart,triangles:entry.triangles,reason:'Custom geometry without a distance limit. Check distant detail.'})
  }
  root.traverse(mesh=>{
    if(!mesh.isMesh)return
    if(Array.isArray(mesh.material)){
      for(const group of mesh.geometry.groups)count(mesh,mesh.material[group.materialIndex],group)
    }else count(mesh,mesh.material)
  })
  for(const items of repeated.values())if(items.length>1)
    opportunities.push({kind:items[0].kind,samplePart:items[0].samplePart,copies:items.length,
      reason:'Identical geometry and material in separate meshes. Check instancing.'})
  const rows=Array.from(components,([kind,row])=>componentRow(kind,row)).sort(rank)
  for(const row of rows){
    if(row.geometries<2||!row.single||!row.kind.startsWith('WindowFrame'))continue
    const {samplePart,profile}=batches.find(b=>b.kind===row.kind&&!b.shared&&b.instances===1)
    opportunities.push({kind:row.kind,samplePart,profile,profiles:row.geometries,
      reason:'Single opening in this batch. Check for unintended differences in profile or division.'})
  }
  // These are review thresholds. Never drop authored detail to meet them.
  // Blenheim is surveyed by complete ranges. A palace assembly includes
  // several storeys and returns, often both sides of the same court.
  const limits=id.startsWith('blenheim/')&&!feature
    ?{subpixel25m:65536,bufferBytes:8*1024*1024,area25m:8*1080*1920}
    :{subpixel25m:4096,bufferBytes:512*1024,area25m:1080*1920}
  const exceeded=[]
  for(const row of rows)for(const [metric,limit] of Object.entries(limits))
    if(row[metric]>limit)exceeded.push({kind:row.kind,metric,value:row[metric],limit})
  const details=Array.from(parts,([part,triangles])=>({part,triangles})).sort((a,b)=>b.triangles-a.triangles)
  const report={id,budget:{limits,exceeded},...numbers(total),components:rows,details:details.slice(0,limit),
    largest:batches.sort(rank).slice(0,limit),opportunities:opportunities.slice(0,limit),
    workshop,
    scope:'Full workshop geometry before visibility and stream merging. Calls exclude shared submissions. Doors are stationary.'}
  if(feature){
    report.scope='Component before visibility and stream merging. The host wall is excluded. Shared submissions are not additive. Doors are stationary.'
    report.hostTriangles=workshop.triangles-report.triangles
  }
  report.delta=costDelta(report,previous,limit)
  return report
}
