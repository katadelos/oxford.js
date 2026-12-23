import * as T from 'three'
import {enginePosition} from './timetable.js'
import {local,platformPoint} from './network.js'
import {rollingStock} from './stock.js'
import {railSound} from './sound.js'
import {passengers,seatPosition} from './passengers.js'
import {coachLength,coachFloor,aisle,bays,lavatoryZ} from './coach.js'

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

function alignment(group,road,d,axle){
  // A carriage is a rigid chord between two bogie pivots. Keep both
  // pivots on the grade, including across crests and bridge approaches.
  const p=road.sample(d-axle),q=road.sample(d+axle)
  const dx=q.x-p.x,dz=q.z-p.z
  group.position.set((p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2)
  group.rotation.set(-Math.atan2(q.y-p.y,Math.hypot(dx,dz)),Math.atan2(dx,dz),0,'YXZ')
}

export function consist(scene,camera,air,audio,shadow,service,distant,elevation){
  const train=new T.Group()
  scene.add(train)
  const {cars,engines}=rollingStock(service.kind,service.number,air.dusk,distant)
  const motor=service.kind==='motor',count=cars.length,half=count*coachLength/2
  const centre=i=>(i+.5)*coachLength-half
  const middle=cars[Math.floor(count/2)].group
  const bodies=motor?cars:[...cars,...engines],batches=[],signs=[]
  for(const body of bodies){
    shadow(body.group,body.length,motor?body.offset:0)
    train.add(body.group)
  }
  train.traverse(m=>{
    m.castShadow=false
    m.userData.rollingStock=true
    if(m.userData.levels)batches.push(m)
    if(m.userData.sign)signs.push(m)
  })
  let state,engineMotion,passenger=null,outside=false,azimuth=0
  const index=z=>clamp(Math.floor((z+half)/coachLength),0,count-1)
  const sound=railSound(audio,camera,cars,engines,centre,service.speed)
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
  function choices(yaw){
    primary=secondary=null
    if(!passenger||outside)return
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
        passenger.z=(motor?(cab.side?1:-1):direction())*(half-1.9)
        end.open=false
        return lookAlong()
      })
      if(!motor)offer(end.open?'Close gate':'Open gate',()=>{
        end.open=!end.open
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
    const i=index(z),u=z-centre(i),k=z<0?-1:1
    const lav=lavatoryZ.findIndex(v=>Math.abs(u-v)<.7)
    const atEnd=half-Math.abs(z)<1.98
    const facingEnd=x<=-.565&&atEnd&&-Math.cos(heading)*k>.57
    if(!motor&&lav!==-1&&!facingEnd){
      const door=washrooms[i][lav]
      if(x>-.565)offer('Back to aisle',()=>{
        passenger.x=aisle
        return lookAlong()
      })
      else offer(door.open?'Close lavatory':'Open lavatory',()=>{
        door.open=!door.open
        passenger.z=centre(i)+lavatoryZ[lav]
        passenger.x=-.94
        return face(Math.PI/2,-.32)
      })
      return
    }
    if(atEnd&&x<-.5&&sideEngine(k)){
      const side=k>0?1:0,end=ends[side]
      if(end.open)offer('Enter cab',()=>{
        enterCab(k)
        return face(Math.PI,-.17)
      })
      offer(end.open?'Close door':'Open engine door',()=>{
        end.open=!end.open
        passenger.x=aisle
        passenger.z=k*(half-1.75)
        return face(k>0?Math.PI:0,-.1)
      })
      return
    }
    const bay=bays.find(v=>Math.abs(u-v)<.87)
    if(bay!==undefined&&x>=-1.05)offer('Sit down',()=>{
      const side=Math.cos(heading)>0?1:-1
      passenger.seat={z:centre(i)+bay,forward:side>0?0:Math.PI}
      passenger.x=seatPosition(i,bay,side,x)
      passenger.z=centre(i)+bay+side*.515
      return face(Math.PI/2-side*.63,-.09)
    })
    if(x===aisle&&sideEngine(direction()))offer('Enter cab',()=>{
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
  let west,east,north,south
  function place(next,dt,near){
    const {road,s,dir,speed,leg,wait,since,opening}=next
    if(state?.leg===leg&&since>=state.since){
      if(state.wait>1&&wait<=1||state.remaining>11&&next.remaining<=11)sound.whistle(dir)
    }else{
      for(const door of ends)door.open=false
      travellers?.arrive(leg.stop,since)
    }
    state=next
    for(const hinge of hinges)hinge.step(dt)
    cars.forEach(({group,bogies,doors,bogieOffset,offset,tailLamp},i)=>{
      const d=s+offset
      alignment(group,road,d,bogieOffset)
      if(motor)group.translateZ(-offset)
      bogies.forEach((bogie,j)=>{
        const pivot=d+(j?1:-1)*bogieOffset
        const p=road.sample(pivot-1),q=road.sample(pivot+1)
        bogie.rotation.y=Math.atan2(q.x-p.x,q.z-p.z)-group.rotation.y
      })
      doors?.(smoothstep(opening,0,1),leg.stop.side)
      tailLamp?.(-dir)
    })
    engineMotion=motor?state:enginePosition(state,engines[0].offset)
    for(const {group,bogieOffset,sign,update} of engines){
      if(!motor)alignment(group,engineMotion.road,engineMotion.s,bogieOffset)
      update(sign*engineMotion.s,sign*engineMotion.speed,dt,sign===dir)
    }
    // A walker can make many clearance queries against the same train
    // pose. Include the detached locomotive as well as the coaches.
    west=north=Infinity
    east=south=-Infinity
    for(const {group} of bodies){
      const {x,z}=group.position
      west=Math.min(west,x-15);east=Math.max(east,x+15)
      north=Math.min(north,z-15);south=Math.max(south,z+15)
    }
    train.updateMatrixWorld(true)
    if(near){
      travellers?.step(dt,available(),speed!==0,passenger)
      const frames=air.trainFrames.value
      for(let i=0;i<3;i++)frames[i].copy((cars[i]??cars[0]).group.matrixWorld).invert()
      if(motor)frames[1].elements[14]-=2*cars[0].offset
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
  function clear(x,z){
    if(x<west||x>east||z<north||z>south)return true
    for(const {group,length} of bodies){
      const {position:p,rotation:r}=group
      const dx=x-p.x,dz=z-p.z
      if(Math.abs(dx)>15||Math.abs(dz)>15)continue
      const angle=r.y,cos=Math.cos(angle),sin=Math.sin(angle)
      if(Math.abs(cos*dx-sin*dz)<1.59&&Math.abs(sin*dx+cos*dz-(motor?cars[0].offset:0))<length/2&&
        Math.abs(elevation(x,z)-p.y)<3.9)return false
    }
    return true
  }

  // Passengers walk in continuous train coordinates. Split steps at the
  // scale of the doors to keep a hurried diagonal move inside the walls.
  function walk(forward,side,yaw){
    passenger.step=0
    if(outside||passenger.seat||!forward&&!side)return
    const a=yaw+azimuth,n=Math.ceil(Math.hypot(forward,side)/.075)
    const dx=(Math.sin(a)*forward+Math.cos(a)*side)/n
    const dz=(-Math.cos(a)*forward+Math.sin(a)*side)/n
    const open=available(),cab=passenger.cab,hand=state.leg.stop.side
    const walker=cab??passenger,startX=walker.x,startZ=walker.z
    const lavs=washrooms.map(row=>row.map(door=>door.amount))
    function free(x,z){
      const i=index(z)
      return Math.abs(z)<half-coachLength/2+7.56&&cars[i].free(x,z-centre(i),open,lavs[i],hand)
    }
    for(let j=0;j<n;j++){
      if(cab){
        const cabFree=cab.engine.cab.free
        if(cabFree(cab.x+dx,cab.z))cab.x+=dx
        if(cabFree(cab.x,cab.z+dz))cab.z+=dz
        continue
      }
      const {x,z}=passenger
      if(open&&(x+dx)*hand>1.64&&x*hand>1.045)return true
      if(free(x+dx,z))passenger.x+=dx
      if(free(passenger.x,z+dz))passenger.z+=dz
    }
    passenger.step=Math.hypot(walker.x-startX,walker.z-startZ)
  }
  const eye=new T.Vector3(),other=new T.Vector3()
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
    if(outside){
      const {x,y,z}=state.road.sample(state.s+(motor?cars[0].offset:direction()*5))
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
      // Look down the open roads between Oxford's two platform roofs.
      if(service.origin==='Oxford'&&state.s<265)return [Math.PI-6/(motor?22:41)-middle.rotation.y,-.38]
      return [(direction()>0?-.89:-2.25)-middle.rotation.y,-.31]
    }
    return [insideLook[0]-azimuth,insideLook[1]]
  }
  function display(range){
    train.visible=range<1600
    if(!train.visible)return
    for(const sign of signs)sign.visible=range<135
    for(const mesh of batches){
      const level=mesh.userData.levels.findLast(b=>b.range>=range)
      mesh.visible=!!level
      if(level)mesh.count=level.count
    }
  }
  function listen(){
    sound.update(state,engineMotion,!!passenger&&!outside&&!passenger.cab,outside)
  }
  return {place,display,listen,quiet:sound.quiet,clear,available,board,alight,entry,leave,
    walk,ride,toggle,choices,interact,get primary(){return primary},get secondary(){return secondary},
    get riders(){return travellers?.riders},get outside(){return outside},
    get walked(){return passenger.step},
    get cab(){return passenger?.cab},get doorway(){return Math.abs(passenger?.x)>1.045},
    whistle:()=>sound.whistle(passenger?.cab?.engine.sign??direction())}
}
