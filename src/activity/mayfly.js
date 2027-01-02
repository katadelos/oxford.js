import * as T from 'three'
import {angle,world} from '../survey/southRoads.js'
import {heightAt} from '../landscape/terrain.js'
import {workshop} from '../core/scene.js'

// HMA No. 1, May 1911, before removal of the keel. Airship Heritage Trust,
// airshipsonline.com/airships/hma-1/ (512 × 46 ft). The side elevation,
// proportions and car locations follow the Cavendish Dock negative, Sankey
// 1152, Cumbria Archives BDB 86/1/6788. IWM Q 112310 shows the controls
// from astern. The ship never flew. Oxford, land gear and tour are imagined.
const pi=Math.PI,half=78.03,yaw=pi-pi/6-angle
const steel='#626466',iron='#353334',wood='#89482a',rail='#b27b49',
  brass='#dcae5c',rope='#71614b',sides=[-1,1]

// Silvered upper and primrose lower treated silk, twelve longitudinals.
// See HMA No. 1, Design and development (frame pitch, coatings and
// unequal airscrews). The precise doped colours and seams are inferred.
function silk(){
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=256
  const g=sheet.getContext('2d')
  const wash=g.createLinearGradient(0,0,256,0)
  for(const [x,c] of [[0,'#bdbab4'],[.014,'#ffffff'],[.04,'#e4e2df'],[.44,'#f7f7f7'],[.94,'#ecebe8'],[1,'#c7c7c7']])wash.addColorStop(x,c)
  g.fillStyle=wash
  g.fillRect(0,0,256,256)
  for(let i=0;i<256;i++){
    g.fillStyle='rgba(94,83,57,'+(.012+.009*Math.sin(i*11))+')'
    g.fillRect(0,i,256,1)
    g.fillRect(i,0,1,256)
  }
  g.fillStyle='rgba(98,81,65,.24)'
  for(const y of [0,85,170])g.fillRect(0,y,256,y?1:3)
  g.fillStyle='rgba(255,255,255,.52)'
  g.fillRect(0,4,256,3)
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return new T.MeshPhongMaterial({map,vertexColors:true,specular:'#45443e',shininess:17})
}

function radius(x){
  // Long tapered stern and a short, fuller bow.
  const t=Math.max(0,(-x-19)/(half-19),(x-57)/(half-57))
  return 7.01*(1-t*t)
}

