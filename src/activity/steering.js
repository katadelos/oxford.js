import {MathUtils} from 'three'
import {atCounter,encounters,rendezvous,meetingStep} from './encounters.js'
import {trajectories} from './passing.js'
import {motorApproach} from './rightOfWay.js'

const {damp,smoothstep,clamp}=MathUtils
const byX=(p,q)=>p.baseX-q.baseX||p.id-q.id
const moving=p=>p.route&&!p.visit
const bodySpace=(p,q)=>p.inFile&&q.inFile?.575:p.party&&p.party===q.party?.596:.62

// The strip containing a pedestrian and the neighbouring half strips
// cover every encounter within nine metres. The same immutable positions
// drive social encounters, route planning and the final swept clearance.
function neighbourhood(){
  const bands=new Map(),pool=[]
  function index(near){
    bands.clear()
    let n=0
    near.sort(byX)
    for(const p of near){
      const j=Math.floor(p.baseZ/20)
      for(let k=j;k<=j+1;k++){
        let band=bands.get(k)
        if(!band){
          band=pool[n++]??={people:[],first:0}
          band.people.length=band.first=0
          bands.set(k,band)
        }
        band.people.push(p)
      }
    }
    for(const p of near){
      const band=bands.get(Math.round(p.baseZ/20))
      while(p.baseX-band.people[band.first].baseX>9)band.first++
      p.neighbours=band.people;p.first=band.first
    }
  }
  return index
}

// On arrival from a distant district a horse or a stranger may occupy
// the exact point on the coarse route. Settle each newly present person
// once, before anyone is seen taking a step. Never project a moving actor
// back to the route or push apart two already visible bodies.
function arrive(p,settled,carts,free,elevation){
  const {baseX:x,baseZ:z}=p
  function room(a,b){
    if(!free(a,b)||!carts.clear(a,b,0))return false
    for(let i=0;i<settled.length;i++){
      const q=settled[i]
      if(Math.abs(q.y-p.y)<.58&&(q.baseX-a)**2+(q.baseZ-b)**2<.7**2)return false
    }
    return Math.abs(elevation(a,b)-p.y)<.25
  }
  if(room(x,z))return
  const side=carts.besideTeam(p)
  if(side&&room(...side)){
    p.x=p.baseX=side[0];p.z=p.baseZ=side[1]
    return
  }
  for(let ring=1;ring<=7;ring++){
    const n=ring*6
    for(let i=0;i<n;i++){
      const angle=p.heading+(i%2===0?i:-i-1)*Math.PI/n
      const a=x+.38*ring*Math.cos(angle),b=z-.38*ring*Math.sin(angle)
      if(room(a,b)){
        p.x=p.baseX=a;p.z=p.baseZ=b
        return
      }
    }
  }
}

// Prepare a group at the width of the next few strides. Each member owns
// their feet. A companion can miss a gap, follow the bend in file and
// draw alongside again without cutting across the corner to the leader.
function regroup(p,people,time,dt,free,paved){
  const g=p.party
  if(!g||p.slot)return
  const mate=people[g.id+1]
  const across=(mate.baseX-p.baseX)*p.cos-(mate.baseZ-p.baseZ)*p.sin
  if(mate.inStreet===p.inStreet&&Math.abs(across)>.24)g.reverse=Math.sign(across)
  // Someone who took two paces to the side may still have the same
  // route mileage as a friend across the road. Subtract the actual walk
  // back to the next turn. A companion through the gap first takes the
  // lead there, without changing anyone's itinerary or normal place.
  let head=people[g.head??g.id]
  if(head.inStreet!==p.inStreet)head=p
  for(let i=0;i<g.size;i++){
    const q=people[g.id+i]
    if(q.inStreet!==p.inStreet)continue
    const ahead=Math.min(q.lookAhead??2.5,q.route.length-q.along)
    q.progressInFile=q.along+ahead-Math.hypot(q.goalX-q.baseX,q.goalZ-q.baseZ)
  }
  if(!(time<g.check)){
    g.check=time+.24
    for(let i=0;i<g.size;i++){
      const q=people[g.id+i]
      if(q.inStreet===p.inStreet&&q.progressInFile>head.progressInFile+(head.stuck?.12:.65)){
        head=q
        g.squeeze=time+1.5
      }
    }
    if(!(time<g.squeeze)&&p.progressInFile>head.progressInFile-.3)head=p
    const x=head.goalX,z=head.goalZ
    for(const side of [-.83,.83]){
      const a=x+side*head.cos,b=z-side*head.sin
      if(!free(a,b)||head.onPaving&&!paved(a,b,.1))g.squeeze=time+1.35
    }
  }
  g.head=head.id
  let lag=0
  for(let i=0;i<g.size;i++){
    const q=people[g.id+i]
    if(q===head||q.inStreet!==p.inStreet)continue
    const gap=Math.hypot(head.baseX-q.baseX,head.baseZ-q.baseZ)
    lag=Math.max(lag,gap+(q.child||head.child?.32:0))
  }
  if(lag>2.42)g.squeeze=time+1
  g.paceFactor=1-.8*smoothstep(lag,2.08,3.1)
  g.file=damp(g.file,g.squeeze>time?1:0,g.squeeze>time?3:1.4,dt)
}

