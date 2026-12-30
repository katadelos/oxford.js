import {yardPoint,stableRoster,looseMounts,tieRing} from '../survey/newInnYard.js'
import {world} from '../survey/southRoads.js'
import {path} from './routes.js'
import {stationing} from './groom.js'

const {atan2,cos,sin,hypot,PI,min,max}=Math
const at=(u,f)=>world(...yardPoint(u,f))
const [x0,z0]=at(0,0),[x1,z1]=at(1,0)
const east=atan2(z0-z1,x1-x0),inward=east-PI/2
const ease=t=>t*t*(3-2*t)
function mark(u,f,yaw=east){
  const [x,z]=at(u,f)
  return {x,z,yaw}
}
function walk(p,u,f,dt,heading){
  const [x,z]=at(u,f)
  const dx=x-p.x,dz=z-p.z,r=hypot(dx,dz),step=min(r,1.28*dt)
  p.action='walk'
  const turn=(r>.1?atan2(dx,dz):heading??p.heading)-p.heading
  p.heading+=atan2(sin(turn),cos(turn))*min(1,7*dt)
  if(step){
    p.x+=dx*step/r;p.z+=dz*step/r
    p.distance+=step
  }
  p.pace=dt?step/dt:0
  p.moving=min(1,p.pace/.5)
  return r<.045
}

function work(hand,horse,action,progress,dt){
  hand.action=action
  hand.progress=progress
  hand.horse=horse
  stationing(hand,horse,dt)
}

// Round the corners of the walk between a loose box and the shafts.
// Read the heading across a hoof's breadth either side of the saddle.
function walkLine(points){
  const line=[at(...points[0])]
  for(let i=1;i<points.length-1;i++){
    const [u,f]=points[i],[a,b]=points[i-1],[x,z]=points[i+1]
    const r=min(1.72,hypot(a-u,b-f)*.49,hypot(x-u,z-f)*.49)
    const l=r/hypot(a-u,b-f),h=r/hypot(x-u,z-f)
    for(let j=0;j<=10;j++){
      const t=j/10,s=1-t
      line.push(at(u+s*s*l*(a-u)+t*t*h*(x-u),f+s*s*l*(b-f)+t*t*h*(z-f)))
    }
  }
  line.push(at(...points.at(-1)))
  return path(line)
}

function blocks(h,x,z){
  const dx=x-h.x,dz=z-h.z,c=cos(h.yaw),s=sin(h.yaw)
  return Math.abs(dx*s+dz*c)<.65&&Math.abs(dx*c-dz*s-.2)<1.62
}

function lead(h,line,pace,reverse=false){
  // A stride to gather speed and a stride to settle. Do not take time
  // off the walk if a visitor steps between the groom and the stall.
  const duration=line.length/pace+.7
  let along=0
  return [duration,(t,dt,eye)=>{
    const seconds=t*duration,run=duration-seconds
    const ramp=s=>s<.7?s*s/1.4:s-.35
    const d=seconds<duration/2?pace*ramp(seconds):line.length-pace*ramp(run)
    const p=line.at(d),a=line.at(d-.32),b=line.at(d+.32)
    p.yaw=atan2(a.z-b.z,b.x-a.x)+(reverse?PI:0)
    if(eye&&blocks(p,eye.x,eye.z)&&!blocks(h,eye.x,eye.z)){
      h.pace=0
      return false
    }
    h.x=p.x;h.z=p.z;h.yaw=p.yaw;h.backing=reverse&&t<1
    h.odometer+=(reverse?-1:1)*(d-along)
    h.pace=dt?Math.abs(d-along)/dt:0
    along=d
    if(t===1)h.pace=0
  },'lead']
}

function outOfBox(h){
  const u=h.u
  return [
    lead(h,walkLine([[u,-2.4],[u,2.35]]),.79,true),
    [2.7,(t,dt)=>{
      h.turn=t===1?0:ease(t)*PI
      h.yaw=inward+ease(t)*PI
      h.pace=.8*sin(PI*t)
      h.odometer+=dt*h.pace
    },'lead']
  ]
}

function returnToBox(h,b){
  const x=b+6.35
  return lead(h,walkLine([[b+2.91,8.75],[x,8.75],[x,4.02],[h.u,4.02],[h.u,-2.4]]),1.08)
}
function putTo(h,b){
  const turn=b+5.12
  return [
    ...outOfBox(h),
    lead(h,walkLine([[h.u,2.35],[h.u,4.9],[turn,4.9],[turn,8.75],[b+6.55,8.75]]),1.01),
    lead(h,walkLine([[b+6.55,8.75],[b+2.91,8.75]]),.65,true)
  ]
}

