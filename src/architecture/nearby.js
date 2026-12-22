import * as T from 'three'

const workshops=new WeakMap()

// A batch belongs to one workshop, material and street cell. Transforms
// are relative to its first frame so the survey rotation and ground
// datum are applied once, even at a corner or on sloping ground.
export function nearby(f,material,finish){
  const [a,b]=f.survey(0,0),key=material+':'+Math.floor(a/24)+','+Math.floor(b/24)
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
  return {...batch,pose:pose.premultiply(batch.inverse)}
}

// Opaque sweeps and applied relief share one material and one draw per
// detail distance in the cell. Separate face normals preserve the sharp
// arris between the face, bevel and return of each moulding.
const finish=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function mouldingBatch(f,range){
  return nearby(f,'mouldings/'+range,batch=>{
    const g=new T.BufferGeometry()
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
