import {Color} from 'three'
import {face} from '../range.js'
import {mouldings} from '../nearby.js'
import {loft,samples,sweep,revolve} from '../geometry/surfaces.js'
import {stoneTrace,insetContour} from '../stoneTrace.js'
import {archPath} from '../profiles.js'
import {column} from '../classical/orders.js'

const tau=2*Math.PI
const lead=new Color('#686a70'),stone=new Color('#cfb993'),pale=new Color('#dbc8a9')
const position=(a,y,r)=>[r*Math.sin(a),y,r*Math.cos(a)]
const ring=(n,y,r,phase=0)=>samples(n,t=>position(phase+t*tau,y,r),true)
const round=(n,r)=>samples(n,t=>[r*Math.cos(t*tau),r*Math.sin(t*tau)],true)

// A dome section runs from the spring to the top opening. For shallow
// segments the generating circle's centre is below the spring.
function meridian(style,r,h,o){
  const limit=Math.acos(o/r)
  if(style==='segment'){
    const centre=(h*h+o*o-r*r)/(2*h),radius=Math.hypot(centre,r)
    const start=Math.atan2(-centre,r),end=Math.atan2(h-centre,o)
    return samples(16,t=>[centre+radius*Math.sin(start+(end-start)*t),radius*Math.cos(start+(end-start)*t)])
  }
  if(style==='cone')return [[0,r],[h,o]]
  if(style==='onion')return samples(22,t=>[h*t,o+(r-o)*(1-t)**1.5*(1+3.3*t)])
  if(style==='ogee')return samples(20,t=>[h*t,o+(r-o)*(1-t*t*(3-2*t))])
  return samples(16,t=>[h*Math.sin(limit*t)/Math.sin(limit),r*Math.cos(limit*t)])
}

export function finial(f,{y=0,radius=.21,height=1.52,colour=pale}={}){
  const section=[[0,1],[.11,1.04],[.18,.65],[.28,.53],[.39,.88],[.47,.85],
    [.58,.29],[.69,.47],[.75,.44],[1,.021]]
  revolve(f,colour,section.map(([h,r])=>[y+h*height,r*radius]),{steps:12,caps:true,creases:[1,3,6]})
}

export function vane(f,{y=0,size=1,colour=new Color('#675742')}={}){
  revolve(f,colour,[[0,.026],[.23,.026],[.24,.067],[.34,.103],[.44,.067],
    [.46,.025],[1.405,.019],[1.42,.006]].map(([h,r])=>[y+h*size,r*size]),
    {steps:8,range:950,creases:[1,2,4,5]})
  for(let i=0;i<2;i++)face(f,0,0,i*Math.PI/2).box(0,y+.58*size,0,1.14*size,.022*size,.022*size,colour)
  const arrow=[[-.94,0],[-.58,.187],[-.636,.037],[.42,.037],[.68,.21],[.49,0],[.68,-.21],[.42,-.037],[-.636,-.037],[-.58,-.187]]
  stoneTrace(mouldings(f)).plane(colour,0,arrow.map(([x,h])=>[x*size,y+(1+h)*size]))
}

