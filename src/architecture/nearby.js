import * as T from 'three'

const workshops=new WeakMap(),patterns=new WeakSet()

// A batch belongs to one workshop, material and street cell. Transforms
// are relative to its first frame so the survey rotation and ground
// datum are applied once, even at a corner or on sloping ground.
export function nearby(f,material,finish){
  const [a,b]=f.survey(0,0),key=patterns.has(f.beforeBatch)?material:material+':'+Math.floor(a/24)+','+Math.floor(b/24)
  const pose=new T.Matrix4().makeRotationY(f.yaw).setPosition(a,f.datum,b)
  if(!workshops.has(f.beforeBatch))workshops.set(f.beforeBatch,new Map())
  const batches=workshops.get(f.beforeBatch)
  if(!batches.has(key)){
    const batch={vertices:[],colours:[],indices:[],inverse:pose.clone().invert()}
    batches.set(key,batch)
    f.beforeBatch(()=>{
      batches.delete(key)
      const mesh=finish(batch)
      mesh.castShadow=mesh.receiveShadow=true
      f.add(mesh)
    })
  }
  const batch=batches.get(key)
  const transform=pose.premultiply(batch.inverse)
  if(import.meta.worldCompiler&&material.startsWith('mouldings/')&&!patterns.has(f.beforeBatch)){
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

// Rectangular mesh patches. Split the grid at a crease, share the seam
// indices when a complete row wraps (a shaft) or the path closes (a torus).
export function patch(f,range=640){
  const {vertices,colours,indices,pose}=mouldingBatch(f,range)
  const p=new T.Vector3()
  return (colour,rows,{wrap=false,loop=false}={})=>{
    const n=rows[0].length,m=rows.length,start=vertices.length/3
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

// Repeat a relief-only emitter (patch, mouldings or profiledSupport) in
// the host frame. One instance buffer per detail band, with a separately
// sampled distant section on the main band. Never repeat site collisions.
export function repeatRelief(f,placements,emit,distant){
  if(!placements.length)return
  function collect(recipe){
    const meshes=new Map(),jobs=[]
    const local={yaw:0,datum:0,survey:(x,z)=>[x,z],beforeBatch:fn=>jobs.push(fn),add(mesh){
      mesh.updateMatrix()
      const band=mesh.userData.maxRange
      if(meshes.has(band))throw Error('Repeated relief must fit one cell per distance band')
      meshes.set(band,mesh)
    }}
    patterns.add(local.beforeBatch)
    recipe(local)
    for(const job of jobs)job()
    return meshes
  }
  const near=collect(emit),far=distant&&collect(distant)
  const pose=new T.Matrix4()
  for(const [range,source] of near){
    const mesh=new T.InstancedMesh(source.geometry,source.material,placements.length)
    for(const [i,{x=0,y=0,z=0,yaw=0}] of placements.entries()){
      pose.makeRotationY(yaw).setPosition(x,y,z).multiply(source.matrix)
      mesh.setMatrixAt(i,pose)
    }
    mesh.userData={...source.userData}
    const alternate=far?.get(range)
    if(alternate){
      mesh.userData.maxRange=Math.max(range,1600)
      mesh.userData.horizonShape=alternate.geometry.applyMatrix4(
        source.matrix.clone().invert().multiply(alternate.matrix))
    }
    mesh.castShadow=mesh.receiveShadow=true
    mesh.computeBoundingSphere()
    f.add(mesh)
  }
}
