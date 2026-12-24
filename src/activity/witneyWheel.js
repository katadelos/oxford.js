import * as T from 'three'
import {part} from '../rail/engine.js'
import {millWheelRotor} from '../architecture/millGear.js'
import {millRace} from '../survey/witneyMill.js'
import {world,angle} from '../survey/southRoads.js'

// Splashes start where each paddle enters and leaves the stream.
// Stagger the beads across the timber and let them fall under gravity.
function splash(pivot,{radius,width,floats,radians,dip}){
  const h=radius-dip,contact=Math.sqrt(radius*radius-h*h)
  const interval=2*Math.PI/(floats*radians)
  const flecks=new T.InstancedMesh(new T.OctahedronGeometry(1),
    new T.MeshLambertMaterial({color:'#d1e0d8'}),24)
  flecks.instanceMatrix.setUsage(T.DynamicDrawUsage)
  flecks.boundingSphere=new T.Sphere(new T.Vector3(0,-h,0),radius+.5)
  pivot.add(flecks)
  const matrix=new T.Matrix4(),drops=[]
  for(const k of [-1,1]){
    const strike=Math.atan2(-h,k*contact)/radians
    for(let i=0;i<12;i++){
      const v=1.09+.72*Math.sin(2.3*i+k)**2
      drops.push({x:k*contact,z:width*.49*Math.sin(1.8*i+k),
        offset:strike+.013*i,v,speed:.41+.55*Math.cos(1.13*i)**2,size:.017+.007*(i%3)})
    }
  }
  return (seconds,near)=>{
    flecks.visible=near
    if(!near)return
    let count=0
    for(const {x,z,offset,v,speed,size} of drops){
      const t=(seconds-offset)%interval,y=t*(v-4.905*t)
      if(y<=0)continue
      matrix.makeScale(size,size*(1+Math.abs(v-9.81*t)),size)
      matrix.setPosition(x+t*speed,y-h,z)
      flecks.setMatrixAt(count++,matrix)
    }
    flecks.count=count
    flecks.instanceMatrix.needsUpdate=true
  }
}

export function witneyWheel(scene){
  const {a,b,yaw,water,radius,dip,radians}=millRace
  const [x,z]=world(a,b),pivot=new T.Group()
  pivot.position.set(x,water+radius-dip,z)
  pivot.rotation.y=-yaw-angle
  // The spray has identity instance matrices until the first nearby update.
  pivot.visible=false
  scene.add(pivot)
  const rotor=part(pivot,f=>millWheelRotor(f,millRace)),spray=splash(pivot,millRace)
  return (seconds,eye)=>{
    const distance=(eye.x-x)**2+(eye.z-z)**2+(eye.y-pivot.position.y)**2
    pivot.visible=distance<280*280
    if(!pivot.visible)return
    rotor.rotation.z=seconds*radians
    spray(seconds,distance<54*54)
    pivot.updateMatrixWorld(true)
  }
}
