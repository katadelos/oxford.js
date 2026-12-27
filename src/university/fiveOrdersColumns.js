import {Color} from 'three'
import {mobile} from '../core/device.js'
import {pi,sides} from '../architecture/range.js'
import {columnRow} from '../architecture/classical/completeOrder.js'
import {column,columnBase,capital} from '../architecture/classical/orders.js'
import {mouldings,patch,repeatRelief} from '../architecture/nearby.js'
import {course} from '../architecture/geometry/moulding.js'
import {loft,samples} from '../architecture/geometry/surfaces.js'
import {carving} from '../architecture/ornament/relief.js'
import {ash,pale,honey} from './schoolsFabric.js'
import {strapMask,lowerArms} from './fiveOrdersArms.js'
import {masks} from './fiveOrdersWindows.js'

const {sin,cos}=Math
const arris=new Color(pale),stone=new Color(honey),dark=new Color('#967f5b')

// Clark (1906), pl.III. Tops on the centre line at 628, 532, 442,
// 358, 281 above a pavement at 738 px. Allow for the diminishing
// separation of the outer axes. Tie the last to the Schools wall head.
// Each row: support, plinth bed, abacus, top, paired radii and axes.
const orders=[
  ['tuscan',-.23,1.18,4.79,5.62,.267,2.85,3.72],
  ['doric',5.62,6.80,9.96,10.82,.239,2.85,3.68],
  ['ionic',10.82,11.85,15.14,16,.228,2.85,3.66],
  ['corinthian',16,17.14,20.22,21.06,.216,2.85,3.64],
  ['composite',21.06,21.94,25.19,26.04,.203,2.85,3.61]
]

// RCHME, west detail. The 2013 Conservation Plan p.53 gives two
// fifths for the Doric diaper. Other bands estimated from fig.21.1.
// The two finishes follow the same taper and the same entasis.
function barrel(f,r,bottom,neck,j){
  const h=neck-bottom,step=2*pi/16,stop=r*.148/h
  const start=j===1?.4:.318
  const radius=t=>r*(1-.138*t+.028*sin(t*pi))
  const point=(a,t,d=0)=>[(radius(t)+d)*sin(a),bottom+h*t,(radius(t)+d)*cos(a)]
  const grid=patch(f)
  grid(stone,[0,start/2,start].map(t=>samples(32,v=>point(v*2*pi,t),true)),{wrap:true})
  for(let i=0;i<16;i++){
    const a=i*step
    const levels=[[start,0],[start+stop,1],[.66,1],[1-stop,1],[1,0]]
    grid(stone,levels.map(([t,k])=>samples(mobile?3:4,u=>point(a+step*u*.78,t,-r*.078*k*Math.sqrt(4*u*(1-u))))))
    grid(stone,levels.map(([t])=>[point(a+.78*step,t),point(a+step,t)]))
  }
  const draw=mouldings(f,90),count=j===1?10:9,rows=j===1?6:5
  const cell=start/rows
  for(let v=0;v<rows;v++)for(let i=0;i<count;i++){
    const a=(i+.5*(v%2))*2*pi/count,y=(v+.5)*cell
    const ring=(s,d)=>samples(6,u=>{
      const angle=2*pi*u
      return point(a+sin(angle)*pi/count*s,y+cos(angle)*s*cell*.507,d)
    },true)
    const lip=ring(1.055,.019),well=ring(.61,.003)
    for(let k=0;k<6;k++){
      const l=(k+1)%6
      draw(k%3?stone:arris,lip[k],lip[l],well[l],well[k])
      draw(j===1?dark:stone,well[k],well[l],point(a,y,j===1?.006:.024))
    }
  }
}

function shafts(f,places,order,base,bearing,r,j){
  const height=bearing-base,head=r*[1.12,1.19,1.34,2.46,2.47][j]
  const options={order,colour:honey,trim:pale,radius:r,ratio:.862,capitalOptions:{height:head}}
  if(!j){
    columnRow(f,places,{...options,base,bearing})
    return
  }
  const neck=bearing-head
  repeatRelief(f,places,g=>{
    columnBase(g,{y:base,radius:r,order,colour:pale})
    barrel(g,r,base+r,neck,j)
    capital(g,{y:neck,radius:r,order,height:head,colour:pale,neckRatio:.862,volutes:'diagonal'})
  },g=>column(g,{...options,y:base,height,distant:true}))
}

