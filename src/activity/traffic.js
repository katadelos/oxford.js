import * as T from 'three'
import {stable,pairs} from './coats.js'
import {tradeCart} from './cart.js'
import {cabTypes,driverSeat,isPair,rearAxle,carriagePose} from './cabSeats.js'
import {horseBatches} from './horseSkin.js'
import {bit,terret,padRing} from './harness.js'
import {coachParts,hansomDoors} from './coachwork.js'
import {stableHorses,tipHansom,shoeShadows} from './stableHorses.js'
import {stableHands} from './stableHands.js'
import {streetTraffic} from '../engine/simulation/traffic.js'
import {body} from './vehicleSpacing.js'
import {driving,waiting,cab,rank as rankSeat,palm,forearm} from './people/rig.js'
import {stepHorse,stride,backStride,jointCount,carriage,witherJoint,brushJoint,
  single,pair} from './horse.js'
import {nextInstance} from './figures.js'

const tau=Math.PI*2
const rigs=pair.map(()=>Array.from({length:jointCount},()=>new T.Matrix4()))
const root=new T.Matrix4(),matrix=new T.Matrix4()
const frames={0:root,1:new T.Matrix4(),11:new T.Matrix4(),12:new T.Matrix4()}
function pivot(m,x,y,r){
  m.makeRotationZ(r)
  return m.setPosition(x-x*Math.cos(r)+y*Math.sin(r),y-x*Math.sin(r)-y*Math.cos(r),0)
}
// Both hands follow the skinned forearms. Connect them to the nodding
// bridle, passing over the roof on the high rear seat of a hansom.
function drivers(crowd,rails){
  const hands=[-1,1].map((side,i)=>crowd.attachment(forearm+i,palm(side)))
  const bridle=new T.Vector3(),guide=new T.Vector3(),roof=new T.Vector3(),up=new T.Vector3(0,1,0)
  const bend=new T.Vector3(),last=new T.Vector3(),coupling=new T.Vector3()
  const span=new T.Vector3(),centre=new T.Vector3(),rotation=new T.Quaternion(),scale=new T.Vector3()
  const leather=new T.Color('#39251d'),brass=new T.Color('#c49042')
  let links,index
  function strap(a,b,width=.017,depth=.006,colour=leather){
    span.subVectors(b,a)
    scale.set(depth,span.length()+.001,width)
    centre.lerpVectors(a,b,.5)
    rotation.setFromUnitVectors(up,span.normalize())
    const mesh=rails.mesh,i=nextInstance(mesh)
    mesh.setMatrixAt(i,matrix.compose(centre,rotation,scale))
    mesh.setColorAt(i,colour)
    mesh.motionActors??=[]
    mesh.motionActors[i]=links[index]??={}
    index++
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
    p.lastTime=time;p.lastYaw=yaw
    p.cycle=cart.odometer/(4*stride)+p.phase
    p.restCycle=time*(.095+.005*(p.id%7))+p.phase
    p.weight=weight
    crowd.seated(p,root,driverSeat(cart.kind),d<48?hands:null)
    if(d>=48)return
    links=p.reinLinks??=[]
    index=0
    const paired=cart.horses.length===2
    for(let i=0;i<2;i++){
      const side=i? -1:1
      const slack=.014+(1-weight)*(.032+.013*Math.sin(tau*p.restCycle+side))
      toPad(rigs[paired?1-i:0],side,slack,paired)
      if(paired){
        // Each hand works the same side of both mouths. The short
        // inside reins cross between the pads and the two buckles.
        coupling.lerpVectors(guide,hands[i].point,.57)
        rein(guide,coupling,slack*.12,3)
        rein(coupling,hands[i].point,slack*.08,3)
        // Doubled leather and the two ends of the buckle frame.
        strap(last.lerpVectors(coupling,guide,.048),bend.lerpVectors(coupling,hands[i].point,.126),.026,.011)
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
        rein(roof,hands[i].point,.012)
      }else{
        // On a low box the leathers just clear the quarters. Leave the
        // slack between bit and hame when the team is standing.
        rein(guide,hands[i].point,slack*.28)
      }
    }
  }
}
function draw(cart,x,y,z,yaw,grade,d,time,seatDriver,elevation,hands,shade){
  const {odometer:travel,pieces,horses,source}=cart
  const weight=T.MathUtils.smoothstep(cart.pace,0,1.9)
  root.makeRotationY(yaw).multiply(matrix.makeRotationZ(grade)).setPosition(x,y,z)
  // The two tyres follow different traces. A four-wheeler takes up
  // the difference between axles on its fore springs.
  let shafts=root
  if(cart.frontY!==undefined){
    shafts=frames[12].copy(root).multiply(matrix.makeRotationX(cart.frontRoll))
    shafts.elements[13]+=cart.frontY-y-1.38*Math.sin(grade)
    if(source.steer){
      const a=source.steer
      shafts.multiply(matrix.makeRotationY(a).setPosition(1.38*(1-Math.cos(a)),0,1.38*Math.sin(a)))
    }
    frames[11].copy(shafts).multiply(pivot(matrix,1.38,.47,-travel/.47))
  }
  root.multiply(matrix.makeRotationX(cart.roll))
  pivot(frames[1],rearAxle(cart.kind),.73,-travel/.73).premultiply(root)
  if(source.lift)tipHansom(root,source.lift)
  if(cart.kind==='hansom')hansomDoors(frames,source.passenger?.board)
  for(const {bones,offset,phase} of horses){
    const run=travel+phase*(cart.backing?-backStride:stride)+(source.strideOffset??0)
    bones[0].copy(shafts).multiply(matrix.makeTranslation(0,0,offset))
    stepHorse(bones,run,cart.pace,0,elevation,bones[0],cart.backing?cart:null)
    carriage(bones,time+phase*11,cart.backing?-run*stride/backStride:run,cart.pace,0,cart.driver.lead)
    // Keep the long brush out of the forward footboard on box-seat cabs.
    if(cart.frontY!==undefined&&horses.length===1){
      matrix.makeScale(1,.69,1).setPosition(.061,.31*1.066,0)
      bones[brushJoint].multiply(matrix)
    }
  }
  if(source.seated!==false)seatDriver(cart,time,weight,d,yaw)
  else if(source.coachman?.action==='climb')hands.groom(source.coachman,null,time,shade,root)
  if(source.passenger)hands.fare(source.passenger,root,time,shade)
  for(const piece of pieces){
    const {batch,colour,joint,bones}=piece
    const part=piece.far&&d>46?piece.far:batch,mesh=part.mesh
    const i=nextInstance(mesh)
    part.pose?.(i,bones)
    mesh.setMatrixAt(i,bones?bones[0]:frames[joint])
    mesh.setColorAt(i,colour)
    // Track this team through changes in the visible draw order.
    mesh.motionActors??=[]
    mesh.motionActors[i]=piece
  }
}