function envelope(group){
  const pos=[],uv=[],rgb=[],indices=[]
  for(let j=0;j<12;j++){
    const base=new T.Color(j<6?'#d5d4cc':'#f3df9f')
    for(let i=0;i<41;i++){
      const tint=base.clone().multiplyScalar(.966+.034*Math.cos(i*3.76+j*2))
      const n=pos.length/3
      for(let k=0;k<=4;k++){
        const x=(i+k/4-20.5)*half/20.5
        const r=radius(x)*(1-.007*Math.sin(pi*k/4))
        for(let side=0;side<=1;side++){
          const a=(j+side)*pi/6
          pos.push(x,r*Math.sin(a),r*Math.cos(a))
          uv.push(k/4,side)
          rgb.push(tint.r,tint.g,tint.b)
        }
        const m=n+2*k
        if(k)indices.push(m-2,m,m-1,m-1,m,m+1)
      }
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const hull=new T.Mesh(geometry,silk())
  hull.receiveShadow=true
  group.add(hull)
}

// Cruciform fixed planes and the separate banks of narrow rudders and
// elevators. Each triangular surface is tensioned over its own spars.
function planes(f){
  const fabric='#b5afa0',dark='#696257'
  const sail=new T.MeshLambertMaterial({color:fabric,side:T.DoubleSide})
  for(const k of sides){
    for(const vertical of [true,false]){
      const p=(x,r)=>vertical?[x,k*r,0]:[x,0,k*r]
      const v=[p(-71,0),p(-71,8.9),p(-38,6.27),p(-38,0)]
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(v.flat(),3))
      geo.setIndex([0,1,2,0,2,3])
      geo.computeVertexNormals()
      f.add(new T.Mesh(geo,sail))
      f.beam(...v[1],...v[2],.115,steel)
      for(let i=0;i<9;i++){
        const x=-71+i*3.8
        f.beam(...p(x,0),...p(x,8.88-.08*i*3.8),.088,steel)
      }
    }
    for(const x of [-71.75,-76.35]){
      for(let j=-1.5;j<=1.5;j++)f.box(x,6.41*k,j*1.39,1.53,4.94,.094,dark)
      for(const y of [4,6.41,8.82])f.box(x,y*k,0,.093,.091,4.35,steel)
    }
    for(const [x,d] of [[-74.1,7.17],[47,7.4]]){
      for(const j of [-1,0,1])f.box(x,j*1.26,k*d,x>0?3.7:5.88,.095,4.13,fabric)
      for(const i of [-1,1])f.box(x+i*(x>0?1.76:2.85),0,k*(d+2),.085,2.62,.076,steel)
    }
    f.beam(-70,8.7*k,0,-66,0,8.44,.04,steel)
    f.beam(-70,8.7*k,0,-66,0,-8.44,.04,steel)
  }
  for(const j of [-1,0,1])f.box(-42,-7.83,j*1.03,2.1,2.96,.079,dark)
  for(const y of [-6.67,-9.11])f.box(-42,y,0,.088,.088,2.16,steel)
}

function keel(f){
  for(let i=0;i<23;i++){
    const x=-38+3.8*i,y=-radius(x),h=-radius(x+3.8)
    f.beam(x,y-.86,0,x+3.8,h-.86,0,.166,iron)
    for(const k of sides){
      f.beam(x,y,k*.77,x+3.8,h,k*.77,.112,steel)
      f.beam(x,y,k*.77,x,y-.86,0,.081,steel)
      f.beam(x,y,k*.77,x+3.8,h-.86,0,.067,iron)
      f.beam(x,y-.86,0,x+3.8,h,k*.77,.064,steel)
    }
    if(i%5===0)f.cyl(x,-y+.085,0,.121,.178,.286,iron)
  }
}

// Mahogany boat-shaped cars. The deck fittings and steering position
// are inferred. Keep an open sightline over the forward gunwale.
function car(f,x){
  const y=-11.24
  for(let i=0;i<13;i++){
    const u=(i-6)*.677,w=1.01-.802*(u/4.1)**4
    const rise=.244*(u/4.1)**4
    f.box(x+u,y-.172+rise,0,.687,.41,w*1.75,wood)
    f.box(x+u,y+.046+rise,0,.68,.049,w*1.83,rail)
    for(const k of sides){
      const slope=.194*k*((u+.338)**4-(u-.338)**4)/(.677*4.1**3)
      f.box(x+u,y+.323+rise,k*w,.837,.728,.094,wood,slope)
      f.box(x+u,y+.697+rise,k*w,.86,.061,.13,rail,slope)
      f.box(x+u,y+.596+rise,k*w,.852,.037,.105,'#dec796',slope)
    }
  }
  for(const k of sides){
    f.box(x+k*4.39,y+.43,0,.097,.95,.255,wood)
    for(const j of sides){
      f.beam(x+j*2.81,y+.42,k*.81,x+j*5.2,-6.04,k*2.77,.109,steel)
      f.beam(x+j*2.81,y+.46,k*.81,x-j*5.2,-6.04,k*2.77,.031,iron)
      f.beam(x+j*2.81,y+.47,k*.83,x+j*3.67,-7.06,0,.068,steel)
    }
    for(let i=-3;i<=3;i++){
      const w=.968-.802*(i/4.1)**4
      f.box(x+i,y+.827,k*w,.058,.897,.058,rail)
      if(i<3)f.beam(x+i,y+1.24,k*w,x+i+1,y+1.24,k*(.968-.802*((i+1)/4.1)**4),.038,brass)
    }
    f.box(x-1,y+.624,k*.371,1.34,.418,.311,iron,0,k*.52)
    for(let j=0;j<4;j++)f.cyl(x-1.488+j*.323,y+.928,k*.397,.117,.117,.494,steel,10,k*-.29)
    f.box(x+.27,y+.39,k*.562,.524,.45,.494,wood)
    f.box(x+.27,y+.646,k*.562,.604,.089,.538,'#513325')
  }
  f.box(x-1,y+.337,0,1.596,.554,.741,steel)
  f.cyl(x-1,y+1.209,0,.074,.074,1.58,brass,10,0,pi/2,pi/2)
  f.box(x-1.96,y+.879,0,.126,1.358,1.432,iron)
  for(let i=-8;i<=8;i++)f.box(x-2.038,y+.891,i*.079,.04,1.289,.034,steel)
  // Helm and binnacle.
  f.box(x+2.46,y+.481,0,.211,.936,.17,wood)
  f.cyl(x+2.32,y+.926,0,.083,.083,.571,brass,12,0,pi/2,pi/2)
  for(let i=0;i<24;i++){
    const a=i*pi/12,b=(i+1)*pi/12
    f.beam(x+2.118,y+.926+.301*Math.cos(a),.301*Math.sin(a),
      x+2.118,y+.926+.301*Math.cos(b),.301*Math.sin(b),.041,wood)
    if(i%3===0)f.beam(x+2.118,y+.926,0,x+2.118,y+.926+.371*Math.cos(a),.371*Math.sin(a),.031,brass)
  }
  f.cyl(x+2.78,y+.572,.499,.118,.158,.937,wood,12)
  f.cyl(x+2.78,y+1.092,.499,.174,.174,.146,brass,16)
  f.cyl(x+2.78,y+1.174,.499,.15,.15,.023,'#e3d8bc',16)
  f.box(x+2.78,y+1.191,.499,.238,.016,.023,'#511e1c',.502)
}

function screw(group,f,x,y,z,r,count){
  const hub=new T.Group()
  hub.position.set(x,y,z)
  group.add(hub)
  const blades=new T.InstancedMesh(new T.SphereGeometry(1,10,6),new T.MeshLambertMaterial({color:'#875030'}),count)
  const blade=new T.Object3D()
  for(let i=0;i<count;i++){
    const a=i*2*pi/count
    blade.position.set(0,r*.51*Math.cos(a),r*.51*Math.sin(a))
    blade.rotation.set(a,.42,0)
    blade.scale.set(.052,r*.49,.167)
    blade.updateMatrix()
    blades.setMatrixAt(i,blade.matrix)
  }
  f.cyl(x,y,z,.144,.144,.53,brass,16,0,pi/2,pi/2)
  hub.add(blades)
}

// A soft footprint follows the meadow surface. Do not leave a flying
// shadow behind in the viewer's cached sunlight maps.
function shade(moor,level){
  const geo=new T.PlaneGeometry(166,25,56,10).rotateX(-pi/2)
  const {position}=geo.attributes
  const colours=[]
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i)
    position.setY(i,level(x,z)+.101)
    const width=radius(Math.max(-half,Math.min(half,x)))+4
    const alpha=.28*(1-T.MathUtils.smoothstep(Math.abs(z)/width,.2,1))*(1-T.MathUtils.smoothstep(Math.abs(x),62,81))
    colours.push(.07,.047,.022,alpha)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,4))
  moor.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})))
}

