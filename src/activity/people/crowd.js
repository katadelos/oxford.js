import * as T from 'three'
import {nextInstance} from '../figures.js'
import * as rig from './rig.js'
import {palette,portraitIndex} from './palette.js'
import {wardrobe,skinning} from './skin.js'
import {traveller} from './patron.js'

const {clamp,smoothstep}=T.MathUtils
const {abs,cos,sin,max,PI}=Math
const rows=rig.samples+1
const {fields,stride}=rig
const fraction=x=>x-Math.floor(x)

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

function update(buffer,count){
  buffer.clearUpdateRanges()
  buffer.addUpdateRange(0,count)
  buffer.needsUpdate=true
}

export function crowd(group,elevation,shade,air){
  const elapsed={value:0},all=[]
  const matrix=new T.Matrix4(),scale=new T.Vector3(),values=new Float32Array(stride)
  const {poses,bodies,heads,bag,umbrella,companions,camera:tripods,cricket,town,patron:outfit,bodyCount}=wardrobe()
  const material=new T.MeshLambertMaterial({vertexColors:true})
  material.defines={CROWD:1}
  const colours=palette()
  material.onBeforeCompile=skinning(poses,colours,elapsed,air.windTime)
  const rigData=import.meta.webgpu?{poses,colours,elapsed}:null
  function batch(geometry,proxy,capacity=64){
    const mesh=new T.InstancedMesh(geometry,material,capacity)
    mesh.sunDeform=material.onBeforeCompile
    if(rigData){
      mesh.poseAtlas=rigData
      mesh.motionActors=[]
    }
    if(geometry===outfit)mesh.name='The Patron'
    mesh.frustumCulled=false
    mesh.receiveShadow=true
    mesh.count=0
    mesh.visible=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.userData={level:true,walkers:true,crowd:true,crowdProp:!proxy,crowdProxy:proxy}
    group.add(mesh)
    let data=stream(mesh)
    function append(actor){
      const i=nextInstance(mesh)
      if(rigData)mesh.motionActors[i]=actor
      if(i===data.count)data=stream(mesh,data)
      mesh.setMatrixAt(i,matrix)
      data.array.set(values,i*stride)
    }
    function finish(){
      mesh.visible=mesh.count>0
      if(!mesh.visible)return
      update(mesh.instanceMatrix,mesh.count*16)
      update(data,mesh.count*stride)
    }
    all.push({mesh,finish})
    return append
  }
  // Keep the articulated silhouette to the edge of the crowd. The last
  // distance band only removes props, never the walker's heading or gait.
  const figures=bodies.map(levels=>levels.slice(0,4).map(g=>batch(g,levels[3])))
  // The body proxy already includes the head in the lamp shadow.
  const portraits=heads.map(level=>level.map(g=>batch(g,null,8)))
  const bags=batch(bag),umbrellas=batch(umbrella)
  const escorts=companions.map((g,i)=>batch(g,companions[i|1],4))
  const cameras=tripods.map(g=>batch(g,g,1))
  const goods=town.map(g=>batch(g,g,4))
  const kit=cricket.map(g=>batch(g,g,2))
  const patron=traveller(outfit,bodyCount),player=batch(outfit,null,1)
  let frame,time,focal,camera,view
  function begin(tick,now,eye,pixels){
    for(const {mesh} of all)mesh.count=0
    frame=tick;time=now;camera=eye;focal=pixels
    view=camera.matrixWorldInverse.elements
  }

  // The towpath driver is an attachment of the horse. His step is
  // supplied in radians by the same rope and harness transform.
  function track(p){
    p.clip=rig.walk
    p.cycle=p.step/(2*PI)
    p.weight=smoothstep(p.pace,.035,.41)
    p.facing=p.heading
  }

  // Lock the point under each planted sole in world space, then release
  // it during toe-off. Only nearby walkers query the paving underfoot.
  function foot(p,i,weight,c,s){
    const at=12+i*3,width=p.scale*p.build
    const {phase,x0:x,z0:z,dx,dz}=plantFoot(p,i,weight,c,s,frame)
    const X=x+dx,Z=z+dz
    let base=elevation(X,Z),along=0,across=0
    const close=1-smoothstep(p.distance,6,10)
    if(close){
      // Measure under the ball and the outside edge. A riser is a step,
      // so support the shoe on its upper face without pitching up the kerb.
      const run=.148*p.scale,cross=(i?1:-1)*.047*width
      const toe=elevation(X+run*s,Z+run*c),edge=elevation(X+cross*c,Z-cross*s)
      const rise=toe-base,bank=edge-base
      if(abs(rise)<.24*run)along=rise/run*close
      else base+=max(0,rise)*close
      if(abs(bank)<.24*abs(cross))across=bank/cross*close
      else base=max(base,edge-(1-close)*bank)
    }
    const y=clamp(base-p.y,-.19,.19)
    values[20+i*2]=across*p.build
    values[21+i*2]=along
    values[at]=clamp((dx*c-dz*s)/width,-.105,.105)
    values[at+1]=y/p.scale
    values[at+2]=clamp((dx*s+dz*c)/p.scale,-.105,.105)
    const contact=(1-.82*weight*sin(PI*smoothstep(phase,rig.toeOff,.98)))*p.scale
    const centre=p.scale*(.05+.085*weight*smoothstep(phase,.35,rig.toeOff)*(1-smoothstep(phase,rig.toeOff,.86)))
    shade(X+centre*s,p.y+y+centre*along,Z+centre*c,.16*contact,.281*contact,p.facing,across,along)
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
    p.sit=1
    mounted(p,parent,seat,attachments)
  }
  function mounted(p,parent,seat,attachments){
    matrix.multiplyMatrices(parent,seat)
    anchor.setFromMatrixPosition(matrix)
    p.x=anchor.x;p.y=anchor.y;p.z=anchor.z
    p.distance=camera.position.distanceTo(anchor)
    // At the reins, retain the seated pose and moving hands but omit
    // the driver's head, just as at the steering wheel.
    if(p.firstPerson){
      outfit.setDrawRange(0,bodyCount)
      pose(p,true,player)
    }else pose(p,true)
    if(attachments)for(const item of attachments)item.update()
  }

  // The wheels cover their own circumference per turn. The dog can
  // trot through two strides in a single stride of its walker, then
  // lower its head and investigate the pavement during a hold.
  function companion(p,level,s,c,beat){
    const pram=p.companion===1
    const breed=(p.id>>>3)%rig.dogs.length,dog=rig.dogs[breed]
    const run=pram?2*PI*rig.tyre:dog.run
    const offset=pram?0:2*breed
    values[0]=(rig.rolling+offset)*rows
    values[1]=fraction(!pram&&p.turning?3*p.cycle:p.travel/(run*p.scale))
    values[2]=pram?1:p.weight
    values[9]=(rig.sniff+offset)*rows+fraction(beat*.234)*rig.samples
    const a=pram?rig.axles[0]:dog.hind,b=pram?rig.axles[1]:dog.fore
    const x=pram?0:.44*p.scale*p.build
    const X=p.x+x*c,Z=p.z-x*s
    function contact(z){
      const d=z*p.scale
      return clamp(elevation(X+d*s,Z+d*c)-p.y,-.19,.19)
    }
    // Fit both axle heights to the kerb. Cap the gradient when one
    // axle is over a stair. The handle stays at its walker's hands.
    const near=contact(a),far=contact(b)
    const grade=clamp((far-near)/(b-a),-.21,.21)
    const lift=near-grade*a
    values[11]=-1
    values[12]=lift/p.scale
    values[13]=grade/p.scale
    if(p.distance<35){
      const z=.5*(a+b)
      shade(X+z*s*p.scale,p.y+lift+z*grade,Z+z*c*p.scale,pram?.77:.36,pram?1.19:.75,p.heading,0,grade/p.scale)
    }
    escorts[(pram?0:2+offset)+Number(level>0)](p)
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
    if(level===4&&(mounted||p.passenger||sit))level=3
    const width=p.scale*p.build
    if(!mounted){
      matrix.makeRotationY(heading)
      matrix.scale(scale.set(width,p.scale,p.scale)).setPosition(x,y,z)
    }

    const now=time,beat=now+p.phase
    // Brief glances with a hold between turns. Keep attention on a
    // companion or passing walker, and lead the body around a corner.
    const driving=p.rest===rig.motorist
    const near=driving?1-smoothstep(distance,26,52):1-smoothstep(distance,9,16)
    let look=p.look??0
    values[18]=values[19]=0
    if(near&&p.camera===undefined&&!p.playing){
      const scan=now*(.88+.036*(p.id%9))+p.phase
      const gaze=p.gaze??(.35*smoothstep(sin(scan),.22,.91)*sin(.53*scan)+.048*sin(1.63*scan))
      look+=near*((p.lead??0)+gaze*(1-abs(look)))
      const nod=(p.talking)?.078*(1-(p.weight??0))*sin(5.6*scan):0
      values[18]=near*(.036+.033*sin(1.27*scan)+.083*smoothstep(cos(.81*scan),.47,.98)+nod)
      values[19]=near*(.028*sin(.72*scan)-.078*look)
    }
    const rain=air.wetness.value&&p.umbrella
    const talking=!sit&&(p.talking||p.speaking)
    const still=!(p.id%4)?rig.restless:rig.idle
    const rest=p.companion?(p.companion===1?rig.pramWait:rig.dogWait):
      p.rest??(sit?rig.seated:talking?(p.id%2?rig.explain:rig.talk):still)
    const pivot=p.companion===1?rig.pramTurn:p.companion===2?rig.dogTurn:rig.turn
    const clip=rest===rig.barWait?(p.turning?rig.barTurn:rig.barWalk):p.turning?pivot:p.clip??rest
    const weight=!mounted&&sit?1-sit:p.weight??0
    values[0]=clip*rows
    values[1]=fraction(p.cycle??0)
    values[2]=weight
    values[3]=p.style
    const grounded=!mounted&&!p.passenger
    const c=grounded?cos(heading):0,s=grounded?sin(heading):0
    // The shared presentation cursor already sampled this display time.
    values[4]=values[5]=values[6]=0
    values[7]=clamp(look,-.92,.92)
    values[8]=rain?2:p.casework?1:0
    const tempo=mounted&&sit?.127+.008*(p.id%5):.295
    values[9]=rest*rows+fraction(p.restCycle??beat*tempo)*rig.samples
    values[10]=0
    values[11]=sit
    if(grounded&&distance<60)shade(x,y,z,.49,.65,heading)
    if(grounded&&!sit&&distance<12){
      p.feet??=[{},{}]
      foot(p,0,p.turning?0:weight,c,s)
      foot(p,1,p.turning?0:weight,c,s)
    }else{
      values.fill(0,12,18)
      values.fill(0,20,24)
    }

    const draw=append??figures[+p.lady][Math.min(level,3)]
    draw(p)
    if(!append&&level<rig.headLevels)portraits[level][portraitIndex(p.style)](p)
    if(p.camera!==undefined&&level<4)cameras[p.camera](p)
    if(p.kit!==undefined&&level<4)kit[p.kit](p)
    if(p.companion&&level<4)companion(p,level,s,c,beat)
    else if(rain)umbrellas(p)
    else if(p.townItem&&level<4)goods[p.townItem-1](p)
    else if(p.casework&&level<4)bags(p)
  }

  function ball(actor,point){
    matrix.makeTranslation(...point)
    values.fill(0)
    values[9]=rig.bowling*rows
    kit[2](actor)
  }

  function casters(start){
    for(const {mesh} of all){
      if(start)mesh.userData.shadowStart=mesh.count
      else mesh.userData.shadowEnd=mesh.count
    }
  }
  function finish(){
    patron.draw(matrix,pose,player,time)
    for(const b of all)b.finish()
  }
  return {begin,track,pose,seated,mounted,attachment,ball,casters,finish,patron}
}

export function plantFoot(p,i,weight,c,s,frame){
  const phase=fraction(p.cycle+.5*i)
  const side=i?1:-1
  const track=rig.trackOffset+rig.extraTrack(p.clip,p.cycle,side)
  const leg=side*(rig.hipOffset+(track-rig.hipOffset)*weight+.009*(1-weight))
  const along=rig.travel(phase,rig.stepLength[p.clip])*weight+.032*side*(1-weight)
  const width=p.scale*p.build
  const x=p.x+width*leg*c+p.scale*along*s
  const z=p.z+p.scale*along*c-width*leg*s
  const anchor=p.feet[i]
  if(anchor.frame!==frame-1||phase<anchor.phase||phase>rig.toeOff||weight<.45||
     (p.continuous!==undefined&&!p.continuous)){
    anchor.x=x;anchor.z=z
  }
  anchor.phase=phase;anchor.frame=frame
  const lock=(1-smoothstep(phase,.5,rig.toeOff))*weight
  const dx=(anchor.x-x)*lock,dz=(anchor.z-z)*lock
  anchor.dx=dx;anchor.dz=dz
  anchor.x0=x;anchor.z0=z
  return anchor
}
