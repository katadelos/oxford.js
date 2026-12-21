import {squareStreets} from '../districts/west/ebbes.js'
import {estateStreets} from '../districts/west/botley.js'
import {matches} from './cricket.js'
import {contactShadows,nextInstance} from './figures.js'
import {crowd} from './people/crowd.js'
import {character,civilian,vendor as shopkeeper} from './people/palette.js'
import {punts} from './punts.js'
import {taunt} from './taunt.js'
import {quads} from './quads.js'
import {passages,cattleWalks} from './passages.js'
import {passing} from './passing.js'
import {buildingDoors} from './doors.js'
import {visits} from './visits.js'
import {marstonLink,marstonWalks} from '../survey/marstonSurvey.js'
import {eastStreet,bridgeStreet,westStreet,botley} from '../districts/west/osney.js'
import {riderCount} from '../rail/passengers.js'
import {crossings,crossingLocal} from '../rail/crossings.js'
import {traffic} from './traffic.js'
import {spatialIndex} from '../core/spatial.js'
import {mobile} from '../core/device.js'
import {grandpontRoads} from '../districts/west/grandpont.js'
import {abingdonRoads} from '../districts/west/abingdon.js'
import {hinkseyRoads} from '../districts/west/hinksey.js'
import {crossStreets} from '../survey/stCrossSurvey.js'
import {plainStreets} from '../survey/plainSurvey.js'
import {eastStreets} from '../survey/eastSurvey.js'
import {bridge,bridgeLength} from '../survey/botanicSurvey.js'
import {radcliffeRoads} from '../survey/radcliffeSurvey.js'
import {banburyNorth} from '../survey/manorRoads.js'
import {banburyExtension,lonsdale,portland} from '../survey/summertown.js'
import {woodstockNorth} from '../districts/north/summertownWest.js'
import {centreRoads} from '../districts/north/summertownCentre.js'
import {gilesRoads} from '../survey/gilesSurvey.js'
import {marketRoads,marketAngle,marketGrid,aisles} from '../survey/marketSurvey.js'
import {northRoads,broadCarriageway,castleRoads} from '../survey/castleSurvey.js'
import {thomasRoads} from '../survey/thomasSurvey.js'
import {stationDrive} from '../survey/canalSurvey.js'
import {world,angle,aldatesLine,broad,newWalk,aldatesWalk} from '../survey/southRoads.js'
import {streets as surveyedStreets} from '../survey/plan.js'
import {crossingRoad,lane,path,pavement,journey,roundPoints,streetJourneys} from './routes.js'
import * as THREE from 'three'

