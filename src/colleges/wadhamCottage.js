import {mouldings} from '../architecture/nearby.js'
import {face,pi,sides,stack,groundLevel} from '../architecture/range.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {material,reliefColour} from '../architecture/materials.js'
import {openingContour,wallOpening,glassFaces} from '../architecture/masonry/deepOpening.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {streetDormer} from '../architecture/roofs/streetDormer.js'
import {retain} from '../core/placement.js'
import {ivy} from '../landscape/shoots.js'
import {shrub} from '../landscape/trees.js'
import {path,parcel,lawn,gravel} from '../landscape/cover.js'

const stone=material('rubble','#baa787'),lime=material('render','#caba99')
const slate=material('slate','#776e5a'),ash=material('ashlar','#ceb891')
const buff=reliefColour(ash),oak=material('wood','#524031'),iron=material('iron','#343638')
const blue=material('paint','#344343'),glass=reliefColour('#617579')
const nose=profile(-.014,-.059).line(.069,0).drip(.017,.009).projection(.019)
  .fillet(.032).line(-.012,.009).weather(.093,.024).points

// Google, Parks Road, March 2026, from (503.97,-135.00). Two lights
// within each rectangular recess. The lower pair have five rows below
// the arched head, the taller upper pair six. Keep the narrow dark
// bead visible between the stone rebate and the first pane.
function pair(f,id,x,y,height,rows){
  const width=1.448,base=y-height/2,top=y+height/2
  f.opening({id,x,y,width,height,kind:'segmental',lights:2,bars:rows-1,rows,rise:.162},()=>{
    const p=face(f,x,0),sash=retain(p,'paired-casement')
    for(const k of sides){
      const u=k*.299
      const opening=(r,b,h)=>openingContour({x:u,width:2*r,sill:base+b,head:top-h,rise:.162})
      const wide=opening(.285,.102,.091),throat=opening(.235,.16,.156)
      const bed=opening(.224,.171,.167),pane=opening(.196,.199,.195)
      const make=stoneTrace(glassFaces(p,640))
      make.plane(glass,-.154,pane)
      // Each half owns half of the mullion and one outside jamb.
      const shift=ring=>ring.map(([a,b])=>[a-k*width/4,b])
      wallOpening(face(p,k*width/4,.014),{width:width/2,base,top,depth:.218,
        front:buff,lining:buff,back:buff,layers:[
          {depth:0,cut:shift(wide)},{depth:.016,cut:shift(wide)},
          {depth:.087,cut:shift(throat)},{depth:.12,cut:shift(throat)},
          {depth:.13,cut:shift(bed)},{depth:.218,cut:shift(bed)}]})
      const bead=reliefColour(oak)
      const ring=stoneTrace(mouldings(p,380))
      ring.bevel(bead,opening(.23,.165,.161),-.107,bed,-.098)
      ring.bevel(bead,bed,-.098,pane,-.125)
      ring.bevel(bead,pane,-.125,pane,-.157)
      const low=base+.199,spring=top-.357
      sash.box(u,(low+top-.195)/2,-.134,.019,top-.195-low,.031,oak)
      for(let j=1;j<=rows;j++){
        const v=low+(spring-low)*j/rows
        sash.box(u,v,-.136,.398,.018,.028,oak)
        sash.box(u,v-.009,-.124,.398,.005,.009,'#aa936d')
      }
      for(const v of [low+.134,spring-.16]){
        sash.cyl(u+k*.203,v,-.09,.009,.009,.076,iron,8)
        sash.box(u+k*.181,v,-.105,.05,.022,.006,iron)
      }
    }
    course(p,buff,[[-.762,base,0],[.762,base,0]],nose)
    for(let j=1;j<=4;j++)for(const k of sides)
      p.box(k*.675,base+height*j/5,.015,.095,.005,.004,'#927f64')
  })
}

// Branches follow the wall, tapering between successive forks. Start
// the leafy shoots away from the root so that the old wood shows.
function stem(f,z,r,points){
  const section=samples(8,t=>[Math.cos(2*pi*t)*r,Math.sin(2*pi*t)*r],true)
  const line=points.map(([a,b],i)=>[a,b,z+r*(1+.29*Math.sin(i*2.71))])
  sweep(f,reliefColour('#61503a','wood'),line,section,{up:[0,0,1],smooth:true,closed:true,
    mitre:false,caps:true,scale:t=>1-.88*t,range:185})
}

