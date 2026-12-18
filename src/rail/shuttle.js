import * as T from 'three'
import {northEnd,southEnd,sample} from './line.js'
import {engine,engineLength,cabFloor,cabFree} from './engine.js'
import {railSound} from './sound.js'
import {passengers,seatPosition} from './passengers.js'
import {coach,coachLength,coachFloor,aisle,bogieOffset,doorZ,coachFree,bays,lavatoryZ} from './coach.js'

// Early 1908. Culham Ticket Office, 'Oxford to Didcot line', Down
// entrance postcard posted 25 Aug 1908 and London platform view (1902).
// A demonstration train with a tank engine at either end, not the local
// railmotor service (Great Western Railway Magazine, March 1908).
// The reversals at the limits of the survey and timings are illustrative.
const {clamp,smoothstep}=T.MathUtils
const count=3,half=count*coachLength/2,end=half+engineLength
const stops=[0,southEnd-end-8,0,northEnd+end+8]
const topSpeed=19,acceleration=.55,braking=.7

// Soft contact on the sleepers under the moving underframes. The static
// sun projection may be reused for many seconds between shadow updates.
function contact(){
  const image=document.createElement('canvas')
  image.width=64;image.height=128
  const g=image.getContext('2d')
  for(let i=0;i<15;i++){
    g.fillStyle='rgba(20,16,12,.057)'
    g.fillRect(i,i,64-i*2,128-i*2)
  }
  const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(image),transparent:true,depthWrite:false})
  return (body,length)=>{
    const mesh=new T.Mesh(new T.PlaneGeometry(3.92,length+.32),material)
    mesh.rotation.x=-Math.PI/2
    mesh.position.y=-.054
    body.add(mesh)
  }
}

