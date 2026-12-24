import {streetPoses} from './streetPoses.js'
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
import {footmesh} from './footmesh.js'
import {encounters,rendezvous,meetingStep} from './encounters.js'
import {errands,routine,stationFlow} from './errands.js'
import {anticipate,stride,rememberStride,streetPlanner} from './steering.js'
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
import {catteWalk,radcliffeRoads} from '../survey/radcliffeSurvey.js'
import {banburyNorth} from '../survey/manorRoads.js'
import {banburyExtension,lonsdale,portland} from '../survey/summertown.js'
import {woodstockNorth} from '../districts/north/summertownWest.js'
import {centreRoads} from '../districts/north/summertownCentre.js'
import {gilesRoads} from '../survey/gilesSurvey.js'
import {stalls,shopDepth} from '../districts/central/marketPlan.js'
import {marketRoads,marketAngle,marketGrid,aisles} from '../survey/marketSurvey.js'
import {northRoads,broadCarriageway,castleRoads} from '../survey/castleSurvey.js'
import {thomasRoads} from '../survey/thomasSurvey.js'
import {botleyWalk,stationDrive} from '../survey/canalSurvey.js'
import {world,angle,aldatesLine,broad,newWalk,aldatesWalk} from '../survey/southRoads.js'
import {streets as surveyedStreets} from '../survey/plan.js'
import {crossingRoad,lane,path,pavement,journey,roundPoints,streetJourneys} from './routes.js'
import * as THREE from 'three'

