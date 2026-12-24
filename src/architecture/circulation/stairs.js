import {Color} from 'three'
import {mouldings} from '../nearby.js'
import {revolve,samples,sweep,distribute,cap} from '../geometry/surfaces.js'

const tau=Math.PI*2
const tint=c=>c.isColor?c:new Color(c.tint??c)
const mix=([x,z],[u,v],k)=>[x+(u-x)*k,z+(v-z)*k]
const lift=([x,z],y)=>[x,y,z]
const rail=[[-.046,-.023],[-.046,.008],[-.03,.029],[0,.038],[.03,.029],[.046,.008],[.046,-.023]]

// Centreline coordinates already include the rail height. Half stations
// let a sloped handrail meet the first landing post without a jump.
export function handrail(f,path,{colour='#64412c',section=rail,scroll=false}={}){
  const c=tint(colour)
  sweep(f,c,path,section,{closed:true,caps:true})
  if(scroll){
    const [x,y,z]=path[0],[u,,v]=path[1],a=Math.atan2(v-z,u-x)
    const points=samples(32,t=>{
      const r=.19-.16*t,q=a+tau*1.34*t
      return [x+.19*Math.sin(a)-r*Math.sin(q),y,z-.19*Math.cos(a)+r*Math.cos(q)]
    })
    sweep(f,c,points,section,{closed:true,caps:true})
  }
}

function post(f,x,z,y,h,style,c,newel){
  if(newel){
    f.box(x,y+h*.5,z,.137,h+.13,.137,c)
    f.ball(x,y+h+.115,z,.087,.1,.087,c)
  }else if(style==='iron')f.cyl(x,y+h/2,z,.017,.017,h,{ornament:c},8)
  else{
    const r=style==='stone'?.116:.052
    const p=[[0,.9],[.11,.9],[.16,.55],[.32,.96],[.4,1],[.71,.39],[.77,.46],[.82,.76],[.87,.61],[.92,.91],[1,.91]]
    revolve(f,c,p.map(([u,d])=>[y+h*u,r*d]),{x,z,steps:10,creases:[1,6,9],range:185})
  }
}

export function balustrade(f,{path=[[-2,0,0],[2,0,0]],style='stone',height=.91,spacing=.265,
    colour=style==='iron'?'#343439':style==='stone'?'#c6b290':'#745337',scroll=false,closed=false}={}){
  const c=tint(colour)
  distribute(path,{spacing,closed},({point:[x,y,z]})=>post(f,x,z,y,height,style,c,false))
  const top=path.map(([x,y,z])=>[x,y+height,z])

  if(style==='stone'){
    const s=[[-.146,0],[-.146,.076],[0,.104],[.146,.076],[.146,0]]
    sweep(f,c,top,s,{closed:true,loop:closed,caps:!closed})
    sweep(f,c,path,[[-.128,0],[-.128,.091],[.128,.091],[.128,0]],{closed:true,loop:closed,caps:!closed})
  }else if(closed)sweep(f,c,top,rail,{closed:true,loop:true})
  else handrail(f,top,{colour:c,scroll})
}

function layout(style,width,run,count,inner,angle,splay,ratio){
  const line=(x,z,w)=>[[x-w/2,z],[x+w/2,z]]
  if(style==='dogleg'){
    const n=Math.floor(count/2),x=width/2+.11
    const first=samples(n,t=>line(-x,run*(.5-t),width))
    const last=samples(count-n,t=>line(x,run*(t-.5),width).reverse())
    return {flights:[first,last],landing:{index:n,points:[first.at(-1)[0],last[0][0],
      [x+width/2,-run/2-width],[-x-width/2,-run/2-width]]}}
  }
  if(['spiral','open-well','circular','elliptical','winder'].includes(style)){
    const r=style==='spiral'?.135:inner
    const theta=angle??(style==='winder'?tau/4:style==='spiral'||style==='open-well'?tau:tau/2)
    const arc=samples(count,t=>[r,r+width].map(d=>[Math.cos(theta*t)*d,
      Math.sin(theta*t)*d*(style==='elliptical'?ratio:1)]))
    return {flights:[arc]}
  }
  return {flights:[samples(count,t=>line(0,run*(.5-t),width+(1-t)*splay))]}
}