function mooring(moor,position){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const level=(x,z)=>heightAt(position.x+c*x+s*z,position.z-s*x+c*z)-position.y
  const f=workshop(moor,true,{compact:false})
  const y=level(82,0)
  f.cyl(82,y/2+.4,0,.153,.251,.8-y,steel,12)
  f.box(82,y+.15,0,2.13,.46,2.13,iron)
  for(const k of sides)f.box(81.747,y/2,k*.226,.078,-y,.081,iron)
  for(let i=0;i<33;i++)f.box(81.747,i*.414+y+.39,0,.173,.048,.47,iron)
  f.ball(82,.561,0,.268,.254,.265,brass)
  f.cyl(81.856,.019,0,.119,.119,.628,iron,12,0,pi/2,pi/2)
  for(const k of sides){
    f.beam(82,0,0,90,level(90,9*k),9*k,.057,rope)
    f.beam(82,-1,0,77,level(77,11*k),11*k,.052,rope)
  }
  const ties=[]
  for(const [x,z] of [[-30,8],[-30,-8],[40,8],[40,-8],[82,0]]){
    const a=new T.Vector3(x,z?level(x,z)+.635:0,z)
    if(z){
      f.box(x,a.y-.291,z,.242,.947,.239,wood)
      f.box(x,a.y,z,.299,.119,.297,iron)
    }
    ties.push({a,b:new T.Vector3(z?x:half,z?-10.7:0,Math.sign(z)*.93)})
  }
  f.finish()
  const rig=new T.Group()
  moor.add(rig)
  shade(rig,level)
  const lines=new T.InstancedMesh(new T.CylinderGeometry(.037,.037,1,6),new T.MeshLambertMaterial({color:rope}),ties.length)
  lines.frustumCulled=false
  rig.add(lines)
  const pose=new T.Object3D(),d=new T.Vector3(),up=new T.Vector3(0,1,0)
  const inverse=moor.matrix.clone().invert(),relative=new T.Matrix4()
  return group=>{
    relative.multiplyMatrices(inverse,group.matrix)
    for(const [i,{a,b}] of ties.entries()){
      d.copy(b).applyMatrix4(relative).sub(a)
      pose.position.copy(a).addScaledVector(d,.5)
      pose.scale.y=d.length()
      pose.quaternion.setFromUnitVectors(up,d.normalize())
      pose.updateMatrix()
      lines.setMatrixAt(i,pose.matrix)
    }
    lines.instanceMatrix.needsUpdate=true
  }
}

