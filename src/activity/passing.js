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
    if(p.passing||q.passing||p.visit||q.visit||!p.tracked||ahead<-.1||ahead>3.35)return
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
    if(!edge||Math.abs(edge)>1.4||!traffic.quiet(p.x,p.z))return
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
  // Some people prefer the road while it is quiet. Keep the choice
  // through a turn or a break in the kerb. Measure from the fixed path
  // tangent so reversing the journey does not swap sides of the street.
  function roadWalk(p,state,time,dt){
    if(p.party||!p.route.roadPreferred&&(!p.route.street||p.id%5!==0))return
    const c=Math.cos(state.tangent),s=Math.sin(state.tangent)
    if(!p.tracked){p.roadOffset=p.roadTarget=0;p.checkRoad=time+.3}
    if(time>=p.checkRoad){
      p.checkRoad=time+.45
      const edge=kerb(p.x,p.z,s,c)
      const sign=p.sin*s+p.cos*c<0?-1:1
      let d=edge?edge+Math.sign(edge)*(.78+.13*(p.id%4)):p.roadOffset
      if(!traffic.quiet(p.x,p.z)||Math.abs(d)>3.6||p.passing)d=0
      // In rain prefer the flags and avoid hollows along the gutter.
      // Standing water is inferred from the local grade.
      if(air.wetness.value&&d){
        const x=p.x+c*d,z=p.z-s*d
        if(p.umbrella||elevation(x,z)+.028<Math.min(elevation(x+s,z+c),elevation(x-s,z-c)))d=0
      }
      for(let i=0;d&&i<=6;i++){
        const x=p.x+c*d+s*i*sign*.65,z=p.z-s*d+c*i*sign*.65
        if(!free(x,z)||paved(x,z,.1)||!traffic.clear(x,z,2))d=0
      }
      p.roadTarget=d
    }
    if(!p.roadOffset&&!p.roadTarget)return
    const goal=p.roadTarget||0,rate=.62*p.pace*dt
    const shift=p.roadOffset+Math.max(-rate,Math.min(rate,goal-p.roadOffset))
    const x=p.x+c*shift,z=p.z-s*shift
    if(!free(x,z)||!traffic.clear(x,z,.8)){p.roadTarget=0;return}
    p.roadOffset=shift
    p.x=x;p.z=z;p.onPaving=paved(x,z,.1);p.clear=false
  }
  return {begin,update,roadWalk}
}
