import * as T from 'three'
import {stable,dapples} from './coats.js'
import {tradeCart,cabTypes,driverSeat,draughtHorse,horseTail} from './cart.js'
import {finish} from './coachwork.js'
import {character,carrier,coachman} from './people/palette.js'
import {driving,waiting,palm,forearm} from './people/rig.js'
import {legs as limbs,stepHorse,stride,shoeJoint,neckJoint,jointCount,carriage} from './horse.js'
import {nextInstance} from './figures.js'
import {marketRoads} from '../survey/marketSurvey.js'
import {northRoads,broadCarriageway,broadShelter,castleRoads} from '../survey/castleSurvey.js'
import {thomasRoads} from '../survey/thomasSurvey.js'
import {stationDrive} from '../survey/canalSurvey.js'
import {aldatesLine} from '../survey/southRoads.js'
import {upperHigh,lowerHigh} from '../survey/eastSurvey.js'
import {cowley} from '../survey/plainSurvey.js'
import {gilesAvenue,woodstock,banbury} from '../survey/gilesSurvey.js'
import {abingdonRoads} from '../survey/southStreetSurvey.js'
import {advanceTraffic,body,clearOfCab,gateLane} from './vehicleSpacing.js'
import {rightOfWay} from './rightOfWay.js'
import {cabService} from './cabs.js'
import {cabRoads} from './cabRoads.js'
import {centreline,round,neighbourhoods} from './carriageways.js'
import {crossingRoad,lane,path,roundPoints} from './routes.js'
import {crossings} from '../rail/crossings.js'
import {spatialIndex} from '../core/spatial.js'

// Local carriers turn short of the ends of the walked road. Narrow
// approaches take just one cart, with room for people by each gatepost.
function carrierRound(p){
  const line=crossingRoad(p)
  for(const i of [0,line.length-1]){
    const [a,b]=line[i],[u,v]=line[i?i-1:1]
    const t=7/Math.hypot(u-a,v-b)
    line[i]=[a+(u-a)*t,b+(v-b)*t]
  }
  const route=path(roundPoints(line,gateLane(p),1.85))
  // Stagger the inbound carrier a short way up the lane. Space any
  // other teams evenly around the rest of the round.
  let distance=-7
  for(let i=1;i<p.road.length;i++){
    const [a,b]=p.road[i],[u,v]=p.road[i-1]
    distance+=Math.hypot(u-a,v-b)
    if(a===p.a&&b===p.b)break
  }
  return {route,start:route.length-distance-p.reach-42}
}