function tendStock(h,seconds){
  return [
    [seconds,null,'brush'],
    [8,t=>h.feed=sin(PI*t)**2,'feed']
  ]
}

// A job advances in street time, irrespective of culling. Both men
// keep their last positions between tasks and walk to their next post.
function perform(job,dt,eye){
  const [duration,move,action]=job.steps[0]
  const t=min(1,(job.time+dt)/duration)
  const ready=move?.(t,dt,eye)!==false
  if(action)work(job.hand,job.horse,action,t,dt)
  if(!ready)return false
  job.time+=dt
  if(t<1)return false
  job.steps.shift()
  job.time=0
  return !job.steps.length
}

function change(c,h,putting){
  const b=c.berth,place=mark(b+2.91,8.75),driver=c.coachman
  const atStep=mark(b-1.04,7.76)
  function climb(t){
    driver.x=atStep.x;driver.z=atStep.z
    driver.action='climb';driver.progress=t;driver.heading=east+PI
    driver.pace=0
  }
  function lift(t,dt){
    driver.lift=c.lift=t
    work(driver,place,'raise',t,dt)
  }
  // Armatage, The Horse (1896), Harnessing and Putting-to. Hold
  // the shafts up until the pad is beneath them. Fasten separately,
  // first at the tugs, then the trace eyes, finally the holdbacks.
  const fasten=[
    [3.2,0,.19,'tugs'],[5,.19,.63,'traces'],[5,.63,.94,'girth'],
    [2.6,.94,1,'girth'],[3,1,1,'reins']
  ]
  if(!putting)fasten.reverse()
  const buckles=fasten.map(([seconds,a,z,action])=>[seconds,(t,dt)=>{
    const k=putting?t:1-t
    h.hitch=a+(z-a)*ease(k)
    work(driver,h,action,t,dt)
  },'hold'])
  if(!putting)return [
    [2.9,t=>climb(1-t),'hold'],
    [4,(t,dt)=>lift(0,dt),'hold'],
    ...buckles,
    [2.3,(t,dt)=>lift(ease(t),dt),'hold'],
    returnToBox(h,b),
    [2.9,(t,dt)=>{h.tie=h.ring;lift(1-2*ease(t),dt)},'hold'],
    [7,t=>h.harness=1-ease(t),'brush'],
    ...tendStock(h,14)
  ]
  return [
    ...tendStock(h,9),
    [8,t=>{h.tie=null;h.feed=0;h.harness=ease(t)},'brush'],
    [3,(t,dt)=>lift(-1,dt),'hold'],
    [3,(t,dt)=>lift(-1+2*ease(t),dt),'hold'],
    ...putTo(h,b),
    [2.4,(t,dt)=>lift(1-ease(t),dt),'hold'],
    ...buckles,
    [4,(t,dt)=>work(driver,place,'step',t,dt),'hold'],
    [2.9,t=>climb(t),'hold'],
    [2,()=>{c.seated=true;c.attached=true;h.away=true},'hold'],
    [2,(t,dt)=>walk(c.hand,b+3.95,10.46,dt,inward+PI/2)]
  ]
}

export function stableBoxes(elevation){
  return stableRoster.map(h=>{
    const {id,coat,phase,u}=h
    const [x,z]=world(...h.point),[a,b]=world(...h.ring)
    const ring={x:a,z:b,y:elevation(a,b)+tieRing.y}
    const away=!looseMounts.includes(h)
    return {id,u,coat,phase,ring,tie:away?null:ring,x,z,yaw:inward,away,
      pace:0,odometer:0,rest:away?0:480+id*63,harness:+away,hitch:+away,feed:0}
  })
}