// Ribs and courses are measured on the generating trace. Leave the eye
// open, or give both shells a common return around its circumference.
export function dome(f,{radius:r=2.5,rise:h=r,style='hemisphere',oculus=.04,y=0,
    section=meridian(style,r,h,oculus),sides=48,faceted=false,ribs=0,seams=0,
    thickness=0,coffers=0,dormers=0,lantern=false,colour=lead}={}){
  if(!(oculus>=0&&oculus<r&&h>0))throw Error('Invalid dome section')
  const trace=section.map(([v,d])=>[y+v,d])
  if(style==='hemisphere'&&h!==r&&!lantern)throw Error('Use ellipse for a non-circular section')
  const shell=trace.map(([v,d])=>ring(sides,v,d))
  loft(f,colour,shell,{smooth:!faceted,range:1600})
  if(thickness){
    const inner=trace.map(([v,d])=>ring(sides,v-thickness*(v-y)/h,d*(1-thickness/r)))
    loft(f,stone,inner,{smooth:!faceted,range:1600})
    for(const k of [0,-1])loft(f,stone,[shell.at(k),inner.at(k)],{smooth:!faceted})
  }
  for(const [n,w,c] of [[ribs,.092,pale],[seams,.025,new Color('#8c8a89')]]){
    for(let i=0;i<n;i++){
      const a=tau*i/n,path=trace.map(([v,d])=>position(a,v,d))
      sweep(f,c,path,round(7,w),{closed:true,smooth:true,mitre:false,up:[Math.cos(a),0,-Math.sin(a)],range:w>.05?380:185})
    }
  }
  if(coffers){
    // Recessed cells are defined by meridians and parallels on the intrados.
    const point=(t,u,offset)=>{
      const v=t*(trace.length-1),i=Math.min(Math.floor(v),trace.length-2),m=v-i
      const [a,b]=trace[i],[c,d]=trace[i+1]
      const k=1-(thickness+offset)/r
      return position(u*tau,y+k*(a+(c-a)*m-y),k*(b+(d-b)*m))
    }
    const n=ribs||16
    for(let i=0;i<n;i++)for(let j=0;j<coffers;j++){
      const rect=(gap,v)=>[[gap,gap],[1-gap,gap],[1-gap,1-gap],[gap,1-gap]]
        .map(([u,t])=>point(.86*(j+t)/coffers,(i+u)/n,v))
      loft(f,pale,[rect(0,.078),rect(.07,.078),rect(.111,.011)],{smooth:false,range:185})
    }
  }
  for(let i=0;i<dormers;i++){
    const a=tau*i/dormers
    const g=face(f,r*Math.sin(a),r*Math.cos(a),a)
    const path=ring(20,0,.292).map(([u,,v])=>[u,y+.44+v])
    const trace=stoneTrace(mouldings(g)),hole=insetContour(path,.072)
    trace.plane(stone,.195,path,[hole])
    trace.bevel(stone,path,.195,path,-.22)
    trace.bevel(pale,hole,.195,hole,.104)
    trace.plane(new Color('#344450'),.104,hole)
    for(const angle of [0,Math.PI/2])g.box(0,y+.44,.127,.421,.019,.036,pale,0,angle)
  }
  if(oculus>0)revolve(f,stone,[[y+h-.026,oculus+.047],[y+h+.062,oculus+.047],[y+h+.062,oculus]],{steps:sides})
  if(lantern)cupola(f,{y:y+h,radius:oculus+.18})
}

export function cupola(f,{y=0,radius:r=1.08,count=8,weatherVane=true}={}){
  revolve(f,stone,[[y,r],[y+.18*r,r],[y+.21*r,.8*r]],{steps:32,caps:true})
  for(let i=0;i<count;i++){
    const a=i*tau/count
    column(f,{x:r*.764*Math.sin(a),z:r*.764*Math.cos(a),y:y+.21*r,height:r*1.65,radius:.081*r,order:'tuscan'})
  }
  revolve(f,pale,[[y+1.86*r,.896*r],[y+2*r,.96*r],[y+2.05*r,r]],{steps:32,caps:true})
  dome(f,{y:y+2.05*r,radius:r,rise:r*.97,style:'ogee',seams:count,oculus:.09*r})
  if(weatherVane)vane(f,{y:y+3.02*r,size:r*.69})
  else finial(f,{y:y+3.02*r,radius:r*.155,height:r*.61})
}

