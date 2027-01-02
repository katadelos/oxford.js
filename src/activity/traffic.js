import * as T from 'three'
import {Bits} from '../engine/simulation/protocol.js'
import {stable,pairs} from './coats.js'
import {carriageModels} from './carriageModels.js'
import {coachGlass} from './bullnoseMetal.js'
import {PaletteAttribute} from '../core/paletteAttribute.js'
import {profile} from '../engine/profile.js'
import * as equine from './equineModel.js'
import {consignments,packages,packagePosition,wharfHands} from './wharfCart.js'
import {cabTypes,driverSeat,isPair,rearAxle,carriagePose} from './cabSeats.js'
import {horseBatches,roadCoats,roadHorse} from './horseSkin.js'
import {bit,terret,padRing} from './harness.js'
import {hansomDoors} from './coachwork.js'
import {stableHorses,shoeShadows} from './stableHorses.js'
import {stableHands} from './stableHands.js'
import {coachHands,palm,reinGrip,forearm} from './people/rig.js'
import {stepHorse,stride,backStride,jointCount,carriage,witherJoint,brushJoint,
  single,pair,draught} from './horse.js'
import {nextInstance} from './figures.js'

const tau=Math.PI*2
export const driverTempo=id=>.095+.005*(id%7)
const rigs=pair.map(()=>Array.from({length:jointCount},()=>new T.Matrix4()))
const root=new T.Matrix4(),matrix=new T.Matrix4()
const frames={0:root,1:new T.Matrix4(),11:new T.Matrix4(),12:new T.Matrix4()}
function pivot(m,x,y,r){
  m.makeRotationZ(r)
  return m.setPosition(x-x*Math.cos(r)+y*Math.sin(r),y-x*Math.sin(r)-y*Math.cos(r),0)
}
// Both hands follow the skinned forearms. Connect them to the nodding
// bridle, passing over the roof on the high rear seat of a hansom.
function drivers(crowd,rails,whips){
  const hands=[-1,1].map((side,i)=>crowd.attachment(forearm+i,palm(side)))
  const grips=[-1,1].map((side,i)=>crowd.attachment(forearm+i,reinGrip(side)))
  const bridle=new T.Vector3(),guide=new T.Vector3(),roof=new T.Vector3(),up=new T.Vector3(0,1,0)
  const bend=new T.Vector3(),last=new T.Vector3(),coupling=new T.Vector3()
  const span=new T.Vector3(),centre=new T.Vector3(),scale=new T.Vector3()
  const across=new T.Vector3(),face=new T.Vector3(),fist=new T.Vector3(),loop=new T.Vector3()
  const frame=new T.Matrix3(),stock=new T.Vector3(),keeper=new T.Vector3()
  const leather=new T.Color('#4c3020'),brass=new T.Color('#c49042')
  const cane=new T.Color('#af7c43'),hide=new T.Color('#2f211a'),silver=new T.Color('#c9c0a2')
  let links,index
  function strap(a,b,width=.02,depth=.006,colour=leather,batch=rails){
    span.subVectors(b,a)
    scale.set(depth,span.length()+.001,width)
    centre.lerpVectors(a,b,.5)
    // Keep the broad face upright through a bend in the road.
    span.normalize()
    if(batch===whips)across.setFromMatrix3Column(frame,2).cross(span)
    else across.crossVectors(span,up)
    if(across.lengthSq()<1e-6)across.set(1,0,0)
    across.normalize()
    face.crossVectors(across,span)
    const mesh=batch.mesh,i=nextInstance(mesh)
    mesh.setMatrixAt(i,matrix.makeBasis(across,span,face).scale(scale).setPosition(centre))
    mesh.setColorAt(i,colour)
    mesh.motionActors??=[]
    mesh.motionActors[i]=links[index]??={}
    index++
  }
  function whip(p,weight){
    const grip=grips[0].point
    const sway=(1-weight)*Math.sin(tau*p.restCycle)+weight*.35*Math.sin(tau*p.cycle)
    const angle=.77+.054*sway
    stock.set(.955*Math.cos(angle),Math.sin(angle),-.296*Math.cos(angle)).applyMatrix3(frame)
    last.copy(grip).addScaledVector(stock,-.108)
    function section(at,diameter,colour){
      bend.copy(grip).addScaledVector(stock,at)
      bend.y-=.028*at*at
      strap(last,bend,diameter,diameter,colour,whips)
      last.copy(bend)
    }
    // Button, leather grip and two narrow ferrules before the cane.
    section(-.096,.034,silver)
    section(.096,.027,hide)
    section(.109,.029,silver)
    section(.126,.024,hide)
    section(.135,.025,silver)
    for(let i=1;i<=9;i++)section(.135+i*.145,.019-i*.0012,cane)
    section(1.469,.012,hide)
    keeper.copy(last)
    // A loose half-length thong. Carry the loop forward and let the
    // tip fall under its own weight, clear of roof and quarters.
    for(let i=1;i<=10;i++){
      const t=i/10
      bend.copy(keeper).addScaledVector(stock,.09*(1-(1-t)**8))
      bend.x+=frame.elements[0]*t*t*(.041*sway-.099*weight)
      bend.z+=frame.elements[2]*t*t*(.041*sway-.099*weight)
      bend.y-=.735*t**1.28
      const diameter=.009-.003*t
      strap(last,bend,diameter,diameter,leather,whips)
      last.copy(bend)
    }
  }
  function rein(a,b,sag,n=5){
    last.copy(a)
    for(let i=1;i<=n;i++){
      const t=i/n
      bend.lerpVectors(a,b,t)
      bend.y-=4*t*(1-t)*sag
      strap(last,bend)
      last.copy(bend)
    }
  }
  function toPad(bones,side,slack,paired){
    const frame=bones[0]
    bridle.set(bit[0]-.032,bit[1],side*bit[2]).applyMatrix4(bones[10]).applyMatrix4(frame)
    guide.set(terret[0],terret[1],side*terret[2]).applyMatrix4(bones[witherJoint]).applyMatrix4(frame)
    rein(bridle,guide,slack)
    if(paired){
      bridle.copy(guide)
      guide.set(padRing[0],padRing[1],side*padRing[2]).applyMatrix4(bones[witherJoint]).applyMatrix4(frame)
      rein(bridle,guide,.002,2)
    }
  }
  return (cart,time,weight,d,yaw)=>{
    const p=cart.driver
    // Follow bends with the gaze. Ignore the heading jump when a team
    // returns to view after a long stretch outside the camera.
    const dt=time-p.lastTime
    if(weight&&dt>0&&dt<.3){
      const change=yaw-p.lastYaw
      const lead=Math.atan2(Math.sin(change),Math.cos(change))*.42/dt
      p.lead=T.MathUtils.damp(p.lead,weight*T.MathUtils.clamp(lead,-.45,.45),6,dt)
    }else p.lead=0
    if(cart.source.motion)p.lead-=.4*Bits.signal(cart.source.motion.controls)
    p.lastTime=time;p.lastYaw=yaw
    p.cycle=cart.odometer/(4*stride)+p.phase
    p.restCycle=time*driverTempo(p.id)+p.phase
    p.weight=weight
    coachHands(p,cart.kind,cart.source.motion?.gaze)
    crowd.seated(p,root,driverSeat(cart.kind),d<48?(cart.kind?grips:hands):null)
    if(d>=48)return
    links=p.reinLinks??=[]
    index=0
    if(cart.kind){
      frame.setFromMatrix4(root)
      whip(p,weight)
      loop.set(-.127,-.185,-.036).applyMatrix3(frame).add(grips[1].point)
    }
    const paired=cart.horses.length===2
    for(let i=0;i<2;i++){
      const side=i? -1:1
      if(cart.kind){
        // Near rein above the forefinger, off rein below the middle
        // finger, with the connecting bight falling over the left knee.
        fist.set(0,-side*.017,side*.012).applyMatrix3(frame).add(grips[1].point)
        rein(fist,loop,.024+.02*side,4)
      }else fist.copy(hands[i].point)
      const contact=Math.max(0,-draught(cart.source.motion),side*(cart.source.motion?.steer??0))
      const slack=(.014+(1-weight)*(.032+.013*Math.sin(tau*p.restCycle+side)))*(1-.82*contact)
      toPad(rigs[paired?1-i:0],side,slack,paired)
      if(paired){
        // Each rein works the same side of both mouths. The short
        // inside reins cross between the pads and the two buckles.
        coupling.lerpVectors(guide,fist,.57)
        rein(guide,coupling,slack*.12,3)
        rein(coupling,fist,slack*.08,3)
        // Doubled leather and the two ends of the buckle frame.
        strap(last.lerpVectors(coupling,guide,.048),bend.lerpVectors(coupling,fist,.126),.026,.011)
        for(const t of [-.014,.014]){
          last.lerpVectors(coupling,guide,t)
          bend.lerpVectors(coupling,guide,t+.005)
          strap(last,bend,.033,.016,brass)
        }
        toPad(rigs[i],side,slack,true)
        rein(guide,coupling,slack*.17+.008*(1+side))
      }else if(cart.kind==='hansom'){
        roof.set(.791,2.335,side*.347).applyMatrix4(root)
        rein(guide,roof,slack*1.5)
        rein(roof,fist,.012)
      }else{
        // On a low box the leathers just clear the quarters. Leave the
        // slack between bit and hame when the team is standing.
        rein(guide,fist,slack*.28)
      }
    }
  }
}
function draw(cart,x,y,z,yaw,grade,d,time,seatDriver,elevation,hands,shade){
  const {pieces,horses,source}=cart
  const weight=T.MathUtils.smoothstep(cart.pace,0,1.9)
  root.makeRotationY(yaw).multiply(matrix.makeRotationZ(grade)).setPosition(x,y,z)
  // The two tyres follow different traces. A four-wheeler takes up
  // the difference between axles on its fore springs.
  let shafts=root
  const gear=source.gear
  if(cart.frontY!==undefined){
    // Pitch the shafts independently around the kingbolt. Both tyres
    // stay on the fore axle's crossfall while the horse changes grade.
    const {u,v}=cart.body
    shafts=frames[12].makeRotationY(yaw+gear.angle)
      .multiply(matrix.makeRotationZ(Math.atan2(cart.h-cart.frontY,1.53)))
      .multiply(matrix.makeRotationX(cart.frontRoll))
      .setPosition(x+1.38*u,cart.frontY,z+1.38*v)
      .multiply(matrix.makeTranslation(-1.38,0,0))
    frames[11].copy(shafts).multiply(pivot(matrix,1.38,.47,gear.frontRoll))
  }
  root.multiply(matrix.makeRotationX(cart.roll))
  pivot(frames[1],rearAxle(cart.kind),.73,gear.rearRoll).premultiply(root)
  if(gear.tip)root.multiply(matrix.makeRotationZ(gear.tip).setPosition(gear.tipX,gear.tipY,0))
  for(const {bones,offset,phase} of horses){
    const run=gear.distance-offset*gear.sweep+phase*(cart.backing?-backStride:stride)+(source.strideOffset??0)
    bones[0].copy(shafts).multiply(matrix.makeTranslation(0,0,offset))
    stepHorse(bones,run,cart.pace,0,elevation,bones[0],cart.backing?cart:null,source.motion)
    carriage(bones,time+phase*11,cart.backing?-run*stride/backStride:run,cart.pace,0,cart.driver.lead,0,0,source.motion)
    // Keep the long brush out of the forward footboard on box-seat cabs.
    if(cart.frontY!==undefined&&horses.length===1){
      matrix.makeScale(1,.69,1).setPosition(.061,.31*1.066,0)
      bones[brushJoint].multiply(matrix)
    }
  }
  // Apply the deflection above the leaf springs. The unsprung shafts,
  // rolling axles and hoof stations keep their own attitudes.
  const ride=source.motion
  if(ride){
    root.multiply(matrix.makeRotationZ(ride.pitchSpring).setPosition(0,ride.heave,0))
      .multiply(matrix.makeRotationX(-ride.rollSpring))
  }
  if(cart.kind==='hansom')hansomDoors(frames,gear)
  if(source.seated!==false)seatDriver(cart,time,weight,d,yaw)
  else if(source.coachman?.action==='climb')hands.groom(source.coachman,null,time,shade,root)
  if(source.passenger)hands.fare(source.passenger,root,time,shade)
  for(const piece of pieces){
    const {batch,colour,joint,bones,slot}=piece
    let pose=bones?bones[0]:frames[joint]
    if(slot!==undefined){
      const transfer=(source.load??0)*packages*.001-slot
      if(transfer<=0)continue
      pose=matrix.makeTranslation(...packagePosition(slot,transfer)).premultiply(root)
    }
    const part=piece.far&&d>46?piece.far:batch,mesh=part.mesh
    const i=nextInstance(mesh)
    part.pose?.(i,bones)
    mesh.setMatrixAt(i,pose)
    mesh.setColorAt(i,colour)
    // Track this team through changes in the visible draw order.
    mesh.motionActors??=[]
    mesh.motionActors[i]=piece
  }
}

