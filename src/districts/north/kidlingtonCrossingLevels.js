import {rampFraction} from '../../survey/bridgeGrade.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {stationBridge} from '../../survey/kidlington.js'
import {sparseyDeck} from './sparseyLevels.js'

// OS 25-inch SP 48 14, SP 49 15 and SP 50 13. The turnpike crosses
// the GWR cutting on a skew. Its later bridge gives the crest (EA
// DTM, 71.5 m). Timberwork, masonry profiles and parapets inferred.
function span(a,b,angle,length,width,top,kind){
  return {a,b,c:Math.cos(angle),s:Math.sin(angle),angle,r:length/2,w:width/2,top,kind}
}
const spans=[
  span(-2775,-8518,.31,29,8.2,3.89,'road'),
  span(...stationBridge[1],Math.atan2(22,27),51,8.6,7.53,'rail'),
  span(-1096.45,-8774.2,-.519,21,1.85,-2.42,'timber'),
  span(-548,-7301,-.974,31,8.3,-2.34,'road'),
  span(-512,-7356,-.974,22,8.3,-2.58,'road'),
  span(-365,-7575,-.974,18,8.2,-2.66,'culvert')
]
function surface(p,x){
  const t=Math.max(0,(Math.abs(x)-p.r*.6)/(.4*p.r))
  if(!t)return p.top
  const end=Math.sign(x)*p.r
  return p.top+rampFraction(t)*(heightAt(...world(p.a+end*p.c,p.b+end*p.s))+.04-p.top)
}
export function crossingDeck(a,b){
  if(a>825&&a<1310&&b< -5370&&b> -5570)return sparseyDeck(a,b)
  for(const p of spans){
    const u=a-p.a,v=b-p.b
    if(Math.abs(u)>p.r+5||Math.abs(v)>p.r+5)continue
    const x=u*p.c+v*p.s,z=v*p.c-u*p.s
    if(Math.abs(x)<=p.r&&Math.abs(z)<=p.w)return Math.max(surface(p,x),heightAt(...world(a,b)))
  }
  return null
}

export {spans,surface}
