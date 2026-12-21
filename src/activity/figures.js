import * as T from 'three'

// Only the parts visible in this frame need storage. Keep mesh identity
// for the lighting passes and grow both GPU attributes together.
export function nextInstance(mesh){
  if(mesh.count===mesh.instanceMatrix.count){
    mesh.dispose()
    mesh.instanceMatrix=double(mesh.instanceMatrix)
    if(mesh.instanceColor)mesh.instanceColor=double(mesh.instanceColor)
  }
  return mesh.count++
}
function double(attribute){
  const data=new Float32Array(attribute.array.length*2)
  data.set(attribute.array)
  return new T.InstancedBufferAttribute(data,attribute.itemSize).setUsage(T.DynamicDrawUsage)
}

// Append articulated figures and their equipment to the street batches.
// Local +z is forward. Rod endpoints are relative to the moving root.
export function figures(batches,root){
  const local=new T.Matrix4(),scale=new T.Vector3(),color=new T.Color()
  const axis=new T.Vector3(0,1,0),direction=new T.Vector3(),rotation=new T.Quaternion()
  function instance(parent,type,c){
    const mesh=batches[type].mesh,i=nextInstance(mesh)
    mesh.setMatrixAt(i,local.premultiply(parent))
    mesh.setColorAt(i,color.setHex(c))
  }
  function part(parent,type,c,x,y,z,w,h,d,roll=0){
    local.makeRotationZ(roll).scale(scale.set(w,h,d)).setPosition(x,y,z)
    instance(parent,type,c)
  }
  function rod(c,x,y,z,a,b,d,r){
    const length=direction.set(a-x,b-y,d-z).length()
    rotation.setFromUnitVectors(axis,direction.normalize())
    local.makeRotationFromQuaternion(rotation).scale(scale.set(r,length,r))
      .setPosition((a+x)/2,(b+y)/2,(d+z)/2)
    instance(root,1,c)
  }
  return {local,scale,instance,part,rod}
}

export function contactShadows(capacity){
  // Ground contact moves with the feet even between cached sun passes.
  const patch=new T.RingGeometry(0,1,14,3).rotateX(-Math.PI/2)
  const rgba=[],vertices=patch.attributes.position
  for(let i=0;i<vertices.count;i++){
    const r=Math.hypot(vertices.getX(i),vertices.getZ(i))
    rgba.push(0,0,0,.47*Math.max(0,1-r)**1.35)
  }
  patch.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
  const shadows=new T.InstancedMesh(patch,new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false
  }),capacity)
  shadows.userData.level=true
  shadows.frustumCulled=false
  shadows.instanceMatrix.setUsage(T.DynamicDrawUsage)
  shadows.count=0
  shadows.visible=false
  return shadows
}
