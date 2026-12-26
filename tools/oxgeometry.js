// Fingerprint unlit buffers once, before lighting wraps shared shapes.
// Keep individual mesh bounds so a change outside a camera can reuse its PNG.
import * as T from 'three'

export class Stamp{
  a=0x811c9dc5
  b=5381
  bytes(data){
    const bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength)
    let a=this.a,b=this.b
    for(let i=0;i<bytes.length;i++){
      a=Math.imul(a^bytes[i],16777619)
      b=Math.imul(b,33)^bytes[i]
    }
    this.a=a;this.b=b
  }
  value(data){this.bytes(new TextEncoder().encode(JSON.stringify(data)))}
  key(){return [this.a,this.b].map(n=>(n>>>0).toString(16).padStart(8,'0')).join('')}
}
const shapes=new WeakMap()
function shapeKey(g){
  if(shapes.has(g))return shapes.get(g)
  const hash=new Stamp()
  hash.value([g.type,g.groups,g.drawRange])
  if(g.index)hash.bytes(g.index.array)
  for(const [name,data] of Object.entries(g.attributes)){
    hash.value([name,data.itemSize,data.normalized])
    hash.bytes(data.array)
  }
  const key=hash.key()
  shapes.set(g,key)
  return key
}
// Lighting replaces the wrapper geometry and culling shortens instance
// counts. Keep the authored streams for checks requested on a warm page.
const sources=new WeakMap()
export function sourceMeshes(root){return sources.get(root)}
export function geometry(root){
  const sourceMeshes=[]
  sources.set(root,sourceMeshes)
  const meshes=[],total=new Stamp()
  root.traverse(o=>{
    if(!o.isMesh)return
    const hash=new Stamp(),g=o.geometry
    sourceMeshes.push({mesh:o,g,count:o.isInstancedMesh?o.count:1,matrix:o.matrixWorld.clone()})
    const paint=[].concat(o.material).map(m=>[m.name,m.color,m.defines,m.opacity,m.side,m.userData])
    hash.value([shapeKey(g),o.matrixWorld.elements,paint,o.userData.lazyTexture,o.userData.source,o.castShadow,o.count])
    if(o.userData.horizonShape)hash.value(shapeKey(o.userData.horizonShape))
    if(o.userData.levels||o.userData.maxRange)hash.value([o.userData.maxRange,o.userData.levels])
    if(o.instanceMatrix)hash.bytes(o.instanceMatrix.array)
    if(o.instanceColor)hash.bytes(o.instanceColor.array)
    // A sphere around a long terrace reaches many shops past its ends.
    // Project the actual local bounds before testing the camera frustum.
    const source=o.isInstancedMesh?o:g
    if(!source.boundingBox)source.computeBoundingBox()
    const bounds=source.boundingBox.clone().applyMatrix4(o.matrixWorld)
    const key=hash.key()
    total.value(key)
    meshes.push({bounds,key,shadow:o.castShadow})
  })
  return {meshes,key:total.key()}
}

export function cameraKey(units,view,req,name,sun){
  const {camera}=view,hash=new Stamp()
  const matrix=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const volume=new T.Frustum().setFromProjectionMatrix(matrix)
  hash.value([req.style,req.touch,req.size,name,matrix.elements])
  // A caster outside the image can still shade a visible wall. Extend
  // the box along the actual light direction down to the street.
  const pad=new T.Box3(),projected=new T.Box3(),ray=new T.Vector3()
  for(const unit of units)for(const {bounds,key,shadow} of unit.geometry.meshes){
    pad.copy(bounds)
    if(shadow&&sun.y>0){
      ray.copy(sun).multiplyScalar(-Math.max(0,bounds.max.y+6)/sun.y)
      pad.union(projected.copy(bounds).translate(ray))
    }
    if(name==='night')pad.expandByScalar(11)
    if(volume.intersectsBox(pad))hash.value(key)
  }
  return hash.key()
}

export function diagramKey(unit,detail,req,name){
  const hash=new Stamp()
  hash.value([req.style,req.touch,req.size,name,req.commonSpan,req.cutX,req.cutY])
  // A sash edit behind the stone leaves the authored front paths intact.
  // Derived silhouettes, sections and profiles still depend on the mesh.
  if(['construction','reflected','radial'].includes(name))hash.value(unit.drawing.construction)
  else if(name==='path'&&unit.drawing.paths.length)
    hash.value([detail.width,detail.height,unit.drawing.paths])
  else hash.value([detail,unit.geometry.key])
  return hash.key()
}
