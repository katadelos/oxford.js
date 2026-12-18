export const rate=24000
export function sampler(context){
  // Split the turbulent noise into low rumble, body and air. Store the
  // short sounds once so individual sounds need no real-time filters.
  return function make(seconds,voice){
    const buffer=context.createBuffer(1,Math.ceil(seconds*rate),rate)
    const data=buffer.getChannelData(0)
    let low=0,mid=0,high=0
    for(let i=0;i<data.length;i++){
      const n=Math.random()*2-1,t=i/rate
      low+=(n-low)*.022
      mid+=(n-mid)*.17
      high+=(n-high)*.53
      data[i]=voice(t,low,mid-low,high-mid,n-high)*Math.min(1,t*1300,(seconds-t)*100)
    }
    return buffer
  }
}

// Velocities projected along the line from listener to source. Sample over
// several audio quanta and discard camera jumps, pauses and route resets.
export function doppler(){
  let last=-1,sx,sy,sz,lx,ly,lz,ratio=1
  return (now,eye,x,y,z)=>{
    const dt=now-last
    if(last>=0&&dt>=0&&dt<.035)return ratio
    ratio=1
    if(last>=0&&dt>0&&dt<.35){
      const dx=x-eye.x,dy=y-eye.y,dz=z-eye.z
      const scale=dt*Math.max(.5,Math.hypot(dx,dy,dz))
      const listener=((eye.x-lx)*dx+(eye.y-ly)*dy+(eye.z-lz)*dz)/scale
      const source=((x-sx)*dx+(y-sy)*dy+(z-sz)*dz)/scale
      if(Math.abs(listener)<90&&Math.abs(source)<90)ratio=(343+listener)/(343+source)
    }
    sx=x;sy=y;sz=z
    lx=eye.x;ly=eye.y;lz=eye.z
    last=now
    return ratio
  }
}
