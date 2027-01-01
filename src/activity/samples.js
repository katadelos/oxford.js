export const rate=24000

// Shoe and hoof recordings share a square-root companded mono format.
// Bake the softer distant attack here to avoid a filter per footfall.
export function impacts(context,takes){
  return takes.map(encoded=>{
    const pcm=atob(encoded)
    const near=context.createBuffer(1,pcm.length,18000),far=context.createBuffer(1,pcm.length,18000)
    const a=near.getChannelData(0),b=far.getChannelData(0)
    let low=0
    for(let i=0;i<a.length;i++){
      const x=(pcm.charCodeAt(i)-128)/127
      a[i]=x*Math.abs(x)
      low+=.48*(a[i]-low)
      b[i]=low
    }
    return [near,far]
  })
}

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

// Use the same wind and aerial screw voices for Web Audio and the native
// PCM bank. The visible helix supplies the modulation in both viewers.
export function flightSamples(make){
  const tau=2*Math.PI
  return {
    wind:make(5.8,(t,l,m)=>(3.3*l+.18*m)*(.7+.18*Math.sin(3*t)+.12*Math.sin(7*t))),
    canvas:make(3.7,(t,l,m,h)=>(3.45*l+.66*m+.115*h)*(.74+.18*Math.sin(42*t)+.07*Math.sin(91*t))),
    hub:make(3,(t,l,m)=>.23*Math.sin(tau*86*t)+.09*Math.sin(tau*171*t)+1.9*l+.13*m),
    bearing:make(.19,(t,l,m)=>Math.exp(-25*t)*(.36*Math.sin(1780*t)+.42*Math.sin(879*t)+.53*m))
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
