import * as T from 'three'
import {stable,dapples} from './coats.js'
import {tradeCart,cabTypes,driverSeat,draughtHorse,horseTail} from './cart.js'
import {character,carrier,coachman} from './people/palette.js'
import {driving,waiting,palm,forearm} from './people/rig.js'
import {legs as limbs,stepHorse,stride,shoeJoint,jointCount} from './horse.js'
import {nextInstance} from './figures.js'
import {marketRoads} from '../survey/marketSurvey.js'
import {northRoads,broadCarriageway,broadShelter,castleRoads} from '../survey/castleSurvey.js'
import {thomasRoads} from '../survey/thomasSurvey.js'
import {stationDrive} from '../survey/canalSurvey.js'
import {aldatesLine} from '../survey/southRoads.js'
import {upperHigh,lowerHigh} from '../survey/eastSurvey.js'
import {cowley} from '../survey/plainSurvey.js'
import {gilesAvenue,woodstock,banbury} from '../survey/gilesSurvey.js'
import {abingdonRoads} from '../districts/west/abingdon.js'
import {advanceTraffic,body,brakeSample,clearOfCab,forecast,gateLane} from './vehicleSpacing.js'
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
    pieces.push({batch:batches[type],matrix,colour:new T.Color(tint),joint,size:Math.max(w,h,d)})
    q.identity()
  }
  // Join curved coachwork by moving part. Each wheel pair or body uses
  // one instanced draw regardless of the number of trim pieces or colours.
  function surface(geometry,tint){
    const mottled=horse?.dapple&&joint!==10&&tint===horse.coat
    if((legs?.[joint]&&!mottled)||joint>shoeJoint)return
    if(!surfaces.has(joint))surfaces.set(joint,{vertices:[],normals:[],indices:[],colours:[],uv:[]})
    const {vertices,normals,indices,colours,uv}=surfaces.get(joint)
    const start=vertices.length/3,{position,normal,color}=geometry.attributes
    const c=new T.Color((joint>=2&&joint<=9&&!mottled)||joint===12?0xffffff:tint)
    for(let i=0;i<position.count;i++){
      vertices.push(position.getX(i),position.getY(i),position.getZ(i))
      if(mottled){
        const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
        uv.push((x-1.8+.38*z)/2.56,(y-.4)/1.92)
      }else if(horse?.dapple&&joint===0)uv.push(0,0)
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i))
      let tone=color?.getX(i)??1
      if(joint>=3&&joint<=9&&joint%2)tone*=1-.94*T.MathUtils.smoothstep(position.getY(i),.45,.52)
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
  for(const [joint,{vertices,normals,indices,colours,uv}] of surfaces){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    geometry.setIndex(indices)
    if(horse&&joint<shoeJoint)geometry.userData.coat=true
    const batch={geometry}
    if(uv.length){
      geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      batch.material=horse.material
    }
    batches.push(batch)
    if((joint>=2&&joint<=9&&!uv.length)||joint>=shoeJoint)legs[joint]=batch
    else pieces.push({batch,colour:white,joint,size:1})
  }
  if(!legs)return pieces
  // Plain upper legs and all cannons share meshes across coat colours.
  for(const [i] of limbs.entries()){
    const joint=2+i*2
    if(!horse.dapple)pieces.push({batch:legs[joint],colour:new T.Color(horse.coat),joint,size:1})
    const shade=horse.socks?.[i]?'#e3dac6':horse.shade
    pieces.push({batch:legs[joint+1],colour:new T.Color(shade),joint:joint+1,size:1})
  }
  // Four independent ankles, one shoe mesh across the entire street.
  for(const [i,limb] of limbs.entries()){
    const matrix=new T.Matrix4().makeTranslation(limb.ankle-limbs[0].ankle,0,limb.z-limbs[0].z)
    pieces.push({batch:legs[shoeJoint],colour:white,joint:shoeJoint+i,matrix,size:.2})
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
  const bridle=new T.Vector3(),roof=new T.Vector3(),up=new T.Vector3(0,1,0)
  const span=new T.Vector3(),centre=new T.Vector3(),rotation=new T.Quaternion(),scale=new T.Vector3()
  const leather=new T.Color('#39251d')
  function rein(a,b,width){
    span.subVectors(b,a)
    scale.set(width,span.length(),width)
    centre.lerpVectors(a,b,.5)
    rotation.setFromUnitVectors(up,span.normalize())
    const mesh=rails.mesh,i=nextInstance(mesh)
    mesh.setMatrixAt(i,matrix.compose(centre,rotation,scale))
    mesh.setColorAt(i,leather)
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
      bridle.set(3.45,1.56,side*.34).applyMatrix4(bones[10])
      if(cart.kind==='hansom'){
        roof.set(.88,2.39,side*.441).applyMatrix4(root)
        rein(bridle,roof,.016)
        rein(roof,hands[i].point,.016)
      }else rein(bridle,hands[i].point,.014)
    }
  }
}
function draw(cart,x,y,z,yaw,grade,d,small,time,seatDriver){
  const {odometer:travel,pieces}=cart
  const phase=travel*tau/stride,weight=T.MathUtils.smoothstep(cart.pace,0,1.9)
  const rest=1-weight,t=time+travel*.23
  const dip=Math.max(0,Math.sin(.73*t))**6
  const shake=Math.max(0,Math.sin(1.13*t))**8
  const root=bones[0].makeRotationY(yaw).multiply(matrix.makeRotationZ(grade)).setPosition(x,y,z)
  pivot(bones[1],0,.73,-travel/.73).premultiply(root)
  pivot(bones[11],1.38,.47,-travel/.47).premultiply(root)
  stepHorse(bones,travel,cart.pace)
  for(let i=2;i<=9;i++)bones[i].premultiply(root)
  for(let i=shoeJoint;i<jointCount;i++)bones[i].premultiply(root)
  // The horse can nod and flick its tail while waiting at a rank.
  const nod=weight*.062*Math.sin(2*phase)+rest*(.034*Math.sin(t*2)-.24*dip)
  pivot(bones[10],3.8,1.95,nod).premultiply(root)
  const swish=.05*Math.sin(phase*2)*weight+(.12+.48*shake)*Math.sin(6*t)
  bones[12].makeRotationX(swish).setPosition(0,1.51*(1-Math.cos(swish)),-1.51*Math.sin(swish)).premultiply(root)
  seatDriver(cart,time,weight,d,yaw)
  for(const {batch,matrix:local,colour,joint,size} of pieces){
    if(size*800<d)continue
    const mesh=batch.small&&size<small?batch.small.mesh:batch.mesh
    const i=nextInstance(mesh)
    mesh.setMatrixAt(i,local?matrix.multiplyMatrices(bones[joint],local):bones[joint])
    mesh.setColorAt(i,colour)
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
    if(horse.dapple)horse.material=new T.MeshLambertMaterial({vertexColors:true,map:dapples()})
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
  function service(line,count,speed,name,carrierStart){
    const carrier=carrierStart!==undefined
    const build=carrier?()=>line:round(centreline(line),drivable)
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
    // Index only the initial rounds, so later turns and diversions
    // cannot grow the retained street survey over a long session.
    const survey={rows:new Map(),record:true}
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
  const nearby=[]
  // Enough notice to walk back across the kerb before a team arrives.
  function quiet(x,z){
    for(const {body:b} of nearby)if(b&&(b.x-x)**2+(b.z-z)**2<21**2)return false
    return true
  }
  // People choosing a line through the street query the same future
  // axles many times per tick. Share the regular samples and probe the
  // exact end of each sweep separately, including on bends.
  function clear(x,z,seconds){
    for(const cart of nearby){
      const b=cart.body
      if(!b)continue
      const reach=(cart.overtake?.speed??cart.speed)*seconds
      if((x-b.x)**2+(z-b.z)**2>(reach+6)**2)continue
      if(!clearOfCab(b,x,z))return false
      if(!reach)continue
      const path=forecast(cart)
      for(let i=0,d=.6;d<reach;i++,d+=.6)
        if(!clearOfCab(brakeSample(cart,path,i,d),x,z))return false
      if(path.endpointDistance!==reach){
        path.endpoint=body(cart,reach,path.endpoint)
        path.endpointDistance=reach
      }
      if(!clearOfCab(path.endpoint,x,z))return false
    }
    return true
  }
  // When walking along the road, step aside from an approaching
  // horse or a standing cab. A transverse walker waits or goes through.
  function sidestep(p){
    for(const {body:b} of nearby){
      if(!b||Math.abs(b.u*p.sin+b.v*p.cos)<.68)continue
      const dx=b.x-p.x,dz=b.z-p.z
      if(dx*dx+dz*dz>11**2)continue
      const front=b.u*p.sin+b.v*p.cos>0?-1.5:4.7
      const x=dx+b.u*front,z=dz+b.v*front
      const along=x*p.sin+z*p.cos,side=x*p.cos-z*p.sin
      if(along< -6||along>6||Math.abs(side)>1.6)continue
      return side+(side<0?1.65:-1.65)
    }
    return 0
  }
  // Distant walkers follow the clock. When they first come into local
  // view a team may already occupy their spot. Also give a walker who
  // has stopped directly in a horse's path a clear way out to the side.
  function besideTeam(p){
    const x=p.baseX,z=p.baseZ
    for(const cart of p.tracked?nearby:carts){
      const b=cart.body
      if(!b||Math.abs(b.x-x)>7||Math.abs(b.z-z)>7)continue
      // Let a crossing party use the gap ahead of a waiting horse.
      if(clearOfCab(b,x,z)&&(!p.tracked||cart.parked||cart.pace>.2||
        p.party&&Math.abs(b.u*p.sin+b.v*p.cos)<.68||clearOfCab(body(cart,.85),x,z)))continue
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
  const lit=[],unlit=[]
  function interact(eye,people){
    for(const c of nearby)c.people.length=0
    nearby.length=0
    for(let i=0;i<carts.length;i++){
      const cart=carts[i]
      if(!cart.body)continue
      const {rear,horse}=cart.body
      if((eye.x-rear.x)**2+(eye.z-rear.z)**2>150**2)continue
      const c=cart.body.u,s=-cart.body.v
      const y=elevation(rear.x,rear.z),h=elevation(horse.x,horse.z)
      bounds.center.set(horse.x,h+1,horse.z)
      const d=eye.distanceTo(bounds.center)
      if(d<108){
        cart.people??=[]
        cart.rear=rear;cart.horse=horse;cart.y=y;cart.h=h
        nearby.push(cart)
      }
      // Keep the near crowd on the same clock as the moving axles.
      // Wait outside a passing team. Once committed, keep crossing and
      // let the horse yield. Include people around the next bend.
      if(d<108)for(const p of people){
        const u=p.x-rear.x,v=p.z-rear.z
        if(u*u+v*v>14**2||Math.abs(p.y-y)>1)continue
        cart.people.push(p)
        const along=u*c-v*s,across=u*s+v*c
        const closing=-(p.cos*c+p.sin*s)*Math.sign(across)*p.motion
        if(closing<.15||Math.abs(across)<1.45||Math.abs(across)>2.45)continue
        const until=(Math.abs(across)-1.25)/closing
        const ahead=along+until*((p.sin*c-p.cos*s)*p.motion-cart.pace)
        if(along> -2&&ahead<5+1.35*cart.pace&&cart.pace>.15)p.yielding=true
      }
    }
  }
  function sample(cart,picture,alpha){
    // Sample both axles along the route, never across the chord of a turn.
    const delta=cart.odometer-picture.previous
    const offset=cart!==cabs.vehicle&&Math.abs(delta)<.5&&cart.travel>=Math.abs(delta)?(alpha-1)*delta:0
    picture.body=offset?body(cart,offset,picture.sample??={}):cart.body
    picture.odometer=cart.odometer+offset
    picture.pace=cart.pace
    picture.y=elevation(picture.body.rear.x,picture.body.rear.z)
    picture.h=elevation(picture.body.horse.x,picture.body.horse.z)
  }
  function select(eye,view,street,lamps,casters,hidden,smallRadius,alpha){
    displayTime=time-(1-alpha)*interval
    lit.length=unlit.length=0
    for(const cart of carts){
      if(!cart.body)continue
      const {rear,horse,u:c,v:direction}=cart.body
      if((eye.x-rear.x)**2+(eye.z-rear.z)**2>150**2)continue
      const s= -direction,hired=cart===cabs.vehicle
      let picture=pictures.get(cart)
      if(!picture){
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
      if(hired&&cabs.riding||d<140&&(casting||view.intersectsSphere(bounds)&&!(hidden&&hidden(bounds)))){
        picture.small=casting?0:smallRadius(bounds,eye.distanceTo(bounds.center))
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
      draw(cart,rear.x,y,rear.z,yaw,Math.atan2(h-y,2.91),cart.distance,cart.small,displayTime,seatDriver)
      if(cart.distance<70){
        shade(rear.x,y,rear.z,1.87,1.46,yaw)
        shade(horse.x,h,horse.z,1.71,.79,yaw)
      }
    }
  }
  return {fleet:carts,interact,select,render,advance,addOxfordTraffic,walkable,sidestep,besideTeam,clearForWalker,cabs,disturbance,clear,quiet}
}
