import * as T from 'three'

// The district groups and their bounds stay fixed after survey registration.
// Select detail by the nearest point of each batch, never its far edge.
export function sceneDetail(scene){
  scene.updateMatrixWorld(true)
  // Rigid buildings, water and animated instances have static parent
  // transforms. Only the lights and their targets move in world space.
  scene.matrixWorldAutoUpdate=false
  const tiles=[],batches=[]
  scene.traverse(mesh=>{
    if(!mesh.isMesh)return
    const {levels,groundLevels}=mesh.userData
    const sign=mesh.material.isMeshBasicMaterial&&mesh.material.map
    if(!levels&&!groundLevels&&!sign)return
    if(!mesh.boundingSphere&&!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere()
    const sphere=(mesh.boundingSphere||mesh.geometry.boundingSphere).clone().applyMatrix4(mesh.matrixWorld)
    if(groundLevels)tiles.push({geometry:mesh.geometry,levels:groundLevels,sphere})
    else batches.push({mesh,levels,sphere})
  })
  const last=new T.Vector3(Infinity,Infinity,Infinity)
  let lastFov
  return (camera,modelVisible)=>{
    const eye=camera.position
    if(!modelVisible){lastFov=null;return}
    if(eye.distanceToSquared(last)<4&&camera.fov===lastFov)return
    last.copy(eye)
    lastFov=camera.fov
    const scale=Math.tan(T.MathUtils.degToRad(camera.fov/2))/.58
    for(const {mesh,levels,sphere} of batches){
      const distance=sphere.distanceToPoint(eye)*scale
      if(levels){
        let i=levels.length-1
        while(i>=0&&levels[i].range<distance)i--
        mesh.visible=i>=0
        if(i>=0)mesh.count=levels[i].count
      }else mesh.visible=distance<135
    }
    for(const {geometry,levels,sphere} of tiles){
      const d=sphere.distanceToPoint(eye)*scale
      const {start,count}=levels[d<480?0:d<1100?1:d<2300?2:3]
      geometry.setDrawRange(start,count)
    }
  }
}
