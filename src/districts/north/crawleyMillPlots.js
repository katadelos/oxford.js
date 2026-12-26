import {placed} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {panels} from '../../core/facade.js'
import {blanketBale,industrialFlue,spokedWheel} from '../../architecture/industrial.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {quadRange} from '../../architecture/masonry/quadRange.js'
import {axle,hamper,trestle,blanket} from '../../architecture/textile.js'
import {sluiceGate} from '../../architecture/millGear.js'
import {parcel,path,gravel,clay,pasture,lawn} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {face,run,sides,pi,stack,brick,groundLevel,gradedSill,slate} from '../../architecture/range.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {workroomLight} from '../../architecture/workroom.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'

const stone=material('rubble','#b8a98d'),ash=material('ashlar','#cebf9f')
const tile='#887f71',oak='#644a34',iron='#383731',paint=material('paint','#a79e81')

// OS 25-inch SP3311 plot 107 and SP3411 plot 26. A floor on bearings
// spanning the leat, accessed by short inclined aprons. Both the
// collision surface and the stone threshold use the same bank sample.
export function millPlan(from,to,depth,level,doors){
  const [a,b]=from,[A,B]=to,width=Math.hypot(A-a,B-b)
  const c=(A-a)/width,s=(B-b)/width
  const point=(x,z)=>[(a+A)/2+c*x-s*z,(b+B)/2+s*x+c*z]
  const foot=([x,w,length])=>Math.max(...[-w/2,0,w/2].map(u=>heightAt(...world(...point(x+u,length)))))+.045
  function deck(e,n){
    const u=e-(a+A)/2,v=n-(b+B)/2,x=u*c+v*s,z=v*c-u*s
    if(Math.abs(x)>width/2||z< -depth)return null
    if(z<=0)return level
    for(const door of doors){
      const [station,w,length]=door
      if(Math.abs(x-station)<=w/2+.12&&z<=length)return level+(foot(door)-level)*z/length
    }
    return null
  }
  return {from,to,width,depth,level,doors,point,deck,foot}
}

// Limewashed lining under a solid upper storey. Stop it at every
// aperture including the gables. The floor ends at the jamb reveals.
function lining(f,h){
  const holes=[],cut=f.cut
  f.cut=(x,y,w,d)=>{
    if(y-d/2<h)holes.push({left:x-w/2,right:x+w/2,bottom:y-d/2,head:Math.min(h,y+d/2)})
    return cut(x,y,w,d)
  }
  f.beforeBatch(()=>panels(f.w,0,h,holes,(x,y,w,d)=>f.box(x,y,-.29,w,d,.26,'#d4cdb8')))
}

function entrance(f,plan,door){
  const [x,w,length]=door,h=2.49,dy=plan.foot(door)-plan.level,angle=-Math.atan2(dy,length)
  f.aperture({x,width:w,base:0,top:h})
  f.part('entry-'+x,{kind:'passage',x,y:h/2,width:w,height:h})
  f.box(x,h+.108,-.101,w+.53,.216,.63,oak)
  f.box(x,-.053,-.206,w,.106,.414,ash)
  f.box(x,dy/2-.138/Math.cos(angle),length/2,w+.24,.276,Math.hypot(length,dy),ash,0,0,angle)
  for(let i=0,n=Math.ceil(length/.43);i<n;i++){
    const top=dy*(i+.5)/n-.15
    f.box(x,top-.72,length*(i+.5)/n,w+.15,1.44,length/n,stone)
  }
  for(const k of sides){
    const u=x+k*(w/2+.063)
    f.box(u,h/2,-.138,.127,h,.288,oak)
    // Open both leaves back to the masonry, ledges and brace
    // behind the line of the hinge pins.
    const leaf=u+k*w/4
    f.box(leaf,h/2,.079,w/2-.026,h-.073,.088,oak)
    for(const y of [.361,2.079]){
      f.box(leaf,y,.132,w/2,.117,.055,'#7e6345')
      f.box(leaf-.091*k,y,.18,w/2-.21,.06,.034,iron)
      f.cyl(u,y,.158,.027,.027,.164,iron,6)
    }
    f.beam(u,.42,.134,u+k*(w/2-.06),2.026,.134,.077,'#896d50')
  }
}

