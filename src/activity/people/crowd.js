import * as T from 'three'
import {nextInstance} from '../figures.js'
import * as rig from './rig.js'
import {palette} from './palette.js'
import {wardrobe,skinning} from './skin.js'
import {traveller} from './patron.js'

const {clamp,smoothstep,damp}=T.MathUtils
const {abs,cos,sin,atan2,hypot,min,max,PI}=Math
const rows=rig.samples+1
const fields={cycle:4,velocity:4,action:4,leftFoot:3,rightFoot:3,incline:2}
const stride=Object.values(fields).reduce((a,b)=>a+b)

function stream(mesh,previous){
  const values=new Float32Array(mesh.instanceMatrix.count*stride)
  if(previous)values.set(previous.array)
  const data=new T.InstancedInterleavedBuffer(values,stride).setUsage(T.DynamicDrawUsage)
  let at=0
  for(const [name,size] of Object.entries(fields)){
    mesh.geometry.setAttribute(name,new T.InterleavedBufferAttribute(data,size,at))
    at+=size
  }
  return data
}

function update(buffer,start,end){
  buffer.clearUpdateRanges()
  buffer.addUpdateRange(start,end-start)
  buffer.needsUpdate=true
}

export function crowd(group,elevation,shade,air){
  const elapsed={value:0},all=[]
  const matrix=new T.Matrix4(),scale=new T.Vector3(),values=new Float32Array(stride)
  const {poses,bodies,bag,umbrella,patron:outfit,bodyCount}=wardrobe()
  const material=new T.MeshLambertMaterial({vertexColors:true})
  material.defines={CROWD:1}
  const colours=palette()
  material.onBeforeCompile=skinning(poses,colours,elapsed)
  const rigData=import.meta.webgpu?{poses,colours,elapsed}:null
  function batch(geometry,proxy,capacity=64){
    const mesh=new T.InstancedMesh(geometry,material,capacity)
    mesh.sunDeform=material.onBeforeCompile
    if(rigData)mesh.poseAtlas=rigData
    if(geometry===outfit)mesh.name='The Patron'
    mesh.frustumCulled=false
    mesh.receiveShadow=true
    mesh.count=0
    mesh.visible=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.userData={level:true,walkers:true,crowd:true,crowdProp:!proxy,crowdProxy:proxy}
    group.add(mesh)
    let data=stream(mesh)
    function append(){
      const i=nextInstance(mesh)
      if(i===data.count)data=stream(mesh,data)
      mesh.setMatrixAt(i,matrix)
      data.array.set(values,i*stride)
    }
    let street=0
    function transport(reuse){
      if(reuse)mesh.count=street
      else street=mesh.count
    }
    function finish(reuse){
      mesh.visible=mesh.count>0
      const start=reuse?street:0
      if(mesh.count<=start)return
      update(mesh.instanceMatrix,start*16,mesh.count*16)
      update(data,start*stride,mesh.count*stride)
    }
    all.push({mesh,transport,finish})
    return append
  }
  const figures=bodies.map(levels=>levels.map(g=>batch(g,levels[3])))
  const bags=batch(bag),umbrellas=batch(umbrella)
  const patron=traveller(outfit,bodyCount),player=batch(outfit,null,1)
  let frame,time,dt,focal,camera,view
  function begin(tick,now,seconds,eye,pixels){
    elapsed.value=0
    for(const {mesh} of all)mesh.count=0
    frame=tick;time=now;dt=seconds;camera=eye;focal=pixels
    view=camera.matrixWorldInverse.elements
  }

  function track(p){trackStride(p,frame,dt)}

  // The railway supplies a live world transform and a separate stride
  // clock in coach coordinates. Train speed never advances a walking clip.
  function passenger(p){
    const {rider}=p
    if(rider.hidden)return
    p.x=rider.x;p.y=rider.y;p.z=rider.z;p.heading=rider.heading
    p.sit=rider.sit;p.talking=p.sit>.9
    p.distance=hypot(p.x-camera.position.x,p.y+.94-camera.position.y,p.z-camera.position.z)
    p.clip=p.lady?rig.dress:rig.walk
    p.cycle=rider.step/(2*PI)
    p.weight=rider.gait
    pose(p)
  }

  // Lock the point under each planted sole in world space, then release
  // it during toe-off. Only nearby walkers query the paving underfoot.
  function foot(p,i,weight,c,s){
    const at=12+i*3,width=p.scale*p.build
    const {phase,x0:x,z0:z,dx,dz}=plantFoot(p,i,weight,c,s,frame)
    const y=clamp(elevation(x+dx,z+dz)-p.y,-.13,.13)
    values[at]=clamp((dx*c-dz*s)/width,-.105,.105)
    values[at+1]=y/p.scale
    values[at+2]=clamp((dx*s+dz*c)/p.scale,-.105,.105)
    const contact=(1-.82*weight*sin(PI*smoothstep(phase,rig.toeOff,.98)))*p.scale
    shade(x+dx+.05*s,p.y+y,z+dz+.05*c,.19*contact,.34*contact,p.facing)
  }

  // Cache the path of an attachment in each baked clip. Props outside
  // the character mesh follow the same two pose rows as the GPU.
  function attachment(joint,[x,y,z]){
    const keys=[],point=new T.Vector3(),other=new T.Vector3()
    const data=poses.image.data,decode=T.DataUtils.fromHalfFloat
    function component(i){
      return x*decode(data[i])+y*decode(data[i+1])+z*decode(data[i+2])+decode(data[i+3])
    }
    for(let i=joint*12;i<data.length;i+=rig.joints*12)
      keys.push(new T.Vector3(component(i),component(i+4),component(i+8)))
    function sample(out,row){
      const index=Math.floor(row)
      return out.lerpVectors(keys[index],keys[index+1]??keys[index],row-index)
    }
    function update(){
      sample(point,values[9])
      if(values[2])point.lerp(sample(other,values[0]+values[1]*rig.samples),values[2])
      point.applyMatrix4(matrix)
    }
    return {point,update}
  }

  // Mounted characters share the full pose path. Keep the parent's
  // pitch and rotation, and leave street movement and foot contacts out.
  const anchor=new T.Vector3()
  function seated(p,parent,seat,attachments){
    matrix.multiplyMatrices(parent,seat)
    anchor.setFromMatrixPosition(matrix)
    p.x=anchor.x;p.y=anchor.y;p.z=anchor.z
    p.distance=camera.position.distanceTo(anchor)
    p.sit=1
    pose(p,true)
    if(attachments)for(const item of attachments)item.update()
  }

  function pose(p,mounted=false,append){
    const {x,y,z,distance,sit=0}=p
    const heading=p.facing??p.heading
    const depth=-view[2]*x-view[6]*(y+.9)-view[10]*z-view[14]
    const height=1.79*p.scale*focal/max(1,depth)
    let level=p.detail??0
    while(level>0&&height>rig.levels[level-1]*1.08)level--
    while(height<rig.levels[level]*(p.detail===undefined?1:.92))level++
    p.detail=level
    if(level===4&&(mounted||p.passenger))level=3
    const flat=level===4,width=p.scale*p.build
    if(!mounted){
      if(flat)matrix.makeRotationFromQuaternion(camera.quaternion)
      else matrix.makeRotationY(heading)
      matrix.scale(scale.set(width,p.scale,p.scale)).setPosition(x,y,z)
    }

    const now=time+elapsed.value,beat=now+p.phase
    const chat=p.party?(1-p.party.file)*smoothstep(sin(now*.98+p.party.id),-.6,.64):0
    const glance=chat?chat*p.party.reverse*(p.slot===0?.57:p.slot===1?-.57:.25):0
    // Brief glances with a hold between turns. Keep attention on a
    // companion or passing walker, and lead the body around a corner.
    const near=1-smoothstep(distance,9,16)
    let look=(p.look??0)+glance+(p.socialLook??0)
    values[18]=values[19]=0
    if(near){
      const scan=now*(.88+.036*(p.id%9))+p.phase
      const pause=smoothstep(sin(scan),.22,.91)
      look+=near*((p.lead??0)+(.35*pause*sin(.53*scan)+.048*sin(1.63*scan))*(1-abs(look)))
      const nod=(p.talking||chat>.1)?.078*pause*sin(5.6*scan):0
      values[18]=near*(.036+.033*sin(1.27*scan)+.083*smoothstep(cos(.81*scan),.47,.98)+nod)
      values[19]=near*(.028*sin(.72*scan)-.078*look)
    }
    const rain=air.wetness.value&&p.umbrella
    const talking=!sit&&(p.talking||p.speaking||chat>.1)
    const rest=p.rest??(sit?rig.seated:talking?rig.talk:rig.idle)
    const clip=p.turning?rig.turn:p.clip??rest
    const weight=!mounted&&sit?1-sit:p.weight??0
    values[0]=clip*rows
    values[1]=(p.cycle??0)%1
    values[2]=weight
    values[3]=p.style
    const grounded=!mounted&&!p.passenger
    const c=grounded?cos(heading):0,s=grounded?sin(heading):0
    values[4]=grounded&&!flat?(p.vx*c-p.vz*s)/width:0
    values[5]=grounded&&!flat?(p.vz*c+p.vx*s)/p.scale:0
    values[6]=grounded?p.rate:0
    values[7]=clamp(look,-.92,.92)
    values[8]=rain?2:p.casework?1:0
    values[9]=rest*rows+((p.restCycle??beat*.295)%1)*rig.samples
    values[10]=talking?.72*chat*smoothstep(sin(beat*1.39),.37,.99):0
    if(near&&p.route&&!p.visit&&!sit){
      const hello=time-p.hello,adjust=(now+p.phase)%17
      if(hello>=0&&hello<1.6&&!p.lady&&!p.child&&!rain){
        values[9]=rig.salute*rows+hello/1.6*rig.samples
        values[10]=smoothstep(hello,0,.53)*(1-smoothstep(hello,1.03,1.6))
      }else if(p.lady&&time<p.gatherUntil){
        values[9]=rig.gather*rows
        values[10]=smoothstep(time-p.gatherStart,0,.34)*smoothstep(p.gatherUntil-time,0,.38)
      }else if(rain&&adjust<1.9){
        values[9]=rig.adjust*rows
        values[10]=smoothstep(adjust,0,.7)*(1-smoothstep(adjust,1.2,1.9))
      }
    }
    values[11]=sit
    if(grounded&&distance<60)shade(x,y,z,.49,.65,heading)
    if(grounded&&distance<12){
      p.feet??=[{},{}]
      foot(p,0,p.turning?0:weight,c,s)
      foot(p,1,p.turning?0:weight,c,s)
    }else values.fill(0,12,18)

    const draw=append??figures[+p.lady][level]
    draw()
    if(rain)umbrellas()
    else if(p.casework&&level<4)bags()
  }

  function casters(start){
    for(const {mesh} of all){
      if(start)mesh.userData.shadowStart=mesh.count
      else mesh.userData.shadowEnd=mesh.count
    }
  }
  function transport(seconds){
    elapsed.value=seconds
    for(const b of all)b.transport(seconds>0)
  }
  function finish(reuse){
    patron.draw(matrix,pose,player,time+elapsed.value)
    for(const b of all)b.finish(reuse)
  }
  return {begin,track,pose,passenger,seated,attachment,casters,transport,finish,patron}
}

