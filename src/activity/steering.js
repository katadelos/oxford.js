// Predict on the previous frame, before the first person has stepped.
// The horizon is longer for a fast walker. Remember which shoulder was
// offered until clear, even when the two trajectories become parallel.
export function anticipate(p,near,first,time,room,wet){
  if(time<p.scanAt)return
  p.scanAt=time+.16+.023*(p.id%4)
  const horizon=3+Math.min(2.7,p.pace*1.45)
  const pace=p.motion*(p.party?.speed??p.speed)
  let risk=0,shift=0,attention=0
  for(let j=first;j<near.length;j++){
    const q=near[j],x=q.baseX-p.baseX,z=q.baseZ-p.baseZ
    if(x>9)break
    if(p===q||p.party&&p.party===q.party||Math.abs(p.y-q.y)>.55||x*x+z*z>81)continue
    const ahead=x*p.sin+z*p.cos
    if(ahead<.6)continue
    const other=q.route?q.motion*(q.party?.speed??q.speed):0
    const dx=q.sin*other-p.sin*pace,dz=q.cos*other-p.cos*pace
    const t=-(x*dx+z*dz)/(.01+dx*dx+dz*dz)
    if(t<0||t>horizon)continue
    const a=x+t*dx,b=z+t*dz,dist=Math.hypot(a,b)
    const gap=wet&&p.umbrella&&q.umbrella?1.18:.98
    if(dist>gap)continue
    const cost=(gap-dist)*(1-t/horizon)
    if(cost<risk)continue
    const across=x*p.cos-z*p.sin
    const opposed=p.sin*q.sin+p.cos*q.cos<-.65
    let side=p.offer===q?p.shoulder:opposed?1:across>0?-1:1
    const open=sign=>room(p,p.baseX+p.sin*.82+sign*p.cos*.48,p.baseZ+p.cos*.82-sign*p.sin*.48)
    if(!open(side)){
      if(!open(-side))continue
      side=-side
    }
    risk=cost
    p.offer=q;p.shoulder=side
    shift=side*Math.min(.54,cost*.83)
    attention=Math.atan2(across,ahead)*.55
    if(p.party&&t<3.7)p.party.squeeze=time+1
  }
  if(!risk)p.offer=null
  p.foresee=shift;p.attention=attention
}

// Follow the desired velocity with a bounded acceleration. Contact and
// collision corrections still have the last word. Never integrate a jump
// after changing viewpoints or after an indoor visit.
export function stride(p,dt,move){
  if(!p.tracked||!dt||!p.focused||p.steps)return
  const ux=p.x-p.baseX,uz=p.z-p.baseZ
  const x=p.vxLast===undefined?ux:p.vxLast*dt,z=p.vzLast===undefined?uz:p.vzLast*dt
  const prev=Math.hypot(x,z),desired=Math.hypot(ux,uz)
  if(prev<.32*dt){
    const speed=Math.min(desired,prev+2.8*dt*dt)
    if(desired>speed)move(p,p.baseX+ux*speed/desired,p.baseZ+uz*speed/desired)
    return
  }
  const angle=Math.atan2(ux*z-uz*x,ux*x+uz*z)
  // Brake before a tight bend. At walking speed a turn needs a radius,
  // while someone almost stationary can pivot on a planted foot.
  const limit=dt*(1.85+2.8*Math.max(0,1-prev/dt))
  const turn=Math.min(limit,Math.max(-limit,angle))
  const speed=Math.min(prev+2.8*dt*dt,Math.max(prev-5.2*dt*dt,
    desired*Math.max(0,Math.cos(angle-turn))))
  const c=Math.cos(turn)*speed/prev,s=Math.sin(turn)*speed/prev
  move(p,p.baseX+x*c+z*s,p.baseZ+z*c-x*s)
}

export function rememberStride(p,dt){
  if(p.tracked&&dt>0){
    p.vxLast=(p.x-p.baseX)/dt;p.vzLast=(p.z-p.baseZ)/dt
  }else p.vxLast=p.vzLast=undefined
}

// Beyond the vehicle interaction area, refresh a cheap following decision
// three times a second. For distant streets the journey clock suffices.
export function distantWalkers(){
  let next=0
  const band=[]
  return (people,time,range,leader)=>{
    if(time<next)return
    next=time+.33
    band.length=0
    for(const p of people)if(p.route&&!p.visit&&p.progress===undefined&&p.distance>=range&&p.distance<150)band.push(p)
    band.sort((a,b)=>a.x-b.x)
    for(let i=0;i<band.length;i++){
      const p=band[i]
      for(let j=i-1;j>=0;j--){
        const q=band[j],dx=p.x-q.x,dz=p.z-q.z
        if(dx>3)break
        if(Math.abs(dz)>3||p.party&&q.party===p.party||Math.abs(p.y-q.y)>.55)continue
        if(Math.abs(dx*p.cos-dz*p.sin)>.8)continue
        if(p.party)p.party.squeeze=time+1
        if(q.party)q.party.squeeze=time+1
        if(p.cos*q.cos+p.sin*q.sin<.8)continue
        const ahead=dx*p.sin+dz*p.cos
        const rear=leader(ahead>=0?q:p)
        rear.cruiseUntil=time+.4
        rear.cruise=Math.min(1,.52+.19*Math.abs(ahead))
      }
    }
  }
}
