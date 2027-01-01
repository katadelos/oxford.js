import {face,pi,sides,slate,wall} from '../../architecture/range.js'
import {eavesGutter} from '../../architecture/roofs/eavesIron.js'
import {roofField} from '../../architecture/roofs/roofPlanes.js'
import {material} from '../../architecture/materials.js'
import {retain} from '../../core/placement.js'
import {industrialRange} from '../../architecture/industrial.js'
import {lantern} from './thomasFabric.js'
import {light,door,pipe,vent,tiledEnd,sheds} from './lionWorks.js'
import {yardPlans,yardLevel} from './lionYardLevels.js'
import {countingHouse,wicket,bottleStore} from './lionOffice.js'
import {boilers,forgeShop,maltFloor,wheelShop} from './lionAuxiliaries.js'

const dark='#383633',paint='#344939',soot='#693e31'
const green=material('paint',paint),tile='#885140'
const plan='OS 25-inch city and 1910–12 valuation POX0081074. '
const taunt='Taunt POX0116802 HT13706 (1897), POX0116803 HT181, also Woolley, Oxoniensia 75 fig 8, p.79. '
const estimate='Subdivisions, height and service openings inferred within the mapped ranges.'
const id=name=>'lion-brewery/'+name
const brick=tint=>material('brick',tint)

function bay(f,id,x,base,y,w,projection,top){
  f.bay({id,x,width:w,frontWidth:w-.61,projection,lights:id==='street-oriel'?2:3,returnLights:1,
    base,y,height:2.056,top,rows:2,surround:green,trim:green,brackets:base>2.9,
    roof:{out:.074,ridge:[[-w*.27,top+.444,0],[w*.27,top+.444,0]],colour:tile,thickness:.065}})
}

// Drinkwater's 1892 offices. Three pairs at pavement level. The first
// two belong to a single gable and its oriel. The much deeper apron
// on the yard side sits directly above the clerk's entrance.
function offices(){
  const eaves=6.28,rise=2.42
  const office=sheds('offices',yardPlans.offices,
    eaves,rise,{walkable:true,absoluteFloor:yardLevel.offices,n:2,tint:'#9a583e',board:paint,
      source:taunt+'Graham POX0202407 for paint and glass.',
      inferred:'Paint, disposition behind oriels, stack heights and valley junctions. Wicket, clock and counting house inferred.',
      extra:({left,local})=>{
        // The eastern gable turns the corner. Run its ridge back just
        // to the street ridge, with a valley on each side.
        const x=left.w/2-2.74,w=5.48
        tiledEnd(left,x,w,eaves,rise,'#dec9a6',paint)
        const point=(u,d,h)=>{
          const [a,b]=local(left.survey(x+u,-d))
          return [a,eaves+.063+h,b]
        }
        return sides.flatMap(k=>roofField([point(k*w/2,0,0),point(k*w/2,2.97,0),
          point(0,2.97,rise),point(0,0,rise)]))
      }})
  const {front:f,left:l}=office
  const x=f.w/4
  // HT13706 and Graham's slide distinguish the stone mullions and
  // meeting rails of all three ground-floor pairs. The three high
  // lights to the west share a sill but have no centre transom.
  const ashlar=material('ashlar','#c6af89')
  for(const [i,u] of [-x-1.31,-x+1.31,x].entries()){
    light(f,'pair-'+i,u,1.76,1.72,1.76,'fixed',2,2,green)
    f.box(u,1.76,-.063,.153,1.76,.239,ashlar)
    for(const k of sides){
      f.box(u+k*.076,1.76,.047,.022,1.76,.036,ashlar)
      f.box(u+k*.455,1.746,-.067,.751,.066,.076,green)
      f.box(u+k*.455,.801,.027,.849,.118,.226,ashlar)
    }
  }
  light(f,'upper',x,4.987,2.74,2.053,'fixed',3,1,green)
  for(const k of sides)f.box(x+.451*k,4.987,-.021,.129,2.056,.199,ashlar)
  bay(f,'street-oriel',-x,3.72,4.98,3.22,.68,6.097)
  f.course({y:3.09,height:.123,depth:.154,material:brick(soot)})
  for(const u of [-f.w/2+.116,0,f.w/2-.103])pipe(f,u,eaves)
  const clerk=l.w/2-2.74
  bay(l,'clerk-oriel',clerk,2.885,4.964,3.37,.82,6.104)
  for(const k of [-1,0,1]){
    const u=clerk+k*.852
    l.box(u,3.366,.825,.767,.713,.047,'#263b2f')
    l.box(u,3.366,.853,.671,.624,.035,paint)
    for(const j of sides){
      l.box(u+.375*j,3.366,.872,.066,.773,.062,green)
      l.box(u,3.366+.347*j,.878,.729,.053,.042,green)
    }
  }
  for(const y of [2.914,3.829])l.box(clerk,y,.855,2.816,.079,.136,green)
  // Return the moulded apron right back to the head of the door.
  for(const k of sides){
    l.box(clerk+k*1.397,3.366,.408,.051,.814,.863,green,k*.344)
    l.box(clerk+k*1.077,2.816,.367,.173,.136,.863,green)
    l.beam(clerk+k*1.077,2.344,.037,clerk+k*1.077,2.759,.653,.139,green)
  }
  door(l,'clerk-door',clerk,1.456,2.803)
  wicket(l)
  light(l,'accounts',-2.31,4.944,2.82,1.97,'fixed',3,2,green)
  pipe(l,.889,eaves)
  eavesGutter(l,l.w-5.48,6.276,.142,-2.74)
  countingHouse(office)
  for(const [x,z,y] of [[.18,-3.46,10.87],[4.42,-8.93,10.38]]){
    f.box(x,(y+6.054)/2,z,1.066,y-5.75,.687,brick('#8e4c35'))
    for(const dy of [.106,.301])f.box(x,y+dy,z,1.231,.126,.84,brick(soot))
    for(const j of [-1,0,1])f.cyl(x+j*.332,y+.593,z,.113,.135,.469,'#82543e',8)
    f.flue(x,y+.827,z)
  }
}

