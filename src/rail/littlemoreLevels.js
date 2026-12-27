import {littlemoreStop} from './wycombe.js'
const {a,b,angle,h}=littlemoreStop
const c=Math.cos(angle),s=Math.sin(angle),deck=h+.86,bridge=-75,road=9.31
const clamp=t=>Math.max(0,Math.min(1,t))
const roadLevel=z=>road-.039*Math.max(0,Math.abs(z)-9)
function local(u,v){return [(u-a)*c+(v-b)*s,(v-b)*c-(u-a)*s]}

export function littlemoreDeck(u,v){
  if(Math.abs(u-a)>96||Math.abs(v-b)>85)return null
  const [x,z]=local(u,v)
  if(Math.abs(x-bridge)<5.02&&Math.abs(z)<=15)return roadLevel(z)
  if(z>=1.74&&z<=7.72&&Math.abs(x)<=32)
    return deck-1.22*clamp((Math.abs(x)-25)/7)
  return null
}

export {a,b,angle,h,deck,bridge,road,clamp,roadLevel,local}
