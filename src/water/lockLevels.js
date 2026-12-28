import {locks} from '../survey/canalNavigation.js'
import {halfLength,halfWidth} from '../survey/lockSites.js'

export const frames=locks.map(site=>({...site,c:Math.cos(site.angle),s:Math.sin(site.angle)}))
export function lockDeck(a,b){
  return lockHeight(a,b,16.3,3.43)
}

// The outer course in canalLocks extends 2 cm past the walking line.
export function lockCoping(a,b,margin){
  return lockHeight(a,b,16.3+margin,3.45+margin)
}

function lockHeight(a,b,end,side){
  if(a> -430||b> -85||a< -2690||b< -7560)return null
  for(const p of frames){
    const u=a-p.a,v=b-p.b
    if(Math.abs(u)>20||Math.abs(v)>20)continue
    const x=u*p.c+v*p.s,z=v*p.c-u*p.s
    if(Math.abs(x)>end||Math.abs(z)>side)continue
    const inset=z>0&&(Math.abs(Math.abs(x+1.29)-halfLength)<1.32)
    if(Math.abs(z)>=halfWidth+(inset?.38:0))return p.high+.48
  }
  return null
}
