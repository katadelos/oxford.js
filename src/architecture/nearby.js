import {indexedSurface} from '../core/indexedSurface.js'
import * as T from 'three'
import {costs,profiles} from '../core/inspection.js'
import {constructionForm} from './forms.js'
import {reliefColour} from './materials.js'

const workshops=new WeakMap(),patterns=new WeakMap()

// The compiler only appends triples to a building's position and colour
// columns. Store each coordinate at its final precision immediately. A
// workshop still needs the original doubles for its section measurements.
class ReliefColumns {
  length=0
  constructor(){this.resize(192)}
  resize(size){
    const data=new Float32Array(2*size)
    if(this.length){
      data.set(this.position)
      data.set(this.color,size)
    }
    this.position=data.subarray(0,size)
    this.color=data.subarray(size)
  }
  append(x,y,z,c){
    const i=this.length
    if(i===this.position.length)this.resize(i*2)
    const {position,color}=this
    position[i]=x
    position[i+1]=y
    position[i+2]=z
    color[i]=c.r
    color[i+1]=c.g
    color[i+2]=c.b
    this.length=i+3
  }
}

// A batch belongs to one workshop, material and street cell. Transforms
// are relative to its first frame so the survey rotation and ground
// datum are applied once, even at a corner or on sloping ground.
export function nearby(f,material,finish){
  const pattern=patterns.get(f.beforeBatch),[a,b]=f.survey(0,0)
  const key=pattern?material:material+':'+Math.floor(a/24)+','+Math.floor(b/24)
  if(!workshops.has(f.beforeBatch))workshops.set(f.beforeBatch,new Map())
  const batches=workshops.get(f.beforeBatch)
  let batch=batches.get(key)
  // Adjacent carving passes often reopen a pen in the same rigid frame.
  // Keep it on the live cell so a flush also retires the transform.
  if(import.meta.worldCompiler&&batch?.frame===f)return batch.pen
  const pose=new T.Matrix4().makeRotationY(f.yaw).setPosition(a,f.datum,b)
  if(!batch){
    batch={vertices:[],colours:[],indices:[],inverse:pose.clone().invert()}
    if(material.startsWith('boards/'))batch.uv=[]
    if(material==='ivy')batch.ivy={values:[],count:0}
    batches.set(key,batch)
    f.beforeBatch(()=>{
      batches.delete(key)
      const mesh=finish(batch)
      costs?.merged(mesh,batch)
      pattern?.set(mesh,material)
      mesh.castShadow=!mesh.material.userData.transmit
      mesh.receiveShadow=true
      f.add(mesh)
    })
  }
  const transform=pose.premultiply(batch.inverse)
  if(import.meta.worldCompiler&&material.startsWith('mouldings/')&&!pattern){
    const parts=batch.buildings??=new Map()
    const owner=f.building??f
    let part=parts.get(owner)
    if(!part){
      part={vertices:new ReliefColumns(),indices:[]}
      parts.set(owner,part)
    }
    batch.frame=f
    // Both frames are affine. The inverse can leave a small rounding
    // error in the homogeneous scale, so retain the divide.
    return batch.pen={vertices:part.vertices,indices:part.indices,pose:transform,w:1/transform.elements[15]}
  }
  costs?.slice(batch,f,material)
  return {...batch,pose:transform}
}

// A compiler cell can contain several complete frontages. Write each
// building once into its final interval instead of growing a second set
// of JS arrays before converting the entire cell to GPU attributes.
function joinBuildings(g,buildings){
  const parts=[]
  let vertices=0,indices=0,wide=false
  for(const part of buildings.values()){
    if(!part.indices.length)continue
    const n=part.vertices.length/3
    // Three reserves index 65535 for primitive restart. Only referenced
    // vertices determine the index type, even for an unfinished strip.
    if(!wide&&vertices+n>65535){
      for(let i=part.indices.length-1;i>=0;i--){
        if(vertices+part.indices[i]>=65535){wide=true;break}
      }
    }
    parts.push([n,part.indices.length])
    vertices+=n
    indices+=part.indices.length
  }
  if((parts.length>1&&indices>=768)||indices>3072)g.userData.buildings=parts
  const position=new T.Float32BufferAttribute(vertices*3,3)
  const color=new T.Float32BufferAttribute(vertices*3,3)
  const index=wide?new T.Uint32BufferAttribute(indices,1):new T.Uint16BufferAttribute(indices,1)
  let base=0,offset=0
  for(const part of buildings.values()){
    if(!part.indices.length)continue
    const v=part.vertices
    position.array.set(v.position.subarray(0,v.length),base*3)
    color.array.set(v.color.subarray(0,v.length),base*3)
    const local=part.indices
    for(let i=0;i<local.length;i++)index.array[offset++]=base+local[i]
    base+=part.vertices.length/3
  }
  g.setAttribute('position',position)
  g.setAttribute('color',color)
  g.setIndex(index)
}