// The ship is independent of the ground. Set the mooring ropes and
// anchors only after the landing area's terrain has been installed.
export function airship(){
  const group=new T.Group()
  const f=workshop(group,true,{compact:false})
  envelope(group)
  planes(f)
  keel(f)
  car(f,40)
  car(f,-30)
  for(const k of sides){
    for(const j of sides){
      f.beam(39+j*1.32,-10.677,.85*k,39.36,-9.1,k*3.89,.088,iron)
      f.beam(39.36,-9.1,3.89*k,39+j*1.32,-6.27,k*2.51,.063,steel)
    }
    f.cyl(39.36,-9.1,3.89*k,.079,.079,1.18,steel,12,0,pi/2,pi/2)
    screw(group,f,38.78,-9.1,3.89*k,1.805,4)
  }
  f.beam(-34.2,-10.51,0,-35.36,-10.05,0,.132,steel)
  screw(group,f,-35.35,-10.05,0,2.286,2)
  f.finish()
  return group
}

export function mayfly(scene,shadeActor,group){
  // OS 25-inch open pasture within New Walk, Broad Walk and the Cherwell.
  // X forward, Z starboard. Rotate the whole craft around the hull centre.
  const [x,z]=world(750,812),position=new T.Vector3(x,heightAt(x,z)+14,z)
  const moor=new T.Group(),root=new T.Group()
  root.add(group,moor)
  scene.add(root)
  moor.position.copy(position)
  moor.rotation.y=yaw
  moor.updateMatrix()
  const tie=mooring(moor,position)
  root.traverse(o=>{
    o.castShadow=false
    delete o.userData.levels
    if(o.isMesh){
      o.userData.level=true
      if(!o.material.isMeshBasicMaterial)shadeActor(o)
    }
  })
  return (time,camera)=>{
    root.visible=position.distanceToSquared(camera.position)<2400**2
    if(!root.visible)return
    group.position.copy(position)
    group.position.y+=.101*Math.sin(.49*time)
    group.rotation.set(.007*Math.sin(.38*time),yaw+.003*Math.sin(.23*time),.001*Math.sin(.51*time),'YXZ')
    root.updateMatrixWorld(true)
    tie(group)
  }
}
