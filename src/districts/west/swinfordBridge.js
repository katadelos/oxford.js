import {Color} from 'three'
import {site} from '../../core/site.js'
import {sides} from '../../architecture/range.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {material} from '../../architecture/materials.js'
import {stoneBridge} from '../../architecture/stoneBridge.js'
import {stoneBalustrade} from '../../architecture/balustrade.js'
import {bridge} from './valeBridge.js'
import {crossings,grade,railway,wharf,swinfordBridge,chil,slipAxis,
  slipGrade,slipStart,slipBend,slipEnd} from './swinfordLevels.js'

const ashlar=material('ashlar','#bfae92'),wall=material('weatheredAshlar','#b5a68d')
const cap=material('ashlar','#cbbc9f'),brick=material('brick','#925c4a')
const dress=['#c9bba2','#b5a58b','#ccbea0','#c2b095','#c8b798']

// NHLE 1284764 and A Thames Survey (1929, Swinford Bridge,
// thames.me.uk/s01920.htm). Nine round arches. The cutwaters stop
// under the string, upstream only. The open parapet spans the three
// central arches. Infer span sizes from the banks and ground profile.
function parapet(f,level,k,z,base){
  stoneBalustrade(f,{stations:[-21,-14.15,-7.3,0,7.3,14.15,21],z:k*z,bed:level,
    stone:ashlar,cap,spacing:.328})
  for(const x of [-7.3,7.3]){
    const ring=(h,w)=>[[x-w,h,k*z],[x,h,k*(z+w+.32)],[x+w,h,k*z]]
    const h=level(x)-1.14
    if(k>0)loft(f,new Color('#af9f81'),[ring(base,.976),ring(h-1.55,.976),ring(h,.056)],
      {caps:true,smooth:false,range:1300})
    for(let j=0;j<8;j++)f.box(x,h-1.616+j*.312,k*(z+.483),j%2?.815:.641,.297,.577,ashlar)
  }
  for(let i=-37;i<=37;i++){
    const x=i*.55
    f.box(x,level(x)-.363,k*(z+.451),.224,.247,.472,ashlar)
  }
}

function crossing(q){
  const f=site(0,0,q.a,q.b,q.angle),w=q.width+.92,z=w/2-.23,r=q.r
  const level=x=>grade(q,x)-f.datum,main=q===swinfordBridge,rail=q===railway
  const base=(main?-7.21:rail?-4.55:-5.72)-f.datum
  const arches=[]
  function arch(x,span,rise,depth){
    arches.push({x,span,rise,spring:level(x)-depth-rise,stones:span>10?36:20})
  }
  if(main){
    for(const x of [-41,-33,-25])arch(x,5.72,2.86,1.17)
    arch(-14.15,11.54,5.77,1.42)
    arch(0,12.648,6.324,1.172)
    arch(14.15,11.54,5.77,1.42)
    for(const x of [25,33,41])arch(x,5.72,2.86,1.17)
  }else if(rail)arch(0,18.32,2.36,.817)
  else for(const x of [-7.53,0,7.53])arch(x,6.34,1.873,.704)
  stoneBridge(f,{length:r*2,width:w,base,bed:x=>level(x)-.121,
    wall:rail?brick:wall,arches,ringWidth:main?.627:rail?.528:.372,dress})
  const panel=(x,X,wing)=>{
    const y=level(x),Y=level(X),u=(x+X)/2,h=(y+Y)/2
    const t=Math.atan2(Y-y,X-x),l=Math.hypot(Y-y,X-x)
    const course=(v,d,a,b,c)=>f.box(u,h+v,d,l+.012,a,b,c,0,t)
    course(-.108,0,.216,w+.018,'#8c8071')
    if(wing){
      const rib=(a,b)=>[[a,base,-w/2],[a,b-.183,-w/2],[a,b-.183,w/2],[a,base,w/2]]
      loft(f,new Color(rail?'#965a45':'#b3a286'),[rib(x,y),rib(X,Y)],{smooth:false,caps:true,range:1400})
    }
    for(const k of sides){
      const d=k*z
      course(-.177,d,.212,.883,cap)
      if(main&&Math.abs(u)<21){
        course(-.079,k*(z+.286),.109,.919,ashlar)
        course(-.517,k*(z+.191),.133,.438,cap)
        continue
      }
      if(q===wharf&&u<0&&(wing||u< -10.41&&k<0)||wing&&main&&u<0&&k<0)continue
      course(.398,d,1.041,.438,rail?brick:ashlar)
      course(.956,d,.137,.546,cap)
      f.obstacle(u,d,X-x,.446)
    }
  }
  const points=main?[-r,-21,0,21,r]:q===wharf?[-r,-10.41,0,r]:[-r,0,r]
  for(let i=1;i<points.length;i++)panel(points[i-1],points[i],false)
  panel(-q.west,-r,true)
  panel(r,q.east,true)
  if(main)for(const k of sides)parapet(f,level,k,z,base)
  if(q===wharf){
    // Sweep the raised approach into the ground. Break the sections
    // at the bend and where the metalling runs out at the foot.
    const section=v=>{
      const xs=[-1.84,-.84,0,.84,1.84].map(d=>slipAxis(v)+d)
      return [[xs[0],base,v],...xs.map(x=>[x,slipGrade(x,v)-f.datum,v]),[xs.at(-1),base,v]]
    }
    loft(f,new Color('#8c8071'),[slipStart,-8,-12,slipBend,-16,-18,slipEnd].map(section),
      {caps:true,smooth:false,range:1300})
  }
}

export function bridges(){
  for(const q of crossings)crossing(q)
  bridge(chil)
}
