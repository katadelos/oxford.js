import * as T from 'three'
import {vehicleDisplay,driverTempo} from '../../src/activity/traffic.js'
import {packages,packagePosition,handPosition,wharfHand} from '../../src/activity/wharfCart.js'
import {cabTypes,rearAxle} from '../../src/activity/cabSeats.js'
import {Tack} from '../../src/engine/simulation/protocol.js'
import {roadFleet} from '../../tools/sim-traffic.js'
import {stride,backStride} from '../../src/activity/horse.js'
import {stable} from '../../src/activity/coats.js'
import {stationClips} from './station.js'
import {coatAtlas} from '../../src/activity/equineCoat.js'
import {aviator,character,coachman,carrier} from '../../src/activity/people/palette.js'
import {seated} from '../../src/activity/people/rig.js'
import {figurePose,figurePoint} from './people.js'
import {transport} from './transport.js'
import {breweryMachines} from '../../src/activity/breweryMachinery.js'
import {beerLever,beerPivots} from '../../src/activity/beerEngine.js'
import {pullAngle} from '../../src/activity/people/pumpStroke.js'
import {freight} from './freight.js'

const white=new T.MeshLambertMaterial({vertexColors:true})
const lead=2.91

// The grey's dapples and the solid coats occupy different islands of the
// same sheet. Preserve the original UVs and sample between the vertices,
// especially across the flank and the blaze on a turning head.
let coat
export function livery(){
  return coat??=loadLivery()
}
async function loadLivery(){
  const image=new Image()
  image.src=coatAtlas
  await image.decode()
  const canvas=document.createElement('canvas')
  canvas.width=image.width
  canvas.height=image.height
  canvas.getContext('2d').drawImage(image,0,0)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const material=new T.MeshLambertMaterial({map,vertexColors:true})
  return ({color,uv,binding})=>({color,uv,binding,material})
}

