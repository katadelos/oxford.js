import {nearestBank} from './valley.js'
import {signedDistance,level} from './channelLevels.js'
import {millRace,millPath} from '../survey/witneyMill.js'
import {grid} from '../survey/southRoads.js'
import {frames} from './lockLevels.js'
import {iffleyDeck} from '../survey/iffley.js'
import {channelFoot} from '../landscape/v2/channel.js'
import {gardenBank} from '../survey/botanicSurvey.js'
import {tow as jerichoTow} from '../survey/canalSurvey.js'
import {coggesSpans,spanHeight} from '../districts/north/coggesRiverLevels.js'

const clamp=t=>Math.max(0,Math.min(1,t))
const mix=(a,b,t)=>a+(b-a)*t
function smooth(a,b,x){
  const t=clamp((x-a)/(b-a))
  return t*t*(3-2*t)
}
const c=Math.cos(millRace.yaw),s=Math.sin(millRace.yaw)

// The horse path opens out round the wharf and crosses to the other
// side at Walton Well. Its worn edge follows the path, not the coping.
function towWear(a,b){
  let nearest=2
  for(let i=1;i<jerichoTow.length;i++){
    const [x,z]=jerichoTow[i-1],[X,Z]=jerichoTow[i]
    if(b>z+2)break
    if(b<Z-2)continue
    const u=X-x,v=Z-z,t=clamp(((a-x)*u+(b-z)*v)/(u*u+v*v))
    nearest=Math.min(nearest,Math.hypot(a-x-u*t,b-z-v*t))
  }
  return 1-smooth(.94,1.95,nearest)
}

// Leave a seat beneath the end plank. The timber spans and their
// collision surfaces share the surveyed endpoints and ramp profiles.
function bridgeSeat(a,b,height){
  if(a< -16822||a> -14714||b< -4546||b> -3137)return height
  for(const p of coggesSpans){
    const u=a-p.a,v=b-p.b
    const along=u*p.c+v*p.s
    if(along< -1.15||along>p.length+1.15||p.west===undefined)continue
    const edge=Math.abs(v*p.c-u*p.s)-p.w/2
    if(edge>1.15)continue
    const station=Math.max(0,Math.min(p.length,along))
    const bed=spanHeight(p,station)-.12
    return mix(Math.min(height,bed),height,smooth(.15,1.15,Math.max(edge,Math.abs(station-along))))
  }
  return height
}

// SP3510, Early's works. The firm upper path and the extent of pitched
// earth are inferred. Its inside edge follows the wheel cheek before
// turning with the tailrace. Keep the axle and the whole pit clear.
function works(a,b,d,water,h,fold){
  const u=a-millRace.a,v=b-millRace.b,x=u*c+v*s,z=v*c-u*s
  if(x< -18||x>48||z< -7||z>16)return
  const back=z<0
  let i=1
  while(i<millPath.length-1&&x>millPath[i][0])i++
  const [l,p]=millPath[i-1],[r,q]=millPath[i]
  const path=mix(p,q,clamp((x-l)/(r-l))),across=z-path
  const bearing=1-smooth(4.25,6.4,Math.abs(x))
  const tread=back?0:1-smooth(.52,1.12+.13*fold,Math.abs(across))
  const toe=.046+.09*smooth(-.15,.28,d)+.25*smooth(.28,.71,d)+.03*fold
  const wall=mix(toe,1.04,bearing*smooth(-.27,.14,d))
  const crest=1.57+.39*smooth(-11,-3,x)-.15*smooth(11,32,x)+.024*across
  // A second break of slope carries the yard above the horse track.
  // Round its crest up to the 18.9 m scene datum behind the shoulder.
  const upper=smooth(.78,4.1+.31*fold,across)
  const rise=back?wall+(1.17-wall)*smooth(.23,3.9,d):
    mix(wall,mix(crest,2.71,upper),smooth(0,1,(d-.48)/Math.max(1,d-across-1.06)))
  const hollow=1-smooth(.04,.32,Math.abs(across-.08*fold))
  const finish=mix(rise,crest-.024*hollow,tread)+(.044+.052*fold)*(1-tread)
  const end=smooth(-18,-12,x)*(1-smooth(39,48,x))
  const weight=end*(back?1-smooth(3.8,6,-z):1-smooth(3.94,6.22,across))
  if(!weight)return
  const bank=back?0:smooth(.43,1.42,d)*(1-tread)*(1-upper)
  const lift=Math.max(.038+.022*fold*(1-tread),water+finish-h)
  const turf=bank*(.54+.23*fold)
  const gravel=.49-.22*bank+.29*(1-bearing)*(1-smooth(.37,.91,d))+.11*fold
  return {height:h+lift*weight,tread,gravel,firm:true,turf}
}

