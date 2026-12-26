import {clearOfCab} from '../src/activity/vehicleSpacing.js'
import {flow} from './oxflow.js'
import {trackStride,plantFoot} from '../src/activity/people/crowd.js'
import {buildingDoors} from '../src/activity/doors.js'
import {gatekeeper} from '../src/rail/gatekeeper.js'
import {crossings} from '../src/rail/crossings.js'

// Wait for a metre of net movement. A horse repeatedly backing and
// advancing by a few centimetres is still holding up the street.
function progress(grid,limit,inspect){
  const actors=new Map()
  let peak=0
  function sample(actor,x,z,time,dt){
    const id=actor.driver?.id??actor.id
    let a=actors.get(id)
    if(!a){
      a={id,x,z,since:time,last:time,worst:0,moved:0}
      actors.set(id,a)
    }
    const continuous=time-a.last<=dt+.00001
    if(!continuous||(x-a.x)**2+(z-a.z)**2>=1){
      if(continuous)a.moved++
      a.x=x;a.z=z;a.since=time
    }
    a.last=time
    const wait=time-a.since
    if(wait>=15&&wait>a.worst){
      if(a.event?.start!==a.since){
        a.event={id,at:grid(x,z).map(Math.round),start:a.since,route:actor.name,
          ...inspect?.(actor),party:actor.party?.id,passing:actor.passing?.other?.id,yieldTo:actor.yieldTo?.driver.id}
      }
      a.worst=wait
    }
    return wait>=15
  }
  function count(n){peak=Math.max(peak,n)}
  function result(){
    const all=[...actors.values()],long=all.filter(a=>a.event).sort((a,b)=>b.worst-a.worst)
    return {seen:all.length,moving:all.filter(a=>a.moved).length,peakHeld:peak,
      held:long.length,longest:long.slice(0,limit).map(a=>({...a.event,
        start:+a.event.start.toFixed(2),seconds:+a.worst.toFixed(2)}))}
  }
  return {sample,count,result}
}

// Sample the same root motion and planted soles as the renderer. Count
// time, not frames, so the fractions are comparable at different steps.
function behaviour(plot,pavement){
  let roadWalk=0,crowded=0
  let moving=0,sideways=0,abrupt=0,close=0,observed=0,split=0,companions=0
  let planted=0,slip=0,unexplainedStops=0
  const seen=new Set()
  const activities=()=>{
    const counts={replans:0,emergencyStops:0,avoidReversals:0,destinations:0,connected:0,meetings:0,arrivals:0,greetings:0,conversations:0,browsed:0,visits:0,children:0}
    for(const p of seen){
      if(p.route.destination)counts.connected++
      counts.replans+=p.replans??0
      counts.emergencyStops+=p.emergencyStops??0
      counts.avoidReversals+=p.avoidReversals??0
      counts.destinations+=p.arrivals??0
      if(p.release!==undefined)counts.arrivals++
      if(p.child)counts.children++
      counts.meetings+=p.meetings??0
      counts.visits+=p.trips??0
      counts.browsed+=p.browsed??0
      counts.greetings+=p.greetings??0
      counts.conversations+=p.conversations??0
    }
    return counts
  }
  function sample(crowd,i,dt,time){
    for(const p of crowd)if(p.party&&!p.slot)p.party.observed=p
    for(let j=0;j<crowd.length;j++){
      const p=crowd[j]
      seen.add(p)
      if(p.distance>40)continue
      const previous=p.facing
      trackStride(p,i,dt)
      const c=Math.cos(p.facing),s=Math.sin(p.facing)
      if(!p.tracked)continue
      const sharp=Math.cos(p.facing-previous)<Math.cos(2.8*dt)
      plot?.sample(p,dt,sharp)
      observed+=dt
      const leader=p.party?.observed
      if(leader&&leader!==p){
        companions+=dt
        if((p.x-leader.x)**2+(p.z-leader.z)**2>3**2)split+=dt
      }
      let contact=false
      for(let k=j-1;k>=0;k--){
        const q=crowd[k]
        if(p.baseX-q.baseX>2)break
        if(Math.abs(q.y-p.y)>=.6)continue
        const dist=(p.x-q.x)**2+(p.z-q.z)**2
        if(dist<.56**2)contact=true
        if(dist<1.3**2&&q.tracked&&q.distance<=40&&(!p.party||q.party!==p.party)&&
          pavement(q.x,q.z)&&pavement(p.x,p.z)){
          if(p.crowdedFrame!==i)crowded+=dt
          if(q.crowdedFrame!==i)crowded+=dt
          p.crowdedFrame=q.crowdedFrame=i
        }
      }
      if(contact)close+=dt
      const speed2=p.vx*p.vx+p.vz*p.vz
      // Flag stops for inspection, excluding planned rests and obvious
      // yields. A nearby actor can still be a legitimate reason to stop.
      if(speed2<.01&&p.motion>.5&&!p.visit&&!p.yielding&&!p.speaking&&
        !p.meeting&&!p.waitFor&&!(time<p.browseUntil)){
        if(p.stillFrame!==i-1)p.still=0
        p.stillFrame=i
        p.still+=dt
        if(p.still>=2&&p.still-dt<2)unexplainedStops++
      }
      if(speed2<.25)continue
      moving+=dt
      if(p.roadOffset&&!pavement(p.x,p.z))roadWalk+=dt
      if(Math.abs(p.vx*c-p.vz*s)>.45)sideways+=dt
      if(sharp)abrupt+=dt
      if(p.turning||p.weight<.8)continue
      p.feet??=[{},{}]
      for(let j=0;j<2;j++){
        const f=plantFoot(p,j,p.weight,c,s,i)
        if(f.phase>.5)continue
        planted+=dt
        if(Math.abs(f.dx*c-f.dz*s)>.105*p.scale*p.build||Math.abs(f.dx*s+f.dz*c)>.105*p.scale)slip+=dt
      }
    }
  }
  const pct=(n,d)=>d?+(100*n/d).toFixed(2):null
  return {sample,result:()=>({...activities(),unexplainedStops,roadWalkPct:pct(roadWalk,moving),crowdedPavementPct:pct(crowded,observed),
    sidewaysPct:pct(sideways,moving),sharpTurnPct:pct(abrupt,moving),
    closePairPct:pct(close,observed),separatedPct:pct(split,companions),footLockExceededPct:pct(slip,planted)})}
}