function drain(f,y,outlet){
  eavesGutter(f,f.w,y-.044,.121)
  fallPipe(f,outlet,y-.044,groundLevel(f,outlet),.121,.084)
}
function corner(f,y){
  for(const k of sides)for(let i=0;i<Math.ceil(y/.32);i++){
    const w=i%2?.224:.343,h=y/Math.ceil(y/.32)
    f.box(k*(f.w-w)/2,h*(i+.5),.002,w,h-.006,.024,ash)
  }
  const verge=profile(-.012,0).line(.175,0).ovolo(.046,.056).fillet(.054).line(-.221,.018)
  for(const k of sides){
    const x=k*f.w/2
    course(f,buff,[[x-.212,y-.087,0],[x+.212,y-.087,0]],verge.points)
  }
}

function house(host,id,width,eaves,depth,rise,source,attics=[],frontage){
  host.w=width
  const spec={id:'wadham/'+id,period:1904,depth,eaves,wall:stone,frontDepth:.247,
    gableEnds:sides,endDepth:{'-1':.245,1:.245},roof:{rise,cover:slate},source,
    inferred:'Depths, rear and yard openings, roof pitches, period joinery and growth.'}
  const dormers=attics.map(x=>streetDormer(x,spec,{width:1.562,maxHeight:.864,maxRise:.444,z:-.29,frontage}))
  if(dormers.length)spec.roof.crossings=dormers.map(d=>d.wing)
  const range=streetRange(spec,host)
  dormers.forEach((d,i)=>d.build(range.model,range.front,i))
  drain(range.front,eaves,width/2-.126)
  drain(range.rear,eaves,-width/2+.126)
  return range
}