// A section is a pair of [x,z] points at the leading edge. The optional
// deck callback accepts the same local polygon and level as a theatre deck.
// The returned walk records are local to f and can overlap on a spiral.
export function stairs(f,{style='straight',y=0,rise=2.88,count=16,width=1.28,run=4.5,inner=.77,
    angle,splay=0,ratio=.67,sections,colour='#c1ad90',railColour='#714b33',railStyle='wood',
    foundation,nosing=.035,guards=[0,1],railHeight=.91,scroll=false,deck,thickness=.135}={}){
  const c=tint(colour),draw=mouldings(f,640),walk=[],edges=[]
  const {flights,landing}=sections?{flights:[sections]}:layout(style,width,run,count,inner,angle,splay,ratio)
  const step=rise/flights.reduce((n,a)=>n+a.length-1,0)
  function record(points,h,base){
    walk.push({points,y:h,base})
    deck?.(points,h)
  }
  function tread(start,end,lo,hi){
    const curved=style==='sweeping'||style==='bullnose'&&lo===y
    const nose=[[0,-.058],[.023,-.051],[.035,-.031],[.031,-.013],[.017,0],[0,0]]
    const path=[]
    const cantilever=style==='cantilever'
    const bottom=foundation??(cantilever?hi-.112:lo-thickness)
    function station(t){
      const a=mix(...start,t),b=mix(...end,t)
      if(curved)a[1]+=(style==='bullnose'?.142:.283)*Math.sin(Math.PI*t)
      if(style==='sweeping')b[1]+=.283*Math.sin(Math.PI*t)
      path.push(lift(a,hi))
      return [a,b]
    }
    const lines=samples(curved?16:1,station)
    for(let i=1;i<lines.length;i++){
      const [a,d]=lines[i-1],[b,e]=lines[i],plan=[a,b,e,d]
      const top=plan.map(p=>lift(p,hi))
      const low=plan.map((p,j)=>lift(p,foundation??(j<2||cantilever?bottom:hi-thickness)))
      draw(c,...top);draw(c,...low.slice().reverse())
      draw(c,top[0],top[1],low[1],low[0])
      if(i===1)draw(c,top[3],top[0],low[0],low[3])
      if(i===lines.length-1)draw(c,top[1],top[2],low[2],low[1])
      if(cantilever||hi>=y+rise-1e-6)draw(c,top[2],top[3],low[3],low[2])
      record(plan,hi,bottom)
    }
    if(nosing)sweep(f,c,path,nose.map(([d,h])=>[d*nosing/.035,h]),{caps:true})
  }
  let index=0
  const rails=[[],[]]
  for(const flight of flights){
    for(let i=1;i<flight.length;i++){
      tread(flight[i-1],flight[i],y+step*index,y+step*(index+1))
      index++
    }
    for(const k of guards){
      if(k===0&&style==='spiral')continue
      const first=index-flight.length+1
      const points=flight.map(([a,b],i)=>lift(mix(a,b,k?.954:.046),y+step*(first+Math.min(i+.5,flight.length-1))))
      const top=points.map(([x,v,z])=>[x,v+railHeight,z])
      if(rails[k].length){
        const prev=rails[k].at(-1),next=top[0]
        next[1]=prev[1]
        const extension=k?.21:width-.07
        const bends=[prev,next].map(([x,y,z])=>[x,y,z-extension])
        if(!k)distribute([prev,...bends,next],{spacing:.225,margin:.2},({point:[x,y,z]})=>
          post(f,x,z,y-railHeight,railHeight,railStyle,tint(railColour),false))
        rails[k].push(...bends)
      }
      rails[k].push(...top)
      edges.push(points)
      for(let i=0;i<points.length;i++){
        const [x,,z]=points[i],v=y+step*(first+Math.min(i+1,flight.length-1))
        post(f,x,z,v,top[i][1]-v,railStyle,tint(railColour),!i||i===points.length-1)
      }
    }
  }
  if(landing){
    const h=y+step*landing.index,top=landing.points.map(p=>lift(p,h))
    const base=landing.points.map(p=>lift(p,h-thickness))
    draw(c,...top);draw(c,...base)
    for(let i=0;i<4;i++)draw(c,top[i],top[(i+1)%4],base[(i+1)%4],base[i])
    record(landing.points,h,h-thickness)
  }
  for(const path of rails)if(path.length)handrail(f,path,{colour:railColour,scroll})
  if(style==='spiral')f.cyl(0,y+(rise+railHeight)/2,0,.142,.142,rise+railHeight,railColour,20)
  // Query one local point without conflating overlapping flights. Use
  // the lower end of a sloping soffit for conservative headroom.
  function clearance(x,z,feet,tolerance=.23){
    const at=walk.filter(({points})=>{
      const signs=points.map(([u,v],i)=>{
        const [a,b]=points[(i+1)%points.length]
        return (x-u)*(b-v)-(z-v)*(a-u)
      })
      return Math.min(...signs)>=-1e-7||Math.max(...signs)<=1e-7
    })
    const floor=Math.max(...at.map(p=>p.y).filter(v=>Math.abs(v-feet)<=tolerance))
    if(!Number.isFinite(floor))return null
    const ceiling=Math.min(...at.filter(p=>p.y>floor+tolerance).map(p=>p.base))
    return {floor,headroom:ceiling-floor}
  }
  return {walk,edges,rails,clearance}
}