// Sample after traffic, door visits, party formation and separation have
// decided the final position. Never integrate a jump across districts.
export function trackStride(p,frame,dt){
  if(p.clip===undefined){
    const pace=p.party?.pace??p.pace
    p.clip=p.lady?(pace>1.24?rig.quickDress:rig.dress):pace<.91?rig.elder:pace<1.11?rig.stroll:pace>1.43?rig.brisk:p.id%3?rig.walk:rig.amble
    p.length=rig.stepLength[p.clip]*p.scale
  }
  const dx=p.x-p.poseX,dz=p.z-p.poseZ
  const distance=hypot(dx,dz)
  const tracked=p.poseFrame===frame-1&&dt>0&&distance<dt*3.5+.035
  // Follow the stride through a merge. Keep the route tangent separate
  // for traffic prediction and damp small corrections from neighbours.
  let facing=p.heading
  if(tracked&&p.route&&!p.visit&&!p.aside&&distance>.12*dt){
    const forward=dx*p.sin+dz*p.cos,across=dx*p.cos-dz*p.sin
    const steer=atan2(across,max(.08*dt,forward))
    facing+=steer*smoothstep(distance/dt,.12,.58)
  }
  if(tracked&&p.focused&&p.route){
    const angle=facing-p.heading
    const turn=atan2(sin(angle),cos(angle))
    const gaze=(p.socialLook??0)*(p.speaking?.73:.045)
    facing=p.heading+turn+gaze
  }
  const delta=tracked?facing-p.poseYaw:0
  const yaw=clamp(atan2(sin(delta),cos(delta))*(1-Math.exp(-10*dt)),-3.5*dt,3.5*dt)
  p.facing=tracked?p.poseYaw+yaw:facing
  const angle=atan2(sin(yaw),cos(yaw))
  const turn=abs(angle)
  if(p.distance<16)p.lead=tracked?damp(p.lead??0,clamp(.14*angle/dt,-.31,.31),7,dt):0
  const turning=turn>dt*.95&&distance<turn*.34
  const speed=tracked?distance/dt:p.gait*p.pace
  p.turning=turning
  p.rate=turning?turn/(dt*PI):speed/(2*p.length)
  if(tracked)p.cycle+=p.rate*dt
  else if(p.poseFrame!==frame-1||distance>.035)p.cycle=p.step/(2*PI)+p.id*.38197
  const weight=turning?1:smoothstep(speed,.035,.41)
  p.weight=tracked?damp(p.weight,weight,16,dt):weight
  if(abs(p.weight-weight)<.01)p.weight=weight
  p.vx=tracked?dx/dt:0
  p.vz=tracked?dz/dt:0
  p.poseFrame=frame;p.poseX=p.x;p.poseZ=p.z;p.poseYaw=p.facing
}

export function plantFoot(p,i,weight,c,s,frame){
  const phase=(p.cycle+.5*i)%1
  const leg=(i?1:-1)*(rig.hipOffset+(rig.trackOffset-rig.hipOffset)*weight)
  const along=rig.travel(phase,rig.stepLength[p.clip])*weight
  const width=p.scale*p.build
  const x=p.x+width*leg*c+p.scale*along*s
  const z=p.z+p.scale*along*c-width*leg*s
  const anchor=p.feet[i]
  if(anchor.frame!==frame-1||phase<anchor.phase||phase>rig.toeOff||weight<.45){
    anchor.x=x;anchor.z=z
  }
  anchor.phase=phase;anchor.frame=frame
  const lock=(1-smoothstep(phase,.5,rig.toeOff))*weight
  const dx=(anchor.x-x)*lock,dz=(anchor.z-z)*lock
  anchor.dx=dx;anchor.dz=dz
  anchor.x0=x;anchor.z0=z
  return anchor
}
