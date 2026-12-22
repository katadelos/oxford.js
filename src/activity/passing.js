// All offsets are lateral to the walker's own heading. A pass keeps its
// side until the other walker is behind, even when their shoulders meet.
export function passing(kerb,paved,free,traffic,air,elevation){
  function space(p,shift,length,road,duration){
    const x=p.x+p.cos*shift,z=p.z-p.sin*shift
    const n=Math.ceil(length/.6)
    for(let i=0;i<=n;i++){
      const d=i*length/n,a=x+d*p.sin,b=z+d*p.cos
      if(!free(a,b))return false
      if(road){
        if(!traffic.clear(a,b,duration))return false
      }else if(p.onPaving&&!paved(a,b,.13))return false
    }
    return true
  }

  function begin(p,q,ahead,across,opposed,room,time){
    if(p.roadOffset||p.passing||q.passing||p.visit||q.visit||!p.tracked||ahead<-.1||ahead>3.35)return
    const speed=p.pace-q.pace*q.speed
    if(!opposed&&(p.party||q.party||speed<.13||ahead>3.15))return
    const edge=p.onPaving?kerb(p.x,p.z,p.sin,p.cos):undefined
    // In an opposing pair the person already walking on the kerb side
    // makes the detour. The other keeps to the frontage.
    if(opposed&&!(edge>0))return
    const lateral=across+(p.baseX-p.x)*p.cos-(p.baseZ-p.z)*p.sin
    const duration=opposed?2.6:Math.min(6,(ahead+.98)/(speed+.25)+.6)
    const length=opposed?1.8:duration*p.pace
    if(!opposed){
      for(const side of [1,-1]){
        const shift=lateral+side*room
        if(Math.abs(shift)<=1.15&&space(p,shift,length,false,duration)){
          p.passing={other:q,shift,until:time+duration,road:false}
          return
        }
      }
    }
    if(!edge||Math.abs(edge)>1.4)return
    // Use the smallest excursion that clears the other walker. A wide
    // pavement with room for two needs no excursion at all.
    if(opposed&&space(p,lateral+room,length,false,duration))return
    const side=Math.sign(edge)
    const shift=side*Math.max(Math.abs(edge)+.33,side*lateral+room)
    if(Math.abs(shift)>1.7||Math.abs(shift-edge)>.76)return
    if(space(p,shift,length,true,duration))
      p.passing={other:q,shift,until:time+duration,road:true}
  }
  function update(p,time){
    const pass=p.passing
    if(!pass)return
    const {other:q,shift,until,road}=pass
    const ahead=(q.baseX-p.baseX)*p.sin+(q.baseZ-p.baseZ)*p.cos
    if(!p.tracked||time>=until||ahead<-.94||ahead>3.5||q.visit||
      road&&!space(p,shift,.8,true,1.25)){
      p.passing=null
      return
    }
    if(!road&&!space(p,shift,.8,false,0))p.passing=null
  }
  // Compare a stretch of carriageway with following the queue. Only
  // vehicles sweeping this strip matter, including cabs pulling away.
  function openStrip(p,c,s,d,sign){
    for(let i=0;i<=6;i++){
      const x=p.x+c*d+s*i*sign*.65,z=p.z-s*d+c*i*sign*.65
      if(!free(x,z)||paved(x,z,.1)||!traffic.clear(x,z,3))return false
    }
    return true
  }
  function roadWalk(p,state,time,dt){
    const route=p.route
    if(p.party||!route.roadPreferred&&!route.street&&route.origin!=='street'&&route.destination!=='street')return
    if(!p.tracked){
      p.roadOffset=p.roadTarget=0
      p.checkRoad=time+.15+.04*(p.id%11)
      p.roadUntil=0
      return
    }
    const c=Math.cos(state.tangent),s=Math.sin(state.tangent)
    if(time>=p.checkRoad){
      p.checkRoad=time+.44+.023*(p.id%5)
      const edge=kerb(p.x,p.z,s,c)
      const sign=p.sin*s+p.cos*c<0?-1:1
      const remaining=sign>0?route.length-state.distance:state.distance
      const choice=(p.seed>>>8)%100,wet=air.wetness.value
      const keen=route.roadPreferred||choice<(wet?16:48)
      const crowded=time<p.crowdedUntil
      const ready=!p.passing&&!p.meeting&&!p.speaking&&!p.waitFor&&!(time<p.browseUntil)&&
        remaining>4&&p.motion>.4&&(!p.call||Math.hypot(p.call.door.x-p.x,p.call.door.z-p.z)>5)
      let target=0
      if(ready&&(keen||crowded||time<p.roadUntil)&&edge&&Math.abs(edge)<3.2&&!(wet&&p.umbrella)){
        const side=Math.sign(edge)
        const depth=.68+1.68*((p.seed>>>16)%97)/97
        let d=edge+side*depth
        if(!openStrip(p,c,s,d,sign)){
          d=edge+side*.68
          if(!openStrip(p,c,s,d,sign))d=0
        }
        if(d&&wet){
          const x=p.x+c*d,z=p.z-s*d
          if(elevation(x,z)+.028<Math.min(elevation(x+s,z+c),elevation(x-s,z-c)))d=0
        }
        if(d){
          if(!p.roadTarget)p.roadUntil=time+8+p.id%9
          target=d
        }
      }
      p.roadTarget=target
    }
    if(!p.roadOffset&&!p.roadTarget)return
    const rate=.62*p.pace*dt
    const shift=p.roadOffset+Math.max(-rate,Math.min(rate,p.roadTarget-p.roadOffset))
    const x=p.x+c*shift,z=p.z-s*shift
    if(!free(x,z)||!traffic.clear(x,z,.8)){p.roadTarget=0;return}
    p.roadOffset=shift
    p.x=x;p.z=z;p.onPaving=paved(x,z,.1);p.clear=false
  }
  return {begin,update,roadWalk}
}
