import {pleasureWalk} from '../survey/parksSurvey.js'
import {nearestBank} from './valley.js'
import {signedDistance,level} from './channelLevels.js'
import {millRace,millPath,millRooms} from '../survey/witneyMill.js'
import {grid} from '../survey/southRoads.js'
import {axis,deckStart,deckEnd,rampEdge} from '../survey/folly.js'
import {spatialIndex} from '../core/spatial.js'
import {frames} from './lockLevels.js'
import {canalLevel} from '../survey/lockSites.js'
import {iffleyBridges,iffleyDeck,ferryDeck,lockHead} from '../survey/iffley.js'
import {channelFoot,channelBank} from '../landscape/v2/channel.js'
import {retainedAt,retainedRows} from './retainedBanks.js'
import {terrainRevision} from '../landscape/terrain.js'
import {tow,hayfieldTow,collegeWalk,lockBridge,waltonFeet,horseTurn} from '../survey/canalSurvey.js'
import {towpath} from '../survey/canalBanks.js'
import {coggesSpans,spanHeight} from '../districts/north/coggesRiverLevels.js'
import {osneyDeck} from '../districts/west/osneyLevels.js'
import {fords} from '../survey/signet.js'
import {fordLevel} from '../survey/burfordValeWater.js'

const clamp=t=>Math.max(0,Math.min(1,t))
const mix=(a,b,t)=>a+(b-a)*t
function smooth(a,b,x){
  const t=clamp((x-a)/(b-a))
  return t*t*(3-2*t)
}
const c=Math.cos(millRace.yaw),s=Math.sin(millRace.yaw)
const upperDoor=millRooms.upper.doors.find(door=>!door.rear)

// The horse road crosses the lock cut and swings inland at landings.
// The compacted top must run to its far shoulder, even on
// a bend where one side is several metres from the retaining timber.
const walks=spatialIndex(16)
for(const line of [tow,hayfieldTow,towpath,collegeWalk])for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[X,Z]=line[i],u=X-x,v=Z-z
  walks.add({x,z,u,v,len:u*u+v*v,college:line===collegeWalk},Math.min(x,X)-6,Math.min(z,Z)-6,
    Math.max(x,X)+6,Math.max(z,Z)+6)
}
export function towDistance(a,b,tread=false){
  const nearby=walks.at(a,b)
  if(!nearby)return Infinity
  let nearest=Infinity
  for(const {x,z,u,v,len,college} of nearby){
    const t=clamp(((a-x)*u+(b-z)*v)/len)
    const squared=(a-x-u*t)**2+(b-z-v*t)**2
    nearest=Math.min(nearest,squared*(tread&&college?(2.12/1.72)**2:1))
  }
  return Math.sqrt(nearest)
}

// POX0112554 (1913) and POX0112590 (1895–1905), light bound top with
// a broken edge against the coping. Tread width and fall inferred. The
// posts on the timbered sections stand proud of both bank and planks.
function towingBank(a,b,d,water,h,margin,fold){
  const mapped=b> -3338
  const path=mapped?towDistance(a,b,true):Math.abs(d-1.74)
  const tread=1-smooth(.73+.065*fold,1.19+.13*fold,path)
  const edge=smooth(.04,.62,path)*(1-smooth(.81,1.41,path))
  const tow=1-smooth(1.27,2.55+.12*fold,path)
  const breadth=margin==='pound'?3.18:2.68
  const weight=Math.max(tow,1-smooth(.55*breadth,breadth,d))
  if(!weight)return
  const gravel=clamp(.56+.12*fold+.24*edge-.27*tread)
  const turf=margin==='quay'?0:smooth(.25,1.95,d)*(.88+.1*fold)*(1-smooth(0,.26,tread))
  const treadLift=.049+.018*edge-.024*(1-smooth(.11,.44,path))
  const toe=margin==='quay'?.49:margin==='pound'?.319:.24
  const fill=toe+.054*smooth(0,.91,d)-.082*smooth(1.21,3.66,d)
  // Ease both approaches up to the flat turn below the lock steps.
  const landing=a< -468&&a> -490&&b< -124&&b> -143?
    1-smooth(5.55,10,Math.hypot(a-lockBridge[0],b-lockBridge[1])):0
  const grade=water+mix(fill,.487,landing)+.009*fold*(1-tread)*(1-landing)
  const lift=Math.max(.042+.021*fold,grade-h)
  // On the dry shoulder turn the last few centimetres back through
  // the turf. Leave the toe against the rubbing timbers undisturbed.
  const root=margin==='quay'?0:smooth(1.26,2.11,path+.11*fold)*smooth(1.56,2.28,d)
  let height=h+weight*mix(lift,Math.max(treadLift,grade-h-.017),tread)
  if(a> -608&&a< -598&&b> -860&&b< -775){
    // Carry the earthwork up under the ends of the stone ramps. The
    // foot meets the high shoulder, the fill tapers towards the canal.
    const south=b>horseTurn[1],{point,level}=waltonFeet[Number(south)]
    const run=(b-point[1])*(south?1:-1)
    const seat=level-.021-.097*Math.max(0,run-.22)
    const fill=smooth(-3,-.5,run)*(1-smooth(17,23,run))*(1-smooth(1.19,2.55,path))
    height=mix(height,Math.max(height,seat),fill)
    if(run< -2)height=mix(height,h,smooth(2,4,-run)*(1-smooth(1.19,1.62,path)))
  }
  return {height,tread,gravel,firm:true,turf,root}
}