// Both halls sit on the leat. Keep the mouth below the floor clear
// between the two bearing walls, including the underside of each skin.
export function millHall(plan,{id,eaves,rise,ceiling,wall,cover,source,inferred,race,bays,wings=[]}){
  const {from,to,width:w,depth:d,level,doors}=plan
  const base=run(...from,...to),f=placed(base,0,0,0,level-base.datum)
  const model=building(f,{id,period:1904,source,inferred,wall,width:w,depth:d,eaves,roof:{rise,cover}})
  f.footprint(0,-d/2,w,d)
  const front=model.elevation('front',f,{skin:true,base:-.21})
  const rear=model.elevation('rear',face(f,0,-d,pi),{skin:true,base:-.21})
  const ends={}
  for(const k of sides){
    const end=face(f,k*w/2,-d/2,k*pi/2)
    gableFace(end,{width:d,base:-.21,eaves,rise,wall})
    ends[k]=model.elevation(k===1?'right-gable':'left-gable',end,{width:d,base:-.21,top:eaves+rise})
    f.obstacle(k*(w/2-.21),-d/2,.42,d)
  }
  for(const p of [front,rear,...Object.values(ends)])lining(p,ceiling)
  let edge=-w/2
  for(const door of doors){
    const [x,width]=door,left=x-width/2
    entrance(front,plan,door)
    f.obstacle((left+edge)/2,-.21,left-edge,.42)
    edge=left+width
  }
  f.obstacle((w/2+edge)/2,-.21,w/2-edge,.42)
  f.obstacle(0,.21-d,w,.42)
  for(const [lo,hi] of [[-w/2,race[0]],[race[1],w/2]]){
    f.box((lo+hi)/2,-2.31,-d/2,hi-lo,4.2,d,wall)
    for(const z of [-.054,.054-d])f.box((lo+hi)/2,-.36,z,hi-lo,.29,.16,ash)
  }
  f.box(0,-.105,-d/2,w-.32,.21,d-.32,material('wood','#927759'))
  f.box(0,(ceiling+eaves)/2,-d/2,w-.32,eaves-ceiling,d-.32,wall)
  const count=Math.ceil((d-.84)/.246),pitch=(d-.84)/count
  for(let i=1;i<count;i++)
    f.box(0,0,-.42-i*pitch,w-.84,.005,.009,{ornament:'#73593d'})
  f.box(0,ceiling-.027,-d/2,w-.79,.054,d-.79,'#beb39b')
  for(let z=.65;z<d-.45;z+=.49)f.box(0,ceiling-.111,-z,w-.84,.117,.086,'#ded5bd')
  for(let i=1;i<bays;i++){
    const x=w*(i/bays-.5)
    f.box(x,ceiling-.25,-d/2,.19,.184,d-.79,'#c9bfa7')
    // Taunt POX0117036. Square tapered lamps over the walk past
    // the stocks, hung below the transverse beams.
    if(i%2){
      const z=-d*.29
      f.cyl(x,ceiling-.474,z,.016,.016,.29,iron,5)
      f.cyl(x,ceiling-.624,z,.079,.193,.095,iron,4,0,0,pi/4)
      f.cyl(x,ceiling-.779,z,.16,.103,.22,{pendant:'#ffe1a4'},4,0,0,pi/4)
      f.box(x,ceiling-.898,z,.174,.037,.174,iron)
      continue
    }
    const y=ceiling-.342
    f.cyl(x,y/2,-d/2,.078,.097,y,iron,8)
    f.cyl(x,y-.14,-d/2,.183,.088,.28,iron,8)
    f.cyl(x,.123,-d/2,.128,.153,.246,iron,8)
    f.obstacle(x,-d/2,.3,.3)
  }
  roofPlanes(f,{colour:cover,thickness:.11,wings:[{z:-d/2,y:eaves,width:w+.21,depth:d+.31,rise:rise+.11},...wings]})
  gutter(front,{path:[[-w/2,eaves-.079,.09],[w/2,eaves-.079,.09]]})
  for(const x of [-w/2+.29,w/2-.29])downpipe(front,{path:[[x,eaves-.06,.17],[x,eaves-.42,.11],
    [x,.24,.11],[x,.128,.234]],head:false})
  return {front,rear,ends,f}
}

