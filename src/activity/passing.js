// All offsets are lateral to the walker's own heading. A pass keeps its
// side until the other walker is behind, even when their shoulders meet.
export function passing(kerb,paved,free,traffic){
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
  return {begin,update}
}
