import {distantLeaf} from '../architecture/doorLeaf.js'
import {windowShape} from './windowShapes.js'
import {buildingChunks} from './chunks.js'
import {unitBox} from './instanceGeometry.js'
import * as T from 'three'
import {profile} from '../engine/profile.js'
import {boxDepth,clipSphere,visibleInstances} from './visible.js'
import {eyeCell,occlusion} from './occlusion.js'
import {specimenView} from '../landscape/v2/specimenView.js'
import {visiblePlants,treeRange,fieldHorizon} from '../landscape/trees.js'
import {heightAt,groundDetail,groundRange,groundRevision,followRoad,prepareRoad,preparingRoad} from '../landscape/terrain.js'
import {valleyDraws} from '../lighting/valley.js'

// Object3D.clear() spreads the entire list into remove(), then searches
// and splices it once per child. Static workshop groups can have tens of
// thousands of children. Preserve the list object and original draw order.
function detachChildren(parent){
  const children=parent.children.slice()
  // Three's EventDispatcher stores subscribers by event name. A removal
  // listener can inspect the remaining siblings, so honour each removal
  // individually on observed groups, without the spread argument limit.
  if(parent._listeners?.childremoved?.length||children.some(child=>child._listeners?.removed?.length)){
    for(const child of children)parent.remove(child)
  }else{
    parent.children.length=0
    for(const child of children)child.parent=null
  }
  return children
}

// A depth draw needs only the eight corners. Reindex the original
// triangles so even edge-on faces keep their exact winding and diagonal.
function boxCaster(){
  const box=unitBox(),p=box.attributes.position
  const corners=new Float32Array(8*3)
  const indices=box.index.array.map(i=>{
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const k=(x>0?1:0)+(y>0?2:0)+(z>0?4:0)
    corners.set([x,y,z],k*3)
    return k
  })
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.BufferAttribute(corners,3))
  shape.setIndex(new T.BufferAttribute(indices,1))
  return shape
}

// Traverse compiler cuts in preorder. A parent spans its children at
// every finer level. When its coarse representation meets the pixel
// budget the entire subtree is one static index span.
function buildingSelection(mesh,shape){
  const levels=[shape,...shape.reliefLevels.map(l=>l.variant)]
  const nodes=shape.buildings.map(row=>{
    const sphere=new T.Sphere(new T.Vector3().fromArray(row),row[3]).applyMatrix4(mesh.matrixWorld)
    return {sphere,row,stop:row[4],last:(row.length-7)/2}
  })
  // Adjacent choices in one level coalesce. Whole and contiguous cuts
  // share the compiled indices, including a partially visible facade.
  const spans=new Uint32Array(nodes.length*3),cached=new Uint32Array(spans.length)
  const singles=[]
  let mixed,previous=0
  function variant(){
    const g=new T.BufferGeometry()
    g.attributes=shape.attributes
    g.boundingSphere=shape.boundingSphere
    shape.addEventListener('dispose',()=>g.dispose())
    return g
  }
  return (eye,view,walls,focal,margin)=>{
    let size=0
    for(let i=0;i<nodes.length;){
      const {sphere,row,stop,last}=nodes[i]
      if(!view.intersectsSphere(sphere)||walls&&walls.hidden(eye,sphere,sphere.center.y-sphere.radius,sphere.center.y+sphere.radius)){
        i=stop
        continue
      }
      const d=sphere.distanceToPoint(eye)-margin
      let choice=0
      while(choice<last&&shape.reliefLevels[choice].error*focal<d)choice++
      if(stop>i+1&&choice<=nodes[i+1].last){
        i++
        continue
      }
      i=stop
      const first=row[5+2*choice],end=first+row[6+2*choice]
      if(size&&spans[size-3]===choice&&spans[size-1]===first){
        spans[size-1]=end
        continue
      }
      spans[size++]=choice
      spans[size++]=first
      spans[size++]=end
    }
    if(!size)return null
    if(size===3){
      const level=levels[spans[0]],start=spans[1],count=spans[2]-start
      if(!start&&count===level.index.count)return level
      let single=singles[spans[0]]
      if(!single){
        singles[spans[0]]=single=variant()
        single.attributes=level.attributes
        single.setIndex(level.index)
      }
      single.setDrawRange(start,count)
      return single
    }
    if(!mixed){
      mixed=variant()
      if(import.meta.webgpu){
        // Each selection references resident, immutable index spans. A
        // mixed cut needs no scratch index buffer or per-turn upload.
        mixed.setIndex(shape.index)
        mixed.reliefCut={levels,spans,size:0}
      }else mixed.setIndex(new T.BufferAttribute(new shape.index.array.constructor(shape.index.count),1).setUsage(T.DynamicDrawUsage))
    }
    if(import.meta.webgpu){
      mixed.reliefCut.size=size
      return mixed
    }
    let changed=previous!==size
    for(let i=0;!changed&&i<size;i++)changed=spans[i]!==cached[i]
    if(changed){
      cached.set(spans.subarray(0,size))
      previous=size
      let count=0
      for(let i=0;i<size;i+=3){
        const indices=levels[spans[i]].index.array.subarray(spans[i+1],spans[i+2])
        mixed.index.array.set(indices,count)
        count+=indices.length
      }
      mixed.index.clearUpdateRanges()
      mixed.index.addUpdateRange(0,count)
      mixed.index.needsUpdate=true
      mixed.setDrawRange(0,count)
    }
    return mixed
  }
}

