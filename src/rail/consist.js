import * as T from 'three'
import {coachLength,motorOffset} from './dimensions.js'
import {local,platformPoint} from './network.js'
import {rollingStock} from './stock.js'
import {carriageLight} from './finish.js'
import {railSound} from './sound.js'
import {passengers,seatPosition} from './passengers.js'
import {coachFloor,aisle as corridor,lavatoryZ} from './coach.js'

const {clamp,smoothstep}=T.MathUtils

// Soft contact on the sleepers under the moving underframes. The static
// sun projection may be reused for many seconds between shadow updates.
export function contact(){
  const image=document.createElement('canvas')
  image.width=64;image.height=128
  const g=image.getContext('2d')
  for(let i=0;i<15;i++){
    g.fillStyle='rgba(20,16,12,.057)'
    g.fillRect(i,i,64-i*2,128-i*2)
  }
  const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(image),transparent:true,depthWrite:false})
  return (body,length,offset=0)=>{
    const mesh=new T.Mesh(new T.PlaneGeometry(3.92,length+.32),material)
    mesh.rotation.x=-Math.PI/2
    mesh.position.set(0,-.054,offset)
    body.add(mesh)
  }
}

function alignment(group,body){
  group.position.set(body.x,body.y,body.z)
  group.rotation.set(body.pitch,body.yaw,0,'YXZ')
}