// Each horse owns its box, coat, distance on foot and time off the cab.
// The two spells alternate. After dark finish the job already in hand,
// then leave two cabs on their gravel irons until morning.
export function stableYard(teams,elevation){
  const horses=stableBoxes(elevation)
  const hands=[]
  let time=0
  for(const [i,c] of teams.entries()){
    const h=horses[2*i]
    c.mount=h;c.relief=horses[2*i+1]
    c.trips=0;c.attached=true;c.seated=true;c.lift=0
    c.hand={id:40200+i}
    c.coachman={id:c.driver.id,role:'driver',driver:c.driver,side:1,distance:0,cart:c}
    work(c.hand,c.relief,'brush',0,0)
    hands.push(c.hand,c.coachman)
  }

  function receive(c){
    const h=c.mount
    Object.assign(h,mark(c.berth+2.91,8.75),{away:false,odometer:c.odometer+(c.strideOffset??0),rest:0})
    c.attached=c.seated=false
    c.coachman.action='climb'
    c.coachman.progress=1
    c.job={hand:c.hand,horse:h,time:0,steps:change(c,h,false)}
    c.hand.action='walk'
    c.trips++
    // Begin with a change already under way in the middle standing.
    if(!time){
      c.hand.x=undefined
      work(c.hand,h,'hold',0,0)
    }
  }
  function tend(c,dt,late,eye){
    if(!c.job){
      if(late||c.relief.rest<300)return false
      const fresh=c.relief
      c.relief=c.mount
      c.mount=fresh
      const steps=[
        [5,(_,dt)=>walk(c.hand,c.relief.u+.95,1,dt)],
        [5,(_,dt)=>walk(c.hand,fresh.u+.95,1,dt)],
        ...change(c,fresh,true)
      ]
      c.job={hand:c.hand,horse:fresh,time:0,steps,putting:true}
    }
    const job=c.job
    if(!perform(job,dt,eye))return false
    c.job=null
    if(!job.putting){
      c.mount.rest=0
      return false
    }
    c.strideOffset=c.mount.odometer-c.odometer
    c.mount.rest=0
    return true
  }

  const spare=horses.at(-1),lad={id:40207}
  work(lad,spare,'brush',0,0)
  hands.push(lad)
  let round
  function advance(dt,night,eye){
    time+=dt
    for(const h of horses){
      if(h.away)continue
      if(h.tie){
        h.rest+=dt
        // Hay at the back of the stall. Lift the head between mouthfuls.
        if(!hands.some(p=>p.horse===h&&p.action==='feed')){
          const beat=time*(.23+h.id*.009)+h.id*2.28
          h.feed=ease(max(0,min(1,.42+sin(beat)*.85)))
        }
      }
    }
    for(const c of teams){
      if(c.stage==='yard'&&c.lift===-1&&(!c.job?.putting||c.coachman.action==='inspect')){
        if(night&&!c.job)walk(c.coachman,c.berth+.36,7.43,dt,east)
        else work(c.coachman,c.stand??=mark(c.berth+2.91,8.75),'inspect',0,dt)
      }
      if(c.job)continue
      const h=c.stage==='yard'?c.mount:c.relief
      const hand=c.hand
      // Wait just outside the loose box until the wheels have gone
      // by. Meet the team on the near side as it straightens up.
      if(c.stage==='home'&&c.route.length-c.travel<22){
        const ready=c.route.length-c.travel<11.8
        if(!ready)walk(hand,h.u+.92,1,dt,east)
        else walk(hand,c.berth+4,9.57,dt,east)
        continue
      }
      // Leave the wheel tracks clear before crossing back to the boxes.
      if(c.stage==='out'&&c.travel<6)continue
      if(hand.action==='walk'&&hand.horse!==h){
        if(!walk(hand,h.u+.92,1,dt))continue
      }
      const cycle=(time+hand.id*9)%79
      work(hand,h,cycle<26?'brush':'hold',cycle/79,dt)
    }
    // A spare horse goes to water in hand. Leave the length of the
    // court to an arriving team until it has turned into its standing.
    if(!round&&!night&&time>39&&spare.rest>155&&teams.every(c=>{
      if(c.stage==='yard')return !c.job?.putting&&c.mount.tie
      if(c.stage==='out')return c.travel>c.clearOfGate
      return c.route.length-c.travel>385
    })){
      spare.tie=null
      round={hand:lad,horse:spare,time:0,steps:[
        [2,t=>spare.feed*=1-t,'hold'],...outOfBox(spare),
        lead(spare,walkLine([[spare.u,2.35],[spare.u,4.1],[0,4.1],[-16,2.64],[-18,2.72],[-20,3]]),1.25),
        [14,t=>spare.drink=min(1,8*t,8*(1-t)),'hold'],
        lead(spare,walkLine([[-20,3],[-17.55,3]]),.67,true),
        lead(spare,walkLine([[-17.55,3],[-19.4,3],[-19.4,6.1],[spare.u,6.1],[spare.u,-2.4]]),1.21),
        ...tendStock(spare,9)
      ]}
    }
    if(round){
      if(perform(round,dt,eye)){
        spare.tie=spare.ring;spare.rest=0
        round=null
      }
    }else work(lad,spare,'brush',time%7/7,dt)
  }
  function clear(x,z){
    if((x-x0)**2+(z-z0)**2>27**2)return true
    for(const h of horses)if(!h.away&&blocks(h,x,z))return false
    for(const p of hands)if(!p.cart?.seated&&(p.x-x)**2+(p.z-z)**2<.44**2)return false
    return true
  }
  return {horses,hands,clear,receive,tend,advance}
}