function unpackModels(pieces){
  const attributes=new Map()
  function unpack(a){
    if(!attributes.has(a))attributes.set(a,a.palette?new PaletteAttribute(a.array,a.palette):
      new T.BufferAttribute(a.array,a.size,a.normalized))
    return attributes.get(a)
  }
  return pieces.map(({joint,glass,channels,index,sphere,data})=>{
    const geometry=new T.BufferGeometry()
    for(const [key,value] of Object.entries(channels))geometry.setAttribute(key,unpack(value))
    geometry.setIndex(unpack(index))
    geometry.userData=data
    if(sphere)geometry.boundingSphere=new T.Sphere().copy(sphere)
    return {geometry,joint,material:glass?coachGlass():undefined}
  })
}

// Prepare immutable geometry while the viewer loads the streets. Keep all
// live materials, actor palettes and shadow registrations on the main thread.
let prepared
export async function prepareVehicles(){
  if(!import.meta.coachBuilder)return
  const source=new Blob(['const __equine=',JSON.stringify(equine),';',import.meta.coachBuilder],{type:'text/javascript'})
  const url=URL.createObjectURL(source)
  const worker=new Worker(url,{type:'module',name:import.meta.webgpu?profile.capacity:'full'})
  URL.revokeObjectURL(url)
  prepared=new Map()
  try{
    await new Promise((resolve,reject)=>{
      worker.onerror=e=>reject(Error(e.message||'Could not prepare carriages'))
      worker.onmessage=({data:{name,pieces}})=>{
        try{
          prepared.set(name,unpackModels(pieces))
          if(name==='horses')resolve()
        }catch(error){reject(error)}
      }
    })
  }finally{worker.terminate()}
}