export function millLight(f,x,y,width,height,up=false,metal=false,head=ash){
  const o={id:'light-'+x+'-'+y,kind:metal?'fixed':'casement',x,y,width,height,
    lights:metal?4:3,rows:3,trim:metal?material('iron',iron):paint,blind:!up}
  if(!up)workroomLight(f,o)
  f.opening(o)
  f.box(x,y+height/2+.104,.024,width+.368,.208,.156,head)
}

// NHLE 1053486, SP33856 11745. Two storeys, irregular three-light
// casements, plank doors, stone slates and brick end stack. Taunt
// POX0091306 (1900) shows the low addendum at the river end and
// fewer downstairs lights at this end than on the floor above.
const old=millPlan([-17128.5,-5221.4],[-17146.4,-5255.4],7.91,22.51,[[-15.38,2.19,4.85],[2.13,1.96,4.25]])
export const fullingFloor=old.deck

export function fullingMill(ground){
  const {front,rear,ends,f}=millHall(old,{id:'crawley-mill/stock-house',wall:stone,eaves:5.94,rise:2.94,ceiling:3.07,
    cover:tile,race:[6.75,15.29],bays:6,
    wings:[{x:-8.64,z:5.78,y:5.13,width:19.04,depth:6.36,rise:2.77,yaw:-1.879}],
    source:'OS SP3311 plot 107, NHLE 1053486, Taunt POX0091306 (1900) and POX0117005 (1896)',
    inferred:'Bay spacing, axle, thresholds, working floor and back openings'})
  for(const x of [-15.38,-11.48,-1.35,2.13,8.84,15.88])millLight(front,x,4.77,1.69,1.31,true)
  for(const x of [-1.35,5.59,9.56])millLight(front,x,1.71,1.63,1.32)
  for(const k of sides)for(const x of [-1.84,1.84])millLight(ends[k],x,4.43,1.54,1.39,true)
  for(const x of [-15.03,-9.41,-3.42,2.67,8.49,13.77]){
    millLight(rear,-x,4.53,1.69,1.39,true)
    if(x>0)millLight(rear,-x,1.74,1.59,1.29)
  }
  stack(f,18.48,8.43,-3.94,3,brick)
  millHouse()
  wheel(f)
  stocks(f)
  yards(ground)
}

// VCH Oxfordshire XIV, pp. 185–86 and fig. 64. The earlier domestic
// range meets the mill obliquely. Extend its two roof planes over
// the junction above, leaving the two adjoining window bays clear.
function millHouse(){
  const east=face(run(...old.from,...old.to),-8.64,5.78,-1.879)
  const p=old.point
  const outline=[p(-10.01,0),east.survey(9.41,3.05),east.survey(9.41,-3.05),p(-3.60,0)]
  const h=old.level+5.13-run(...outline[0],...outline[1]).datum
  const {front,right,rear}=quadRange(outline,{id:'crawley-mill/east-house',period:1904,base:-1.61,eaves:h,
    wall:stone,party:[3],source:'OS SP3311, VCH XIV p.185, POX0091306',inferred:'Roof valley, door and casements'})
  right.gable(0,h,-.094,.19,2.74,right.w,stone,pi/2)
  millLight(right,0,h-1.24,1.54,1.21,true)
  for(const x of [-4.85,.1,4.85]){
    millLight(front,x,h-1.23,1.49,1.19,true)
    if(x!==.1)millLight(front,x,1.68,1.4,1.22,true)
  }
  front.door({id:'yard',x:.1,width:1.03,height:2.09,sill:gradedSill(front,.1,1.03),kind:'boarded',paint:oak})
  for(const x of [-5.3,-.2,5.1])millLight(rear,x,h-1.19,1.47,1.29,true)
  stack(front,4.98,h+2.43,-3.05,2,brick)
}

