import {turnoutPlan,road,roadKey} from './turnoutPlan.js'
import {half,top,creosote,runningRail,railSegment,support,sleeper,timbers} from './permanentWay.js'
import {stockLoft} from '../architecture/geometry/stock.js'
import {material} from '../architecture/materials.js'

// W. B. Worthington, British Railways Points and Crossings (1900),
// pp.4–5 and plates 13–14. 14 ft tongues. The Great Western opens
// the 1¾ in flangeway to 3½ in over the last 3 ft 6 in of the wing.
// Crossing ratios, timbering and loose heel fittings are inferred.
const sides=[-1,1],clear=.04445,gap=.061+clear,splay=1.0668
const casting=material('iron','#403731'),bolt=material('iron','#74645a')
const slide=material('iron','#81776a')
const taper=stockLoft('gwr-vee',[-.5,.5].map(z=>{
  const w=z<0?.072:.5
  return [[-w,-.5,z],[-w,.438,z],[-.83*w,.5,z],[.83*w,.5,z],[w,.438,z],[w,-.5,z]]
}))(material('iron','#89827b'))

function link(f,p,q,paint){
  const [x,z,y]=p,[X,Z,Y]=q,d=Math.hypot(X-x,Z-z)
  if(d<.002)return
  const a=(x+X)/2,b=(z+Z)/2,h=(y+Y)/2
  const yaw=Math.atan2(X-x,Z-z),pitch=Math.atan2(y-Y,d)
  if(paint)f.box(a,h+.183,b,.061,.146,d+.005,paint,yaw,0,pitch)
  else runningRail(f,a,h,b,yaw,pitch,d,.008)
}

function cut(path,hand,from,to){
  const key=hand===0?'sleepers':hand<0?'left':'right'
  const spans=path[key]??=[]
  spans.push([Math.min(from,to),Math.max(from,to)])
}

function join(f,at,from,to){
  const count=Math.ceil((to-from)/1.45)
  let p=at(from)
  for(let i=1;i<=count;i++){
    const q=at(from+(to-from)*i/count)
    link(f,p,q)
    p=q
  }
}

// Crossing of two rail centrelines. Cut back to the knuckle, wrap the
// wings onto the opposing tangent and let the nose die back to a point.
function crossing(f,A,B,flank){
  const P=A(0),Q=B(0)
  const offset=(p,d,w)=>[p[0]+d*p[3]+w*p[4],p[1]+d*p[4]-w*p[3],p[2]+p[5]*d]
  const sine=P[4]*Q[3]-P[3]*Q[4]
  const sense=Math.sign(sine),rate=Math.abs(sine)
  if(rate<.012)return
  const knuckle=gap/rate,vee=.062/rate
  for(const [p,q,k] of [[P,Q,1],[Q,P,-1]]){
    // P approaches the crossing on the right of Q. The collar on
    // each bent wing lies outboard of the opposite running face.
    const start=offset(p,-knuckle,0),heel=offset(q,.56,k*sense*gap)
    link(f,start,heel)
    link(f,heel,offset(q,.56+splay,k*sense*(gap+clear)))
    const tip=offset(p,-vee*.65,-k*sense*.021)
    link(f,tip,offset(p,vee,0),taper)
    if(!flank)continue
    const rail=k>0?A:B
    const guard=(d,w)=>rail(d,-k*sense*(2*half-gap-w))
    const root=Math.max(.91,knuckle*.86)
    join(f,s=>guard(s,0),-root,root)
    for(const j of sides)link(f,guard(j*root,0),guard(j*(root+splay),clear))
  }
  return {knuckle,vee}
}

function path(at,s,k,direction){
  return (delta,w=0)=>{
    const p=at(s+delta,k),u=direction*p[3],v=direction*p[4]
    return [p[0]+v*w,p[1]-u*w,p[2],u,v,(at(s+delta+.2,k)[2]-p[2])*5]
  }
}

