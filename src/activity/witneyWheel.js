import * as T from 'three'
import {part} from '../rail/engine.js'
import {millWheelRotor} from '../architecture/millGear.js'
import {millRace} from '../survey/witneyMill.js'
import {world,angle} from '../survey/southRoads.js'

// Long fibres run across the race. Keep the grain in the boards' own
// coordinates so it turns with the wheel in both lighting passes.
function oakBoard(){
  const g=new T.BoxGeometry(1,1,1,22,1,4)
  const p=g.attributes.position,tone=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),u=x+.016*Math.sin(6*z+4*x)
    const grain=1+.09*Math.sin(u*52)+.08*Math.cos(u*97+z)
    const light=grain*(Math.abs(z)>.49?.79:Math.abs(x)>.49?.84:1)
    tone.push(light,light,light)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(tone,3))
  return g
}

function wheel(pivot,race){
  const {floats,radius,dip,radians}=race,h=radius-dip
  const boards=new T.InstancedMesh(oakBoard(),
    new T.MeshLambertMaterial({vertexColors:true}),floats*2)
  const rows=[],matrix=new T.Matrix4()
  function plank(r,a,length,thickness,width){
    matrix.makeRotationZ(a).scale(new T.Vector3(length,thickness,width))
    matrix.setPosition(r*Math.cos(a),r*Math.sin(a),0)
    boards.setMatrixAt(rows.length,matrix)
    rows.push({r,a,exit:Math.acos(h/r)})
  }
  const rotor=part(pivot,f=>millWheelRotor(f,race,plank))
  rotor.add(boards)
  // These instances bypass the workshop. Their common pivot already
  // includes the water datum, including in the native renderer.
  boards.userData.level=true
  boards.castShadow=boards.receiveShadow=true
  boards.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*rows.length),3).setUsage(T.DynamicDrawUsage)
  const dry=new T.Color('#886645'),wet=new T.Color('#443426'),tint=new T.Color()
  return seconds=>{
    const turn=rotor.rotation.z=seconds*radians
    for(let i=0;i<rows.length;i++){
      const {r,a,exit}=rows[i],phase=(turn+a+Math.PI/2)%(2*Math.PI)
      // A board drains from the instant its own radius clears the
      // surface. At re-entry a short splash band precedes immersion.
      const height=h-r*Math.cos(phase)
      const wash=1-T.MathUtils.smoothstep(height,0,.28)
      const film=Math.exp(-Math.max(0,phase-exit)/(radians*3.1))
      boards.setColorAt(i,tint.lerpColors(dry,wet,Math.max(wash,film)))
    }
    boards.instanceColor.needsUpdate=true
  }
}

// Splashes start where each paddle enters and leaves the stream.
// Stagger the beads across the timber and let them fall under gravity.
function splash(pivot,{radius,width,floats,radians,dip}){
  const h=radius-dip,contact=Math.sqrt(radius*radius-h*h)
  const interval=2*Math.PI/(floats*radians)
  const flecks=new T.InstancedMesh(new T.OctahedronGeometry(1),
    new T.MeshLambertMaterial({color:'#d1e0d8'}),24)
  flecks.userData.level=true
  flecks.instanceMatrix.setUsage(T.DynamicDrawUsage)
  flecks.boundingSphere=new T.Sphere(new T.Vector3(0,-h,0),radius+.5)
  pivot.add(flecks)
  const matrix=new T.Matrix4(),drops=[]
  for(const k of [-1,1]){
    const strike=Math.atan2(-h,k*contact)/radians
    for(let i=0;i<12;i++){
      const lift=k>0?.028*i:0,angle=(strike+lift)*radians
      const v=k>0?radius*radians*Math.cos(angle):1.09+.72*Math.sin(2.3*i+k)**2
      // Water clinging to the rising edge leaves on its tangent.
      drops.push({x:radius*Math.cos(angle),y:radius*Math.sin(angle)+h,z:(width/2-.14)*Math.sin(1.8*i+k),
        offset:strike+(k>0?lift:.013*i),v,speed:k>0?-radius*radians*Math.sin(angle):.41+.55*Math.cos(1.13*i)**2,
        size:.012+.005*(i%3)})
    }
  }
  return (seconds,near)=>{
    flecks.visible=near
    if(!near)return
    let count=0
    for(const {x,y:lift,z,offset,v,speed,size} of drops){
      const t=(seconds-offset)%interval,y=lift+t*(v-4.905*t)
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
  const {a,b,yaw,water,radius,dip}=millRace
  const [x,z]=world(a,b),pivot=new T.Group()
  pivot.position.set(x,water+radius-dip,z)
  pivot.rotation.y=-yaw-angle
  // The spray has identity instance matrices until the first nearby update.
  pivot.visible=false
  scene.add(pivot)
  const turn=wheel(pivot,millRace),spray=splash(pivot,millRace)
  return (seconds,eye)=>{
    const distance=(eye.x-x)**2+(eye.z-z)**2+(eye.y-pivot.position.y)**2
    pivot.visible=distance<280*280
    if(!pivot.visible)return
    turn(seconds)
    spray(seconds,distance<54*54)
    pivot.updateMatrixWorld(true)
  }
}
