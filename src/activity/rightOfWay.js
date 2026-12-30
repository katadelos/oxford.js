import {body,brakeSample,cabGap,clearOfCab,driverPace,forecast} from './vehicleSpacing.js'

// Look ahead in the direction of travel, including reverse. The radiator
// reaches a crossing before the centre does. Keep the lane clear until
// the tail passes, even when the walker is moving towards the car.
export function motorApproach(car,x,z,vx,vz,margin){
  if(!car?.speed)return
  const dx=x-car.x,dz=z-car.z,sign=Math.sign(car.speed)
  const along=sign*(dx*car.s-dz*car.c),half=car.spec.length/2+.45
  const closing=sign*(car.speed-vx*car.s+vz*car.c)
  if(along< -half||along>64||closing<=0||along>half+4.5*closing)return
  const side=dx*car.c+dz*car.s,across=vx*car.c+vz*car.s
  const edge=car.spec.width/2+margin
  const first=side+across*Math.max(0,(along-half)/closing-.45)
  const last=side+across*Math.min(4.5,(along+half)/closing+.35)
  if(Math.min(first,last)>edge||Math.max(first,last)<-edge)return
  return {side,across,edge}
}

// A forecast follows the track of both axles and horse through a turn.
// Pose i belongs to one instant; a walker can use the same patch before
// or after the cab. A stationary rank has only its actual footprint.
const interval=.2,count=22
function project(c,stop,limit){
  const poses=c.sweep
  let d=0,v=c.pace
  const room=Math.min(c.roadRoom??Infinity,stop)
  const target=Math.min(c.overtake?.speed??c.speed,limit)
  poses[0]=c.body
  c.body.advance=0
  c.samples=0
  for(let i=1;i<=count;i++){
    const next=driverPace(v,target,room-d,interval)
    const step=Math.min(room-d,(v+next)*.5*interval)
    if(step<.0001)break
    v=next
    d+=step
    const b=poses[i]=body(c,d,poses[i])
    b.advance=d
    c.samples=i
  }
}

// Interpolate over the same short portion of the curve for each trial
// step. The longitudinal axis is the direction from rear axle to horse.
function at(c,t){
  const i=t/interval
  if(i>=c.samples)return c.sweep[c.samples]
  const k=Math.floor(i),f=i-k,a=c.sweep[k]
  if(!f)return a
  const b=c.sweep[k+1],q=c.projection
  q.envelope=a.envelope
  q.x=a.x+f*(b.x-a.x)
  q.z=a.z+f*(b.z-a.z)
  const u=a.u+f*(b.u-a.u),v=a.v+f*(b.v-a.v),length=Math.sqrt(u*u+v*v)
  q.u=u/length;q.v=v/length
  return q
}

// Account for the first stride out of a wait and for a companion who
// walks more slowly. Negotiation uses intended travel, even while the
// walker is still yielding to the last team.
function conflict(c,p,pace,margin,checked=false){
  const {baseX:x,baseZ:z}=p
  for(let i=1;i<=count;i++){
    const t=i*interval
    const d=pace*t-Math.max(0,pace-p.approachSpeed)*Math.min(.32,t*.65)
    const b=checked?at(c,t-.19*Math.max(0,t-.22)):c.sweep[Math.min(i,c.samples)]
    if(cabGap(b,x+p.approachX*d,z+p.approachZ*d)<margin)return i
  }
  return 0
}

// Once someone is alongside, check the arc of the following wheels by
// distance. A slowing horse still has to bring them round the same bend.
function wheelSweep(c,x,z,gap){
  if(gap>1.1)return Infinity
  const path=forecast(c)
  for(let i=0,d=.6;d<=Math.min(5,c.roadRoom);i++,d+=.6){
    if(cabGap(brakeSample(c,path,i,d),x,z)<Math.min(.1,gap-.01))return Math.max(0,d-.75)
  }
  return Infinity
}