// Warden's cottage and the stable return. OS 25-inch north and RCHME
// Wadham, 1871 link. The two gables look WEST. The north dormer looks
// over the coping. Street View March 2026 and July 2023 (513.50,-115.34)
// for the surviving lights, blind wall and separate clumps on the lawn
// side. The species and 1904 spread of the climber are interpretive.
export function wardenCottage(m){
  const source='RCHME Oxford, Wadham, 1871 passage. OS north. POX0411113–14 catalogue. Parks Road March 2026 and July 2023.'
  // OS north, line from the return beside the coped wall to the yard
  // jamb (approx 43 east per 110 south on the scan). About 1.3° off
  // the quad. The gate takes up the remaining skew to the stable.
  const turn=Math.atan2(43,110)-.35
  const jamb=face(m,-41.45,-37.7,turn)
  const cottage=house(face(jamb,3.14,0),'warden-cottage',6.28,4.76,6.26,2.28,source)
  const street=cottage.left
  pair(street,'lower',0,1.61,1.765,4)
  pair(street,'upper',0,4.45,1.762,5)
  corner(street,4.76)
  pair(cottage.front,'yard',1.33,1.74,1.62,4)
  pair(cottage.right,'east',0,4.48,1.69,5)
  stack(cottage.front,1.86,6.61,-3.13,2)
  // The lower northern portion runs along the wall. Its narrow dormer
  // appears over the capping well before one sees the street gable.
  const wing=house(face(jamb,.027,-9.57,-pi/2),'warden-garden',6.62,3.55,5.59,2.37,source,[0],
    (f,{width,sill,height,spring,rise})=>{
      pair(f,'attic',0,sill+height/2,height+.16,3)
      f.gable(0,spring,-.083,.17,rise,width,stone,pi/2)
      for(const k of sides)f.beam(k*width/2,spring,.04,0,spring+rise,.04,.071,ash)
    })
  for(const x of [-1.83,1.86])stoneLight(wing.rear,'garden-'+x,x,1.74,1.31,1.37,2,0)
  wing.rear.door({id:'garden',x:0,width:1.09,height:2.2,kind:'boarded',paint:oak,trim:oak})
  // Keep the two occupied sides of the yard distinct. The road gate
  // screens the low connector, just visible between the roofs.
  const link=house(face(m,-36.31,-35.024,-pi/2),'lodging-link',5.685,3.26,2.21,1.29,source)
  for(const x of [-1.32,1.32])stoneLight(link.front,'link-'+x,x,1.7,1.42,1.25,2,0)
  const stable=house(face(m,-35.1,-25.5),'lodgings',12.6,4.92,6.68,2.27,source)
  pair(stable.left,'west-upper',0,4.51,1.85,5)
  corner(stable.left,4.92)
  for(const x of [-4.52,-3.04,2.36,4.82])stoneLight(stable.rear,'yard-'+x,x,1.92,1.24,1.61,2)
  stable.rear.door({id:'yard',x:.21,width:1.3,height:2.24,kind:'boarded'})
  stack(stable.front,2.3,7.03,-3.35,3)
  // July view. Long stems left exposed between the dense first stool
  // and the climbing tips. No row of invented windows under the leaves.
  const wall=stable.front
  for(const [x,h] of [[-5.25,3.84],[-1.71,3.49],[2.82,3.16]]){
    stem(wall,.014,.043,[[x,0],[x-.074,.93],[x+.13,1.52],[x-.29,2.33],[x-.38,h-.33],[x-.81,h]])
    for(const k of sides)stem(wall,.021,.022,[[x+.13,1.52],[x+k*.37,2.13],[x+k*.77,h-.61],[x+k*1.17,h]])
  }
  ivy(wall,[[-5.25,1.96,.027,1.03,2.03],[-4.8,2.92,.057,.91,1.12],
    [-4.41,.99,.02,.51,.95],[-2.69,3.31,.021,1.69,.84],[-1.62,2.93,.059,1.41,.93],
    [-1.89,1.26,.023,.38,1.19],[.13,3.04,.035,1.08,.64],[2.8,2.06,.038,.79,1.38],
    [3.32,1.38,.023,.53,.98],[4.03,2.89,.032,.58,.62]])
  stem(cottage.front,.022,.039,[[-2.62,0],[-2.27,1.7],[-2.66,2.82],[-1.79,3.36],[-.71,3.24]])
  ivy(cottage.front,[[-2.44,1.97,.039,.64,1.86],[-1.36,3.29,.023,1.29,.89]])
  ivy(cottage.rear,[[-1.98,3.31,.019,.86,1.22],[-.32,3.99,.024,1.72,.47]])
  stem(cottage.rear,.029,.022,[[-2.32,0],[-2.14,1.42],[-2.24,2.53],[-1.71,3.37],[-.85,4.06],[.87,4.25]])
  stem(wall,.028,.014,[[2.51,2.33],[1.71,2.77],[.97,3.16],[-.09,2.99],[-1.24,3.36]])
  // Gate measured between the two jambs, orient the boards along the joint.
  const width=Math.hypot(.05,5.52)
  const gate=face(m,-41.425,-34.94,Math.atan2(-5.52,.05))
  const clear=3.42
  for(const k of sides){
    const w=(width-clear)/2-.408,u=k*(width-w)/2
    gate.box(u,1.25,-.061,w,3.55,.371,stone)
    gate.box(u,3.048,-.061,w,.123,.484,ash)
    const p=face(gate,k*clear/2,.022)
    p.box(k*.204,1.419,0,.408,3.694,.514,ash)
    p.box(k*.204,3.294,0,.51,.113,.608,ash)
    p.box(k*.204,3.376,0,.44,.064,.531,ash)
    for(let i=0;i<12;i++){
      const a=-k*(i+.5)*clear/24
      p.box(a,1.59,0,clear/24-.005,3.046,.078,oak)
      p.box(a-k*(clear/48-.009),1.59,.04,.008,3.046,.007,'#715d44')
    }
    for(const y of [.386,2.64]){
      p.box(-k*.809,y,-.067,1.616,.143,.066,oak)
      p.box(-k*.38,y,.048,.83,.066,.012,iron)
      p.cyl(-k*.02,y,.077,.031,.031,.173,iron,10)
      for(let i=0;i<5;i++)p.ball(-k*(.093+.143*i),y,.056,.009,.009,.006,iron)
    }
    p.beam(-k*.113,.455,-.068,-k*1.587,2.577,-.068,.106,oak)
  }
  gate.obstacle(0,0,width,.463)
  parcel([gate.survey(-width/2,0),gate.survey(width/2,0),link.front.survey(-link.front.w/2,0),
    link.front.survey(link.front.w/2,0)],gravel)
  path([wing.rear.survey(0,0),[518.7,-139.16]],1.163)
}

// 1–2 Parks Road. HE 1047177 and RCHM 195 distinguish the framed upper
// work from the rubble. Parks Road panoramas (March 2026, 468.19,-216.93
// and 471.93,-207.70) for the two gabled dormers either side of the
// brick breast, the lower southern outshot and the splayed garden.
// The existing casements are replacements. Small panes and dark paint,
// ground-floor arrangements, climber and rails in 1904 are inferred.
function casement(f,id,x,y,w,h,n=2){
  f.opening({id,x,y,width:w,height:h,kind:'casement',lights:n,rows:3,trim:blue,sill:blue})
  const g=retain(f,'cottage-lights')
  g.box(x,y+h/2+.047,.017,w+.178,.094,.066,oak)
  g.box(x,y+h/2+.1,.032,w+.215,.012,.09,material('lead','#6c6c65'),0,0,.12)
  for(const k of sides){
    for(const v of [-1,1]){
      const u=x+k*(w/2-.058)
      g.cyl(u,y+v*h*.29,-.026,.01,.01,.076,iron,8)
      g.box(u-k*.024,y+v*h*.29,-.037,.055,.019,.008,iron)
    }
  }
}