// Signed distance is bank-normal in survey metres, water and h are
// absolute scene heights. Keep the narrow earthwork separate from the
// four-metre foundation grid used by buildings, locks and special decks.
export function shoreAt(a,b){
  const bank=nearestBank(a,b,false,true)
  if(a<169||a>1640||b< -128||b>1520)return bank
  const distance=signedDistance(a,b)
  if(distance>=6||bank&&bank.distance<=distance)return bank
  return {distance,y:level,margin:'river'}
}
function protectedBank(a,b){
  // Vertical returns, steps, slips and the spill are supplied by
  // the dedicated island, Botanic Garden and lock assemblies.
  if(a>347&&a<494&&b>950&&b<993)return true
  if(a>1571&&a<1603&&b>2842&&b<2884){
    const x=a-1594,z=b-2851
    if(iffleyDeck(a,b)!==null||Math.abs(2*x+z)<10.4&&-x+2*z> -4&&-x+2*z<74)return true
  }
  if(a>972&&a<1116&&b>394&&b<553)for(let i=1;i<gardenBank.length;i++){
    const [x,z]=gardenBank[i-1],[X,Z]=gardenBank[i],u=X-x,v=Z-z
    const t=clamp(((a-x)*u+(b-z)*v)/(u*u+v*v))
    if(Math.hypot(a-x-t*u,b-z-t*v)<2)return true
  }
  if(a> -2700&&a< -427&&b< -83&&b> -7560)for(const frame of frames){
    const x=a-frame.a,z=b-frame.b
    if(Math.abs(x)>30||Math.abs(z)>30)continue
    if(Math.abs(x*frame.c+z*frame.s)<22&&Math.abs(z*frame.c-x*frame.s)<9)return true
  }
  return false
}

// There are no measured profiles for every reach. Infer a short steep
// face where the current scours, a low shingle bar in slack reaches,
// and a compacted bench behind a towing edge. Vary the width of the
// shelf more than the waterline. The upper Windrush has its own section.
export function bankSurface(a,b,h,bank=shoreAt(a,b)){
  if(!bank||bank.depth!==undefined)return
  const {distance:d,y:water,margin,width,side,bend=0}=bank
  if(d< -1.1||margin==='masonry'||protectedBank(a,b))return
  const fold=.61*Math.sin(a*.93+b*1.36)+.39*Math.sin(a*2.7-b*2.1)
  let section=margin==='works'&&works(a,b,d,water,h,fold)
  if(!section){
    const tow=margin==='cut'&&side>0,pound=margin==='pound'
    const firm=pound||tow
    const pond=margin==='pond',ditch=width<4.2
    // bend is signed for this side of the reach. A gravel fan builds
    // on the inside. On the opposite bank the lip stands above a
    // shorter, darker step, even at the same bed elevation.
    const scour=firm||pond?0:smooth(.025,.55,-bend)
    const gravel=firm?.46:pond?.18:clamp(.41+.72*bend+.26*Math.sin(a*.18+b*.23)+.19*Math.cos(a*.29-b*.14))
    const lip=firm?0:(.1+.055*scour)*fold+.045*Math.sin(a*4.6+b*4.15)
    const dist=d+lip
    const bar=gravel*gravel*(ditch?.55:1)
    const shelf=firm?.26:.38+.91*bar+.14*fold-.15*scour
    const shoulder=firm?.87:1.06+bar*.91+.16*fold-.37*scour
    const crest=firm?.42:pond?.26:ditch?.32:.46+.065*fold-.094*bar+.057*scour
    const wet=dist<0?.38*dist:.083*smooth(0,shelf,dist)+.039*bar*smooth(.2,.72,dist/shelf)
    // Grade the entire strip behind the retaining timber to the towpath.
    // The coarse bed can still be below water two metres inland.
    const height=pound?.31+.044*smooth(0,1,d)-.119*smooth(1,3.65,d):
      mix(.057+wet,crest,smooth(shelf*.72,shoulder,dist))
    // Backfill the narrow construction cut. Die just under the original
    // terrain at the crest. No bank deposit covers an adjoining cartway.
    const breadth=pound?4.16+.15*fold:tow?2.74:pond?2.16:2.78+.34*fold
    if(d>breadth)return
    const wear=pound&&side<0?towWear(a,b):0
    const tread=tow?smooth(.68,.97,d)*(1-smooth(2.3,2.65,d)):.91*wear
    const weight=1-smooth(breadth*.61,breadth,d)
    const lift=Math.max(.047+.029*fold,water+height-h)-.023*tread
    const turf=pound?smooth(.32,2.62,d)*(.9+.1*fold)*(1-wear):undefined
    const washed=firm?gravel:gravel*(1-.64*smooth(shelf*.72,shoulder,dist))
    section={height:h+lift*weight,tread,gravel:washed,firm,turf}
  }
  const submerge=margin==='pound'?smooth(-.33,-.125,d):smooth(-.81,-.30,d)
  const height=bridgeSeat(a,b,mix(Math.min(h,water-.29),section.height,submerge))
  const moisture=1-smooth(.01,.51,height-water)
  return {...section,height,moisture,distance:d,water}
}

export const perMetre=3
export function bankVertex(x,z,terrain,road){
  const [a,b]=grid(x,z),h=terrain(x,z)
  const bank=bankSurface(a,b,h)
  // A surveyed carriageway owns its whole section up to the verge.
  const ground=bank?road(x,z,h):h
  const height=bank&&ground===h&&bank.height>ground+.009?bank.height:ground-.044
  return {h:height,bank,exposed:height>ground}
}

// The walker can land between two steep sections. Interpolate the
// visible triangle, including its buried end, rather than its tangents.
export function bankHeight(x,z,h,a,b,terrain,road){
  const near=shoreAt(a,b)
  if(!near||near.distance< -1.65||near.distance>4.8&&near.margin!=='works')return h
  if(near.depth!==undefined)return channelFoot(a,b,h)
  const i=Math.floor(x*perMetre),j=Math.floor(z*perMetre)
  const u=x*perMetre-i,v=z*perMetre-j
  const at=(i,j)=>bankVertex(i/perMetre,j/perMetre,terrain,road).h
  const e=at(i+1,j),s=at(i,j+1)
  return Math.max(h,u+v<=1?(1-u-v)*at(i,j)+u*e+v*s:
    (u+v-1)*at(i+1,j+1)+(1-v)*e+(1-u)*s)
}
