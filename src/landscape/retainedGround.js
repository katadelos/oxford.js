import {sectionContact} from './riverNetwork.js'

// The survey line runs through the masonry. Offset its whole course with
// mitred corners, so a bend owns one joint shared by both neighbouring runs.
// In survey coordinates +1 is the left bank looking downstream.
export function retainedGround({id,line,side,water,crest,flat,blend,thickness,finish}){
  if(!id||line.length<2||Math.abs(side)!==1||![crest,water,flat,thickness,blend].every(Number.isFinite)||
     !(crest>water&&thickness>0&&flat>thickness/2&&blend>0)||
     !['turf','gravel','earth'].includes(finish))throw Error('Invalid retained edge '+id)
  const toe=water-.62,embed=Math.max(0,thickness/2-.045)
  const turf=finish==='turf'?1:0,gravel=finish==='gravel'?.68:0
  const runs=[],joints=[]
  let length=0
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[x,z]=line[i],span=Math.hypot(x-a,z-b)
    if(!(span>0))throw Error('Empty retaining wall run')
    const u=(x-a)/span,v=(z-b)/span
    runs.push({a,b,u,v,span,start:length,nx:side*v,nz:-side*u})
    length+=span
  }
  for(let i=0;i<line.length;i++){
    const l=runs[Math.max(0,i-1)],r=runs[Math.min(i,runs.length-1)]
    const scale=1+l.nx*r.nx+l.nz*r.nz
    if(scale<.5)throw Error('Split the retaining wall at the acute return')
    const nx=(l.nx+r.nx)/scale,nz=(l.nz+r.nz)/scale
    const slip=Math.abs(nx*r.u+nz*r.v)
    joints.push({nx,nz,slip,limit:flat+blend})
  }
  // Keep a sliver of every run at the outside of the apron. Each joint
  // takes the tighter limit of its two runs, so the meeting edges coincide.
  for(const [i,run] of runs.entries()){
    const l=joints[i],r=joints[i+1]
    const limit=.95*run.span/(l.slip+r.slip)
    if(limit<=flat)throw Error('Retaining wall too short for flat strip at '+id+' run '+i)
    l.limit=Math.min(l.limit,limit)
    r.limit=Math.min(r.limit,limit)
  }
  const bounds=[Math.min(...line.map(p=>p[0])),Math.min(...line.map(p=>p[1])),
                Math.max(...line.map(p=>p[0])),Math.max(...line.map(p=>p[1]))]
  const reach=flat+blend+3
  function locate(x,z){
    if(x<bounds[0]-reach||z<bounds[1]-reach||x>bounds[2]+reach||z>bounds[3]+reach)return
    let best=reach*reach,result
    for(const {a,b,u,v,span,start,nx,nz} of runs){
      const t=(x-a)*u+(z-b)*v,d=(x-a)*nx+(z-b)*nz
      const gap=t-Math.max(0,Math.min(span,t)),squared=d*d+gap*gap
      if(squared>=best)continue
      best=squared
      result={d,station:start+t}
    }
    return result
  }
  function smooth(x){
    const t=Math.max(0,Math.min(1,x))
    return t*t*(3-2*t)
  }
  // Excavate beneath the vertical face, including the far corners of
  // straddling terrain cells. The section above owns the landward finish.
  function grade(x,z,h){
    const p=locate(x,z)
    if(!p)return h
    const {d,station}=p,end=Math.min(station,length-station)
    if(end<0||d< -5||d>flat+blend)return h
    const weight=smooth(end/4)*smooth((flat+blend-d)/2)*smooth((d+5)/2)
    const bed=toe+(crest-.08-toe)*smooth((d-3.3)/2.4)
    return h+weight*(Math.min(h,bed)-h)
  }
  // Cut along the normal at each survey corner. A short apron blends only
  // on the dry side. The flat strip and wall stay fixed as terrain streams.
  function rows(ground){
    const out=[]
    const offsets=[embed,flat,...Array.from({length:Math.ceil(blend)},(_,i)=>flat+Math.min(blend,i+1))]
    for(const [i,{a,b,u,v,span,start}] of runs.entries()){
      const n=Math.ceil(span)
      for(let j=i?1:0;j<=n;j++){
        const t=j/n,s=span*t,station=start+s
        const x=a+u*s,z=b+v*s
        const l=joints[i],r=joints[i+1]
        const points=offsets.map(d=>{
          // Fit the entire fall to short returns without collapsing
          // consecutive offsets onto one point or narrowing the bench.
          const offset=joint=>d<=flat?d:flat+(d-flat)*(joint.limit-flat)/blend
          const left=(1-t)*offset(l),right=t*offset(r)
          const A=x+left*l.nx+right*r.nx,B=z+left*l.nz+right*r.nz
          const base=ground(A,B)
          const taper=smooth(Math.min(station,length-station)/2)
          const w=(1-smooth((d-flat)/blend))*taper
          const height=base-.025+w*(crest-base+.025)
          return [A,B,height,d,gravel,turf]
        })
        out.push({x,z,station,y:water,firm:true,points})
      }
    }
    return out
  }
  function sample(profile,x,z){
    const p=locate(x,z)
    if(!p||p.d<0)return
    let hit
    for(let j=1;j<profile.length;j++){
      const a=profile[j-1],b=profile[j]
      if(p.station<a.station-reach||p.station>b.station+reach)continue
      const h=sectionContact(a,b,side,x,z)
      if(h&&(!hit||hit.height<h.height))hit=h
    }
    return hit
  }
  return {id,side,locate,grade,rows,sample,length,span:flat+blend,
    bounds:bounds.map((value,i)=>value+(i<2?-reach:reach))}
}