function garret(f,{width,sill,height,spring,rise}){
  casement(f,'light',0,sill+height/2,width-.296,height)
  f.gable(0,spring,-.08,.16,rise,width,lime,pi/2)
  for(const k of sides){
    const x=k*width/2
    f.box(x-k*.055,spring-(height+.219)/2,.022,.11,height+.219,.095,blue)
    f.beam(x,spring,.065,0,spring+rise,.065,.082,blue)
    f.beam(x,spring-.043,.082,0,spring+rise-.043,.082,.014,oak)
  }
}

function cottageDoor(f,x){
  f.door({id:'entry',x,width:.979,height:1.968,kind:'boarded',sill:.151,paint:blue,trim:oak})
  f.box(x,.054,.168,1.19,.192,.477,ash)
  course(f,buff,[[x-.606,.135,.31],[x+.606,.135,.31]],nose)
  f.box(x,2.166,.022,1.214,.108,.139,oak)
}

function hoops(m,s,a,b,z,Z){
  const w=Math.hypot(b-a,Z-z),n=Math.ceil(w/.313),d=w/n
  const p=face(m,a,z,Math.atan2(z-Z,b-a)),g=retain(p,'hoop-rail')
  const metal=reliefColour(iron)
  const section=samples(7,t=>[.009*Math.cos(2*pi*t),.009*Math.sin(2*pi*t)],true)
  for(let i=0;i<n;i++){
    const x=(i+.5)*d,r=d/2-.009
    const bend=samples(11,t=>[x-r*Math.cos(t*pi),.687+r*Math.sin(t*pi),0])
    sweep(p,metal,[[x-r,-.14,0],...bend,[x+r,-.14,0]],section,
      {up:[0,0,1],closed:true,smooth:true,range:185})
    g.box(x,.492,0,.013,.988,.015,iron)
    g.ball(x,.986,0,.017,.029,.017,iron)
    for(const y of [.193,.611])g.cyl(x,y,.019,.014,.014,.012,iron,8,0,pi/2)
    const room=z+(Z-z)*x/w
    if(i%4!==2&&room>.56)shrub(s,...p.survey(x,-.34),Math.min(room*.8,.49+.32*Math.sin(1.4*i)**2))
  }
  for(const y of [.193,.611])g.box(w/2,y,-.013,w,.019,.017,iron)
  p.obstacle(w/2,0,w,.041)
}