export function traffic(batches,elevation,crowd,free,paved,motors,space){
  return vehicleDisplay(batches,elevation,crowd,motors,streetTraffic(elevation,free,paved,motors,space))
}

export function vehicleDisplay(batches,elevation,crowd,motors,service){
  const geometry=new T.BoxGeometry()
  const binding=new T.Uint8BufferAttribute(new Uint8Array(geometry.attributes.position.count*4),4)
  for(let i=0;i<binding.count;i++)binding.setW(i,24)
  geometry.setAttribute('binding',binding)
  const reins={geometry}
  batches.push(reins)
  const seatDriver=drivers(crowd,reins)
  const white=new T.Color()
  function vehicle(kind){
    // Offline clips run straight ahead. Only the live road controller
    // needs the shafts and fore axle to turn separately from the body.
    const parts=coachParts((s,joint)=>tradeCart(s,i=>joint(i===12&&!motors?0:i),kind))
    return parts.map(({geometry,joint})=>{
      const batch={geometry}
      batches.push(batch)
      return {batch,colour:white,joint}
    })
  }
  const freight=vehicle()
  const models=Object.fromEntries(Object.keys(cabTypes).map(kind=>[kind,vehicle(kind)]))
  const singles=new Map(),teams=new Map()
  function horse(coat,paired){
    const cache=paired?teams:singles
    if(!cache.has(coat)){
      const [batch,far]=horseBatches(coat,paired)
      batches.push(batch,far)
      cache.set(coat,{batch,far,colour:white,joint:0})
    }
    return cache.get(coat)
  }
  const {fleet:carts,cabs,yard}=service
  // The simulation supplies vehicles as they enter the visible district.
  // Register all coat batches before the renderer allocates its instances.
  if(import.meta.simulation){
    for(const coat of stable)horse(coat,false)
    for(const pair of pairs)for(const coat of pair)horse(coat,true)
  }
  const loose=stableHorses(batches,elevation,horse)
  const hands=stableHands(batches,crowd,elevation)
  const costumes=new Map()
  function outfit(cart){
    const {driver,kind}=cart
    const pieces=(kind?models[kind]:freight).map(piece=>({...piece}))
    const paired=isPair(kind)
    const coats=cart.duty?[]:paired?pairs[driver.id%pairs.length]:[stable[driver.id%stable.length]]
    coats.forEach((coat,i)=>{
      pieces.push({...horse(coat,paired),...(paired?pair:single)[i],bones:rigs[i]})
    })
    costumes.set(driver,pieces)
    driver.clip=kind==='hansom'?cab:driving
    driver.rest=kind==='hansom'?rankSeat:waiting
  }
  for(const cart of carts)if(cart!==cabs.vehicle&&!cart.motor)outfit(cart)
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
  let time=0,interval=0,displayTime=0
  const pictures=new WeakMap()
  function advance(dt,eye,night,walking){
    interval=dt
    time+=dt
    for(const c of carts){
      const picture=pictures.get(c)
      if(!picture)continue
      picture.previous=c.body?c.odometer:undefined
    }
    service.advance(dt,eye,night,walking)
  }
  const lit=[],unlit=[]
  let yardLight
  function sample(cart,picture,alpha){
    if(cart.duty){
      const mount=cart.attached?cart.mount:null
      if(picture.mount!==mount){
        picture.mount=mount
        picture.horses=mount?[{...horse(stable[mount.coat],false),offset:0,phase:mount.phase,bones:rigs[0]}]:[]
        picture.pieces=costumes.get(cart.driver).concat(picture.horses)
      }
    }
    // Sample both axles along the route, never across the chord of a turn.
    const delta=cart.odometer-picture.previous
    const offset=cart!==cabs.vehicle&&Math.abs(delta)<.5&&cart.travel>=Math.abs(delta)?(alpha-1)*delta:0
    picture.body=offset?body(cart,cart.backing?-offset:offset,picture.sample??={}):cart.body
    picture.odometer=cart.odometer+offset
    // A driver yielding the road has zero requested pace while the
    // wheels are actually turning backwards. Use that signed movement.
    const reverse=!cart.group&&interval>0&&delta<0
    picture.pace=reverse?-delta/interval:cart.pace
    picture.backing=reverse||cart.backing
    if(cart.dray){
      picture.y=cart.dray.y
      picture.h=cart.dray.h
    }else if(!cart.motor)carriagePose(picture,elevation)
  }
  function select(eye,visible,street,lamps,casters,alpha){
    displayTime=service.seconds??(time-(1-alpha)*interval)
    lit.length=unlit.length=0
    const middle=yard?.horses[3].ring
    yardLight=undefined
    if(middle&&(eye.x-middle.x)**2+(eye.z-middle.z)**2<112**2){
      bounds.center.set(middle.x,middle.y,middle.z)
      bounds.radius=27
      if(visible(bounds)||lamps.some(lamp=>lamp.distanceToSquared(bounds.center)<39**2)){
        yardLight=!lamps.length||lamps.some(lamp=>lamp.distanceToSquared(bounds.center)<39**2)
        for(const h of yard.horses)if(!h.away){
          const y=elevation(h.x,h.z)
          h.distance=eye.distanceTo(bounds.center.set(h.x,y+1,h.z))
          if(yardLight&&lamps.length)casters.push(bounds.center.clone())
          if(h.distance<50&&h.pace>.1&&street){
            const b=h.body??={}
            b.u=Math.cos(h.yaw);b.v=-Math.sin(h.yaw)
            b.x=h.x-2.91*b.u;b.z=h.z-2.91*b.v
            street.cart(h,h,b,y,y,h.beats??=[{offset:0,phase:h.phase}])
          }
        }
      }
      bounds.radius=3.8
    }
    motors?.hide()
    for(const cart of displayed){
      if(!cart.body||cart.group&&!cart.group.visible)continue
      const {rear,horse,u:c,v:direction}=cart.body
      if((eye.x-rear.x)**2+(eye.z-rear.z)**2>150**2)continue
      const s= -direction,hired=cart===cabs.vehicle
      let picture=pictures.get(cart)
      // Successive fares share a vehicle slot, but may hire different
      // drivers, horses and types of carriage.
      if(!picture||picture.driver!==cart.driver){
        const pieces=cart.motor||cart.dray?[]:costumes.get(cart.driver)
        picture={source:cart,pieces,horses:cart.dray?single:pieces.filter(piece=>piece.bones),driver:cart.driver,kind:cart.kind}
        pictures.set(cart,picture)
      }
      sample(cart,picture,alpha)
      const {y,h}=picture
      let d
      if(cart.motor){
        bounds.center.set((rear.x+horse.x)/2,elevation(rear.x,rear.z)+1.1,(rear.z+horse.z)/2)
        d=eye.distanceTo(bounds.center)
        if(d<80&&!cart.parked)street?.passingMotor(picture,bounds.center,d)
      }else{
        bounds.center.set(horse.x,h+1,horse.z)
        d=eye.distanceTo(bounds.center)
        if(d<50&&picture.pace>.1)street?.cart(picture,picture.body.horse,picture.body.rear,h,y,picture.horses)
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
      if(cart.driversEye||hired&&cabs.riding||cart.group&&cart.seated||d<140&&(casting||visible(bounds))){
        picture.distance=d
        const list=casting||!lamps.length?lit:unlit
        list.push(picture)
      }
      bounds.radius=3.8
    }
  }
  // Visibility, lamp selection and sound run on the street tick. Sample
  // the actual axles for each display frame, including on bends and stops.
  function render(casting,shade,reuse,alpha,poseTime){
    if(reuse)displayTime=service.seconds??(time-(1-alpha)*interval)
    if(yard&&casting===yardLight){
      for(const h of yard.horses)if(!h.away)loose.draw(h,displayTime,shade,h.distance)
      for(const p of yard.hands){
        if(p.cart?.seated||p.action==='climb'||p.x===undefined)continue
        hands.groom(p,p.horse,displayTime,shade)
      }
    }
    for(const cart of casting?lit:unlit){
      if(!cart.source.body)continue
      if(reuse)sample(cart.source,cart,alpha)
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
      draw(cart,rear.x,y,rear.z,yaw,Math.atan2(h-y,2.91),cart.distance,poseTime??displayTime,seatDriver,elevation,hands,shade)
      if(cart.distance<70){
        const axle=rearAxle(cart.kind)
        shade(rear.x+axle*u,cart.rearY,rear.z+axle*v,1.87,1.46,yaw)
        for(const {offset} of cart.horses)shade(horse.x-offset*v,h,horse.z+offset*u,1.71,.79,yaw)
        if(cart.distance<24){
          // Reuse the measured wheel tracks, including the crossfall
          // under the front axle, as the light closes beneath each tyre.
          const grade=(h-y)/2.91
          for(let i=0;i<(cart.frontY===undefined?1:2);i++){
            const at=i?1.38:axle
            const bank=-Math.tan(i?cart.frontRoll:cart.roll)
            for(const side of [-.85,.85]){
              shade(rear.x+at*u-side*v,(i?cart.frontY:cart.rearY)+side*bank,
                rear.z+at*v+side*u,.254,.102,yaw,grade,bank)
            }
          }
          // The shade directly beneath each shoe closes up as the hoof
          // takes the weight. Use the same joint as the iron shoe.
          for(const {bones} of cart.horses)shoeShadows(bones,elevation,yaw,shade)
        }
      }
    }
  }
  return {...service,advance,select,render,costumes,motors,hitch}
}