// Count from the iron yard gate at the bend. Three dark openings
// below three tall transomed lights.
function stores(){
  const e=6.251
  const store=sheds('stores',yardPlans.stores,
    e,2.18,{walkable:true,absoluteFloor:yardLevel.stores,n:3,tint:'#8d4835',source:taunt+'POX0202407.',
      inferred:'Return and depth of the three roof spans. Stock and packing floor inferred.'})
  const {front:f,right:r}=store
  for(let i=-1;i<=1;i++){
    const x=i*f.w/3
    light(f,'low-'+(i+1),x,1.75,1.93,1.85,'segmental',3,3)
    light(f,'high-'+(i+1),x,5.071,2.267,2.206,'segmental',3,2,green)
    pipe(f,x+f.w/6-.066,e)
  }
  // The bracket on the penultimate rainwater stack in HT13706.
  const lamp=face(f,f.w/6-.321,0),frame=retain(lamp,'store-lamp')
  frame.box(0,3.264,.334,.071,.082,.744,dark)
  frame.beam(0,2.817,.014,0,3.205,.523,.064,dark)
  frame.cyl(0,3.325,.624,.148,.104,.1,dark,4)
  lamp.cyl(0,3.574,.624,.216,.127,.449,{gas:'#f1ddb1'},4)
  frame.cyl(0,3.876,.624,.031,.278,.189,dark,4)
  for(const k of sides)for(const t of sides)frame.beam(.091*k,3.31,.624+.091*t,.149*k,3.805,.624+.149*t,.031,dark)
  for(const u of [-3.4,0,3.4])light(r,'loft-'+u,u,4.936,1.89,1.889)
  door(r,'yard-store',-.71,2.63,2.84,true)
  bottleStore(store)
  eavesGutter(r,r.w,e-.042)
}