function company(p,lead){
  const g=p.party
  if(!g||lead.inStreet!==p.inStreet)return
  const crossing=p.crossing?.phase==='committed'
  if(p===lead){
    p.aimX-=.4*(1-g.file)*p.cos
    p.aimZ+=.4*(1-g.file)*p.sin
    if(!crossing)p.walkSpeed*=g.paceFactor
    return
  }
  const dx=lead.baseX-p.baseX,dz=lead.baseZ-p.baseZ
  const distance=Math.hypot(dx,dz)
  // Local headings can point in opposite directions either side of a
  // tight bend. The order of the party follows the corridor through it.
  const align=lead.cos*p.cos+lead.sin*p.sin
  const separation=lead.progressInFile-p.progressInFile
  const lag=align>.78&&distance<1.8?dx*p.sin+dz*p.cos:separation
  const slot=p.slot||lead.slot
  const behind=slot===1?.92*g.file:.94*(1+g.file)
  const side=slot===1?.87*(1-g.file):.4*(1-g.file)
  const gap=lag-behind
  // Retain the companion's own line of sight through a tight turn.
  const together=clamp(align*2-.8,0,1)*(1-smoothstep(distance,1.9,3.4))
  const x=lead.baseX+(1.82-behind)*lead.sin+side*lead.cos
  const z=lead.baseZ+(1.82-behind)*lead.cos-side*lead.sin
  p.aimX+=together*(x-p.aimX)
  p.aimZ+=together*(z-p.aimZ)
  if(!crossing){
    const pace=lead.motion*lead.target
    const catchUp=Math.max(.8*lag,1.25*(distance-1.45))
    p.walkSpeed=clamp(Math.max(pace+.74*gap,catchUp),0,g.pace+.52)
  }
}

// Choose a place beside a window or on the frontage side of the flags.
// Make the choice once, not anew as the head turns to look at the shop.
// Keeping the jamb clear also leaves a route for people coming out.
function linger(p,until,kerb,paved,free){
  if(p.pause?.until!==until){
    const x=p.baseX,z=p.baseZ,c=p.cos,s=p.sin
    const d=p.call?.door,edge=kerb(x,z,s,c)
    const distance=d?(x-d.x)*d.nx+(z-d.z)*d.nz:0
    const across=d?Math.sign(s*d.nz-c*d.nx)*clamp(distance-.9,0,.64):-Math.sign(edge||0)*.5
    const forward=d?clamp((d.x-x)*s+(d.z-z)*c-1.15,0,.5):.24
    p.pause={x,z,until}
    for(const f of [1,.55]){
      const a=x+f*(forward*s+across*c),b=z+f*(forward*c-across*s)
      if(paved(a,b,.26)&&free(a,b)&&free((a+x)/2,(b+z)/2)){
        p.pause.x=a;p.pause.z=b;break
      }
    }
  }
  p.aimX=p.pause.x;p.aimZ=p.pause.z
  const gap=Math.hypot(p.aimX-p.baseX,p.aimZ-p.baseZ)
  p.walkSpeed=gap<.14?0:Math.min(.72,1.6*gap)
}

// Only form an agreement if trajectories actually converge. Keep the
// shoulder until clear; merely seeing a closer stranger cannot undo it.
function passing(p,time){
  const {neighbours:list,sin:s,cos:c}=p
  if(p.speaking||p.meeting)return
  if(p.passing){
    const q=p.passing.other
    const dx=q.baseX-p.baseX,dz=q.baseZ-p.baseZ
    if(q.inStreet===p.inStreet&&!q.visit&&time<p.passing.until&&
      dx*s+dz*c>-.92&&dx*dx+dz*dz<39)return
    p.passing=null
  }
  let best,priority=0,side=0
  for(let i=p.first;i<list.length;i++){
    const q=list[i],dx=q.baseX-p.baseX,dz=q.baseZ-p.baseZ
    if(dx>6)break
    if(p===q||p.party&&p.party===q.party||Math.abs(q.y-p.y)>.58||dx*dx+dz*dz>36)continue
    const along=dx*s+dz*c,across=dx*c-dz*s
    if(along<-.24)continue
    const align=q.sin*s+q.cos*c
    if(align>.7&&moving(q)&&p.walkSpeed<q.motion+.12&&!q.stuck&&!p.stuck)continue
    const vx=(q.vxLast??0)-s*p.walkSpeed,vz=(q.vzLast??0)-c*p.walkSpeed
    const t=clamp(-(vx*dx+vz*dz)/(.02+vx*vx+vz*vz),0,2.9)
    const distance=(dx+t*vx)**2+(dz+t*vz)**2
    if(distance>1.18||moving(q)&&Math.abs(align)<.58)continue
    const cost=(1.2-distance)/(t+.48)
    if(cost<=priority)continue
    best=q;priority=cost
    // Both people look at the other in their own local frame. Opposing
    // walkers keep the same hand. Near a tie, choose deterministically.
    side=q.passing?.other===p&&align<-.6?q.passing.side:Math.abs(across)<(align<-.6?.42:.19)?1:across<0?1:-1
  }
  if(!best)return
  if(p.party)p.party.squeeze=time+1.2
  p.passing={other:best,side,s,c,until:time+(best.route&&s*best.sin+c*best.cos>.65?5:3.1),committed:false}
}

// Holding a side does not mean holding the steering angle. Someone
// straightening to resume their errand is still passing on the same hand.
// Compare the two centres at their projected meeting, in the frame of
// the original approach (the view rotates considerably on a corner).
function shoulder(p,pass,ux,uz){
  const {other:q,s,c}=pass
  const dx=p.baseX-q.baseX,dz=p.baseZ-q.baseZ
  const vx=ux-(q.vxLast??0),vz=uz-(q.vzLast??0)
  const closing=vx*s+vz*c
  if(closing<.05)return 0
  const t=-(dx*s+dz*c)/closing
  if(t<0||t>2.9)return 0
  const offset=(dx+t*vx)*c-(dz+t*vz)*s
  return Math.abs(offset)>.3?Math.sign(offset):0
}

