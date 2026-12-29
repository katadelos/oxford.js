import {profile} from '../profile.js'
import {streetPoses} from '../../activity/streetPoses.js'
import {character,childStyle,civilian,vendor as shopkeeper} from '../../activity/people/palette.js'
import {porterPositions} from '../../activity/quads.js'
import {footmesh} from '../../activity/footmesh.js'
import {errands,routine,stationFlow} from '../../activity/errands.js'
import {streetMotion} from '../../activity/steering.js'
import {compileWalks} from '../../activity/walks.js'
import {visits} from '../../activity/visits.js'
import {crossings,crossingLocal} from '../../rail/crossings.js'
import {stalls,shopDepth} from '../../districts/central/marketPlan.js'
import {marketAngle,marketGrid,aisles} from '../../survey/marketSurvey.js'
import {stationDrive} from '../../survey/canalSurvey.js'
import {world,angle} from '../../survey/southRoads.js'
import {crossingRoad,lane,path,roundPoints} from '../../activity/routes.js'
import {MathUtils,Vector3} from 'three'

// The browser can rank trajectories in a worker. JavaScriptCore uses the
// same snapshots synchronously, without allocating any browser objects.
export function pedestrians({elevation,unoccupied,ground,air,footways,onFootway,kerb,index,
    carts,doors=[],photograph,plan,poses=streetPoses(),limits=profile}){
  const {crowdRadius,interactionRange}=limits
  if(!import.meta.prebuilt)
    index.walks??=compileWalks({index,footways,pavement:onFootway},{streetClear:ground,elevation,blocks:index.blocks})
  const space=index.space
  const streetClear=(x,z)=>(!space||space(x,z))&&ground(x,z)
  const free=(x,z)=>(!space||space(x,z))&&unoccupied(x,z)
  const mesh=footmesh(streetClear,onFootway,elevation,index,index.blocks)
  const trips=errands(index.walks,doors,onFootway,streetClear,air)
  let planner
  const destinations=visits(free,elevation,air)
  function removeDoors(entries){
    destinations.remove(entries)
    trips.remove(entries)
  }
  function addDoors(entries){
    destinations.add(entries)
    trips.add(entries)
    // A streamed door adds a destination. Only physical page arrivals
    // change the walkable surface, via index.revision in footmesh.
    if(!import.meta.prebuilt)mesh.clear()
  }
  destinations.add(doors)
  const people=[]
  function person(x,z,heading,vendor=false,route=null,market=false,party=null){
    const actor=character(people.length,vendor?shopkeeper:civilian)
    const {id,seed,scholar}=actor
    const casework=!vendor&&!scholar&&(seed>>8&3)===0
    const pace=.78+.075*((seed>>>16)%13),wait=1.5+.42*(id*13%6)
    if(party&&id===party.id)party.pace=pace
    const umbrella=route&&!market&&!casework&&(seed>>14&3)!==0
    const slot=party?id-party.id:0
    const child=party&&slot===party.size-1&&!scholar&&party.id%5===2
    if(child){actor.scale*=.77;actor.build*=.94;actor.style=childStyle(actor.style)}
    // Give leaders, companions and solo walkers the same journey fields.
    // The renderer keeps its own animation state in streetPoses.
    const {lady,style,phase,build,scale}=actor
    people.push({id,slot,party,lastFrame:undefined,purpose:undefined,progress:undefined,visit:null,
      seed,lady,scholar,style,phase,build,scale,
      x,z,heading,route,pace,wait,market,vendor,child,umbrella:umbrella&&!slot,casework:casework&&!child,
      speed:1,target:1,yielding:false,talking:!route,
      y:undefined,sin:0,cos:0,distance:Infinity,groundX:undefined,groundZ:undefined,
      motion:undefined,gait:0,step:phase,along:0,direction:1,
      onPaving:undefined,focused:false,tracked:false,
      baseX:x,baseZ:z,goalX:x,goalZ:z,lastX:undefined,lastZ:undefined,
      passing:null,meeting:null,waitFor:null,friend:null,speaking:false,socialLook:0,
      cells:undefined,seenAt:undefined,inStreet:undefined,daypart:undefined,intent:undefined,urgency:undefined,
      departures:undefined,restUntil:undefined,arrivals:undefined,call:undefined,
      nextSight:undefined,lookAhead:undefined,look:undefined,cruise:undefined,
      nextPlan:undefined,motionPlan:undefined,escape:undefined,vxLast:undefined,vzLast:undefined,
      counter:undefined,porter:undefined,arrival:undefined,release:undefined,finished:undefined})
    return people.at(-1)
  }
  // Only the local crowd needs steering and encounter state. Add it once,
  // in a consistent order, whether the first encounter is a cab, a friend
  // or a shop door. Otherwise every combination gives a different layout.
  function enterStreet(p){
    p.neighbours=p.first=p.teams=p.crossing=undefined
    p.approachX=p.approachZ=p.approachSpeed=p.approachPace=undefined
    p.trafficPace=p.trafficLook=p.travelHeading=p.localFrame=p.plannedRoute=undefined
    p.aimX=p.aimZ=p.walkSpeed=p.progressInFile=p.inFile=undefined
    p.stepX=p.stepY=p.stepZ=p.fraction=p.limitBy=p.braking=p.aside=undefined
    p.progressAt=p.anchorX=p.anchorZ=p.stuck=p.checkDetour=p.offerAgain=undefined
    p.blockedAttempts=p.emergencyStops=p.checkUntil=undefined
    p.roadOffset=p.vergeX=p.vergeZ=p.vergeUntil=p.vergeCheck=p.kerbCheck=undefined
    p.planAt=p.windowLook=p.lastDoor=p.trips=p.browseUntil=p.nextBrowse=p.browsed=undefined
    p.noticeAt=p.interest=p.attention=p.pause=p.gatherStart=p.gatherUntil=undefined
  }
  function inMarket(x,z,heading,vendor=false){
    const p=person(...world(...marketGrid(x,z)),heading-marketAngle-angle,vendor,null,true)
    p.counter=true
  }
  let dispatch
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
    // Small conversations at opposite sides of Carfax and Broad Street.
    for(const [a,b,h] of [[321.5,308,1.02],[350.6,310.7,.88],[396.6,74.6,1.8],[304.24,220,.6]]){
      const [x,z]=world(a,b)
      person(x,z,h)
      person(x+1.28*Math.sin(h),z+1.28*Math.cos(h),h+Math.PI)
    }
    // Buyers at the rails, leaving the cross-aisles open to walkers.
    for(const [a,b,heading] of [[-8.3,72,1.4],[-9.2,71.3,.32],[5,81,3.02],
      [43,82,.12],[55,83,.12],[54,82.7,1.65]])
      person(...world(a,b),heading-angle,false,null,true)
  }
  // Walk out on one verge, turning onto the other beyond the cart
  // rounds. Find both stop lines on the actual walking route. Sandy
  // Lane also crosses the extended railway axis well away from the gate.
  const gateWalks=[]
  function crossingWalkers(){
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
  const streets=new Map(),travellers=[],cell=128
  let cohort=0
  const cellKey=(x,z)=>Math.floor(x/cell)+Math.floor(z/cell)*65536
  function locateParty(p){
    const pad=crowdRadius+8
    const {left=p.x,right=p.x,top=p.z,bottom=p.z}=p.route??{}
    // Each journey occupies its rectangle once. Remove it in place and
    // append the new booking last, preserving the encounter order.
    let cells=p.cells
    if(cells){
      for(let j=cells.top;j<=cells.bottom;j++)for(let i=cells.left;i<=cells.right;i++){
        const q=streets.get(i+j*65536)
        q.splice(q.indexOf(p.id),1)
      }
    }else p.cells=cells={}
    cells.left=Math.floor((left-pad)/cell);cells.right=Math.floor((right+pad)/cell)
    cells.top=Math.floor((top-pad)/cell);cells.bottom=Math.floor((bottom+pad)/cell)
    for(let j=cells.top;j<=cells.bottom;j++)for(let i=cells.left;i<=cells.right;i++){
      const k=i+j*65536
      let q=streets.get(k)
      if(!q)streets.set(k,q=[])
      q.push(p.id)
    }
  }
  function populate(){
    oxfordWalkers()
    trips.populate(people,person)
    // Station hotel on the north side of Park End Street. Alternate
    // the short forecourt walk and the longer trip east to Rewley Road.
    const arrivals=[]
    for(const side of [-1,1]){
      const start=lane(stationDrive,side*3.9)[8]
      const route=trips.arrival(start,side<0?world(-320,239.5):world(-454,247.1))
      if(!route)continue
      for(let i=0;i<6;i++){
        person(...start,0,false,route)
        const p=people.at(-1)
        p.purpose='arrival';p.arrival=route
        arrivals.push(p)
      }
    }
    dispatch=stationFlow(arrivals,carts.stationArrival)
    const porters=import.meta.prebuilt?index.porters:porterPositions(streetClear)
    for(const [x,z,heading] of porters){
      const p=person(x,z,heading)
      p.porter=true;p.talking=false
    }
    crossingWalkers()
    for(const p of people)if(!p.slot){
      locateParty(p)
      if(p.route&&p.progress===undefined)travellers.push(p)
    }
  }
  populate()
  const {smoothstep,clamp}=MathUtils
  let time=0,frame=0,flyer
  const solver=streetMotion({free,onFootway,kerb,elevation,mesh,carts,air,people})
  const crossing=[],near=[],localPeople=[]
  const crossingPoint={}
  const candidates=[],origin=new Vector3(),centre=new Vector3()
  let streetCell,afterDark,refreshAt=0
  function leader(p){return p.slot?people[p.party.id]:p}
  function interactions(eye,walking,dt){
    solver.step(near,time,dt,eye,walking,flyer,planner,frame)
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
  const at={},goal={},distant=[]
  let nextCruise=0
  function setOut(p){
    if(p.purpose==='arrival'&&p.route!==p.arrival&&p.lastFrame!==frame-1){
      p.route.release()
      p.finished=true;p.route=p.arrival;locateParty(p)
      return
    }
    const route=trips.depart(p)
    if(!route)return
    for(let k=0;k<(p.party?.size??1);k++){
      const q=people[p.id+k]
      q.route=route;q.along=0;q.restUntil=0;q.call=null
      q.nextPlan=q.nextSight=time;q.passing=q.escape=null
    }
    locateParty(p)
  }
  function destination(p,now){
    if(p.restUntil){
      if(now>=p.restUntil)setOut(p)
      return
    }
    if(p.route.length-p.along>.48||p.meeting||p.visit)return
    const end=p.route.at(p.route.length,at)
    if((end.x-p.x)**2+(end.z-p.z)**2>1.35**2)return
    // Leave the throat of a passage or a junction promptly. Longer pauses
    // belong at actual calls on the frontage or inside the quad.
    p.restUntil=now+(p.route.door||p.route.destination==='college'?p.wait:.15)
    p.arrivals=(p.arrivals??0)+1
  }
  // Outside the visible district, advance one cohort at a time. A
  // destination still changes the next trip and the neighbourhood index.
  // Bring the same journey up to the present before anyone comes into view.
  function travel(p){
    if(p.visit||p.finished||p.purpose==='arrival'&&!(time>=p.release))return
    const start=p.seenAt??p.release??0
    if(start>=time)return
    const speed=p.pace*(p.urgency??1)
    let t=start
    if(p.restUntil){
      t=p.restUntil
      if(time>=t)setOut(p)
    }
    if(!p.finished&&!p.restUntil){
      const arrival=t+(p.route.length-p.along)/speed
      p.along=Math.min(p.route.length,p.along+speed*(time-t))
      if(time>=arrival){
        p.restUntil=arrival+(p.route.door||p.route.destination==='college'?p.wait:.15)
        if(time>=p.restUntil){
          const depart=p.restUntil
          setOut(p)
          if(!p.finished)p.along=Math.min(p.route.length,(time-depart)*speed)
        }
      }
    }
    p.seenAt=time
  }
  function place(p,lead,eye){
    const route=p.route
    const d=lead.along
    route.at(d,at)
    const file=p.party&&at.left<.52
    if(file)p.party.file=1
    const behind=p.party?(file?.92*p.slot:p.slot===2?.92:0):0
    const bias=p.party?file?0:[-.41,.41,0][p.slot]:Math.min(.63,at.right*(.23+.38*(p.id*.618034%1)))
    p.along=Math.max(0,d-behind)
    if(behind)route.at(p.along,at)
    // The broad phase includes whole journeys. A walker outside the
    // circle even after the lateral shift needs no paving or wall query.
    // Keep exact placement near the end for the next departure.
    if(route.length-p.along>.48&&(at.x-eye.x)**2+(at.z-eye.z)**2>(crowdRadius+.63)**2)return false
    const x=at.x+bias*Math.cos(at.heading),z=at.z-bias*Math.sin(at.heading)
    const open=streetClear(x,z)&&(!onFootway(at.x,at.z)||onFootway(x,z,.12))
    p.x=open?x:at.x;p.z=open?z:at.z
    p.heading=at.heading;p.step=p.phase+p.along*Math.PI/.65
    p.nextPlan=p.nextSight=time
    p.passing=p.escape=p.motionPlan=null
    p.vxLast=p.vzLast=undefined
    p.speed=p.gait=1
    return true
  }
  function aim(p,lead){
    const {route}=p
    // A pedestrian can take the inside of a return and cross the next
    // opening well before reaching the corner of the route spine.
    route.at(p.along+2.5,goal)
    if(route.length-p.along>2.5&&(goal.x-p.x)**2+(goal.z-p.z)**2<.47**2){
      p.along+=2.5
      route.at(p.along+2.5,goal)
    }
    const width=goal.right
    const offset=p.party?0:Math.min(.63,width*(.23+.38*(p.id*.618034%1)))
    const x=goal.x+offset*Math.cos(goal.heading),z=goal.z-offset*Math.sin(goal.heading)
    if(offset&&streetClear(x,z)&&(!onFootway(goal.x,goal.z)||onFootway(x,z,.12))){
      p.goalX=x;p.goalZ=z
    }else{p.goalX=goal.x;p.goalZ=goal.z}
    // Look only as far as the next visible corner. Recheck after a few
    // steps, or immediately when the destination or street changes.
    if(!p.tracked||!(time<p.nextSight)){
      p.nextSight=time+.21
      p.lookAhead=2.5
      for(let d=2;d>=.5;d-=.5){
        const u=p.x+(p.goalX-p.x)*d/2.5,v=p.z+(p.goalZ-p.z)*d/2.5
        if(!streetClear(u,v))p.lookAhead=d
      }
    }
    if(p.lookAhead<2.5){
      route.at(p.along+p.lookAhead,goal)
      p.goalX=goal.x;p.goalZ=goal.z
    }
    const dx=p.goalX-p.x,dz=p.goalZ-p.z
    if(dx*dx+dz*dz>.04)p.heading=Math.atan2(dx,dz)
    p.motion=lead.restUntil?0:lead.pace*(lead.urgency??1)*(.84+.16*smoothstep(width,.18,.65))
    p.direction=1
  }
  // Coarser movement follows the same itinerary, starting at the last
  // physical step. Crossing the local radius never resets someone's feet.
  function cruise(p,dt){
    const lead=leader(p)
    p.motion=lead.restUntil?0:lead.pace*(lead.urgency??1)
    const pace=p.motion*(p.cruise??1)
    const separation=p.slot?(lead.along-p.along-(p.slot===1?.92*p.party.file:.95)):0
    const speed=clamp(pace+separation*.65,0,lead.pace+.45)
    const d=Math.min(p.route.length,p.along+speed*dt)
    p.route.at(d,at)
    let offset=p.party?(1-p.party.file)*[-.41,.41,0][p.slot]:Math.min(.63,at.right*(.23+.38*(p.id*.618034%1)))
    if(offset&&!streetClear(at.x+offset*Math.cos(at.heading),at.z-offset*Math.sin(at.heading)))offset=0
    const x=at.x+offset*Math.cos(at.heading),z=at.z-offset*Math.sin(at.heading)
    const dx=x-p.x,dz=z-p.z,length=Math.hypot(dx,dz),t=length?Math.min(1,(speed+.25)*dt/length):0
    p.x+=dx*t;p.z+=dz*t
    p.along=d;p.speed=p.gait=speed/lead.pace
    p.vxLast=dt?dx*t/dt:0;p.vzLast=dt?dz*t/dt:0
    if(length>.0001)p.heading=Math.atan2(dx,dz)
    p.lastFrame=frame
    p.step+=length*t*Math.PI/.65
    p.look=0
    distant.push(p)
  }
  function following(){
    if(time<nextCruise)return
    nextCruise=time+.32
    distant.sort((a,b)=>a.x-b.x)
    for(let i=0;i<distant.length;i++){
      const p=distant[i]
      p.cruise=1
      if(p.distance>200)continue
      for(let j=i-1;j>=0;j--){
        const q=distant[j],x=p.x-q.x,z=p.z-q.z
        if(x>2.35)break
        if(p.party&&q.party===p.party||Math.abs(z)>2.35||Math.abs(p.y-q.y)>.55||
          p.sin*q.sin+p.cos*q.cos<.84||Math.abs(x*p.cos-z*p.sin)>.75)continue
        const gap=x*p.sin+z*p.cos
        const rear=gap>0?q:p
        rear.cruise=Math.min(rear.cruise,.52+.22*Math.abs(gap))
      }
    }
  }
  function walk(dt,eye,walking){
    destinations.update(time,dt,eye,near,air.wetness.value,flyer)
    crossing.length=near.length=localPeople.length=distant.length=0
    time+=dt
    frame++
    for(let i=cohort;i<travellers.length;i+=60){
      const p=travellers[i]
      if(p.lastFrame===frame-1)continue
      routine(p,air.daypart.value)
      travel(p)
    }
    cohort=(cohort+1)%60
    const cell=streets.get(cellKey(eye.x,eye.z)),night=!!air.night.value
    if(cell!==streetCell||afterDark!==night||time>=refreshAt||origin.distanceToSquared(eye)>8**2){
      streetCell=cell;afterDark=night;origin.copy(eye);refreshAt=time+1
      candidates.length=0
      for(const id of cell??[]){
        const p=people[id]
        if(p.progress===undefined&&night&&(p.market?p.id%5!==0:p.route&&p.id*17%29<12))continue
        routine(p,air.daypart.value)
        for(let j=0;j<(p.party?.size??1);j++)candidates.push(people[id+j])
      }
    }
    for(let i=0;eye.y<=260&&i<candidates.length;i++){
      const p=candidates[i],lead=leader(p)
      if(p.purpose==='arrival'&&(p.release===undefined||time<p.release||p.finished))continue
      p.tracked=p.lastFrame===frame-1
      if(p.progress!==undefined){
        const q=p.route.at(p.progress,crossingPoint)
        p.x=q.x;p.z=q.z;p.heading=q.heading;p.gait=p.speed;p.motion=p.pace
      }else if(p.visit){
        const q=p.visit.state
        if(!q)continue
        p.x=q.x;p.z=q.z;p.y=q.y;p.heading=q.heading;p.step=q.phase??p.step;p.gait=q.gait;p.motion=p.pace*q.gait
        p.lastFrame=frame
      }else if(p.route){
        if(!p.tracked){
          if(!p.slot)travel(p)
          if(p.finished)continue
          if(!place(p,lead,eye))continue
        }
        if(!p.slot)destination(p,time)
        if(p.finished)continue
        p.seenAt=time
      }
      if((p.x-eye.x)**2+(p.z-eye.z)**2>crowdRadius**2)continue
      if(!p.visit&&(p.x!==p.groundX||p.z!==p.groundZ)){
        p.groundX=p.x;p.groundZ=p.z;p.y=elevation(p.x,p.z)
      }
      centre.set(p.x,p.y+.94,p.z)
      p.distance=eye.distanceTo(centre)
      if(p.distance>crowdRadius)continue
      if(p.progress===undefined){
        p.focused=p.distance<40
        if(!p.focused){
          p.speaking=false;p.socialLook=0;p.friend=p.waitFor=null
        }
        if(p.distance<interactionRange||p.inStreet===frame-1&&p.distance<interactionRange+3||
           p.party&&lead.distance<interactionRange+4){
          if(p.inStreet===undefined)enterStreet(p)
          if(p.route&&!p.visit)aim(p,lead)
          p.baseX=p.x;p.baseZ=p.z
          p.onPaving=!!onFootway(p.x,p.z)
          if(p.inStreet!==frame-1)p.tracked=false
          near.push(p)
        }else if(p.route&&!p.visit)cruise(p,dt)
      }
      p.sin=Math.sin(p.heading);p.cos=Math.cos(p.heading)
      localPeople.push(p)
    }
    following()
    photograph?.step(time,dt,eye,near)
    interactions(eye,walking,dt)
    for(const p of near)if(p.route&&!p.visit){
      if(!p.meeting)p.along=p.route.project(p.x,p.z,p.along)
      p.step+=Math.hypot(p.x-p.baseX,p.z-p.baseZ)*Math.PI/(.57+.11*p.pace)
      if(p.x!==p.groundX||p.z!==p.groundZ){
        p.groundX=p.x;p.groundZ=p.z;p.y=elevation(p.x,p.z)
      }
      crossing.push(p)
    }
  }
  function meetTraffic(){
    carts.publish(crossing)
    return crossing
  }
  // Solve routes, visits and collisions without touching the renderer's
  // instance counts, shadow ranges, poses or audio queues.
  let interval=0
  function simulate(dt,eye,walking,aircraft){
    flyer=aircraft&&aircraft.y-elevation(aircraft.x,aircraft.z)<4.6?aircraft:null
    interval=dt
    if(plan)planner??=plan()
    walk(dt,eye,walking)
    meetTraffic(eye)
    poses.publish(localPeople)
  }
  function walkingRoutes(){
    // Audit every public link once, including those nobody initially chose.
    const routes=new Set(people.filter(p=>p.progress!==undefined).map(p=>p.route))
    for(const a of trips?.nodes??[])for(const {to:b,d} of a.edges)
      if(a.id<b.id&&d>=.01)routes.add(path([[a.x,a.z],[b.x,b.z]]))
    return routes
  }
  const observe=()=>({near,mesh,time})
  return {simulate,observe,people,walk,trips,meetTraffic,interactionRange,advanceCrossingWalkers,
    carts,disturbance,crowded,addDoors,removeDoors,walkingRoutes,sample:poses.sample,
    get time(){return time},get interval(){return interval}}
}