// Retain the same instance batches as the pedestrians and their moving
// shadows. Only the joint transforms change between frames.
function model(batches,build,legs,horse){
  const pieces=[],surfaces=new Map()
  let joint=0
  const axis=new T.Vector3(0,1,0),q=new T.Quaternion()
  function shape(type,x,y,z,w,h,d,tint){
    const matrix=new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d))
    surface(batches[type].geometry.clone().applyMatrix4(matrix),tint)
    q.identity()
  }
  // Join curved coachwork by moving part. Each wheel pair or body uses
  // one instanced draw regardless of the number of trim pieces or colours.
  function surface(geometry,tint){
    const mottled=horse?.dapple&&joint!==10&&tint===horse.coat
    if((legs?.[joint]&&!mottled)||joint>shoeJoint&&joint<neckJoint)return
    if(!surfaces.has(joint))surfaces.set(joint,{vertices:[],normals:[],indices:[],colours:[],uv:[],binding:[]})
    const {vertices,normals,indices,colours,uv,binding}=surfaces.get(joint)
    const start=vertices.length/3,{position,normal,color}=geometry.attributes
    const slot=joint===12?2:finish(tint,horse)
    const c=new T.Color((joint>=2&&joint<=9&&!mottled)||joint===12?0xffffff:tint)
    for(let i=0;i<position.count;i++){
      vertices.push(position.getX(i),position.getY(i),position.getZ(i))
      binding.push(0,0,0,slot)
      if(mottled){
        const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
        uv.push((x-1.8+.38*z)/2.56,(y-.4)/1.92)
      }else if(horse?.dapple&&(joint===0||joint===neckJoint))uv.push(0,0)
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i))
      let tone=color?.getX(i)??1
      if(joint>=3&&joint<=9&&joint%2)tone*=1-.34*T.MathUtils.smoothstep(position.getY(i),.45,.55)
      colours.push(c.r*tone,c.g*tone,c.b*tone)
    }
    const index=geometry.index
    for(let i=0;i<(index?.count??position.count);i++)indices.push(start+(index?index.getX(i):i))
  }
  build({
    surface,
    box(x,y,z,w,h,d,tint,ry=0,rz=0,rx=0){
      q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
      shape(3,x,y,z,w,h,d,tint)
    },
    ball:(...args)=>shape(0,...args),
    cyl(x,y,z,r,R,h,tint,n,rz=0,rx=0){
      q.setFromEuler(new T.Euler(rx,0,rz))
      shape(1,x,y,z,r,h,R,tint)
    },
    beam(x,y,z,u,v,w,size,tint){
      const dir=new T.Vector3(u-x,v-y,w-z),l=dir.length()
      q.setFromUnitVectors(axis,dir.normalize())
      shape(3,(x+u)/2,(y+v)/2,(z+w)/2,size,l,size,tint)
    }
  },i=>joint=i)
  const white=new T.Color()
  for(const [joint,{vertices,normals,indices,colours,uv,binding}] of surfaces){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    geometry.setAttribute('binding',new T.Uint8BufferAttribute(binding,4))
    geometry.setIndex(indices)
    if(horse&&joint!==shoeJoint)geometry.userData.coat=true
    const batch={geometry}
    if(uv.length){
      geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      batch.material=horse.material
    }
    batches.push(batch)
    if((joint>=2&&joint<=9&&!uv.length)||joint===shoeJoint)legs[joint]=batch
    else pieces.push({batch,colour:white,joint})
  }
  if(!legs)return pieces
  // Plain upper legs and all cannons share meshes across coat colours.
  for(const [i] of limbs.entries()){
    const joint=2+i*2
    if(!horse.dapple)pieces.push({batch:legs[joint],colour:new T.Color(horse.coat),joint})
    const shade=horse.socks?.[i]?'#e3dac6':horse.shade
    pieces.push({batch:legs[joint+1],colour:new T.Color(shade),joint:joint+1})
  }
  // Four independent ankles, one shoe mesh across the entire street.
  for(const [i,limb] of limbs.entries()){
    const matrix=new T.Matrix4().makeTranslation(limb.ankle-limbs[0].ankle,0,limb.z-limbs[0].z)
    pieces.push({batch:legs[shoeJoint],colour:white,joint:shoeJoint+i,matrix})
  }
  return pieces
}

