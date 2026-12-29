import {placed,retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {loft,revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {section} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {roofSheet} from '../architecture/roofs/cover.js'
import {panel} from '../architecture/craft/oak.js'
import {scraper,hinge} from '../architecture/craft/wrought.js'
import {wallOpening} from '../architecture/masonry/deepOpening.js'
import {clearPane} from '../architecture/plateGlass.js'
import {brick,brass,clay,dados,dark,diaper,eaves,iron,ivory,leaf,lights,mould,oak,pi,
  plaster,segment,shade,sides} from './chamberFabric.js'

const floor=material('ashlar','#b99269'),pale=material('paint','#e9cd9a')
const slate=material('slate','#4c504c'),tile=material('tile','#7b483c')

// Cheeks are on the same spring and throat as the arches, with a
// progressively wider rear splay. The upper cut overlooks the gallery.
function opening(f,{width,w,spring,rise,top,base=0,colour=ivory,out=plaster,back=plaster}){
  f.reserve(0,(base+top)/2,width,top-base)
  const path=d=>[[-w/2-d,base],...segment(w+2*d,spring,rise+d,24),[w/2+d,base]]
  wallOpening(f,{width,top,base,depth:.48,endCaps:false,front:out,back,
    layers:[{depth:0,cut:path(.057)},{depth:.14,cut:path(0),colour},
      {depth:.327,cut:path(0),colour},{depth:.48,cut:path(.091),colour}]})
  return path(0)
}

function moulded(f,path,z,colour,reverse=false){
  const draw=mouldings(f,640)
  const arris=[[-.002,-.1],[.061,-.018],[.067,.077],[.09,.104],[.126,.106],[.146,.074],
    [.152,.041],[.179,.036],[.217,.051],[.238,.087],[.261,.113],[.299,.115],[.302,-.009]]
  section(path,arris.map(([d,v])=>[d,z+(reverse?-v:v)]),(...p)=>draw(colour,...p))
}

function openPair(f,w,h,glazed){
  const b=w/2-.051
  for(const k of sides){
    const p=placed(f,k*(b+.012),-.21+(glazed?1:-1)*b/2,k*pi/2,0)
    const q=retain(p,'door')
    q.box(0,.163,0,b,.263,.097,dark)
    for(const side of sides){
      q.box(side*(b-.111)/2,h/2,0,.115,h,.105,oak)
      for(const y of [.289,1.098,h-.091])q.box(0,y,0,b,.144,.101,oak)
      const g=placed(p,0,.051*side,side===1?0:pi,0)
      for(const y of [.321,1.168]){
        if(y>1&&glazed)continue
        for(const a of sides)panel(placed(g,a*(b-.211)/4,0,0,y),
          {width:(b-.197)/2,height:y<1?.723:h-y-.117,style:'raised'})
      }
    }
    if(glazed){
      const v=(h-1.314)/2
      clearPane(placed(p,0,.13,0,0),0,1.15+v,b-.157,2*v)
      q.box(0,1.15+v,0,.041,2*v,.062,dark)
      q.box(0,1.15+v,0,b-.141,.049,.061,dark)
    }
    const hand=glazed?-k:k
    for(const y of [.398,h-.304]){
      const g=placed(p,-hand*(b/2-.081),.069*hand,hand<0?pi:0,y-.184)
      hinge(g,{length:b*.466})
    }
    q.box(hand*(b/2-.111),1.115,-k*.074,.079,.341,.017,brass)
    q.ball(hand*(b/2-.111),1.121,-k*.124,.049,.049,.057,brass)
    q.block(0,0,b,.128,false)
  }
}

export function throughDoors(f){
  const path=opening(f,{width:3.02,w:2.46,spring:2.602,rise:.293,top:3.38,colour:oak,back:plaster})
  moulded(f,path,-.48,dark,true)
  openPair(f,2.46,2.549,true)
  const upper=opening(f,{width:5.44,w:5.04,spring:7.533,rise:.682,base:4.78,top:8.66})
  section(upper,[[.035,-.48],[.111,-.543],[.142,-.547],[.158,-.473]],
    (...p)=>mouldings(f,640)(ivory,...p))
}

function doorway(model,m){
  const f=leaf(model,'entry',placed(m,3.6,-8.69,pi/2,0),4.38,10.365)
  const t=retain(f,'garden-entry')
  lights(f,'landing',0,6.13,9.34,2)
  diaper(f,0,5)
  const w=2.23,spring=2.459,rise=.974
  const path=opening(f,{width:3.41,w,spring,rise,top:4.212,colour:mould,out:brick})
  f.part('arch',{kind:'passage',x:0,y:spring/2,width:w,height:spring,rise})
  openPair(f,w,spring-.029,false)
  moulded(f,path,0,mould)
  const radius=(rise*rise+w*w/4)/(2*rise),angle=Math.asin(w/2/radius)
  const ray=(u,r,z)=>[(radius+r)*Math.sin(u*angle),spring+rise-radius+(radius+r)*Math.cos(u*angle),z]
  for(let i=-10;i<=10;i++){
    const top=i===0?.498:.397
    loft(f,i===0?mould:clay,[.012,i===0?.208:.153].map(z=>
      [[-.476,.189],[.476,.189],[.476,top],[-.476,top]].map(([d,r])=>ray((i+d)/10.5,r,z))),
      {smooth:false,caps:true})
  }
  const outer=samples(24,u=>ray(2*u-1,.414,.037))
  sweep(f,mould,outer,[[-.032,-.051],[.012,-.056],[.041,.035],[.024,.116],[-.032,.116]],
    {up:[0,0,1],closed:true,caps:true})
  const a=w/2+.228
  for(const k of sides){
    t.block(k*(f.w+w)/4,-.24,(f.w-w)/2,.48,false)
    t.box(k*a,1.273,.071,.273,2.367,.241,clay)
    const run=[[k*a-.208,0,-.027],[k*a-.208,0,.222],[k*a+.208,0,.222],[k*a+.208,0,-.027]]
    course(f,mould,run,profile(-.039,2.242).projection(.052).cymaRecta(.038,.109).fillet(.064)
      .astragal(.036).points)
    course(f,clay,run,profile(-.041).projection(.098).fillet(.334).weather(.061,.085).fillet(.06).points)
    t.cyl(k*a,1.366,.202,.065,.065,1.861,mould,12)
    for(const y of [.497,2.236])t.cyl(k*a,y,.202,.086,.079,.095,shade,12)
    t.box(k*a,spring+.17,.048,.334,.442,.24,clay)
    t.box(k*a,spring+.176,.195,.213,.213,.057,mould,0,pi/4)
    t.ball(k*a,spring+.176,.238,.062,.063,.057,shade)
  }
  // Shallow projecting sleeper and a boot scraper out of the line of entry.
  t.box(0,-.228,.043,2.765,.44,1.171,floor)
  t.box(0,-.303,.752,2.818,.419,.452,floor)
  scraper(placed(t,1.291,.462,0,-.006),{width:.437})
  // Iron rainwater head on the return, clear of the boot scraper.
  const p=placed(t,1.81,.115,0,0)
  p.cyl(0,4.882,0,.066,.066,9.915,iron,12)
  for(let i=0;i<5;i++){
    p.cyl(0,.361+i*2.039,0,.079,.085,.098,iron)
    p.box(0,.356+i*2.039,-.07,.287,.062,.12,iron)
  }
  p.box(0,9.821,.073,.362,.283,.349,iron)
  p.box(0,9.982,.073,.403,.058,.389,iron)
  p.beam(0,9.923,.186,0,10.22,.445,.125,iron)
  for(const y of [4.651,9.713])f.box(0,y,-.598,f.w,.169,.282,oak)
}

function lobby(model,m){
  const f=leaf(model,'porch',placed(m,0,-10.88,pi,0),7.2,10.365)
  lights(f,'lower',0,1.288,4.083,3,.84)
  lights(f,'upper',0,6.13,9.34,3,.84)
  diaper(f,0,8)
  f.block(0,-.24,7.2,.48,false)
  for(const k of sides)dados(f,k<0?-3.13:1.603,k<0?-1.603:3.13)
  const t=retain(m,'entrance-lobby')
  t.box(0,-.138,-8.295,7.127,.264,4.65,slate)
  for(let i=0;i<17;i++)for(let j=0;j<10;j++){
    const x=(i-8)*.386,z=-8.47+(j-4.5)*.386
    t.box(x,-.008,z,.382,.016,.382,(i+j)%2?floor:pale)
    if(i>1&&i<15&&(j===1||j===8))t.box(x,.002,z,.181,.004,.181,shade,0,pi/4)
  }
  // The upper opening in the long wall belongs to a recessed bank of
  // seating. Keep the aisle at the west, beside the turret.
  t.box(0,4.766,-8.569,6.73,.265,3.954,oak)
  t.box(0,9.947,-8.569,6.73,.167,3.954,ivory)
  for(let i=0;i<3;i++){
    const z=-7.053-i*1.024,y=4.899+i*.318
    t.box(.413,y-.319,z,4.927,.639,1.024,oak)
    t.box(.413,y+.415,z-.141,4.771,.107,.434,oak)
    t.box(.413,y+.636,z-.331,4.771,.429,.084,dark,0,0,-.06)
    for(const u of [-1.881,-.33,1.18,2.69])t.box(u,y+.201,z-.159,.081,.404,.35,dark)
  }
  for(const x of [-2.226,0,2.226]){
    t.box(x,4.54,-8.51,.174,.194,4.289,dark)
    for(const k of sides)t.beam(x,4.501,-8.51+k*1.424,x,3.998,-8.51+k*1.917,.129,oak)
  }
  for(const x of [-1.7,1.7]){
    t.cyl(x,4.226,-8.499,.026,.026,.929,brass)
    t.ball(x,3.686,-8.499,.129,.186,.129,{gas:'#f9d69e'})
    t.cyl(x,3.876,-8.499,.057,.281,.172,brass,16)
  }
  const side=leaf(model,'stair-door',placed(m,-3.6,-8.69,-pi/2,0),4.38,10.365)
  side.block(0,-.23,4.38,.46,false)
  dados(side,-2.136,-.329)
  dados(side,1.194,1.728)
  for(const k of sides){
    const p=placed(side,.432+k*1.024,-.52,pi,0)
    course(p,oak,[[-.213,1.716,0],[.213,1.716,0]],profile(-.05).projection(.084)
      .fillet(.144).astragal(.019).points)
    for(const x of [-.106,.106]){
      const hook=samples(12,t=>[x,1.821-.073*Math.sin(pi*t),.095-.063*Math.cos(pi*t)])
      sweep(p,brass,hook,samples(8,t=>[.011*Math.cos(pi*2*t),.011*Math.sin(pi*2*t)],true),
        {up:[1,0,0],closed:true,smooth:true,range:185})
      retain(p,'peg').ball(x,1.821,.158,.018,.018,.018,brass)
    }
  }
  for(const y of [0,4.902]){
    const p=placed(side,.432,-.525,pi,y)
    const a=retain(p,'stair-door')
    a.box(0,1.221,0,1.441,2.442,.095,dark)
    for(const k of sides){
      for(const [b,h] of [[.112,.917],[1.041,1.253]])
        panel(placed(p,k*.293,.071,0,b),{width:.578,height:h,style:'fielded'})
      a.box(k*.681,1.226,.056,.084,2.42,.108,oak)
    }
    a.ball(.468,1.135,.176,.065,.065,.059,brass)
    a.box(0,2.443,.082,1.543,.172,.185,oak)
  }
}

function gable(m){
  const f=placed(m,0,-10.88,pi,0),t=retain(f,'coping')
  const spring=10.33,peak=14.42,r=3.745
  const valley=10.88-7.11*(17.88-peak)/(17.88-spring)
  const planes=roofSheet(f,tile)
  for(const k of sides){
    const a=[k*r,spring,.174],b=[k*r,spring,-3.77],c=[0,peak,-valley],d=[0,peak,.174]
    planes(tile,a,b,c,d)
    sweep(f,iron,[b,c],[[-.138,-.012],[.138,-.012],[.138,.023],[-.138,.023]],
      {up:[0,1,0],closed:true,caps:true})
    t.box(k*(r-.148),10.302,.103,.369,.371,.44,clay)
    t.box(k*(r-.148),10.141,.107,.476,.105,.494,mould)
    t.cyl(k*(r-.148),10.58,.124,.033,.142,.263,mould,8)
  }
  // The verge rises above the plane and returns down the inner face.
  loft(f,brick,[.003,-.473].map(z=>[[-r,10.323,z],[0,peak,z],[r,10.323,z]]),{smooth:false,caps:true})
  const verge=[[-r,spring,.044],[0,peak,.044],[r,spring,.044]]
  sweep(f,clay,verge,[[.122,-.296],[.147,.144],[.119,.224],[.057,.224],
    [.042,.189],[-.05,.195],[-.106,.209],[-.114,-.342]],
    {up:[0,0,1],closed:true,caps:true,range:1600})
  sweep(f,mould,verge,[[.196,-.069],[.196,.078],[.236,.102],[.289,.061],[.289,-.068]],
    {up:[0,0,1],closed:true,caps:true,range:1200})
  t.box(0,14.453,.034,.278,.311,.473,mould)
  revolve(f,clay,[[14.469,.164],[14.621,.163],[14.748,.097],[14.891,.168],[15.119,.036]],
    {z:.044,steps:8,faceted:true,caps:true})
  // A small louvred attic vent between the raking copings. The form
  // of the opening and individual moulded bricks here are inferred.
  t.box(0,11.574,.023,1.216,1.532,.082,dark)
  for(let i=0;i<11;i++)t.box(0,10.939+i*.127,.073,1.216,.067,.154,iron,0,0,.491)
  for(const k of [-1,0,1])t.box(.62*k,11.592,.127,.104,1.663,.233,clay)
  for(const y of [10.781,12.383])t.box(0,y,.09,1.526,.153,.238,mould)
  for(let i=0;i<7;i++)t.box((i-3)*.191,12.539,.046,.172,.19,.107,clay)
  t.box(0,13.133,.089,.451,.451,.147,clay,0,pi/4)
  t.box(0,13.133,.178,.284,.284,.084,shade,0,pi/4)
  t.ball(0,13.133,.226,.094,.094,.066,mould)
  eaves(f,[[3.6,-.005],[3.6,-3.985]],10.17)
  eaves(f,[[-3.6,-3.985],[-3.6,-.005]],10.17)
  return valley
}

export function porch(model,m){
  doorway(model,m)
  lobby(model,m)
  return gable(m)
}