export function vehicleDisplay(batches,elevation,crowd,motors,service){
  function fitting(geometry){
    const binding=new T.Uint8BufferAttribute(new Uint8Array(geometry.attributes.position.count*4),4)
    for(let i=0;i<binding.count;i++)binding.setW(i,24)
    geometry.setAttribute('binding',binding)
    return {geometry}
  }
  const reins=fitting(new T.BoxGeometry()),whips=fitting(new T.CylinderGeometry(.5,.5,1,8))
  batches.push(reins,whips)
  const seatDriver=drivers(crowd,reins,whips)
  const white=new T.Color()
  const bodies=import.meta.coachBuilder?prepared:new Map(carriageModels())
  prepared=null
  function vehicle(kind){
    return bodies.get(kind).map(({geometry,joint,material})=>{
      const batch={geometry,material}
      batches.push(batch)
      return {batch,colour:white,joint}
    })
  }
  const freight=vehicle('freight')
  const wagon=vehicle('wagon')
  const cargo=new Map()
  for(const name of Object.keys(consignments)){
    const [batch]=bodies.get(name)
    batches.push(batch)
    cargo.set(name,Array.from({length:packages},(_,slot)=>({batch,slot,colour:white})))
  }
  const models=Object.fromEntries(Object.keys(cabTypes).map(kind=>[kind,vehicle(kind)]))
  const singles=new Map(),teams=new Map()
  let next=0
  function horse(coat,paired){
    const cache=paired?teams:singles
    if(!cache.has(coat)){
      const geometry=import.meta.coachBuilder?bodies.get('horses')[next++].geometry:roadHorse(coat,paired)
      const [batch,far]=horseBatches(geometry)
      batches.push(batch,far)
      cache.set(coat,{batch,far,colour:white,joint:0})
    }
    return cache.get(coat)
  }
  const {fleet:carts,yard}=service
  // The simulation supplies vehicles as they enter the visible district.
  // The clip exporter knows its whole fleet before allocating instances.
  if(motors)for(const [coat,paired] of roadCoats())horse(coat,paired)
  const loose=stableHorses(batches,elevation,horse)
  const hands=stableHands(batches,crowd,elevation,service.rig)
  const costumes=new Map()
  function outfit(cart){
    const {driver,kind}=cart
    const parts=cart.consignment?wagon.concat(cargo.get(cart.consignment)):kind?models[kind]:freight
    const pieces=parts.map(piece=>({...piece}))
    const paired=isPair(kind)
    const coats=cart.duty?[]:paired?pairs[driver.id%pairs.length]:[stable[driver.id%stable.length]]
    coats.forEach((coat,i)=>{
      pieces.push({...horse(coat,paired),...(paired?pair:single)[i],bones:rigs[i]})
    })
    costumes.set(driver,pieces)
    coachHands(driver,kind,0)
  }
  for(const cart of carts)if(!cart.motor)outfit(cart)
  // The player steers on the display clock. Share the street's coachwork,
  // horses and reins without assigning this team a scheduled route.
  const displayed=[...carts]
  function hitch(team){
    if(!team.dray&&!team.motor)outfit(team)
    displayed.push(team)
    return ()=>{
      displayed.splice(displayed.indexOf(team),1)
      costumes.delete(team.driver)
      team.body=null
    }
  }
  const bounds=new T.Sphere(new T.Vector3(),3.8)
  const pictures=new WeakMap()
  const lit=[],unlit=[]
  let yardLight
  function sample(cart,picture){
    if(cart.duty){
      const mount=cart.attached?cart.mount:null
      if(picture.mount!==mount){
        picture.mount=mount
        picture.horses=mount?[{...horse(stable[mount.coat],false),offset:0,phase:mount.phase,bones:rigs[0]}]:[]
        picture.pieces=costumes.get(cart.driver).concat(picture.horses)
      }
    }
    picture.body=cart.body
    picture.odometer=cart.odometer
    picture.pace=cart.pace
    picture.backing=cart.backing
    if(cart.dray){
      picture.y=cart.dray.y
      picture.h=cart.dray.h
    }else if(!cart.motor)carriagePose(picture,elevation)
  }
  function select(eye,visible,street,lamps,casters){
    lit.length=unlit.length=0
    const middle=yard?.horses[3].ring
    yardLight=undefined
    if(middle&&(eye.x-middle.x)**2+(eye.z-middle.z)**2<112**2){
      bounds.center.set(middle.x,middle.y,middle.z)
      bounds.radius=27
      if(visible(bounds)||lamps.some(lamp=>lamp.distanceToSquared(bounds.center)<39**2)){
        yardLight=!lamps.length||lamps.some(lamp=>lamp.distanceToSquared(bounds.center)<39**2)
      }
      bounds.radius=3.8
    }
    // Resting horses also occupy the brewery stalls, a separate yard
    // with its own sightlines and lamps.
    if(yard)for(const h of yard.horses){
      h.casting=undefined
      if(h.away||(eye.x-h.x)**2+(eye.z-h.z)**2>112**2)continue
      bounds.center.set(h.x,elevation(h.x,h.z)+1,h.z)
      const lit=lamps.some(lamp=>lamp.distanceToSquared(bounds.center)<16**2)
      if(!lit&&!visible(bounds))continue
      h.distance=eye.distanceTo(bounds.center)
      h.casting=lit||!lamps.length
      if(lit)casters.push(bounds.center.clone())
    }
    motors?.hide()
    for(const cart of displayed){
      if(!cart.body||cart.group&&!cart.group.visible)continue
      const {rear,horse,u:c,v:direction}=cart.body
      if((eye.x-rear.x)**2+(eye.z-rear.z)**2>150**2)continue
      const s= -direction
      let picture=pictures.get(cart)
      // Successive fares share a vehicle slot, but may hire different
      // drivers, horses and types of carriage.
      if(!picture||picture.driver!==cart.driver){
        const pieces=cart.motor||cart.dray?[]:costumes.get(cart.driver)
        picture={source:cart,pieces,horses:cart.dray?single:pieces.filter(piece=>piece.bones),driver:cart.driver,kind:cart.kind}
        pictures.set(cart,picture)
      }
      sample(cart,picture)
      const {y,h}=picture
      let d
      if(cart.motor){
        bounds.center.set((rear.x+horse.x)/2,elevation(rear.x,rear.z)+1.1,(rear.z+horse.z)/2)
        d=eye.distanceTo(bounds.center)
        if(d<80&&!cart.parked)street?.passingMotor(picture,bounds.center,d)
      }else{
        bounds.center.set(horse.x,h+1,horse.z)
        d=eye.distanceTo(bounds.center)
        if(d<50&&picture.pace>.1)street?.cart(picture,picture.body.rear,y)
        // The horse leads the vehicle. Include the rear wheel and the
        // elevated driver's seat in the wall, frustum and lamplight tests.
        bounds.center.set(rear.x+1.5*c,(y+h)/2+1.5,rear.z-1.5*s)
        if(cart.passenger)bounds.radius=8
      }
      const casting=lamps.some(lamp=>lamp.distanceToSquared(bounds.center)<(12+bounds.radius)**2)
      if(casting&&cart.motor)casters.push(bounds.center.clone())
      else if(casting){
        casters.push(new T.Vector3(rear.x,y+1,rear.z))
        for(const {offset} of picture.horses)casters.push(new T.Vector3(horse.x+s*offset,h+1,horse.z+c*offset))
      }
      if(cart.driversEye||cart.group&&cart.seated||d<140&&(casting||visible(bounds))){
        picture.distance=d
        const list=casting||!lamps.length?lit:unlit
        list.push(picture)
      }
      bounds.radius=3.8
    }
  }
  function render(casting,shade,displayTime=service.seconds){
    if(yard)for(const h of yard.horses)if(casting===h.casting)loose.draw(h,displayTime,shade,h.distance)
    if(yard&&casting===yardLight){
      for(const p of yard.hands){
        if(p.cart?.seated||p.action==='climb'||p.x===undefined)continue
        hands.groom(p,p.horse,displayTime,shade)
      }
    }
    for(const cart of casting?lit:unlit){
      if(!cart.source.body)continue
      if(cart.source.motor){
        motors.draw(cart,shade)
        continue
      }
      if(cart.source.dray){
        cart.source.draw(crowd,shade,displayTime)
        continue
      }
      const {rear,horse,u,v}=cart.body
      const yaw=Math.atan2(-v,u)
      const {y,h}=cart
      draw(cart,rear.x,y,rear.z,yaw,cart.pitch,cart.distance,displayTime,seatDriver,elevation,hands,shade)
      if(cart.source.consignment)wharfHands(cart.source,root,crowd,yaw,elevation,shade,cart.distance)
      if(cart.distance<70){
        const axle=rearAxle(cart.kind)
        shade(rear.x+axle*u,cart.rearY,rear.z+axle*v,1.87,1.46,yaw)
        for(const {offset} of cart.horses)shade(horse.x-offset*v,h,horse.z+offset*u,1.71,.79,yaw)
        if(cart.distance<24){
          // Reuse the measured wheel tracks, including the crossfall
          // under the front axle, as the light closes beneath each tyre.
          const grade=Math.tan(cart.pitch)
          for(let i=0;i<(cart.frontY===undefined?1:2);i++){
            const at=i?1.38:axle
            const bank=-Math.tan(i?cart.frontRoll:cart.roll)
            const angle=i?yaw+cart.source.gear.angle:yaw
            for(const side of [-.85,.85]){
              shade(rear.x+at*u+side*Math.sin(angle),(i?cart.frontY:cart.rearY)+side*bank,
                rear.z+at*v+side*Math.cos(angle),.254,.102,angle,grade,bank)
            }
          }
          // The shade directly beneath each shoe closes up as the hoof
          // takes the weight. Use the same joint as the iron shoe.
          for(const {bones} of cart.horses)shoeShadows(bones,elevation,yaw,shade)
        }
      }
    }
  }
  return {...service,select,render,costumes,motors,hitch}
}