// Sweeps and applied relief of the same finish share one draw per
// detail distance in the cell. Separate face normals preserve the sharp
// arris between the face, bevel and return of each moulding.
const finish=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const coverings=new Map()
function coating(id){
  if(!id)return finish
  if(!coverings.has(id)){
    const paint=finish.clone()
    paint.defines={FINISH:id}
    coverings.set(id,paint)
  }
  return coverings.get(id)
}
function mouldingBatch(f,range,id){
  const key=(id===17||id===18||id===28||id===29?'boards/':'mouldings/')+range+(id?'/finish/'+id:'')
  return nearby(f,key,batch=>{
    const g=new T.BufferGeometry()
    if(import.meta.worldCompiler&&batch.buildings)joinBuildings(g,batch.buildings)
    else{
      g.setAttribute('position',new T.Float32BufferAttribute(batch.vertices,3))
      g.setAttribute('color',new T.Float32BufferAttribute(batch.colours,3))
      if(batch.uv)g.setAttribute('uv',new T.Float32BufferAttribute(batch.uv,2))
      g.setIndex(batch.indices)
    }
    indexedSurface(g,{smooth:true})
    const mesh=new T.Mesh(g,coating(id))
    profiles?.finish(mesh,batch.vertices)
    mesh.userData.maxRange=range
    mesh.userData.relief=true
    return mesh
  })
}

// Preserve Vector3.applyMatrix4's operation order, including its divide.
// Append complete triples so the growing arrays need only one push each.
function vertex({vertices,colours,pose,w,uv},colour,p){
  const e=pose.elements,x=p[0],y=p[1],z=p[2]
  w??=1/(e[3]*x+e[7]*y+e[11]*z+e[15])
  const a=(e[0]*x+e[4]*y+e[8]*z+e[12])*w
  const b=(e[1]*x+e[5]*y+e[9]*z+e[13])*w
  const c=(e[2]*x+e[6]*y+e[10]*z+e[14])*w
  if(import.meta.worldCompiler&&!colours)vertices.append(a,b,c,colour)
  else{
    vertices.push(a,b,c)
    colours.push(colour.r,colour.g,colour.b)
    if(uv)uv.push(...colour.grain(p))
  }
}

// Select lazily: one pen can draw a metal cap and its stone bed. Keep
// the same finish key through the pattern library and the horizon mesh.
function pens(f,range,finish){
  const batches=[]
  return c=>{
    const id=finish??c.finishId??0
    return batches[id]??=mouldingBatch(f,range,id)
  }
}

export function mouldings(f,range=185,finish){
  const select=pens(f,range,finish)
  const quad=(c,...points)=>{
    if(c.role)c=reliefColour(c)
    const batch=select(c),{vertices,indices}=batch
    const i=vertices.length/3
    for(const p of points)vertex(batch,c,p)
    indices.push(i,i+1,i+2)
    if(points.length===4)indices.push(i,i+2,i+3)
  }
  if(profiles)quad.profile=c=>{
    const {vertices,pose}=select(c.role?reliefColour(c):c)
    profiles.pen(quad,vertices,pose)
  }
  return quad
}

// Each section row supplies the arguments for one open ring of local
// [x,y,z] points, ordered from the left abutment to the right. Share
// normals along a curved profile, splitting at each corner of the plan.
// Start another strip at a sharp change of profile, even in the same stone.
export function profiledSupport(f,ring,range=640){
  const select=pens(f,range)
  return (colour,profile)=>{
    if(colour.role)colour=reliefColour(colour)
    const batch=select(colour),{vertices,indices}=batch
    const rows=profile.map(row=>ring(...row))
    for(let j=1;j<rows[0].length;j++){
      for(let k=0;k<rows.length;k++){
        const i=vertices.length/3
        for(let a=j-1;a<=j;a++)vertex(batch,colour,rows[k][a])
        if(k)indices.push(i-2,i-1,i,i,i-1,i+1)
      }
    }
  }
}

