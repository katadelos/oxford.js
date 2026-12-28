import {MathUtils} from 'three'

const {damp,clamp,smoothstep}=MathUtils

// A stallholder and the customer opposite can meet each other's eye
// across the case. Stay on the same frontage and ignore the next aisle.
// A passer-by gets a glance, a waiting customer gets a reply.
export function atCounter(p,time,dt){
  let look=0,other,nearest=3.25
  for(let i=p.first;i<p.neighbours.length;i++){
    const q=p.neighbours[i],dx=q.baseX-p.baseX,dz=q.baseZ-p.baseZ
    if(dx>3.25)break
    if(q.vendor===p.vendor||q.visit||Math.abs(q.y-p.y)>.24)continue
    const along=p.sin*dx+p.cos*dz,across=p.cos*dx-p.sin*dz
    if(along<.6||Math.abs(across)>1.48)continue
    const distance=Math.hypot(along,across)
    if(distance>=nearest||(!q.route&&q.sin*dx+q.cos*dz>-.6))continue
    other=q;nearest=distance;look=Math.atan2(across,along)
  }
  p.socialLook=damp(p.socialLook,look,5,dt)
  const waiting=other&&(!other.route||time<other.browseUntil)
  // Take turns with a short listening pause. Both use the vendor's clock.
  const turn=time+(p.vendor?p.phase:other?.phase??0)
  p.talking=!!waiting&&Math.sin(turn*1.14)*(p.vendor?1:-1)>.17
}

// An acquaintance is a stable pair, independent of frame or camera order.
// Meet only on a broad, clear walk. A nod in passing needs much less room.
function meet(p,q,time,distance,mesh){
  if(q.visit||!q.route||q.id<=p.id||time<p.nextHello||time<q.nextHello||
    distance>3.5||distance<1.65||p.sin*q.sin+p.cos*q.cos>-.6)return
  const pair=(Math.imul(p.id+31,73856093)^Math.imul(q.id+1,19349663))>>>0
  if(pair%9||!mesh.straight(p.baseX,p.baseZ,q.baseX,q.baseZ))return
  // A passing agreement with the friend being greeted can become a
  // conversation. Keep promises to everyone else, including drivers.
  const stop=pair%18===0&&!p.party&&!q.party&&!p.yielding&&!q.yielding&&
    (!p.passing||p.passing.other===q)&&(!q.passing||q.passing.other===p)&&
    p.onPaving&&q.onPaving&&p.route.onFootway?.(p.x,p.z,.42)&&q.route.onFootway?.(q.x,q.z,.42)
  for(const a of [p,q]){
    a.friend=a===p?q:p
    a.hello=time
    a.nextHello=time+48
    a.greetings=(a.greetings??0)+1
    if(stop){
      a.passing=null
      a.chatUntil=time+3.8+pair%4
      a.conversations=(a.conversations??0)+1
    }
  }
}