const tau=Math.PI*2
const bones=Array.from({length:jointCount},()=>new T.Matrix4()),matrix=new T.Matrix4()
function pivot(m,x,y,r){
  m.makeRotationZ(r)
  return m.setPosition(x-x*Math.cos(r)+y*Math.sin(r),y-x*Math.sin(r)-y*Math.cos(r),0)
}
// Both hands follow the skinned forearms. Connect them to the nodding
// bridle, passing over the roof on the high rear seat of a hansom.
function drivers(crowd,rails){
  const hands=[-1,1].map((side,i)=>crowd.attachment(forearm+i,palm(side)))
  const bridle=new T.Vector3(),guide=new T.Vector3(),roof=new T.Vector3(),up=new T.Vector3(0,1,0)
  const bend=new T.Vector3(),last=new T.Vector3()
  const span=new T.Vector3(),centre=new T.Vector3(),rotation=new T.Quaternion(),scale=new T.Vector3()
  const leather=new T.Color('#39251d')
  function strap(a,b,width){
    span.subVectors(b,a)
    scale.set(width,span.length(),width)
    centre.lerpVectors(a,b,.5)
    rotation.setFromUnitVectors(up,span.normalize())
    const mesh=rails.mesh,i=nextInstance(mesh)
    mesh.setMatrixAt(i,matrix.compose(centre,rotation,scale))
    mesh.setColorAt(i,leather)
  }
  function rein(a,b,sag){
    last.copy(a)
    for(let i=1;i<=5;i++){
      const t=i/5
      bend.lerpVectors(a,b,t)
      bend.y-=4*t*(1-t)*sag
      strap(last,bend,.013)
      last.copy(bend)
    }
  }
  return (cart,time,weight,d,yaw)=>{
    const p=cart.driver,root=bones[0]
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
    for(let i=0;i<2;i++){
      const side=i? -1:1
      bridle.set(4.176,1.679,side*.127).applyMatrix4(bones[10])
      guide.set(3.368,1.699,side*.336).applyMatrix4(root)
      const slack=.014+(1-weight)*(.032+.013*Math.sin(tau*p.restCycle+side))
      rein(bridle,guide,slack)
      if(cart.kind==='hansom'){
        roof.set(.791,2.335,side*.347).applyMatrix4(root)
        rein(guide,roof,slack*1.5)
        rein(roof,hands[i].point,.012)
      }else rein(guide,hands[i].point,slack)
    }
  }
}
function draw(cart,x,y,z,yaw,grade,d,time,seatDriver,elevation){
  const {odometer:travel,pieces}=cart
  const phase=travel*tau/stride,weight=T.MathUtils.smoothstep(cart.pace,0,1.9)
  const t=time+travel*.23
  const shake=Math.max(0,Math.sin(1.13*t))**8
  const root=bones[0].makeRotationY(yaw).multiply(matrix.makeRotationZ(grade)).setPosition(x,y,z)
  // The two tyres follow different traces. A four-wheeler takes up
  // the difference between axles on its fore springs.
  if(cart.frontY!==undefined){
    const front=bones[11].copy(root).multiply(matrix.makeRotationX(cart.frontRoll))
    front.elements[13]+=cart.frontY-y-1.38*Math.sin(grade)
    front.multiply(pivot(matrix,1.38,.47,-travel/.47))
  }
  root.multiply(matrix.makeRotationX(cart.roll))
  pivot(bones[1],0,.73,-travel/.73).premultiply(root)
  stepHorse(bones,travel,cart.pace,0,elevation)
  for(let i=2;i<=9;i++)bones[i].premultiply(root)
  for(let i=shoeJoint;i<neckJoint;i++)bones[i].premultiply(root)
  // The horse can nod and flick its tail while waiting at a rank.
  carriage(bones,time,travel,cart.pace,0,cart.driver.lead)
  bones[neckJoint].premultiply(root)
  bones[10].premultiply(root)
  const swish=.05*Math.sin(phase*2)*weight+(.12+.48*shake)*Math.sin(6*t)
  bones[12].makeRotationX(swish).setPosition(0,1.51*(1-Math.cos(swish)),-1.51*Math.sin(swish)).premultiply(root)
  seatDriver(cart,time,weight,d,yaw)
  for(const piece of pieces){
    const {batch:{mesh},matrix:local,colour,joint}=piece
    const i=nextInstance(mesh)
    mesh.setMatrixAt(i,local?matrix.multiplyMatrices(bones[joint],local):bones[joint])
    mesh.setColorAt(i,colour)
    // Four shoes share a mesh. Identify the joint on this particular
    // horse even when nearer teams take its place in the batch.
    mesh.motionActors??=[]
    mesh.motionActors[i]=piece
  }
}

