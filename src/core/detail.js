import * as T from 'three'
import {occlusion} from './occlusion.js'
import {groundRange} from '../landscape/terrain.js'

// The district groups and their bounds stay fixed after survey registration.
// Select detail by the nearest point of each batch, never its far edge.
export function sceneDetail(scene){
  scene.updateMatrixWorld(true)
  // Rigid buildings, water and animated instances have static parent
  // transforms. Only the lights and their targets move in world space.
  scene.matrixWorldAutoUpdate=false
  const tiles=[],batches=[],lods=[]
  let walls
  // Share the finer silhouettes across near batches. Preserve deliberately
  // polygonal shafts and towers with an explicit low side count.
  const curves=new Map()
  function fineShape(geometry){
    const {type,parameters}=geometry
    if(type!=='CylinderGeometry'&&type!=='SphereGeometry')return
    if(curves.has(geometry))return curves.get(geometry)
    let fine
    if(type==='SphereGeometry')fine=new T.SphereGeometry(1,18,12)
    if(type==='CylinderGeometry'&&parameters.radialSegments===10){
      fine=new T.CylinderGeometry(parameters.radiusTop,parameters.radiusBottom,1,20)
    }
    curves.set(geometry,fine)
    return fine
  }
  scene.traverse(mesh=>{
    if(mesh.isLOD)for(const level of mesh.levels)lods.push({level,distance:level.distance})
    if(!mesh.isMesh)return
    const {levels,groundLevels}=mesh.userData
    const sign=mesh.material.isMeshBasicMaterial&&mesh.material.map
    if(!levels&&!groundLevels&&!sign)return
    if(!mesh.boundingSphere&&!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere()
    const sphere=(mesh.boundingSphere||mesh.geometry.boundingSphere).clone().applyMatrix4(mesh.matrixWorld)
    if(groundLevels){
      mesh.geometry.computeBoundingBox()
      const {min,max}=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
      tiles.push({mesh,levels:groundLevels,sphere,low:min.y,high:max.y})
    }else{
      const m=mesh.matrixWorld.elements,vertical=mesh.userData.vertical
      const upright=vertical&&!m[1]&&!m[9]&&m[5]===1
      const [base,top]=upright&&!mesh.userData.level?groundRange(sphere):[0,0]
      const low=upright?vertical[0]+m[13]+base:sphere.center.y-sphere.radius
      const high=upright?vertical[1]+m[13]+top:sphere.center.y+sphere.radius
      batches.push({mesh,levels,sphere,low,high,shape:mesh.geometry,fine:levels&&fineShape(mesh.geometry)})
    }
  })
  const last=new T.Vector3(Infinity,Infinity,Infinity)
  let lastScale,lastRange,lastFog,lastNear
  return (camera,modelVisible,pixels,range,casting)=>{
    const eye=camera.position
    if(!modelVisible){
      if(lastScale!=null)for(const {mesh} of tiles)mesh.visible=true
      lastScale=null
      return
    }
    // The ranges assume a 1080-pixel view at 60 degrees. Terrain,
    // hedges and trees already have kilometre-scale coverage.
    const landRange=Math.sqrt(range)
    if(range!==lastRange){
      for(const {level,distance} of lods)level.distance=distance*(range<1?.5:landRange)
      lastRange=range
    }
    const density=range===1?T.MathUtils.clamp(1080/pixels,1,1.75):1/range
    const fov=Math.tan(T.MathUtils.degToRad(camera.fov/2))/.58
    const scale=density*fov,landScale=scale*landRange
    // FogExp2 uses forward depth, not radial distance. Use the ray at
    // the corner of the viewport to keep even the outermost pixels safe.
    const diagonal=Math.hypot(1,.58*fov,.58*fov*camera.aspect)
    const fog=scene.fog.density/diagonal
    // A shadow refresh needs casters outside the visible street too.
    const near=casting?0:camera.near*diagonal+.05
    if(near===lastNear&&scale===lastScale&&lastFog===fog&&eye.equals(last))return
    if(near&&!walls){
      walls=occlusion()
      for(const {mesh} of batches)walls.collect(mesh)
    }
    const cull=near&&walls.update(eye,near)
    lastNear=near
    lastFog=fog
    last.copy(eye)
    lastScale=scale
    for(const {mesh,levels,sphere,low,high,shape,fine} of batches){
      const metres=sphere.distanceToPoint(eye)
      const path=Math.max(0,metres)*fog
      // After 2.6 optical depths less than 0.12% survives. Shed
      // subpixel fittings first as visibility falls in rain and snow.
      const distance=metres*(mesh.userData.field?landScale:scale)*(1+path*path)
      if(levels&&path>2.6){mesh.visible=false;continue}
      if(fine)mesh.geometry=range>1&&distance<22?fine:shape
      if(levels){
        let i=levels.length-1
        while(i>=0&&levels[i].range<distance)i--
        mesh.visible=i>=0
        if(i>=0){
          if(cull&&walls.hidden(eye,sphere,low,high))mesh.visible=false
          else mesh.count=levels[i].count
        }
      }else{
        mesh.visible=distance<135
        if(distance>180&&mesh.userData.sign&&mesh.material.map.image){
          const texture=mesh.material.map
          texture.dispose()
          texture.image.width=0
          texture.image=null
        }
      }
    }
    for(const {mesh,levels,sphere,low,high} of tiles){
      mesh.visible=!cull||!walls.hidden(eye,sphere,low,high)
      if(!mesh.visible)continue
      const d=sphere.distanceToPoint(eye)*landScale
      const {start,count}=levels[d<480?0:d<1100?1:d<2300?2:3]
      mesh.geometry.setDrawRange(start,count)
    }
  }
}