export function consist(scene,camera,air,audio,shadow,run,distant,elevation){
  const {service}=run
  const train=new T.Group()
  scene.add(train)
  const {cars,engines}=rollingStock(service.kind,service.number,air.dusk,distant)
  const motor=service.kind==='motor',count=cars.length,half=count*coachLength/2
  const saloon=cars[0].saloon,aisle=saloon?0:corridor
  const centre=i=>(i+.5)*coachLength-half
  const middle=cars[Math.floor(count/2)].group
  const bodies=motor?cars:[...cars,...engines],batches=[],signs=[]
  const lighting=distant?[]:bodies.map((body,i)=>carriageLight(body,motor?4:i===count?3:i,air))
  const plume=[],gauges=[],facing=new T.Quaternion()
  const frames=run.resolve()
  for(const [i,body] of bodies.entries()){
    shadow(body.group,frames[i].length,frames[i].datum)
    train.add(body.group)
  }
  for(const body of bodies)body.group.traverse(m=>{
    m.castShadow=false
    m.userData.rollingStock=true
    // The rail chord already includes the surveyed ground height. This
    // applies equally to loose meshes such as lenses, steam and shadows.
    if(m.isMesh)m.userData.level=true
    if(m.railSteam)plume.push(m)
    if(m.railGauge)gauges.push({read:m.railGauge,coach:!motor&&body!==engines[0]})
    if(m.userData.levels)batches.push(m)
    if(m.userData.sign)signs.push(m)
  })
  let state,engineMotion,passenger=null,outside=false,azimuth=0
  const index=z=>clamp(Math.floor((z+half)/coachLength),0,count-1)
  const sound=railSound(audio,camera,cars,engines,centre,service)
  const travellers=distant?null:passengers(cars,centre,carPoint,elevation)
  const available=()=>state.opening>.96&&state.wait>1.2
  const direction=()=>state.dir
  const turning=()=>state.since<state.leg.turn
  const sideEngine=k=>motor?engines[k>0?1:0]:!turning()&&k===direction()?engines[0]:null
  // Individual hinges hold their own state across changes of viewpoint.
  // The coach end looks out onto a bunker. Access to the footplate is a
  // separate viewpoint through the side gate, never a gangway through coal.
  function hinge(move){
    return {open:false,amount:0,step(dt){
      const was=this.amount
      this.amount=clamp(was+(this.open?1:-1)*dt*1.65,0,1)
      if(this.amount!==was)move(smoothstep(this.amount,0,1))
    }}
  }
  const washrooms=distant?[]:cars.map(car=>car.lavatories.map(hinge))
  const ends=distant?[]:[-1,1].map(k=>hinge(t=>{
    cars[k>0?count-1:0].endDoor(t,k)
    if(!motor)engines[0].gate(t)
  }))
  const hinges=[...washrooms.flat(),...ends]
  let primary,secondary,insideLook
  // Follow a real frame, including a detached engine on the loop. The
  // saloon, driving end and power bogie are stations on one long body.
  let close=false,focus=0,range=8,along=0
  const oxfordUp=service.origin==='Oxford'&&Math.cos(service.outTrip.calls[0].angle)>0
  function closeView(i){
    close=true
    focus=i%(motor?3:count+1)
    along=0
    range=(focus?9.4:7.6)*clamp(1.48/camera.aspect,1,2.3)
    const front=motor&&focus===2?-1:1
    // The goods rake is one road over from the Up platform and two
    // roads over from the Down. On the Up side look over the passengers
    // from beneath the canopy. On the Down side stand on the relief.
    const atOxford=service.origin==='Oxford'&&state.s<265
    const platform=atOxford&&oxfordUp
    const angle=atOxford?Math.asin((platform?3.68:4.8)/range):.806
    const side=atOxford?(platform?-1:1):state.leg.stop.side
    return [side*(front>0?angle:Math.PI-angle)-azimuth,platform?-1.25/range:-.052]
  }
  function wideView(){
    close=false
    if(service.origin==='Oxford'&&state.s<265)return [Math.PI-6/(motor?22:41)-middle.rotation.y,-.38]
    return [(direction()>0?-.89:-2.25)-middle.rotation.y,-.31]
  }
  function choices(yaw){
    primary=secondary=null
    if(!passenger)return
    if(outside){
      primary=close?{label:'Whole train',apply:wideView}:{label:'Close view',apply:()=>closeView(0)}
      secondary=close?{label:motor?['Saloon','Driving end','Power bogie'][focus]:
        focus===count?'Engine':'Next carriage',apply:()=>closeView(focus+1)}:null
      return
    }
    const {x,z,cab,seat}=passenger
    const heading=yaw+azimuth
    const face=(angle,tilt=0)=>[angle-azimuth,tilt]
    const lookAlong=()=>face(passenger.z<0?Math.PI:0)
    function offer(label,apply){
      if(primary)secondary={label,apply}
      else primary={label,apply}
    }
    if(cab){
      const end=ends[cab.side]
      offer('Back to coach',()=>{
        passenger.cab=null
        passenger.z=saloon?(cab.side?saloon.front-.45:saloon.rear+.45):direction()*(half-1.9)
        end.open=false
        return lookAlong()
      })
      if(!motor)offer(end.open?'Close gate':'Open gate',()=>{
        end.open=!end.open
        sound.fitting(end.open?'latch':'close')
        return face(cab.x>0?Math.PI/2:-Math.PI/2,-.55)
      })
      return
    }
    if(seat){
      offer('Stand up',()=>{
        passenger.seat=null
        passenger.x=aisle
        passenger.z=seat.z
        return face(seat.forward)
      })
      return
    }
    const i=index(z),car=cars[i],u=z-centre(i),k=z<0?-1:1
    const lav=lavatoryZ.findIndex(v=>Math.abs(u-v)<.7)
    const atEnd=saloon?z<saloon.rear+.85||z>saloon.front-.85:half-Math.abs(z)<1.98
    const facingEnd=x<=-.565&&atEnd&&-Math.cos(heading)*k>.57
    if(!motor&&lav!==-1&&!facingEnd){
      const door=washrooms[i][lav]
      if(x>-.565)offer('Back to aisle',()=>{
        passenger.x=aisle
        return lookAlong()
      })
      else offer(door.open?'Close lavatory':'Open lavatory',()=>{
        door.open=!door.open
        sound.fitting(door.open?'latch':'close')
        passenger.z=centre(i)+lavatoryZ[lav]
        passenger.x=-.94
        return face(Math.PI/2,-.32)
      })
      return
    }
    if(atEnd&&(saloon||x<-.5)&&sideEngine(k)){
      const side=k>0?1:0,end=ends[side]
      if(end.open)offer('Enter cab',()=>{
        enterCab(k)
        return face(Math.PI,-.17)
      })
      offer(end.open?'Close door':'Open engine door',()=>{
        end.open=!end.open
        sound.fitting(end.open?'latch':'close')
        passenger.x=aisle
        passenger.z=saloon?(k>0?saloon.front-.64:saloon.rear+.64):k*(half-1.75)
        return face(k>0?Math.PI:0,-.1)
      })
      return
    }
    if(saloon){
      const place=saloon.nearest(x,z,heading)
      if(place){
        offer('Sit down',()=>{
          const {x,z,forward}=place
          passenger.seat={z,forward}
          passenger.x=x
          passenger.z=z
          return face(forward,-.08)
        })
        if(place.turn)offer('Reverse seat',()=>{
          place.turn()
          sound.fitting('seat')
          return face(Math.sign(place.x)*Math.PI/2,-.78)
        })
      }
    }
    const bay=saloon?undefined:car.bays.find(v=>Math.abs(u-v)<.87)
    if(bay!==undefined&&x>=-1.05)offer('Sit down',()=>{
      const side=Math.cos(heading)>0?1:-1
      passenger.seat={z:centre(i)+bay,forward:side>0?0:Math.PI}
      passenger.x=seatPosition(car,i,bay,side,x)
      passenger.z=centre(i)+bay+side*.515
      return face(Math.PI/2-side*.63,-.09)
    })
    if(!secondary&&Math.abs(x-aisle)<.21&&sideEngine(direction()))offer('Enter cab',()=>{
      enterCab(direction())
      return face(Math.PI,-.17)
    })
  }
  function interact(other=false){
    return (other?secondary:primary)?.apply()
  }

  function enterCab(k){
    const engine=sideEngine(k)
    passenger.cab={engine,side:k>0?1:0,x:engine.cab.x,z:engine.cab.z}
  }
  function place(dt,near){
    const next=run.state,poses=run.resolve()
    const {road,s,dir,speed,leg,wait,since,opening}=next
    if(state?.leg===leg&&since>=state.since){
      if(since-state.since<1){
        if(state.wait>1&&wait<=1)sound.whistle(dir,true)
        else if(state.remaining>11&&next.remaining<=11)sound.whistle(dir)
      }
    }else{
      for(const door of ends)door.open=false
      travellers?.arrive(leg.stop,since)
    }
    state=next
    for(const hinge of hinges)hinge.step(dt)
    saloon?.step(dt)
    cars.forEach(({group,bogies,doors,tailLamp},i)=>{
      const body=poses[i],d=s+body.offset
      alignment(group,body)
      bogies.forEach((bogie,j)=>{
        const pivot=d+(j?1:-1)*body.pivot
        const p=road.sample(pivot-1),q=road.sample(pivot+1)
        bogie.rotation.y=Math.atan2(q.x-p.x,q.z-p.z)-group.rotation.y
        bogie.roll?.(pivot)
      })
      doors?.(smoothstep(opening,0,1),leg.stop.side)
      tailLamp?.(-dir)
    })
    const previous=engineMotion
    engineMotion=run.power
    if(gauges.length){
      const v=Math.abs(engineMotion.speed)
      const acceleration=dt&&previous?.road===engineMotion.road?(v-Math.abs(previous.speed))/dt:0
      const pull=smoothstep(acceleration,-.12,.38)*smoothstep(v,0,2)
      const brake=v?smoothstep(-acceleration,.09,.62):.86*smoothstep(wait,1.6,3.5)
      // The guard's van remains at the platform with the brake on
      // while the detached tank runs past it on the other road.
      for(const {read,coach} of gauges)read(dt,pull,coach&&turning()?1:brake)
    }
    for(const {group,sign,update} of engines){
      if(!motor)alignment(group,poses[count])
      update(sign*engineMotion.s,sign*engineMotion.speed,dt,sign===dir)
    }
    train.updateMatrixWorld(true)
    for(const light of lighting)light(near)
    if(near){
      travellers?.step(dt,available(),speed!==0,passenger)
      const frames=air.trainFrames.value
      for(let i=0;i<3;i++)frames[i].copy((cars[i]??cars[0]).group.matrixWorld).invert()
      if(motor)frames[1].elements[14]-=2*motorOffset
      for(let i=0;i<2;i++)frames[3+i].copy((engines[i]??engines[0]).group.matrixWorld).invert()
    }
  }
  function nearestDoor(z){
    let nearest=Infinity
    for(let i=0;i<count;i++)for(const offset of cars[i].doorZ){
      const door=centre(i)+offset
      if(Math.abs(z-door)<Math.abs(z-nearest))nearest=door
    }
    return nearest
  }
  // Leaning into a projecting guard's lookout is not a crossing of
  // the platform sill, even though both are outside the corridor.
  function doorway(){
    return passenger&&!passenger.cab&&Math.abs(passenger.x)>1.045&&
      Math.abs(passenger.z-nearestDoor(passenger.z))<(saloon?saloon.width/2:.25)
  }
  function board(pos,walkIn){
    const p=state.leg.stop,[,z]=local(p,pos.x,pos.z),door=nearestDoor(z)
    passenger={x:walkIn?p.side*1.53:aisle,z:door}
    azimuth=p.angle
    outside=false
    return (door>0?0:Math.PI)-azimuth
  }
  function alight(pos){
    const p=state.leg.stop
    const [x,z]=platformPoint(p,p.side*2.42,nearestDoor(passenger.z))
    pos.set(x,1.65,z)
    leave()
  }
  function leave(){
    passenger=null
    for(const hinge of hinges)hinge.open=false
    outside=false
  }
  function entry(x,z,dx,dz){
    if(!available())return false
    const p=state.leg.stop,[u,v]=local(p,x,z)
    return (Math.cos(p.angle)*dx-Math.sin(p.angle)*dz)*p.side<-.0001&&
      u*p.side<=1.88&&u*p.side>1.37&&Math.abs(v-nearestDoor(v))<.22
  }
  // Passengers walk in continuous train coordinates. Split steps at the
  // scale of the doors to keep a hurried diagonal move inside the walls.
  function walk(forward,side,yaw){
    passenger.step=0
    if(outside&&close){
      range=clamp(range-forward*1.55,2.36,24)
      along=clamp(along+side*Math.sign(Math.sin(yaw+azimuth)),-8,8)
    }
    if(outside||passenger.seat||!forward&&!side)return
    const a=yaw+azimuth,n=Math.ceil(Math.hypot(forward,side)/.075)
    const dx=(Math.sin(a)*forward+Math.cos(a)*side)/n
    const dz=(-Math.cos(a)*forward+Math.sin(a)*side)/n
    const open=available(),cab=passenger.cab,hand=state.leg.stop.side
    const walker=cab??passenger,startX=walker.x,startZ=walker.z
    const lavs=washrooms.map(row=>row.map(door=>door.amount))
    function free(x,z){
      const i=index(z)
      return (saloon||Math.abs(z)<half-.84)&&cars[i].free(x,z-centre(i),open,lavs[i],hand)
    }
    for(let j=0;j<n;j++){
      if(cab){
        const cabFree=cab.engine.cab.free
        if(cabFree(cab.x+dx,cab.z))cab.x+=dx
        if(cabFree(cab.x,cab.z+dz))cab.z+=dz
        continue
      }
      const {x,z}=passenger
      if(open&&(x+dx)*hand>1.64&&x*hand>1.045&&doorway())return true
      if(free(x+dx,z))passenger.x+=dx
      if(free(passenger.x,z+dz))passenger.z+=dz
    }
    passenger.step=Math.hypot(walker.x-startX,walker.z-startZ)
  }
  const eye=new T.Vector3(),other=new T.Vector3(),lateral=new T.Vector3()
  function carPoint(point,x,height,z){
    const i=index(z),car=cars[i].group
    const u=z-centre(i),j=i+Math.sign(u)
    let angle=car.rotation.y
    point.set(x,height,u).applyMatrix4(car.matrixWorld)
    // Interpolate both gangway ends so there is no jump in the view
    // or the steering axis when stepping onto the next vehicle.
    if(cars[j]&&Math.abs(u)>coachLength/2-1){
      const adjacent=cars[j].group,t=smoothstep(Math.abs(u),coachLength/2-1,coachLength/2+1)
      other.set(x,height,z-centre(j)).applyMatrix4(adjacent.matrixWorld)
      point.lerp(other,t)
      const delta=adjacent.rotation.y-angle
      angle+=Math.atan2(Math.sin(delta),Math.cos(delta))*t
    }
    return angle
  }
  function ride(pos,yaw,pitch,patron){
    const {x,z}=passenger
    const height=coachFloor+(passenger.seat?1.17:1.61)-.52*smoothstep(Math.abs(x),1.07,1.72)
    let angle=carPoint(eye,x,height,z)
    if(passenger.cab){
      const {x,z,engine}=passenger.cab
      eye.set(x,engine.cab.floor+1.65,z).applyMatrix4(engine.group.matrixWorld)
      angle=engine.group.rotation.y+(motor?middle.rotation.y:0)
    }
    const facing=passenger.seat?passenger.seat.forward:outside?insideLook[0]:yaw+azimuth
    const grade=passenger.cab?0:cars[index(z)].group.rotation.x*Math.cos(facing)
    patron.ride(eye,angle-facing+Math.PI,!outside,!!passenger.seat,grade,passenger.step)
    yaw+=azimuth-angle
    azimuth=angle
    camera.position.copy(eye)
    camera.rotation.set(pitch,-yaw,0,'YXZ')
    if(outside&&close){
      const anchor=motor?middle:focus?cars[focus-1].group:engines[0].group
      const centreZ=motor?saloon.datum+saloon.pivot*(1-focus):0
      const height=.81+1.01*smoothstep(range,2.36,7.6)
      other.set(0,height,centreZ+along).applyMatrix4(anchor.matrixWorld)
      camera.position.set(0,0,range).applyQuaternion(camera.quaternion)
      // Pull the eye clear of the whole train when orbiting through its
      // axis. Looking along the side should never put the lens indoors.
      const side=lateral.setFromMatrixColumn(anchor.matrixWorld,0)
      const across=camera.position.dot(side)
      const width=2.17
      if(Math.abs(across)<width){
        // Hold a clear line to the wheel treads as the eye comes in.
        // Lift over the roof only when crossing the longitudinal axis.
        const over=1-smoothstep(Math.abs(across)/range,.055,.345)
        const rise=Math.max(0,4.36-height-camera.position.y)*over
        camera.position.y+=rise
        const up=smoothstep(camera.position.y+height,3.87,4.36)
        camera.position.addScaledVector(side,(Math.sign(across)*width-across)*(1-up))
        camera.position.add(other)
        camera.lookAt(other)
      }else camera.position.add(other)
    }else if(outside){
      const {x,y,z}=state.road.sample(state.s+(motor?motorOffset:direction()*5))
      const range=(motor?16:27)+half/camera.aspect
      camera.position.set(0,0,range).applyQuaternion(camera.quaternion)
      camera.position.add(other.set(x,y+2.2,z))
    }
    pos.copy(camera.position)
    return yaw
  }
  function toggle(yaw,pitch){
    outside=!outside
    if(outside){
      insideLook=[yaw+azimuth,pitch]
      return closeView(0)
    }
    return [insideLook[0]-azimuth,insideLook[1]]
  }
  function display(range){
    train.visible=range<1600
    if(!train.visible)return
    // Native and WebGL share these camera-facing sheets, including
    // the roll of each puff as it leaves the stack.
    plume[0].parent.getWorldQuaternion(facing).invert().multiply(camera.quaternion)
    for(const puff of plume){
      puff.quaternion.copy(facing)
      puff.rotateZ(puff.railSteam.roll)
      puff.updateMatrixWorld(true)
    }
    for(const sign of signs)sign.visible=range<135
    for(const mesh of batches){
      const level=mesh.userData.levels.findLast(b=>b.range>=range)
      mesh.visible=!!level
      if(level)mesh.count=level.count
    }
  }
  function cast(part){
    train.traverseVisible(mesh=>{if(mesh.railBody)part(mesh)})
  }
  function listen(){
    sound.update(state,engineMotion,!!passenger&&!outside&&!passenger.cab,outside,!!passenger?.cab&&!outside)
  }
  return {place,display,cast,listen,quiet:sound.quiet,available,board,alight,entry,leave,
    walk,ride,toggle,choices,interact,get primary(){return primary},get secondary(){return secondary},
    get riders(){return travellers?.riders},get outside(){return outside},
    get walked(){return passenger.step},
    get cab(){return passenger?.cab},get doorway(){return !!doorway()},
    whistle:()=>sound.whistle(passenger?.cab?.engine.sign??direction())}
}