// Figures face +z in local space. Each shape is a single draw across the district.
export function life(s,elevation,free,streetClear,air,footways,onFootway,kerb,localWindrush=false,doors=buildingDoors(s)) {
  const destinations=visits(free,elevation)
  function addDoors(builder){destinations.add(buildingDoors(builder))}
  destinations.add(doors)
  const group=new THREE.Group()
  const batches=[new THREE.SphereGeometry(1,10,7),new THREE.CylinderGeometry(1,1,1,12),
    new THREE.CylinderGeometry(.51,1,1,14),new THREE.BoxGeometry(),new THREE.CylinderGeometry(.23,1,1,10)]
    .map(geometry=>({geometry}))
  const occupations=[],people=[],root=new THREE.Matrix4()
  function person(x,z,heading,vendor=false,route=null,place=0,market=false,party=null){
    const actor=character(people.length,vendor?shopkeeper:civilian)
    const {id,seed,scholar}=actor
    const casework=!vendor&&!scholar&&(seed>>8&3)===0
    const pace=.78+.075*((seed>>>16)%13),wait=1.5+.42*(id*13%6)
    if(party&&id===party.id)party.pace=pace
    const run=route?(route.length-2)/pace:0
    const offset=route?(place>=.5?run+.8+wait:0)+.4+(place*2%1)*run:0
    const umbrella=route&&!market&&!casework&&(seed>>14&3)!==0
    const slot=party?id-party.id:0
    people.push({...actor,x,z,heading,route,pace,wait,offset,market,umbrella:umbrella&&!slot,casework,
      party,slot,delay:0,speed:1,target:1,yielding:false,talking:!route})
  }
  function inMarket(x,z,heading,vendor=false){
    person(...world(...marketGrid(x,z)),heading-marketAngle-angle,vendor,null,0,true)
  }
  // Follow each surveyed pavement around corners, including short
  // segments. A mix of speeds and wait times breaks up regular spacing.
  function walkers(line,offset,count){
    populate([lane(line,offset),lane(line,-offset)],count,false,offset>=.5)
  }
  const walked=new Set()
  function streetWalkers([line],count){
    walked.add(line)
    const sides=footways.get(line)
    for(const paths of sides)populate(paths,count/paths.length,true,true)
    sharedWalks(sides,count)
  }
  function sharedWalks(sides,count){
    for(const points of streetJourneys(sides,count,carts.walkable,onFootway)){
      const route=pavement(points,free,onFootway,kerb)
      const place=(people.length*.75487766)%1
      person(...points[0],0,false,route,place)
    }
  }
  function populate(paths,count,paved,groups,market=false){
    for(const [index,points] of paths.entries()){
      const route=pavement(points,free,paved?onFootway:undefined,kerb)
      if(route.length<9)continue
      const n=Math.max(1,Math.round(route.length*count/24))
      const spread=(index+.5)/paths.length-.5
      let reverse=people.length%2===1
      for(let j=0;j<n;){
        const roll=people.length*.41421356%1
        const size=Math.min(n-j,!groups?1:roll<.07?3:roll<.27?2:1)
        const party=size>1?{id:people.length,size,file:0,reverse:1,check:0,squeeze:0}:null
        // Stagger neighbouring paths where forecourts taper to one walk.
        const jitter=(people.length*.618034%1-.5)*.5/paths.length
        const place=(j+size*.5+spread+jitter)/n
        // Alternate parties, including after pairs. Start on the moving
        // part of the journey so slow turns don't collect the end slots.
        for(let k=0;k<size;k++)person(...points[0],0,false,route,reverse?1-place/2:place/2,market,party)
        reverse=!reverse
        j+=size
      }
    }
  }
  function oxfordWalkers(){
    for(const [row,x] of aisles.entries()){
      for(const d of [-1,1]){
        for(const z of [-39,-25,-18,4,15,23]){
          inMarket(x+3.57*d,z,-d*Math.PI/2,true)
          if((row+z)%3===0)inMarket(x+1.31*d,z,d*Math.PI/2)
        }
      }
    }
    for(const i of [0,2,3,4,5,6,8])streetWalkers(marketRoads[i],i===0||i===2?5:3)
    // Small conversations at opposite sides of Carfax and Broad Street.
    for(const [a,b,h] of [[321.5,308,1.02],[350.6,310.7,.88],[396.6,74.6,1.8],[304,220,.5]]){
      const [x,z]=world(a,b)
      person(x,z,h)
      person(x+1.28*Math.sin(h),z+1.28*Math.cos(h),h+Math.PI)
    }
    for(const i of [1,3,4,5,13,14,16])streetWalkers(northRoads[i],2)
    for(const road of gilesRoads.slice(0,5))streetWalkers(road,2)
    for(const road of crossStreets)streetWalkers(road,1)
    for(const road of eastStreets)streetWalkers(road,road[1]>9?4:2)
    walkers([bridge(0,0),bridge(bridgeLength,0)],6.14,3)
    for(const road of plainStreets)streetWalkers(road,2)
    // Catte Street, Brasenose Lane and the two ways through Old Schools.
    walkers(radcliffeRoads[0][0],4.14,3)
    walkers(radcliffeRoads[3][0],1.29,2)
    walkers(radcliffeRoads[12][0],.53,2)
    walkers(radcliffeRoads[13][0],.66,2)
    walkers([[558.44,129.64],[565.72,157.33],[573.12,184.77]],.52,1)
    walkers([[601.15,122.51],[608.73,151.7],[617.07,179.56]],1.69,1)
    // Along the open strips of both GWR platforms, inside the coping.
    for(const u of [-8.56,8.56]){
      const line=[32,178].map(v=>[-571.6+(u+.196*v)/Math.hypot(1,.196),(v-.196*u)/Math.hypot(1,.196)])
      const route=pavement(lane(line,0),free)
      for(let i=0;i<10;i++)person(...world(...line[0]),0,false,route,(i+.27)/10)
    }
    // The forecourt, Osney pavements, gravel walks and village lanes.
    walkers(stationDrive,3.9,2)
    streetWalkers(thomasRoads[4],2)
    walkers(castleRoads[0][0],6.36,2)
    streetWalkers(castleRoads[1],2)
    streetWalkers(marketRoads[10],1)
    for(const road of squareStreets)streetWalkers(road,1)
    for(const road of castleRoads.slice(-2))streetWalkers(road,2)
    walkers([[-559,258.45],[-535,255.35],[-505,254.2],[-465,254.1]],.44,2)
    for(const road of estateStreets)streetWalkers(road,.55)
    for(const road of [bridgeStreet,eastStreet,westStreet])streetWalkers(road,.94)
    // Keep the narrow F.B. single file.
    streetWalkers(botley,.55)
    populate([lane([[-767,297.7],[-735,296],[-710,294.8],[-700,294.4],[-699,300]],-.74)],.8,false,false)
    populate([lane([[-726,277.6],[-716.6,276.86],[-713.2,276.55],[-713,277.3],
      [-709,294.35],[-706.9,295.25],[-700.8,294.85]],0)],1.25,false,false)
    walkers([[-595.1,302.4],[-590.1,338],[-584,365.9]],3.99,1)
    walkers([[334,-575],[376,-596],[414,-623],[463,-650],[509,-676],[554,-701],[592,-720]],.48,1)
    walkers([[556,-974],[569,-940],[591,-900],[615,-860],[638,-818],[662,-778]],.52,1)
    streetWalkers(marstonLink[0],2)
    walkers([[1755,297],[1761,269],[1778,232],[1798,191],[1814,150]],2.51,1)
    for(const street of marstonWalks)streetWalkers(street,.48)
    streetWalkers(broadCarriageway,3)
    const walks=[1,-1].map(side=>lane(aldatesLine,z=>{
      if(z<=345||z>=478)return side*(z>1010?5.74-(z-1010)*.015:5.74)
      const [kerb,width]=aldatesWalk(z,side)
      return side*(kerb+.17+Math.min(1.4,width/2))
    }))
    populate(walks,2,true,true)
    sharedWalks(walks.map(walk=>[walk]),2)
    for(const road of [...grandpontRoads,...abingdonRoads,...hinkseyRoads.slice(0,6)])streetWalkers(road,1)
    walkers([[20,2259],[3,2278]],1.2,1)
    walkers([[-65,2382],[-43,2404]],1.46,1)
    walkers([[-31,2497],[-9,2542]],1.12,1)
    walkers([[90,2132],[109,2109]],.24,1)
    walkers([[226,1964],[249,1946]],.28,1)
    walkers([[317,1902.39],[401,1854.01]],.32,1)
    walkers([[587,1107],[650,1156],[718,1207],[774,1248],[849,1315]],.57,1)
    walkers(newWalk,1.06,2)
    walkers(broad,.98,3)
    walkers([[589,414],[629,412]],.61,2)
    // Buyers at the rails, leaving the cross-aisles open to walkers.
    for(const [a,b,heading] of [[-8.3,72,1.4],[-9.2,71.3,.32],[5,81,3.02],
      [43,82,.12],[55,83,.12],[54,82.7,1.65]])
      person(...world(a,b),heading-angle,false,null,0,true)
    populate(cattleWalks(),.74,false,false,true)
    populate(passages(),.84,true,false,true)
    populate(quads(),.72,true,false)
    streetWalkers(banburyNorth,.5)
    streetWalkers(banburyExtension,.86)
    streetWalkers(woodstockNorth,.45)
    for(const road of [lonsdale,portland,...centreRoads])if(road[3])streetWalkers(road,.54)
    // Quieter residential streets share the same pavement and crossing rules.
    for(const street of surveyedStreets){
      const [line,width,stone]=street,[a,b]=line[0]
      if(!stone||width<4.5||walked.has(line)||!footways.has(line)||Math.hypot(a-333,b-323)>3400)continue
      sharedWalks(footways.get(line),.52)
    }
  }
  // Walk out on one verge, turning onto the other beyond the cart
  // rounds. Find both stop lines on the actual walking route. Sandy
  // Lane also crosses the extended railway axis well away from the gate.
  const gateWalks=[]
  function crossingWalkers(){
    if(gateWalks.length){
      // Loading central Oxford must not restart a village queue.
      for(const {walkers} of gateWalks)for(const p of walkers){
        p.id=people.length
        people.push(p)
      }
      return
    }
    for(const gate of crossings){
      const verge=gate.width/2-(gate.foot ? .4 : .48)
      const points=roundPoints(crossingRoad(gate),verge,gate.foot?verge:Math.max(3.55,verge))
      const route={...path(points),free},stops=[],walkers=[]
      const reach=gate.reach+1.2
      let distance=0
      for(let i=1;i<points.length;i++){
        const [x,z]=points[i-1],[X,Z]=points[i],d=Math.hypot(X-x,Z-z)
        const [a,b]=crossingLocal(gate,x,z),[u,v]=crossingLocal(gate,X,Z)
        if(a*u<0&&Math.abs(b)<gate.width&&Math.abs(v)<gate.width)
          stops.push(distance+d*a/(a-u)-reach)
        distance+=d
      }
      // The order around the loop is fixed, so the next walker is
      // always the one ahead, even when the queue passes the route end.
      for(const stop of stops)for(let i=gate.foot?0:1;i>=0;i--){
        const start=stop-6-i*27-12*(people.length*.618034%1)
        const {x,z,heading}=route.at(start)
        person(x,z,heading,false,route)
        const p=people.at(-1)
        p.start=p.progress=start
        p.step=p.phase
        p.pace=Math.max(1.12,p.pace)
        walkers.push(p)
      }
      gateWalks.push({gate,walkers,stops,span:2*reach,length:route.length,jump:gate.jump})
    }
  }
  // The railway advances even when people are outside the camera's
  // spatial cell. Keep only distances and speeds live at that range.
  function advanceCrossingWalkers(dt){
    for(const walk of gateWalks){
      const {gate,walkers,stops,span,length}=walk
      const inside=p=>stops.some(s=>p.progress>s&&p.progress<s+span)
      if(gate.jump!==walk.jump){
        walk.jump=gate.jump
        // A timetable skip can put a train here without a warning
        // interval. Re-form an interrupted group on the approaches.
        if(gate.closed&&walkers.some(inside))for(const p of walkers){
          p.progress=p.start
          p.speed=0
        }
      }
      for(let i=0;i<walkers.length;i++){
        const p=walkers[i],next=walkers[(i+1)%walkers.length]
        let gap=(next.progress-p.progress+length)%length-1.45
        if(gate.stopping)for(const stop of stops)
          if(p.progress<=stop)gap=Math.min(gap,stop-p.progress)
        p.speed=gap<.02?0:Math.min(1,p.speed+1.3*dt,gap/p.pace*1.8)
        const d=Math.min(Math.max(0,gap),p.speed*p.pace*dt)
        p.progress=(p.progress+d)%length
        p.step+=d*Math.PI/(.57+.11*p.pace)
        // A walker past the stop line keeps going. Hold the gate open
        // until their heels clear the opposite leaf.
        if(gate.stopping&&inside(p))gate.walkBusy=true
      }
    }
  }
  // Routes advance on absolute time. Omit distant figures before
  // doing pavement, collision and formation work for their party.
  const crowdRadius=mobile?135:240
  let streets,passengers
  function population(withOxford){
    people.length=0
    if(withOxford)oxfordWalkers()
    crossingWalkers()
    // Journey uses absolute time. A walker can be skipped for the entire
    // length of a distant route, including two metres of kerb correction.
    const cell=mobile?64:128,pad=crowdRadius+2
    streets=spatialIndex(cell)
    for(const p of people){
      const {left=p.x,right=p.x,top=p.z,bottom=p.z}=p.route??{}
      streets.add(p.id,left-pad,top-pad,right+pad,bottom+pad)
    }
    streets.compact(Uint16Array)
    passengers=Array.from({length:riderCount},(_,i)=>({
      ...character(people.length+i),passenger:true
    }))
  }
  const play=matches(batches,air,elevation)
  const afloat=punts(group,batches)
  const photograph=taunt(batches,elevation,air)
  const pedestrians=crowd(group,elevation,shade,air)
  const carts=traffic(batches,elevation,pedestrians,streetClear,onFootway,localWindrush)
  population(!localWindrush)
  const passes=passing(kerb,onFootway,free,carts)
  const small={geometry:new THREE.SphereGeometry(1,6,4)}
  batches[0].small=small
  batches.push(small)
  // The curved coachwork batches take one instance per carriage.
  // The common shapes include individual parts of every figure.
  const plain=new THREE.MeshLambertMaterial(),painted=new THREE.MeshLambertMaterial({vertexColors:true})
  for(const b of batches){
    const count=b.geometry.attributes.color?8:512
    b.mesh=new THREE.InstancedMesh(b.geometry,b.geometry.attributes.color?painted:plain,count)
    b.mesh.count=0
    b.mesh.visible=false
    b.mesh.frustumCulled=false
    b.mesh.userData.level=true
    b.mesh.userData.walkers=true
    b.mesh.receiveShadow=true
    b.mesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(count*3),3)
    b.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage)
    b.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    group.add(b.mesh)
  }
  const shadows=contactShadows(128)
  function addOxfordPeople(){
    if(!localWindrush)return
    localWindrush=false
    carts.addOxfordTraffic()
    population(true)
  }
  // Like the contact shadows, the hire marker follows a rigid axle
  // without entering the street batches or the lamp shadow pass.
  const halo=new THREE.RingGeometry(0,1,36,10).rotateX(-Math.PI/2)
  const rgba=[],vertices=halo.attributes.position
  for(let i=0;i<vertices.count;i++){
    const r=Math.hypot(vertices.getX(i),vertices.getZ(i))
    rgba.push(1,.65,.18,Math.min(1,(1-r)*2))
  }
  halo.setAttribute('color',new THREE.Float32BufferAttribute(rgba,4))
  const marker=new THREE.InstancedMesh(halo,new THREE.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending
  }),1)
  marker.userData.level=true
  marker.frustumCulled=false
  marker.count=0
  marker.visible=false
  group.add(shadows,marker)
  function shade(x,y,z,w,d,yaw){
    local.makeRotationY(yaw).scale(scale.set(w,1,d)).setPosition(x,y+.029,z)
    shadows.setMatrixAt(nextInstance(shadows),local)
  }
  group.traverse(o=>o.userData.surveyed=true)
  s.add(group)
  const local=new THREE.Matrix4()
  const view=new THREE.Frustum(),projection=new THREE.Matrix4(),bounds=new THREE.Sphere(new THREE.Vector3(),1.35)
  const scale=new THREE.Vector3()
  const {damp,smoothstep,clamp}=THREE.MathUtils
  let time=0,frame=0,flyer
  function roomFor(p,x,z){
    if(flyer&&(x-flyer.x)**2+(z-flyer.z)**2<1.95**2)return false
    if(p.onPaving&&!onFootway(x,z,.1)&&!(p.passing?.road&&carts.clear(x,z,.8)))return false
    return free(x,z)&&(p.onPaving||carts.clear(x,z,0))
  }
  // Keep each companion's place along the path, even while facing back
  // the other way. In single file they follow the bend around a corner.
  const companionPoint={}
  function formation(p,state,eye,dt){
    const g=p.party
    if(!p.slot){
      const c=Math.cos(state.tangent),s=Math.sin(state.tangent)
      g.reverse=p.cos*c+p.sin*s<0?-1:1
      if(time>=g.check&&(eye.x-state.x)**2+(eye.z-state.z)**2<interactionRange**2){
        g.check=time+.19
        const x=state.x+.83*p.sin,z=state.z+.83*p.cos
        if(!roomFor(p,x-.49*c,z+.49*s)||!roomFor(p,x+.49*c,z-.49*s))g.squeeze=time+.95
      }
      g.file=damp(g.file,g.squeeze>time?1:0,g.squeeze>time?4:2,dt)
    }
    // Rotate the pair into file without collapsing the spacing mid-turn.
    const angle=.46+g.file*1.11
    const side=(p.slot===0?-1:p.slot===1?1:0)*.49*Math.cos(angle)
    const along=p.slot===0?.49*Math.sin(angle)+.45*g.file:p.slot===1?-.22*(1-g.file):-1.14+.15*g.file
    const distance=clamp(state.distance+along,0,p.route.length)
    const at=p.route.at(distance,eye,companionPoint)
    // A companion held up behind a corner needs to follow the same bend
    // as the leader. Aim at the next step instead of cutting the corner.
    if(p.lastFrame===frame-1){
      const lag=(at.x-p.lastX)*p.sin+(at.z-p.lastZ)*p.cos
      if(lag>.68){
        const step=clamp(distance-g.reverse*(lag-.5),0,p.route.length)
        p.route.at(step,eye,companionPoint)
        // A passer can split a party in file. Let the front draw the
        // passer forward while the rear catches up around the bend.
        if(lag>1.2){
          const pace=followingInFile(p)?.65:0
          const lead=leader(p)
          lead.target=Math.min(lead.target,1-(1-pace)*smoothstep(lag,1.2,2.1))
        }
      }
    }
    const c=Math.cos(at.heading),s=Math.sin(at.heading)
    const offset=side+g.file*(state.offset??0)
    const x=at.x+offset*c,z=at.z-offset*s
    p.onPaving=p.route.onFootway?.(at.x,at.z)
    p.bypass=at.bypass
    p.x=at.x;p.z=at.z
    p.clear=roomFor(p,x,z)
    if(p.clear){p.x=x;p.z=z}
    else if(Math.abs(side)>.04)g.squeeze=time+.95
  }
  function leader(p){return p.party?people[p.party.id]:p}

  function followingInFile(p){
    const g=p.party
    return g&&g.file>.5&&p.slot!==(g.reverse>0?0:g.size-1)
  }

  // Plan against the previous frame, before anyone has moved. The front
  // walker sets the queue's pace. A party has one priority at crossings.
  function pass(p,eye,walking,near,first,dt){
    const c=p.cos,s=p.sin,lead=leader(p)
    let turn=0,side=0
    if(walking&&Math.abs(eye.y-p.y-1.6)<1.1){
      const dx=eye.x-p.x,dz=eye.z-p.z,across=dx*c-dz*s,ahead=dx*s+dz*c
      const angle=Math.atan2(across,ahead)
      if(Math.abs(angle)<1.85)turn=clamp(angle,-.78,.78)*(1-smoothstep(p.distance,2,5))
      if(ahead>-.8&&ahead<2.7&&Math.abs(across)<.96){
        side=(across>.04?-1:1)*(.96-Math.abs(across))*(1-smoothstep(Math.abs(ahead),.6,2.7))
        if(p.party)p.party.squeeze=time+.8
      }
    }
    p.look=damp(p.look??0,turn,6,dt)
    if(!p.route||p.visit)return
    passes.update(p,time)
    for(let j=first;j<near.length;j++){
      const q=near[j]
      if(q.baseX-p.baseX>5)break
      if(q===p||p.party&&p.party===q.party)continue
      const dx=q.baseX-p.baseX,dz=q.baseZ-p.baseZ
      if(dx*dx+dz*dz>25||Math.abs(q.y-p.y)>.6)continue
      const across=dx*c-dz*s,ahead=dx*s+dz*c
      const alignment=s*q.sin+c*q.cos
      if(p.party&&Math.abs(across)<1.6&&ahead> -1.2&&ahead<4.5)p.party.squeeze=time+.95
      if(ahead<-.8)continue
      const room=p.umbrella&&q.umbrella&&air.wetness.value?1.3:.86
      if(q.route&&Math.abs(alignment)>.72&&Math.abs(across)<room)
        passes.begin(p,q,ahead,across,alignment<0,room,time)
      if(p.passing?.other===q||q.passing?.other===p)continue
      if(q.route&&alignment>.72&&Math.abs(across)<room){
        // Someone can merge between companions. Only the front member
        // paces the file, or the rear member can stop the entire queue.
        if(followingInFile(p))continue
        // Converging paths can put each walker ahead on the other's
        // heading. Agree on a single order along their shared direction.
        const gapAlong=(ahead+dx*q.sin+dz*q.cos)/2
        if(gapAlong>.04||Math.abs(gapAlong)<=.04&&lead.id>leader(q).id){
          const pace=leader(q).speed*q.motion
          // Match pace before reaching the person in front. Vary the
          // following distance so a slow walker doesn't form a tight file.
          const gap=2.2+1.1*(lead.id*.618034%1)
          lead.target=Math.min(lead.target,clamp((pace+1.15*(ahead-gap))/lead.pace,0,1))
        }
        continue
      }
      if(q.route&&Math.abs(alignment)<=.72){
        const vx=q.sin*q.motion-s*p.motion,vz=q.cos*q.motion-c*p.motion
        const t=clamp(-(vx*dx+vz*dz)/(.001+vx*vx+vz*vz),0,1.9)
        if((dx+t*vx)**2+(dz+t*vz)**2<room**2&&lead.id>leader(q).id&&ahead>.4&&q.motion>.1)
          lead.target=Math.min(lead.target,smoothstep(t,.67,1.7))
        if(ahead>1.1)continue
      }
      if(Math.abs(across)>=room)continue
      // Approach on the same hand for both directions. A walker already
      // well to one side of a stationary obstacle stays on that side.
      const opposed=q.route&&alignment<-.72
      if(!q.route){
        // A stallholder can stand hard against the counter. Check the
        // far shoulder too, so the chosen gap actually leads past them.
        const lateral=(q.x-p.x)*c-(q.z-p.z)*s
        for(const sign of across>0?[-1,1]:[1,-1]){
          const shift=lateral+sign*room
          if(!roomFor(p,q.x+sign*c*room,q.z-sign*s*room)||!roomFor(p,p.x+c*shift,p.z-s*shift))continue
          const d=shift*(1-smoothstep(Math.abs(ahead),.92,3.6))
          if(Math.abs(d)>Math.abs(side))side=d
          break
        }
        continue
      }
      const direction=opposed?1:Math.abs(across)<.16?(lead.id>leader(q).id?1:-1):Math.sign(-across)
      const space=(room-Math.abs(across))*.63
      const shift=direction*space*(1-smoothstep(Math.abs(ahead),.92,3.6))
      if(Math.abs(shift)>Math.abs(side))side=shift
    }
    if(p.passing)side=p.passing.shift
    if(!p.onPaving)side=carts.sidestep(p)||side
    if(flyer){
      const dx=flyer.x-p.baseX,dz=flyer.z-p.baseZ
      const ahead=dx*s+dz*c,across=dx*c-dz*s
      if(ahead> -1.9&&ahead<5&&Math.abs(across)<2.35){
        if(p.party)p.party.squeeze=time+.95
        p.passSide??=across>.05?-1:1
        const clearance=2.22+across*p.passSide
        side=p.passSide*Math.max(0,clearance)*(1-smoothstep(Math.abs(ahead),1.85,5))
        if(ahead>0&&Math.abs(across)<1.95&&!roomFor(p,p.x+side*c,p.z-side*s))
          lead.target=Math.min(lead.target,smoothstep(ahead,2.3,3.35))
      }else p.passSide=null
    }else p.passSide=null
    p.shift=damp(p.shift??0,side,5,dt)
    // Use the available margin instead of flipping the avoidance vector
    // when a proposed step would land in a shop or over the kerb.
    for(let d=p.shift;Math.abs(d)>.012;d*=.5){
      const x=p.x+c*d,z=p.z-s*d
      if(roomFor(p,x,z)){p.x=x;p.z=z;p.clear=true;break}
    }
  }

  // Carry the actual positions forward. Bound every step (including
  // collision corrections), so an abrupt change of target can't teleport
  // a walker past a companion, round a corner or through a waiting crowd.
  function move(p,x,z,clear=false){
    const dx=x-p.baseX,dz=z-p.baseZ,d=Math.hypot(dx,dz)
    if(d>p.limit){
      clear=false
      x=p.baseX+dx*p.limit/d
      z=p.baseZ+dz*p.limit/d
    }
    if(clear&&p.onPaving||roomFor(p,x,z)){p.x=x;p.z=z;return true}
    return false
  }
  const detours=[.48,-.48,.98,-.98,1.48,-1.48]
  function separate(near,dt){
    for(const p of near)if(p.route&&!p.visit){
      p.goalX=p.x;p.goalZ=p.z
      p.limit=p.tracked?dt*(leader(p).pace+.55):Infinity
      if(!p.tracked||!p.onPaving&&leader(p).speed<.45){
        const gap=carts.besideTeam(p)
        if(gap&&move(p,...gap))continue
      }
      // A shop return or rail can occupy the whole walkable strip.
      // Wait on the flags until there is also room past the obstruction.
      if(p.tracked&&p.bypass&&onFootway(p.baseX,p.baseZ)&&
        (!carts.clear(p.x,p.z,2.5)||!carts.clear(p.x+1.5*p.sin,p.z+1.5*p.cos,2.5))){
        leader(p).target=0
        p.x=p.baseX;p.z=p.baseZ
        continue
      }
      // The route may have rejoined the flags while the walker is
      // still crossing the side street. Let them take that last step.
      if(p.tracked&&p.onPaving&&!onFootway(p.baseX,p.baseZ,.1))p.onPaving=false
      if(!move(p,p.x,p.z,p.clear)&&p.tracked){
        p.x=p.baseX;p.z=p.baseZ
        // Slide round obstructions in the direction of travel. At a
        // pinch point use the kerb if there is no clear step on a flag.
        const a=Math.atan2(p.goalX-p.x,p.goalZ-p.z)
        const step=t=>move(p,p.baseX+p.limit*Math.sin(a+t),p.baseZ+p.limit*Math.cos(a+t))
        const clearStep=t=>roomFor(p,p.baseX+.46*Math.sin(a+t),p.baseZ+.46*Math.cos(a+t))&&step(t)
        if(!detours.some(clearStep)&&!detours.some(step)&&carts.clear(p.baseX,p.baseZ,1.7)){
          p.onPaving=false
          if(!step(0))detours.some(step)
        }
      }
    }
    // A few local constraint passes propagate stops down a queue. Choose
    // the same yielding party even when two people trade places in x.
    for(let iteration=0;iteration<3;iteration++)for(let i=1;i<near.length;i++){
      const p=near[i]
      for(let j=i-1;j>=0;j--){
        const q=near[j]
        if(p.baseX-q.baseX>2.5)break
        if(Math.abs(p.y-q.y)>.6||!p.route&&!q.route)continue
        const dx=p.x-q.x,dz=p.z-q.z,d2=dx*dx+dz*dz
        if(d2>=1.45**2)continue
        // Keep unrelated walkers apart along the line of travel, while
        // retaining shoulder clearance for passing and companions.
        const alignment=p.sin*q.sin+p.cos*q.cos
        const file=p.route&&q.route&&alignment>.72&&leader(p)!==leader(q)
        const lateral=Math.abs(dx*p.cos-dz*p.sin)
        const clearance=file?1.45-.67*smoothstep(lateral,.2,.75):alignment<-.72?.67:.78
        const d=Math.sqrt(d2),gap=clearance-d
        if(gap<=0)continue
        const x=d?dx/d:p.cos,z=d?dz/d:-p.sin
        const following=alignment>.72
        const yieldP=following?x*p.sin+z*p.cos<0:leader(p).id>leader(q).id
        const moveP=p.route&&!p.visit,moveQ=q.route&&!q.visit
        let a=!moveP?0:!moveQ?1:yieldP?.85:.15
        if(a&&!move(p,p.x+a*x*gap,p.z+a*z*gap))a=0
        if(moveQ&&a<1&&!move(q,q.x-(1-a)*x*gap,q.z-(1-a)*z*gap)&&moveP)
          move(p,p.x+(1-a)*x*gap,p.z+(1-a)*z*gap)
      }
    }
    for(const p of near)if(p.route&&!p.visit){
      const lead=leader(p)
      const lag=(p.goalX-p.x)*p.sin+(p.goalZ-p.z)*p.cos
      if(lag>.16){
        const slack=followingInFile(p)?1.35:0
        lead.target=Math.min(lead.target,1-smoothstep(lag-slack,.16,.65))
      }
      p.lastX=p.x;p.lastZ=p.z;p.lastFrame=frame
    }
  }
  // Kerb yielding and birds both need nearby positions, including walkers
  // behind the camera. Keep these independent of visibility and audio.
  // Keep the full approach to shop doors (48 m) in the phone's local
  // simulation. Beyond it walkers still follow the timed pavement route.
  const interactionRange=mobile?52:90
  const crossing=[],near=[],localPeople=[],litWalkers=[],litRiders=[],unlitRiders=[]
  const journeyPoint={},crossingPoint={}
  const candidates=[],origin=new THREE.Vector3()
  let streetCell,afterDark,refreshAt=0
  const withinLamp=lamp=>lamp.distanceToSquared(bounds.center)<144
  const litRoute=lamp=>lamp.distanceToSquared(bounds.center)<19**2
  // Project the side planes onto the ground by combining each with an
  // opposing top or bottom plane. Both pass through the eye. A convex
  // combination keeps the same conservative radius for a whole party.
  const left=new THREE.Vector3(),right=new THREE.Vector3()
  function groundPlane(out,side){
    const a=view.planes[side].normal
    for(let i=2;i<4;i++){
      const b=view.planes[i].normal
      if(a.y*b.y<0)return out.lerpVectors(a,b,a.y/(a.y-b.y))
    }
    return a.y===0?out.copy(a):out.set(0,0,0)
  }
  const byX=(a,b)=>a.baseX-b.baseX||a.id-b.id
  function disturbance(x,y,z){
    for(let i=0;i<crossing.length;i++){
      const p=crossing[i]
      if(p.gait>.1&&(x-p.x)**2+(y-p.y)**2+(z-p.z)**2<2.3**2)return true
    }
    return carts.disturbance(x,y,z)
  }
  function crowded(x,z){
    return localPeople.some(p=>(x-p.x)**2+(z-p.z)**2<1.88**2)
  }
  // Movement and yielding run independently of the visible character poses.
  const beyondInteraction=(_,d2)=>d2>(interactionRange+6)**2
  function walk(dt,eye,walking,outsideCrowd){
    destinations.update(time,dt,eye,near,air.wetness.value,flyer)
    crossing.length=near.length=localPeople.length=0
    time+=dt
    frame++
    // A street can extend miles beyond the camera. During a sweep keep
    // only parties that can return within two seconds, allowing another
    // eight metres for the observer. A jump immediately rebuilds the list.
    const cell=streets.at(eye.x,eye.z),night=!!air.night.value
    const refresh=cell!==streetCell||afterDark!==night||time>=refreshAt||origin.distanceToSquared(eye)>8**2
    if(refresh&&eye.y<=260){
      streetCell=cell
      afterDark=night
      origin.copy(eye)
      refreshAt=time+2
      candidates.length=0
    }
    const nearby=refresh?cell??[]:candidates
    // The street index retains insertion order. Companions follow their
    // leader in the same cell, so only one party's route point is live.
    let partyState
    for(let i=0;eye.y<=260&&i<nearby.length;i++){
      const p=people[nearby[i]]
      if(!p.slot)partyState=null
      const lead=leader(p)
      if(refresh){
        if(p.progress===undefined&&night&&(p.market?p.id%5!==0:p.route&&lead.id*17%29<12))continue
        if(!p.route&&(p.x-eye.x)**2+(p.z-eye.z)**2>(crowdRadius+8)**2)continue
        candidates.push(p.id)
      }
      let state=p
      if(p.progress!==undefined){
        state=p.route.at(p.progress,crossingPoint)
        state.phase=p.step
        state.gait=1
      }else if(p.visit){
        state=p.visit.state
        if(!state)continue
      }else if(p.slot)state=partyState
      else if(p.route){
        const target=p.passing&&p.target===1?1+.25/p.pace:p.target
        if(p.yielding)p.speed=0
        else if(p.speed!==target)p.speed=damp(p.speed,target,target<p.speed?8:3,dt)
        // Queueing slows travel, never the clock for a stopped turn.
        if(p.motion!==0)p.delay+=(1-p.speed)*dt
        p.target=1
        state=journey(p,time-p.delay,eye,journeyPoint,outsideCrowd??beyondInteraction)
        if(refresh&&!state&&p.speed===1&&!p.passing&&
          (eye.x-journeyPoint.x)**2+(eye.z-journeyPoint.z)**2>(crowdRadius+10+2*p.pace)**2){
          candidates.pop()
          if(p.party)i+=p.party.size-1
          continue
        }
        if(p.party)partyState=state
      }
      p.yielding=false
      if(!state)continue
      const d2=(eye.x-state.x)**2+(eye.z-state.z)**2
      if(d2>crowdRadius**2)continue
      p.x=state.x;p.z=state.z;p.heading=state.heading
      p.sin=Math.sin(p.heading);p.cos=Math.cos(p.heading)
      p.motion=p.route?lead.pace*state.gait:0
      p.gait=lead.speed*(state.gait??0)
      p.step=(state.phase??0)+p.slot*1.73
      if(!p.slot&&d2<interactionRange**2)p.onPaving=state.onPaving??p.route?.onFootway?.(p.x,p.z)
      p.bypass=state.bypass
      p.clear=state.clear&&!flyer
      if(p.party)formation(p,state,eye,dt)
      // A pass can end before taking this step. Recheck a road excursion
      // under the new rules even if this point passed the formation test.
      if(p.passing?.road)p.clear=false
      if(p.visit)p.y=state.y
      else if(p.route||p.y===undefined){
        p.groundX=p.x;p.groundZ=p.z
        p.y=elevation(p.x,p.z)
      }
      bounds.center.set(p.x,p.y+.94,p.z)
      p.distance=eye.distanceTo(bounds.center)
      if(p.distance>crowdRadius)continue
      if(p.progress===undefined&&p.distance<interactionRange){
        p.tracked=p.lastFrame===frame-1
        p.baseX=p.tracked?p.lastX:p.x
        p.baseZ=p.tracked?p.lastZ:p.z
        near.push(p)
      }
      else {p.look=0;p.shift=0;p.passing=null}
      localPeople.push(p)
    }
    if(outsideCrowd){
      play(time,eye,view,shade)
      afloat(time,eye,view)
    }
    photograph(time,dt,eye,outsideCrowd?view:null,near,shade)
    // Sweep the five-metre neighbourhood, even at the busy covered market.
    near.sort(byX)
    let first=0
    for(const p of near){
      while(p.baseX-near[first].baseX>5)first++
      pass(p,eye,walking,near,first,dt)
    }
    separate(near,dt)
    for(const p of localPeople){
      if(p.route&&!p.visit&&p.distance<interactionRange){
        if(p.x!==p.groundX||p.z!==p.groundZ)p.y=elevation(p.x,p.z)
        crossing.push(p)
      }
    }
  }
  function meetTraffic(eye,frustum,street,lamps,casters,hidden,smallRadius){
    carts.select(eye,crossing,frustum,street,lamps,casters,hidden,smallRadius)
    for(const p of crossing)if(p.yielding&&p.party)leader(p).yielding=true
    return crossing
  }
  function animate(dt,camera,lamps,street,walking,riders,hidden,pixels,aircraft){
    flyer=aircraft&&aircraft.y-elevation(aircraft.x,aircraft.z)<4.6?aircraft:null
    const casters=[]
    litWalkers.length=0
    const eye=camera.position
    camera.updateMatrixWorld()
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    groundPlane(left,0)
    groundPlane(right,1)
    const altitude=eye.y-elevation(eye.x,eye.z)
    // Test the uncorrected route once per party, before surveying any
    // paving. Leave room for kerb shifts, companions and umbrellas. People
    // behind the eye can still yield to traffic and cast lamp shadows.
    function outsideCrowd(at,d2){
      if(d2>(crowdRadius+1)**2)return true
      const close=d2<(interactionRange+6)**2
      if(close&&altitude<interactionRange-8)return false
      const dx=at.x-eye.x,dz=at.z-eye.z
      if(!close&&!lamps.length&&(dx*left.x+dz*left.z< -7||dx*right.x+dz*right.z< -7))return true
      bounds.center.set(at.x,elevation(at.x,at.z)+.94,at.z)
      bounds.radius=7
      const range=d2+(bounds.center.y-eye.y)**2
      if(range>(crowdRadius+7)**2)return true
      if(range<(interactionRange+6)**2)return false
      if(lamps.length&&lamps.some(litRoute))return false
      return !view.intersectsSphere(bounds)||hidden&&hidden(bounds)
    }
    // Use the coarser smooth sphere only for parts under three pixels
    // across. Include perspective stretch at the sides of a wide view.
    const focal=.5*pixels*camera.projectionMatrix.elements[5]
    const m=camera.matrixWorldInverse.elements
    function smallRadius({center,radius},distance){
      const depth=Math.max(0,-m[2]*center.x-m[6]*center.y-m[10]*center.z-m[14]-radius)
      return 1.5*depth*depth/(focal*(distance+radius))
    }
    shadows.count=0
    for(const {mesh} of batches)mesh.count=0
    walk(dt,eye,walking,outsideCrowd)
    pedestrians.begin(frame,time,dt,camera,focal)
    marker.count=0
    const pickup=carts.cabs.vehicle.body
    if(pickup&&!carts.cabs.riding&&(pickup.x-eye.x)**2+(pickup.z-eye.z)**2<140**2){
      const {x,y,z,heading,grade}=carts.cabs.pose()
      local.makeRotationY(heading).multiply(root.makeRotationX(-grade)).scale(scale.set(1.85,1,2.6))
      local.setPosition(x+.47*Math.sin(heading),y+.065+.47*Math.sin(grade),z+.47*Math.cos(heading))
      marker.setMatrixAt(0,local)
      marker.instanceMatrix.needsUpdate=true
      marker.count=1
      marker.material.opacity=.37+.16*Math.sin(time*3.7)
    }
    marker.visible=marker.count>0
    for(const p of localPeople){
      pedestrians.track(p)
      if(p.distance<31&&street){
        const beat=Math.floor(2*p.cycle)
        street.person(p,p.distance,p.weight>.35&&p.lastBeat!==undefined&&beat!==p.lastBeat)
        p.lastBeat=beat
      }
      bounds.center.set(p.x,p.y+.94,p.z)
      bounds.radius=p.umbrella&&air.wetness.value?1.65:1.35
      const casting=lamps.some(withinLamp)
      if(casting)casters.push(bounds.center.clone())
      else if(!view.intersectsSphere(bounds)||hidden&&hidden(bounds))continue
      if(casting)litWalkers.push(p)
      else pedestrians.pose(p)
    }
    // Lit walkers and lit vehicles occupy one contiguous shadow range.
    pedestrians.casters(true)
    for(const p of litWalkers)pedestrians.pose(p)
    litRiders.length=unlitRiders.length=0
    for(let i=0;i<riders.length;i++){
      const rider=riders[i]
      if(rider.hidden)continue
      const p=passengers[i]
      bounds.center.set(rider.x,rider.y+.94,rider.z)
      bounds.radius=1.35
      const distance=eye.distanceTo(bounds.center)
      if(distance>crowdRadius)continue
      if(distance<31&&street){
        const beat=Math.floor(rider.step/Math.PI)
        p.talking=rider.sit>.9
        p.x=rider.x;p.y=rider.y;p.z=rider.z
        street.person(p,distance,rider.gait>.35&&p.lastBeat!==undefined&&beat!==p.lastBeat,!rider.outside)
        p.lastBeat=beat
      }
      const casting=lamps.some(withinLamp)
      if(casting)casters.push(bounds.center.clone())
      else if(!view.intersectsSphere(bounds)||hidden&&hidden(bounds))continue
      p.rider=rider
      const list=casting||!lamps.length?litRiders:unlitRiders
      list.push(p)
    }
    meetTraffic(eye,view,street,lamps,casters,hidden,smallRadius)
    advancePeople(0)
    return casters
  }
  // Keep the street instances at the front of each batch. Between street
  // ticks replace only the moving vehicles and occupants, from the same
  // simulation step as the camera. No second set of draw calls is needed.
  let streetShadows=0
  function advancePeople(seconds){
    const reuse=seconds>0
    pedestrians.transport(seconds)
    for(const b of batches){
      if(reuse)b.mesh.count=b.street
      else b.street=b.mesh.count
    }
    if(reuse)shadows.count=streetShadows
    else streetShadows=shadows.count
    for(const p of litRiders)pedestrians.passenger(p)
    carts.render(true,shade,reuse)
    if(!reuse){
      for(const {mesh} of batches)mesh.userData.shadowEnd=mesh.count
      pedestrians.casters(false)
    }
    carts.render(false,shade,reuse)
    for(const p of unlitRiders)pedestrians.passenger(p)
    for(const show of occupations)show(pedestrians,shade)
    pedestrians.finish(reuse)
    for(const {mesh,street} of batches){
      mesh.visible=mesh.count>0
      const start=reuse?street:0
      if(mesh.count<=start)continue
      for(const attribute of [mesh.instanceMatrix,mesh.instanceColor]){
        attribute.clearUpdateRanges()
        attribute.addUpdateRange(start*attribute.itemSize,(mesh.count-start)*attribute.itemSize)
        attribute.needsUpdate=true
      }
    }
    shadows.visible=shadows.count>0
    const start=reuse?streetShadows:0
    if(shadows.count>start){
      shadows.instanceMatrix.clearUpdateRanges()
      shadows.instanceMatrix.addUpdateRange(start*16,16*(shadows.count-start))
      shadows.instanceMatrix.needsUpdate=true
    }
  }
  const walkingRoutes=()=>new Set(people.map(p=>p.route).filter(Boolean))
  return {animate,walk,meetTraffic,interactionRange,occupations,patron:pedestrians.patron,advancePeople,advanceCrossingWalkers,carts,disturbance,crowded,addDoors,walkingRoutes,addOxfordPeople}
}