// Read the same three weighted joint rows as the web horse vertex shader.
// The cheek, saddle and shafts have different bindings from the hide.
export function horseFrame({geometry,horsePose},coat){
  const {position,normal,binding,skinWeight}=geometry.attributes
  const p=position.clone(),n=normal.clone(),m=horsePose.rows
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const a=normal.getX(i),b=normal.getY(i),c=normal.getZ(i)
    for(let row=0;row<3;row++){
      let v=0,u=0
      for(let j=4*i;j<4*i+3;j++){
        const weight=skinWeight.array[j]
        if(!weight)continue
        const k=binding.array[j]*12+4*row
        v+=weight*(m[k]*x+m[k+1]*y+m[k+2]*z+m[k+3])
        u+=weight*(m[k]*a+m[k+1]*b+m[k+2]*c)
      }
      p.array[3*i+row]=v
      n.array[3*i+row]=u
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',p)
  g.setAttribute('normal',n)
  g.setAttribute('color',coat.color)
  g.setAttribute('uv',coat.uv)
  g.setAttribute('binding',coat.binding)
  g.setAttribute('rest',position)
  g.setIndex(geometry.index)
  return new T.Mesh(g,coat.material)
}

// Run traffic.js's own presentation pass with one team and a level bed.
// Shared poses supply grade and bearing at the real rear axle.
function driverRig(){
  let driver
  const crowd={
    attachment:(joint,point)=>({joint,source:point}),
    seated(actor,root,seat,hands){
      const clip=actor.weight?actor.clip:actor.rest
      const phase=actor.weight?actor.cycle:actor.restCycle
      const matrix=new T.Matrix4().multiplyMatrices(root,seat)
      for(const hand of hands)
        hand.point=figurePoint(hand.joint,hand.source,clip,phase).applyMatrix4(matrix)
      driver=()=>{
        const person=figurePose(actor,clip,phase)
        person.applyMatrix4(matrix)
        return person
      }
    }
  }
  return {crowd,pose:()=>driver()}
}

function studio(){
  const {crowd,pose}=driverRig()
  const batches=[]
  const fleet=roadFleet().filter(c=>!c.motor)
  for(const c of fleet)c.driver=character(c.id,c.kind?coachman:carrier)
  const service=vehicleDisplay(batches,()=>0,crowd,null,{fleet})
  const [reins,whips]=batches
  for(const batch of batches){
    batch.mesh=new T.InstancedMesh(batch.geometry,white,batch===reins?64:batch===whips?32:1)
    batch.mesh.count=0
  }
  const eye=new T.Vector3(0,1,0)
  function sample(cart,distance,pace,reverse=false,time=0){
    for(const {mesh} of batches)mesh.count=0
    const {odometer,pace:cruise,group,backing}=cart
    // traffic.js takes the rein-back cue from a driven team's group.
    if(reverse){cart.group={visible:true};cart.backing=true}
    cart.odometer=distance
    cart.gear={distance,angle:0,sweep:0,tip:0,rearRoll:0,frontRoll:0}
    cart.pace=pace
    cart.body={u:1,v:0,rear:{x:0,z:0},horse:{x:lead,z:0}}
    service.select(eye,()=>true,null,[],[])
    service.render(true,()=>{},time)
    cart.body=null
    cart.odometer=odometer
    cart.pace=cruise
    cart.group=group
    cart.backing=backing
  }
  return {teams:fleet,costumes:service.costumes,sample,driver:()=>[pose(),reins.mesh,whips.mesh]}
}

export async function vehicles(actors,ground,write){
  const paint=await livery()
  const {teams,costumes,sample,driver}=studio()
  const clips=new Set(),coats=new Map()
  function pose(name,...parts){
    const group=new T.Group()
    group.rotation.y=-Math.PI/2
    group.add(...parts)
    actors.pose(name,group)
  }
  // The web axes are +X towards the horse, +Z to the coachman's right.
  // Keep the wheels on independent clocks. Neither circumference is an
  // integer multiple of the stride, nor of the other axle's travel.
  const drivers=[],singles=new Map()
  for(const cart of teams){
    const kind=cart.consignment??cart.kind??'carrier'
    const parts=costumes.get(cart.driver)
    const team=parts.filter(piece=>piece.batch.horsePose)
    const horses=team.map(({batch,offset,phase})=>{
      if(!coats.has(batch))coats.set(batch,coats.size)
      return {clip:'horse-'+coats.get(batch),offset,phase}
    })
    // A team may be hired from a rank or come to a halt in a queue.
    // Its driver ID stays with the carriage throughout the journey.
    drivers[cart.driver.id]={horses,kind,front:parts.some(p=>p.joint===11),duty:!!cart.duty,
      facing:cabTypes[kind]?.facing??0,rear:rearAxle(kind),covered:!!cabTypes[kind]?.covered}
    // Yard duty has detachable mounts. Its permanent costume consists
    // solely of the cab, while ordinary teams already include a horse.
    if(!cart.duty&&team.length===1)singles.set(stable[cart.driver.id%stable.length],team[0].batch)
    for(const [j,{batch}] of team.entries()){
      const {clip,phase}=horses[j]
      if(clips.has(clip))continue
      const colours=paint(batch.geometry.attributes)
      for(const [suffix,pace,frames] of [['',2.7,16],['-walk',1.4,16],['-back',.75,16],['-rank',0,32]]){
        const reverse=suffix==='-back',length=reverse?-backStride:stride
        if(suffix)actors.cycle(clip+suffix,clip)
        for(let i=0;i<frames;i++){
          // Remove this horse's offset in metres. Playback adds the
          // team member's phase after selecting the signed stride.
          const t=i/frames
          sample(cart,length*((pace?t:0)-phase),pace,reverse,pace?0:t*8.4)
          pose(clip+suffix,horseFrame(batch,colours))
        }
      }
      clips.add(clip)
    }
    for(const standing of [false,true]){
      const suffix=standing?'-rank':'',pace=standing?0:cart.speed||2.5
      const box='driver-'+kind+suffix
      if(!clips.has(box)){
        for(let i=0;i<=24;i++){
          // Bake one complete rank gesture. The playback clock sets its
          // duration separately from the individual web driver's tempo.
          // The final key takes the reins, with the right hand on the
          // brake on carriages where that grip has been drawn.
          if(i===24)cart.motion={gaze:1,power:0,controls:0,heave:0,pitchSpring:0,rollSpring:0}
          sample(cart,standing?0:4*stride*i/24,pace,false,standing?i/(24*driverTempo(cart.driver.id)):0)
          pose(box,...driver())
        }
        cart.motion=null
        clips.add(box)
      }
    }
    if(cart.consignment){
      for(const k of [0,1]){
        const p=wharfHand(kind,k)
        for(let j=0;j<24;j++)actors.pose(kind+'-porter-'+k,figurePose(p,p.clip,j/24))
      }
    }
    const glass=parts.find(p=>p.batch.material?.userData.transmit)?.batch
    for(const {joint,batch,slot} of parts){
      if(batch.horsePose||batch===glass)continue
      const name=kind+'-'+(slot===undefined?joint:'load')
      if(clips.has(name))continue
      // A rigid axle needs one mesh at its hub. The sampler turns it
      // about that point and steers the shafts independently of the bed.
      const mesh=new T.Mesh(batch.geometry,white)
      if(joint===1)mesh.position.set(-rearAxle(kind),-.73,0)
      if(joint===11)mesh.position.set(-1.38,-.47,0)
      if(joint===0&&glass)pose(name,mesh,new T.Mesh(glass.geometry,glass.material))
      else pose(name,mesh)
      clips.add(name)
    }
  }
  if(drivers.some(d=>!d.duty&&!d.horses.length))throw Error('Carriage without a horse')
  const {boxes,anchors}=stationClips(actors,ground,paint,singles,coats,horseFrame)
  const passenger={...character(0,aviator),patron:true}
  for(let i=0;i<16;i++)actors.pose('fare',figurePose(passenger,seated,i/16))
  freight(actors,paint,horseFrame,driverRig())
  transport(actors)
  // A rigid handle turns about the valve spindle. Sample the angle at
  // the same 33 keyframes as the fingers rather than baking 33 meshes.
  const pumps=beerPivots.map((pivot,i)=>{
    actors.pose('handpull '+i,beerLever(i))
    return {pivot,angles:Array.from({length:33},(_,j)=>pullAngle(i,j/32))}
  })
  // The same lift as the browser, sampled into the native clip's +Z axes.
  const transfers=Array.from({length:packages},(_,i)=>Array.from({length:33},(_,j)=>{
    const t=j/32,[x,y,z]=packagePosition(i,t)
    return [[-z,y,x],handPosition(i,t,0),handPosition(i,t,1)]
  }))
  const machines=breweryMachines().map(({mesh,...motion})=>{
    actors.pose(motion.name,mesh)
    return motion
  })
  await write('traffic.json',JSON.stringify({drivers,boxes,anchors,transfers,pumps,machines,stride,backStride,tack:Object.keys(Tack)}))
  console.log(teams.length,'horse teams,',coats.size,'coats,',clips.size,'coach and horse clips')
}
