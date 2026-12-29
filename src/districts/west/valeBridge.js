import {level} from './valeBridgeLevels.js'
import {site} from '../../core/site.js'
import {trim,sides} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {stone,buff} from '../east/oldHeadingtonFabric.js'

export function bridge(q){
  const {a,b,angle,w,r,y}=q,f=site(0,0,a,b,angle)
  const plank=w<3,t=y-f.height,wood='#736145',grit='#786e61'
  f.box(0,t-.15,0,2*r,.3,w+.7,plank?wood:grit)
  if(plank){
    const n=Math.ceil(2*r/.239),step=2*r/n
    for(let i=0;i<n;i++)f.box((i+.5)*step-r,t-.013,0,step-.009,.049,w+.34,i%3?wood:'#806b51')
  }
  for(const k of sides){
    const length=k<0?q.west:q.east
    const end=level(q,k*length)-f.height,z=k*(w/2+.17)
    const slope=k*Math.atan2(end-t,length-r)
    f.box(k*(length+r)/2,(t+end)/2-.17,0,Math.hypot(length-r,end-t)+.02,.34,w+.67,grit,0,slope)
    const step=(length-r)/11
    for(let i=0;i<11;i++)masonry(f,k*(r+(i+.5)*step),t+(end-t)*(i+.5)/11-1.74,0,step+.02,3,w+.56,stone)
    f.obstacle(0,z,r*2+.6,.32)
    if(plank){
      for(const j of sides)f.box(0,t+.68+j*.28,z,2*r,.094,.14,wood)
      for(let i=-4;i<=4;i++)f.box(i*r/4,t-.93,z,.17,3.92,.17,wood)
    }else{
      masonry(f,0,t+.21,z,2*r+.57,1.28,.33,stone)
      f.box(0,t+.88,z,2*r+.71,.15,.42,trim)
      for(const j of sides)f.box(j*r,t+.22,z,.57,1.45,.61,buff)
      masonry(f,k*(r-.63),t-2.34,0,1.26,4.13,w+.62,stone)
    }
  }
  if(plank)return
  const span=r-1.26
  for(let i=-10;i<=10;i++){
    const x=i*span/10.5,h=1.26*(1-Math.sqrt(1-(x/span)**2))
    f.box(x,t-.44-h/2,0,span/10.5+.012,.38+h,w+.48,stone)
    for(const k of sides)f.box(x,t-.52-h,k*(w/2+.28),span/10.5-.014,.44,.16,buff,0,-Math.atan(2.52*x/span**2))
  }
}