// Split a patch at a crease. Share seam indices when a complete row wraps
// (a shaft) or the path closes (a torus).
export function patch(f,range=640,finish){
  const select=pens(f,range,finish)
  return (colour,rows,{wrap=false,loop=false,stations}={})=>{
    if(colour.role)colour=reliefColour(colour)
    const batch=select(colour),{vertices,indices}=batch
    const n=rows[0].length,m=rows.length,start=vertices.length/3
    // Unequal rows share a parameter interval. Advance the nearer edge
    // midpoint first, keeping each boundary edge and sharing its normals.
    // A wrapped row includes the closing station but omits its last point.
    if(stations){
      if(m<2||stations.length!==m||stations.some((s,j)=>rows[j].length<2||
        s.length!==rows[j].length+Number(wrap)||s[0]!==stations[0][0]||s.at(-1)!==stations[0].at(-1)||
        s.some((u,i)=>!Number.isFinite(u)||i&&u<=s[i-1])))throw Error('Invalid surface stations')
      for(let j=0;j<m;j++){
        const row=rows[j],a=vertices.length/3
        for(const point of row)vertex(batch,colour,point)
        if(!loop&&j===m-1)continue
        const next=(j+1)%m,b=next?vertices.length/3:start
        const lo=stations[j],hi=stations[next],width=rows[next].length
        let u=0,v=0
        while(u<lo.length-1||v<hi.length-1){
          const left=a+u%row.length,right=b+v%width
          if(v===hi.length-1||u<lo.length-1&&lo[u]+lo[u+1]<=hi[v]+hi[v+1]){
            u++
            indices.push(left,a+u%row.length,right)
          }else{
            v++
            indices.push(right,left,b+v%width)
          }
        }
      }
      return
    }
    if(n<2||m<2||rows.some(row=>row.length!==n))throw Error('Expected a rectangular surface grid')
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      vertex(batch,colour,rows[j][i])
      if((!wrap&&i===n-1)||(!loop&&j===m-1))continue
      const a=start+j*n,b=start+((j+1)%m)*n,k=(i+1)%n
      indices.push(a+i,a+k,b+i,b+i,a+k,b+k)
    }
  }
}

// Bound both sections in the same frame, even if a coarse return extends
// beyond the near mesh. A sphere grown one instance at a time drifts off
// centre around a drum and keeps the last few bays alive too far away.
function patternBounds(mesh){
  const unit=new T.Box3(),box=new T.Box3(),pose=new T.Matrix4()
  for(const g of [mesh.geometry,mesh.userData.horizonShape]){
    if(!g)continue
    if(!g.boundingBox)g.computeBoundingBox()
    unit.union(g.boundingBox)
  }
  const bounds=mesh.boundingBox=new T.Box3()
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,pose)
    bounds.union(box.copy(unit).applyMatrix4(pose))
  }
  const sphere=mesh.boundingSphere=new T.Sphere()
  bounds.getCenter(sphere.center)
  const corner=new T.Vector3()
  let radius2=0
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,pose)
    for(let k=0;k<8;k++){
      corner.set(k&1?unit.max.x:unit.min.x,k&2?unit.max.y:unit.min.y,k&4?unit.max.z:unit.min.z)
      radius2=Math.max(radius2,corner.applyMatrix4(pose).distanceToSquared(sphere.center))
    }
  }
  sphere.radius=Math.sqrt(radius2)
}

