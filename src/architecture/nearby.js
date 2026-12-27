import * as T from 'three'

const workshops=new WeakMap(),patterns=new WeakMap()

// A batch belongs to one workshop, material and street cell. Transforms
// are relative to its first frame so the survey rotation and ground
// datum are applied once, even at a corner or on sloping ground.
export function nearby(f,material,finish){
  const pattern=patterns.get(f.beforeBatch),[a,b]=f.survey(0,0)
  const key=pattern?material:material+':'+Math.floor(a/24)+','+Math.floor(b/24)
  const pose=new T.Matrix4().makeRotationY(f.yaw).setPosition(a,f.datum,b)
  if(!workshops.has(f.beforeBatch))workshops.set(f.beforeBatch,new Map())
  const batches=workshops.get(f.beforeBatch)
  if(!batches.has(key)){
    const batch={vertices:[],colours:[],indices:[],inverse:pose.clone().invert()}
    batches.set(key,batch)
    f.beforeBatch(()=>{
      batches.delete(key)
      const mesh=finish(batch)
      pattern?.set(mesh,material)
      mesh.castShadow=!mesh.material.userData.transmit
      mesh.receiveShadow=true
      f.add(mesh)
    })
  }
  const batch=batches.get(key)
  const transform=pose.premultiply(batch.inverse)
  if(import.meta.worldCompiler&&material.startsWith('mouldings/')&&!pattern){
    const parts=batch.buildings??=new Map()
    const owner=f.building??f
    if(!parts.has(owner))parts.set(owner,{vertices:[],colours:[],indices:[]})
    return {...parts.get(owner),pose:transform}
  }
  return {...batch,pose:transform}
}

// Opaque sweeps and applied relief share one material and one draw per
// detail distance in the cell. Separate face normals preserve the sharp
// arris between the face, bevel and return of each moulding.
const finish=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function mouldingBatch(f,range){
  return nearby(f,'mouldings/'+range,batch=>{
    const g=new T.BufferGeometry()
    if(batch.buildings){
      // Keep one draw per material. Each building owns a continuous
      // index interval, including its returns and nested window frames.
      const parts=[]
      for(const part of batch.buildings.values()){
        if(!part.indices.length)continue
        const base=batch.vertices.length/3
        for(const v of part.vertices)batch.vertices.push(v)
        for(const c of part.colours)batch.colours.push(c)
        for(const i of part.indices)batch.indices.push(i+base)
        parts.push([part.vertices.length/3,part.indices.length])
      }
      if((parts.length>1&&batch.indices.length>=768)||batch.indices.length>3072)g.userData.buildings=parts
    }
    g.setAttribute('position',new T.Float32BufferAttribute(batch.vertices,3))
    g.setAttribute('color',new T.Float32BufferAttribute(batch.colours,3))
    g.setIndex(batch.indices)
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,finish)
    mesh.userData.maxRange=range
    mesh.userData.relief=true
    return mesh
  })
}

export function mouldings(f,range=185){
  const {vertices,colours,indices,pose}=mouldingBatch(f,range)
  const point=new T.Vector3()
  return (c,...points)=>{
    const i=vertices.length/3
    for(const p of points){
      point.fromArray(p).applyMatrix4(pose).toArray(vertices,vertices.length)
      c.toArray(colours,colours.length)
    }
    indices.push(i,i+1,i+2)
    if(points.length===4)indices.push(i,i+2,i+3)
  }
}

// Each section row supplies the arguments for one open ring of local
// [x,y,z] points, ordered from the left abutment to the right. Share
// normals along a curved profile, splitting at each corner of the plan.
// Start another strip at a sharp change of profile, even in the same stone.
export function profiledSupport(f,ring,range=640){
  const {vertices,colours,indices,pose}=mouldingBatch(f,range)
  const point=new T.Vector3()
  return (colour,profile)=>{
    const rows=profile.map(row=>ring(...row))
    for(let j=1;j<rows[0].length;j++){
      for(let k=0;k<rows.length;k++){
        const i=vertices.length/3
        for(let a=j-1;a<=j;a++){
          point.fromArray(rows[k][a]).applyMatrix4(pose).toArray(vertices,vertices.length)
          colour.toArray(colours,colours.length)
        }
        if(k)indices.push(i-2,i-1,i,i,i-1,i+1)
      }
    }
  }
}

// Split a patch at a crease. Share seam indices when a complete row wraps
// (a shaft) or the path closes (a torus).
export function patch(f,range=640){
  const {vertices,colours,indices,pose}=mouldingBatch(f,range)
  const p=new T.Vector3()
  return (colour,rows,{wrap=false,loop=false,stations}={})=>{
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
        for(const point of row){
          p.fromArray(point).applyMatrix4(pose).toArray(vertices,vertices.length)
          colour.toArray(colours,colours.length)
        }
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
      p.fromArray(rows[j][i]).applyMatrix4(pose).toArray(vertices,vertices.length)
      colour.toArray(colours,colours.length)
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

// One instanced draw per nearby material and range. A glass sheet can
// share a cutoff with its bars. Match the distant recipe by batch key,
// independently of emission order, and keep near-only details local.
export function repeatRelief(f,placements,emit,distant){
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
    recipe(local)
    for(const job of jobs)job()
    return meshes
  }
  const near=collect(emit),far=distant&&collect(distant)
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
