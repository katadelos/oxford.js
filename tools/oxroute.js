// Contact runs continue through a bend but never across a trip outside the window.
export const radius=.23
export const height=1.78
const round=m=>Math.round(m*100)/100
const metres=m=>Math.round(m*1000)/1000

function clip([a,b],[A,B],[w,n,e,s]){
  let lo=0,hi=1
  const dx=A-a,dz=B-b
  for(const [p,q] of [[-dx,a-w],[dx,e-a],[-dz,b-n],[dz,s-b]]){
    if(!p&&q<0)return
    if(p<0)lo=Math.max(lo,q/p)
    if(p>0)hi=Math.min(hi,q/p)
  }
  if(hi>lo&&(dx||dz))return [lo?[a+dx*lo,b+dz*lo]:[a,b],hi<1?[a+dx*hi,b+dz*hi]:[A,B]]
}

export function streetPaths(streets,bounds){
  const paths=[]
  for(const [street,[line]] of streets.entries()){
    let path
    for(let i=1;i<line.length;i++){
      const clipped=clip(line[i-1],line[i],bounds)
      if(!clipped){path=null;continue}
      const [p,q]=clipped,last=path?.points.at(-1)
      if(!last||p[0]!==last[0]||p[1]!==last[1]){
        path={street,segment:i,points:[p]}
        paths.push(path)
      }
      path.points.push(q)
    }
  }
  return paths
}

// Mesh clearance for an indoor flight is measured after locating every tread.
// Street probes supply their gaps immediately, using the same sampling order.
export function sampleRoute(points,spacing,feet,read){
  const samples=[],indoor=feet!=null
  let length=0
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[A,B]=points[j]
    const span=Math.hypot(A-a,B-b),n=Math.max(1,Math.ceil(span/spacing))
    for(let i=j===1?0:1;i<=n;i++){
      const u=a+(A-a)*i/n,v=b+(B-b)*i/n
      const p=read(u,v,feet,!samples.length)
      p.at=[round(u),round(v)]
      if(!Number.isFinite(p.feet))throw Error('Invalid elevation at '+p.at)
      samples.push(p)
      if(!indoor||!p.blocked)feet=p.feet
    }
    length+=span
  }
  return {length,samples,indoor}
}

export function report({length,samples,indoor},onContact){
  const contacts=[]
  const precision=indoor?metres:round
  let run,step=0,stepAt,previous,nearest,minimum=radius
  for(const p of samples){
    const {at,feet,room,blocked}=p
    if(!indoor||!blocked){
      const dy=Math.abs(feet-previous)
      if(dy>step){step=dy;stepAt=at}
      if(room<(nearest?.room??Infinity))nearest=p
      previous=feet
    }else previous=undefined
    const gap=room<height?0:p.gap
    minimum=Math.min(minimum,gap)
    const kind=blocked?'blocked':gap<=0?'centre':gap<radius?'shoulder':null
    if(!kind){run=null;continue}
    if(!run||run.kind!==kind){
      run={kind,from:at}
      contacts.push(run)
    }
    if(run.gap==null||gap<run.gap||gap===run.gap&&room<run.headroom_m){
      run.at=at
      run.gap=gap
      if(indoor){
        const solid=room<height?p.overhead:p.solid
        Object.assign(run,{feet_m:metres(feet),headroom_m:room,owner:blocked?.owner??solid,
          cause:blocked?.cause,solid})
      }
      onContact?.(run,p.x,p.z,feet)
    }
    run.to=at
  }
  for(const hit of contacts){
    hit.gap=hit.gap<radius?precision(hit.gap):null
    if(indoor)hit.headroom_m=Number.isFinite(hit.headroom_m)?metres(hit.headroom_m):null
  }
  const result={length_m:round(length),samples:samples.length,min_gap_m:precision(minimum),
    max_step_m:precision(step),step_at:stepAt,contacts}
  if(indoor){
    const level=p=>p.blocked?null:metres(p.feet)
    Object.assign(result,{start_feet_m:level(samples[0]),end_feet_m:level(samples.at(-1)),
      min_headroom_m:nearest?metres(nearest.room):null,headroom_at:nearest?.at,headroom_owner:nearest?.overhead})
  }
  return result
}