function turnout(f,t){
  const {host,leg,through,lead,bladeRoad,start,end,dir,facing,side,toe,heel,blend,frog,far}=t
  const a=side*facing,b=side*dir,h=s=>start+s*facing,l=s=>end+s*dir
  // Locate the actual intersection of the two inner rails. The
  // inside and outside chords on a curve need different chainages.
  let m=frog,n=frog
  for(let i=0;i<4;i++){
    const P=through(m,1),Q=lead(n,-1)
    const d=P[3]*Q[4]-P[4]*Q[3]
    if(Math.abs(d)<.008)break
    const x=Q[0]-P[0],z=Q[1]-P[1]
    m+=facing*(x*Q[4]-z*Q[3])/d
    n+=dir*(x*P[4]-z*P[3])/d
  }
  const A=path(through,m,1,facing),B=path(lead,n,-1,dir)
  const frogwork=crossing(f,A,B,true)
  cut(host,a,h(toe),h(heel))
  const stop=Math.min(blend,n-(frogwork?.knuckle??0))
  for(const k of sides){
    cut(leg,b*k,end,l(stop))
    join(f,s=>bladeRoad(s,k),k<0?heel:toe,stop)
  }
  if(frogwork){
    const {knuckle,vee}=frogwork
    cut(host,a,h(m-knuckle),h(m+vee))
    cut(leg,-b,l(n-knuckle),l(n+vee))
  }
  // Replace both rows of sleepers by one fan of long timbers. On a
  // short crossover the timbers are shared with its opposite toe.
  cut(host,0,h(toe-.33),h(far))
  cut(leg,0,end,l(far))
  const count=Math.ceil((far-toe)/.72)
  for(let i=0;i<count;i++){
    const s=toe+(far-toe)*(i+.37)/count
    const [x,z,y,u,v]=through(s)
    const q=bladeRoad(s,0)
    const w=side*facing*((q[0]-x)*v-(q[1]-z)*u)
    const angle=Math.atan2(a*u,a*v)
    const plate=(r,H,width,height,depth,paint)=>f.box(x+a*v*r,y+H,z-a*u*r,width,height,depth,paint,angle)
    plate(w/2,top-.0635,Math.ceil((2.744+w)/.1524)*.1524,.127,.305,creosote[i%7])
    const zone=s<heel+.29,check=Math.abs(s-m)<2.6
    for(const k of sides){
      const r=k*half+(k>0?w:0)
      if(zone||check){
        const width=zone?.506:.426
        plate(r-.076*k,top+.0075,width,.015,.228,casting)
        plate(r-.105*k,top+.012,.293,.009,.171,slide)
        plate(r+.071*k,top+.051,.062,.075,.151,casting)
        for(const j of sides)plate(r-.077*k+width*.39*j,top+.023,.032,.019,.039,bolt)
      }else support(f,x+a*v*r,y,z-a*u*r,angle,0,k)
    }
    if(zone)continue
    const near=Math.abs(w-1.496)
    if(near<.421||check){
      plate(w/2,top+.009,.375+near,.018,.252,casting)
      for(const j of sides)plate(w/2+j*(.144+near/2),top+.027,.037,.033,.042,bolt)
    }else for(const k of sides){
      const r=k<0?-half+w:half
      if(w<.395)plate(r,top+.008,.237,.016,.201,casting)
      else support(f,x+a*v*r,y,z-a*u*r,angle,0,k)
    }
  }
}


// The longer diagonals also cross one or two through roads without
// joining them. Lay out four rail intersections from the survey lines.
// The two acute ends are mirror vees, the two obtuse elbows at the
// centre leave a continuous wheel flange passage along each route.
function diamonds(f,roads,switches){
  for(const turn of switches){
    const {leg}=turn
    if(turn.end||!turn.crossover)continue
    for(const host of roads.slice(0,4)){
      if(switches.some(t=>t.leg===leg&&t.host===host))continue
      const mid=host.project(leg.at(leg.length/2))
      const near=leg.at(leg.length/2),q=host.at(mid)
      if(Math.hypot(near[0]-q[0],near[1]-q[1])>14||Math.abs(near[2]-q[2])>.5)continue
      let prev
      for(let i=0;i<leg.line.length;i++){
        const p=leg.line[i],s=host.project(p),q=host.at(s)
        const w=(p[0]-q[0])*q[4]-(p[1]-q[1])*q[3]
        if(prev*w<=0&&Math.abs(w)<1&&Math.abs(p[2]-q[2])<.26){
          diamond(f,host,leg,s,leg.metre[i])
          break
        }
        prev=w
      }
    }
  }
}

