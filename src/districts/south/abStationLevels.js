import {abTerminus} from '../../survey/abTerminus.js'

const [a,b,rail]=abTerminus[0],yaw=Math.atan2(-.39,1)
const c=Math.cos(yaw),s=Math.sin(yaw),deck=rail+.83
export function abPlatform(u,v){
  if(u< -1197||u> -1070||v>9255||v<9183)return null
  const x=(u-a)*c+(v-b)*s,z=(v-b)*c-(u-a)*s
  if(x>=-13&&x<-.75&&Math.abs(z)<7.1)return deck
  if(x>=-1&&x<=112&&z<=-1.61&&z>=-7.3)return deck-Math.max(0,x-104)*.136
  return null
}

export {a,b,yaw,deck}
