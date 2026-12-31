import {contactShadows,nextInstance} from '../activity/figures.js'
import {crowd} from '../activity/people/crowd.js'
import * as THREE from 'three'

// Figures face +z in local space. Each shape is a single draw across the district.
export function streetFigures(air,elevation,sample){
  const group=new THREE.Group()
  const batches=[new THREE.SphereGeometry(1,10,7),new THREE.CylinderGeometry(1,1,1,12),
    new THREE.CylinderGeometry(.51,1,1,14),new THREE.BoxGeometry(),new THREE.CylinderGeometry(.23,1,1,10)]
    .map(geometry=>({geometry}))
  const occupations=[]
  const pedestrians=crowd(group,elevation,shade,air)
  // Traffic appends its coachwork to the common shapes before we allocate
  // instance buffers. Keep the same buffers when Oxford opens after Windrush.
  let carts,shadows
  function attach(scene,traffic){
    carts=traffic
    // The curved coachwork batches take one instance per carriage.
    // The common shapes include individual parts of every figure.
    const plain=new THREE.MeshLambertMaterial(),painted=new THREE.MeshLambertMaterial({vertexColors:true})
    const team=painted.clone()
    team.defines={SADDLERY:1}
    for(const b of batches){
      const count=b.geometry.attributes.color?8:512
      const material=b.material??(b.geometry.attributes.binding?team:b.geometry.attributes.color?painted:plain)
      b.mesh=new THREE.InstancedMesh(b.geometry,material,count)
      if(b.horsePose){
        b.mesh.horsePose=b.horsePose
        b.mesh.sunDeform=b.material.onBeforeCompile
      }
      b.mesh.count=0
      b.mesh.visible=false
      b.mesh.frustumCulled=false
      b.mesh.userData.level=true
      b.mesh.userData.walkers=!material.transparent
      b.mesh.receiveShadow=!material.transparent
      b.mesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(count*3),3)
      b.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage)
      b.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      group.add(b.mesh)
    }
    shadows=contactShadows(128)
    group.add(shadows)
    group.traverse(o=>o.userData.surveyed=true)
    scene.add(group)
    return group
  }
  function shade(x,y,z,w,d,yaw,across=0,along=0){
    local.makeRotationY(yaw).scale(scale.set(w,1,d)).setPosition(x,y+.029,z)
    // Sloping paving uses the same tangent plane as the shoe.
    local.elements[1]=w*across
    local.elements[9]=d*along
    shadows.setMatrixAt(nextInstance(shadows),local)
  }
  const local=new THREE.Matrix4()
  const view=new THREE.Frustum(),projection=new THREE.Matrix4(),bounds=new THREE.Sphere(new THREE.Vector3(),1.35)
  const sweep=new THREE.Sphere()
  const scale=new THREE.Vector3()
  const litWalkers=[]
  const withinLamp=lamp=>lamp.distanceToSquared(bounds.center)<144
  let presentation=0
  function animate(camera,lamps,street,hidden,pixels,time){
    const casters=[]
    litWalkers.length=0
    const eye=camera.position
    camera.updateMatrixWorld()
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const focal=.5*pixels*camera.projectionMatrix.elements[5]
    const sun=air.sunDir.value,daylight=!air.fast.value&&air.sunlight.value>=.1&&sun.y>0
    function visible(body){
      if(view.intersectsSphere(body))return !hidden||!hidden(body)
      // The upper body may be just outside the frame while the shadow
      // reaches into the street. Include its sweep down to pavement level.
      if(!daylight||eye.distanceToSquared(body.center)>55*55)return false
      const length=Math.min(1.65,body.radius*.83)/Math.max(.13,sun.y)
      sweep.center.copy(body.center).addScaledVector(sun,-length)
      sweep.radius=body.radius+length
      return view.intersectsSphere(sweep)&&(!hidden||!hidden(sweep))
    }
    shadows.count=0
    for(const {mesh} of batches)mesh.count=0
    pedestrians.begin(++presentation,time,camera,focal)
    for(const p of sample()){
      if(p.distance<31&&street){
        const beat=Math.floor(2*p.cycle)
        street.person(p,p.distance,p.continuous&&p.weight>.35&&p.lastBeat!==undefined&&beat!==p.lastBeat)
        p.lastBeat=beat
      }
      bounds.center.set(p.x,p.y+.94,p.z)
      const handcart=p.townItem===22||p.townItem===23
      bounds.radius=p.companion===1||handcart?2.05:p.umbrella&&air.wetness.value?1.65:1.35
      const casting=lamps.some(withinLamp)
      if(casting)casters.push(bounds.center.clone())
      else if(!visible(bounds))continue
      if(handcart&&p.distance<35)shade(p.x+1.06*p.sin,p.y,p.z+1.06*p.cos,.82,1.08,p.heading)
      if(casting)litWalkers.push(p)
      else pedestrians.pose(p)
    }
    // Lit walkers and lit vehicles occupy one contiguous shadow range.
    pedestrians.casters(true)
    for(const p of litWalkers)pedestrians.pose(p)
    carts.select(eye,visible,street,lamps,casters)
    carts.render(true,shade)
    for(const {mesh} of batches)mesh.userData.shadowEnd=mesh.material.transparent?0:mesh.count
    pedestrians.casters(false)
    carts.render(false,shade)
    for(const show of occupations)show(pedestrians,shade)
    pedestrians.finish()
    for(const {mesh} of batches){
      mesh.visible=mesh.count>0
      if(mesh.visible)for(const attribute of [mesh.instanceMatrix,mesh.instanceColor]){
        attribute.clearUpdateRanges()
        attribute.addUpdateRange(0,mesh.count*attribute.itemSize)
        attribute.needsUpdate=true
      }
    }
    shadows.visible=shadows.count>0
    if(shadows.visible){
      shadows.instanceMatrix.clearUpdateRanges()
      shadows.instanceMatrix.addUpdateRange(0,16*shadows.count)
      shadows.instanceMatrix.needsUpdate=true
    }
    return casters
  }
  return {batches,pedestrians,occupations,attach,animate}
}