// VCH XIV p.186 identifies the timber wheel and curved iron floats.
// Use the two banks of the mapped race to seat the shaft. The blade
// return, float count and enclosure dimensions remain estimates.
function wheel(f){
  const shaft=placed(f,11.11,-3.63,pi/2,20.99-old.level)
  axle(f,11.11,20.99-old.level,-3.63,.166,9.14,iron)
  for(const k of sides){
    const z=k*1.57
    shaft.box(0,-1.06,z,3.09,1.72,.54,stone)
    shaft.box(0,-.164,z,1.31,.17,.51,oak)
    shaft.cyl(0,0,z,.264,.264,.416,iron,12,0,pi/2)
    shaft.cyl(0,0,k*1.04,.248,.248,.276,iron,10,0,pi/2)
  }
  for(let i=0;i<18;i++){
    const a=i*pi/9,b=(i+1)*pi/9
    for(const k of sides){
      const z=k*1.04
      shaft.beam(Math.cos(a),Math.sin(a),z,Math.cos(b),Math.sin(b),z,.138,oak)
      if(i%3===0)shaft.beam(0,0,z,Math.cos(a),Math.sin(a),z,.117,oak)
    }
    shaft.box(1.071*Math.cos(a),1.071*Math.sin(a),0,.306,.033,2.4,iron,0,a+.21)
    shaft.box(1.25*Math.cos(a+.054),1.25*Math.sin(a+.054),0,.118,.034,2.4,iron,0,a+.71)
  }
}

// Local process analogue, Taunt POX0117036, Mill Street, 1898.
// A line of timber stocks below the whitewashed joists. Rear wheels
// lift the stocks in opposed pairs. The allocation of the bays here
// is inferred, as are the fulling troughs and landing for the bales.
function stocks(f){
  const z=-5.98
  axle(f,.09,2.45,z,.056,34.5,iron)
  for(const x of [-16,-10,-4,2,8,14]){
    f.box(x,2.666,z,.09,.424,.11,oak)
    axle(f,x,2.45,z,.096,.166,iron)
  }
  for(const x of [-13,-7,-1,5,11]){
    const trough=face(f,x,z)
    trough.box(0,.389,.26,2.65,.78,1.66,'#70513a')
    trough.box(0,.793,.26,2.48,.062,1.52,'#84867a')
    for(const k of sides){
      const u=k*.58
      trough.box(u,.862,.4,1.08,.117,.97,'#ede0bf')
      for(const edge of sides)trough.box(u+edge*.401,.917,.4,.038,.02,.97,'#79624d')
      trough.box(u,1.67,.128,.26,1.53,.28,oak,0,0,-.18)
      trough.box(u,1.017,.25,.724,.343,.534,'#9b7648')
      for(const y of [1.09,1.96])trough.box(u,y,.333-.18*(y-1),.318,.064,.091,iron)
      axle(trough,u,2.45,0,.133,.35,iron)
    }
    axle(trough,-1.29,2.45,0,.247,.151,'#774834')
    f.obstacle(x,z+.26,2.71,1.76)
  }
  trestle(f,15.37,-2.29,3.58,1.32,.88)
  blanket(f,15.37,.88,-2.29,2.66,1.13)
  f.obstacle(15.37,-2.29,3.58,1.32)
  hamper(f,12.44,-2.18,.46,.76)
  f.obstacle(12.44,-2.18,.93,.93)
  for(const x of [-10.43,-9.23])blanketBale(f,x,0,-1.24)
  f.obstacle(-9.83,-1.24,2.4,.97)
}