function alignment(group,d,axle){
  // A carriage is a rigid chord between two bogie pivots. Keep both
  // pivots on the grade, including across crests and bridge approaches.
  const p=sample(d-axle),q=sample(d+axle)
  const dx=q.x-p.x,dz=q.z-p.z
  group.position.set((p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2)
  group.rotation.set(-Math.atan2(q.y-p.y,Math.hypot(dx,dz)),Math.atan2(dx,dz),0,'YXZ')
}
const platform=new T.Group()
alignment(platform,0,1)
const origin=platform.position,bearing=platform.rotation.y
const c=Math.cos(bearing),s=Math.sin(bearing)
function platformPoint(x,z){
  return [origin.x+c*x+s*z,origin.z-s*x+c*z]
}
function station(x,z){
  return [c*(x-origin.x)-s*(z-origin.z),s*(x-origin.x)+c*(z-origin.z)]
}
export const stationView=['Oxford station',...platformPoint(-3.04,-18.4),T.MathUtils.radToDeg(.39-bearing),1.65,0]

export function shuttle(scene,camera,air,audio){
  const train=new T.Group()
  scene.add(train)
  const cars=Array.from({length:count},(_,i)=>coach(i,count,air.dusk))
  const engines=[engine('2162'),engine('2161')]
  const bodies=[...cars,...engines]
  const shadow=contact(),batches=[]
  for(const body of bodies){
    body.length=cars.includes(body)?coachLength:engineLength
    shadow(body.group,body.length)
    train.add(body.group)
  }
  // Never bake a moving train into the town's cached shadow maps.
  train.traverse(m=>{
    m.castShadow=false
    m.userData.rollingStock=true
    if(m.userData.levels)batches.push(m)
  })
  const panel=document.getElementById('rail'),readout=document.getElementById('service')
  const button=document.getElementById('boarding'),view=document.getElementById('carriageView')
  let leg=0,distance=0,speed=0,wait=30,opening=1
  let passenger=null,outside=false,azimuth=0
  const centre=i=>(i+.5)*coachLength-half
  const travellers=passengers(cars,centre,platform,carPoint)
  const sound=railSound(audio,camera,cars,engines,centre,topSpeed)
  const whistleButton=document.getElementById('whistle')
  const index=z=>clamp(Math.floor((z+half)/coachLength),0,count-1)
  const docked=()=>distance===0&&wait>0
  const available=()=>docked()&&opening>.96&&wait>1
  const direction=()=>Math.sign(stops[(leg+1)%4]-stops[leg])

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
  const washrooms=cars.map(car=>car.lavatories.map(hinge))
  const ends=engines.map((engine,i)=>hinge(t=>{
    cars[i?count-1:0].endDoor(t)
    engine.gate(t)
  }))
  const hinges=[...washrooms.flat(),...ends]
  const action=document.getElementById('interact'),extra=document.getElementById('connect')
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
      const end=ends[cab.i]
      offer('Back to coach',()=>{
        passenger.cab=null
        end.open=false
        return lookAlong()
      })
      offer(end.open?'Close gate':'Open gate',()=>{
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
    if(lav!==-1&&!facingEnd){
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
    if(atEnd&&x<-.5){
      const side=k>0?1:0,end=ends[side]
      if(end.open)offer('Enter cab',()=>{
        passenger.cab={i:side,x:.9,z:-3.47}
        return face(Math.PI,-.17)
      })
      offer(end.open?'Close door':'Open engine door',()=>{
        end.open=!end.open
        passenger.x=aisle
        passenger.z=k*(half-1.53)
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
  }
  function interact(other=false){
    return (other?secondary:primary)?.apply()
  }

  function advance(dt){
    if(wait>0){
      if(passenger?.x< -1.045)wait=Math.max(wait,2)
      if(wait>1&&wait-dt<=1)sound.whistle(direction()>0?1:0)
      wait=Math.max(0,wait-dt)
      const sign=docked()&&wait>1?1:-1
      opening=clamp(opening+sign*dt*1.25,0,1)
      return
    }
    const next=(leg+1)%4,remaining=stops[next]-distance
    const velocity=Math.min(topSpeed,Math.abs(speed)+acceleration*dt,Math.sqrt(2*braking*Math.abs(remaining)))
    speed=Math.sign(remaining)*velocity
    if(stops[next]===0&&Math.abs(remaining)>180&&Math.abs(remaining)-velocity*dt<=180)
      sound.whistle(speed>0?1:0)
    if(Math.abs(remaining)<=velocity*dt+.001){
      leg=next
      distance=stops[leg]
      speed=0
      wait=distance===0?24:6
      if(distance===0)travellers.arrive()
    }else distance+=speed*dt
  }
  function place(dt){
    cars.forEach(({group,bogies,doors},i)=>{
      const d=distance+centre(i)
      alignment(group,d,bogieOffset)
      bogies.forEach((bogie,j)=>{
        const pivot=d+(j?1:-1)*bogieOffset
        const p=sample(pivot-1),q=sample(pivot+1)
        bogie.rotation.y=Math.atan2(q.x-p.x,q.z-p.z)-group.rotation.y
      })
      doors(smoothstep(opening,0,1))
    })
    engines.forEach(({group,update},i)=>{
      const k=i?1:-1
      alignment(group,distance+k*(half+engineLength/2),4.09)
      if(!i)group.rotateY(Math.PI)
      update(k*distance,k*speed,dt,k===direction())
    })
    train.updateMatrixWorld(true)
    travellers.step(dt,available(),speed!==0,passenger)
    bodies.forEach(({group},i)=>air.trainFrames.value[i].copy(group.matrixWorld).invert())
  }
  function nextTrain(){
    leg=distance>0?2:0
    distance=speed=0
    wait=30
    opening=1
    travellers.arrive(true)
    place(0)
  }
  function nearestDoor(z){
    let nearest=Infinity
    for(let i=0;i<count;i++)for(const offset of doorZ){
      const door=centre(i)+offset
      if(Math.abs(z-door)<Math.abs(z-nearest))nearest=door
    }
    return nearest
  }
  function board(pos,walkIn=false){
    const [,z]=station(pos.x,pos.z)
    const door=nearestDoor(z)
    passenger={x:walkIn?-1.53:aisle,z:door}
    azimuth=bearing
    wait=clamp(wait,6,9)
    outside=false
    return (door>0?0:Math.PI)-bearing
  }
  function alight(pos){
    const [x,z]=platformPoint(-2.52,nearestDoor(passenger.z))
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
    const [u,v]=station(x,z)
    return c*dx-s*dz>.0001&&u>=-1.82&&u< -1.37&&Math.abs(v-nearestDoor(v))<.22
  }
  function clear(x,z,y){
    for(const {group,length} of bodies){
      const {position:p,rotation:r}=group
      const dx=x-p.x,dz=z-p.z
      if(Math.abs(y-p.y)>3.9||Math.abs(dx)>10||Math.abs(dz)>10)continue
      const angle=r.y,cos=Math.cos(angle),sin=Math.sin(angle)
      if(Math.abs(cos*dx-sin*dz)<1.59&&Math.abs(sin*dx+cos*dz)<length/2)return false
    }
    return true
  }

  // Passengers walk in continuous train coordinates. Split steps at the
  // scale of the doors to keep a hurried diagonal move inside the walls.
  function walk(forward,side,yaw){
    if(outside||passenger.seat||!forward&&!side)return
    const a=yaw+azimuth,n=Math.ceil(Math.hypot(forward,side)/.075)
    const dx=(Math.sin(a)*forward+Math.cos(a)*side)/n
    const dz=(-Math.cos(a)*forward+Math.sin(a)*side)/n
    const open=available(),cab=passenger.cab
    const lavs=washrooms.map(row=>row.map(door=>door.amount))
    function free(x,z){
      const i=index(z)
      return Math.abs(z)<half-coachLength/2+7.56&&coachFree(x,z-centre(i),open,lavs[i])
    }
    for(let j=0;j<n;j++){
      if(cab){
        if(cabFree(cab.x+dx,cab.z))cab.x+=dx
        if(cabFree(cab.x,cab.z+dz))cab.z+=dz
        continue
      }
      const {x,z}=passenger
      if(open&&x+dx< -1.64&&x< -1.045)return true
      if(free(x+dx,z))passenger.x+=dx
      if(free(passenger.x,z+dz))passenger.z+=dz
    }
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
      angle+=(adjacent.rotation.y-angle)*t
    }
    return angle
  }
  function ride(pos,yaw,pitch,patron){
    const {x,z}=passenger
    const height=coachFloor+(passenger.seat?1.17:1.61)-.52*smoothstep(-x,1.07,1.72)
    let angle=carPoint(eye,x,height,z)
    if(passenger.cab){
      const {x,z,i}=passenger.cab,engine=engines[i].group
      eye.set(x,cabFloor+1.65,z).applyMatrix4(engine.matrixWorld)
      angle=engine.rotation.y
    }
    const facing=passenger.seat?passenger.seat.forward:outside?insideLook[0]:yaw+azimuth
    patron.ride(eye,angle-facing,!outside,!!passenger.seat)
    yaw+=azimuth-angle
    azimuth=angle
    camera.position.copy(eye)
    camera.rotation.set(pitch,-yaw,0,'YXZ')
    if(outside){
      const focus=cars[1].group.position
      const range=30+31/camera.aspect
      camera.position.set(0,0,range).applyQuaternion(camera.quaternion).add(focus)
      camera.position.y+=2.2
    }
    pos.copy(camera.position)
    return yaw
  }
  function toggle(yaw,pitch){
    outside=!outside
    view.textContent=outside?'Inside':'Outside'
    if(outside){
      insideLook=[yaw+azimuth,pitch]
      return [(direction()>0?-.89:-2.25)-cars[1].group.rotation.y,-.31]
    }
    return [insideLook[0]-azimuth,insideLook[1]]
  }
  function controls(pos,flying,yaw){
    const inside=passenger&&!outside&&!passenger.cab
    sound.update(distance,speed,direction(),inside,outside)
    const [x,z]=station(pos.x,pos.z)
    const nearby=Math.abs(x+2)<14&&Math.abs(z)<115&&pos.y<12
    panel.hidden=flying||(!nearby&&!passenger)||!document.getElementById('blend').hidden
    if(panel.hidden)return
    const to=direction()>0?'Southbound':'Northbound'
    const label=docked()?to+' · '+(wait<=1?'Closing doors':opening<.96?'Opening doors':Math.ceil(wait)+' s')
      :wait?'Reversing · '+Math.ceil(wait)+' s':to+' · '+Math.round(Math.abs(speed)*2.237)+' mph'
    if(readout.value!==label)readout.value=label
    choices(yaw)
    action.hidden=!primary
    extra.hidden=!secondary
    if(primary&&action.textContent!==primary.label)action.textContent=primary.label
    if(secondary&&extra.textContent!==secondary.label)extra.textContent=secondary.label
    view.hidden=!passenger
    whistleButton.hidden=!passenger?.cab||outside
    button.hidden=passenger?!available():docked()&&!available()
    const labelAction=passenger?'Alight':available()?'Board train':'Next train'
    if(button.textContent!==labelAction)button.textContent=labelAction
  }
  function step(dt){
    advance(dt)
    for(const hinge of hinges)hinge.step(dt)
    place(dt)
  }
  // Static sceneDetail bounds do not move with us. Use the same distance
  // bands, conservatively measured from the near end of the train.
  function display(visible){
    const range=camera.position.distanceTo(cars[1].group.position)-end
    train.visible=visible&&range<1600
    if(!train.visible)return
    for(const mesh of batches){
      const level=mesh.userData.levels.findLast(b=>b.range>=range)
      mesh.visible=!!level
      if(level)mesh.count=level.count
    }
  }
  place(0)
  return {step,display,interact,ride,controls,walk,entry,clear,alight,leave,toggle,nextTrain,board,available,
    get riders(){return travellers.riders},
    get enclosed(){return !!passenger&&!outside&&!passenger.cab},
    whistle:()=>sound.whistle(passenger?.cab?.i??(direction()>0?1:0)),
    get riding(){return !!passenger},get outside(){return outside}}
}