// The full colour pass can submit the selected streets without walking every
// source batch again. Keep the original tree for maps and shadow draws.
function colourView(scene){
  const view=new T.Scene(),streets=new T.Group()
  view.matrixWorldAutoUpdate=false
  view.fog=scene.fog
  view.add(streets)
  const fixed=view.children,selected=streets.children
  let roots
  function attach(cells,root){
    const managed=new Map()
    for(const cell of cells.values())for(const item of cell.items){
      managed.set(item.mesh,item)
      for(let p=item.mesh.parent;p&&p!==root&&!managed.has(p);p=p.parent)managed.set(p,null)
    }
    // Descend only through the plain groups leading to managed leaves.
    // Terrain blocks, LOD hierarchies and dynamic groups stay intact.
    function collect(node){
      const item=managed.get(node)
      if(item&&!node.children.length)item.direct=true
      else if(item===null&&node.isGroup&&node.visible&&!node.renderOrder)node.children.forEach(collect)
      else fixed.push(node)
    }
    if(root===scene)roots=scene.children.length
    for(const child of root.children)if(!child.userData.districts)collect(child)
  }
  function remove(nodes){
    selected.length=0
    let kept=0
    for(const node of fixed)if(!nodes.has(node))fixed[kept++]=node
    fixed.length=kept
  }
  const depth=new T.Scene(),paint=[]
  depth.matrixWorldAutoUpdate=false
  function render(camera,renderer,prime=false,visibility){
    // Streams, vehicles and weather follow the initial scene roots.
    const n=fixed.length
    const clear=renderer.autoClear
    try{
      for(let i=roots;i<scene.children.length;i++){
        const mesh=scene.children[i]
        fixed.push(mesh)
        // Every ID consumer must take part, even the shortest stream.
        // Depth-only occluders still have to amortise the extra draw.
        if(!prime||!mesh.visible||!mesh.count||!mesh.material?.visible)continue
        if(mesh.count<32&&!(visibility&&mesh.material.defines?.STATIC_RECORDS))continue
        const material=boxDepth(mesh.material)
        if(!material)continue
        depth.children.push(mesh)
        paint.push(material)
      }
      if(paint.length){
        for(let i=0;i<paint.length;i++){
          const mesh=depth.children[i],source=mesh.material
          mesh.material=paint[i]
          paint[i]=source
        }
        const colour=renderer.getRenderTarget()
        if(visibility)renderer.setRenderTarget(visibility)
        try{renderer.render(depth,camera)}
        finally{
          if(visibility){
            renderer.setRenderTarget(colour)
            renderer.clear(true,false,false)
          }
          for(let i=0;i<paint.length;i++)depth.children[i].material=paint[i]
        }
        // Replaying an ID must never change visibility. Read-only
        // depth allows an early rejection before the material lookup.
        if(visibility)for(const source of paint)if(source.defines.STATIC_RECORDS){
          source.depthWrite=false
          source.depthFunc=T.EqualDepth
        }
        renderer.autoClear=false
      }
      renderer.render(view,camera)
    }finally{
      if(visibility)for(const source of paint)if(source.defines.STATIC_RECORDS){
        source.depthWrite=true
        source.depthFunc=T.LessEqualDepth
      }
      depth.children.length=paint.length=0
      renderer.autoClear=clear
      fixed.length=n
    }
  }
  return {attach,remove,selected,render}
}