export function belfry(f,{sides=8,radius=1.7,y=0,height=3,louvres=8,colour=stone}={}){
  const r=radius*Math.cos(Math.PI/sides),w=radius*Math.sin(Math.PI/sides)
  for(let i=0;i<sides;i++){
    const a=i*tau/sides,g=face(f,r*Math.sin(a),r*Math.cos(a),a)
    const wall=stoneTrace(mouldings(g,640)),b=y+.21,t=y+height-.16,s=t-w*.69
    const mouth=[[-w*.66,b],...archPath(0,s,w*.66,t-s,true,7),[w*.66,b]]
    const cut=insetContour(mouth,.062),outer=[[-w,y],[w,y],[w,y+height],[-w,y+height]]
    wall.plane(colour,0,outer,[mouth])
    wall.bevel(pale,mouth,0,cut,-.092)
    wall.bevel(colour,cut,-.092,cut,-.272)
    wall.plane(colour,-.272,outer,[cut])
    if(louvres){
      g.box(0,(b+t)/2,-.236,.072,t-b,.087,'#53463b')
      for(let j=0;j<louvres;j++){
        const step=(s-b-.14)/louvres
        g.box(0,b+.07+step*(j+.5),-.153,w*1.32-.104,.033,step*1.25,'#65594a',0,0,.58)
      }
    }
  }
  for(const v of [y,y+height])loft(f,pale,[ring(sides,v-.09,radius*1.055,Math.PI/sides),
    ring(sides,v+.096,radius*1.055,Math.PI/sides)],{smooth:false,caps:true})
}

// Project the pierced silhouette into each sloping spire face. Front and
// back contours meet along the reveals, including the small upper lights.
export function spire(f,{radius:r=1.46,height:h=6.5,y=0,sides=8,broach=false,open=false,crockets=0}={}){
  const rise=broach?.21*h:0,b=y+rise,top=y+h,half=Math.PI/sides
  if(broach){
    const square=ring(4,y,r*Math.SQRT2,Math.PI/4)
    if(sides!==8)throw Error('A broach needs an octagonal spire')
    const octagon=ring(8,b,r,Math.PI/8),draw=mouldings(f,800)
    for(let i=0;i<4;i++){
      draw(stone,square[i],octagon[2*i],octagon[2*i+1])
      draw(stone,square[i],octagon[2*i+1],octagon[(2*i+2)%8],square[(i+1)%4])
    }
  }
  const draw=mouldings(f,800)
  for(let i=0;i<sides;i++){
    const a=i*tau/sides,w=r*Math.sin(half),d=r*Math.cos(half)
    const height=top-b
    const trace=stoneTrace((colour,...points)=>mouldingsOnFace(colour,points))
    function mouldingsOnFace(colour,points){
      draw(colour,...points.map(([x,v,z])=>{
        const depth=z+d*(1-(v-b)/height)
        return [Math.cos(a)*x+Math.sin(a)*depth,v,Math.cos(a)*depth-Math.sin(a)*x]
      }))
    }
    const outer=[[-w,b],[w,b],[0,top]],holes=[]
    if(open)for(let j=0;j<3;j++){
      const start=b+height*(.077+j*.261),u=w*(.49-.173*j)
      const head=start+height*.112
      holes.push([[-u,start],...archPath(0,head,u,height*.092,true,6),[u,start]])
    }
    trace.plane(stone,0,outer,holes)
    if(open){
      trace.plane(stone,-.076,outer,holes)
      for(const hole of holes)trace.bevel(pale,hole,0,hole,-.076)
    }
    const edge=position(a+half,b,r)
    sweep(f,pale,[edge,[0,top,0]],round(6,Math.min(.046,r*.105)),{up:[Math.cos(a),0,-Math.sin(a)],closed:true})
    for(let j=0;j<crockets;j++){
      const t=(j+.65)/(crockets+1),v=b+t*height,m=.14*(1-.52*t)
      const k=face(f,0,0,a+half)
      const stem=samples(8,u=>[0,v+m*(u*2+Math.sin(u*Math.PI)),r*(1-t)+m*Math.sin(u*2.48)])
      sweep(k,pale,stem,round(5,m*.52),{up:[1,0,0],closed:true,range:185,caps:true})
    }
  }
  const k=Math.min(1,r/.53)
  finial(f,{y:top-.19*k,height:.96*k,radius:.142*k})
}