function approach(p,time){
  // Someone walking out alongside the kerb is not crossing back to
  // the flags until the voluntary road stretch ends.
  const meeting=p.meeting,verge=p.vergeX!==undefined&&time<p.vergeUntil
  const dx=(meeting?p.aimX:verge?p.vergeX:p.goalX)-p.baseX
  const dz=(meeting?p.aimZ:verge?p.vergeZ:p.goalZ)-p.baseZ
  const d=Math.sqrt(dx*dx+dz*dz)
  p.approachX=d>.05?dx/d:p.sin
  p.approachZ=d>.05?dz/d:p.cos
  p.approachSpeed=Math.max(0,(p.vxLast??0)*p.approachX+(p.vzLast??0)*p.approachZ)
  p.approachPace=meeting?(meeting.wait&&!meeting.returning?0:p.pace):Math.min(p.party?.pace??p.pace,p.motion)
  p.yielding=false
  p.trafficPace=Infinity
  p.trafficLook=0
  if(p.crossing){
    p.crossing.phase='clear';p.crossing.driver=p.crossing.eta=null;p.crossing.side=0
    p.crossing.passX=p.crossing.passZ=undefined
  }
  if(p.teams)p.teams.length=0
}

// One agreement per team and party. Accumulate the earliest conflict
// and the most restrictive speed, keeping the same side until clear.
function encounter(c,p,time,tick){
  const id=p.party?.id??p.id
  let e=c.encounters.get(id)
  if(!e||time>=e.hold&&e.tick!==tick){
    e={id,phase:'assessing',hold:0,side:0,check:0}
    c.encounters.set(id,e)
  }
  if(e.tick!==tick){
    e.tick=tick;e.eta=Infinity;e.stop=Infinity;e.pace=Infinity;e.wheelRoom=Infinity
    e.crossing=e.entered=e.ahead=e.close=e.trapped=e.beside=e.occupied=false
    e.approachLimit=Infinity
    e.gap=true
  }
  return e
}

function signal(p,e,c,phase){
  p.trafficPace=Math.min(p.trafficPace,e.cap)
  if(e.cap<.18)p.yielding=true
  const event=p.crossing??={}
  // Preserve the most pressing constraint when a second carriage arrives.
  if(event.phase==='waiting'&&phase!=='waiting'||
    event.phase==='committed'&&phase==='passing'||event.phase!=='clear'&&phase==='assessing'||
    event.phase===phase&&event.eta<=e.eta)return
  event.phase=phase
  event.eta=e.eta
  event.driver=c.driver.id
  event.side=phase==='passing'?e.side:0
  const x=c.horse.x-p.baseX,z=c.horse.z-p.baseZ
  p.trafficLook=Math.max(-1.1,Math.min(1.1,Math.atan2(x*p.cos-z*p.sin,x*p.sin+z*p.cos)))
}

