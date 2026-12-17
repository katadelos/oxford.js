import * as T from 'three'
import {mobile} from './device.js'
import {visibleInstances} from './visible.js'
import {occlusion} from './occlusion.js'
import {visiblePlants} from '../landscape/trees.js'
import {groundDetail,groundRange} from '../landscape/terrain.js'

// The district groups and their bounds stay fixed after survey registration.
// Select detail by the nearest point of each batch, never its far edge.
export function sceneDetail(scene,surfaces){
  scene.updateMatrixWorld(true)
  // Rigid buildings, water and animated instances have static parent
  // transforms. Only the lights and their targets move in world space.
  scene.matrixWorldAutoUpdate=false
  const tiles=[],cells=new Map(),lods=[],signs=new Set()
  // A cell can reject whole streets before touching the individual
  // mesh and instance buffers.
  function register(batch){
    const {center,radius}=batch.sphere
    const size=radius<55?96:256
    const key=Math.floor(center.x/size)+65536*Math.floor(center.z/size)+(size===96?0:1e8)
    let cell=cells.get(key)
    if(!cell){
      cell={bounds:new T.Sphere(),low:Infinity,high:-Infinity,items:[],groups:[],active:true}
      cells.set(key,cell)
    }
    cell.bounds.union(batch.sphere)
    cell.low=Math.min(cell.low,batch.low)
    cell.high=Math.max(cell.high,batch.high)
    cell.items.push(batch)
  }
  const boxes=visibleInstances(scene),plants=visiblePlants(scene)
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
    const fixed=!levels&&!groundLevels&&!sign
    const interior=mesh.userData.level&&!mesh.isInstancedMesh&&
      (mesh.material.isMeshBasicMaterial||mesh.material.isMeshPhongMaterial)
    if(fixed&&(!mesh.frustumCulled||!mesh.visible||mesh.parent.isLOD||
      !interior&&!mesh.material.isMeshLambertMaterial||mesh.isInstancedMesh&&!mesh.boundingSphere))return
    if(!mesh.boundingSphere&&!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere()
    const sphere=(mesh.boundingSphere||mesh.geometry.boundingSphere).clone().applyMatrix4(mesh.matrixWorld)
    if(groundLevels){
      mesh.geometry.computeBoundingBox()
      const {min,max}=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
      tiles.push({mesh,levels:groundLevels,sphere,low:min.y,high:max.y})
    }else{
      const m=mesh.matrixWorld.elements,vertical=mesh.userData.vertical
      const upright=vertical&&!m[1]&&!m[9]&&m[5]===1
      const solid=fixed&&!mesh.isInstancedMesh
      const [base,top]=(upright||solid)&&!mesh.userData.level?groundRange(sphere):[0,0]
      let low=upright?vertical[0]+m[13]+base:sphere.center.y-sphere.radius
      let high=upright?vertical[1]+m[13]+top:sphere.center.y+sphere.radius
      let bounds,front
      if(solid){
        const geometry=mesh.geometry
        if(!geometry.boundingBox)geometry.computeBoundingBox()
        bounds=geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
        bounds.min.y+=base
        bounds.max.y+=top
        low=bounds.min.y
        high=bounds.max.y
        sphere.center.y+=(base+top)/2
        sphere.radius+=(top-base)/2
      }
      if((mesh.userData.sign||mesh.material.isMeshPhongMaterial)&&mesh.material.side===T.FrontSide&&
        mesh.geometry.type==='PlaneGeometry'&&!m[4]&&!m[6])
        front=new T.Plane(new T.Vector3(0,0,1)).applyMatrix4(mesh.matrixWorld)
      const stream=mobile&&levels&&boxes.register(mesh)
      const plant=mobile&&(mesh.userData.plant||mesh.userData.field)
      register({mesh,levels,sphere,low,high,bounds,front,fixed,stream,plant,inside:false,shape:mesh.geometry,fine:levels&&fineShape(mesh.geometry)})
    }
  })
  // Mirror cells under the district transforms. Three can then prune
  // entire hidden branches on every render, including a stationary view.
  // Keep the LOD hierarchy intact for the separate lamp shadow pass.
  for(const cell of cells.values()){
    const districts=new Map()
    for(const {mesh} of cell.items){
      const {parent}=mesh
      if(!parent.isGroup||parent.parent?.isLOD||parent.children.length<32)continue
      if(!districts.has(parent))districts.set(parent,[])
      districts.get(parent).push(mesh)
    }
    for(const [parent,meshes] of districts){
      if(meshes.length<4)continue
      const group=new T.Group()
      parent.add(group)
      group.updateMatrixWorld(true)
      group.add(...meshes)
      cell.groups.push(group)
    }
  }
  const last=new T.Vector3(Infinity,Infinity,Infinity)
  const view=new T.Frustum(),projection=new T.Matrix4(),previous=new T.Matrix4()
  // A batch fully inside the view needs no further clipping of its
  // individual runs. This is common looking down across whole streets.
  function coverage({center,radius}){
    let result=2
    for(let i=0;i<6;i++){
      const d=view.planes[i].distanceToPoint(center)
      if(d< -radius)return 0
      if(d<radius)result=1
    }
    return result
  }
  const hidden=sphere=>walls.test(last,sphere,sphere.center.y-sphere.radius,sphere.center.y+sphere.radius)
  let lastScale,lastRange,lastFog,lastNear,cull
  return (camera,modelVisible,pixels,range,casting)=>{
    const eye=camera.position
    if(!modelVisible){
      if(lastScale!=null)for(const {mesh,levels} of tiles)groundDetail(mesh,levels,0)
      surfaces?.clear()
      boxes.clear()
      plants.clear()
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
    camera.updateMatrixWorld()
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    if(near===lastNear&&scale===lastScale&&lastFog===fog&&projection.equals(previous))return cull&&hidden
    view.setFromProjectionMatrix(projection)
    previous.copy(projection)
    if(near&&!walls){
      walls=occlusion()
      for(const cell of cells.values())for(const {mesh} of cell.items)walls.collect(mesh)
    }
    if(near!==lastNear||!eye.equals(last)){
      cull=near&&walls.update(eye,near)
      // Lettering is generated lazily. Release canvases even if the street
      // has already gone out of view by the time we walk away from it.
      for(const item of signs){
        const {mesh,sphere}=item
        const texture=mesh.material.map
        if(sphere.distanceToPoint(eye)*scale>180){
          signs.delete(item)
          if(!texture.image)continue
          texture.dispose()
          texture.image.width=0
          texture.image=null
        }
      }
    }
    lastNear=near
    lastFog=fog
    last.copy(eye)
    lastScale=scale
    boxes.clear()
    plants.clear()
    surfaces?.clear()
    const pass=near&&range<=1?surfaces:null
    for(const cell of cells.values()){
      const cover=near?coverage(cell.bounds):2
      const active=cover!==0&&!(cull&&walls.hidden(eye,cell.bounds,cell.low,cell.high))
      if(!active&&!cell.active)continue
      if(active!==cell.active)for(const group of cell.groups)group.visible=active
      cell.active=active
      for(const item of cell.items){
        const {mesh,sphere,levels}=item
        mesh.visible=false
        if(!active)continue
        const span=cover===2?2:coverage(sphere)
        if(!span)continue
        if(near&&item.bounds&&!view.intersectsBox(item.bounds))continue
        if(near&&item.front&&item.front.distanceToPoint(eye)<-.01)continue
        if(!item.fixed){
          const metres=sphere.distanceToPoint(eye)
          const path=Math.max(0,metres)*fog
          // At 2.6 optical depths less than 0.12% survives.
          if(path>2.6)continue
          const distance=metres*(mesh.userData.field?landScale:scale)*(1+path*path)
          if(levels){
            let i=levels.length-1
            while(i>=0&&levels[i].range<distance)i--
            if(i<0)continue
            mesh.count=levels[i].count
            if(item.fine)mesh.geometry=range>1&&distance<22?item.fine:item.shape
          }else if(distance>=135)continue
        }
        mesh.visible=!cull||!walls.hidden(eye,sphere,item.low,item.high)
        if(!mesh.visible)continue
        item.inside=span===2&&!cull
        if(mesh.userData.sign&&!mesh.material.map.isCanvasTexture)signs.add(item)
        if(item.plant&&near&&range<=1)plants.add(item,camera,view,cull&&walls)
        if(item.stream&&near&&range<=1){
          boxes.add(item,view,cull&&walls,eye)
          pass?.add(mesh)
        }
      }
    }
    boxes.finish(pass)
    plants.finish()
    for(const {mesh,levels,sphere,low,high} of tiles){
      const cover=near?coverage(sphere):2
      mesh.visible=cover!==0&&!(cull&&walls.hidden(eye,sphere,low,high))
      if(!mesh.visible)continue
      const d=sphere.distanceToPoint(eye)*landScale
      groundDetail(mesh,levels,d<480?0:d<1100?1:d<2300?2:3,(cover===1||cull)&&view,cull&&walls,eye)
    }
    return cull&&hidden
  }
}
