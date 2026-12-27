import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

// OS SU6088, Bradford's Bridge. The brook turns abruptly alongside the
// road, leaving a longer west parapet. Masonry and span profile inferred.
const a=9614,b=17774,A=9605.6,B=17818,len=Math.hypot(A-a,B-b)
const c=(A-a)/len,s=(B-b)/len
function level(x){
  const left=heightAt(...world(a,b)),right=heightAt(...world(A,B))
  return left+(right-left)*x/len+.06
}
export function bradfordDeck(u,v){
  if(u<9601||u>9619||v<17773||v>17819)return null
  const t=(u-a)*c+(v-b)*s
  return t>=0&&t<=len&&Math.abs((v-b)*c-(u-a)*s)<3.9?level(t):null
}

export {a,b,len,c,s,level}
