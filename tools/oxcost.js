// Runs on the paused render page. Colour streams wrap shared attributes
// in plain BufferGeometry, so remember the workshop type before culling.
const sources=new Map()
function classify(g){
  if(g.type==='BoxGeometry')return 'Boxes'
  if(g.userData.joinery)return g.type+' '+g.userData.joinery.kind
  return g.type
}

function category(mesh,material,rigid){
  if(mesh.userData.sign)return 'Signs'
  if(material.name==='Oxford ground'||mesh.userData.groundLevels)return 'Terrain'
  if(material.uniforms?.clock&&material.uniforms.terrain)return 'Waterways'
  if(mesh.name)return mesh.name
  if(mesh.userData.plant)return 'Vegetation'
  if(mesh.userData.field)return 'Fields'
  if(rigid)return 'Rigid boxes'
  const g=mesh.geometry,source=sources.get(g.attributes.position.id)
  if(source)return source
  if(material.defines?.PANE)return 'WindowGlass'
  if(g.type==='BufferGeometry'&&mesh.userData.level)return 'Custom architecture'
  return classify(g)
}

// Use identical group, draw range and transparency rules for the local workshop.
export function submission(T,mesh,material,group){
  if(!material?.visible||material.defines?.ACTOR)return
  const g=mesh.geometry,position=g.attributes.position
  if(!position)return
  const instances=mesh.isInstancedMesh?mesh.count:g.isInstancedBufferGeometry?g.instanceCount:1
  if(!instances||!Number.isFinite(instances))return
  const {start,count}=g.drawRange
  // The daylight shader selects the visible half of rigid boxes. Don't
  // invoke render callbacks, which can create textures or issue GL calls.
  const rigid=mesh.onBeforeRender.name==='boxFaces'
  const elements=rigid?18:count
  const first=Math.max(start,group?.start??0)
  const end=Math.min(start+elements,g.index?.count??position.count,group?group.start+group.count:Infinity)
  const triangles=Math.floor((end-first)/3)
  if(triangles<=0)return
  const passes=material.transparent&&material.side===T.DoubleSide&&!material.forceSinglePass?2:1
  return {instances,passes,first,triangles,rigid}
}

function tally({T,scene,camera,grid},limit){
  const frustum=new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const groups=new Map(),batches=[]
  function draw(mesh,material,group){
    const cost=submission(T,mesh,material,group)
    if(!cost)return
    const {instances,passes,triangles,rigid}=cost
    const kind=category(mesh,material,rigid)
    let groupCost=groups.get(kind)
    if(!groupCost){
      groupCost={kind,calls:0,triangles:0,instances:0,single:0}
      groups.set(kind,groupCost)
    }
    groupCost.calls+=passes
    groupCost.instances+=instances*passes
    groupCost.triangles+=triangles*instances*passes
    if(instances===1)groupCost.single+=passes
    if(limit)batches.push({mesh,kind,instances,triangles:triangles*instances*passes})
  }
  function count(mesh){
    if(!mesh.layers.test(camera.layers))return
    if(mesh.isLOD&&mesh.autoUpdate)mesh.update(camera)
    if(!mesh.isMesh||mesh.userData.walkers||mesh.isSkinnedMesh)return
    if(mesh.frustumCulled&&!frustum.intersectsObject(mesh))return
    if(Array.isArray(mesh.material)){
      for(const group of mesh.geometry.groups)draw(mesh,mesh.material[group.materialIndex],group)
    }else draw(mesh,mesh.material)
  }
  for(const root of scene.children)root.traverseVisible(count)
  const matrix=new T.Matrix4(),point=new T.Vector3()
  // A stream can span several buildings. Report a sample instance instead
  // of a batch centroid that may sit well outside the visible street.
  const largest=batches.sort((a,b)=>b.triangles-a.triangles).slice(0,limit).map(({mesh,...batch})=>{
    const g=mesh.geometry
    if(mesh.isInstancedMesh){
      mesh.getMatrixAt(0,matrix)
      point.setFromMatrixPosition(matrix)
    }else if(g.boundingSphere?.radius>0)point.copy(g.boundingSphere.center)
    else return batch
    point.applyMatrix4(mesh.matrixWorld)
    batch.sampleAt=grid(point.x,point.z).map(Math.round)
    return batch
  })
  return {groups:[...groups.values()],largest}
}

export async function cost(ox,{views,width,height,limit}){
  const {places,anchorFor,viewpoint,nav,camera,elevation,scene,flow,air,vegetation,updateDetail,display}=ox
  async function resolve(view){
    // Revision comparisons replay the resolved eye even when the earlier city lacks the place.
    if(typeof view!=='string'){
      await ox.reserveEye?.(view.x,view.z)
      return view
    }
    const key=anchorFor(view.replace(/^#/,''))
    const item=places.find(([name])=>anchorFor(name)===key)
    if(!item)throw Error('Unknown place: '+view+'. Use ./oxford places to list viewpoints.')
    await ox.reserveEye?.(item[1],item[2])
    const {x,y,z,heading,pitch}=viewpoint(item,elevation)
    return {place:item[0],x,y,z,heading,pitch}
  }
  if(!sources.size)scene.traverse(({geometry:g})=>{
    if(g?.attributes.position&&g.type!=='BufferGeometry')sources.set(g.attributes.position.id,classify(g))
  })
  // A preceding contact sheet may have left the sky at night or in fog.
  document.getElementById('weather').value='Clear'
  const time=document.getElementById('time')
  time.value='Midday'
  time.onchange()
  camera.aspect=width/height
  nav.resize()
  const pixels=Math.floor(height*display.resolution(width,height)[1])
  const results=[]
  for(const view of views){
    const pose=await resolve(view)
    const {place,x,y,z,heading,pitch}=pose
    nav.visit(x,z,y,heading,pitch,0)
    const distance=nav.frame(0),target=nav.controls.target
    flow(0,camera.position)
    camera.far=air.update(0,target.x,elevation(target.x,target.z),target.z,distance,camera,null)
    camera.updateProjectionMatrix()
    await ox.inspect?.(camera,y-elevation(x,z),display.range)
    vegetation(camera)
    // A jump can provisionally include a movement margin. A second update
    // at rest removes it before reading the visibility streams.
    updateDetail(camera,true,pixels,display.range)
    updateDetail(camera,true,pixels,display.range)
    results.push({place,pose,fov:camera.fov,...tally(ox,limit)})
  }
  return results
}