// Standalone ranges on the two factory plans. The shutter leaves
// and cart doors occupy actual cuts. Leave sheltered ends blank.
export function worksRange(id,ends,depth,eaves,rise,bays,{cover=tile,wall=stone,returns=sides,
  rear=true,stacks=[],source='OS SP3311 plot 107, Taunt POX0091306 (1900)',upper}={}){
  const [a,b,A,B]=ends
  const host=run(a,b,A,B)
  const low=Math.min(...sides.flatMap(k=>[0,-depth].map(z=>groundLevel(host,k*host.w/2,z))))
  const range=streetRange({id,period:1904,from:[a,b],to:[A,B],depth,wall,eaves,roof:{rise,cover},
    gableEnds:returns,gableBase:Math.min(-1.42,low-.31),source,
    inferred:'Use of individual ranges, roof height, stack, door and light positions'},host)
  const {front,rear:back}=range
  const room=eaves>4.74
  for(let i=0;i<bays.length;i++){
    const x=host.w*((i+.5)/bays.length-.5)
    const bay=bays[i],cart=bay==='D',w=cart?2.28:1.04
    if(cart||bay==='d'){
      const sill=gradedSill(front,x,w)
      front.door({id:'door-'+i,x,width:w,height:Math.min((cart?2.59:2.1),eaves-.33-sill),
        sill,kind:'boarded',paired:cart,paint:oak})
      front.box(x,sill-.132,.195,w+.24,.25,.415,ash)
    }else if(bay==='v'){
      front.aperture({x,width:1.68,base:1.05,top:2.36})
      front.box(x,1.705,-.134,1.68,1.31,.03,'#28241d')
      for(let j=0;j<9;j++)front.box(x,1.128+.145*j,-.013,1.67,.126,.028,oak,0,0,-.55)
    }else if(bay!=='-'){
      const w=bay==='s'?1.09:bay==='w'?1.52:1.24
      const y=Math.max(bay==='s'?1.64:1.53,gradedSill(front,x,w)+.96)
      front.opening({id:'work-'+i,x,y,width:w,height:bay==='s'?1.49:1.13,lights:bay==='w'?3:2,
        rows:bay==='s'?4:3,kind:bay==='s'?'sash':'casement',trim:paint})
      front.box(x,y+(bay==='s'?.839:.655),.03,w+.29,.17,.132,ash)
    }
    if(room&&bay!=='-'&&(!upper||upper.includes(i)))front.opening({id:'upper-'+i,x,y:eaves-.94,
      width:1.19,height:1.11,lights:2,rows:3,kind:'casement',trim:paint})
    if(rear&&bay!=='-'&&bay!=='v'&&i%2===0)
      back.opening({id:'back-'+i,x:-x,y:room?eaves-1.16:1.71,width:1.17,height:1.01,lights:2,rows:3,kind:'casement',trim:paint})
  }
  for(const k of returns)if(rise>1.68&&depth>4.1)
    range.ends[k].opening({id:'loft',x:0,y:eaves+.43,width:.78,height:.77,lights:2,rows:2,kind:'fixed',trim:paint})
  for(const x of stacks)stack(host,x,eaves+rise-.56,-depth/2,2,brick)
  return range
}

// POX0091306 and POX0115664 give the positions of the drying grounds.
// Taunt POX0117040 (Witney, c.1898): high rail, braced standards,
// perforated lower rails and groups of narrow stripes across the ends.
// Cloth lengths and loading are illustrative. Grade every bearing.
export function rack(a,b,A,B,webs=[]){
  const f=run(a,b,A,B),n=Math.round(f.w/3.13),step=f.w/n
  const post=i=>step*i-f.w/2
  const ground=Array.from({length:n+1},(_,i)=>groundLevel(f,post(i),0))
  for(let i=0;i<=n;i++){
    const x=post(i),y=ground[i]
    f.box(x,y+1.72,0,.127,4.25,.143,oak)
    if(i%3===0||i===n)f.beam(x,y-.05,-1.14,x,y+2.49,-.072,.106,'#8d7656')
    if(i===n)continue
    const dy=ground[i+1]-y,angle=Math.atan2(dy,step),span=Math.hypot(step,dy)
    const rail=(h,z,w,d,c)=>f.box(x+step/2,y+dy/2+h,z,span+.003,w,d,c,0,angle)
    for(const h of [.73,3.23,3.79])rail(h,0,.114,.111,'#8f7859')
    if(!webs.some(([start,end])=>i>=start&&i<end))continue
    rail(1.98,.088,2.51,.042,'#e9e1ce')
    for(const h of [.744,3.21])rail(h,.115,.051,.021,'#d6cbb6')
    if(webs.some(([,end])=>i+1===end)){
      for(const t of [.11,.178,.221,.264])
        f.box(x+step-t,y+dy*(1-t/step)+1.98,.092,t===.178?.036:.018,2.45,.056,{ornament:'#706b62'})
    }
  }
  f.obstacle(0,0,f.w,.17)
}

export function millGarden(a,b,A,B,count){
  const f=run(a,b,A,B)
  for(let i=0;i<count;i++){
    const d=i*1.69
    const line=[f.survey(-f.w/2,d),f.survey(f.w/2,d)]
    path(line,1.38,{colour:'#8c6e4e',height:0,priority:12})
    path(line,.94,{colour:i%3?'#627443':'#788747',height:.24,priority:13})
  }
}