export function gardeners(s){
  const source='OS north, HE 1047177, RCHM 195, EA DSM and Parks Road March 2026.'
  // The wall turns about 14 degrees away from the street. Lay out the
  // three roofs on this one chord. The ironwork follows the walk instead.
  const length=Math.hypot(2.76,20.73),half=length/2
  const row=face(s.level(484,-214),481.41,-213.575,Math.atan2(-20.73,2.76))
  const north=-3.53,south=6.63
  const northDoor=.116,southDoor=-1.232
  const first=house(face(row,(-half+north)/2,0),'cottages-north',half+north,5.06,5.42,2.82,source)
  const main=house(face(row,(north+south)/2,0),'cottages',south-north,4.306,5.42,3.03,source,[-2.77,2.63],garret)
  const low=house(face(row,(south+half)/2,0),'cottages-south',half-south,2.869,5.42,2.663,source,[.51],garret)
  for(const [b,y] of [[first,5.06],[main,4.306]]){
    for(const f of [b.front,b.rear]){
      f.course({y:(y+2.24)/2,z:.008,height:y-2.24,depth:.028,material:lime})
      f.box(0,2.22,.012,f.w,.062,.051,oak)
    }
  }
  casement(first.front,'upper',-1.36,3.784,1.22,1.18)
  casement(first.front,'lower',-1.93,1.401,1.481,1.064,3)
  cottageDoor(first.front,northDoor)
  casement(first.front,'narrow',2.217,1.43,.917,1.091)
  for(const x of [-3.187,3.178])casement(main.front,'lower-'+x,x,1.322,1.469,1.113,3)
  cottageDoor(low.front,southDoor)
  casement(low.front,'shuttered',.535,1.309,1.073,1.141)
  for(const k of sides){
    const p=face(low.front,.535+k*.842,.071)
    for(let i=-2;i<=2;i++)p.box(i*.103,1.309,0,.099,1.171,.052,blue)
    for(const y of [.944,1.674]){
      p.box(0,y,.032,.489,.033,.012,iron)
      for(const j of [-1,0,1])p.ball(j*.191,y,.042,.007,.007,.005,iron)
    }
  }
  for(const b of [first,main,low]){
    const w=b.rear.w
    for(const k of sides)casement(b.rear,'yard-'+k,k*w*.259,1.474,1.198,1.12)
    if(b!==low)cottageDoor(b.rear,0)
  }
  for(const x of [-1.83,1.77])casement(first.rear,'upper-'+x,x,3.871,1.204,1.18)
  stack(first.front,-3.227,7.52,-2.71,1,material('brick','#93614a'))
  stack(main.front,-.157,7.53,-2.71,2,material('brick','#a55c42'))
  const f=main.front
  stem(f,.041,.065,[[-.48,.02],[-.71,.82],[-.49,1.72],[-.87,2.54],[-.61,3.32],[-1.04,4.06]])
  for(const k of sides){
    stem(f,.047,.041,[[-.49,1.72],[k*.95,2.17],[k*2.14,2.06],[k*3.02,2.43],[k*4.65,2.74]])
    stem(f,.049,.036,[[-.87,2.54],[k*1.77,3.26],[k*2.66,3.034],[k*4.13,3.84]])
    stem(f,.048,.02,[[k*2.14,2.06],[k*2.69,2.38],[k*2.66,3.034],[k*3.21,3.61]])
  }
  stem(f,.056,.028,[[-.49,1.72],[-.11,1.59],[.39,1.68],[.64,1.45],[1.23,1.63]])
  stem(f,.043,.024,[[-.62,.56],[-.97,.92],[-1.27,1.1],[-1.49,1.91],[-1.12,2.13]])
  stem(f,.053,.018,[[-.61,3.32],[.08,3.83],[.91,3.7],[1.79,3.36]])
  ivy(f,[[-4.48,2.66,.045,.49,1.26],[-3.02,2.61,.05,1.48,.38],[-2.84,3.45,.052,1.22,.44],
    [-.74,2.96,.069,.66,1.19],[.21,3.74,.042,1.35,.37],[1.47,3.52,.064,.96,.57],
    [2.36,2.75,.052,1.36,.48],[3.92,3.21,.044,.77,.68],[4.53,2.36,.041,.44,.46],
    [-1.45,1.15,.021,.43,1.05],[.85,1.63,.02,.71,.47]])
  stem(first.front,.021,.031,[[-3.19,.01],[-3.07,1.57],[-3.25,2.53],[-2.89,3.69],[-2.62,4.63],[-1.13,4.53]])
  stem(first.front,.018,.016,[[-3.25,2.53],[-2.46,2.78],[-1.37,2.63],[-.66,2.84]])
  stem(first.front,.022,.024,[[1.25,.03],[1.09,1.94],[1.43,2.71],[1.28,3.46],[1.11,4.21]])
  stem(first.front,.021,.018,[[1.43,2.71],[1.92,3.45],[2.46,3.14],[3.09,3.29]])
  ivy(first.front,[[-3.03,2.18,.041,.33,1.99],[-1.66,2.69,.046,1.27,.39],[1.28,2.42,.053,.41,2.03],
    [2.34,3.31,.039,1.03,.54],[-2.14,4.6,.051,1.09,.24]])
  const verge=x=>.38+.179*(half-x)
  const earth={colour:'#67553b',height:.079}
  // Set each gap out from the boarded door. Keep a little triangle of
  // lawn inside the deeper northern half, soil only at the narrow end.
  const one=(-half+north)/2+northDoor,two=(south+half)/2+southDoor,margin=.663
  for(const [a,b] of [[-half,one-margin],[one+margin,two-margin],[two+margin,half]]){
    hoops(row,s,a,b,verge(a),verge(b))
    parcel([[a,0],[b,0],[b,verge(b)],[a,verge(a)]].map(p=>row.survey(...p)),lawn)
    const soil=x=>Math.max(0,verge(x)-.716)
    parcel([[a,soil(a)],[b,soil(b)],[b,verge(b)],[a,verge(a)]].map(p=>row.survey(...p)),earth)
  }
  hoops(row,s,-half,-half,0,verge(-half))
  for(const x of [one,two])path([row.survey(x,.36),row.survey(x,verge(x)+(x<0?4.84:3.31))],1.094)
  return row
}
