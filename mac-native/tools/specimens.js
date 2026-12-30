import * as T from 'three'
import {specimen} from '../../src/landscape/v2/specimen.js'

// The web nursery fills each street tree's empty first tier on approach.
// Solve and share the folded blades, petioles and wood by growth seed.
export async function specimens(shared,emit){
  const image=await createImageBitmap(await (await fetch('/assets/landscape/oak.jpg')).blob())
  const canvas=new OffscreenCanvas(image.width,image.height)
  canvas.getContext('2d').drawImage(image,0,0)
  image.close()
  const oak=new T.CanvasTexture(canvas)
  oak.wrapS=oak.wrapT=T.RepeatWrapping
  oak.colorSpace=T.SRGBColorSpace
  const library=new Map()
  function grow({species,seed,height}){
    const key=species+'/'+seed
    if(library.has(key))return library.get(key)
    const tree=specimen(species,seed,oak),wood=new T.Group()
    wood.scale.setScalar(1/height)
    for(const part of [...tree.children]){
      if(part.isInstancedMesh && !part.count)continue
      const {position}=part.geometry.attributes
      if(!position?.count||!part.geometry.index?.count)continue
      if(!position.array.every(Number.isFinite)){
        // Never select an incomplete trunk. The district also carries
        // a continuous branch mesh and crown from this exact seed.
        wood.clear()
        break
      }
      delete part.axes
      part.material.defines={...part.material.defines,TREE:1}
      part.userData.level=part.castShadow=true
      shared.add(part.geometry)
      wood.add(part)
    }
    library.set(key,wood)
    return wood
  }
  const sphere=new T.Sphere()
  return (lod,kind)=>{
    const spec=lod.userData.specimen
    const [,medium,far]=lod.levels
    const near=spec.height>0?grow(spec):new T.Group()
    near.updateMatrix()
    near.matrixWorld.multiplyMatrices(lod.matrixWorld,near.matrix)
    for(const part of near.children)part.updateMatrixWorld(true)
    // A single stem-centred volume for every part. Keep the sphere for
    // frustum tests, but compare tier distances with the planted origin.
    const bounds=new T.Sphere(new T.Vector3().setFromMatrixPosition(lod.matrixWorld),0)
    for(const tier of [near,medium.object,far.object])for(const part of tier.children){
      if(!part.geometry.boundingSphere)part.geometry.computeBoundingSphere()
      sphere.copy(part.geometry.boundingSphere).applyMatrix4(part.matrixWorld)
      bounds.radius=Math.max(bounds.radius,bounds.center.distanceTo(sphere.center)+sphere.radius)
    }
    const range=medium.distance
    for(const part of near.children)emit(part,kind,part.isInstancedMesh?-3:-1,range,bounds)
    emit(medium.object.children[0],kind,-2,far.distance,bounds)
    emit(medium.object.children[1],kind,near.children.some(p=>p.isInstancedMesh)?-2:0,far.distance,bounds)
    for(const part of far.object.children)emit(part,kind,far.distance,Infinity,bounds)
  }
}
