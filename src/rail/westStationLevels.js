import {yarnton,leigh} from './west.js'

// OS 25-inch SP4711 and SP3908, c.1912. x increases towards Oxford.
// Platform ends, station yard, paths and crossing from the OS, widths
// and heights interpolated. South Leigh BM 236.2 by the cottage.
const stations=[
  {...yarnton,edge:3.58,back:8.05,half:37,platforms:[-1,1]},
  {...leigh,edge:1.75,back:6.91,half:46,platforms:[-1]}
]
const rise=.86,ramp=7
function local(p,a,b){
  const c=Math.cos(p.angle),s=Math.sin(p.angle)
  return [(a-p.a)*c+(b-p.b)*s,(b-p.b)*c-(a-p.a)*s]
}
export function westDeck(a,b){
  for(const p of stations){
    if(Math.abs(a-p.a)>65||Math.abs(b-p.b)>39)continue
    const [x,z]=local(p,a,b),d=Math.abs(z),margin=p.half-Math.abs(x)
    if(p.platforms.includes(Math.sign(z))&&d>=p.edge&&d<=p.back&&margin>=-ramp)
      return p.h+rise+(rise+.36)*Math.min(0,margin/ramp)
    if(p.name===yarnton.name){
      if(Math.abs(x+8.5)<1.73&&z< -p.back&&z>=-p.back-2.1)
        return p.h+rise+(rise+.36)*(z+p.back)/2.1
      if(Math.abs(x-46)<1.25&&d<4.5)return p.h-.04
    }
  }
  return null
}

export {stations,rise,ramp,local}
