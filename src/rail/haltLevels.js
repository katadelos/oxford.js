import {rampFraction} from '../survey/bridgeGrade.js'

// Culham Ticket Office, Oxford to Didcot / towards Thame, OS revised
// 1910, SP5103–5202. Timber halts south of Redbridge and just west
// of the Isis. The corrugated huts, steps and girders are inferred.
const halts=[
  {name:'ABINGDON ROAD',a:728.88,b:2772.06,y:-6.94,angle:1.106,edges:[-3.57,3.57]},
  {name:'IFFLEY',a:1360,b:3695,y:-5.23,angle:.537,edges:[1.75]}
]
const redbridge={a:711,b:2737,angle:-.68,y:-1.66}
// The SW bank keeps falling well beyond the original 44 m tangent.
// Use the two dry road levels independently. Keep both stair heads level.
export function redLevel(x){
  return redbridge.y+((x<0?-8.81:-5.89)-redbridge.y)*rampFraction((Math.abs(x)-9)/(x<0?75:54),.13)
}
const redSteps=k=>-34.91+1.17*k
function local(p,a,b){
  const c=Math.cos(p.angle),s=Math.sin(p.angle)
  return [c*(a-p.a)+s*(b-p.b),c*(b-p.b)-s*(a-p.a)]
}
export function haltDeck(a,b){
  if(a<300||a>1450||b<1900||b>3760)return null
  const [u,v]=local(redbridge,a,b)
  if(u>=-84&&u<=63&&Math.abs(v)<4.4)return redLevel(u)
  for(const p of halts){
    const [x,z]=local(p,a,b)
    if(p===halts[0]&&Math.abs(Math.abs(z)-5.35)<.98){
      const start=redSteps(Math.sign(z))
      if(x>=start-.25&&x< -26)return p.y+(redbridge.y-p.y)*Math.min(1,(-26-x)/(-26-start))
    }
    if(p===halts[1]&&x>26&&x<30&&Math.abs(z-3.9)<1.1)return p.y-(x-26)*.368
    if(Math.abs(x)>26)continue
    for(const edge of p.edges){
      const d=(z-edge)*Math.sign(edge)
      if(d>=0&&d<3.5)return p.y
    }
  }
  const [x,z]=local({a:336.6,b:1949,angle:1.045},a,b)
  if(Math.abs(x)<22&&Math.abs(z)>3.46&&Math.abs(z)<6.7)return -6.6
  return null
}

export {halts,redbridge,redSteps}
