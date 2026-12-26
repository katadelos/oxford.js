// Integral of a velocity curve. The first 0.55 s blend out the previous
// stride, then hold the chosen heading, easing back towards the destination
// over the last 1.4 s. Geometry and people use exactly the same curves.
const slices=[.32,.65,1,1.4,1.85,2.35,2.9].map(t=>{
  const start=t<.55?t-t*t/1.1:.275
  const end=Math.max(0,t-1.5)**2/2.8
  return [t,start,t-start-end,end]
})
// In order of preference on an empty street. Include a slow following
// speed, a stop, and wide turns for a blocked passage or a standing cab.
const directions=[[0,1],[.19,1],[-.19,1],[.39,.99],[-.39,.99],
  [0,.72],[.63,.94],[-.63,.94],[0,.41],[.93,.84],[-.93,.84],
  [.48,.56],[-.48,.56],[1.31,.7],[-1.31,.7],[0,0],[1.93,.6],[-1.93,.6]]
  .map(([angle,f])=>[Math.sin(angle)*f,Math.cos(angle)*f,angle,f])

// The buffer holds a variable number of independent local encounters.
// Each header is followed by the neighbours, then by three output columns
// per curve (cost and velocity). Positions are relative to the observer,
// so the distant villages retain sub-centimetre precision with Float32s.
const header=9,neighbour=6,choices=directions.length*3
const format={slices,directions,header,neighbour,choices}

function rank(rows,size,{slices,directions,header,neighbour,choices}){
  for(let i=0;i<size;){
    const ax=rows[i],az=rows[i+1],vx=rows[i+2],vz=rows[i+3]
    const side=rows[i+4],locked=rows[i+5],stuck=rows[i+6]
    const last=rows[i+7],n=rows[i+8],begin=i+header,end=begin+n*neighbour
    for(let j=0;j<directions.length;j++){
      const [s,c,angle,f]=directions[j]
      const ux=ax*c+az*s,uz=az*c-ax*s
      // Deviation, lost ground and change of mind. A minor difference in
      // clearance must not undo a shoulder already offered to someone.
      let cost=.52*angle*angle+1.28*(1-f)**2+.34*(last-angle)**2
      if(side&&side*angle<0)cost+=locked?1.9:.09
      if(stuck){
        cost+=1.8*(1-f)**2
        if(Math.abs(angle)>1)cost*=.43
      }
      let x=0,z=0,t=0
      for(let k=0;k<slices.length&&n;k++){
        const [time,a,b,d]=slices[k]
        const X=a*vx+b*ux+d*ax,Z=a*vz+b*uz+d*az,dt=time-t
        let worst=0,total=0
        for(let r=begin;r<end;r+=neighbour){
          const dx=rows[r]+rows[r+2]*t-x,dz=rows[r+1]+rows[r+3]*t-z
          const u=rows[r+2]*dt-(X-x),v=rows[r+3]*dt-(Z-z)
          // Closest point *during* this interval. A pair passing quickly
          // can be clear at both ends and still walk through one another.
          const closing=-(dx*u+dz*v)
          const h=closing<=0?0:Math.min(1,closing/(u*u+v*v+.00001))
          const d2=(dx+h*u)**2+(dz+h*v)**2,radius=rows[r+4]
          if(d2>=radius*radius)continue
          const gap=Math.sqrt(d2)
          const cost=rows[r+5]*(1-.24*time)*((radius-gap)**2*2.9+Math.max(0,.68-gap)*9)
          // A little extra weight for closing. Otherwise someone already
          // too close can find that remaining still is the cheapest option.
          const risk=cost*(closing<=0?.35:1)
          total+=risk
          worst=Math.max(worst,risk)
        }
        cost+=.62*worst+.38*total
        t=time;x=X;z=Z
      }
      const at=end+3*j
      rows[at]=cost
      rows[at+1]=ux
      rows[at+2]=uz
    }
    i=end+choices
  }
}

function streetThread(rank,format){
  self.onmessage=({data})=>{
    rank(data.rows,data.size,format)
    postMessage(data,[data.rows.buffer])
  }
}

export function planningWorker(){
  const url=URL.createObjectURL(new Blob(['(',streetThread.toString(),')(',rank.toString(),',',JSON.stringify(format),')'],{type:'text/javascript'}))
  const worker=new Worker(url)
  URL.revokeObjectURL(url)
  let active=false,reply
  worker.onmessage=({data})=>{active=false;reply=data}
  return {
    send(rows,size,tick){
      if(active||!size)return
      active=true
      const copy=reply?.rows.length>=size?reply.rows:new Float32Array(rows.length)
      reply=null
      copy.set(rows.subarray(0,size))
      worker.postMessage({rows:copy,size,tick},[copy.buffer])
    },
    read(tick){
      if(reply?.tick===tick)return reply.rows
    },
    dispose(){worker.terminate()}
  }
}

export function trajectories(){
  let rows=new Float32Array(4096),size=0,tick=0,count=0
  const requests=[]
  function ensure(extra){
    if(size+extra<=rows.length)return
    const expanded=new Float32Array(rows.length*2+extra)
    expanded.set(rows)
    rows=expanded
  }
  function begin(p,ax,az,side,locked,stuck){
    const item=requests[count++]??={}
    item.person=p;item.at=size
    item.direction=p.direction;item.route=p.route;item.meeting=p.meeting
    ensure(header)
    rows[size++]=ax;rows[size++]=az
    rows[size++]=p.vxLast;rows[size++]=p.vzLast
    rows[size++]=side
    rows[size++]=Number(locked);rows[size++]=Number(stuck)
    rows[size++]=p.motionPlan?.angle??0;rows[size++]=0
  }
  function include(dx,dz,vx,vz,radius,weight){
    ensure(neighbour)
    rows[size++]=dx;rows[size++]=dz
    rows[size++]=vx;rows[size++]=vz
    rows[size++]=radius;rows[size++]=weight
  }
  function finish(){
    const item=requests[count-1]
    rows[item.at+header-1]=(size-item.at-header)/neighbour
    ensure(choices)
    item.options=size
    size+=choices
  }
  function submit(worker){
    tick++
    worker?.send(rows,size,tick)
  }
  function decisions(worker,choose){
    // Always consume on the next simulation tick. Accelerated time in
    // the survey, or multiple ticks in one render, uses the same solver
    // on the original snapshot with the same deadline.
    if(!size)return
    let scored=worker?.read(tick)
    if(!scored){
      rank(rows,size,format)
      scored=rows
    }
    for(let i=0;i<count;i++)choose(requests[i],scored,slices,directions)
    size=count=0
  }
  return {begin,include,finish,submit,decisions}
}
