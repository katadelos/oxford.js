import {locks} from '../survey/canalNavigation.js'
import {halfLength,halfWidth} from '../survey/lockSites.js'

export const frames=locks.map(site=>({...site,c:Math.cos(site.angle),s:Math.sin(site.angle)}))
export function lockDeck(a,b){
  if(a> -430||b> -85||a< -2690||b< -7560)return null
  for(const p of frames){
    const u=a-p.a,v=b-p.b
    if(Math.abs(u)>20||Math.abs(v)>20)continue
    const x=u*p.c+v*p.s,z=v*p.c-u*p.s
    if(Math.abs(x)>16.3||Math.abs(z)>3.43)continue
    const inset=z>0&&(Math.abs(Math.abs(x+1.29)-halfLength)<1.32)
    if(Math.abs(z)>=halfWidth+(inset?.38:0))return p.high+.48
  }
  return null
}