// Leave a seat beneath the end plank. The timber spans and their
// collision surfaces share the surveyed endpoints and ramp profiles.
function bridgeSeat(a,b,height){
  // Parson's Pleasure. Fold the turf beneath the weir boards on
  // the island and the long skew landing beside the boundary brook.
  if(a>1136&&a<1183&&b> -660&&b< -594){
    for(let i=1;i<pleasureWalk.length;i++){
      const [x,z,y]=pleasureWalk[i-1],[X,Z,Y]=pleasureWalk[i]
      const dx=X-x,dz=Z-z
      const t=clamp(((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz))
      const r=Math.hypot(a-x-t*dx,b-z-t*dz)
      if(r<1.76)height=mix(Math.min(height,mix(y,Y,t)-.095),height,smooth(1.13,1.76,r))
    }
    return height
  }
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
  if(x< -18||x>48||z< -8.3||z>18)return
  const back=z<0
  let i=1
  while(i<millPath.length-1&&x>millPath[i][0])i++
  const [l,p]=millPath[i-1],[r,q]=millPath[i]
  const path=mix(p,q,clamp((x-l)/(r-l))),across=z-path
  const bearing=1-smooth(4.25,6.4,Math.abs(x))
  const tread=back?0:1-smooth(.52,1.12+.13*fold,Math.abs(across))
  const toe=.027+.087*smooth(-.11,.21,d)+.27*smooth(.21,.67,d)+.032*fold
  // Slip the pitching under the splayed cheeks. The mason's face,
  // never a spike of interpolated soil, borders the floats.
  const wall=mix(toe,1.02,bearing*smooth(-.08,.21,d))
  const crest=1.57+.39*smooth(-11,-3,x)-.15*smooth(11,32,x)+.024*across
  // A second break of slope carries the yard above the horse track.
  // Round its crest up to the 18.9 m scene datum behind the shoulder.
  const upper=smooth(.78,4.1+.31*fold,across)
  // Opposite the lane the tailrace widens away from the stone range.
  // Hold the apron to that range, returning into the foundations at
  // -7.28 to -6.55. Leave a low seat under the outboard axle bearing.
  const plinth=back?smooth(-6.8,-4.6,x)*smooth(.54,4.9,d):0
  const rise=back?mix(mix(wall,1.17,smooth(.23,3.9,d)),1.39-.13*bearing-.019*(7+z),plinth):
    mix(wall,mix(crest,2.71,upper),smooth(0,1,(d-.48)/Math.max(1,d-across-1.06)))
  const hollow=1-smooth(.09,.44,Math.abs(across-.058*fold))
  const verge=smooth(.4,.74,across)*(1-smooth(.74,1.36,across))
  const drain=smooth(.92,1.29,across)*(1-smooth(1.29,1.66,across))
  const swale=back?0:.026*verge-.082*drain
  const finish=mix(rise,crest-.026*hollow,tread)+(.042+.045*fold)*(1-tread)*(1-plinth)+swale
  const end=smooth(-18,-12,x)*(1-smooth(39,48,x))
  const weight=end*(back?1-smooth(7.64,8.3,-z):1-smooth(3.61,6.22,across))
  if(!weight)return
  const bank=back?0:smooth(.43,1.42,d)*(1-tread)*(1-upper)
  const apron=(back?smooth(2.6,4.64,-z):smooth(2.21,4.77,across))*(1-tread)
  let height=h+weight*Math.max(.038+.022*fold*(1-tread),water+finish-h)
  if(back&&x< -8){
    // The island footbridge runs into a sloping flagged doorway. Slip
    // the gravel beneath the flags right up to their lower arris.
    const [u,v]=millRooms.upper.local(a,b)
    const {width,x,length,level}=upperDoor
    const pad=Math.max(Math.abs(u-x)-width/2-.12,v-length)
    const bed=mix(millRooms.upper.floor,level,clamp(v/length))-.072
    height=mix(Math.min(height,bed),height,smooth(.21,1.22,pad))
  }
  const turf=bank*(.54+.23*fold)
  // Heavy pitching at the wheel splays and the turn under the boiler
  // house. In between, only short tongues are exposed through the silt.
  const patch=smooth(-.34,.81,Math.sin(.89*x+.75*z)+.49*fold)
  const pitch=(1-bearing)*clamp(1.08-smooth(7,12,Math.abs(x))+.74*smooth(28,36,x)+.56*patch)*
    (1-smooth(.09,.76+.53*patch+.13*fold,d))
  const gravel=clamp(.38-.22*bank+.54*pitch+.084*fold+.14*verge)
  return {height,tread,gravel,firm:true,turf,pitch,apron}
}

// Signed distance is bank-normal in survey metres, water and h are
// absolute scene heights. Keep the narrow earthwork separate from the
// four-metre foundation grid used by buildings, locks and special decks.
export function shoreAt(a,b){
  const bank=nearestBank(a,b,false,true)
  if(a<169||a>1640||b< -128||b>1520)return bank
  const section={y:level,margin:'river'}
  const distance=signedDistance(a,b,section)
  if(distance>=6||bank&&bank.distance<=distance)return bank
  section.distance=distance
  return section
}
function protectedBank(a,b){
  // At Signet the two cartways descend through the turf to the brook.
  if(a> -26451&&a< -26246&&b> -3849&&b< -3640){
    for(const [line,w] of fords)if(fordLevel(line,w,a,b)!=null)return true
  }
  // On a separate deck the crown cut is zero. Do not mistake that
  // for a grass bank at the level bearings. Include the last bank
  // triangle where the tracks pass onto the street at Grandpont.
  if(b>deckStart-1&&b<deckEnd+1&&Math.abs(a-axis(b))<rampEdge+.5)return true
  if(a> -1967&&a< -655&&b>184&&b<302&&osneyDeck(a,b)!=null)return true
  // Vertical returns, steps, slips and the spill are supplied by
  // the dedicated island, Botanic Garden and lock assemblies.
  if(a>347&&a<494&&b>950&&b<993)return true
  if(a>1400&&a<1642&&b>1965&&b<2870&&ferryDeck(a,b)!=null)return true
  if(a>1571&&a<1603&&b>2842&&b<2884){
    const x=a-1594,z=b-2851
    if(iffleyDeck(a,b)!==null||Math.abs(2*x+z)<10.4&&-x+2*z> -4&&-x+2*z<74)return true
  }
  if(a> -2700&&a< -427&&b< -83&&b> -7560)for(const frame of frames){
    const x=a-frame.a,z=b-frame.b
    if(Math.abs(x)>30||Math.abs(z)>30)continue
    const cross=Math.abs(z*frame.c-x*frame.s)
    if(frame.name==='Isis Lock'&&cross>3.55&&towDistance(a,b)<2.67)continue
    if(Math.abs(x*frame.c+z*frame.s)<22&&cross<9)return true
  }
  return false
}

// The earth between the lower gates and the weir arm backs the east
// chamber wall, even under the skew bridge. Turn it down into the
// masonry, clear of the planks and the timber return on the far side.
const returnWalk=iffleyBridges.find(span=>span[7]==='apron'&&span[0]>1580)
function lockFill(a,b){
  const x=a-1594,z=b-2851,u=(2*z-x)/Math.sqrt(5),v=(2*x+z)/Math.sqrt(5)
  if(v<3.86||v>9.5||u<19||u>32.9)return
  let bed=lockHead+.411-.045*(v-4.05)-.081*(1-smooth(.96,1.91,Math.abs(u-26.46)))
  let weight=smooth(3.86,4.13,v)*(1-smooth(5.57,7.26,v))*
    smooth(19,24,u)*(1-smooth(30.7,32.9,u))
  if(v>5.5&&u>25){
    const [l,p,r,q,y,w,Y]=returnWalk,dx=r-l,dz=q-p,d=Math.hypot(dx,dz)
    const run=((a-l)*dx+(b-p)*dz)/d,across=((b-p)*dx-(a-l)*dz)/d
    const toe=mix(y,Y,clamp(run/d))-.043
    const join=smooth(-1.53,-.41,run)*(1-smooth(d+.35,d+1.7,run))*
      (1-smooth(w/2+.09,w/2+.73,Math.abs(across)))
    bed=mix(bed,toe,join)
    weight=Math.max(weight,join)
  }
  if(!weight)return
  return {bed,weight}
}

// The horse road at Isis runs along a single bank between two waters.
// Carry the fill under the 3.45 m edge of the lock flags even where the
// nearer water is the lowered chamber. Fall away to the timber coping
// on the pound. Keep the crown of the turn level with the bridge ramp.
const isisFrame=frames.find(p=>p.name==='Isis Lock')
function isisBank(a,b,h,bank,section){
  const p=isisFrame,u=a-p.a,v=b-p.b
  const x=u*p.c+v*p.s,across=u*p.s-v*p.c
  if(across>12)return section
  const weight=smooth(2.19,2.91,across)*(1-smooth(16.3,19.6,Math.abs(x)))
  if(!weight)return section
  const d=bank.margin==='pound'?bank.distance:Infinity
  if(d<-.3)return section
  const fold=.61*Math.sin(a*.93+b*1.36)+.39*Math.sin(a*2.7-b*2.1)
  const edge=towingBank(a,b,d,p.high,h,'pound',fold)
  const turn=1-smooth(5.55,10,Math.hypot(a-lockBridge[0],b-lockBridge[1]))
  const fall=smooth(3.45,6.1,across)
  const crown=mix(.448,.361,fall)+.007*fold*fall
  const bed=p.high+mix(.312,mix(crown,.48,turn),smooth(.06,1.16,d))
  const height=mix(section?.height??h,bed,weight*smooth(-.26,.015,d))
  return {...(edge??{tread:0,turf:.85,gravel:.42,firm:true}),height,
    distance:bank.distance,water:p.high,moisture:1-smooth(.01,.51,height-p.high)}
}

export function bankSurface(a,b,h,bank=shoreAt(a,b)){
  const section=bankSection(a,b,h,bank)
  return bank&&a> -485&&a< -444&&b> -146&&b< -105?
    isisBank(a,b,h,bank,section):section
}

// There are no measured profiles for every reach. Infer a short steep
// face where the current scours, a low shingle bar in slack reaches,
// and a compacted bench behind a towing edge. Vary the width of the
// shelf more than the waterline. The upper Windrush has its own section.
function bankSection(a,b,h,bank){
  if(retainedAt(a,b))return
  if(bank?.depth!==undefined)return channelBank(a,b)
  // At Worcester the footpath carries across the saddle between lake
  // and pound. At Aristotle and Wolvercot the tow leaves the cut to
  // pass behind the bridge seat. Keep its fill at the pound level.
  if(!bank||bank.margin==='pond'&&bank.distance>2.16){
    if(towDistance(a,b)>2.67)return
    bank={margin:'pound',distance:bank?.distance??Infinity,y:canalLevel}
  }
  const {distance:d,y:water,margin,width,side,bend=0}=bank
  if(d< -1.1||margin==='masonry')return
  const seat=a>1581&&a<1593&&b>2868&&b<2886&&lockFill(a,b)
  const reserved=protectedBank(a,b)
  if(reserved&&!seat)return
  const fold=.61*Math.sin(a*.93+b*1.36)+.39*Math.sin(a*2.7-b*2.1)
  const pound=margin==='pound'
  const firm=pound||margin==='cut'&&side>0||margin==='quay'
  let section=margin==='works'&&works(a,b,d,water,h,fold)
  // The tow lies on a narrow ridge with the lower mill stream closer
  // than the pound at several bends. Run out the back of the earthwork
  // towards its lower waterline without breaking the horse's stride.
  if(margin==='river'&&d>0&&towDistance(a,b)<2.67){
    section=towingBank(a,b,Infinity,canalLevel,h,'pound',fold)
    if(section)section.height=mix(h,section.height,smooth(.05,1.18,d))
  }
  if(firm){
    section=towingBank(a,b,d,water,h,margin,fold)
    if(!section)return
  }else if(!section){
    const pond=margin==='pond',ditch=width<4.2
    // bend is signed for this side of the reach. A gravel fan builds
    // on the inside. On the opposite bank the lip stands above a
    // shorter, darker step, even at the same bed elevation.
    const scour=pond?0:smooth(.025,.55,-bend)
    const gravel=pond?.18:clamp(.32+.82*bend+.23*Math.sin(a*.18+b*.23)+.19*Math.cos(a*.29-b*.14))
    const lip=(.1+.055*scour)*fold+.045*Math.sin(a*4.6+b*4.15)
    const dist=d+lip
    const bar=gravel*gravel*(ditch?.55:1)
    const shelf=.32+.91*bar+.11*fold-.13*scour
    const shoulder=.94+bar*.91+.16*fold-.37*scour
    const crest=pond?.26:ditch?.32:.46+.065*fold-.094*bar+.057*scour
    const wet=dist<0?.44*dist:.082*smooth(0,shelf,dist)+.039*bar*smooth(.2,.72,dist/shelf)
    const height=mix(.048+wet,crest,smooth(shelf*.72,shoulder,dist))
    // Backfill the narrow construction cut. Die just under the original
    // terrain at the crest. No bank deposit covers an adjoining cartway.
    const breadth=pond?2.16:2.78+.34*fold
    if(d>breadth&&!seat)return
    const weight=1-smooth(breadth*.61,breadth,d)
    const lift=Math.max(.047+.029*fold,water+height-h)
    const washed=gravel*(1-.64*smooth(shelf*.72,shoulder,dist))
    section={height:h+lift*weight,tread:0,gravel:washed,firm,scour}
  }
  // The 320 mm retaining boards and 360 mm brick quays sit astride
  // the mapped line. Turn the backing down inside the face, including
  // at oblique crossings of the 470 mm grid diagonal.
  const submerge=pound||margin==='quay'?smooth(-.115,.245,d):smooth(-.81,-.30,d)
  let height=bridgeSeat(a,b,mix(Math.min(h,water-.29),section.height,submerge))
  if(seat){
    height=mix(reserved?h:height,seat.bed,seat.weight)
    section.turf=.86
  }
  const moisture=1-smooth(.01,.51,height-water)
  return {...section,height,moisture,distance:d,water}
}

export const perMetre=3
export function bankVertex(x,z,terrain,road){
  const [a,b]=grid(x,z),h=terrain(x,z)
  const near=shoreAt(a,b)
  const bank=near?.depth===undefined?bankSurface(a,b,h,near):undefined
  // A surveyed carriageway owns its whole section up to the verge.
  const ground=bank?road(x,z,h):h
  // Bury the final triangle just below its own DTM triangle. A deep
  // skirt here would fold the normals into a dark sawtooth on flats.
  const height=bank&&ground===h&&bank.height>ground+.004?bank.height:ground-.009
  return {h:height,bank,exposed:height>ground}
}

// The walker can land between two steep sections. Interpolate the
// visible triangle, including its buried end, rather than its tangents.
export function bankHeight(x,z,h,a,b,terrain,road){
  const edge=retainedAt(a,b)
  if(edge){
    const hit=edge.sample(retainedRows(edge,terrain,terrainRevision),a,b)
    return Math.max(h,hit?.height??h)
  }
  const near=shoreAt(a,b)
  if(near?near.distance< -1.65:towDistance(a,b)>3.16)return h
  if(near?.depth!==undefined)return channelFoot(a,b,h)
  const i=Math.floor(x*perMetre),j=Math.floor(z*perMetre)
  const u=x*perMetre-i,v=z*perMetre-j
  const at=(i,j)=>bankVertex(i/perMetre,j/perMetre,terrain,road).h
  const e=at(i+1,j),s=at(i,j+1)
  return Math.max(h,u+v<=1?(1-u-v)*at(i,j)+u*e+v*s:
    (u+v-1)*at(i+1,j+1)+(1-v)*e+(1-u)*s)
}
