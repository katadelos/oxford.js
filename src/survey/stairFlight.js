// In floor coordinates, first and last plumb riser faces. Station is
// measured uphill, u is measured to the right facing up the flight.
// The upper landing supplies the last walking surface and top bearing.
export function stairFlight({from,to,width,low,high,count,rails=[-1,1],railHeight=.821,cheek=.057}){
  const [x,z]=from,dx=to[0]-x,dz=to[1]-z,run=Math.hypot(dx,dz)
  const rise=high-low,step=rise/count,going=run/(count-1),pitch=step/going
  if(!(Number.isInteger(count)&&count>1&&step>.038&&going>.05&&width>2*cheek&&cheek>.012))
    throw Error('Invalid stair well')
  const point=(d,u=0)=>[x+(d*dx-u*dz)/run,z+(d*dz+u*dx)/run]
  const station=(a,b)=>((a-x)*dx+(b-z)*dz)/run
  const across=(a,b)=>((b-z)*dx-(a-x)*dz)/run
  const tread=i=>low+(i+1)*step
  const level=(a,b)=>tread(Math.max(0,Math.min(count-1,Math.floor((station(a,b)+1e-8)/going))))
  const underside=d=>low+d*pitch-.079
  const edge=d=>[point(d,-width/2),point(d,width/2)]
  const steps=Array.from({length:count},(_,i)=>{
    const d=going*i
    return {d,y:tread(i),riser:edge(d),nose:edge(d-.03)}
  })
  const gripHeight=d=>low+step+railHeight+d*pitch
  const grips=rails.map(k=>{
    const wall=k*width/2,u=wall-k*.111
    const line=[[.016,wall],[.016,u],[run-.016,u],[run-.016,wall]]
    const path=line.map(([d,u])=>[u,gripHeight(d)-low,-d])
    const centre=line.map(([d,u])=>[...point(d,u),gripHeight(d)])
    return {wall,u,path,centre}
  })
  const yaw=Math.atan2(-dx,-dz)
  return {from,to,yaw,low,high,rise,width,step,pitch,run,count,going,cheek,
    steps,point,station,across,level,underside,grips,gripHeight,trimmer:edge(run)}
}

// Compare the leading arris, plumb riser and heel of each walking tread
// against a supplied underside in this floor's coordinates. Keep the
// controlling point for inspecting an awkward return in section.
export function headroom(flight,underside){
  let least={height:Infinity}
  for(const [i,{d,y}] of flight.steps.entries()){
    for(const at of [d-.03,d,Math.min(flight.run,d+flight.going-.03)]){
      for(const u of [-1,0,1]){
        const p=flight.point(at,u*(flight.width/2-flight.cheek))
        const height=underside(...p)-y
        if(height<least.height)least={height,point:p,tread:i+1}
      }
    }
  }
  return least
}