export function encounters(p,near,first,time,dt,lead,air,quiet,mesh){
  let focus=0
  const wet=air.wetness.value||air.snow?.value
  if(!(time<p.noticeAt)){
    p.noticeAt=time+.32
    p.interest=0
    for(let i=first;i<near.length;i++){
      const q=near[i],dx=q.baseX-p.baseX,dz=q.baseZ-p.baseZ
      if(dx>4)break
      if(p===q||p.party&&p.party===q.party||Math.abs(p.y-q.y)>.55||dx*dx+dz*dz>16)continue
      const ahead=dx*p.sin+dz*p.cos
      if(ahead<.25)continue
      if(!wet)meet(p,q,time,Math.hypot(dx,dz),mesh)
      if(!q.route&&(q.vendor||q.talking)){
        p.interest=Math.atan2(dx*p.cos-dz*p.sin,ahead)
        if(!p.party&&!wet&&p.onPaving&&p.purpose==='shopping'&&ahead<2&&
          !(time<p.nextBrowse)&&p.route.onFootway?.(p.x,p.z,.48)){
          p.browseUntil=time+2+p.id%3
          p.nextBrowse=time+60
        }
      }
    }
  }
  if(p.friend){
    const q=p.friend,dx=q.baseX-p.baseX,dz=q.baseZ-p.baseZ
    if(time>p.hello+2&&!(time<p.chatUntil)||dx*dx+dz*dz>25||!q.tracked){
      p.friend=null;p.chatUntil=0
    }else{
      focus=Math.atan2(dx*p.cos-dz*p.sin,dx*p.sin+dz*p.cos)
      if(time<p.chatUntil){
        lead.target=Math.min(lead.target,smoothstep(Math.hypot(dx,dz),1.65,2.65))
      }
    }
  }
  p.speaking=!!p.friend&&time<p.chatUntil
  if(time<p.browseUntil&&p.onPaving)lead.target=0
  if(!focus)focus=p.interest*.54
  // Look down the road before leaving the flags. This is independent
  // of the driver's yield decision and cannot freeze a committed crossing.
  if(p.onPaving&&!(time<p.kerbCheck)){
    p.kerbCheck=time+.25
    if(!p.route.onFootway?.(p.x+.95*p.sin,p.z+.95*p.cos)){
      if(!quiet(p.x,p.z))p.checkUntil=time+.42
      if(p.lady){
        if(!(time<p.gatherUntil))p.gatherStart=time
        p.gatherUntil=time+1.15
      }
    }
  }
  if(time<p.checkUntil){
    focus=p.id%2?1.05:-1.05
    lead.target=Math.min(lead.target,.71)
  }
  const look=clamp(focus+(p.windowLook??0),-1.25,1.25)
  p.socialLook=damp(p.socialLook??0,look,5,dt)
  if(wet&&p.umbrella&&p.onPaving)lead.target=Math.min(lead.target,.96)
}

// Friends on opposite sides only cross when both have a clear view and
// the street is quiet. Return to the same point of the paused journey.
export function rendezvous(p,near,first,time,mesh,traffic){
  if(p.party||p.visit||p.passing||p.friend||p.meeting||!p.tracked||!p.onPaving||
    time<p.nextHello||time<p.nextSearch||p.motion<.6)return
  p.nextSearch=time+.75
  if(!traffic.quiet(p.baseX,p.baseZ))return
  for(let i=first;i<near.length;i++){
    const q=near[i],dx=q.baseX-p.baseX,dz=q.baseZ-p.baseZ
    if(dx>9)break
    if(q.id<=p.id||!q.route||!q.tracked||!q.focused||!q.onPaving||q.party||q.visit||
      q.passing||q.friend||q.meeting||time<q.nextHello||q.motion<.6||Math.abs(q.y-p.y)>.5)continue
    if((Math.imul(p.id+17,107)^q.id)%29)continue
    const distance=Math.hypot(dx,dz)
    if(distance<4||distance>9||Math.abs(dx*p.sin+dz*p.cos)>2)continue
    if(!traffic.quiet(q.baseX,q.baseZ)||!mesh.straight(p.baseX,p.baseZ,q.baseX,q.baseZ))continue
    const line=[[p.baseX,p.baseZ],[q.baseX-dx/distance,q.baseZ-dz/distance]]
    if(line.some(([x,z])=>!traffic.clear(x,z,3)))continue
    const seconds=(distance-1)/p.pace
    p.meeting={line,index:1,wait:0,returning:false,until:time+2*seconds+7}
    p.meetings=(p.meetings??0)+1
    for(const a of [p,q]){
      a.friend=a===p?q:p
      a.hello=time;a.nextHello=time+100;a.chatUntil=time+seconds+3
      a.greetings=(a.greetings??0)+1
      a.conversations=(a.conversations??0)+1
    }
    q.waitFor=p
    return
  }
}

export function meetingStep(p,time){
  const m=p.meeting
  if(!m)return
  if(!p.tracked||time>=m.until){p.meeting=null;return}
  if(!m.returning&&m.index===m.line.length){
    m.wait||=time+2.4
    if(time>=m.wait){m.returning=true;m.index-=2}
  }
  const [x,z]=m.line[Math.min(m.index,m.line.length-1)]
  const dx=x-p.baseX,dz=z-p.baseZ
  if(dx*dx+dz*dz<.14**2){
    if(m.returning&&m.index===0){p.meeting=null;return}
    if(m.index<m.line.length)m.index+=m.returning?-1:1
  }
  p.aimX=x;p.aimZ=z
  p.target=m.wait&&!m.returning?0:1
}