function diamond(f,host,leg,s,t){
  const a=host.at(s),b=leg.at(t),dir=Math.sign(a[3]*b[3]+a[4]*b[4])
  const A=(d,k=0)=>host.at(s+d,k*half)
  const B=(d,k=0)=>leg.at(t+d*dir,dir*k*half)
  const sine=(a[4]*b[3]-a[3]*b[4])*dir
  const side=Math.sign(sine)
  if(Math.abs(sine)<.025)return
  const crossings=[]
  for(const i of sides)for(const j of sides){
    let m=0,n=0
    for(let k=0;k<5;k++){
      const p=A(m,i),q=B(n,j),x=q[0]-p[0],z=q[1]-p[1]
      const den=p[3]*q[4]-p[4]*q[3]
      if(Math.abs(den)<.008)return
      m+=(x*q[4]-z*q[3])/den
      n+=dir*(x*p[4]-z*p[3])/den
    }
    const through=path(A,m,i,1),lead=path(B,n,j,dir)
    const hand=i*side
    if(i!==j){
      const reverse=rail=>(d,w=0)=>{
        const p=rail(-d,-w)
        return [p[0],p[1],p[2],-p[3],-p[4],-p[5]]
      }
      const vee=hand>0?crossing(f,through,lead,false):crossing(f,reverse(through),reverse(lead),false)
      if(!vee)continue
      cut(host,i,s+m-hand*vee.knuckle,s+m+hand*vee.vee)
      cut(leg,j*dir,t+dir*(n-hand*vee.knuckle),t+dir*(n+hand*vee.vee))
    }else{
      const d=gap/Math.abs(sine)
      cut(host,i,s+m-d,s+m+d)
      cut(leg,j*dir,t+dir*(n-d),t+dir*(n+d))
      // Paired knuckles, connected by the check rail on the
      // gauge side and a pointed return on the opposite side.
      const left=through(-hand*d),right=lead(hand*d)
      const inner=through(0,-i*gap)
      link(f,left,inner)
      link(f,inner,right)
      const nose=through(0,-i*.014)
      link(f,nose,through(hand*d),taper)
      link(f,nose,lead(-hand*d),taper)
      for(const k of sides){
        const at=k<0?through:lead
        link(f,at(k*hand*d),at(2*k*hand*d,-i*gap))
        link(f,at(2*k*hand*d,-i*gap),at(k*hand*(2*d+splay),-i*(gap+clear)))
      }
    }
    crossings.push(m)
  }
  if(!crossings.length)return
  const lo=Math.min(...crossings)-3.2,hi=Math.max(...crossings)+3.2
  cut(host,0,s+lo,s+hi)
  cut(leg,0,t+dir*lo,t+dir*hi)
  const count=Math.ceil((hi-lo)/.717)
  for(let i=0;i<count;i++){
    const d=lo+(hi-lo)*(i+.5)/count,p=A(d),q=B(d)
    const yaw=Math.atan2(p[3],p[4])
    const w=(q[0]-p[0])*p[4]-(q[1]-p[1])*p[3]
    const board=(r,h,width,height,depth,tint)=>f.box(p[0]+p[4]*r,p[2]+h,p[1]-p[3]*r,width,height,depth,tint,yaw)
    board(w/2,top-.0635,Math.ceil((2.7432+Math.abs(w))/.1524)*.1524,.127,.305,creosote[i%7])
    const seats=[-half,half,w-half,w+half].sort((x,y)=>x-y)
    for(let j=0;j<4;j++){
      const u=seats[j],v=seats[j+1]-u<.42?seats[++j]:u
      board((u+v)/2,top+.009,.366+v-u,.018,.203,casting)
      for(const r of [u-.14,v+.14])board(r,top+.024,.036,.022,.038,bolt)
    }
  }
}

function lay(f,path,run){
  const {line,metre}=path
  for(let i=1;i<line.length;i++){
    const [x,z,y]=line[i-1],[X,Z,Y]=line[i],a=metre[i-1],b=metre[i],d=b-a
    const yaw=Math.atan2(X-x,Z-z),pitch=Math.atan2(y-Y,d)
    const one=(hand,spans)=>{
      let from=a
      for(const [lo,hi] of spans){
        if(hi<=from||lo>=b)continue
        if(lo>from)link(f,path.at(from,hand*half),path.at(lo,hand*half))
        from=Math.max(from,hi)
      }
      if(from<b){
        const t=((from+b)/2-a)/d
        runningRail(f,x+(X-x)*t+hand*half*(Z-z)/d,y+(Y-y)*t,
          z+(Z-z)*t-hand*half*(X-x)/d,yaw,pitch,b-from)
      }
    }
    if(path.left||path.right){
      one(-1,path.left??[])
      one(1,path.right??[])
    }else railSegment(f,(x+X)/2,(y+Y)/2,(z+Z)/2,yaw,pitch,d)
  }
  timbers(run,run+path.length,(station,index)=>{
    const s=station-run
    if(path.sleepers?.some(([a,b])=>a<=s&&s<=b))return
    const [x,z,h,u,v]=path.at(s)
    const pitch=Math.atan2(h-path.at(s+.1)[2],.1)
    sleeper(f,x,h,z,Math.atan2(u,v),pitch,index)
  })
}

export function pointwork(f){
  const {roads,switches}=turnoutPlan(),lookup=new Map()
  for(const t of switches)turnout(f,t)
  diamonds(f,roads,switches)
  for(const path of roads){
    for(const cuts of [path.left,path.right])cuts?.sort((p,q)=>p[0]-q[0])
    if(!path.left&&!path.right&&!path.sleepers)continue
    for(let i=0;i<path.line.length-1;i++)lookup.set(roadKey(path.line[i])+'/'+roadKey(path.line[i+1]),[path,i])
  }
  function track(line,siding,run){
    const hit=lookup.get(roadKey(line[0])+'/'+roadKey(line[1]))
    if(hit){
      const [source,i]=hit
      if(source.line.length===line.length&&roadKey(source.line[1])===roadKey(line[1])){
        lay(f,source,run)
        return
      }
      if(roadKey(source.line[i+1])===roadKey(line[1])){
        const part=road(line),start=source.metre[i]
        for(const key of ['left','right','sleepers'])part[key]=source[key]?.map(([a,b])=>[a-start,b-start])
        lay(f,part,run)
        return
      }
    }
    lay(f,road(line),run)
  }
  return {track,finish(){lookup.clear()}}
}