const routePoint={}
// Through a confined passage the next person coming towards us can
// appear before the last has cleared. Carry the same hand along both
// files and look one stride ahead so they can take up their places in
// time. On an open side, leave the choice of space to each pair.
function passage(p,time,free){
  if(p.meeting||p.speaking||time<p.vergeUntil||time<p.browseUntil||p.route.length-p.along<1.3)return
  const {x,z,heading}=p.route.at(p.along+Math.min(p.lookAhead??2.5,1.2),routePoint)
  const s=Math.sin(heading),c=Math.cos(heading)
  if(free(x+1.05*c,z-1.05*s)||free(x-1.05*c,z+1.05*s)||!free(x,z))return
  let other,nearest=9
  for(let i=p.first;i<p.neighbours.length;i++){
    const q=p.neighbours[i],dx=q.baseX-p.baseX,dz=q.baseZ-p.baseZ
    if(dx>9)break
    if(q===p||!moving(q)||q.sin*s+q.cos*c>-.65||Math.abs(q.y-p.y)>.58)continue
    const along=dx*s+dz*c
    if(along<-.7||along>=nearest||Math.abs(dx*c-dz*s)>1.1)continue
    nearest=along;other=q
  }
  const owner=p.party??p
  if(other)owner.opposed=time+2.1
  if(!(time<owner.opposed))return
  // Measure the interval for body centres from both actual walls.
  // The route may be offset, especially on a bend through a gateway.
  function edge(sign,x0=x,z0=z){
    let d=0
    for(const step of [.16,.08,.04,.02,.01,.005]){
      while(d+step<=1.05&&free(x0+sign*(d+step)*c,z0-sign*(d+step)*s))d+=step
    }
    return d
  }
  const l=edge(-1),r=edge(1)
  if(l+r>1.24)return
  if(p.party)p.party.squeeze=time+1.4
  // Wait alongside the mouth for a file already coming through. If
  // both arrive abreast, the first party keeps priority for the crossing.
  const t=(x-p.baseX)*s+(z-p.baseZ)*c
  const a=x-t*s,b=z-t*c
  if(t<.3||t>2)return
  if(other&&nearest>1.5&&l+r<.9){
    const inside=!free(other.baseX+c,other.baseZ-s)&&!free(other.baseX-c,other.baseZ+s)
    const first=(other.party?.id??other.id)<(p.party?.id??p.id)
    if(inside||first)for(const side of [1,-1]){
      const u=a+side*c,v=b-side*s
      if(!free(u,v)||!free((a+u)/2,(b+v)/2))continue
      p.aimX=u;p.aimZ=v
      p.walkSpeed=Math.min(p.walkSpeed,.58,Math.hypot(u-p.baseX,v-p.baseZ))
      return
    }
  }
  const margin=Math.min(.016,.1*(l+r)),d=r-margin
  const u=x+d*c,v=z-d*s
  if(!free(u,v)||!free((u+p.baseX)/2,(v+p.baseZ)/2)||!free(a,b))return
  const near=edge(1,a,b)-margin
  if(Math.abs(near-d)>.22)return
  const dx=u-a-near*c,dz=v-b+near*s,length=Math.hypot(dx,dz)
  p.aimX=u;p.aimZ=v
  p.inFile=true
  p.fileX=u;p.fileZ=v;p.fileSin=dx/length;p.fileCos=dz/length
}

// A voluntary walk on the road has an entry, a clear stretch and a way
// back to the flags. Do not charge a trip crossing the street to this use.
function verge(p,time,wet,kerb,paved,free,carts){
  const door=p.call?.door
  if(p.party||p.meeting||door&&(door.x-p.x)**2+(door.z-p.z)**2<5.5**2||
    p.speaking||p.crossing?.phase==='committed'||
    time<p.browseUntil||p.route.length-p.along<4){
    p.vergeUntil=0
    return
  }
  // Keep the surveyed kerb tangent. Measuring along the view back
  // towards the flags would cancel the walk as soon as we stepped out.
  const centre=p.route.at(p.along+2.5,routePoint)
  const s=Math.sin(centre.heading),c=Math.cos(centre.heading)
  const edge=kerb(p.goalX,p.goalZ,s,c)
  if(!edge||Math.abs(edge)>3.1||!paved(p.goalX,p.goalZ)||wet&&p.umbrella){
    p.vergeUntil=0
    return
  }
  const sign=Math.sign(edge)
  if(!(time<p.vergeUntil)){
    const keen=(p.seed>>>8)%100<(wet?6:p.pace<.91?14:p.passing?74:33)
    if(!keen||time<p.vergeCheck||!p.onPaving)return
    p.vergeCheck=time+3
    const d=edge+sign*.73
    for(let k=0;k<=3;k++){
      const x=p.goalX+c*d+k*.72*s,z=p.goalZ-s*d+k*.72*c
      if(!free(x,z)||paved(x,z)||carts.predict(p,x,z,1.65+.45*k)>.06)return
    }
    p.vergeUntil=time+6+p.id%9
    p.vergeCheck=p.vergeUntil+4
  }
  const d=edge+sign*(.65+.48*((p.seed>>>15)%53)/53)
  const x=p.goalX+c*d,z=p.goalZ-s*d
  if(!free(x,z)||carts.predict(p,x,z,1.7)>.1){p.vergeUntil=0;return}
  p.aimX=p.vergeX=x;p.aimZ=p.vergeZ=z
}