function yards(ground){
  // Dry Lane frontage follows the west margin of the metalled
  // road. The two road ends are set back about 3 m from the plate
  // to keep the surveyed road and the separate wash-house clear.
  const work=(name,...args)=>worksRange('crawley-mill/'+name,...args)
  // Abutting workshops. At the back the OS shows two thin returns
  // with open ground between them. The brick shaft stands in the gap.
  const p=old.point
  work('west-return',[...p(-4.7,-27.6),...p(-4.7,-7.91)],3.13,3.61,1.51,'dwwD',{returns:[-1],rear:false})
  const wheelShop=work('wheel-shop',[...p(-15.72,-7.91),...p(-4.7,-7.91)],6.54,4.18,2.02,'---',{returns:[-1],rear:false})
  const gable=wheelShop.ends[-1]
  gable.door({id:'shop',width:1.78,height:2.23,sill:gradedSill(gable,0,1.78),kind:'boarded',paint:oak,paired:true})
  for(const x of [-2.06,2.06])millLight(gable,x,1.72,1.07,1.14,true)
  work('west-stores',[...p(-4.7,-28.45),...p(-14.15,-28.45)],3.45,3.31,1.58,'Dwd',{returns:[1]})
  work('tool-shed',[...p(-4.7,-19.53),...p(-14.71,-19.53)],4.03,3.18,1.9,'wwD',{returns:[1]})
  const flue=site(0,0,...p(-9.3,-22.2),-2.055)
  flue.box(0,1.17,0,2.37,4.61,2.37,brick)
  flue.obstacle(0,0,2.37,2.37)
  flue.cyl(0,10.08,0,.89,1.47,13.28,brick,4,0,0,pi/4)
  for(const y of [16.54,16.79])flue.box(0,y,0,1.53,.19,1.53,brick)
  industrialFlue(flue,16.927,.53,4,iron)
  // The 1892 stockroom projects just beyond the mill's back wall.
  // The double lines behind the detached bank range are unshaded
  // on SP3311. Carry an open pair of racks north to the water.
  work('north-stock',[...p(19.21,-12.35),...p(15.24,-12.35)],4.44,3.79,1.88,'d',{rear:false})
  work('north-bank',[-17163.18,-5252.05,-17149.32,-5260.45],10.34,4.16,2.06,'wDww',{rear:false})
  rack(-17172.95,-5276.07,-17165.54,-5263.91)
  rack(-17166.5,-5280.05,-17159.42,-5267.72)
  sluiceGate(run(-17174.14,-5235.92,-17169.69,-5227.31),{water:21.6,span:8.22,bank:.72})

  // Detached wooden bleaching sheds on the south side of the yard.
  // POX0091306 places the low gables behind the screen of tenters.
  const boarding=material('wood','#887357')
  const shed=work('bleach',[-17139.64,-5208.56,-17087.53,-5177.18],3.35,3.81,1.91,'DvvwDvvvvwDw',
    {wall:boarding,cover:slate,rear:false})
  // Braced vertical boarding facing the drive, with the shutters
  // closed on this side. Two doors open onto the north yard.
  for(let i=0;i<=12;i++){
    const x=(i/12-.5)*(shed.rear.w-.15)
    shed.rear.box(x,1.83,.055,.159,3.69,.161,'#645745')
    if(i%4===2)shed.rear.beam(x,.22,.067,x+4.71,3.57,.067,.124,oak)
  }
  for(const x of [-.375,.291]){
    const u=x*shed.rear.w
    shed.rear.door({id:'loading-'+x,x:u,width:1.88,height:2.41,sill:gradedSill(shed.rear,u,1.88),kind:'boarded',paired:true,paint:oak})
  }
  work('south',[-17170.66,-5194.38,-17145.07,-5204.56],3.9,3.96,1.92,'wDwwD',{wall:boarding})
  work('south-lodge',[-17165.27,-5190.73,-17156.44,-5194.24],4.41,3.21,1.64,'dw',{rear:false})
  work('south-west',[-17147.59,-5188.42,-17132.22,-5195.68],8.41,4.15,2.45,'DvwD',{cover:slate})
  work('south-east',[-17131.27,-5170.39,-17115.06,-5178.08],20.03,4.47,2.84,'DwwD',{cover:slate})
  work('apron',[-17124.76,-5167.14,-17117.57,-5170.55],4.58,3.06,1.33,'Dw',{cover:slate,rear:false})
  work('east-shed',[-17097.53,-5204.92,-17074.34,-5197.39],4.11,3.14,1.38,'DvvvwD',{wall:boarding})
  work('yard-cottage',[-17118.58,-5209.56,-17112.46,-5207.56],9.56,5.19,2.77,'dc',{stacks:[-2.35]})
  work('dry-lane-north',[-17076.35,-5227.09,-17064.19,-5224.43],4.9,5.18,2.18,'ccdc',{stacks:[-5.47,5.47]})
  work('dry-lane-south',[-17077.64,-5215.74,-17067.35,-5213.02],5.68,5.09,2.23,'cdc',{stacks:[4.16]})
  work('wash-house',[-17071.67,-5223.44,-17064.82,-5221.96],2.28,2.89,1.34,'dw',{rear:false})
  work('114-west',[-17070.6,-5168.03,-17076.3,-5152.57],5.24,3.69,1.84,'DwD')
  work('114-east',[-17063.1,-5166.3,-17068.7,-5150.8],5.43,3.47,1.91,'wDw')

  parcel([[-17184,-5215],[-17152,-5231],[-17135,-5219],[-17112,-5237],
    [-17109,-5210],[-17146,-5193],[-17171,-5189]],gravel)
  parcel([[-17111,-5234],[-17068,-5233],[-17078,-5195],[-17114,-5208]],lawn)
  parcel([[-17132,-5246],[-17072,-5268],[-17058,-5247],[-17112,-5240]],pasture)
  path([[-17057,-5235],[-17059,-5240],[-17087,-5238],[-17114.8,-5237.1],
    [-17114.4,-5225.32],[-17124,-5223.62],old.point(-15.38,4.85)],3.41)
  path([[-17114.8,-5237.1],[-17118,-5241],[-17128,-5241.65],old.point(2.13,4.25)],2.78)
  path([[-17126,-5207],[-17125,-5220],[-17124,-5223.62]],2.35)
  path([[-17142,-5215],[-17163,-5213],[-17186,-5201]],1.59,clay)
  path([[-17075,-5236.7],[-17078.12,-5221.82],[-17081.97,-5206.56]],1.4,clay)
  millGarden(-17092,-5226,-17083,-5223.7,5)
  millGarden(-17106,-5219,-17097,-5216.5,4)
  rack(-17128,-5245,-17078,-5262,[[1,4],[9,14]])
  rack(-17109,-5233,-17079,-5232,[[1,7]])
  rack(-17110,-5229,-17095,-5228,[])
  rack(-17106,-5204,-17081,-5195.15,[[2,6]])
  handtruck(-17120,-5218.91,.53)
  handtruck(-17110,-5185.57,.59)
  palings(-17108,-5224,-17108,-5211.34)
  palings(-17108,-5211.34,-17098,-5208.89)
  palings(-17093,-5225,-17095,-5214.6)
  if(ground)for(const p of [[-17081,-5214,13],[-17069,-5246,7],[-17189,-5243,9],[-17185,-5187,7],[-17187,-5181,8],
    [-17171,-5294,12],[-17125,-5290,8],[-17112,-5284,10],[-17070,-5294,9],[-17058,-5288,12]])
    broadleaf(ground,...p)
}

