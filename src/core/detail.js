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
  let lastScale
  return (camera,modelVisible,pixels)=>{
    const eye=camera.position
    if(!modelVisible){lastScale=null;return}
    // The ranges assume a 1080-pixel view at 60 degrees. A smaller drawing
    // buffer or a wider field of view makes the same feature cover fewer pixels.
    const scale=T.MathUtils.clamp(1080/pixels,1,1.75)*Math.tan(T.MathUtils.degToRad(camera.fov/2))/.58
    if(eye.distanceToSquared(last)<4&&scale===lastScale)return
    last.copy(eye)
    lastScale=scale
    for(const {mesh,levels,sphere} of batches){
      const distance=sphere.distanceToPoint(eye)*scale
      if(levels){
        let i=levels.length-1
        while(i>=0&&levels[i].range<distance)i--
        mesh.visible=i>=0
        if(i>=0)mesh.count=levels[i].count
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
    for(const {geometry,levels,sphere} of tiles){
      const d=sphere.distanceToPoint(eye)*scale
      const {start,count}=levels[d<480?0:d<1100?1:d<2300?2:3]
      geometry.setDrawRange(start,count)
    }
  }
}