function invite(p,plans,eye,walking,flyer,wet,time,motor){
  const dx=p.aimX-p.baseX,dz=p.aimZ-p.baseZ
  const length=Math.hypot(dx,dz)
  const v=Math.min(p.walkSpeed,Math.sqrt(3.8*length))
  const s=length>.03?dx/length:p.sin,c=length>.03?dz/length:p.cos
  const pass=p.passing,team=p.crossing?.phase==='passing'?p.crossing.side:0
  plans.begin(p,v*s,v*c,team||pass?.side||0,!!team,p.stuck)
  const list=p.neighbours
  const pad=1.31+.275*Math.max(0,Math.hypot(p.vxLast,p.vzLast)-v)
  for(let i=p.first;i<list.length;i++){
    const q=list[i],x=q.baseX-p.baseX,z=q.baseZ-p.baseZ
    if(x>9)break
    if(q===p||Math.abs(q.y-p.y)>.58||x*x+z*z>81)continue
    const together=p.party&&p.party===q.party
    const align=p.sin*q.sin+p.cos*q.cos
    let vx=q.vxLast??0,vz=q.vzLast??0
    if(!moving(q)){vx=vz=0}
    // A neighbour must enter the expanding disc of reachable positions
    // before it can affect ANY of the candidate curves. Minimise squared
    // separation minus the squared radius over the prediction interval.
    const a=vx*vx+vz*vz-v*v,b=x*vx+z*vz-pad*v
    const t=a>0?clamp(-b/a,0,2.9):0
    if(x*x+z*z-pad*pad+Math.min(t*(2*b+a*t),2.9*(2*b+2.9*a))>0)continue
    const head=x*s+z*c
    // The first arrival keeps walking across a conflicting stream. A
    // follower absorbs a slowdown, the leader need not look backwards.
    if(head< -1.12&&align>.67)continue
    let weight=1
    if(together)weight=.68
    else if(Math.abs(align)<.67&&moving(q)){
      const a=head/Math.max(.25,v),b=-(x*q.sin+z*q.cos)/Math.max(.25,q.motion)
      if(a<b-.22||Math.abs(a-b)<=.22&&(p.party?.id??p.id)<(q.party?.id??q.id))weight=.31
    }
    const radius=p.escape?.other===q?.7:together?.77:wet&&p.umbrella&&q.umbrella?1.28:
      align>.76&&head>0&&moving(q)?1.29:1.04
    plans.include(x,z,vx,vz,radius,weight)
    if(p.party&&!together&&head>.1&&head<3.2&&Math.abs(x*c-z*s)<1.18)p.party.squeeze=time+1
  }
  if(walking&&p.distance<6&&Math.abs(eye.y-p.y-1.6)<1.15){
    const x=eye.x-p.baseX,z=eye.z-p.baseZ
    plans.include(x,z,0,0,1.16,1.5)
    p.attention=clamp(Math.atan2(x*c-z*s,x*s+z*c),-.78,.78)*(1-smoothstep(p.distance,2,5))
  }else p.attention=0
  if(flyer&&(flyer.x-p.baseX)**2+(flyer.z-p.baseZ)**2<81)
    plans.include(flyer.x-p.baseX,flyer.z-p.baseZ,0,0,2.28,2)
  motor?.avoid(p,plans)
  plans.finish()
}

