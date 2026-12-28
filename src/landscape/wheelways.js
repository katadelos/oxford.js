// Traffic wears a lane into firm metal before it breaks through to clay.
// Widths below are inferred. The two busiest streets have very different
// wearing courses: Savage POX0098004, Taunt POX0103780 and POX0104141
// (Cornmarket, 1900–09), POX0103629 (High, 1899).
import {world,angle} from '../survey/southRoads.js'

const clamp=t=>Math.max(0,Math.min(1,t))
const ease=t=>t*t*(3-2*t)
const [X,Z]=world(258.63,252.42),c=Math.cos(.335-angle),s=Math.sin(.335-angle)

export function halfWidth(trace,along,width){
  if(trace)for(let i=1;i<trace.length;i++){
    const [l,r]=trace[i-1],[L,R]=trace[i]
    if(along>=l&&along<=L&&L>l)return Math.max(.4,r+(R-r)*(along-l)/(L-l))
  }
  return width
}

export function laneWidth(p,along,cross){
  const d=Math.max(0,Math.min(p.length,along))
  return halfWidth(cross<0?p.left:p.right,d,p.r+(p.s-p.r)*d/p.length)
}

// OS plate and 1878 livery advertisement, as in frewinSouth. No surviving
// yard surface here. Assume a pitched drive with a worn gravel shoulder.
// Recover the seven thresholds in the actual frame of the north cart row.
export function coachYard(x,z,pad=0){
  if(Math.abs(x-X)>15+pad||Math.abs(z-Z)>6+pad)return
  const u=(x-X)*c-(z-Z)*s,v=(z-Z)*c+(x-X)*s
  if(Math.abs(u)<=14.24+pad&&Math.abs(v)<=3.97+pad)return {u,v}
}

export function yardGrade({u,v}){
  // A very shallow dish either side of the through line. High aprons
  // drain away from the doors. Two curved tyre cuts lead out per opening.
  const reach=ease(clamp((14.24-Math.abs(u))/1.34))
  const edge=Math.abs(v),across=Math.abs(edge-1.47)
  const turn=clamp((v+3.64)/2.54)
  const bay=4.122,station=u-.148-.69*turn*turn
  const line=station-bay*Math.round(station/bay)
  const worn=clamp(1-Math.abs(Math.abs(line)-.73)/.28)
  const lift=.034+.022*clamp(across/2)-.016*clamp(1-across/.34)
  const weight=reach*ease(clamp((3.97-edge)/.28))
  const rut=weight*worn*(1-ease(turn))
  return {rut,cut:weight*(lift+.004*clamp((14-u)/28))-.014*rut}
}

// A line of repairs lies in the wheelway rather than in the sound
// margins. New road metal stands a little proud and fills the rut.
// The repaired stations and the extent of settlement are conjectural.
function axleLine(p){
  if(p.finish===24)return 0
  if(p.access==='yard')return .90
  if(p.access==='cart')return .52*p.r
  return p.tram?2.15:.74
}
export function wheelProfile(p,across,d){
  const path=p.finish===24,firm=p.finish>=128&&!p.tram
  const axle=axleLine(p)
  const delta=Math.abs(Math.abs(across)-axle)
  const other=Math.abs(Math.abs(across)-(axle+1.5))
  const wheel=path?delta:Math.min(delta,other)
  const half=path?.46:firm?.39:.35
  if(wheel>half+.13)return
  const chain=p.station+d
  const pressure=clamp(1-wheel/half)
  const hollow=pressure*(2-pressure)
  const patch=(chain+19*(across<0)+p.seed)%(64+p.seed*.68)
  const mended=p.access||path||firm||other<delta?0:ease(clamp((1.15-Math.abs(patch-7))/.52))*
    ease(clamp((.47-wheel)/.21))
  const depth=p.access==='garden'?.004:p.access==='yard'?.009:path?.022:firm?.004:.015
  const shoulder=p.access==='garden'?.001:path?.005:firm?0:.003
  const lip=clamp(1-Math.abs(wheel-half)/.13)
  return {rut:hollow*(1-mended),cut:(shoulder*lip-depth*hollow)*(1-mended)+.008*mended}
}

// One metre square. Retain the centre of each half-metre facet on
// soft roads. Setts have little give and only need the shared edges.
export function wheelGrid(near,x,z){
  if(coachYard(x,z,.71))return 2
  let level=0
  if(near)for(let i=0;i<near.length;i++){
    const p=near[i]
    if(p.flat||p.radius<=1.12)continue
    const u=x-p.a,v=z-p.b,d=u*p.c+v*p.t
    const away=Math.abs(v*p.c-u*p.t)
    if(d< -1.71||d>p.length+1.71||away>p.radius+.5)continue
    const track=axleLine(p)
    if(Math.abs(away-track)>1.30&&(!track||Math.abs(away-track-1.5)>1.24))continue
    if(p.finish<128||p.tram)return 2
    level=1
  }
  return level
}

export function wheelCut(near,x,z,yard){
  let rut=0,cut=0,deepest=0,access=false
  if(near)for(let i=0;i<near.length;i++){
    const p=near[i]
    if(p.flat||p.radius<=1.12)continue
    const u=x-p.a,v=z-p.b,d=u*p.c+v*p.t,across=v*p.c-u*p.t
    const away=Math.abs(across),beyond=Math.max(0,-d,d-p.length)
    if(beyond>=1||away>p.radius)continue
    const edge=laneWidth(p,d,across)-away
    if(edge<=.24)continue
    const profile=wheelProfile(p,across,d)
    if(!profile)continue
    const weight=(1-ease(beyond))*ease(clamp((edge-.24)/.53))
    const bearing=weight*(p.access?.2:1)
    if(bearing<=deepest)continue
    deepest=bearing
    access=!!p.access
    cut=profile.cut*weight
    rut=profile.rut*weight
  }
  if(yard){
    const apron=yardGrade(yard)
    cut+=apron.cut
    rut=Math.max(rut,apron.rut)
  }
  return {cut,rut,access}
}