// Registered reliefs produce opaque stonework and optional glass.
// Keep the exact batch key and pose for matching the distant variant.
// The compiler welds geometry in place, so each use, including the
// first one, takes its own copy of the immutable attribute columns.
function reliefSheets(form,names,collect,emit,distant){
  function record(mesh){
    const {attributes,index,boundingBox:box,boundingSphere:sphere}=mesh.geometry
    const key=names.get(mesh),glass=mesh.material===form.glass
    const finish=mesh.material.defines?.FINISH
    if(!key||(!glass&&mesh.material!==coating(finish)))throw Error('Unsupported relief sheet')
    return {key,glass,finish,range:mesh.userData.maxRange,matrix:new Float64Array(mesh.matrix.elements),
      position:attributes.position.array,color:attributes.color.array,normal:attributes.normal.array,uv:attributes.uv?.array,
      index:index.array,box:box&&new Float64Array([...box.min.toArray(),...box.max.toArray()]),
      sphere:sphere&&new Float64Array([...sphere.center.toArray(),sphere.radius])}
  }
  const sheets=constructionForm(form.name,form.keys,()=>({
    near:collect(emit).map(record),far:distant?collect(distant).map(record):null
  }))
  function restore({key,glass,finish,range,matrix,position,color,normal,uv,index,box,sphere}){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(position,3))
    g.setAttribute('color',new T.Float32BufferAttribute(color,3))
    g.setAttribute('normal',new T.BufferAttribute(normal.slice(),3))
    if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(new T.BufferAttribute(index.slice(),1))
    if(box)g.boundingBox=new T.Box3(new T.Vector3().fromArray(box),new T.Vector3().fromArray(box,3))
    if(sphere)g.boundingSphere=new T.Sphere(new T.Vector3().fromArray(sphere),sphere[3])
    const mesh=new T.Mesh(g,glass?form.glass:coating(finish))
    mesh.matrix.fromArray(matrix)
    mesh.userData.maxRange=range
    if(!glass)mesh.userData.relief=true
    mesh.castShadow=!mesh.material.userData.transmit
    mesh.receiveShadow=true
    names.set(mesh,key)
    return mesh
  }
  return [sheets.near.map(restore),sheets.far?.map(restore)]
}

// One instanced draw per nearby material and range. A glass sheet can
// share a cutoff with its bars. Match the distant recipe by batch key,
// independently of emission order, and keep near-only details local.
export function repeatRelief(f,placements,emit,distant,form){
  if(!placements.length)return
  const names=new WeakMap()
  function collect(recipe){
    const meshes=[],jobs=[]
    const local={yaw:0,datum:0,survey:(x,z)=>[x,z],beforeBatch:fn=>jobs.push(fn),add(mesh){
      // A pen may be opened without drawing anything in this variant.
      if(!mesh.geometry.attributes.position.count||mesh.geometry.index?.count===0)return
      if(mesh.matrixAutoUpdate)mesh.updateMatrix()
      meshes.push(mesh)
    }}
    patterns.set(local.beforeBatch,names)
    if(costs)costs.joints.pattern(f,placements,local,recipe)
    else recipe(local)
    for(const job of jobs)job()
    return meshes
  }
  let near,far
  if(import.meta.worldCompiler&&form){
    [near,far]=reliefSheets(form,names,collect,emit,distant)
  }else{
    near=collect(emit)
    far=distant&&(costs?costs.joints.horizon(()=>collect(distant)):collect(distant))
  }
  const key=mesh=>names.get(mesh)??mesh.material
  const pose=new T.Matrix4()
  for(const source of near){
    const range=source.userData.maxRange
    const mesh=new T.InstancedMesh(source.geometry,source.material,placements.length)
    for(const [i,{x=0,y=0,z=0,yaw=0}] of placements.entries()){
      pose.makeRotationY(yaw).setPosition(x,y,z).multiply(source.matrix)
      mesh.setMatrixAt(i,pose)
    }
    mesh.userData={...source.userData}
    const index=far?.findIndex(m=>m.userData.maxRange===range&&key(m)===key(source))
    if(index>=0){
      const [alternate]=far.splice(index,1)
      if(range!=null)mesh.userData.maxRange=Math.max(range,1600)
      mesh.userData.horizonShape=source.matrix.equals(alternate.matrix)?alternate.geometry:
        alternate.geometry.clone().applyMatrix4(source.matrix.clone().invert().multiply(alternate.matrix))
    }
    mesh.castShadow=source.castShadow&&!source.material.userData.transmit
    mesh.receiveShadow=source.receiveShadow
    mesh.name=source.name
    mesh.visible=source.visible
    mesh.renderOrder=source.renderOrder
    patternBounds(mesh)
    f.add(mesh)
  }
  if(far?.length){
    const first=far[0],name=names.get(first)||first.name||first.material.type
    throw Error('Unmatched distant relief '+name+' at '+first.userData.maxRange+' m')
  }
}