// Mill Street POX0117058 (1898) for the compact roped bales. Short
// two-wheeled yard truck and the loads left on it are inferred.
export function handtruck(a,b,bearing){
  const f=site(0,0,a,b,bearing)
  f.cyl(0,.42,0,.049,.049,1.84,iron,8,0,pi/2)
  for(const k of sides){
    spokedWheel(f,{x:0,y:.42,z:k*.837,radius:.42})
    f.box(.64,.543,k*.512,3.39,.114,.105,oak)
    f.box(.81,.252,k*.512,.079,.524,.088,iron)
  }
  f.box(0,.659,0,2.44,.118,1.35,'#85684c')
  for(const x of [-.59,.59])blanketBale(f,x,.72,0)
  f.obstacle(.63,0,3.41,1.78)
}

// Short internal garden divisions. Survey lines give the layout,
// not the fence species or the particular beds.
export function palings(a,b,A,B){
  const f=run(a,b,A,B),n=Math.ceil(f.w/2.33)
  let x=-f.w/2,y=groundLevel(f,x,0)
  for(let i=0;i<=n;i++){
    const u=(i/n-.5)*f.w,v=groundLevel(f,u,0)
    f.box(u,v+.468,0,.116,1.166,.12,oak)
    if(i)for(const h of [.35,.838])f.beam(x,y+h,0,u,v+h,0,.094,'#8a755a')
    x=u
    y=v
  }
  f.obstacle(0,0,f.w,.14)
}
