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

// Predict shoulder choices and distant walking speeds off the presentation
// thread. Each message owns one buffer until the worker hands it back.
// Only the street solver may commit a prediction to an actor.
function planning(anticipate,distantWalkers){
  const band=[],people=[],leaders=new Map(),cruise=distantWalkers()
  const byId=new Map(),pool=[],parties=[]
  const leader=p=>p.party??p
  // The solver checks the suggested shoulder against the live pavement
  // and traffic only when the prediction finds a conflict.
  const room=()=>true
  self.onmessage=({data:{rows,count,time,wet,range,follow}})=>{
    band.length=people.length=0
    leaders.clear()
    byId.clear()
    for(let i=0;i<count;i+=16){
      const id=rows[i],group=rows[i+1]
      let party
      if(group>=0){
        party=leaders.get(group)
        if(!party){
          party=parties[leaders.size]??={}
          party.id=group;party.speed=rows[i+8]
          party.squeeze=party.cruiseUntil=party.cruise=undefined
          leaders.set(group,party)
        }
      }
      const p=pool[people.length]??={}
      p.i=i;p.id=id;p.party=party
      p.x=p.baseX=rows[i+2];p.z=p.baseZ=rows[i+3];p.y=rows[i+4]
      p.sin=rows[i+5];p.cos=rows[i+6];p.motion=rows[i+7];p.speed=rows[i+8]
      p.pace=rows[i+9];p.umbrella=rows[i+10];p.route=rows[i+11]
      p.distance=rows[i+12];p.shoulder=rows[i+15]
      p.scanAt=p.offer=p.foresee=p.attention=p.cruiseUntil=p.cruise=undefined
      people.push(p)
      if(p.distance<range){
        band.push(p)
        byId.set(id,p)
      }
    }
    band.sort((a,b)=>a.baseX-b.baseX||a.id-b.id)
    let first=0
    for(const p of band){
      if(!rows[p.i+13])continue
      while(p.baseX-band[first].baseX>9)first++
      const offered=rows[p.i+14]
      if(offered>=0)p.offer=byId.get(offered)
      anticipate(p,band,first,time,room,wet)
    }
    if(follow)cruise(people,time,range,leader)
    for(const p of people){
      const i=p.i
      rows[i+5]=p.foresee??0;rows[i+6]=p.attention??0
      rows[i+7]=p.offer?.id??-1;rows[i+8]=p.shoulder??0
      rows[i+9]=p.party?.squeeze??0
      rows[i+10]=leader(p).cruiseUntil??0;rows[i+11]=leader(p).cruise??1
    }
    postMessage({rows,count,time,wet},[rows.buffer])
  }
}

export function streetPlanner(){
  const url=URL.createObjectURL(new Blob(['(',planning.toString(),')(',anticipate.toString(),',',distantWalkers.toString(),')'],{type:'text/javascript'}))
  const worker=new Worker(url)
  URL.revokeObjectURL(url)
  let followAt=0,pending=false,result,rows=new Float64Array(16*256)
  worker.onmessage=e=>{result=e.data;pending=false}
  function plan(local,people,time,wet,range,room){
    if(pending)return
    if(result){
      const reply=result
      result=null
      rows=reply.rows
      if(time-reply.time<.15&&!!wet===reply.wet)for(let i=0;i<reply.count;i+=16){
        const p=people[rows[i]]
        if(!p||p.visit||(p.baseX-rows[i+2])**2+(p.baseZ-rows[i+3])**2>1&&rows[i+12]<range)continue
        if(rows[i+13]){
          p.foresee=rows[i+5];p.attention=rows[i+6]
          p.offer=people[rows[i+7]]??null;p.shoulder=rows[i+8]
          if(p.offer){
            const x=p.baseX+p.sin*.82,z=p.baseZ+p.cos*.82
            const dx=p.shoulder*p.cos*.48,dz=-p.shoulder*p.sin*.48
            if(!room(p,x+dx,z+dz)){
              if(room(p,x-dx,z-dz)){
                p.foresee=-p.foresee;p.shoulder=-p.shoulder
              }else{
                p.foresee=0;p.attention=0;p.offer=null
              }
            }
          }
        }
        if(p.party&&rows[i+9])p.party.squeeze=Math.max(p.party.squeeze??0,rows[i+9])
        if(rows[i+10]){
          const lead=p.party?people[p.party.id]:p
          lead.cruiseUntil=rows[i+10];lead.cruise=rows[i+11]
        }
      }
    }
    const follow=time>=followAt
    if(!follow&&!local.some(p=>p.focused&&p.distance<range&&p.route&&!p.visit&&!(time<p.scanAt)))return
    if(follow)followAt=time+.33
    if(rows.length<local.length*16)rows=new Float64Array(local.length*32)
    let i=0
    for(const p of local){
      if(p.distance>=150||p.progress!==undefined)continue
      const near=p.distance<range
      if(!near&&!follow)continue
      const scan=p.focused&&near&&p.route&&!p.visit&&!(time<p.scanAt)
      if(scan)p.scanAt=time+.16+.023*(p.id%4)
      rows[i]=p.id;rows[i+1]=p.party?.id??-1
      rows[i+2]=near?p.baseX:p.x;rows[i+3]=near?p.baseZ:p.z;rows[i+4]=p.y
      rows[i+5]=p.sin;rows[i+6]=p.cos;rows[i+7]=p.motion;rows[i+8]=p.party?.speed??p.speed
      rows[i+9]=p.pace;rows[i+10]=+!!p.umbrella;rows[i+11]=+(!!p.route&&!p.visit)
      rows[i+12]=p.distance;rows[i+13]=+!!scan;rows[i+14]=p.offer?.id??-1;rows[i+15]=p.shoulder??0
      i+=16
    }
    if(!i)return
    pending=true
    worker.postMessage({rows,count:i,time,wet:!!wet,range,follow},[rows.buffer])
  }
  plan.dispose=()=>worker.terminate()
  return plan
}
