import {radley} from './radley.js'
const {a,b,h,angle}=radley,c=Math.cos(angle),s=Math.sin(angle)
const top=h+.86,clamp=t=>Math.max(0,Math.min(1,t))
const platforms=[[-58,56,-10.7,-3.56],[-37,54,3.56,11.27]]
const local=(u,v)=>[(u-a)*c+(v-b)*s,(v-b)*c-(u-a)*s]
const level=5.03,span=-18,stair=7.23
export function radleyDeck(u,v){
  if(v<7497||v>7750||u<1584||u>1664)return null
  if(Math.abs(v-7504-.018*(u-1626))<3.85&&Math.abs(u-1626)<26)return -.14
  const [x,z]=local(u,v)
  if(Math.abs(x-span)<1.06&&Math.abs(z)<stair+1.05)return top+level
  if(Math.abs(Math.abs(z)-stair)<1.04&&x>=span+1&&x<span+10)
    return top+level*(span+10-x)/9
  for(const [from,to,left,right] of platforms)
    if(z>=left&&z<=right&&x>from-7&&x<to+7)
      return top-1.22*clamp(Math.max(from-x,x-to)/7)
  return null
}

export {a,b,h,angle,top,clamp,platforms,local,level,span,stair}
