import {face,trim,groundLevel} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {hippedRange} from '../architecture/hipped.js'
import {historicDoor} from '../architecture/craft/historicDoor.js'
import {battlement,gothicOrder} from '../architecture/gothic/orders.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {dormer,roofStack} from '../architecture/roofs/assembly.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {bed,gravel,lawn} from '../landscape/cover.js'
import {ivy} from '../landscape/shoots.js'

const rubble=material('rubble','#b5a58b'),ashlar=material('weatheredAshlar','#c7b491')
const tiles=material('slate','#827665')
function range(site,id,[x,z,a,b],depth,eaves,rise,source,hip=false){
  const f=face(face(site,(x+a)/2,(z+b)/2,Math.atan2(z-b,a-x)),0,depth/2)
  f.w=Math.hypot(a-x,b-z)
  return (hip?hippedRange:streetRange)({id:'corpus-christi/'+id,period:1908,source,
    inferred:'Heights, flue positions and obscured rear lights estimated. OS 25-inch ridge axes.',
    depth,eaves,wall:hip?ashlar:rubble,roof:{rise,cover:hip?'#756d63':tiles},
    gableEnds:hip?undefined:[-1,1]},f)
}
function door(f,id,x,w=1.12){
  historicDoor(f,{id,x,width:w,height:2.34,rise:.28,trim,paint:'#49382c'})
  f.box(x,2.63,.065,w+.48,.105,.24,trim)
  for(const k of [-1,1])f.box(x+k*(w/2+.19),2.49,.066,.1,.24,.23,trim)
}
function pipe(f,x,h){
  downpipe(f,{path:[[x,h,.32],[x,h-.42,.166],[x,.22,.166],[x,.12,.3]]})
}

// Taunt POX0112776, 1908. Foxe stands over the middle pair, between
// two shields. Keep the tabernacle clear of the battlement behind it.
function founder(f,x){
  const g=face(f,x,.19)
  f.part('foxe',{kind:'statue',x,y:8.64,width:1.22,height:2.94})
  g.box(0,8.56,-.03,1.18,2.53,.37,ashlar)
  g.box(0,8.56,.16,.87,2.16,.043,'#655748')
  g.cyl(0,7.32,.18,.52,.26,.26,trim,8)
  g.box(0,7.43,.29,1.14,.4,.92,trim)
  drapedStatue(g,{x:0,y:7.63,z:.387,height:1.73,folds:5,range:145,bow:.1,colour:trim})
  g.cyl(0,9.49,.22,.64,.59,.24,trim,8)
  g.cyl(0,9.94,.22,.045,.62,.72,ashlar,8)
  for(const k of [-1,1]){
    g.cyl(k*.525,8.58,.25,.088,.112,2.15,trim,8)
    g.cyl(k*.525,9.91,.25,.01,.135,.68,trim,8)
    g.box(k*1.33,8.33,.047,.51,.48,.22,ashlar)
    g.cyl(k*1.33,7.98,.047,.31,.03,.25,ashlar,4)
  }
}
export const libraryRidge=[[620.88,460.41],[599.68,460.61]]
export function library(site){
  const {front,rear}=range(site,'library',libraryRidge.flat(),8.96,7.62,3.07,
    'Taunt POX0112776 and POX0113037 (1908), OS 1876 Library (First Floor)')
  const order=gothicOrder(site,{stone:ashlar.tint,trim})
  // The two elevations share the reading bays above, but the wall
  // below alternates groups of three with long blind stretches.
  for(const f of [front,rear]){
    const quad=f===front
    f.course({y:3.26,height:.126,depth:.31,material:trim})
    f.course({y:.46,height:.18,depth:.26,material:ashlar})
    for(let i=0;i<10;i++){
      const x=(i-4.5)*2.12
      // POX0113037: each round head dies into the same flat label.
      order.window(f,{id:'desk-'+i,x,sill:4.605,width:1.19,height:1.89,rise:.126,jamb:.072,mullion:.089,
        design:{lights:[{round:true,rise:.198},{round:true,rise:.198}]}})
      order.label(f,{x,width:1.31,spring:6.55,drop:.238,stops:false})
    }
    battlement(f,{from:[-f.w/2,7.61],to:[f.w/2,7.61],count:16,low:.48,high:1.18,stone:ashlar,trim})
    for(const x of quad?[-7.91,-4.55,-2.91,2.9,4.52,7.83]:[-9.41,-4.16,-2.51,-.86,4.04,5.69,7.34])
      stoneLight(f,'study-'+x,x,1.85,1.29,1.65,2,1)
    door(f,'stair',quad?-.28:-7.04)
    for(const x of quad?[-5.99,5.96]:[-8.49,-3.19,2.91,8.54])pipe(f,x,7.59)
  }
  order.finish()
  founder(front,-.28)
  ivy(front,[[1.91,2.84,.012,.39,2.77],[1.58,3.66,.011,1.53,.43],[6.49,3.28,.01,.38,2.99],[7.1,6.88,.01,2.42,.55]])
  for(const x of [-5.3,1.93,4.38,8.56])
    roofStack(rear,{x,z:-1.16,width:.49,depth:.51,flues:1,base:7.45,shoulder:8.77,sill:11.62,top:12.38})
}

function sash(f,id,x,y,width,height){
  f.opening({id,kind:'sash',x,y,width,height,lights:width>1?3:2,rows:4})
  f.box(x,y+height/2+.092,.026,width+.29,.134,.228,ashlar)
}

