import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'

// OS 25-inch SP 518 118 and SP 522 120. The 190.3 and 189 ft
// benchmarks are beside the crossings. Interpolate the approaches to
// the banks independently. Crown heights relative to the marks inferred.
const crossings=[
  {a:850,b:-5392,angle:-.625,end:18,span:10.8,half:1.58,level:-5.6},
  {a:1294,b:-5556,angle:-.29,end:9,span:5,half:.84,level:-6.03}
]
function bank(p,end){
  return heightAt(...world(p.a+end*Math.cos(p.angle),p.b+end*Math.sin(p.angle)))+.04
}
export function sparseyDeck(a,b){
  for(const p of crossings){
    const u=a-p.a,v=b-p.b
    if(Math.abs(u)>p.end+1||Math.abs(v)>p.end+1)continue
    const c=Math.cos(p.angle),s=Math.sin(p.angle),x=u*c+v*s
    if(Math.abs(x)>p.end||Math.abs(v*c-u*s)>p.half)continue
    const t=Math.max(0,(Math.abs(x)-p.span)/(p.end-p.span))
    const y=t?p.level+t*(bank(p,Math.sign(x)*p.end)-p.level):p.level
    return Math.max(y,heightAt(...world(a,b)))
  }
  return null
}

export {crossings,bank}