// Raised preaching desk with a half-turn approach. The octagonal deck
// shares its north edge with the last riser. Leave that side of the rail open.
export function pulpit(f,{width=.94,inner=.6,rise=1.72,count=10,deck,colour='#765134'}={}){
  const flight=stairs(f,{style:'circular',rise,count,width,inner,deck,colour,railColour:colour})
  const half=width/2,r=half/Math.sin(Math.PI/8),x=-inner-half,z=-half/Math.tan(Math.PI/8)
  const plan=samples(8,t=>[x+r*Math.sin((t+.0625)*tau),z+r*Math.cos((t+.0625)*tau)],true)
  const c=tint(colour),draw=mouldings(f)
  revolve(f,c,[[0,.5],[.16,.5],[.23,.31],[.33,.276],[rise-.57,.23],[rise-.49,.34],
    [rise-.19,r*.94],[rise-.12,r*.94]],{x,z,steps:8,start:Math.PI/8,faceted:true})
  const upper=plan.map(p=>lift(p,rise))
  cap(draw,c,upper)
  for(let i=0;i<8;i++){
    const a=plan[i],b=plan[(i+1)%8]
    draw(c,lift(a,rise-.12),lift(b,rise-.12),lift(b,rise),lift(a,rise))
    if(i===7)continue
    draw(c,lift(a,rise),lift(b,rise),lift(b,rise+.91),lift(a,rise+.91))
    post(f,...a,rise,.91,'wood',c,true)
  }
  handrail(f,plan.map(p=>lift(p,rise+.91)),{colour:c})
  flight.walk.push({points:plan,y:rise,base:rise-.12})
  deck?.(plan,rise)
  return flight
}

export function gallery(f,{width=5,projection=1.3,curve=.77,style='wood',colour='#725035',height=1}={}){
  const draw=mouldings(f),c=tint(colour)
  const path=samples(24,t=>[width*(t-.5),0,projection+curve*Math.sin(Math.PI*t)])
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    draw(c,a,b,[b[0],0,0],[a[0],0,0])
    draw(c,[a[0],-.24,a[2]],[b[0],-.24,b[2]],[b[0],-.24,0],[a[0],-.24,0])
  }
  const rail=[[-width/2,0,0],...path,[width/2,0,0]]
  sweep(f,c,rail,[[0,0],[.041,0],[.041,-.054],[0,-.067],[0,-.166],[.04,-.189],[.04,-.24],[0,-.24]])
  balustrade(f,{path:rail,height,colour,style,spacing:.195})
}

export function circularRail(f,{radius=2.38,y=0,count=40,style='stone'}={}){
  const path=samples(count,t=>[radius*Math.sin(t*tau),y,radius*Math.cos(t*tau)],true)
  balustrade(f,{path,style,closed:true,spacing:tau*radius/count})
}