function die(f,x,b,t,w,z,j){
  const h=t-b,foot=j<2?.177:.12,cap=j<2?.121:.09
  const ring=(y,d)=>[[x-w/2-d,y,-.02],[x-w/2-d,y,z+d],[x+w/2+d,y,z+d],[x+w/2+d,y,-.02]]
  // The square capstone is the actual bearing for the plinth. Leave
  // the narrow undercut free below its nose on both returns.
  loft(f,stone,[[0,.055],[foot*.36,.055],[foot*.72,.016],[foot,.016],[foot+.02,0],
    [h-cap,0],[h-cap*.71,.033],[h-cap*.67,.066]].map(([y,d])=>ring(b+y,d)),
    {closed:false,smooth:false})
  f.box(x,t-cap*.335,(z+.046)/2,w+.132,cap*.67,z+.086,honey)
  if(!j)return
  const bottom=b+foot,top=t-cap,height=top-bottom,mid=(top+bottom)/2
  if(j===1){
    strapMask(f,x,mid,z,w,height)
    return
  }
  // Paired scrolls turn in opposite senses either side of the centre
  // leaf. The claws under the Ionic bases bracket the little grotesques.
  const g=carving(f,{x,y:mid,z,colour:pale,range:90})
  for(const side of sides){
    const stem=g.child(0,0,.025)
    const path=[[0,side*height*.48,0],[side*w*.24,side*height*.47,.021],
      [side*w*.35,side*height*.241,.038],...samples(10,t=>{
        const a=2.62*pi*t,r=.17*w*(1-.87*t)
        return [side*(.19*w+r*cos(a)),side*(height*.231-r*sin(a)),.036]
      })]
    stem.tube(path,.035,{steps:4,scale:t=>1-.55*t})
    for(const k of sides){
      g.skin([[0,0,0],[.119,.077,.056],[.28,.119,.072],[.354,.197,.032]].map(([u,v,d],i)=>
        [-1,0,1].map(q=>[k*u*w,side*(v+q*(i===3?.014:.071))*height,d+(q?.002:.047)])))
    }
  }
  if(j!==2)g.slab([[-.115,0],[0,.147],[.115,0],[0,-.147]],.028,.093,.038)
}

function frieze(f,y,d,l,out,j){
  if(j===0)return
  if(j===4){
    masks(f,[{x:0,y,z:.641}])
    return
  }
  const points=[],pitch=j===1?2*l/15:2*l/19
  function run(left,right,z){
    const n=Math.round((right-left)/pitch)
    for(let i=0;i<n;i++)points.push({x:left+(i+.5)*(right-left)/n,y,z})
  }
  if(j===3){
    run(-l,-1.06,.546)
    run(1.06,l,.546)
  }else run(-l,l,.549)
  run(-out,-l,d+.053)
  run(l,out,d+.053)
  repeatRelief(f,points,g=>{
    const q=carving(g,{range:90,colour:honey})
    q.skin(samples(8,t=>[-1,0,1].map(k=>[pitch*(t-.5),.071*sin(2*pi*t)+k*.03,k?-.006:.045])))
    if(j===3){
      for(const k of sides)q.skin([[0,0],[.067,.067],[.36,.087],[.39,.04],[.267,.02]].map(([u,v])=>
        [-1,0,1].map(t=>[k*u*pitch,k*(v+t*.037),t?.014:.072])))
    }else for(const k of sides){
      const w=j===1?.072:.053
      q.skin([[.009,.107],[w,.033],[.013,0]].map(([x,y])=>[-1,0,1].map(u=>[x*u,k*y,u?.002:.064])))
    }
  })
  if(j===2)masks(f,[-1.43,0,1.43].map(x=>({x,y,z:.68})))
}

// The cornice breaks forward over each pair and continues in the
// recess. The two fourth-stage ends meet the circular royal canopy.
function entablature(f,j,b,t,out){
  const h=t-b,l=2.455,d=.877
  const profile=[[0,0],[.029,.078],[.079,.096],[.079,.16],[.105,.183],[.105,.224],[.04,.259],
    [.04,.582],[.094,.601],[.11,.646],[.168,.669],[.168,.712],[.257,.712],[.257,.833],
    [.202,.851],[.244,.88],[.279,.94],[.279,.977],[.216,1],[0,1]]
  const section=profile.map(([x,y])=>[x,y*h])
  const path=[[-out,-.01],[-out,d],[-l,d],[-l,.506],[l,.506],[l,d],[out,d],[out,-.01]]
  const runs=j===3?[[...path.slice(0,4),[-1.06,.506]],[[1.06,.506],...path.slice(4)]]:[path]
  for(const run of runs)course(f,arris,run.map(([x,z])=>[x,b,z]),section)
  for(const k of sides){
    const width=out-l,mid=(l+out)*.5*k
    f.box(mid,(b+t)/2,d/2,width,h,d,honey)
    f.box(mid,b+h*.423,d+.042,width+.076,h*.318,.021,ash)
    if(j===3){
      f.box(k*1.76,b+h*.5,.25,1.4,h,.512,honey)
      f.box(k*1.1,t-.121,.609,.76,.242,.323,pale)
      f.box(k*1.1,t-.288,.585,.49,.098,.246,ash)
    }
  }
  frieze(f,b+h*.423,d,l,out,j)
  if(j===3)return
  f.box(0,b+h*.5,.253,l*2,h,.506,honey)
  f.box(0,b+h*.423,.522,l*2,h*.313,.057,ash)
  if(j>1){
    for(let i=-8;i<=8;i++)f.box(i*.277,b+h*.665,.668,.095,.106,.165,honey)
  }
}

export function ordersFront(f){
  for(const [j,[order,b,base,bearing,top,r,x,u]] of orders.entries()){
    const places=[]
    for(const k of sides){
      const width=u-x+.796,mid=k*(u+x)/2
      if(j<2)die(f,mid,b,base,width,.964,j)
      else for(const v of [x,u])die(f,k*v,b,base,u-x-.077,.925,j)
      for(const v of [x,u])places.push({x:k*v,z:.549})
    }
    if(j===1)lowerArms(f,b,base-.033,2.453)
    if(j===2)masks(f,places.map(({x})=>({x,y:(base+b+.03)/2,z:.997})))
    shafts(f,places,order,base,bearing,r,j)
    entablature(f,j,bearing,top,u+.405)
  }
}
