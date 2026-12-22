// All outlines run up the left jamb and over the head. The fixed rebate,
// moving frame and rear lining share exactly the same clear opening.
import {Color} from 'three'
import {placed} from '../../core/placement.js'
import {face,sides} from '../range.js'
import {mouldings} from '../nearby.js'
import {stoneTrace,insetContour} from '../stoneTrace.js'
import {glassFaces} from '../masonry/deepOpening.js'
import {leadedLight,diamondQuarries} from '../craft/leaded.js'
import {panel} from '../craft/oak.js'
import {ironBar} from '../craft/wrought.js'
import {sweep} from '../geometry/surfaces.js'

const iron='#35342e',oak=new Color('#715338'),lead=new Color('#3a3934')
const bead=[[0,-.016],[0,.015],[.013,.024],[.026,.016],[.026,-.016]]

// Clip each registered pane to the arch. Cuts are fractions of the
// clear rectangle, bottom to top and left to right.
function clip(path,axis,v,sign){
  const points=[]
  let a=path.at(-1)
  for(const b of path){
    const A=sign*(a[axis]-v),B=sign*(b[axis]-v)
    if(A*B<0)points.push(a.map((q,i)=>q+(b[i]-q)*A/(A-B)))
    if(B>=0)points.push(b)
    a=b
  }
  return points
}

function divided(f,path,z,glass,{columns,rows,tints=[],gauge=.014},range){
  const glaze=stoneTrace(glassFaces(f,range)),came=mouldings(f,110)
  const [left,base]=path[0],right=path.at(-1)[0],top=Math.max(...path.map(p=>p[1]))
  function edges(cuts,a,b){
    const values=[0,...cuts,1].map(t=>a+(b-a)*t)
    if(values.some((x,i)=>i&&!(x>values[i-1]+gauge)))throw Error('Reversed or crowded pane cuts')
    return values
  }
  const xs=edges(columns,left,right),ys=edges(rows,base,top)
  for(let j=0;j<ys.length-1;j++){
    const strip=clip(clip(path,1,ys[j],1),1,ys[j+1],-1)
    for(let i=0;i<xs.length-1;i++){
      const pane=clip(clip(strip,0,xs[i],1),0,xs[i+1],-1)
      if(pane.length<3)continue
      const tint=tints[j]?.[i]
      glaze.plane(tint?new Color(tint):glass,z,pane)
      // Each pane owns only its left and bottom came. Clip the ends
      // to the pane rather than running a rectangular grid over the head.
      for(let t=0;t<pane.length;t++){
        const a=pane[t],b=pane[(t+1)%pane.length]
        for(const [axis,index,v] of [[0,i,xs[i]],[1,j,ys[j]]]){
          if(!index||Math.abs(a[axis]-v)+Math.abs(b[axis]-v)>.000001)continue
          const point=(p,d)=>[p[0]+(axis?0:d),p[1]+(axis?d:0),z+.009]
          const r=gauge/2
          came(lead,point(a,-r),point(b,-r),point(b,r),point(a,r))
        }
      }
    }
  }
}

function casement(f,path,angle){
  const [a,b]=path[0],c=path.at(-1)[0],spring=path[1][1]
  const x=angle>0?a:c,z=.097,hand=Math.sign(angle)
  // The pivot stays on the outer arris for the full opening arc.
  const leaf=placed(f,x,z,-angle,0,x,0)
  for(const y of [b+.14,spring-.14]){
    f.cyl(x,y,z,.021,.021,.122,iron,10)
    f.box(x,y,z-.087,.041,.049,.172,iron)
    leaf.box(x+hand*.048,y,.025,.122,.038,.018,iron)
  }
  const mid=(b+spring)/2,latch=(angle>0?c:a)-hand*.024
  ironBar(leaf,[[latch,mid,.018],[latch,mid,.075],[latch-hand*.091,mid,.075]],{up:[0,1,0]})
  const edge=insetContour(path,.035)
  const rim=stoneTrace(mouldings(leaf,185))
  for(const d of [-.024,.021])rim.plane(lead,d,path,[edge])
  for(const ring of [path,edge])rim.bevel(lead,ring,-.024,ring,.021)
  return {frame:leaf,edge}
}

function lining(f,path,z,depth,shutters,secondary){
  const back=-depth,trim=stoneTrace(mouldings(f,185)),inner=insetContour(path,.024)
  trim.bevel(oak,path,z,path,back)
  trim.plane(oak,back,path,[inner])
  sweep(f,oak,path.map(([x,y])=>[x,y,back]),bead,{up:[0,0,1],loop:true,closed:true,range:185})
  const [a,b]=inner[0],c=inner.at(-1)[0],spring=inner[1][1],w=(c-a)/2
  if(secondary){
    const innerZ=back-.037
    trim.bevel(oak,inner,back,inner,innerZ)
    stoneTrace(glassFaces(f,185)).plane(new Color('#645a48'),innerZ,inner)
    f.box(a+w,(b+spring)/2,back-.017,.033,spring-b,.039,'#805f41')
    f.box(a+w,spring-.022,back-.017,2*w,.044,.039,'#805f41')
  }
  if(!shutters)return
  for(const k of sides){
    const x=a+w+k*w,yaw=-k*shutters
    const jamb=placed(f,x,back-.102,yaw,b)
    panel(face(jamb,-k*w/2,0),{width:w-.012,height:spring-b,style:'raised'})
    for(const y of [.134,spring-b-.134]){
      jamb.cyl(0,y,0,.019,.019,.083,iron,10)
      jamb.box(-k*w*.247,y,.025,w*.486,.039,.019,iron)
    }
  }
}

export function glazedLight(f,path,z,cell,range){
  const {device,guard,casement:angle,grid,pitch,bars=[],shutters,secondary,depth=.35}=cell
  const glass=new Color(cell.glass)
  if(secondary||shutters||angle){
    if(!(depth> -z+.058))throw Error('Insufficient depth behind glazing')
    lining(f,path,z,depth,shutters,secondary)
  }
  const {frame,edge}=angle?casement(f,path,angle):{frame:f,edge:path}
  const plane=angle?0:z
  if(grid)divided(frame,edge,plane,glass,grid,range)
  else{
    stoneTrace(glassFaces(frame,range)).plane(glass,plane,edge)
    if(device==='quarries')diamondQuarries(frame,edge,{z:plane+.012,pitch})
    else if(device!=='clear')leadedLight(frame,edge,{z:plane,device,guard,pitch})
  }
  const [a,b]=edge[0],c=edge.at(-1)[0],spring=edge[1][1]
  for(const v of bars){
    if(!(v>b&&v<spring))throw Error('Saddle bar outside jambs')
    ironBar(frame,[[a,v,plane+.034],[c,v,plane+.034]],{width:.034})
  }
  if(guard&&(grid||device==='quarries'||device==='clear')){
    const d=plane+.093
    for(const y of [b+.096,spring-.096])ironBar(frame,[[a,y,d],[c,y,d]],{width:.031})
    for(const k of sides){
      const x=(a+c)/2+k*(c-a)*.278
      ironBar(frame,[[x,b,d],[x,spring,d]],{width:.022})
    }
  }
}