export function traffic(batches,elevation,crowd,free,paved,localWindrush){
  const legs=[],seatDriver=drivers(crowd,batches[3])
  const vehicle=(paint,kind)=>model(batches,(s,joint)=>tradeCart(s,joint,paint,kind))
  const freight=vehicle('#294539')
  const models={
    hansom:vehicle('#1b3436','hansom'),
    victoria:vehicle('#6c2327','victoria'),
    brougham:vehicle('#243952','brougham')
  }
  const horses=new Map()
  for(const coat of new Set(stable)){
    const horse={...coat}
    if(horse.dapple){
      horse.material=new T.MeshLambertMaterial({vertexColors:true,map:dapples()})
      horse.material.defines={SADDLERY:1}
    }
    horses.set(coat,model(batches,(s,joint)=>draughtHorse(s,joint,horse),legs,horse))
  }
  const tails=[false,true].map(short=>model(batches,(s,joint)=>horseTail(s,joint,'#ffffff',short))[0])
  const types=Object.keys(cabTypes)
  const carts=[]
  function add(cart){
    const id=carts.length
    const coat=stable[id%stable.length]
    const tail=tails[cart.kind&&cart.kind!=='hansom'?1:0]
    cart.pieces=(cart.kind?models[cart.kind]:freight).concat(horses.get(coat),{...tail,colour:new T.Color(coat.mane)})
      .map(piece=>({...piece}))
    cart.driver=character(id,cart.kind?coachman:carrier)
    cart.driver.clip=driving
    cart.driver.rest=waiting
    cart.odometer=id*1.323
    carts.push(cart)
  }
  // Oxford Chronicle, 25 July 1885 (Broad Street shelter opposite Turl);
  // 1890s St Giles cabstand photograph and Jesse Barguss's station trade,
  // St Sepulchre’s Cemetery, Jesse & Eliza Barguss. Individual standings
  // and carriage types are illustrative. Leave room to pull out between cabs.
  const ranks=spatialIndex(8)
  function rank(name,line,offset,kinds,spacing=13){
    const drive=path(lane(line,offset))
    for(let d=-1.5;d<=(kinds.length-1)*spacing+5;d+=1){
      const p=drive.at(d)
      ranks.add(p,p.x-1.48,p.z-1.48,p.x+1.48,p.z+1.48)
    }
    kinds.forEach((kind,i)=>{
      const {x,z,heading}=drive.at(i*spacing)
      const route=path([[x,z],[x+8*Math.sin(heading),z+8*Math.cos(heading)]])
      add({name,route,kind,parked:true,start:0,travel:0,speed:0,pace:0})
    })
  }
  // Broad Street photographs show a file of cabs beside the shelter.
  // Keep the last horse clear of its wheels and room to pull into a lane.
  const {a,b}=broadShelter
  rank('Broad Street',[[a-33,b+4.2],[a-15,b+2.1],[a,b]],0,['hansom','victoria','brougham'],11)
  rank('St Giles',[[216,-110],[208.8,-144],[203.7,-167.2]],7.6,['brougham','hansom','victoria'])
  rank('Oxford station',[[-513,135],[-508.7,157],[-503,187]],5.8,['hansom','brougham','hansom'])
  const stands=carts.map(c=>body(c))
  function walkable(x,z){
    if(!free(x,z))return false
    for(const b of stands)if(!clearOfCab(b,x,z))return false
    return true
  }
  // Leave the entire stand clear, including the gaps for pulling out.
  function drivable(x,z){
    if(paved(x,z)||!free(x,z))return false
    const rank=ranks.at(x,z)
    if(rank)for(const p of rank)if((p.x-x)**2+(p.z-z)**2<1.48**2)return false
    return true
  }
  const roads=cabRoads()
  // Share exact wide-road clearance samples across through services
  // and local rounds. Never grow the survey during a later diversion.
  const survey={rows:new Map(),record:true}
  function service(line,count,speed,name,carrierStart){
    const carrier=carrierStart!==undefined
    const build=carrier?()=>line:round(centreline(line),drivable,survey)
    for(let i=0;i<count;i++){
      const route=build(carts.length)
      const kind=carrier||i%4===0?null:types[(i-1)%types.length]
      const cruise=speed*(kind?1+.08*(i%3):.8)
      const start=(carrierStart??(.18+.45*(i*.754878%1))*route.length/count)+i*route.length/count
      add({route,kind,name,speed:cruise,pace:cruise,start,travel:0})
    }
  }
  function railwayTraffic(){
    for(const p of crossings){
      if(p.foot)continue
      const {route,start}=carrierRound(p)
      service(route,p.width>7?3:1,2.5,p.id,start)
    }
  }
  // A Windrush start has the level crossings but no Oxford paving
  // or walls until the second district load. Survey the city then.
  function addOxfordTraffic(){
    service([...northRoads[1][0].slice(0,-1),...northRoads[3][0].slice(0,-1),
      ...marketRoads[0][0],...aldatesLine.slice(0,11)],34,2.3,'Hythe Bridge to St Aldate’s')
    service(broadCarriageway[0],9,2.1,'Broad Street')
    // Turn short of Carfax on either side so the north-south round has
    // a clear crossing. The High continues over Magdalen Bridge to the Plain.
    service([...marketRoads[2][0].slice(1,-1),...upperHigh[0].slice(0,-1),
      ...lowerHigh[0],...cowley[0]],36,2.5,'The High to Cowley Road')
    service([...stationDrive.slice(0,-1).reverse(),...thomasRoads[4][0].slice(1,-1).reverse(),
      ...castleRoads[0][0].slice(0,-1),...castleRoads[1][0].slice(0,-1),
      ...marketRoads[8][0].slice(1).reverse()],26,2.2,'Oxford station to Queen Street')
    service([...northRoads[14][0].slice(2),...gilesAvenue[0].slice(2,-1),...woodstock[0]],32,2.6,'St Giles to Woodstock Road')
    service([...northRoads[16][0].slice(1),...gilesAvenue[0].slice(2,-1),...banbury[0]],19,2.45,'Balliol to Banbury Road')
    service([...aldatesLine.slice(11,-1),...abingdonRoads[0][0].slice(0,-1),
      ...abingdonRoads[1][0]],20,2.5,'Folly Bridge to New Hinksey')
    if(!localWindrush)railwayTraffic()
    neighbourhoods(roads.edges,drivable,(line,next,place)=>{
      const id=carts.length,kind=id%3?types[id%4%3]:null
      const speed=kind?2.3+place*.65:1.95
      const build=points=>round(points,drivable,survey)(id)
      const route=build(line)
      if(route.length<80)return
      add({route,kind,name:'Local round',speed,pace:speed,
        start:place*route.length,travel:0,renew:()=>build(next())})
    })
    survey.record=false
  }
  if(localWindrush)railwayTraffic()
  else addOxfordTraffic()
  const cabs=cabService(carts,elevation,roads,drivable)
  carts.push(cabs.vehicle)
  const street=rightOfWay(carts,cabs,elevation,free)
  const {nearby,interact,publish,predict,quiet,clear}=street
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
    advanceTraffic(carts,cabs,dt,eye,night,walking)
    street.advance(eye,dt)
  }
  // Use the live poses, even between frames or when entering Walk from
  // a distant orbit. The render list belongs to the previous camera.
  function clearForWalker(x,z){
    for(const {body:b} of carts){
      if(b&&Math.abs(b.x-x)<5&&Math.abs(b.z-z)<5&&!clearOfCab(b,x,z))return false
    }
    return true
  }
  const bounds=new T.Sphere(new T.Vector3(),3.8)
  // When a neighbourhood first enters detailed simulation, join it
  // outside occupied wheel tracks. A tracked walker keeps their own feet.
  function besideTeam(p){
    if(p.tracked)return
    const x=p.baseX,z=p.baseZ
    for(const {body:b} of nearby){
      if(clearOfCab(b,x,z))continue
      const side=(x-b.x)*b.v-(z-b.z)*b.u
      const sign=side<0?-1:1
      for(const d of [1.62,2.1,-1.62,-2.1]){
        const shift=sign*d-side,X=x+b.v*shift,Z=z-b.u*shift
        if(free(X,Z)&&clearForWalker(X,Z))return [X,Z]
      }
    }
  }
  function disturbance(x,y,z){
    for(let i=0;i<nearby.length;i++){
      const c=nearby[i]
      if((x-c.rear.x)**2+(y-c.y)**2+(z-c.rear.z)**2<4.5**2||
         (x-c.horse.x)**2+(y-c.h)**2+(z-c.horse.z)**2<4.5**2)return true
    }
    return false
  }
  const lit=[],unlit=[],contact=new T.Vector3()
  function sample(cart,picture,alpha){
    // Sample both axles along the route, never across the chord of a turn.
    const delta=cart.odometer-picture.previous
    const offset=cart!==cabs.vehicle&&Math.abs(delta)<.5&&cart.travel>=Math.abs(delta)?(alpha-1)*delta:0
    picture.body=offset?body(cart,cart.backing?-offset:offset,picture.sample??={}):cart.body
    picture.odometer=cart.odometer+offset
    picture.pace=cart.pace
    const {rear,horse,u,v}=picture.body
    const l=elevation(rear.x+v*.85,rear.z-u*.85),r=elevation(rear.x-v*.85,rear.z+u*.85)
    picture.y=(l+r)/2
    picture.roll=Math.atan2(l-r,1.7)
    if(picture.kind&&picture.kind!=='hansom'){
      const x=rear.x+1.38*u,z=rear.z+1.38*v
      const left=elevation(x+v*.85,z-u*.85),right=elevation(x-v*.85,z+u*.85)
      picture.frontY=(left+right)/2
      picture.frontRoll=Math.atan2(left-right,1.7)
    }
    picture.h=elevation(horse.x,horse.z)
  }
  function select(eye,visible,street,lamps,casters,alpha){
    displayTime=time-(1-alpha)*interval
    lit.length=unlit.length=0
    for(const cart of carts){
      if(!cart.body)continue
      const {rear,horse,u:c,v:direction}=cart.body
      if((eye.x-rear.x)**2+(eye.z-rear.z)**2>150**2)continue
      const s= -direction,hired=cart===cabs.vehicle
      let picture=pictures.get(cart)
      // Successive fares share a vehicle slot, but may hire different
      // drivers, horses and types of carriage.
      if(!picture||picture.driver!==cart.driver){
        picture={source:cart,pieces:cart.pieces,driver:cart.driver,kind:cart.kind}
        pictures.set(cart,picture)
      }
      sample(cart,picture,alpha)
      const {y,h}=picture
      bounds.center.set(horse.x,h+1,horse.z)
      const d=eye.distanceTo(bounds.center)
      if(d<50&&cart.pace>.1)street?.cart(picture,picture.body.horse,picture.body.rear,h,y)
      // The horse leads the vehicle. Include the rear wheel and the
      // elevated driver's seat in the wall, frustum and lamplight tests.
      bounds.center.set(rear.x+1.5*c,(y+h)/2+1.5,rear.z-1.5*s)
      const casting=lamps.some(lamp=>lamp.distanceToSquared(bounds.center)<(12+bounds.radius)**2)
      if(casting)casters.push(new T.Vector3(horse.x,h+1,horse.z),new T.Vector3(rear.x,y+1,rear.z))
      if(hired&&cabs.riding||d<140&&(casting||visible(bounds))){
        picture.distance=d
        const list=casting||!lamps.length?lit:unlit
        list.push(picture)
      }
    }
  }
  // Visibility, lamp selection and sound run on the street tick. Sample
  // the actual axles for each display frame, including on bends and stops.
  function render(casting,shade,reuse,alpha){
    if(reuse)displayTime=time-(1-alpha)*interval
    for(const cart of casting?lit:unlit){
      if(!cart.source.body)continue
      if(reuse)sample(cart.source,cart,alpha)
      const {rear,horse,u,v}=cart.body
      const yaw=Math.atan2(-v,u)
      const {y,h}=cart
      draw(cart,rear.x,y,rear.z,yaw,Math.atan2(h-y,2.91),cart.distance,displayTime,seatDriver,elevation)
      if(cart.distance<70){
        shade(rear.x,y,rear.z,1.87,1.46,yaw)
        shade(horse.x,h,horse.z,1.71,.79,yaw)
        if(cart.distance<24){
          // Reuse the measured wheel tracks, including the crossfall
          // under the front axle, as the light closes beneath each tyre.
          const grade=(h-y)/2.91
          for(let i=0;i<(cart.frontY===undefined?1:2);i++){
            const bank=-Math.tan(i?cart.frontRoll:cart.roll)
            for(const side of [-.85,.85]){
              shade(rear.x+i*1.38*u-side*v,(i?cart.frontY:y)+side*bank,
                rear.z+i*1.38*v+side*u,.254,.102,yaw,grade,bank)
            }
          }
          // The shade directly beneath each shoe closes up as the hoof
          // takes the weight. Use the same joint as the iron shoe.
          for(const [i,leg] of limbs.entries()){
            contact.set(leg.ankle+.034,.002,leg.z).applyMatrix4(bones[shoeJoint+i])
            const floor=elevation(contact.x,contact.z)
            const weight=1-T.MathUtils.smoothstep(contact.y-floor,.018,.165)
            if(weight>.05)shade(contact.x,floor,contact.z,.247*weight,.181*weight,yaw)
          }
        }
      }
    }
  }
  return {fleet:carts,interact,publish,predict,select,render,advance,addOxfordTraffic,walkable,besideTeam,clearForWalker,cabs,disturbance,clear,quiet}
}