export function streetMotion({free:streetClear,onFootway,kerb,elevation,mesh,carts,air,people}){
  const plans=trajectories(),index=neighbourhood(),settled=[]
  let now=0,frame=0,wet=false
  // Include a stopped motor at every stage from choosing a tangent
  // to taking the actual stride. Otherwise the planner keeps aiming
  // through the running board and the final clearance stops every step.
  const free=(x,z)=>streetClear(x,z)&&(!carts.fleet.motor||carts.fleet.motor.clear(x,z))

  // A traveller already shoulder to shoulder with someone needs a
  // tangent before they can step forward again. The same holds against
  // a wall or shaft. A curve clear at t=0.32 can still clip the obstacle
  // in its first few centimetres. Test the initial departure direction.
  function departure(p,ux,uz){
    const d=Math.hypot(ux,uz)
    if(d<.01)return p.stuck?8:0
    const s=ux/d,c=uz/d,a=p.baseX+s*.12,b=p.baseZ+c*.12
    // A planted turn can last several frames. Keep testing the bodies
    // at rest around us, including a trailing companion, even in frames
    // where the previous foot never moved far enough to touch anyone.
    for(let i=p.first;i<p.neighbours.length;i++){
      const q=p.neighbours[i],x=q.baseX-p.baseX,z=q.baseZ-p.baseZ
      if(x>.74)break
      if(p===q||x*x+z*z>.74**2||Math.abs(q.y-p.y)>.58)continue
      const reach=x*s+z*c
      if(reach<=0)continue
      const distance=Math.hypot(x,z)
      if(.12*reach>distance*(distance-bodySpace(p,q)))return 36
    }
    if(!free(p.baseX+.004*s,p.baseZ+.004*c)||!free(p.baseX+.04*s,p.baseZ+.04*c)||
      !free(a,b)||!Number.isFinite(carts.predict(p,a,b,0))||Math.abs(elevation(a,b)-p.y)>.23)return 36
    return 0
  }

  // A thin jamb can occupy only the very start of a line between two
  // clear samples. Leave the surface on a tangent, aiming for the first
  // point from which the rest of the approach comes back into view.
  // Keep that point until reached, including the pivot of a planted foot.
  function aroundCorner(p){
    const x=p.baseX,z=p.baseZ,dx=p.goalX-x,dz=p.goalZ-z
    const bearing=Math.atan2(dx,dz)
    let best=-Infinity,waypoint
    for(let i=0;i<=32;i++){
      const angle=bearing+(i%2===0?i:-i-1)*Math.PI/32
      const s=Math.sin(angle),c=Math.cos(angle)
      let reach=0
      for(const d of [.003,.02,.07,.15,.3,.48,.69,.92,1.17,1.43]){
        const a=x+d*s,b=z+d*c
        if(!free(a,b)||!Number.isFinite(carts.predict(p,a,b,d/p.pace)))break
        reach=d
      }
      if(reach<.15||departure(p,s,c))continue
      const a=x+reach*s,b=z+reach*c
      if(Math.abs(elevation(a,b)-p.y)>.225)continue
      let score=.5*reach-Math.hypot(p.goalX-a,p.goalZ-b)
      if(p.onPaving&&onFootway(a,b,.14))score+=.32
      if(free(a-.21*c,b+.21*s)&&free(a+.21*c,b-.21*s))score+=.45
      if(score+1.25<=best)continue
      if(mesh.straight(a,b,p.goalX,p.goalZ))score+=1.25
      if(score>best){waypoint=[a,b];best=score}
    }
    return waypoint
  }

  // Two people already shoulder to shoulder cannot start a forward
  // curve. Choose a tangent to the actual contact, and share the hand
  // until clear. A nearby carriage may need one particular side freed.
  function giveWay(p,crossing){
    const q=p.passing?.other
    if(!q||q.inStreet!==frame||Math.hypot(q.vxLast??0,q.vzLast??0)>.42)return
    const dx=q.baseX-p.baseX,dz=q.baseZ-p.baseZ,d=Math.hypot(dx,dz)
    if(d>1.22||d<.01)return
    const s=dx/d,c=dz/d
    const partner=q.escape?.other===p?q.escape:null
    const side=crossing?Math.sign((crossing.passX-p.baseX)*c-(crossing.passZ-p.baseZ)*s):0
    const hand=side||partner?.hand||p.passing.side
    let best=0,step
    for(const sign of [hand,-hand]){
      if(sign!==hand&&partner)break
      for(const back of [.075,.48,1.3]){
        const length=Math.sqrt(1+back*back)
        const u=(sign*c-back*s)/length,v=(-sign*s-back*c)/length
        if(departure(p,u,v))continue
        let reach=0
        for(let i=1;i<=9;i++){
          const r=i*.1,x=p.baseX+r*u,z=p.baseZ+r*v
          if(!free(x,z)||Math.abs(elevation(x,z)-p.y)>.225||carts.predict(p,x,z,r/.74)>.75)break
          let clear=true
          for(let j=p.first;j<p.neighbours.length;j++){
            const a=p.neighbours[j]
            if(a.baseX-x>.65)break
            if(a!==p&&Math.abs(a.y-p.y)<.58&&(a.baseX-x)**2+(a.baseZ-z)**2<bodySpace(p,a)**2){
              clear=false;break
            }
          }
          if(!clear)break
          reach=r
        }
        if(reach<.2)continue
        const merit=reach/length+(sign===hand?(crossing?.65:.15):0)
        if(merit<=best)continue
        best=merit
        const x=p.baseX+reach*u,z=p.baseZ+reach*v
        const path=[[x,z]]
        // Two half-steps can clear a shared opening. Carry on along the
        // edge for one stride before steering back into the stream.
        if(reach/length>.29&&mesh.straight(x,z,x+s,z+c))path.push([x+s,z+c])
        step={path,index:0,expires:now+3,other:q,hand:sign}
      }
    }
    if(step)p.escape=step
  }

  // Ease into a short return. A full stride can carry a brisk walker
  // past the waypoint before the next decision and turn them back to it.
  // Renew the detour only as we approach each successive corner.
  function followDetour(p){
    const e=p.escape
    while(e.index<e.path.length){
      const [x,z]=e.path[e.index]
      const distance=Math.hypot(x-p.baseX,z-p.baseZ)
      const next=e.path[e.index+1]
      const slip=(e.other||e.withdraw)&&e.index===0
      if(slip?distance<.1:distance<.09||distance<.44&&mesh.straight(p.baseX,p.baseZ,next?.[0]??p.goalX,next?.[1]??p.goalZ)){
        e.index++
        e.nearest=Infinity
        continue
      }
      if(distance+.09<(e.nearest??Infinity)){
        e.nearest=distance
        e.expires=Math.max(e.expires,now+2.4)
      }
      if(now>=e.expires)break
      p.aimX=x;p.aimZ=z
      p.walkSpeed=Math.min(p.walkSpeed,slip?Math.min(.79,.24+distance):.42+distance)
      p.nextPlan=Math.min(p.nextPlan,now+.15)
      return
    }
    p.escape=null
  }

  function choose(item,rows,slices,directions){
    const {person:p,at,options}=item
    if(p.inStreet!==frame||p.route!==item.route||p.direction!==item.direction||
      p.meeting!==item.meeting||!moving(p)||!p.tracked)return
    const ax=rows[at],az=rows[at+1],vx=rows[at+2],vz=rows[at+3]
    const horizon=p.focused?slices.length:5
    // A corner or doorway is a change in heading. Do not penalise a
    // candidate because extrapolation would carry on *through* the shop.
    const slip=(p.escape?.other||p.escape?.withdraw)&&p.escape.index===0
    const urgent=p.motorSide||p.escape?.other||p.crossing?.phase==='passing'&&p.crossing.passX!==undefined
    const reach=Math.max(slip?.14:.55,Math.hypot(p.aimX-p.baseX,p.aimZ-p.baseZ))
    const until=reach/Math.max(.01,Math.hypot(ax,az))
    const flags=p.onPaving&&onFootway(p.goalX,p.goalZ,.1)&&!p.meeting&&!(now<p.vergeUntil)
    const avoid=p.passing
    let best=Infinity,move=-1,side=0,visible=0,obstacle=false,horse=false
    for(let i=0;i<directions.length;i++){
      const j=options+3*i,ux=rows[j+1],uz=rows[j+2]
      let cost=rows[j]
      if(cost>=best)continue
      const hand=avoid&&!urgent?shoulder(p,avoid,ux,uz):0
      if(urgent)cost+=1.3*directions[i][2]**2+6*(1-directions[i][3])**2
      if(hand&&hand!==avoid.side)cost+=avoid.committed?(p.stuck?.65:4.5):.23
      if(p.braking||p.stuck)cost+=departure(p,ux,uz)
      if(cost>=best)continue
      let k=0
      for(;k<horizon;k++){
        const [t,a,b,d]=slices[k]
        if(k&&t>until+.1)break
        const x=p.baseX+a*vx+b*ux+d*ax,z=p.baseZ+a*vz+b*uz+d*az
        // Future points are preferences. An impossible first step,
        // however, can never be rescued by a good score further on.
        if(!free(x,z)){
          if(!i)obstacle=true
          cost+=k<2?24:8/(t*t)
          break
        }
        const risk=carts.predict(p,x,z,t)
        if(risk){
          if(!i)horse=true
          if(!Number.isFinite(risk)){cost+=k<2?32:9/(t*t);break}
          cost+=risk*(1.75-.44*t)
        }
        if(k===1){
          const l=free(x+.16*p.cos,z-.16*p.sin),r=free(x-.16*p.cos,z+.16*p.sin)
          if(!l||!r)cost+=l||r?.54:3.2
        }
        if(flags&&!onFootway(x,z,.09))cost+=wet?.18:avoid?.04:.095
        if(wet&&k<4&&!flags&&mesh.surface(x,z)==='gutter')cost+=.14
        if(cost>=best)break
      }
      if(cost<best){move=i;best=cost;side=hand;visible=k}
    }
    if(move<0)return
    const angle=directions[move][2]
    const plan=p.motionPlan??={}
    if(avoid&&side){
      if(avoid.committed&&side!==avoid.side)p.avoidReversals=(p.avoidReversals??0)+1
      avoid.side=side
      avoid.committed=true
    }
    plan.reason=p.escape?.other?'sidestep':horse||urgent?'carriage':p.meeting?'meeting':obstacle?'obstacle':
      p.yielding?'yield':avoid?'pass':p.stuck||p.escape?'detour':now<p.vergeUntil?'road':
      now<p.browseUntil?'browse':p.speaking?'conversation':!p.target?'wait':move?'adjust':'advance'
    plan.other=avoid?.other.id
    plan.side=avoid?.side??0;plan.until=avoid?.until
    plan.score=best;plan.angle=angle
    plan.vx=rows[options+3*move+1];plan.vz=rows[options+3*move+2]
    plan.points??=[]
    plan.samples??=slices.map(()=>[0,0])
    plan.points.length=visible
    for(let k=0;k<visible;k++){
      const [,a,b,d]=slices[k]
      plan.points[k]=plan.samples[k]
      plan.points[k][0]=p.baseX+a*vx+b*plan.vx+d*ax
      plan.points[k][1]=p.baseZ+a*vz+b*plan.vz+d*az
    }
    plan.time=now
  }

  function prepare(p){
    if(!p.tracked||p.localFrame!==frame-1||p.plannedRoute!==p.route){
      p.nextPlan=now;p.motionPlan=null;p.passing=null
      p.stuck=false;p.progressAt=now;p.anchorX=p.baseX;p.anchorZ=p.baseZ
      p.escape=null;p.vergeUntil=0
      p.motorSide=0
      p.plannedRoute=p.route
      if(!p.tracked)p.travelHeading=p.heading
    }
    p.localFrame=frame
    p.vxLast??=p.motion*p.sin
    p.vzLast??=p.motion*p.cos
    p.target=1
    p.aimX=p.goalX;p.aimZ=p.goalZ
    if(p.focused){
      if(!wet)rendezvous(p,p.neighbours,p.first,now,mesh,carts)
      encounters(p,p.neighbours,p.first,now,dtStep,people[p.party?.id??p.id],air,carts.quiet,mesh)
      if(p.waitFor){
        if(p.waitFor.meeting&&!p.waitFor.meeting.returning&&now<p.chatUntil)p.target=0
        else p.waitFor=null
      }
    }
    if(p.meeting)meetingStep(p,now)
    if(p.crossing?.phase==='committed')p.target=1
    regroup(p,people,now,dtStep,free,onFootway)
  }

  // Wait outside the wheel track. Inside it, finish a crossing or take
  // the nearer clear side. Don't let a companion or a shop stop set the
  // pace of that step, or turn back when the car briefly checks its pace.
  function makeWay(p,car){
    const pace=Math.min(p.approachPace,p.walkSpeed)
    const risk=motorApproach(car,p.baseX,p.baseZ,p.approachX*pace,p.approachZ*pace,.78)
    if(!risk){
      if(p.motorSide&&now<p.motorUntil&&free(p.motorX,p.motorZ)){
        p.aimX=p.motorX;p.aimZ=p.motorZ
        if(Math.hypot(p.aimX-p.baseX,p.aimZ-p.baseZ)<.12)return 0
        return 2.05
      }
      return
    }
    const {side,across,edge}=risk
    if(Math.abs(side)>edge+1)return
    if(Math.abs(side)>=edge){
      p.motorSide=Math.sign(side)
      p.motorX=p.baseX;p.motorZ=p.baseZ
      p.motorUntil=now+.3
      return 0
    }
    const hand=p.motorSide||Math.sign(Math.abs(side)>.45?side:across||side)||1
    for(const target of [hand,-hand]){
      const d=target*(edge+.35)-side,n=Math.ceil(Math.abs(d)/.22)
      let i=1
      for(;i<=n;i++){
        const x=p.baseX+d*car.c*i/n,z=p.baseZ+d*car.s*i/n
        if(!free(x,z)||!carts.clear(x,z,0)||Math.abs(elevation(x,z)-p.y)>.23)break
      }
      if(i<=n)continue
      p.motorSide=target;p.motorUntil=now+.55
      p.aimX=p.motorX=p.baseX+d*car.c
      p.aimZ=p.motorZ=p.baseZ+d*car.s
      return 2.05
    }
  }

  function plan(p,eye,walking,flyer){
    p.walkSpeed=(p.meeting?p.pace:p.motion)*p.target
    if(p.party)company(p,people[p.party.head??p.party.id])
    if(!p.party&&!p.meeting&&!p.waitFor&&p.onPaving&&p.motion>0&&
      (now<p.browseUntil||p.speaking&&p.target<.2)){
      linger(p,p.speaking?p.chatUntil:p.browseUntil,kerb,onFootway,free)
    }
    p.walkSpeed=Math.min(p.walkSpeed,p.trafficPace??Infinity)
    if(p.yielding)p.walkSpeed=0
    const motor=carts.fleet.motor,previous=p.motorSide
    const hurry=motor&&makeWay(p,motor)
    if(hurry===undefined)p.motorSide=0
    else{
      p.walkSpeed=hurry
      p.inFile=false;p.vergeUntil=0
      p.yielding=!hurry
    }
    if(previous!==p.motorSide)p.nextPlan=now
    p.look=damp(p.look??0,clamp((p.attention??0)+(p.trafficLook??0),-1.05,1.05),6,dtStep)
    if(now<p.nextPlan)return
    p.nextPlan=now+(p.motorSide?.09:(p.focused?.18:.29)+.016*(p.id%5))
    p.vergeX=p.vergeZ=undefined
    p.inFile=false
    const moved=(p.baseX-p.anchorX)**2+(p.baseZ-p.anchorZ)**2
    if(moved>.48**2||p.walkSpeed<.2||p.meeting||p.speaking){
      p.progressAt=now;p.anchorX=p.baseX;p.anchorZ=p.baseZ;p.stuck=false
    }
    if(hurry)return invite(p,plans,eye,walking,flyer,wet,now,motor)
    if(!p.escape&&p.limitBy==='wall'&&motor){
      const point=carts.fleet.motor.corner(p)
      if(point&&free(...point))p.escape={path:[point],index:0,expires:now+2.4,withdraw:true}
    }
    if(!p.escape&&p.limitBy==='wall'&&!(now<p.nextCorner)){
      const point=aroundCorner(p)
      p.nextCorner=now+1.35
      if(point){
        p.escape={path:[point],index:0,expires:now+3}
        p.replans=(p.replans??0)+1
      }
    }
    if(now-p.progressAt>1.8){
      p.stuck=true
      if(!p.escape&&!(now<p.checkDetour)){
        p.checkDetour=now+2.5
        p.blockedAttempts=(p.blockedAttempts??0)+1
        // In the angle between a post and a wall the route can be clear
        // beyond the first few centimetres. Step back out of the angle
        // even if there is also someone waiting to pass further ahead.
        if(now-p.progressAt>3&&!free(p.baseX+.045*p.sin,p.baseZ+.045*p.cos)){
          const point=aroundCorner(p)
          if(point){
            const dx=point[0]-p.baseX,dz=point[1]-p.baseZ
            const t=Math.min(1,.55/Math.hypot(dx,dz))
            p.escape={path:[[p.baseX+t*dx,p.baseZ+t*dz]],index:0,expires:now+2,withdraw:true}
            p.replans=(p.replans??0)+1
          }
        }
        // A genuine blockage can put a wall between us and the next
        // visible part of the corridor. Ask for a short static join once.
        if(!p.escape&&!mesh.straight(p.baseX,p.baseZ,p.goalX,p.goalZ)){
          const path=mesh.connect(p.baseX,p.baseZ,p.goalX,p.goalZ)
          if(path?.length>2){
            p.escape={path,index:1,expires:now+6}
            p.replans=(p.replans??0)+1
          }
        }
        if(!p.escape&&!p.passing&&p.crossing?.phase!=='waiting'){
          const point=aroundCorner(p)
          if(point){p.escape={path:[point],index:0,expires:now+3};p.replans=(p.replans??0)+1}
        }
      }
    }
    if(!p.walkSpeed){
      p.passing=null
      const plan=p.motionPlan??={}
      plan.reason=p.yielding?'yield':p.speaking?'conversation':now<p.browseUntil?'browse':'wait'
      plan.vx=plan.vz=plan.angle=plan.side=plan.score=0
      plan.other=plan.until=undefined
      plan.time=now
      if(plan.points)plan.points.length=0
      return
    }
    passing(p,now)
    const crossing=p.crossing?.phase==='passing'&&p.crossing.passX!==undefined?p.crossing:null
    if(!crossing&&!p.escape)passage(p,now,free)
    if(p.inFile){
      p.escape=null
      p.vergeUntil=0
    }else if(!p.escape&&p.stuck&&!(now<p.offerAgain)){
      p.offerAgain=now+.9
      giveWay(p,crossing)
    }
    if(p.escape?.other||p.escape?.withdraw)followDetour(p)
    else if(crossing&&free(crossing.passX,crossing.passZ)){
      p.aimX=crossing.passX;p.aimZ=crossing.passZ
      p.vergeUntil=0
    }else if(p.escape)followDetour(p)
    else if(!p.inFile)verge(p,now,wet,kerb,onFootway,free,carts)
    invite(p,plans,eye,walking,flyer,wet,now,carts.fleet.motor)
  }

  // Follow the selected velocity from the previous actual stride.
  // At speed take a shallow arc, then brake and turn on the planted
  // foot if the destination lies round a sharp corner.
  function stride(p,eye,walking,flyer){
    const {motionPlan:goal,baseX:x,baseZ:z,vxLast:vx,vzLast:vz}=p
    const dt=dtStep,previous=Math.hypot(vx,vz)
    // In a passage, tuck in before going forward. A small lateral miss
    // leaves two opposing shoulders locked even when both ends are clear.
    const lateral=p.inFile?(p.fileX-x)*p.fileCos-(p.fileZ-z)*p.fileSin:0
    const shift=p.inFile&&Math.abs(lateral)>.006&&previous<.54
    const u=p.inFile?.87*p.fileSin+lateral*p.fileCos:goal?goal.vx:p.walkSpeed*p.sin
    const v=p.inFile?.87*p.fileCos-lateral*p.fileSin:goal?goal.vz:p.walkSpeed*p.cos
    const wanted=Math.min(p.walkSpeed,Math.hypot(u,v))
    const bearing=wanted>.04?Math.atan2(u,v):p.travelHeading??p.heading
    // Make room with one short sideways step. Turning the entire body
    // towards a neighbour first can consume the whole gap before either
    // walker has moved. Keep facing along the passage while giving way.
    const aside=dt>0&&p.walkSpeed>0&&!p.motorSide&&(shift||(p.escape?.other||p.escape?.withdraw)&&p.escape.index===0&&previous<.54)
    const yaw=previous>.04&&!p.aside?Math.atan2(vx,vz):p.travelHeading??p.heading
    const turn=Math.atan2(Math.sin(bearing-yaw),Math.cos(bearing-yaw))
    const limit=dt*(p.motorSide?5.1:2.36-.91*smoothstep(previous,.12,1.32))
    const facing=yaw+clamp(turn*(1-Math.exp(-6.8*dt)),-limit,limit)
    const target=wanted*Math.max(0,Math.cos(bearing-facing))
    let speed=clamp(target,previous-3.6*dt,previous+(p.motorSide?4.2:2.15)*dt)
    if(aside){
      const a=shift?x+lateral*p.fileCos:p.escape.path[0][0]
      const b=shift?z-lateral*p.fileSin:p.escape.path[0][1]
      const d=Math.hypot(a-x,b-z)
      const pace=Math.min(.46,p.walkSpeed,d/dt,6*d)
      const dx=(a-x)*pace/Math.max(d,.001)-vx,dz=(b-z)*pace/Math.max(d,.001)-vz
      const t=Math.min(1,2.15*dt/Math.max(.001,Math.hypot(dx,dz)))
      p.stepX=dt*(vx+dx*t);p.stepZ=dt*(vz+dz*t)
      speed=Math.hypot(vx+dx*t,vz+dz*t)
      p.travelHeading=yaw
    }else{
      p.travelHeading=facing
      p.stepX=speed*dt*Math.sin(facing);p.stepZ=speed*dt*Math.cos(facing)
    }
    p.aside=!!aside
    p.fraction=1
    p.limitBy=null
    p.stepY=p.y
    if(speed<.001)return
    const a=x+p.stepX,b=z+p.stepZ
    p.stepY=elevation(a,b)
    if(!free(a,b))p.limitBy='wall'
    else if(!Number.isFinite(carts.predict(p,a,b,0)))p.limitBy='team'
    else if(Math.abs(p.stepY-p.y)>.235)p.limitBy='level'
    else if(flyer&&(a-flyer.x)**2+(b-flyer.z)**2<1.95**2&&(a-flyer.x)**2+(b-flyer.z)**2<(x-flyer.x)**2+(z-flyer.z)**2)p.limitBy='flyer'
    else if(walking&&p.distance<2&&(a-eye.x)**2+(b-eye.z)**2<.58**2&&(a-eye.x)**2+(b-eye.z)**2<(x-eye.x)**2+(z-eye.z)**2)p.limitBy='observer'
    if(p.limitBy)p.fraction=0
  }

  // A last bound on closing distance. Share only the distance available
  // *now*, never assume that a traveller in front will take their step.
  // This can shorten a stride; it cannot change heading or move someone
  // backwards. All pairs see the same proposed steps.
  function clearance(p){
    const list=p.neighbours
    for(let i=p.first;i<list.length;i++){
      const q=list[i],x=q.baseX-p.baseX,z=q.baseZ-p.baseZ
      if(x>1.75)break
      if(q===p||Math.abs(q.y-p.y)>.58||x*x+z*z>1.75**2)continue
      const closing=x*p.stepX+z*p.stepZ
      if(closing<=0)continue
      const other=moving(q)?Math.max(0,-x*q.stepX-z*q.stepZ):0
      const d=Math.sqrt(x*x+z*z)
      const room=Math.max(0,d-bodySpace(p,q))*d
      if(room<p.fraction*(closing+other)){
        p.fraction=room/(closing+other)
        p.limitBy=q.id
      }
    }
  }

  function advance(p){
    const dt=dtStep
    if(p.fraction>0&&p.fraction<1){
      const x=p.baseX+p.fraction*p.stepX,z=p.baseZ+p.fraction*p.stepZ
      if(!free(x,z)||Math.abs(elevation(x,z)-p.y)>.235||!Number.isFinite(carts.predict(p,x,z,0)))p.fraction=0
    }
    const f=p.fraction
    if(f<.999){
      if(!p.braking&&Math.hypot(p.vxLast,p.vzLast)>.32)p.emergencyStops=(p.emergencyStops??0)+1
      p.braking=true
    }else p.braking=false
    p.x=p.lastX=p.baseX+f*p.stepX
    p.z=p.lastZ=p.baseZ+f*p.stepZ
    p.y=f===1?p.stepY:elevation(p.x,p.z)
    p.groundX=p.x;p.groundZ=p.z
    p.lastFrame=frame
    p.heading=p.travelHeading
    p.sin=Math.sin(p.heading);p.cos=Math.cos(p.heading)
    if(dt){
      p.vxLast=f*p.stepX/dt;p.vzLast=f*p.stepZ/dt
      p.speed=Math.hypot(p.vxLast,p.vzLast)/(p.party?.pace??p.pace)
      p.gait=p.speed
      if(!p.slot&&p.party)p.party.speed=p.speed
    }
    p.onPaving=!!onFootway(p.x,p.z)
    p.roadOffset=!p.onPaving&&now<p.vergeUntil?1:0
  }

  let dtStep
  function step(near,time,dt,eye,walking,flyer,worker,tick){
    frame=tick;now=time;dtStep=dt
    const snow=air.snow?.value
    wet=!!(air.wetness.value||snow)
    settled.length=0
    for(const p of near){
      p.inStreet=frame
      if(snow&&moving(p))p.motion*=p.child||p.pace<.91?.8:.89
      if(p.tracked||!moving(p))settled.push(p)
    }
    if(settled.length!==near.length)for(const p of near)if(!p.tracked&&moving(p)){
      arrive(p,settled,carts,free,elevation)
      p.onPaving=!!onFootway(p.baseX,p.baseZ)
      p.y=elevation(p.baseX,p.baseZ)
      settled.push(p)
    }
    carts.interact(near,time)
    index(near)
    plans.decisions(worker,choose)
    for(const p of near){
      if(moving(p))prepare(p)
      else if(p.counter)atCounter(p,now,dt)
    }
    for(const p of near)if(moving(p))plan(p,eye,walking,flyer)
    plans.submit(worker)
    for(const p of near)if(moving(p))stride(p,eye,walking,flyer)
    for(const p of near)if(moving(p))clearance(p)
    for(const p of near)if(moving(p))advance(p)
  }
  return {step}
}
