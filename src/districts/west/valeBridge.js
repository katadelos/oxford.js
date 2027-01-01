import {bridgeLevel,level} from './valeBridgeLevels.js'
import {site} from '../../core/site.js'
import {trim,sides} from '../../architecture/range.js'
import {masonry,material} from '../../architecture/materials.js'
import {stoneBridge} from '../../architecture/stoneBridge.js'
import {bridgeSurface} from '../../architecture/bridgeRoad.js'
import {stone,buff} from '../east/oldHeadingtonFabric.js'

export function bridge(q){
  const {a,b,angle,w,r,y}=q,f=site(0,0,a,b,angle)
  const plank=w<3,t=y-f.height,wood='#736145',grit='#786e61'
  if(plank){
    const n=Math.ceil(2*r/.239),step=2*r/n
    for(let i=0;i<n;i++){
      const x=(i+.5)*step-r
      f.box(x,t-.051,0,step-.007,.102,w+.34,i%3?wood:'#806b51')
      for(const k of sides)f.cyl(x,t+.003,k*w*.38,.019,.019,.01,'#423d33',6)
    }
    for(const k of sides)f.box(0,t-.244,k*w*.38,2*r,.29,.188,wood)
  }else{
    bridgeSurface(f,{stations:[-q.west,-r,r,q.east],half:w/2+.03,
      level:(x,z)=>(bridgeLevel(q,...f.point(x,z))??level(q,x))-f.height})
    // Keep the measured bearings. One continuous open barrel and
    // projecting ring replace the old stepped intrados.
    const half=r-1.26
    stoneBridge(f,{length:2*r,width:w+.5,base:t-4.5,bed:()=>t-.16,
      wall:material('rubble',stone),ringWidth:.34,dress:[stone,buff,'#b7a989'],
      arches:[{x:0,span:2*half,spring:t-1.89,rise:Math.min(1.26,half),stones:2*Math.ceil(half*4)+1}]})
    f.box(0,t-.169,0,2*r,.27,w+.7,grit)
  }
  for(const k of sides){
    const run=(k<0?q.west:q.east)-r,n=Math.ceil(run),step=run/n
    for(let i=0;i<n;i++){
      const x=k*(r+i*step),X=x+k*step,h=level(q,x)-f.height,H=level(q,X)-f.height
      const slope=k*Math.atan2(H-h,step),d=Math.hypot(step,H-h)
      f.box((x+X)/2,(h+H)/2-(plank?.17:.20),0,d+.012,.34,w+.67,grit,0,slope)
      masonry(f,(x+X)/2,(h+H)/2-1.74,0,step+.02,3,w+.56,stone)
    }
    const z=k*(w/2+.17)
    if(plank){
      f.obstacle(0,z,2*r+.17,.17)
      for(const j of sides)f.box(0,t+.68+j*.28,z,2*r,.094,.14,wood)
      for(let i=-4;i<=4;i++){
        f.box(i*r/4,t-.93,z,.17,3.92,.17,wood)
        if(k>0)f.box(i*r/4,t-.46,0,.17,.16,w+.44,wood)
      }
    }else{
      f.obstacle(0,z,2*r,.33)
      masonry(f,0,t+.21,z,2*r+.57,1.28,.33,stone)
      const n=Math.ceil(2*r/.94),step=2*r/n
      for(let i=0;i<n;i++)f.box((i+.5)*step-r,t+.88,z,step-.006,.15,.42,trim)
      for(const j of sides){
        f.box(j*r,t+.22,z,.57,1.45,.61,buff)
        f.box(j*r,t+1,z,.66,.134,.69,trim)
        f.obstacle(j*r,z,.57,.61)
      }
    }
  }
}