// The district groups and their bounds stay fixed after survey registration.
// Select detail by the nearest point of each batch, never its far edge.
export function sceneDetail(scene,surfaces,deposits,air){
  scene.updateMatrixWorld(true)
  // Rigid buildings, water and animated instances have static parent
  // transforms. Only the lights and their targets move in world space.
  scene.matrixWorldAutoUpdate=false
  const forwardView=import.meta.webgpu||!profile.compact?colourView(scene):null
  const chunks=buildingChunks()
  let lastPixels=0
  let groundVersion=groundRevision
  const tiles=[],groundBlocks=new Map(),allCells=new Set(),lods=new Set(),signs=new Set(),streets=new Map()
  const arrivals=[],lettering=new Set(),pendingSigns=[]
  let cells
  // A cell can reject whole streets before touching the individual
  // mesh and instance buffers.
  function register(batch){
    const {center,radius}=batch.sphere
    const size=radius<55?96:256
    const key=Math.floor(center.x/size)+65536*Math.floor(center.z/size)+(size===96?0:1e8)
    let cell=cells.get(key)
    if(!cell){
      cell={bounds:new T.Sphere(),low:Infinity,high:-Infinity,items:[],groups:[],active:true,reach:0}
      cells.set(key,cell)
    }
    cell.reach=Math.max(cell.reach,batch.fixed?Infinity:batch.levels?.[0].range??135)
    cell.bounds.union(batch.sphere)
    cell.low=Math.min(cell.low,batch.low)
    cell.high=Math.max(cell.high,batch.high)
    cell.items.push(batch)
    if(batch.mesh.userData.lazyTexture?.[0]==='sign')lettering.add(batch)
  }
  const boxes=visibleInstances(scene,nearest,()=>{invalid=true}),plants=visiblePlants(scene),specimens=specimenView()
  const caster=boxCaster()
  let walls,newWalls=false
  const wallRadius=180,wallTravel=80
  const wallOrigin=new T.Vector3()
  function indexWalls(cell){
    if(cell.reach<=800||cell.bounds.distanceToPoint(wallOrigin)>wallRadius)return
    for(const {mesh,sphere} of cell.items){
      if(sphere.distanceToPoint(wallOrigin)<=wallRadius)walls.collect(mesh,cell)
    }
    if(walls.owns(cell))newWalls=true
  }
  // Share the finer silhouettes across near batches. Preserve deliberately
  // polygonal shafts and towers with an explicit low side count.
  // A source shape can reference an entire decoded street packet.
  // Its optional close-up mesh must share the lifetime of that shape.
  const curves=new WeakMap()
  const profiles=new WeakMap()
  const distantSill=new T.BoxGeometry()
  function distantFrame(shape){
    if(profiles.has(shape))return profiles.get(shape)
    const frame=windowShape(shape.userData.joinery,'frame',true)
    shape.addEventListener('dispose',()=>frame.dispose())
    profiles.set(shape,frame)
    return frame
  }
  function fineShape(geometry){
    const {type,parameters}=geometry
    if(type!=='CylinderGeometry'&&type!=='SphereGeometry')return
    if(curves.has(geometry))return curves.get(geometry)
    let fine
    // A globe or a custom turning can already exceed the near mesh.
    if(type==='SphereGeometry'&&geometry.attributes.position.count<19*13)
      fine=new T.SphereGeometry(1,18,12)
    if(type==='CylinderGeometry'&&parameters.radialSegments===10){
      fine=new T.CylinderGeometry(parameters.radiusTop,parameters.radiusBottom,1,20)
    }
    if(fine)geometry.addEventListener('dispose',()=>fine.dispose())
    curves.set(geometry,fine)
    return fine
  }
  // Tall stack plumes are visible across the valley, well outside
  // the street query for individual pots. Index only tagged batches.
  const outlets=new Set()
  function inspect(mesh){
    if(mesh.userData.patches){
      groundBlocks.set(mesh,mesh.userData.patches.slice())
      tiles.push({mesh})
    }
    if(mesh.userData.specimen)return specimens.add(mesh)
    if(mesh.userData.specimenPart)return
    // A grazer's original box can be metres behind its current hooves.
    // Cull the moving mesh at draw time, outside the fixed street cells.
    if(mesh.userData.cow)return
    if(mesh.isLOD)for(const level of mesh.levels){
      const {distance}=level
      lods.add({level,distance})
      // The installer can yield across a quality change. Keep the source
      // distance intact so either pass applies the multiplier only once.
      if(lastRange)level.distance=distance*(lastRange<1?.5:Math.sqrt(lastRange))
    }
    if(!mesh.isMesh)return
    if(mesh.userData.flues)outlets.add(mesh)
    const {levels,groundLevels}=mesh.userData
    if(mesh.doorRows){
      const stream=boxes.register(mesh),alternateStream=boxes.register(mesh,distantLeaf)
      for(const row of mesh.doorRows){
        const {sphere,low,high}=row
        register({mesh,row,levels,sphere,low,high,stream,alternateStream,shape:mesh.geometry})
      }
      return
    }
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
      if(profile.compact)box.getBoundingSphere(sphere)
      const tile={mesh,grid:mesh.userData.grid,group:mesh.parent,levels:groundLevels,sphere,low:min.y,high:max.y,revision:mesh.userData.revision}
      tiles.push(tile)
      if(!groundBlocks.has(mesh.parent))groundBlocks.set(mesh.parent,[])
      const patches=groundBlocks.get(mesh.parent)
      patches.push(tile)
      if(!mesh.userData.grid)patches.irregular=true
    }else{
      const m=mesh.matrixWorld.elements,vertical=mesh.userData.vertical
      const upright=vertical&&!m[1]&&!m[9]&&m[5]===1
      // A fascia can be ten metres wide and only forty centimetres
      // high. Test its actual elevation against the roofline.
      const solid=(fixed||sign&&mesh.userData.level)&&!mesh.isInstancedMesh
      // Drape both the patch and its individual plants. Otherwise a
      // whole hedge high above the datum can be rejected at y=0 before
      // visiblePlants gets a chance to test the actual stems.
      const plant=mesh.userData.plant||mesh.userData.field
      const [base,top]=(upright||solid||plant)&&!mesh.userData.level?groundRange(sphere):[0,0]
      if(plant){
        sphere.center.y+=(base+top)/2
        sphere.radius+=(top-base)/2
      }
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
      const stream=levels&&!plant&&boxes.register(mesh)
      const fine=levels&&fineShape(mesh.geometry)
      const alternate=fine||(mesh.geometry.type==='DoorLeaf'&&distantLeaf)
      const alternateStream=stream&&alternate&&boxes.register(mesh,alternate)
      // The two native sun projections select from the same visible set.
      // Reuse the terrain-adjusted bounds for the narrower of the two.
      if(import.meta.webgpu&&mesh.castShadow)mesh.casterBounds=sphere
      register({mesh,levels,sphere,low,high,bounds,front,fixed,stream,alternateStream,plant,edges:0,shape:mesh.geometry,fine,direct:false})
    }
  }
  // Error is in local metres. Use the nearest possible eye and the
  // projected focal length, including zoom and the edge of the viewport.
  function reliefShape(item,eye,scale,focal,margin,shadow,occluders){
    const {mesh,shape,sphere}=item
    const {frontage,proxy,maxRange}=mesh.userData
    if(frontage){
      const [x,y,z,r,error]=frontage
      const d=Math.hypot(x-eye.x,y-eye.y,z-eye.z)
      const combined=!shadow&&d-r-margin>error*focal&&(d+r+margin)*scale<maxRange
      if(!!proxy!==combined)return false
    }
    if(shadow){
      mesh.geometry=shape.caster??shape
      return true
    }
    mesh.geometry=shape
    if(import.meta.webgpu&&maxRange>0&&maxRange<800&&!mesh.material.transparent){
      // Selection uses a swept eye and can be reused across frames.
      // Fade against the actual eye, using the same world-space bounds.
      mesh.reliefBounds=sphere
      mesh.reliefScale=scale
    }
    if(shape.buildings){
      const projected=focal*mesh.matrixWorld.getMaxScaleOnAxis()
      item.buildings??=buildingSelection(mesh,shape)
      const selected=item.buildings(eye,view,occluders,projected,margin)
      if(!selected)return false
      mesh.geometry=selected
      return true
    }
    if(shape.reliefLevels){
      const distance=sphere.distanceToPoint(eye)-margin
      const projected=focal*mesh.matrixWorld.getMaxScaleOnAxis()
      for(const {error,variant} of shape.reliefLevels){
        if(error*projected>=distance)break
        mesh.geometry=variant
      }
    }
    return true
  }
  // One set of seated transforms serves the close branches, middle
  // crowns and distant silhouette, including a newly arrived shadow pass.
  function plantShape({mesh,shape,sphere},distance,shadow){
    const {nearShape,nearRange=treeRange,horizonShape,field,relief}=mesh.userData
    // Colour streams split a large patch at the individual stems. A
    // shadow caster draws the whole batch, including the far field edge.
    if(nearShape&&distance<nearRange&&(!shadow||sphere.radius<=120))mesh.geometry=nearShape
    else if(horizonShape&&distance>(field?fieldHorizon:750))mesh.geometry=horizonShape
    else if(!relief)mesh.geometry=shape
  }
  function select(item,metres,scale,landScale,fog,range,perspective){
    const {mesh,levels}=item
    const path=Math.max(0,metres)*fog
    // At 2.6 optical depths less than 0.12% survives.
    if(path>2.6)return false
    const distance=metres*(mesh.userData.field?landScale:scale)*(1+path*path)
    if(levels){
      let i=levels.length-1
      while(i>=0&&levels[i].range<distance)i--
      if(i<0)return false
      mesh.count=levels[i].count
      if(item.alternateStream&&!item.fine)mesh.geometry=perspective&&distance>42?distantLeaf:item.shape
      if(item.shape.type==='WindowSill')mesh.geometry=perspective&&distance>28?distantSill:item.shape
      if(item.shape.type==='WindowFrame')mesh.geometry=perspective&&distance>42?distantFrame(item.shape):item.shape
      if(item.fine)mesh.geometry=range>1&&distance<22?item.fine:item.shape
    }else if(distance>=135)return false
    return true
  }
  function* attach(root,pending,roof,camera){
    cells=new Map()
    if(root===scene){
      for(const child of scene.children)if(!child.userData.districts)child.traverse(inspect)
    }else if(!pending)root.traverse(inspect)
    else{
      for(let i=0;i<pending.length;i++){
        plants.register(pending[i])
        inspect(pending[i])
        if(i%256===255)yield
      }
    }
    // Hosted streets already have an immutable backing store. Compress
    // only locally generated streets that cannot be fetched again.
    if(root.userData.assets)streets.set(root,cells)
    else chunks.register(cells.values())
    // Mirror cells under the district transforms. Three can then prune
    // entire hidden branches on every render, including a stationary view.
    // Keep the LOD hierarchy intact for the separate lamp shadow pass.
    // Moving one mesh at a time makes Three search and splice the
    // original child list for every piece. Rebuild each parent once.
    const moves=new Map()
    let processed=0
    for(const cell of cells.values()){
      if(++processed%32===0)yield
      const districts=new Map()
      for(const {mesh} of cell.items){
        const {parent}=mesh
        if(mesh.doorRows||!parent.isGroup||parent.parent?.isLOD||parent.children.length<32)continue
        if(!districts.has(parent))districts.set(parent,[])
        districts.get(parent).push(mesh)
      }
      for(const [parent,meshes] of districts){
        if(meshes.length<4)continue
        const group=new T.Group()
        if(!moves.has(parent))moves.set(parent,new Map())
        const targets=moves.get(parent)
        for(const mesh of meshes)targets.set(mesh,group)
        cell.groups.push(group)
      }
    }
    for(const [parent,targets] of moves){
      const children=detachChildren(parent)
      for(const mesh of children){
        const group=targets.get(mesh)
        if(group&&!group.parent){
          parent.add(group)
          group.updateMatrixWorld(true)
        }
        ;(group??parent).add(mesh)
      }
      if(children.length>=512)yield
    }
    if(pending&&lastRange){
      for(const mesh of pending)if(mesh.isLOD)mesh.update(camera)
      if(air.sun.castShadow){
        // Use the same eye, detail bands and shapes as a full shadow
        // refresh. The district is still detached from colour rendering.
        const landScale=lastScale*Math.sqrt(lastRange)
        for(const cell of cells.values())for(const item of cell.items){
          const {mesh,sphere}=item
          if(!mesh.castShadow)continue
          const metres=sphere.distanceToPoint(camera.position)
          mesh.visible=(!mesh.userData.maxRange||metres*lastScale<=mesh.userData.maxRange)&&
            (item.fixed||select(item,metres,lastScale,landScale,lastFog,lastRange,true))
          if(!mesh.visible)continue
          if(mesh.userData.relief&&!reliefShape(item,camera.position,lastScale,0,0,true)){
            mesh.visible=false
            continue
          }
          if(mesh.userData.rigidBox)mesh.geometry=caster
          if(mesh.userData.nearShape||mesh.userData.horizonShape)plantShape(item,metres*landScale,true)
          if(item.stream)boxes.touch(item)
        }
        air.addCasters(root)
        for(const cell of cells.values())for(const {mesh,shape,levels} of cell.items){
          mesh.geometry=shape
          if(levels)mesh.count=levels.at(-1).count
        }
      }
    }
    // Forward draws can extend the cached colour streams. The separate
    // surface capture needs a fresh list for its material substitutions.
    const refresh=!pending||invalid||!lastNear||surfaces&&lastRange<=1
    surfaces?.partition(cells,tiles,root,!refresh)
    forwardView?.attach(cells,root)
    let added=0
    for(const cell of cells.values()){
      allCells.add(cell)
      if(pending)skylineArrivals.add(cell)
      deposits.invalidate(cell)
      if(cell.reach>=800)roof?.invalidate(cell.bounds)
      // Tiles arrive independently. Distant additions and close-up
      // fittings cannot change the current street's occlusion index.
      if(walls)indexWalls(cell)
      if(!refresh)arrivals.push(cell)
      if(!refresh||!pending||!surfaces)continue
      const edges=clipSphere(view,cell.bounds)
      if(edges>=0)for(const {sphere,levels,fixed,mesh} of cell.items){
        if(edges&&clipSphere(view,sphere,edges)<0)continue
        if(!fixed){
          const distance=Math.max(0,nearest(last,sphere))
          const optical=distance*lastFog
          const scale=mesh.userData.field?lastScale*Math.sqrt(lastRange):lastScale
          if(optical>2.6||distance*scale*(1+optical*optical)>(levels?.[0].range??135))continue
        }
        added++
      }
      if(added>=512){
        invalid=true
        added=0
        yield true
      }
    }
    cells=null
    if(refresh)invalid=true
  }
  update.extend=attach
  update.remove=(root,nodes)=>{
    air.removeCasters(nodes,root)
    for(const cell of streets.get(root).values()){
      allCells.delete(cell)
      skylineArrivals.delete(cell)
      deposits.invalidate(cell)
      if(walls?.owns(cell))walls=null
      for(const item of cell.items){
        signs.delete(item)
        lettering.delete(item)
        if(item.stream)boxes.remove(item)
        if(item.alternateStream)boxes.remove(item,item.alternateStream)
      }
    }
    streets.delete(root)
    for(const entry of lods)if(nodes.has(entry.level.object))lods.delete(entry)
    for(const mesh of nodes){
      outlets.delete(mesh)
      if(mesh.userData.specimen)specimens.remove(mesh)
      plants.remove(mesh)
    }
    surfaces?.remove(nodes)
    forwardView?.remove(nodes)
    invalid=true
  }
  const last=new T.Vector3(Infinity,Infinity,Infinity)
  const view=new T.Frustum(),projection=new T.Matrix4()
  // Dynamic groups outside the cell index share the active view and fog limit.
  update.inView=sphere=>view.intersectsSphere(sphere)
  const hidden=sphere=>walls.test(last,sphere,sphere.center.y-sphere.radius,sphere.center.y+sphere.radius)
  // Cache a conservative colour list, never a rendered frame. Walking
  // admits a small step in any direction. While turning or above the roofs,
  // cover a short segment of the expected arc.
  const facing=new T.Quaternion(),forward=new T.Vector3(),lens=new T.Matrix4(),clip=new T.Matrix4()
  const prior=new T.Vector3(),attitude=new T.Quaternion(),step=new T.Vector3()
  const midpoint=new T.Matrix4()
  let inverseLengthSq=0
  // The same projected camera path serves all the distance tests for this view.
  function pathDistanceSq(eye,point){
    let x=point.x-eye.x,y=point.y-eye.y,z=point.z-eye.z
    if(inverseLengthSq){
      const t=Math.min(1,Math.max(0,(x*step.x+y*step.y+z*step.z)*inverseLengthSq))
      x-=t*step.x
      y-=t*step.y
      z-=t*step.z
    }
    return x*x+y*y+z*z
  }
  let invalid=true,lastScale,lastRange,lastFog,lastNear,lastZoom,cull,radius=0,lift=0,turn=0,drift=0,arc=false
  // Clearing the roofline can expose a whole shopping street at once.
  // Prepare run bounds and lettering ahead of the camera, even behind
  // walls. Visible geometry and textures never wait for this work.
  const aim=new T.Vector3(),origin=new T.Vector3(Infinity,Infinity,Infinity)
  const heading=new T.Vector3(),bearing=new T.Vector3()
  let nextLook=0,preparing,preparedRange
  // Both sets are live during a scan. Streets arriving after it finishes
  // need a pass of their own, even while the camera is stationary.
  const skylineArrivals=new Set()
  function* skyline(source){
    // The 54° chase view can bring distant streets into range as soon
    // as the camera clears the roofs. Include its offset from the pilot.
    const chase=!profile.compact&&lastRange>1
    const reach=chase?1700:900,margin=chase?20:0
    const scale=chase?Math.min(lastScale,Math.tan(27*Math.PI/180)/(.58*lastRange)):lastScale
    let n=0
    for(const cell of source){
      if(cell.bounds.distanceToPoint(origin)>reach)continue
      for(const item of cell.items){
        if(++n%32===0){
          yield
          if(!allCells.has(cell))break
        }
        if(!item.stream||item.chunk&&!item.chunk.loaded)continue
        const {center,radius}=item.sphere
        const d=item.sphere.distanceToPoint(origin)
        if(d>reach||(center.x-origin.x)*heading.x+(center.z-origin.z)*heading.z+radius<.4*d)continue
        boxes.prepare(item,(d-margin)*scale)
      }
    }
    skylineArrivals.clear()
  }
  update.prepareSkyline=(camera,renderer,deadline,city)=>{
    if(!profile.compact||import.meta.webgpu)prepareRoad(city,camera.position)
    if(performance.now()>=deadline)return
    if(!import.meta.webgpu)boxes.preparePage(renderer)
    const now=performance.now()
    if(now>=deadline)return
    if(now>=nextLook){
      nextLook=now+150
      pendingSigns.length=0
      const eye=camera.position
      camera.getWorldDirection(aim)
      // The chase camera pitches down in narrow streets. Keep preparing
      // the skyline in the direction of travel through that brief swing.
      bearing.copy(aim)
      if(!profile.compact&&lastRange>1&&Math.abs(aim.y)<.9999)bearing.setY(0).normalize()
      if(!import.meta.webgpu&&(preparedRange!==lastRange||origin.distanceToSquared(eye)>64**2||heading.dot(bearing)<.85)){
        preparedRange=lastRange
        origin.copy(eye)
        heading.copy(bearing)
        preparing=skyline(allCells)
      }
      for(const item of lettering){
        const {mesh,sphere,front}=item
        if(mesh.material.map.image||front&&front.distanceToPoint(eye)<-1)continue
        const d=sphere.distanceToPoint(eye)
        if(d>250||d*lastScale>165)continue
        const ahead=(sphere.center.x-eye.x)*aim.x+(sphere.center.z-eye.z)*aim.z
        if(ahead<(city?-.25:.45)*d||city?.hasSign(mesh.material.map))continue
        item.priority=d
        pendingSigns.push(item)
      }
      pendingSigns.sort((a,b)=>b.priority-a.priority)
    }
    while(pendingSigns.length&&performance.now()<deadline){
      const item=pendingSigns.pop(),{mesh}=item
      if(!lettering.has(item)||mesh.material.map.image)continue
      if(import.meta.webgpu){
        if(!city.prepareSign(mesh))pendingSigns.length=0
        continue
      }
      mesh.onBeforeRender()
      renderer.initTexture(mesh.material.map)
      signs.add(item)
    }
    if(import.meta.webgpu)return
    if(!preparing&&skylineArrivals.size)preparing=skyline(skylineArrivals)
    while(preparing&&performance.now()<deadline){
      if(preparing.next().done)preparing=null
    }
  }
  // A heading change keeps the local vertical fixed. The x and z
  // components of the relative quaternion measure its displacement.
  const relative=new T.Quaternion(),tilt=.003
  let yaw=false
  function levelTurn(from,to){
    relative.copy(from).conjugate().premultiply(to)
    return 4*(relative.x**2+relative.z**2)<=tilt**2
  }
  function covers(eye,rotation){
    if(!radius||Math.abs(eye.y-last.y)>lift||eye.distanceToSquared(last)>radius*radius)return false
    if(inverseLengthSq&&pathDistanceSq(last,eye)>drift*drift)return false
    return facing.angleTo(rotation)<=turn&&(!yaw||levelTurn(facing,rotation))
  }
  function setView(camera,diagonal,moving,far,indoors,driving,orbiting){
    const {position:eye,quaternion:rotation}=camera
    const distance=step.length()
    const angle=moving?attitude.angleTo(rotation):0
    const elevated=moving&&eye.y-heightAt(eye.x,eye.z)>=14
    // A kerb or a few centimetres of grade must not extrapolate
    // 32 frames of vertical travel and expose the streets behind walls.
    // covers() still rejects any eye outside the predicted volume.
    const climbing=moving&&Math.abs(step.y)>.02&&(elevated||distance>.5)
    // A steady car quickly leaves the walking allowance. Predict a few
    // steps, but don't turn a gentle road grade into a 32-frame climb.
    const rolling=driving&&moving&&!elevated&&distance>=.18&&distance<2.5&&angle<.018
    // At a close pivot a short turn still fits inside one street cell.
    // A long predicted arc here would expose the next row of buildings.
    const localTurn=orbiting&&!elevated&&!climbing&&distance<=.5&&angle<=.05
    arc=elevated||climbing||angle>.018&&!localTurn||rolling
    // Keep predicting camera motion when newly loaded streets force
    // a rebuild under the same projection.
    if(arc&&(!lens.equals(clip)||distance>12||angle>.095))moving=false
    radius=moving?(indoors?.72:localTurn?.5:.43):0
    // A tilt about a fixed target moves the eye vertically even on a
    // level street. Give it the vertical margin within the baked street cell.
    lift=moving?(orbiting?.3:.05):0
    turn=moving?(localTurn?.05:.042):0
    facing.copy(rotation)
    inverseLengthSq=0
    yaw=false
    if(arc&&moving){
      // Bound both the sweep and its length. In a steady orbit each
      // step turns by another angle relative to the last measured step.
      // Allow for that accumulated drift from the straight segment.
      // A steady climb can reuse many frames. Limit the swept angle
      // independently so banking doesn't pull entire side streets in.
      const bank=!profile.compact&&lastRange>1&&elevated&&angle>.003&&levelTurn(attitude,rotation)
      const steps=rolling?Math.min(4,1.1/distance):indoors&&!climbing?Math.min(9,.26/angle,.54/distance):
        Math.min(elevated||climbing?32:6,(profile.compact?.19:bank?.21:.14)/angle,28/distance)
      drift=(elevated?.45:.11)+.5*steps*(steps+1)*distance*angle
      radius=steps*distance+drift
      // Centre the angular allowance halfway between the current and
      // projected orientations. A direction change simply misses the cache.
      step.multiplyScalar(steps)
      // Use the full 3D segment for climbs and descents. The wall test
      // needs the vertical extent as well as its horizontal allowance.
      if(rolling)lift=Math.abs(step.y)+.05
      else if(climbing||orbiting)lift=Math.abs(step.y)+drift
      if(distance)inverseLengthSq=1/step.lengthSq()
      facing.slerp(attitude,-.5*steps)
      turn=facing.angleTo(rotation)+(rolling?.009:.0015)
      yaw=bank&&levelTurn(facing,rotation)
      midpoint.makeRotationFromQuaternion(facing).setPosition(eye).invert()
    }
    projection.multiplyMatrices(clip,arc&&moving?midpoint:camera.matrixWorldInverse)
    view.setFromProjectionMatrix(projection)
    if(!moving)return
    // A visible point is at most diagonal times its forward depth from
    // the eye. Rotation by turn can change that depth by at most turn
    // times the distance. Widen each side by the resulting slope bound.
    forward.set(0,0,-1).applyQuaternion(facing)
    const depth=1/diagonal-turn
    for(let i=0;i<6;i++){
      const plane=view.planes[i]
      if(i<4){
        // A yaw turns only the horizontal part of the plane normal.
        // For rotation q, the normal moves by 2|q.xyz × normal|.
        // Bound the vertical axis and residual tilt independently.
        const {x,z}=plane.normal
        const angle=yaw?Math.min(turn,turn*Math.hypot(x,z)+tilt):turn
        plane.normal.addScaledVector(forward,angle/depth).normalize()
        plane.constant=-plane.normal.dot(eye)
      }else plane.constant+=turn*diagonal*(i===4?far:camera.near)
      plane.constant+=arc?Math.max(0,-plane.normal.dot(step))+drift:radius
    }
  }
  // Measure detail from the nearest point of the accepted segment.
  // A wide orbit can move tens of metres sideways without coming any
  // closer to its target. Only the lateral allowance then affects LOD.
  function nearest(eye,sphere){
    return Math.sqrt(pathDistanceSq(eye,sphere.center))-sphere.radius-(inverseLengthSq?drift:radius)
  }
  // Perches need the surrounding roofs even when the camera faces away.
  // Share the existing world-space bounds without changing the draw list.
  update.nearby=(x,z,range,visit)=>{
    const near=({center,radius})=>(center.x-x)**2+(center.z-z)**2<=(range+radius)**2
    for(const cell of allCells){
      if(!near(cell.bounds))continue
      for(const item of cell.items)if(near(item.sphere))visit(item.mesh,item.low,item.high)
    }
  }
  update.nearby.outlets=visit=>outlets.forEach(visit)
  // Keep recent ground around the eye. A full aerial view may require
  // more than this target, so only reclaim tiles outside the current pass.
  const recent=new Map(),groundBudget=profile.groundBytes
  const valley=valleyDraws()
  let resident=0
  function touchGround(mesh){
    const {position,normal}=mesh.geometry.attributes
    let bytes=position.array.byteLength+normal.array.byteLength
    if(mesh.geometry.userData.roadLevel){
      const {groundXZ,uv}=mesh.geometry.attributes
      bytes+=mesh.geometry.index.array.byteLength+uv.array.byteLength+(groundXZ?.array.byteLength??0)
    }
    resident+=bytes-(recent.get(mesh)??0)
    recent.delete(mesh)
    recent.set(mesh,bytes)
  }
  function trimGround(eye){
    if(resident<=groundBudget)return
    for(const [mesh,bytes] of recent){
      if(mesh.visible&&mesh.parent.visible||preparingRoad(mesh)||mesh.userData.nearRoad(eye))continue
      mesh.userData.retire()
      recent.delete(mesh)
      resident-=bytes
      if(resident<=groundBudget)break
    }
  }
  function* visibleGround(eye,scale,horizon){
    for(const [group,patches] of groundBlocks){
      const bounds=group.userData.groundBounds
      const mask=clipSphere(view,bounds)
      group.visible=mask>=0&&(!group.userData.groundReady||group.userData.groundReady())
      if(!group.visible)continue
      const distance=eye?nearest(eye,bounds):0
      const sparse=group.userData.horizonOnly=!!horizon&&distance*scale>=2300
      // The block contains every tile centre. Allow another radius for
      // the individual tile spheres before choosing a single detail band.
      // The grid draws live outside the group of near meshes.
      if(eye&&!patches.irregular&&(distance-bounds.radius)*scale>=2300){
        group.visible=false
        if(!mask&&!cull)valley.block(patches,sparse)
        else for(const tile of patches){
          if(tile.mesh&&tile.revision!==tile.mesh.userData.revision)updateBounds(tile)
          if(mask&&clipSphere(view,tile.sphere,mask)<0)continue
          if(cull&&walls.hidden(eye,tile.sphere,tile.low,tile.high))continue
          valley.add(tile,3,horizon)
        }
        continue
      }
      yield* patches
    }
  }
  const terrainBox=new T.Box3()
  function updateBounds(tile){
    const {mesh}=tile
    terrainBox.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld)
    terrainBox.getBoundingSphere(tile.sphere)
    tile.low=terrainBox.min.y
    tile.high=terrainBox.max.y
    tile.revision=mesh.userData.revision
  }
  function update(camera,modelVisible,pixels,range,shadowView,indoors=false,driving=false,orbiting=false){
    let eye=camera.position
    specimens.update(camera,modelVisible,pixels)
    boxes.travel(eye)
    if(!modelVisible){
      valley.clear()
      camera.updateMatrixWorld()
      view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      for(const tile of visibleGround()){
        const {mesh,levels}=tile
        if(!mesh){
          if(view.intersectsSphere(tile.sphere))valley.add(tile,0)
          continue
        }
        mesh.visible=view.intersectsObject(mesh)
        if(!mesh.visible)continue
        groundDetail(mesh,levels,0)
        touchGround(mesh)
      }
      trimGround(eye)
      surfaces?.clear()
      if(forwardView)forwardView.selected.length=0
      boxes.clear()
      plants.clear()
      invalid=true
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
    const near=shadowView?0:camera.near*diagonal+.05
    camera.updateMatrixWorld()
    const moved=!eye.equals(prior)||!camera.quaternion.equals(attitude)
    const road=import.meta.webgpu&&profile.compact&&driving
    let far=camera.far,fog=scene.fog.density/diagonal
    clip.copy(camera.projectionMatrix)
    // FogExp2 transmits less than one part in 1024 at this depth.
    // Clip the selection frustum before touching terrain buffers. Keep
    // the projection and atmospheric shading of the actual camera intact.
    // Fog clipping, the predicted view cone and eye-to-wall occlusion
    // assume converging rays. Survey elevations use parallel projection.
    const perspective=!camera.isOrthographicCamera
    if(perspective&&near&&range>=1&&scene.fog.density*far>2.65){
      far=Math.ceil(2.65/scene.fog.density/64)*64
      clip.elements[10]=-(far+camera.near)/(far-camera.near)
      clip.elements[14]=-2*far*camera.near/(far-camera.near)
    }else if(perspective&&near&&range<1&&moved&&far<28000){
      // Fast's fog horizon moves with altitude. Cull to the outer edge
      // of a band so a small climb can reuse the same visible streets.
      // The camera and rendered fog retain their exact distances.
      far=Math.ceil(far/32)*32
      fog=2.3/(far*diagonal)
      clip.elements[10]=-(far+camera.near)/(far-camera.near)
      clip.elements[14]=-2*far*camera.near/(far-camera.near)
    }
    if(chunks.travel(eye,scale))invalid=true
    if(groundVersion!==groundRevision){
      groundVersion=groundRevision
      invalid=true
    }
    const same=pixels===lastPixels&&!invalid&&!changed&&near===lastNear&&scale===lastScale&&camera.zoom===lastZoom&&
      lens.equals(clip)&&Math.abs(lastFog-fog)<1e-12
    // Converge to the exact view on the first stationary frame.
    const reuse=!shadowView&&same&&(moved?covers(eye,camera.quaternion)&&plants.covers(eye,camera.zoom):!radius)
    const oldRadius=radius,oldLift=lift
    if(!reuse){
      step.subVectors(eye,prior)
      setView(camera,diagonal,perspective&&moved&&near>0,far,profile.compact&&indoors&&range===1,road,orbiting)
      // The sun uses the full far plane. A shadow refresh must not
      // invalidate the predicted colour frustum on the following frame.
      if(!shadowView)lens.copy(clip)
    }
    // A sun refresh renders from the same eye immediately before
    // colour. Keep the previous colour pose for motion prediction.
    if(!shadowView){
      // Full-size road cuts are built from the survey as we approach.
      // Start the next cut on foot too, before it enters the near view.
      if(!profile.compact||import.meta.webgpu)
        followRoad(eye,(profile.compact?driving:!orbiting)?prior:null)
      prior.copy(eye)
      attitude.copy(camera.quaternion)
    }
    if(reuse){
      if(!arrivals.length)return cull&&hidden
      // Append with the same eye, swept frustum and distance bands as
      // the retained streets. Do not repack the city or terrain.
      eye=last
    }else{
      // A distant wall can only improve rejection. Index nearby streets
      // with a margin for walking, and skip the index above roof height.
      // Extending the world in flight should never scan every Oxford wall.
      const street=perspective&&near&&eye.y-heightAt(eye.x,eye.z)<32
      const rebuild=street&&(!walls||wallOrigin.distanceToSquared(eye)>wallTravel**2)
      if(rebuild){
        wallOrigin.copy(eye)
        walls=occlusion(eye,wallTravel)
        for(const cell of allCells)indexWalls(cell)
      }
      if(rebuild||newWalls||changed||near!==lastNear||camera.zoom!==lastZoom||!eye.equals(last)||radius!==oldRadius||lift!==oldLift){
        cull=street&&walls.update(camera,near,radius,lift)
        newWalls=false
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
      lastPixels=pixels
      lastNear=near
      lastFog=fog
      last.copy(eye)
      invalid=false
      lastScale=scale
      boxes.clear(!!shadowView)
      plants.clear()
      surfaces?.clear()
      if(forwardView)forwardView.selected.length=0
    }
    const pass=near?(range<=1?surfaces:surfaces?.forward):null
    const direct=near&&forwardView?.selected
    // A separate sun pass can reject whole districts outside the light's
    // projection. Keep the eye's distance bands for the remaining casters.
    if(shadowView)view.copy(shadowView)
    const skyline=profile.compact&&near&&range===1
    const focal=pixels*camera.projectionMatrix.elements[5]
    // Limit estimated displacement to half a pixel at the screen edge.
    const projectionLimit=perspective?focal*diagonal:Infinity
    // A field uses landScale and a building uses scale. Reject a complete
    // cell only when even the longer range cannot reach its nearest point.
    const baked=perspective&&near&&near<=1&&scale<=2&&radius<=.5&&lift<=.3&&fog<.02
      ?eyeCell(eye.x,eye.y,eye.z):null
    const cellScale=Math.min(scale,landScale)
    for(const cell of reuse?arrivals:allCells){
      const cover=clipSphere(view,cell.bounds)
      const depth=cover>=0?Math.max(0,nearest(eye,cell.bounds)):0
      const optical=depth*fog
      const active=cover>=0&&depth*cellScale*(1+optical*optical)<=cell.reach&&
        !(cull&&walls.hidden(eye,cell.bounds,cell.low,cell.high))
      if(!active&&!cell.active)continue
      if(active!==cell.active)for(const group of cell.groups)group.visible=active
      cell.active=active
      const minimumRadius=skyline&&depth>1000 ? .75*depth*Math.exp(optical*optical)/focal : 0
      for(const item of cell.items){
        const {mesh,sphere}=item
        if(mesh.geometry===caster)mesh.geometry=item.shape
        mesh.visible=false
        if(item.chunk&&!item.chunk.loaded)continue
        if(!active||shadowView&&!mesh.castShadow)continue
        if(baked!==null&&mesh.userData.hiddenCells?.includes(baked))continue
        if(mesh.userData.maxRange&&nearest(eye,sphere)*scale>mesh.userData.maxRange)continue
        if((item.row?.radius??mesh.userData.featureRadius??sphere.radius)<minimumRadius&&!item.plant)continue
        const edges=cover&&clipSphere(view,sphere,cover)
        if(edges<0)continue
        if(edges&&near&&item.bounds&&!view.intersectsBox(item.bounds))continue
        if(near&&item.front&&item.front.distanceToPoint(eye)<-.01-radius)continue
        if(!item.fixed&&!select(item,nearest(eye,sphere),scale,landScale,fog,range,perspective))continue
        mesh.visible=!cull||!walls.hidden(eye,sphere,item.low,item.high)
        if(!mesh.visible)continue
        if(mesh.userData.relief&&!reliefShape(item,eye,scale,projectionLimit,radius+lift,shadowView,cull&&walls)){
          mesh.visible=false
          continue
        }
        // Keep the frontage/proxy decision and the close relief variant.
        // Authored distant silhouettes take precedence over simplification.
        if(mesh.userData.nearShape||mesh.userData.horizonShape)plantShape(item,nearest(eye,sphere)*landScale,shadowView)
        item.edges=edges
        if(shadowView&&mesh.userData.rigidBox)mesh.geometry=caster
        if(mesh.userData.sign&&mesh.userData.lazyTexture)signs.add(item)
        if(item.plant&&near)plants.add(item,camera,view,cull&&walls,radius,eye,landScale)
        if(item.stream){
          boxes.touch(item)
          if(near)boxes.add(item,view,cull&&walls,eye,perspective?radius:undefined,scale)
        }
        if(mesh.visible){
          if(direct&&item.direct)direct.push(mesh)
          else pass?.include(mesh,item.stream)
        }
      }
    }
    boxes.finish(pass)
    plants.finish()
    arrivals.length=0
    if(reuse)return cull&&hidden
    valley.clear()
    // Ground receives the sun shadow but never casts it. Only generate
    // its vertices for the colour view, including on shadow refreshes.
    if(shadowView){
      for(const group of groundBlocks.keys())group.visible=false
      return
    }
    for(const tile of visibleGround(eye,landScale,range<=1&&pass)){
      if(tile.mesh&&tile.revision!==tile.mesh.userData.revision)updateBounds(tile)
      const {levels,sphere,low,high}=tile
      const cover=clipSphere(view,sphere)
      if(tile.mesh)tile.mesh.visible=false
      if(cover<0||cull&&walls.hidden(eye,sphere,low,high))continue
      const distance=nearest(eye,sphere)*landScale
      if(distance>=480){
        valley.add(tile,distance<1100?1:distance<2300?2:3,pass)
        continue
      }
      const mesh=tile.mesh??tile.nearMesh(tile)
      if(mesh.userData.prepare){
        mesh.userData.prepare()
        updateBounds(tile)
        if(clipSphere(view,sphere)<0){
          mesh.visible=false
          touchGround(mesh)
          continue
        }
      }
      const d=nearest(eye,sphere)*landScale
      groundDetail(mesh,levels,d<480?0:d<1100?1:d<2300?2:3,(cover||cull)&&view,cull&&walls,eye)
      touchGround(mesh)
      pass?.include(mesh)
    }
    trimGround(eye)
    return cull&&hidden
  }
  for(const _ of attach(scene)){}
  for(const root of scene.children)if(root.userData.districts){
    for(const group of root.children)for(const _ of attach(group)){}
  }
  update.forward=forwardView
  return update
}
