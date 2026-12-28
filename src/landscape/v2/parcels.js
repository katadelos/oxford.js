import {run,groundLevel} from '../../architecture/range.js'
import {boundaries as crawley} from '../../survey/crawleyLandscape.js'
import {path} from '../cover.js'
import {division,boundaryRun} from './parcelsPlan.js'
import {fieldHedges} from './fieldHedges.js'
import {bankWidth,bankRise} from './hedgeBank.js'
import {laidHedge} from './hedges.js'
import {workedField} from './cultivation.js'
import {farmTrack,gateWear} from './wear.js'

const verge={colour:'#788544',height:.31,priority:4}
const timber='#776049',pale='#957d56',iron='#433933'

// Pytts Farm, Fulbrook, POX0118238 (1906). Five rails, diagonal rising
// from the hanging end, a pair of leaves at the broader entrance.
// The widths and which way a leaf was left open are interpretations.
// Use the actual flank of the cut for the folded leaf and its obstacle.
function gate({from,to,before,after,boundary}){
  const {width,brush}=boundaryRun(boundary)
  const gap=Math.hypot(from[0]-to[0],from[1]-to[1])
  const reach=(p,q)=>q?Math.hypot(q[0]-p[0],q[1]-p[1]):0
  const left=reach(from,before),right=reach(to,after)
  const pair=gap>4.1&&Math.min(left,right)>gap*.5
  const hangLeft=left>=gap||left>=right
  const span=(gap-.24)/(pair?2:1)
  function jamb(p,q,back,side,hang){
    const dx=p[0]-q[0],dz=p[1]-q[1]
    const along=back&&dx*(back[0]-p[0])+dz*(back[1]-p[1])>.85*gap*reach(p,back)
    const end=along?back:[p[0]+dx,p[1]+dz]
    const f=run(...p,...end),x=-f.w/2
    // Keep the hinge outside the brush, tucked against the shoulder.
    // When a gate straddles a bend use the outside of the elbow.
    const angle=(dx*(end[1]-p[1])-dz*(end[0]-p[0]))/(gap*f.w)
    if(Math.abs(angle)>.09)side=-Math.sign(angle)
    const seat=side*Math.max(0,width*.5-.052),z=seat+.154*side
    const foot=groundLevel(f,x,seat)
    f.box(x,foot+.56,seat,.193,1.58,.193,timber)
    f.obstacle(x,seat,.193,.193)
    if(!hang||span<.48)return
    const u=x+.056,v=u+span
    const y=Math.max(foot,groundLevel(f,u,z)),h=Math.max(y-.08,groundLevel(f,v,z))
    for(const [a,b] of [[u,y],[v,h]])f.box(a,b+.679,z,.104,1.105,.082,timber)
    for(const k of [.224,.437,.651,.883,1.127])f.beam(u,y+k,z,v,h+k,z,k>1?.086:.062,pale)
    f.beam(u,y+.224,z+.061*side,v,h+1.127,z+.061*side,.069,timber)
    for(const k of [.224,1.127]){
      f.box(x,y+k,seat+.118*side,.042,.124,.093,iron)
      const strap=Math.min(span*.32,.38)
      f.box(u+strap*.5,y+k,z-.049*side,strap+.09,.041,.018,iron)
    }
    f.obstacle((u+v)*.5,z,span+.104,.17)
  }
  jamb(from,to,before,-brush,pair||hangLeft)
  jamb(to,from,after,brush,pair||!hangLeft)
}

// The short F.B. over a drain has no raised approaches. Lay boards on
// the walking grade, not the datum of the more substantial river spans.
function planks(points,i,width){
  const [a,b]=points[i],[u,v]=points[i-1],[x,z]=points[i+1]
  const scale=1.89/Math.hypot(x-u,z-v),dx=(x-u)*scale,dz=(z-v)*scale
  const f=run(a-dx,b-dz,a+dx,b+dz),steps=18
  for(let j=0;j<steps;j++){
    const s=f.w*((j+.5)/steps-.5)
    f.box(s,groundLevel(f,s,0)+.004,0,f.w/steps-.012,.081,width,j%3?pale:timber)
  }
  for(const sign of [-1,1]){
    const h=width*.5*sign
    for(const s of [-1.61,0,1.61]){
      f.box(s,groundLevel(f,s,h)+.4,h,.097,1.19,.097,timber)
      f.obstacle(s,h,.1,.1)
    }
    for(const s of [-1.61,0])f.beam(s,groundLevel(f,s,h)+.9,h,s+1.61,groundLevel(f,s+1.61,h)+.9,h,.089,pale)
  }
}

export function farmlandV2(g,{parcels=[],paths=[],boundaries=[],cropAngle}){
  const {fields,runs,gates}=division(parcels,boundaries)
  for(const p of fields.values())workedField(p,cropAngle)
  const sections=[],banks=[]
  for(const line of runs){
    const run=boundaryRun(line)
    if(!run)continue
    const {points,management,width}=run
    if(management==='formal'){
      laidHedge(g,points,run.height,run)
      continue
    }
    if(management==='ditch'){
      path(points,.76*width,verge)
      path(points,.37*width,{colour:'#625735',height:.12,priority:5})
      path(points,.18*width,{colour:'#3d4930',height:.027,priority:6})
    }else if(management==='laid'||management==='trimmed'||management==='overgrown'){
      if(line.height==null&&line.uses.has('arable'))run.height=1.52
      const breadth=bankWidth(width)
      path(points,breadth+.23,verge)
      path(points,width*.84,{colour:'#675933',height:0,priority:5},'bottom')
      banks.push({points,management:'bank',width:breadth,height:bankRise,brush:run.brush})
      run.lift=.128
    }else if(management==='wall'||management==='mortared'){
      path(points,width+.48,{colour:'#797948',height:.135,priority:4})
    }
    sections.push(run)
  }
  // The permanent Windrush ground survey already records its own cuts.
  fieldHedges(g,sections,boundaries!==crawley)
  fieldHedges(g,banks,false)
  for(const opening of gates){
    gate(opening)
    gateWear(opening,paths)
  }
  for(const {points,width,bridgeAt} of paths){
    if(bridgeAt!==undefined)planks(points,bridgeAt,width)
    farmTrack(points,width)
  }
}
