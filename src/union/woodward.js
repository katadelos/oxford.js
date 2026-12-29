import {placed,retain} from '../core/placement.js'
import {panels} from '../core/facade.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {section,archPath} from '../architecture/profiles.js'
import {course} from '../architecture/geometry/moulding.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {clearPane} from '../architecture/plateGlass.js'

export const red=material('brick','#a5573b'),blue=material('brick','#4e4343')
export const bath=material('weatheredAshlar','#ceb693'),pale=material('ashlar','#e0cba9')
export const slate=material('slate','#53535b'),lead=material('lead','#56565b')
const oak=material('wood','#503527'),bronze=material('iron','#423934')

// The rooms have occupied interiors. Reserve the same void through both
// leaves and the lining, recording the opening on the measured outer plane.
// Endpoints are left to right from outside.
export function leaf(m,model,id,[x,z],[X,Z],top,lining,wall=red,base=-.72){
  const width=Math.hypot(X-x,Z-z)
  const f=model.elevation(id,placed(m,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),0),
    {width,wall,top,base})
  const cuts=[]
  f.cut=(u,y,w,h)=>{
    cuts.push({left:u-w/2,right:u+w/2,bottom:y-h/2,head:y+h/2})
    return -.38
  }
  f.light=(id,x,width,sill,top,lights=2,kind='tracery')=>{
    f.opening({id,kind,x,width,y:(sill+top)/2,height:top-sill,lights},()=>{})
    return placed(f,x,0,0,0)
  }
  f.passage=(id,x,w,h)=>{
    f.cut(x,(h+base)/2,w,h-base)
    f.part(id,{kind:'passage',x,width:w,bottom:0,top:h})
    return placed(f,x,0,0,0)
  }
  f.finish=(depth=.38)=>{
    panels(width,base,top,cuts,(u,y,w,h)=>{
      f.box(u,y,-.19,w,h,.38,wall)
      if(lining)f.box(u,y,-.395,w,h,.03,lining)
      if(y-h/2<.3&&y+h/2>.05)f.obstacle(u,-depth/2,w,depth)
    })
    f.footprint(0,-.19,width,.38)
  }
  return f
}

export function bed(f,w,y,x=0,stone=bath){
  course(f,stone,[[x-w/2,y,0],[x+w/2,y,0]],
    [[-.027,-.184],[.089,-.184],[.109,-.17],[.12,-.182],[.174,-.182],[.174,-.112],[.056,0],[-.027,0]])
}

// Garden photograph, R Stone, The Oxford Union Library. Three rows of blue
// and red headers stand out further at each course beneath the lead.
export function eaves(f,top){
  f=retain(f,'header-courses')
  const n=Math.floor(f.w/.226)
  for(let j=0;j<3;j++){
    f.box(0,top-.412+j*.12,.015*j,f.w,.12,.071+j*.033,j===1?red:blue)
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      f.box(x,top-.412+j*.12,.045+.027*j,.112,.105,.123,j===1?red:blue)
    }
  }
  course(f,lead,[[-f.w/2-.05,top,0],[f.w/2+.05,top,0]],
    [[-.015,-.124],[.184,-.124],[.235,-.09],[.257,-.025],[.257,.046],[.225,.046],[.213,.006],[-.015,.006]])
}

export function archOrder(f,path,profile,colour){
  const draw=mouldings(f,640)
  section(path,profile,(...points)=>draw(colour,...points))
}

// Close the corners above an open head, leaving a deep soffit even on
// the side seen only from the desk or the passage.
export function spandrels(f,path,top,colour=red){
  const draw=mouldings(f,640)
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[u,v]=path[i]
    draw(colour,[x,y,0],[u,v,0],[u,v,-.38],[x,y,-.38])
    for(const z of [0,-.38]){
      const p=[[x,y,z],[u,v,z]]
      if(v<top-1e-6)p.push([u,top,z])
      if(y<top-1e-6)p.push([x,top,z])
      if(p.length>=3)draw(colour,...p)
    }
  }
}

// A darker outer order over alternating red and blue voussoirs. Carry
// the radial joint to the springing instead of stepping horizontal bricks.
export function brickHead(f,path){
  const draw=mouldings(f,380)
  archOrder(f,path,[[.012,0],[.012,.072],[.262,.072],[.262,0]],blue)
  section(path,[[.03,.072],[.192,.072]],(a,b,c,d)=>{
    const at=(A,B,t)=>A.map((x,i)=>x+t*(B[i]-x))
    for(const [i,colour] of [red,red,blue].entries()){
      const l=(i+.035)/3,r=(i+.965)/3
      const p=[at(a,b,l),at(a,b,r),at(d,c,r),at(d,c,l)]
      draw(colour,...p.map(([x,y])=>[x,y,.081]))
    }
  })
  archOrder(f,path,[[-.046,-.046],[-.039,.057],[-.016,.107],[.016,.107],[.041,.081]],pale)
}