// The line of the rear range is fixed by the southern boundary on
// POX0081074. No sheds on parcels 73a or 73b in that valuation. The
// east and west yards connect across the heads of the loading bays.
function rearRanges(){
  const common={period:1907,source:plan+'Woolley, Oxoniensia 75 p.79: 1880 engine house, 1882 shed.',
    inferred:estimate+' Boiler plant and firing floor reconstructed.',graded:true,segmental:true}
  const [from,to]=yardPlans.boiler,depth=16.15,level=yardLevel.boiler
  const doors=[2,3].map(bay=>({bay,x:(bay-1.5)*18.73/4,z:0,level:level-.117,length:1.47,width:2.53,rear:false}))
  const {frame:boiler,floorFrame}=industrialRange({...common,id:id('boiler-house'),from,to,
    workroom:{level,doors,ceiling:7.64,openRoof:true,lamps:[[-5,-3.5],[0,-8],[5,-12]].map(([x,z])=>[x,4.51,z])},
    depth,levels:2,bays:4,doors:[2,3],rearBays:5,rearDoors:[1],floor:3.914,rise:3.694,
    ends:[],windowWidth:2.459,wall:brick('#8e4a37')})
  lantern(boiler,12.9,12.08,-8.075,2.73)
  boilers(floorFrame)
  const smith=sheds('smithy',yardPlans.smithy,
    4.774,1.973,{walkable:true,absoluteFloor:yardLevel.smithy,n:2,cover:slate,tint:'#834631',source:common.source,inferred:estimate+' Forge, coopering bench and tools inferred.'})
  const {front:forge,left:end}=smith
  for(let i=-1;i<=1;i++){
    const x=i*forge.w/3
    if(i)light(forge,'forge-light-'+i,x,2.596,2.143,1.674,'fixed',5,4)
    else door(forge,'cart',x,3.971,3.268,true)
  }
  light(end,'flank',-1.84,2.576,2.06,1.681)
  pipe(forge,forge.w/2-.138,4.774)
  forgeShop(smith)
  const malt=sheds('maltings',yardPlans.maltings,
    8.083,2.757,{walkable:true,absoluteFloor:yardLevel.maltings,n:4,cover:slate,tint:'#8f503a',inferred:estimate+' Malting floor, steeps and grain beds reconstructed.'})
  const {front:d,rear:back}=malt
  for(let i=0;i<8;i++){
    const x=(i-3.5)*d.w/8,X=(i-3.5)*back.w/8
    if([1,2,4,7].includes(i))door(d,'loading-'+i,x,3.333,3.344,true)
    else light(d,'low-'+i,x,2.093,2.368,1.666)
    light(d,'drying-'+i,x,6.253,2.626,1.674,'segmental',5,3)
    if(i%2)pipe(d,x+d.w/16-.112,8.115)
    vent(back,'vent-'+i,X,6.381,2.197,1.542)
    if(i===0||i===5)door(back,'entry-'+i,X,2.624,2.912,true)
    else light(back,'lights-'+i,X,2.494,1.848,1.481,'fixed',4,3)
  }
  maltFloor(malt)
  // The south curtain continues behind the boiler stack. Set the
  // short connection back from the inspection panels on its faces.
  wall(-199.43,427.42,-194.57,427.42,2.684,'#8b4e3a')
  // Thin iron posts and paired knees below the gutter. Lift the
  // high edge off the boarded door heads on the opposite wall.
  const canopy=face(d,0,0),w=d.w,n=8
  canopy.box(0,4.838,1.858,w,.158,4.152,slate,0,0,.253)
  canopy.box(0,4.164,3.787,w,.242,.195,dark)
  for(let i=0;i<=n;i++){
    const u=(i/n-.5)*w
    canopy.cyl(u,1.776,3.787,.087,.134,4.6,dark,8)
    canopy.cyl(u,3.942,3.787,.173,.105,.387,dark,8)
    canopy.block(u,3.787,.246,.246,false)
    canopy.beam(u,4.251,3.835,u,5.219,0,.148,soot)
    for(const k of sides)if(i+k>=0&&i+k<=n)canopy.beam(u,3.116,3.787,u+k,4.16,3.787,.113,dark)
  }
}

function wheelHouse(){
  const wheel=sheds('wheel-house',yardPlans.wheel,
    6.613,2.693,{walkable:true,absoluteFloor:yardLevel.wheel,tint:'#964b36',cover:slate,
      source:plan+'Woolley pl.8, waterwheel and masonry at bank.',
      inferred:'Water-side aperture spacing, corner of the engine floor and pitch.'})
  const {right:r,left:l,rear:b}=wheel
  for(let i=-3;i<=3;i++){
    const u=i*l.w/7
    light(l,'head-'+i,u,4.94,2.031,1.887)
    if(i!==0)light(l,'low-'+i,u,1.937,1.838,1.595,'fixed',4,4)
    if(i!==-3)l.box(u-l.w/14,3.218,.032,.404,6.696,.357,brick('#784233'))
  }
  eavesGutter(l,l.w,6.595)
  l.course({y:.364,height:1.432,depth:.32,material:material('rubble','#968669')})
  for(const u of [-l.w/2+.188,7.882])pipe(l,u,6.62)
  for(const k of sides){
    light(b,'rear-'+k,k*2.162,4.957,1.903,1.816)
    light(b,'pit-'+k,k*2.162,1.842,1.959,1.611,'fixed')
  }
  for(let i=0;i<4;i++){
    const u=4.632*i+2.56-r.w/2
    light(r,'loft-'+i,u,5.058,2.498,1.813)
    if(i%2)door(r,'yard-'+i,u,2.338,2.922,true)
    else light(r,'shop-'+i,u,1.842,1.736,1.714)
  }
  pipe(r,-r.w/2+.196,6.613)
  wheelShop(wheel)
}

export function serviceYard(){
  offices()
  stores()
  rearRanges()
  wheelHouse()
}