export function rightOfWay(fleet,cabs,elevation,free){
  const nearby=[],beyond={}
  let time=0,tick=0
  function advance(eye,dt){
    time+=dt
    for(const c of nearby)if(!c.body||!fleet.walkers||(eye.x-c.body.x)**2+(eye.z-c.body.z)**2>130**2){
      c.people.length=0;c.yieldWalker=null;c.stopForWalker=c.walkerPace=Infinity
    }
    fleet.walkers=null
    nearby.length=0
    for(const c of fleet){
      if(!c.body||(eye.x-c.body.x)**2+(eye.z-c.body.z)**2>130**2)continue
      const {rear,horse}=c.body
      c.y=elevation(rear.x,rear.z)
      c.h=elevation(horse.x,horse.z)
      c.rear=rear;c.horse=horse
      c.people??=[]
      c.sweep??=[]
      c.projection??={}
      c.encounters??=new Map()
      c.moving=!c.parked&&(c!==cabs.vehicle||cabs.moving)
      c.crawl=c.pace<.34?(c.crawl??0)+dt:0
      project(c,c.moving?Infinity:0,Infinity)
      // Look through the bend, before the wheels have swung in after
      // the horse. Include straight approaches to a street junction.
      const open=c.moving&&!c.backing&&c.roadRoom>1.2
      const ahead=c.sweep[Math.min(12,c.samples)]
      c.junction=open&&(c.body.u*ahead.u+c.body.v*ahead.v<.97||
        cabs.junction(horse.x,horse.z)||cabs.junction(ahead.horse.x,ahead.horse.z))
      // A stream of pedestrians should not keep a driver conceding to
      // every new arrival. Once checked for several seconds, ask for
      // enough room to pass one team. Never claim a blocked road.
      if(!open||c.odometer>=c.clearAt||time>=c.clearBy)c.takingTurn=false
      if(!open||c.takingTurn)c.delay=0
      else if(c.yieldWalker!=null&&c.pace<.82)c.delay=(c.delay??0)+dt
      else c.delay=Math.max(0,(c.delay??0)-dt*(c.pace>1?2:.25))
      if(c.delay>(c.junction?1.25:2.3)){
        c.takingTurn=true;c.clearAt=c.odometer+6.6;c.clearBy=time+9
      }
      nearby.push(c)
    }
  }
  function quiet(x,z){
    for(const {body:b} of nearby)if((b.x-x)**2+(b.z-z)**2<21**2)return false
    return true
  }

  // An occupied patch is different from a proposed timed footfall.
  // Use this for stops, alighting, immediate steps and standing visits.
  function clear(x,z,seconds=0){
    for(const c of nearby){
      const b=c.body
      if((x-b.x)**2+(z-b.z)**2>(5+4.4*seconds)**2)continue
      if(!clearOfCab(b,x,z))return false
      if(!seconds||!c.samples)continue
      for(let i=1;i<=c.samples&&i*interval<seconds;i++)
        if(!clearOfCab(c.sweep[i],x,z))return false
      if(!clearOfCab(at(c,seconds),x,z))return false
    }
    return true
  }
  function predict(p,x,z,seconds){
    if(!p.teams?.length)return 0
    let gap=1
    for(const c of p.teams){
      const d=cabGap(at(c,seconds),x,z)
      if(d<0)return Infinity
      if(d<gap)gap=d
    }
    return (1-gap)**2
  }

  function visible(p,c){
    const x=p.baseX,z=p.baseZ,dx=c.horse.x-x,dz=c.horse.z-z
    const n=Math.ceil(Math.hypot(dx,dz)/.65)
    for(let i=1;i<n;i++)if(!free(x+dx*i/n,z+dz*i/n))return false
    for(const q of nearby){
      if(q===c)continue
      const t=((q.body.x-x)*dx+(q.body.z-z)*dz)/(dx*dx+dz*dz)
      if(t>0&&t<1&&!clearOfCab(q.body,x+dx*t,z+dz*t))return false
    }
    return true
  }

  function assess(p,c){
    const x=p.baseX,z=p.baseZ
    const reach=c.sweep[c.samples].advance+14
    if((x-c.body.x)**2+(z-c.body.z)**2>reach*reach||Math.abs(p.y-c.y)>1.6)return
    const teams=p.teams??=[]
    teams.push(c)
    const pace=p.approachPace
    const i=conflict(c,p,pace,c.junction?.68:.37)
    const current=cabGap(c.body,x,z)
    const sx=x-c.body.x,sz=z-c.body.z
    const front=sx*c.body.u+sz*c.body.v
    const side=sx*c.body.v-sz*c.body.u,shoulder=Math.abs(side)
    // Someone alongside the shafts must step out beyond the wheels.
    // Keep that agreement while the cab slows; looking only at time
    // to contact would ask them to cross back as soon as it stopped.
    const withdrawing=p.stepAside===c&&time<p.stepAsideUntil
    const shafts=!c.backing&&front>1.92&&front<=4.7&&shoulder<(withdrawing?1.72:1.46)
    const ahead=c.backing?front<=-c.body.envelope.back:front>=4.7
    let room=c.samples&&!ahead?wheelSweep(c,x,z,current):Infinity
    if(c.samples&&shafts)room=Math.min(room,Math.max(0,front-2.35))
    if(room<Infinity){p.stepAside=c;p.stepAsideUntil=time+.65}
    const trapped=p.stepAside===c&&time<p.stepAsideUntil
    const approaching=c.takingTurn&&front>1.8&&front<10&&shoulder>=1.58&&shoulder<4.2&&
      side*(p.approachX*c.body.v-p.approachZ*c.body.u)<-.3
    if(!i&&!trapped&&!approaching)return
    const b=c.sweep[Math.min(i||1,c.samples)],t=(i||1)*interval
    // On a bend the first conflicting heading can point straight at
    // someone still on the corner. Use the closest part of the sweep
    // to decide whether that person is already in the lane.
    let lane=b
    if(c.junction&&i&&ahead){
      let nearest=cabGap(b,x,z)
      for(let j=i+1;j<=c.samples;j++){
        const q=c.sweep[j],gap=cabGap(q,x,z)
        if(gap<nearest){nearest=gap;lane=q}
      }
    }
    const dx=x-lane.x,dz=z-lane.z
    const lateral=dx*lane.v-dz*lane.u
    const across=p.approachX*lane.v-p.approachZ*lane.u
    const e=encounter(c,p,time,tick)
    // Walk up to the edge of the moving lane. A companion in the lane
    // keeps the right to finish crossing, even during the driver's turn.
    if(front>1.8&&front<10&&shoulder<1.58&&(!ahead||Math.abs(lateral)<1.65))e.occupied=true
    if(approaching)e.approachLimit=Math.min(e.approachLimit,Math.max(0,shoulder-1.93))
    if(trapped){
      e.wheelsUntil=time+3
      e.wheelRoom=Math.min(e.wheelRoom,room)
      e.trapped=true
    }
    if(front> -1.8&&front<=4.7&&shoulder<2.65)e.beside=true
    if(t<e.eta){
      e.eta=t
      e.first=p
    }
    e.stop=Math.min(e.stop,Math.max(0,b.advance-.55))
    const oblique=e.phase==='waiting'?.3:c.junction?.34:e.phase==='passing'?.48:.4
    const crosses=Math.abs(across)>oblique&&lateral*across<=.1
    if(!e.side){
      const side=dx*p.approachZ-dz*p.approachX
      e.side=side<0?-1:1
    }
    if(!crosses||!c.moving||!c.samples||c.crawl>.5&&!ahead||trapped){
      if(c.samples&&t<=1.5&&ahead&&conflict(c,p,c.crawl>.5?p.approachSpeed:pace,.1))e.close=true
      return
    }
    e.crossing=true
    e.ahead||=ahead
    // Once across the edge of the swept lane, clear it in one motion.
    // Never stop beside a shaft because the wheels behind are wider.
    if(ahead&&Math.abs(lateral)<1.65)e.entered=true
    // A team about to start still needs its lane. A pedestrian can
    // approach the edge but should leave room for the outside wheel
    // on a turn. Measure that edge at the predicted meeting point.
    if((ahead||e.phase==='waiting')&&!c.backing&&c.roadRoom>1.2&&i<=c.samples&&
      (c.junction||t<=3.4||c.pace<.55)&&Math.abs(lateral)>=1.65){
      const edge=c.junction?2.18:1.94
      const distance=Math.max(0,Math.abs(lateral)-edge)/Math.abs(across)
      e.approachLimit=Math.min(e.approachLimit,distance)
      e.gap=false
      return
    }
    // Can the whole party pass in front if the horse checks its
    // pace slightly? Every member must make the same gap safely.
    if(!ahead||t<1.25||conflict(c,p,pace,.46,true))e.gap=false
    let cap=0
    if(Math.abs(lateral)>1.65){
      for(const factor of [.82,.6,.38]){
        if(!conflict(c,p,pace*factor,.31)){cap=pace*factor;break}
      }
      const distance=(Math.abs(lateral)-1.65)/Math.abs(across)
      cap=Math.max(cap,Math.min(pace,distance/Math.max(1,t)))
    }
    e.pace=Math.min(e.pace,cap)
  }

  // A standing cab may cover the intended point round a corner. Aim
  // along its free side to the nearer end instead of repeatedly asking
  // for a step through the body. At the shafts, get clear of the wider
  // wheel track first. Keep the waypoint attached to the encounter.
  function pass(p,c,e){
    const event=p.crossing
    if(event.driver!==c.driver.id||event.phase!=='passing')return
    const b=c.body,dx=p.baseX-b.x,dz=p.baseZ-b.z
    const side=dx*b.v-dz*b.u,along=dx*b.u+dz*b.v
    if(Math.abs(side)>4||along< -4||along>7)return
    const s=side<0?-1:1
    const toward=p.approachX*b.u+p.approachZ*b.v
    function offer(a,d){
      const x=b.x+b.u*a+b.v*d,z=b.z+b.v*a-b.u*d
      const u=x-p.baseX,v=z-p.baseZ,n=Math.ceil(Math.hypot(u,v)/.21)
      if(n<2)return false
      for(let i=1;i<=n;i++){
        const X=p.baseX+u*i/n,Z=p.baseZ+v*i/n
        if(!free(X,Z)||!clear(X,Z,0))return false
      }
      if(Math.abs(elevation(x,z)-p.y)>.24)return false
      event.passX=x;event.passZ=z
      event.side=u*p.approachZ-v*p.approachX<0?-1:1
      return true
    }
    if(e.trapped&&Math.abs(side)<2.15&&offer(along,s*Math.max(2.04,Math.abs(side)+.62)))return
    if(c.moving&&c.crawl<=.5)return
    // A route across a rank can put the next walking point inside the
    // coachwork. Follow the itinerary beyond the stand to choose a gap.
    // Keep the far shoulder as our target even after crossing the axis.
    if(!c.moving&&!e.crossTo){
      p.route.at(p.along+6,beyond)
      const x=beyond.x-b.x,z=beyond.z-b.z
      const exit=x*b.v-z*b.u
      if(exit*s< -1.4){
        const a=along+(x*b.u+z*b.v-along)*side/(side-exit)
        e.end=a<1.6?-1:1
        e.crossTo=-s
      }
    }
    if(!e.end)e.end=Math.abs(toward)>.4?Math.sign(toward):along<1.6?-1:1
    const end=e.end<0?-2.23:5.4
    if(e.crossTo&&(side*e.crossTo>1.64||offer(end,e.crossTo*1.94)))return
    if(e.end*(along-end)>.15||Math.abs(along-end)<.5)return
    if(!offer(end,s*1.89)&&!offer(end,s*1.5)&&Math.abs(side)<1.68)offer(along,s*2)
  }

  function agree(c,e){
    const p=e.first
    if(time>=e.check){
      e.check=time+.32
      e.visible=visible(p,c)
    }
    const previous=e.phase
    let phase
    // A cab unable to leave a queue is a physical obstacle. A moving
    // driver can concede a gap before a party enters the wheel track.
    const braking=c.pace*c.pace/3.6
    // Once one member occupies the driver's path, the rest must
    // finish crossing with them. Never tell both sides to wait.
    const wheels=e.beside&&time<e.wheelsUntil&&c.samples&&c.roadRoom>.4&&!e.entered&&!e.close
    const crossing=e.crossing&&e.ahead&&e.visible&&e.stop>braking+.65&&
      (c.pace<.55||e.gap&&previous!=='waiting')
    // A companion at the far kerb can drop out of the collision forecast
    // while another is halfway across. Keep the party's accepted gap for
    // the time needed to clear the wheels, including when the horse stops.
    const clearing=previous==='committed'&&time<e.clearBy
    const giveWay=e.approachLimit<Infinity&&!e.occupied&&!e.entered&&!e.trapped&&!clearing
    if(e.trapped)phase='passing'
    else if(clearing)phase='committed'
    else if(wheels||giveWay)phase='waiting'
    else if(e.entered||e.occupied&&e.crossing||e.close&&e.crossing||previous==='committed'&&c.moving&&(e.ahead||c.crawl<=.5)||crossing){
      phase='committed'
    }else if(c.crawl>.5){
      phase='passing'
    }else if(e.crossing&&e.eta>3&&previous!=='waiting'){
      phase='assessing'
    }else if(e.crossing){
      phase='waiting'
    }else phase='passing'
    // A horse can turn while the wheels are still parallel to the
    // walker, or pause and restart in a queue. Give a new instruction
    // one walking step to take effect. Always clear a wheel in danger.
    if(phase!==previous&&(previous==='passing'||phase==='passing')){
      if(e.pending!==phase){
        e.pending=phase;e.decideAt=time+.35
      }
      const urgent=e.trapped||wheels||giveWay||phase==='committed'||phase==='waiting'&&e.ahead&&e.eta<.9
      if(!urgent&&(time<e.stepUntil||e.established&&c.samples&&c.crawl<=.5&&time<e.decideAt))phase=previous
    }else e.pending=null
    if(!e.established||phase!==previous)e.stepUntil=time+Math.min(.94,Math.max(.68,.81/p.approachPace))
    if(phase==='committed'&&previous!==phase)e.clearBy=time+2.6/Math.max(.85,p.approachPace)
    e.established=true
    e.phase=phase
    e.hold=Math.max(e.stepUntil,time+(phase==='committed'?Math.max(.9,e.eta+.45):.44))
    if(phase==='waiting'){
      if(wheels)e.cap=0
      else if(giveWay)e.cap=e.approachLimit
      else if(e.crossing)e.cap=e.visible?e.pace:Math.min(.48,e.pace)
    }else e.cap=phase==='assessing'&&!e.visible?.55:Infinity
    if(e.trapped){
      c.yieldWalker=e.id
      c.stopForWalker=Math.min(c.stopForWalker,e.wheelRoom)
      c.walkerPace=Math.min(c.walkerPace,.68)
    }else if(e.phase==='committed'&&e.crossing||e.close&&!giveWay){
      // Give space ahead of the horse. Small course adjustments only
      // need a checked pace; actually occupied crossings require a stop.
      const pace=e.stop/(e.eta+.92)
      if(pace<c.walkerPace){
        c.walkerPace=pace
        c.yieldWalker=e.id
      }
      if(e.entered||e.eta<1.2)c.stopForWalker=Math.min(c.stopForWalker,e.stop)
    }
    for(const q of p.party?.roadParty??[p]){
      signal(q,e,c,e.phase)
      if(phase==='passing')pass(q,c,e)
    }
  }

  function interact(people,walkingTime){
    tick++
    for(const p of people){
      approach(p,walkingTime)
      if(!p.route||p.visit)continue
      if(p.party){
        const group=p.party
        group.roadParty??=[]
        if(group.roadTick!==tick){
          group.roadParty.length=0
          group.roadTick=tick
        }
        group.roadParty.push(p)
      }
      for(const c of nearby)assess(p,c)
    }
    for(const c of nearby){
      c.yieldWalker=null;c.stopForWalker=c.walkerPace=Infinity
      for(const [id,e] of c.encounters){
        if(e.tick===tick)agree(c,e)
        else if(time>=e.hold)c.encounters.delete(id)
        else for(const p of e.first.party?.roadParty??[e.first]){
          if(!p.teams?.includes(c))continue
          signal(p,e,c,e.phase)
        }
      }
      if(c.yieldWalker!=null)project(c,c.stopForWalker,c.walkerPace)
    }
  }

  // The following tick's hard safety check sees the positions actually
  // achieved after steering, including anyone delayed by another walker.
  function publish(people){
    fleet.walkers=people
    for(const c of nearby){
      const {x,z}=c.body
      c.people.length=0
      for(const p of people)
        if((p.x-x)**2+(p.z-z)**2<14**2&&Math.abs(p.y-c.y)<1.35)c.people.push(p)
    }
  }
  return {nearby,advance,interact,publish,predict,clear,quiet}
}