// Figures face +z in local space. Each shape is a single draw across the district.
export function life(s,elevation,free,streetClear,air,footways,onFootway,kerb,localWindrush=false,doors=buildingDoors(s)) {
  const mesh=footmesh(streetClear,onFootway,elevation)
  let planner
  const destinations=visits(free,elevation,air)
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
    const child=party&&slot===party.size-1&&!scholar&&party.id%5===2
    if(child){actor.scale*=.77;actor.build*=.94}
    // Keep the same fields on leaders, companions and solo walkers as
    // they enter the crowd, start a stride and move out of sight again.
    const {lady,style,phase,build,scale}=actor
    people.push({id,seed,lady,scholar,style,phase,build,scale,
      x,z,heading,route,pace,wait,offset,market,vendor,child,umbrella:umbrella&&!slot,casework:casework&&!child,
      party,slot,delay:0,speed:1,target:1,yielding:false,talking:!route,
      y:undefined,sin:0,cos:0,distance:Infinity,groundX:undefined,groundZ:undefined,
      motion:undefined,gait:undefined,step:undefined,along:undefined,direction:undefined,
      onPaving:undefined,bypass:undefined,clear:undefined,focused:false,tracked:false,
      baseX:x,baseZ:z,reach:0,goalX:x,goalZ:z,lastX:undefined,lastZ:undefined,lastFrame:undefined,
      passing:null,meeting:null,waitFor:null,friend:null,speaking:false,socialLook:0,
      clip:undefined,length:undefined,poseFrame:undefined,poseX:undefined,poseZ:undefined,poseYaw:undefined,
      facing:undefined,cycle:undefined,turning:undefined,rate:undefined,weight:undefined,vx:undefined,vz:undefined})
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
  let trips,dispatch
  function streetWalkers([line],count){
    walked.add(line)
    const sides=footways.get(line)
    for(const paths of sides)populate(paths,count/paths.length,true,true,'street')
    sharedWalks(sides,count)
  }
  function sharedWalks(sides,count){
    for(const {points,across} of streetJourneys(sides,count,carts.walkable,onFootway)){
      const route=pavement(points,free,onFootway,kerb)
      route.roadPreferred=!across
      const place=(people.length*.75487766)%1
      person(...points[0],0,false,route,place)
    }
  }
  function populate(paths,count,paved,groups,kind){
    const market=kind==='shopping'
    for(const [index,points] of paths.entries()){
      const route=pavement(points,free,paved?onFootway:undefined,kerb)
      route.street=kind==='street'
      if(route.span<9)continue
      if(kind)trips.add(route,points,kind)
      const n=Math.max(1,Math.round(route.span*count/24))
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
    const bays=[...stalls()]
    for(const [row,x] of aisles.entries()){
      for(const d of [-1,1]){
        const bank=bays.filter(b=>b.x===x&&b.d===d)
        for(const z of [-39,-25,-18,4,15,23]){
          // Keep the vendor behind the case, clear of the door swing
          // and of party walls between neighbouring shops.
          const bay=bank.reduce((a,b)=>Math.abs(z-b.z)<Math.abs(z-a.z)?b:a)
          const reach=shopDepth(x,d)<1.8?.87:1.37
          inMarket(x+(2.5+reach)*d,bay.z,-d*Math.PI/2,true)
          if((row+z)%3===0)inMarket(x+1.31*d,z,d*Math.PI/2)
        }
      }
    }
    for(const i of [0,2,3,4,5,6,8])streetWalkers(marketRoads[i],i===0||i===2?5:3)
    // Small conversations at opposite sides of Carfax and Broad Street.
    for(const [a,b,h] of [[321.5,308,1.02],[350.6,310.7,.88],[396.6,74.6,1.8],[304.24,220,.6]]){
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
    const catte=radcliffeRoads[0][0]
    const west=lane(catte,-4.14).slice(0,catte.findIndex(([,b])=>b>=117))
    populate([lane(catte,4.14),[...west,...lane(catteWalk,0)]],3,true,true)
    walkers(radcliffeRoads[3][0],1.29,2)
    walkers(radcliffeRoads[12][0],.53,2)
    walkers(radcliffeRoads[13][0],.66,2)
    walkers([[558.44,129.64],[565.72,157.33],[573.12,184.77]],.52,1)
    walkers(catte.slice(-5),1.69,1)
    // Along the open strips of both GWR platforms, inside the coping.
    for(const u of [-8.56,8.56]){
      const line=[32,178].map(v=>[-571.6+(u+.196*v)/Math.hypot(1,.196),(v-.196*u)/Math.hypot(1,.196)])
      const route=pavement(lane(line,0),free)
      for(let i=0;i<10;i++)person(...world(...line[0]),0,false,route,(i+.27)/10)
    }
    // The forecourt, Osney pavements, gravel walks and village lanes.
    populate([lane(stationDrive,3.9),lane(stationDrive,-3.9)],2,false,true,'station')
    streetWalkers(thomasRoads[4],2)
    walkers(castleRoads[0][0],6.36,2)
    streetWalkers(castleRoads[1],2)
    streetWalkers(marketRoads[10],1)
    for(const road of squareStreets)streetWalkers(road,1)
    for(const road of castleRoads.slice(-2))streetWalkers(road,2)
    // The retaining wall is less than a metre south of the walk at
    // the station. Use the surveyed bend, leaving room to pass in file.
    walkers([[-559,258.45],...botleyWalk.slice(0,-1)],.24,2)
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
    populate(walks,2,true,true,'street')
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
    populate(cattleWalks(),.74,false,false,'shopping')
    populate(passages(),.84,true,false,'shopping')
    populate(quads(),.72,true,false,'college')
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
  function advanceCrossingWalkers(dt,clock){
    dispatch?.(clock,time)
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
    if(withOxford){
      trips=errands(mesh,free,onFootway,kerb)
      oxfordWalkers()
      trips.assign(people)
      trips=null
      // Station hotel on the north side of Park End Street. Alternate
      // the short forecourt walk and the longer trip east to Rewley Road.
      const parkEnd=footways.get(thomasRoads[4][0])[1][0].slice().reverse()
      const [hx,hz]=world(-320,239.5)
      const hotel=parkEnd.findIndex(([x,z])=>(x-hx)**2+(z-hz)**2<6**2)
      const arrivals=[]
      for(const side of [-1,1]){
        const points=lane(stationDrive.slice(0,9),side*3.9).reverse()
        if(side<0&&hotel>0)points.push(...parkEnd.slice(0,hotel+1))
        const route=pavement(points,free,onFootway,kerb)
        for(let i=0;i<6;i++){
          person(...points[0],0,false,route)
          const p=people.at(-1)
          p.purpose='arrival'
          p.duration=2*((route.length-2)/p.pace+.8+p.wait)
          arrivals.push(p)
        }
      }
      dispatch=stationFlow(arrivals)
      // Linger just inside the surveyed lodges, leaving the gate walk open.
      const gates=quads()
      for(const i of [3,4,5,6,7]){
        const gate=gates[i],at=path(gate).at(7)
        for(const side of [-1.24,1.24]){
          const x=at.x+side*Math.cos(at.heading),z=at.z-side*Math.sin(at.heading)
          if(!streetClear(x,z)||!streetClear(x+.24,z)||!streetClear(x-.24,z))continue
          person(x,z,at.heading+Math.PI+Math.sign(side)*.6)
          const p=people.at(-1)
          p.porter=true;p.talking=false
          break
        }
      }
    }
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
  const passes=passing(kerb,onFootway,free,carts,air,elevation)
  const small={geometry:new THREE.SphereGeometry(1,6,4)}
  batches[0].small=small
  batches.push(small)
  // The curved coachwork batches take one instance per carriage.
  // The common shapes include individual parts of every figure.
  const plain=new THREE.MeshLambertMaterial(),painted=new THREE.MeshLambertMaterial({vertexColors:true})
  for(const b of batches){
    const count=b.geometry.attributes.color?8:512
    b.mesh=new THREE.InstancedMesh(b.geometry,b.material??(b.geometry.attributes.color?painted:plain),count)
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
    poses.reset()
    planner?.dispose()
    planner=null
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
    const wander=p.child?.19*(1-g.file)*Math.sin(time*1.43+p.phase):0
    const side=(p.slot===0?-1:p.slot===1?1:0)*.49*Math.cos(angle)+wander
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
    if(walking&&p.distance<6&&Math.abs(eye.y-p.y-1.6)<1.1){
      const dx=eye.x-p.x,dz=eye.z-p.z,across=dx*c-dz*s,ahead=dx*s+dz*c
      const angle=Math.atan2(across,ahead)
      if(Math.abs(angle)<1.85)turn=clamp(angle,-.78,.78)*(1-smoothstep(p.distance,2,5))
      if(ahead>-.8&&ahead<2.7&&Math.abs(across)<.96){
        side=(across>.04?-1:1)*(.96-Math.abs(across))*(1-smoothstep(Math.abs(ahead),.6,2.7))
        if(p.party)p.party.squeeze=time+.8
      }
    }
    if(p.focused&&p.route&&!p.visit){
      if(!planner)anticipate(p,near,first,time,roomFor,air.wetness.value)
      if(!air.wetness.value)rendezvous(p,near,first,time,mesh,carts)
      encounters(p,near,first,time,dt,lead,air,carts.quiet)
      if(p.waitFor){
        if(p.waitFor.meeting&&!p.waitFor.meeting.returning&&time<p.chatUntil)p.target=0
        else p.waitFor=null
      }
    }
    p.look=damp(p.look??0,turn+(p.focused?p.attention??0:0),6,dt)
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
      if(p.onPaving&&ahead>.35&&ahead<4.5&&Math.abs(across)<1.05&&
        (!q.route||alignment<-.72||p.pace>q.motion*leader(q).speed+.12))p.crowdedUntil=time+2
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
    if(p.focused&&Math.abs(side)<Math.abs(p.foresee))side=p.foresee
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
    // Turn onto a passing line over several strides, including the
    // return to the pavement once the other walker is behind.
    const rate=dt*Math.min(1.05,.8*lead.pace)
    p.shift??=0
    p.shift+=clamp((side-p.shift)*(1-Math.exp(-4*dt)),-rate,rate)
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
    const dx=x-p.baseX,dz=z-p.baseZ,d2=dx*dx+dz*dz
    if(d2>p.limit*p.limit){
      const d=Math.sqrt(d2)
      clear=false
      x=p.baseX+dx*p.limit/d
      z=p.baseZ+dz*p.limit/d
    }
    if(clear&&p.onPaving||roomFor(p,x,z)){p.x=x;p.z=z;return true}
    return false
  }
  const detours=[.48,-.48,.98,-.98,1.48,-1.48]
  // A waiting horse can cover the next route point while its driver
  // waits for this very walker. Search from the actual feet, including
  // steps sideways or back, for a way to rejoin beyond the obstruction.
  function wayRound(p,near){
    const {baseX:x,baseZ:z,sin:s,cos:c}=p
    const others=near.filter(q=>q!==p&&Math.abs(q.y-p.y)<.6&&
      (q.baseX-x)**2+(q.baseZ-z)**2<36)
    const reach=p.blockedAttempts>1?15:10
    const root={x,z,i:0,j:0,cost:0,height:elevation(x,z)}
    const queue=[root],cells=new Map([[0,root]])
    // A diagonal between two open cells can still cut the corner of
    // a cab or shop. Check the stride before committing to that detour.
    function clearStep(from,a,b){
      for(let k=1;k<4;k++){
        const u=from.x+(a-from.x)*k/4,v=from.z+(b-from.z)*k/4
        if(!free(u,v)||!carts.clear(u,v,0))return false
      }
      return true
    }
    let best,score=Infinity
    for(let n=0;n<queue.length;n++){
      const from=queue[n]
      for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
        const i=from.i+u,j=from.j+v,key=i*32+j
        if(i< -reach/2||i>reach||Math.abs(j)>reach)continue
        const travel=from.cost+(u&&v?1.41:1)
        if(cells.has(key)){
          const q=cells.get(key)
          if(q&&Math.abs(from.height-q.height)<=.24&&travel+q.penalty<q.cost&&clearStep(from,q.x,q.z)){
            q.cost=travel+q.penalty;q.from=from
            queue.push(q)
          }
          continue
        }
        const a=x+.32*(i*s+j*c),b=z+.32*(i*c-j*s)
        if(!free(a,b)||!carts.clear(a,b,0)){cells.set(key,null);continue}
        const height=elevation(a,b)
        if(Math.abs(height-from.height)>.24||!clearStep(from,a,b))continue
        if(others.some(q=>(q.baseX-a)**2+(q.baseZ-b)**2<.7**2))continue
        const paved=onFootway(a,b,.1)
        const penalty=p.onPaving&&!paved?1:0,cost=travel+penalty
        const next={x:a,z:b,i,j,from,cost,penalty,height}
        cells.set(key,next)
        queue.push(next)
      }
    }
    for(const q of cells.values()){
      if(!q)continue
      // If the horse spans the entire way ahead, first clear its path.
      const retreat=q.i<4
      if(retreat&&(Math.abs(q.j)<4||!onFootway(q.x,q.z,.1)&&reach===10))continue
      const side=(q.x-p.goalX)*c-(q.z-p.goalZ)*s
      let reunion=0
      if(p.party)for(const peer of others)if(peer.party===p.party)
        reunion+=Math.max(0,Math.hypot(q.x-peer.baseX,q.z-peer.baseZ)-1.7)
      const rank=q.cost-2*q.i+2*Math.abs(side)+2*reunion+(retreat?25:onFootway(q.x,q.z,.1)?0:3)
      if(rank<score){score=rank;best=q}
    }
    if(!best)return
    const steps=[]
    for(let q=best;q.from;q=q.from)steps.push(q)
    return steps
  }
  function rejoin(p,near){
    if(!p.tracked||p.motion<.1||p.speaking||time<p.browseUntil||p.anchorX===undefined||(p.baseX-p.anchorX)**2+(p.baseZ-p.anchorZ)**2>.65**2){
      p.anchorX=p.baseX;p.anchorZ=p.baseZ;p.since=time;p.blockedAttempts=0
      if(!p.tracked||p.motion<.1||p.speaking||time<p.browseUntil)p.steps=null
    }
    if(!p.steps&&time-p.since>2.5){
      p.blockedAttempts=(p.blockedAttempts??0)+1
      p.since=time
      p.steps=wayRound(p,near)
      if(p.steps)p.until=time+5
    }
    if(!p.steps)return false
    const q=p.steps.at(-1)
    if(!q||time>p.until||!carts.clear(q.x,q.z,0)){
      p.steps=null
      return false
    }
    const paving=p.onPaving
    p.onPaving=false
    if(!move(p,q.x,q.z)){p.steps=null;p.onPaving=paving;return false}
    p.onPaving=onFootway(p.x,p.z,.1)
    if((p.x-q.x)**2+(p.z-q.z)**2<.09**2)p.steps.pop()
    return true
  }
  const pairs=[]
  function separate(near,dt){
    for(const p of near)if(p.route&&!p.visit){
      if(p.meeting)meetingStep(p,time)
      p.goalX=p.x;p.goalZ=p.z
      const lead=leader(p)
      const spread=p.slot&&lead.tracked?Math.hypot(p.baseX-lead.baseX,p.baseZ-lead.baseZ):0
      const catchUp=smoothstep(spread,1.9,3.15)
      if(catchUp&&lead.onPaving&&p.onPaving){
        lead.target=Math.min(lead.target,1-.68*catchUp)
        p.party.squeeze=time+.75
      }
      p.limit=p.tracked?dt*(p.meeting?p.pace:lead.pace+.55+.37*catchUp):Infinity
      if(!p.meeting&&rejoin(p,near))continue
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
    for(const p of near){
      const moving=p.route&&!p.visit
      if(moving)stride(p,dt,move)
      // Include the current pose even for a visitor off the route.
      p.reach=Math.max(moving?p.limit:0,Math.abs(p.x-p.baseX)+Math.abs(p.z-p.baseZ))
    }
    // A few local constraint passes propagate stops down a queue. Choose
    // the same yielding party even when two people trade places in x.
    // The sorted bases, heights and step limits stay fixed for all
    // three sweeps. Exclude pairs whose reachable discs cannot meet.
    pairs.length=0
    for(let i=1;i<near.length;i++){
      const p=near[i]
      for(let j=i-1;j>=0;j--){
        const q=near[j],dx=p.baseX-q.baseX
        if(dx>2.5)break
        if(Math.abs(p.y-q.y)>.6||!p.route&&!q.route)continue
        const dz=p.baseZ-q.baseZ
        const reach=1.45+p.reach+q.reach
        if(dx*dx+dz*dz<=reach*reach)pairs.push(p,q)
      }
    }
    for(let iteration=0;iteration<3;iteration++){
      for(let i=0;i<pairs.length;i+=2){
        const p=pairs[i],q=pairs[i+1]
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
    pairs.length=0
    for(const p of near)if(p.route&&!p.visit){
      const lead=leader(p)
      const lag=(p.goalX-p.x)*p.sin+(p.goalZ-p.z)*p.cos
      if(p.steps&&lag<0)lead.target=1
      if(p.meeting||p.waitFor)lead.target=0
      if(lag>.16){
        const slack=followingInFile(p)?1.35:0
        lead.target=Math.min(lead.target,1-smoothstep(lag-slack,.16,.65))
      }
      rememberStride(p,dt)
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
  const byX=(a,b)=>a.baseX-b.baseX||a.id-b.id
  // The longest prediction looks nine metres ahead. Register each
  // person on both edges of a 20 m strip so the nearest edge covers
  // every possible encounter, preserving the global x and ID order.
  const bands=new Map(),pool=[]
  function interactions(eye,walking,dt){
    for(const band of bands.values()){
      band.people.length=band.first=0
      pool.push(band)
    }
    bands.clear()
    for(const p of near){
      const strip=Math.floor(p.baseZ/20)
      for(let i=strip;i<=strip+1;i++){
        let band=bands.get(i)
        if(!band){
          band=pool.pop()??{people:[],first:0}
          bands.set(i,band)
        }
        band.people.push(p)
      }
    }
    for(const p of near){
      const band=bands.get(Math.round(p.baseZ/20))
      while(p.baseX-band.people[band.first].baseX>9)band.first++
      pass(p,eye,walking,band.people,band.first,dt)
    }
  }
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
      if(p.purpose==='arrival'&&(p.release===undefined||time<p.release||time-p.delay>=p.release+p.duration))continue
      const lead=leader(p)
      if(refresh){
        routine(p,air.daypart.value)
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
        const desired=p.passing&&p.target===1?1+.25/p.pace:p.target*(p.urgency??1)
        const target=time<p.cruiseUntil?Math.min(desired,p.cruise):desired
        if(p.yielding)p.speed=0
        else if(p.speed!==target)p.speed=damp(p.speed,target,target<p.speed?8:3,dt)
        // Queueing slows travel, never the clock for a stopped turn.
        if(p.motion!==0)p.delay+=(1-p.speed)*dt
        p.target=1
        state=journey(p,time-p.delay-(p.release??0),eye,journeyPoint,outsideCrowd??beyondInteraction)
        if(refresh&&!state&&Math.abs(p.speed-(p.urgency??1))<.001&&!p.passing&&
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
      if(p.route?.onFootway&&!p.slot&&!p.visit&&d2<52**2){
        p.along=state.distance
        p.direction=Math.cos(state.heading-state.tangent)<0?-1:1
      }
      p.sin=Math.sin(p.heading);p.cos=Math.cos(p.heading)
      if(p.party&&!p.slot)p.party.speed=p.speed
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
        p.focused=p.distance<40
        if(!p.focused){
          p.speaking=false;p.socialLook=0;p.friend=null;p.waitFor=null
        }
        p.tracked=p.lastFrame===frame-1
        p.baseX=p.tracked?p.lastX:p.x
        p.baseZ=p.tracked?p.lastZ:p.z
        if(p.route&&!p.visit)passes.roadWalk(p,state,time,dt)
        near.push(p)
      }
      else {p.look=0;p.shift=0;p.passing=p.meeting=p.waitFor=p.friend=null;p.speaking=false;p.socialLook=0}
      localPeople.push(p)
    }
    planner?.(localPeople,people,time,air.wetness.value,interactionRange,roomFor)
    photograph.step(time,dt,eye,near)
    near.sort(byX)
    interactions(eye,walking,dt)
    separate(near,dt)
    for(const p of localPeople){
      if(p.route&&!p.visit&&p.distance<interactionRange){
        if(p.x!==p.groundX||p.z!==p.groundZ)p.y=elevation(p.x,p.z)
        crossing.push(p)
      }
    }
  }
  function meetTraffic(eye){
    carts.interact(eye,crossing)
    for(const p of crossing)if(p.yielding&&p.party)leader(p).yielding=true
    return crossing
  }
  // Solve routes, visits and collisions without touching the renderer's
  // instance counts, shadow ranges, poses or audio queues.
  const poses=streetPoses()
  let presentation=0,interval=0
  const outsideCrowd=(_,d2)=>d2>(crowdRadius+1)**2
  function simulate(dt,eye,walking,aircraft){
    flyer=aircraft&&aircraft.y-elevation(aircraft.x,aircraft.z)<4.6?aircraft:null
    interval=dt
    planner??=streetPlanner()
    walk(dt,eye,walking,outsideCrowd)
    meetTraffic(eye)
    poses.publish(localPeople)
  }
  function animate(dt,camera,lamps,street,riders,hidden,pixels,alpha){
    const casters=[]
    litWalkers.length=0
    const eye=camera.position
    camera.updateMatrixWorld()
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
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
    const displayTime=time-(1-alpha)*interval
    play(displayTime,eye,view,shade)
    afloat(displayTime,eye,view)
    photograph.render(view,shade)
    pedestrians.begin(++presentation,displayTime,dt,camera,focal)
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
    for(const p of poses.sample(alpha,eye)){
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
    carts.select(eye,view,street,lamps,casters,hidden,smallRadius,alpha)
    advancePeople(0)
    return casters
  }
  // Keep the street instances at the front of each batch. Between street
  // ticks replace only the moving vehicles and occupants, from the same
  // simulation step as the camera. No second set of draw calls is needed.
  let streetShadows=0
  function advancePeople(seconds,alpha){
    const reuse=seconds>0
    pedestrians.transport(seconds)
    for(const b of batches){
      if(reuse)b.mesh.count=b.street
      else b.street=b.mesh.count
    }
    if(reuse)shadows.count=streetShadows
    else streetShadows=shadows.count
    for(const p of litRiders)pedestrians.passenger(p)
    carts.render(true,shade,reuse,alpha)
    if(!reuse){
      for(const {mesh} of batches)mesh.userData.shadowEnd=mesh.count
      pedestrians.casters(false)
    }
    carts.render(false,shade,reuse,alpha)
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
  return {simulate,animate,walk,meetTraffic,interactionRange,occupations,patron:pedestrians.patron,advancePeople,advanceCrossingWalkers,carts,disturbance,crowded,addDoors,walkingRoutes,addOxfordPeople}
}
