import {matches} from '../activity/cricket.js'
import {contactShadows,nextInstance} from '../activity/figures.js'
import {crowd} from '../activity/people/crowd.js'
import {character} from '../activity/people/palette.js'
import {punts} from '../activity/punts.js'
import {taunt} from '../activity/taunt.js'
import {riderCount} from '../rail/passengers.js'
import * as THREE from 'three'

// Figures face +z in local space. Each shape is a single draw across the district.
export function streetFigures(air,elevation,crowdRadius,sample){
  const group=new THREE.Group()
  const batches=[new THREE.SphereGeometry(1,10,7),new THREE.CylinderGeometry(1,1,1,12),
    new THREE.CylinderGeometry(.51,1,1,14),new THREE.BoxGeometry(),new THREE.CylinderGeometry(.23,1,1,10)]
    .map(geometry=>({geometry}))
  const occupations=[],root=new THREE.Matrix4()
  const play=matches(batches,air,elevation)
  const afloat=punts(group,batches)
  const photograph=taunt(batches,elevation,air)
  const pedestrians=crowd(group,elevation,shade,air)
  let passengers
  function setPassengers(firstId){
    passengers=Array.from({length:riderCount},(_,i)=>({
      ...character(firstId+i),passenger:true
    }))
  }

  // Traffic appends its coachwork to the common shapes before we allocate
  // instance buffers. Keep the same buffers when Oxford opens after Windrush.
  let carts,shadows,marker
  function attach(scene,traffic){
    carts=traffic
    const small={geometry:new THREE.SphereGeometry(1,6,4)}
    batches[0].small=small
    batches.push(small)
    // The curved coachwork batches take one instance per carriage.
    // The common shapes include individual parts of every figure.
    const plain=new THREE.MeshLambertMaterial(),painted=new THREE.MeshLambertMaterial({vertexColors:true})
    for(const b of batches){
      const count=b.geometry.attributes.color?8:512
      b.mesh=new THREE.InstancedMesh(b.geometry,b.material??(b.geometry.attributes.color?painted:plain),count)
      b.mesh.count=0
      b.mesh.visible=false
      b.mesh.frustumCulled=false
      b.mesh.userData.level=true
      b.mesh.userData.walkers=true
      b.mesh.receiveShadow=true
      b.mesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(count*3),3)
      b.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage)
      b.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      group.add(b.mesh)
    }
    shadows=contactShadows(128)
    // Like the contact shadows, the hire marker follows a rigid axle
    // without entering the street batches or the lamp shadow pass.
    const halo=new THREE.RingGeometry(0,1,36,10).rotateX(-Math.PI/2)
    const rgba=[],vertices=halo.attributes.position
    for(let i=0;i<vertices.count;i++){
      const r=Math.hypot(vertices.getX(i),vertices.getZ(i))
      rgba.push(1,.65,.18,Math.min(1,(1-r)*2))
    }
    halo.setAttribute('color',new THREE.Float32BufferAttribute(rgba,4))
    marker=new THREE.InstancedMesh(halo,new THREE.MeshBasicMaterial({
      vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending
    }),1)
    marker.userData.level=true
    marker.frustumCulled=false
    marker.count=0
    marker.visible=false
    group.add(shadows,marker)
    group.traverse(o=>o.userData.surveyed=true)
    scene.add(group)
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
  const litWalkers=[],litRiders=[],unlitRiders=[]
  const withinLamp=lamp=>lamp.distanceToSquared(bounds.center)<144
  let presentation=0
  function animate(dt,camera,lamps,street,riders,hidden,pixels,alpha,time,interval){
    const casters=[]
    litWalkers.length=0
    const eye=camera.position
    camera.updateMatrixWorld()
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    // Use the coarser smooth sphere only for parts under three pixels
    // across. Include perspective stretch at the sides of a wide view.
    const focal=.5*pixels*camera.projectionMatrix.elements[5]
    const m=camera.matrixWorldInverse.elements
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
    function smallRadius({center,radius},distance){
      const depth=Math.max(0,-m[2]*center.x-m[6]*center.y-m[10]*center.z-m[14]-radius)
      return 1.5*depth*depth/(focal*(distance+radius))
    }
    shadows.count=0
    for(const {mesh} of batches)mesh.count=0
    const displayTime=time-(1-alpha)*interval
    pedestrians.begin(++presentation,displayTime,dt,camera,focal)
    play(displayTime,eye,view,shade,pedestrians)
    afloat(displayTime,eye,view,pedestrians)
    photograph.render(view,shade)
    marker.count=0
    const pickup=carts.cabs.vehicle.body
    if(pickup&&!carts.cabs.riding&&(pickup.x-eye.x)**2+(pickup.z-eye.z)**2<140**2){
      const {x,y,z,heading,grade}=carts.cabs.pose()
      local.makeRotationY(heading).multiply(root.makeRotationX(-grade)).scale(scale.set(1.85,1,2.6))
      local.setPosition(x+.47*Math.sin(heading),y+.065+.47*Math.sin(grade),z+.47*Math.cos(heading))
      marker.setMatrixAt(0,local)
      marker.instanceMatrix.needsUpdate=true
      marker.count=1
      marker.material.opacity=.37+.16*Math.sin(time*3.7)
    }
    marker.visible=marker.count>0
    for(const p of sample(alpha,eye)){
      pedestrians.track(p)
      if(p.distance<31&&street){
        const beat=Math.floor(2*p.cycle)
        street.person(p,p.distance,p.weight>.35&&p.lastBeat!==undefined&&beat!==p.lastBeat)
        p.lastBeat=beat
      }
      bounds.center.set(p.x,p.y+.94,p.z)
      bounds.radius=p.umbrella&&air.wetness.value?1.65:1.35
      const casting=lamps.some(withinLamp)
      if(casting)casters.push(bounds.center.clone())
      else if(!visible(bounds))continue
      if(casting)litWalkers.push(p)
      else pedestrians.pose(p)
    }
    // Lit walkers and lit vehicles occupy one contiguous shadow range.
    pedestrians.casters(true)
    for(const p of litWalkers)pedestrians.pose(p)
    litRiders.length=unlitRiders.length=0
    for(let i=0;i<riders.length;i++){
      const rider=riders[i]
      if(rider.hidden)continue
      const p=passengers[i]
      bounds.center.set(rider.x,rider.y+.94,rider.z)
      bounds.radius=1.35
      const distance=eye.distanceTo(bounds.center)
      if(distance>crowdRadius)continue
      if(distance<31&&street){
        const beat=Math.floor(rider.step/Math.PI)
        p.talking=rider.sit>.9
        p.x=rider.x;p.y=rider.y;p.z=rider.z
        street.person(p,distance,rider.gait>.35&&p.lastBeat!==undefined&&beat!==p.lastBeat,!rider.outside)
        p.lastBeat=beat
      }
      const casting=lamps.some(withinLamp)
      if(casting)casters.push(bounds.center.clone())
      else if(!visible(bounds))continue
      p.rider=rider
      const list=casting||!lamps.length?litRiders:unlitRiders
      list.push(p)
    }
    carts.select(eye,visible,street,lamps,casters,smallRadius,alpha)
    advancePeople(0)
    return casters
  }
  // Keep the street instances at the front of each batch. Between street
  // ticks replace only the moving vehicles and occupants, from the same
  // simulation step as the camera. No second set of draw calls is needed.
  let streetShadows=0
  function advancePeople(seconds,alpha){
    const reuse=seconds>0
    pedestrians.transport(seconds)
    for(const b of batches){
      if(reuse)b.mesh.count=b.street
      else b.street=b.mesh.count
    }
    if(reuse)shadows.count=streetShadows
    else streetShadows=shadows.count
    for(const p of litRiders)pedestrians.passenger(p)
    carts.render(true,shade,reuse,alpha)
    if(!reuse){
      for(const {mesh} of batches)mesh.userData.shadowEnd=mesh.count
      pedestrians.casters(false)
    }
    carts.render(false,shade,reuse,alpha)
    for(const p of unlitRiders)pedestrians.passenger(p)
    for(const show of occupations)show(pedestrians,shade)
    pedestrians.finish(reuse)
    for(const {mesh,street} of batches){
      mesh.visible=mesh.count>0
      const start=reuse?street:0
      if(mesh.count<=start)continue
      for(const attribute of [mesh.instanceMatrix,mesh.instanceColor]){
        attribute.clearUpdateRanges()
        attribute.addUpdateRange(start*attribute.itemSize,(mesh.count-start)*attribute.itemSize)
        attribute.needsUpdate=true
      }
    }
    shadows.visible=shadows.count>0
    const start=reuse?streetShadows:0
    if(shadows.count>start){
      shadows.instanceMatrix.clearUpdateRanges()
      shadows.instanceMatrix.addUpdateRange(start*16,16*(shadows.count-start))
      shadows.instanceMatrix.needsUpdate=true
    }
  }
  return {batches,pedestrians,photograph,occupations,attach,setPassengers,animate,advancePeople}
}
