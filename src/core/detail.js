import * as T from 'three'
import {mobile} from './device.js'
import {visibleInstances} from './visible.js'
import {occlusion} from './occlusion.js'
import {visiblePlants} from '../landscape/trees.js'
import {heightAt,groundDetail,groundRange} from '../landscape/terrain.js'

// The district groups and their bounds stay fixed after survey registration.
// Select detail by the nearest point of each batch, never its far edge.
export function sceneDetail(scene,surfaces){
  scene.updateMatrixWorld(true)
  // Rigid buildings, water and animated instances have static parent
  // transforms. Only the lights and their targets move in world space.
  scene.matrixWorldAutoUpdate=false
  const tiles=[],allCells=[],lods=[],signs=new Set()
  let cells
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
  function inspect(mesh){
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
      if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
      const box=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
      const {min,max}=box
      if(mobile)box.getBoundingSphere(sphere)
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
  }
  function attach(root){
    cells=new Map()
    if(root!==scene)root.traverse(plants.register)
    root.traverse(inspect)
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
    surfaces?.partition(cells,tiles,root)
    for(const cell of cells.values())allCells.push(cell)
    cells=null
    walls=null
    lastRange=lastScale=null
  }
  update.extend=attach
  const last=new T.Vector3(Infinity,Infinity,Infinity)
  const view=new T.Frustum(),projection=new T.Matrix4()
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
  // Cache a conservative colour list, never a rendered frame. Walking
  // admits a small step in any direction. While turning or above the roofs,
  // cover a short segment of the expected arc.
  const facing=new T.Quaternion(),forward=new T.Vector3(),lens=new T.Matrix4(),clip=new T.Matrix4()
  const prior=new T.Vector3(),attitude=new T.Quaternion(),step=new T.Vector3()
  const path=new T.Line3(),closest=new T.Vector3(),midpoint=new T.Matrix4()
  let lastScale,lastRange,lastFog,lastNear,lastZoom,cull,radius=0,lift=0,turn=0,drift=0,arc=false
  function covers(eye,rotation){
    if(!radius||Math.abs(eye.y-last.y)>lift||eye.distanceToSquared(last)>radius*radius)return false
    if(arc&&radius>drift){
      path.closestPointToPoint(eye,true,closest)
      if(eye.distanceToSquared(closest)>drift*drift)return false
    }
    return facing.angleTo(rotation)<=turn
  }
  function setView(camera,diagonal,moving,same,far){
    const {position:eye,quaternion:rotation}=camera
    const distance=step.length()
    const angle=moving?attitude.angleTo(rotation):0
    const elevated=moving&&eye.y-heightAt(eye.x,eye.z)>=14
    const climbing=moving&&Math.abs(step.y)>.02
    arc=elevated||climbing||angle>.018
    if(arc&&(!same||distance>12||angle>(elevated?.04:.095)))moving=false
    radius=moving?.43:0
    lift=moving?.05:0
    turn=moving?.042:0
    facing.copy(rotation)
    if(arc&&moving){
      // Bound both the sweep and its length. In a steady orbit each
      // step turns by another angle relative to the last measured step.
      // Allow for that accumulated drift from the straight segment.
      const steps=Math.min(4.2,.14/angle,22/distance)
      drift=.11+.5*steps*(steps+1)*distance*angle
      radius=steps*distance+drift
      // Centre the angular allowance halfway between the current and
      // projected orientations. A direction change simply misses the cache.
      step.multiplyScalar(steps)
      // Use the full 3D segment for climbs and descents. The wall test
      // needs the vertical extent as well as its horizontal allowance.
      if(climbing)lift=Math.abs(step.y)+drift
      path.start.copy(eye)
      path.end.addVectors(eye,step)
      facing.slerp(attitude,-.5*steps)
      turn=facing.angleTo(rotation)+.0015
      midpoint.makeRotationFromQuaternion(facing).setPosition(eye).invert()
    }
    projection.multiplyMatrices(clip,arc&&moving?midpoint:camera.matrixWorldInverse)
    view.setFromProjectionMatrix(projection)
    if(!moving)return
    // A visible point is at most diagonal times its forward depth from
    // the eye. Rotation by turn can change that depth by at most turn
    // times the distance. Widen each side by the resulting slope bound.
    forward.set(0,0,-1).applyQuaternion(facing)
    const extra=turn/(1/diagonal-turn)
    for(let i=0;i<6;i++){
      const plane=view.planes[i]
      if(i<4){
        plane.normal.addScaledVector(forward,extra).normalize()
        plane.constant=-plane.normal.dot(eye)
      }else plane.constant+=turn*diagonal*(i===4?far:camera.near)
      plane.constant+=arc?Math.max(0,-plane.normal.dot(step))+drift:radius
    }
  }
  // Measure detail from the nearest point of the accepted segment.
  // A wide orbit can move tens of metres sideways without coming any
  // closer to its target. Only the lateral allowance then affects LOD.
  function nearest(eye,sphere){
    if(arc&&radius>drift){
      path.closestPointToPoint(sphere.center,true,closest)
      return sphere.distanceToPoint(closest)-drift
    }
    return sphere.distanceToPoint(eye)-radius
  }
  // Perches need the surrounding roofs even when the camera faces away.
  // Share the existing world-space bounds without changing the draw list.
  update.nearby=(x,z,range,visit)=>{
    const near=({center,radius})=>(center.x-x)**2+(center.z-z)**2<=(range+radius)**2
    for(const cell of allCells){
      if(!near(cell.bounds))continue
      for(const item of cell.items)if(near(item.sphere))visit(item.mesh)
    }
  }
  function update(camera,modelVisible,pixels,range,casting,shadowView){
    const eye=camera.position
    if(mobile)boxes.travel(eye)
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
    const changed=range!==lastRange
    if(changed){
      for(const {level,distance} of lods)level.distance=distance*(range<1?.5:landRange)
      lastRange=range
    }
    const density=range===1?T.MathUtils.clamp(1080/pixels,1,1.75):1/range
    const fov=Math.tan(T.MathUtils.degToRad(camera.fov/2))/.58
    const scale=density*fov,landScale=scale*landRange
    // FogExp2 uses forward depth, not radial distance. Use the ray at
    // the corner of the viewport to keep even the outermost pixels safe.
    const diagonal=Math.hypot(1,.58*fov,.58*fov*camera.aspect)
    // A shadow refresh needs casters outside the visible street too.
    const near=casting?0:camera.near*diagonal+.05
    camera.updateMatrixWorld()
    const moved=!eye.equals(prior)||!camera.quaternion.equals(attitude)
    let far=camera.far,fog=scene.fog.density/diagonal
    clip.copy(camera.projectionMatrix)
    if(mobile&&near&&range<1&&moved&&far<28000){
      // Fast's fog horizon moves with altitude. Cull to the outer edge
      // of a band so a small climb can reuse the same visible streets.
      // The camera and rendered fog retain their exact distances.
      far=Math.ceil(far/32)*32
      fog=2.3/(far*diagonal)
      clip.elements[10]=-(far+camera.near)/(far-camera.near)
      clip.elements[14]=-2*far*camera.near/(far-camera.near)
    }
    const same=!changed&&near===lastNear&&scale===lastScale&&camera.zoom===lastZoom&&
      lens.equals(clip)&&Math.abs(lastFog-fog)<1e-12
    // Converge to the exact view on the first stationary frame.
    const reuse=!shadowView&&same&&(moved?covers(eye,camera.quaternion)&&plants.covers(eye,camera.zoom):!radius)
    const oldRadius=radius,oldLift=lift
    if(!reuse){
      step.subVectors(eye,prior)
      setView(camera,diagonal,moved&&mobile&&near>0&&range<=1,same,far)
      lens.copy(clip)
    }
    prior.copy(eye)
    attitude.copy(camera.quaternion)
    if(reuse)return cull&&hidden
    if(near&&!walls){
      walls=occlusion()
      for(const cell of allCells)for(const {mesh} of cell.items)walls.collect(mesh)
    }
    if(changed||near!==lastNear||camera.zoom!==lastZoom||!eye.equals(last)||radius!==oldRadius||lift!==oldLift){
      cull=near&&walls.update(camera,near,radius,lift)
      lastZoom=camera.zoom
      // Lettering is generated lazily. Release pixels even if the street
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
    boxes.clear(casting)
    plants.clear()
    surfaces?.clear()
    const pass=near&&range<=1?surfaces:null
    // A separate sun pass can reject whole districts outside the light's
    // projection. Keep the eye's distance bands for the remaining casters.
    if(shadowView)view.copy(shadowView)
    for(const cell of allCells){
      const cover=near||shadowView?coverage(cell.bounds):2
      const active=cover!==0&&!(cull&&walls.hidden(eye,cell.bounds,cell.low,cell.high))
      if(!active&&!cell.active)continue
      if(active!==cell.active)for(const group of cell.groups)group.visible=active
      cell.active=active
      for(const item of cell.items){
        const {mesh,sphere,levels}=item
        mesh.visible=false
        if(!active||shadowView&&!mesh.castShadow)continue
        const span=cover===2?2:coverage(sphere)
        if(!span)continue
        if(near&&item.bounds&&!view.intersectsBox(item.bounds))continue
        if(near&&item.front&&item.front.distanceToPoint(eye)<-.01-radius)continue
        if(!item.fixed){
          const metres=nearest(eye,sphere)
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
        if(item.plant&&near&&range<=1)plants.add(item,camera,view,cull&&walls,radius)
        if(item.stream){
          boxes.touch(item)
          if(near&&range<=1)boxes.add(item,view,cull&&walls,eye)
        }
        if(mesh.visible)pass?.include(mesh,item.stream)
      }
    }
    boxes.finish(pass)
    plants.finish()
    // Ground receives the sun shadow but never casts it. Only generate
    // its vertices for the colour view, including on shadow refreshes.
    if(shadowView)return
    for(const tile of tiles){
      const {mesh,levels,sphere,low,high}=tile
      const cover=coverage(sphere)
      mesh.visible=cover!==0&&!(cull&&walls.hidden(eye,sphere,low,high))
      if(!mesh.visible)continue
      if(mesh.userData.prepare){
        mesh.userData.prepare()
        const box=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
        box.getBoundingSphere(sphere)
        tile.low=box.min.y
        tile.high=box.max.y
        if(!coverage(sphere)){mesh.visible=false;continue}
      }
      const d=nearest(eye,sphere)*landScale
      groundDetail(mesh,levels,d<480?0:d<1100?1:d<2300?2:3,(cover===1||cull)&&view,cull&&walls,eye)
      pass?.include(mesh)
    }
    return cull&&hidden
  }
  attach(scene)
  return update
}
