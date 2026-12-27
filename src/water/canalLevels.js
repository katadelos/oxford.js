import {castleMillDeck} from '../districts/west/castleMillBridgeLevels.js'
import {millWalk,lockBridge} from '../survey/canalSurvey.js'
import {canalLevel} from '../survey/lockSites.js'

// OS 25-inch SP5006, F.B. beside BM 189.8. The crossing doglegs
// along the shoulder of the upper pound. Timber trestles, plank pitch
// and interpolated rise above Castle Mill Stream are reconstructions.
const levels=[canalLevel+.48,-5.89,-5.87,-6.59]
export const spans=millWalk.slice(1).map(([A,B],i)=>{
  const [a,b]=millWalk[i],w=Math.hypot(A-a,B-b)
  return {a,b,A,B,w,c:(A-a)/w,s:(B-b)/w,y:levels[i],rise:levels[i+1]-levels[i]}
})
function millWalkDeck(a,b){
  for(const p of spans){
    const x=(a-p.a)*p.c+(b-p.b)*p.s,z=(b-p.b)*p.c-(a-p.a)*p.s
    if(x>=-.24&&x<=p.w+.24&&Math.abs(z)<.89)return p.y+p.rise*x/p.w
  }
  return null
}

// OS Osney and Jericho plates. Keep the deck independent of the bed.
// The approach slopes meet the sampled road at each end. Span depths,
// parapets and road crowns are inferred from the adjacent EA levels.
export const bridges=[
  [-594,-819,-.16,16,6.1,-2.68,12],
  [-103,206,.84,16,11,-4.08,10],
  [...lockBridge,.675,4.6,1.66,-4.04,2.7]
].map(([x,z,yaw,w,d,y,ramp])=>({x,z,yaw,w,d,y,ramp,c:Math.cos(yaw),t:Math.sin(yaw),ends:[]}))
// Steps on the OS Jericho plate from the south-east corner of Walton
// Bridge to the towpath. The landing follows the sloping road surface.
export const steps={x:-583.8,z:-814.25,y:-3.23,drop:2.73,length:8.4}
export function canalDeck(a,b){
  if(a< -616||a> -86||b< -829||b>222)return null
  if(b>139&&b<169&&a> -196&&a< -124)return castleMillDeck(a,b)
  for(const {x,z,c,t,w,d,y,ramp,ends} of bridges){
    const u=(a-x)*c-(b-z)*t,v=(a-x)*t+(b-z)*c
    if(Math.abs(v)>d/2||Math.abs(u)>w/2+ramp)continue
    const end=x===lockBridge[0]?canalLevel+.48:ends[Number(u>0)]??y
    return y+(end-y)*Math.max(0,Math.abs(u)-w/2)/ramp
  }
  if(a> -490&&a< -478)return millWalkDeck(a,b)
  const run=b-steps.z
  if(run>=0&&run<=steps.length&&Math.abs(a-steps.x+run*.21)<1.16)
    return steps.y-steps.drop*run/steps.length
  return null
}