// POX0113253 looks down the lane. The gable rises behind a low
// entrance screen. On the garden side (POX0112853, September 1908)
// the second station is a single light and the stair takes the fourth.
function house(site){
  const {front,rear,ends}=range(site,'presidents-house',[589.88,480.76,589.53,465.17],12.36,7.53,3.22,
    'Taunt POX0113253, POX0112853 (1908). East wing added 1905–06.')
  for(const [i,x] of [-5.48,-3.72,-1.95,.29,2.58,4.55,6.37].entries()){
    const n=i===1?1:2,w=n*.645
    stoneLight(front,'chamber-'+i,x,5.45,w,1.82,n,0)
    if(i===3)door(front,'garden',x)
    else stoneLight(front,'parlour-'+i,x,2,w,1.71,n,0)
    front.box(x,6.48,.031,w+.28,.106,.26,trim)
  }
  front.box(0,3.33,.05,front.w,.18,.31,trim)
  for(const x of [-2.77,5.48])pipe(front,x,7.47)
  const north=ends[1]
  for(const x of [1.49,4.44])stoneLight(north,'lane-'+x,x,5.43,1.62,1.75,2,0)
  stoneLight(north,'loft',1.17,8.34,.74,1.44,1,0)
  for(const x of [-5.7,-1.72,2.19,5.79])stoneLight(rear,'boundary-'+x,x,5.41,1.26,1.62,2,0)
  for(const x of [-5.83,6.78])roofStack(front,{x,z:-6.18,width:1.3,depth:.62,flues:3,
    base:7.2,shoulder:10.34,sill:11.09,top:12.3})
  const screen=range(site,'presidents-entry',[590.92,463.96,583.64,464.14],2.21,3.68,0,
    'POX0113253. Depth and roof behind parapet inferred.',true)
  door(screen.front,'lane-entry',.72,1.32)
  for(const x of [-.97,2.44])stoneLight(screen.front,'side-'+x,x,2.11,.67,1.55,1,0)
  door(screen.front,'return',-2.62,1.23)
  screen.front.box(0,3.13,.055,7.3,.134,.24,trim)
}

// Four openings, wide outside and narrow either side of the middle
// column. Three pedimented dormers, one on the short return. The
// catalogue calls this the north face, but there is no room for a
// garden on that side of the mapped range. Place the colonnade on
// the exposed south end facing the narrow walled garden instead.
function southWing(site){
  const source='POX0113364 and POX0112853, 1908. Tuscan colonnade. Position of garden front inferred.'
  const {front,left,right}=range(site,'presidents-south',[586.01,487.78,595.62,487.61],14.14,7.8,2.74,source,true)
  for(const [i,x] of [-3.08,-1.06,1.06,3.08].entries()){
    for(const y of [1.89,5.63]){
      sash(front,'garden-'+i+'-'+y,x,y,i===1||i===2?.76:1.24,2.03)
    }
  }
  for(const x of [-3.98,-2.02,0,2.02,3.98]){
    front.box(x,-.08,.89,.59,.96,.59,ashlar)
    front.obstacle(x,.89,.59,.59)
    front.cyl(x,.462,.89,.259,.288,.132,trim,16)
    front.cyl(x,1.82,.89,.184,.226,2.61,ashlar,16)
    front.cyl(x,3.166,.89,.285,.192,.121,trim,16)
    front.box(x,3.299,.89,.565,.146,.566,trim)
  }
  front.box(0,3.62,.53,8.68,.5,1.38,ashlar)
  front.box(0,3.914,.58,8.86,.128,1.49,trim)
  for(const x of [-2.01,0,2.01])
    dormer(front,{x,z:-.55,y:8.07,pitch:.57,opening:1.55,lift:1.25,rise:.58,headRise:0})
  for(const f of [left,right])for(const x of [-4,0,4]){
    sash(f,'upper-'+x,x,5.68,1.15,1.95)
    if(f===right&&x<4)sash(f,'lower-'+x,x,1.88,1.12,1.84)
  }
  for(const x of [-4.27,4.27])
    roofStack(front,{x,z:-6.44,width:.92,depth:.52,flues:2,base:7.15,shoulder:8.49,sill:9.65,top:10.52})
  const end=range(site,'garden-return',[597.71,484.17,597.58,479.96],3.94,6.63,1.88,source,true)
  sash(end.front,'parlour',0,1.79,1.07,1.46)
  sash(end.front,'chamber',0,4.91,1.3,2.09)
  end.front.box(0,3.31,.06,4.25,.24,.42,trim)
  dormer(end.front,{z:-.37,y:6.91,pitch:.9,opening:1.38,lift:1.1,headRise:0})
  for(const y of [1.72,4.92])sash(end.left,'south-'+y,.1,y,1.19,1.58)
}

export function garden(ground){
  const site=ground.level(596,474)
  house(site)
  southWing(ground.level(591,494))
  // The long narrow strip on the later sheet is open garden in
  // POX0112853. Retain a low division, with a walk past its west end.
  const g=face(site,607.33,472.41,.021)
  bed(g,0,0,23.1,14.95,gravel)
  bed(g,0,-.24,17.41,10.19,{...lawn,priority:21},10)
  const wall=face(site,609.83,481.31,.0347)
  wall.box(0,-.07,0,18.18,1.97,.46,rubble)
  wall.box(0,.962,0,18.21,.124,.61,trim)
  wall.block(0,0,18.18,.46)
  for(let j=-3;j<=3;j++){
    const x=j*2.48,y=groundLevel(g,x,5.52)
    g.cyl(x,y+.233,5.52,.26,.17,.47,'#975d45',12)
    g.cyl(x,y+.465,5.52,.298,.298,.09,'#aa7755',12)
    g.ball(x,y+.623,5.52,.337,.288,.33,'#46572b')
  }
}
