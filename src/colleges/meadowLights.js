import {Color} from 'three'
import {costs} from '../core/inspection.js'
import {face,sides} from '../architecture/range.js'
import {archPath,section} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {site} from '../core/site.js'
import {leaf,range} from './houseStone.js'

// Deane's Meadow Building. Mike Peel 2007, east of the entrance.
// The stair bays have a pierced plate over two lights. On either
// side, the balcony heads have a much steeper ogee and nested orders.
const edge=new Color('#eac69b'),stone=new Color('#cfaa81'),shade=new Color('#926b48')
const deep=new Color('#785131'),iron=new Color('#343334'),paint=new Color('#ede4cb')
const balcony=[[1,0],[.969,.167],[.88,.309],[.737,.451],[.582,.546],[.483,.638],[.402,.755],[.244,.895],[0,1]]
const dimensions={
  cusps:[2.74,5.28,7.842,3,.724],cheek:[.624,5.28,7.842,1,.724],upper:[.624,9.41,11.44,1,.639],
  balcony:[2.5,5.17,7.77,2,.814],ground:[2.5,2.07,4.2,2,0],
  stair:[2.6,1.2,11.24,2,2.27],triple:[2.93,9.41,11.44,3,.639],singles:[3.01,9.41,11.46,2,.642]
}
function lancet(u,b,y,r,h,ogee=false){
  if(!h)return [[u-r,b],[u-r,y],[u+r,y],[u+r,b]]
  if(!ogee)return [[u-r,b],...archPath(u,y,r,h,true,5),[u+r,b]]
  const side=k=>balcony.map(([a,v])=>[u+a*r*k,y+h*v])
  return [[u-r,b],...side(-1),...side(1).reverse().slice(1),[u+r,b]]
}
function eye(y){
  return Array.from({length:48},(_,i)=>{
    const a=i*Math.PI/24,r=.322+.044*Math.cos(8*a)
    return [r*Math.cos(a),y+r*Math.sin(a)]
  })
}
function order(draw,path){
  section(path,[[0,-.092],[.026,.017],[.074,.063],[.103,.011],[.129,.083],[.152,.076],[.167,-.074]],
    (a,b,c,d)=>draw(edge,a,b,c,d))
}
function spandrels(f,draw,trace){
  for(const k of sides){
    const x=k*.511
    for(const [y,h] of [[1.855,1.164],[4.715,2.39]]){
      for(const u of [-1,1])f.box(x+u*.405,y,-.184,.068,h,.17,'#ae8457')
    }
    for(let j=0;j<2;j++){
      const u=k*(.225+j*.424)
      const panel=lancet(u,6.386,7.138,.153,.144)
      const recess=insetContour(panel,.043)
      trace.bevel(stone,panel,-.07,panel,.037)
      trace.bevel(edge,panel,.037,recess,-.02)
      trace.plane(shade,-.02,recess)
    }
  }
  f.box(0,6.268,.026,1.994,.105,.236,'#bd9467')
  f.box(0,7.382,.029,2.036,.123,.242,'#e5bf91')
  order(draw,archPath(0,8.986,1.116,2.112,true,9))
  f.cyl(0,8.116,.015,.081,.092,1.407,'#dcbc92',8)
  f.cyl(0,8.825,.015,.164,.096,.216,'#ba8e5a',8)
  f.cyl(0,6.819,.016,.096,.105,1.031,'#c09b6f',8)
}

export function meadowLight(f,id,x,type){
  if(costs)f=costs.part(f,id)
  const [width,b,t,n,rise]=dimensions[type],w=width/2,h=t-b
  const g=face(f,x,0),draw=mouldings(g),trace=stoneTrace(draw),cuts=[]
  function line(col,x0,y0,x1,y1,z){
    draw(col,[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z])
  }
  function light(u,b,y,r,h,grille=false,ogee=false){
    const cut=lancet(u,b,y,r,h,ogee)
    cuts.push(cut)
    if(h){
      if(ogee&&type==='balcony')order(draw,cut.slice(1,-1))
      else section(cut.slice(1,-1),[[0,-.087],[.019,.018],[.047,.07],[.072,.063],[.091,-.075]],
        (a,b,c,d)=>draw(edge,a,b,c,d))
      for(const k of sides)g.box(u+k*(r+.044),y-.034,.002,.133,.107,.217,'#d4b089')
    }
    const rows=y-b>1.55?3:2
    for(let i=1;i<rows;i++){
      const v=b+(y-b)*i/rows
      line(paint,u-r+.03,v-.022,u+r-.03,v+.022,-.312)
    }
    if(grille){
      for(let j=-2;j<=2;j++){
        const m=u+j*r*.328
        line(iron,m-.012,b,m+.012,y,-.104)
      }
      for(let j=1;j<3;j++){
        const a=b+(y-b)*j/3
        line(iron,u-r,a-.018,u+r,a+.018,-.107)
      }
    }
  }
  if(type==='stair'){
    for(const k of sides){
      light(k*.511,1.255,2.383,.429,0,true)
      light(k*.511,3.536,5.918,.429,0)
      light(k*.49,7.493,8.814,.405,.576)
    }
    cuts.push(eye(10.022))
    for(const [u,v] of [[0,10.573],[.565,10.022],[-.565,10.022],[0,9.476]]){
      cuts.push(Array.from({length:10},(_,i)=>[u+.079*Math.cos(i*Math.PI/5),v+.095*Math.sin(i*Math.PI/5)]))
    }
    spandrels(g,draw,trace)
  }else{
    const pitch=type==='singles'?2.26:width/n
    const r=type==='singles'?.312:type==='balcony'?.457:pitch/2-.094
    for(let i=0;i<n;i++)light((i+.5-n/2)*pitch,b+.061,t-rise-.102,r,rise,type==='ground',['balcony','cusps','cheek'].includes(type))
  }
  const frame=[[-w,b],[-w,t],[w,t],[w,b]]
  trace.plane(stone,-.069,frame,cuts)
  trace.bevel(edge,frame,0,frame,-.069)
  for(const cut of cuts){
    const inner=insetContour(cut,cut.length===10?.013:.04)
    trace.bevel(shade,cut,-.069,inner,-.152)
    trace.bevel(deep,inner,-.152,inner,-.347)
  }
  f.opening({id,x,y:(t+b)/2,width,height:h,kind:'tracery',lights:n,bars:0,rows:1,rise},item=>{
    const sheet={...item,kind:'square',lights:1,rise:0,sill:false,record:f.describe&&item}
    f.box(x,item.y,-.22,width,h,.06,{window:sheet})
  })
}

export function meadowWindow(part){
  const s=site(0,0,562.68,598.56,-.104)
  const g=range(s,'meadow/west',5,11.16,12.31,'OHC POX0101671/72, Mike Peel 2007, Meadow Building')
  meadowLight(g.front,part,0,part)
  return leaf
}