export function simulate(city,life,{at,seconds,step,walkers,openRoads,limit,daypart,weather,span}){
  const start=performance.now()
  const {T,world,grid,elevation,streetClear,air,footways,pavement,kerb}=city
  air.daypart.value=daypart
  air.night.value=Number(daypart==='Night')
  air.dusk.value=Number(daypart==='Twilight'||air.night.value)
  air.wetness.value=Number(weather==='Rain')
  air.snow.value=Number(weather==='Snow')
  const [x,z]=world(...at),eye=new T.Vector3(x,elevation(x,z)+1.65,z)
  city.doors??=buildingDoors(new T.Group())
  const doors=city.doors.map(d=>({...d,open(){}}))
  let seed=1897
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(const gate of crossings)gate.stopping=gate.closed=gate.cartBusy=gate.walkBusy=false
  const protect=gatekeeper()
  let clock=2
  const {carts,walk,trips,people:actors,meetTraffic,interactionRange:radius,advanceCrossingWalkers}=life(new T.Group(),elevation,streetClear,
    openRoads?()=>true:streetClear,air,footways,openRoads?()=>false:pavement,kerb,openRoads?{...city.index,walks:null}:city.index,false,doors)
  const network={fittings:city.index.fittings?.length/6,links:0,metres:0,doors:0,anchors:{},people:actors.length,station:actors.filter(p=>p.arrival).length}
  for(const q of trips.nodes){
    network.doors+=q.doors.length
    if(q.edges.length&&q.kind)network.anchors[q.kind]=(network.anchors[q.kind]??0)+1
    for(const {to,d} of q.edges)if(q.id<to.id){network.links++;network.metres+=d}
  }
  network.metres=Math.round(network.metres)
  const rounded=x=>Number.isFinite(x)?+x.toFixed(2):undefined
  const point=(x,z)=>grid(x,z).map(rounded)
  function clearance(p){
    const dx=p.goalX-p.x,dz=p.goalZ-p.z,l=Math.hypot(dx,dz)
    if(!l)return
    const s=dx/l,c=dz/l
    function reach(u,v,until){
      for(let d=.01;d<until;d+=.04){
        const x=p.x+d*u,z=p.z+d*v
        if(!streetClear(x,z))return ['street',rounded(d)]
        if(city.index.space&&!city.index.space(x,z))return ['fitting',rounded(d)]
        if(Math.abs(elevation(x,z)-p.y)>.235)return ['level',rounded(d)]
      }
    }
    return {ahead:reach(s,c,l),left:reach(-c,s,1.5),right:reach(c,-s,1.5),
      waypoint:p.escape&&point(...p.escape.path[p.escape.index]),stuck:p.stuck}
  }
  const pose=p=>({at:point(p.x,p.z),goal:point(p.goalX,p.goalZ),along:rounded(p.along),
    heading:rounded(p.heading),speed:rounded(p.speed),requested:rounded(p.walkSpeed),
    fraction:rounded(p.fraction),limitBy:p.limitBy,aim:point(p.aimX,p.aimZ),
    planSpeed:rounded(Math.hypot(p.motionPlan?.vx,p.motionPlan?.vz)),
    reason:p.motionPlan?.reason,angle:rounded(p.motionPlan?.angle),other:p.motionPlan?.other})
  const driver=c=>({pace:rounded(c.pace),yieldWalker:c.yieldWalker??undefined,stop:rounded(c.stopForWalker),
    room:rounded(c.roadRoom),travel:rounded(c.travel)})
  function signal(p){
    const c=p.teams?.find(c=>c.driver.id===p.crossing?.driver)
    if(c)return {...p.crossing,cap:rounded(p.trafficPace),...driver(c),...relative(p,c.body)}
  }
  const traffic=progress(grid,limit,c=>{
    const {x,z,u,v}=c.body
    const byTeam=[]
    for(const p of c.people??[]){
      const a=(p.x-x)*u+(p.z-z)*v,b=(p.x-x)*v-(p.z-z)*u
      if(a>-2&&a<10&&Math.abs(b)<2.5)byTeam.push(p.id)
    }
    const teams=c.neighbours.filter(q=>q!==c&&q.body&&Math.hypot(q.body.x-x,q.body.z-z)<12).map(q=>{
      const dx=q.body.x-x,dz=q.body.z-z
      return {id:q.driver.id,ahead:+(dx*u+dz*v).toFixed(1),side:+(dx*v-dz*u).toFixed(1)}
    })
    return {byTeam,teams,...driver(c),waited:+(c.waited??0).toFixed(1),retreat:c.retreat&&+c.retreat.toFixed(1),overtaking:!!c.overtake}
  }),people=progress(grid,limit,p=>({
    ...pose(p),length:rounded(p.route.length),motion:rounded(p.motion),
    leader:p.slot?pose(actors[p.party.id]):undefined,
    detours:p.blockedAttempts,yielding:p.yielding,clearance:clearance(p),
    crossing:signal(p),
    paved:!!pavement(p.x,p.z),blocked:!streetClear(p.goalX,p.goalZ)?'street':
      !carts.clear(p.goalX,p.goalZ,0)?'traffic':undefined
  }))
  function relative(p,b){
    const x=p.x-b.x,z=p.z-b.z
    return {ahead:rounded(x*b.u+z*b.v),across:rounded(x*b.v-z*b.u)}
  }
  const populated=performance.now()
  const plot=span?flow(city,{at,span,seconds,daypart,weather}):null
  const roadWalks=new Set(),motion=behaviour(plot,pavement)
  let longestRoadWalk=0
  const ready=performance.now()
  const changes=[],bodies=[],contacts=[]
  let yields=0,walkingMs=0,overlaps=0,transitions=0,flipFlops=0
  for(let i=0;i*step<seconds;i++){
    const dt=Math.min(step,seconds-i*step),time=i*step+dt
    if(!openRoads)clock=protect(clock,dt)
    if(walkers)advanceCrossingWalkers(dt,clock)
    carts.advance(dt,eye,false,false)
    let held=0
    bodies.length=0
    for(const c of carts.fleet){
      const b=c.body
      if(b&&(b.x-x)**2+(b.z-z)**2<(radius+6)**2)bodies.push(c)
      if(!b||c.parked||(b.x-x)**2+(b.z-z)**2>radius**2)continue
      if(traffic.sample(c,b.x,b.z,time,step))held++
    }
    traffic.count(held)
    if(!walkers)continue
    const startWalk=performance.now()
    walk(dt,eye,false)
    held=0
    const crowd=meetTraffic(eye)
    walkingMs+=performance.now()-startWalk
    motion.sample(crowd.slice().sort((a,b)=>a.baseX-b.baseX),i,dt,time)
    for(const p of crowd){
      // Exclude crossings and passing manoeuvres. Measure uninterrupted
      // distance on the road for walkers who chose it over the flags.
      if(p.roadOffset&&!pavement(p.x,p.z)){
        const distance=p.tracked&&p.roadFrame===i-1?p.roadDistance+Math.hypot(p.x-p.baseX,p.z-p.baseZ):0
        p.roadFrame=i;p.roadDistance=distance
        if(distance>=5)roadWalks.add(p.id)
        longestRoadWalk=Math.max(longestRoadWalk,distance)
      }
      if(p.yielding)yields++
      for(const c of bodies)if(!clearOfCab(c.body,p.x,p.z)){
        overlaps++
        if(contacts.length<limit)contacts.push({id:p.id,time:rounded(time),at:point(p.x,p.z),driver:c.driver.id,...relative(p,c.body)})
        break
      }
      const phase=p.crossing?.phase
      if(phase&&p.lastSignal!==phase){
        if(phase!=='clear'){
          transitions++
          if(p.lastTeam===p.crossing.driver&&time-p.lastChange<.65&&phase===p.previousSignal){
            flipFlops++
            if(changes.length<limit)changes.push({id:p.id,at:point(p.x,p.z),time:rounded(time),
              from:p.lastSignal,to:phase,driver:p.crossing.driver})
          }
          p.previousSignal=p.lastSignal;p.lastTeam=p.crossing.driver;p.lastChange=time
        }
        p.lastSignal=phase
      }
      if(people.sample(p,p.x,p.z,time,step))held++
    }
    people.count(held)
  }
  return {at,seconds,step,daypart,weather,openRoads,radius,network,contacts,traffic:traffic.result(),
    pedestrians:walkers?{...people.result(),motion:motion.result(),yieldTicks:yields,overlapTicks:overlaps,transitions,flipFlops,changes,roadWalkers:roadWalks.size,longestRoadMetres:+longestRoadWalk.toFixed(1)}:null,
    phases:{walkingMs:Math.round(walkingMs),populationMs:Math.round(populated-start),simulationMs:Math.round(performance.now()-ready)},
    ...plot?.result()}
}