// Finely cut dogtooth, with the tips tucked back inside the reveal.
export function dogtooth(f,path){
  const draw=mouldings(f,185)
  archOrder(f,path,[[-.144,-.081],[-.08,-.077],[-.054,-.045],[-.035,.01],[.014,.01]],bath)
  section(path,[[-.129,-.075],[-.052,-.075]],(a,b,c,d)=>{
    const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.105)
    const at=(A,B,t)=>A.map((x,i)=>x+t*(B[i]-x))
    for(let i=0;i<count;i++){
      const corners=[at(a,b,i/count),at(a,b,(i+1)/count),at(d,c,(i+1)/count),at(d,c,i/count)]
      const peak=at(corners[0],corners[2],.5)
      peak[2]=-.01
      for(let k=0;k<4;k++)draw(pale,corners[k],corners[(k+1)%4],peak)
    }
  })
}

export function shaft(f,x,z,lo,hi,colour,scale=1){
  const profile=[[lo,.089],[lo+.056,.089],[lo+.074,.064],[lo+.096,.078],[lo+.132,.057],
    [hi-.218,.057],[hi-.196,.077],[hi-.177,.07],[hi-.121,.086],[hi-.077,.119],
    [hi-.053,.125],[hi-.043,.149],[hi,.149]]
  revolve(f,colour,profile.map(([y,r])=>[y,r*scale]),{x,z,steps:12,creases:[2,4,5,7,10],caps:true})
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    const b=retain(placed(f,x,z,a,0),'shaft-leaves')
    b.ball(0,hi-.116,.087*scale,.031*scale,.054,.033*scale,bath)
    b.ball(0,hi-.092,.116*scale,.024*scale,.022,.027*scale,pale)
  }
}

// In the garden bay the stone over the lower pair is a shallow chevron.
// Above it two arches shoulder a pierced quatrefoil. The red shaft rises
// only to their spring. The opening behind the fork is deliberately clear.
export function gardenWindow(f,w,upper){
  f=retain(f,'cant-lights')
  const r=w/2,base=upper?5.57:.77,spring=upper?7.67:3.68,rise=upper?1.83:.34
  const top=spring+rise,head=upper?archPath(0,spring,r,rise,true,12):[[-r,spring],[0,top],[r,spring]]
  const teeth=[[-r,base],...head,[r,base]]
  spandrels(f,head,top)
  brickHead(f,upper?head:archPath(0,spring,r,rise,false,12).map(([x])=>[x,top-rise*Math.abs(x/r)]))
  dogtooth(f,teeth)
  archOrder(f,teeth,[[-.144,-.074],[-.151,-.114],[-.142,-.141],[-.12,-.18],[-.115,-.34],[.001,-.38]],bath)
  const {plane,bevel}=stoneTrace(mouldings(f,640))
  const throat=upper?archPath(0,spring,r-.13,rise-.155,true):[[-r+.13,spring-.1],[0,top-.146],[r-.13,spring-.1]]
  const outer=[[-r+.13,base],...throat,[r-.13,base]]
  const pitch=(r-.13)/2
  const lights=[-1,1].map(d=>{
    const u=d*pitch,k=pitch-.052
    const path=upper?archPath(u,spring,k,.758,true):[[u-k,spring-.296],[u-k+.107,spring-.088],[u+k-.107,spring-.088],[u+k,spring-.296]]
    return [[u-k,base+.057],...path,[u+k,base+.057]]
  })
  const eye=Math.min(.344,pitch*.74)
  if(upper)lights.push(Array.from({length:40},(_,j)=>{
    const a=j*Math.PI/20,r=eye*(.865+.135*Math.cos(a*4))
    return [r*Math.cos(a),spring+1.014+r*Math.sin(a)]
  }))
  for(const z of [-.17,-.318])plane(bath,z,outer,lights)
  for(const hole of lights){
    bevel(bath,hole,-.17,hole,-.318)
    archOrder(f,[...hole,hole[0]],[[0,-.262],[0,-.17],[-.021,-.152],[-.044,-.169]],pale)
  }
  shaft(f,0,-.095,base,spring,upper?red:bath)
  clearPane(placed(f,0,-.14,0,0),0,(base+top)/2,w,top-base)
  for(const d of [-1,1]){
    const u=d*pitch,l=pitch-.053
    for(const y of [base+(spring-base)*.47,spring-(upper?0:.294)])
      f.box(u,y,-.273,l*2,.061,.069,oak)
    for(const k of [-1,1])f.box(u+k*l,(spring+base)/2,-.29,.051,spring-base,.067,bronze)
  }
  bed(f,w+.29,base)
  f.box(0,base,-.31,w+.31,.084,.57,oak)
}
