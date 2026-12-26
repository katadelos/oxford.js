import {bank as gardenOrigin,garden,gardenTop} from './worcesterLevels.js'
import {Color} from 'three'
import {loft} from '../architecture/geometry/surfaces.js'
import {traceryWindow} from '../architecture/gothic/tracery.js'
import {blindPanel} from '../architecture/gothic/orders.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {portals} from '../architecture/portal.js'
import {placed} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,groundLevel,gradedSill,passage,pi,sides,stack} from '../architecture/range.js'
import {gableFace} from '../architecture/gable.js'
import {dormer} from '../architecture/roofs/assembly.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'

// Worcester 1909. VCH Oxford III, Worcester College plan (10.5 px/m,
// gate at 831,412), checked against north.webp and EA DSM. The six
// chambers are not six equal houses. Read the four separating walls,
// the passage by the old kitchen and the two short stairs independently.
const wheatley=material('rubble','#ac9d83'),freestone=material('weatheredAshlar','#caba9c')
const slate=material('tile','#7f786b'),oak=material('wood','#493928'),lead='#5c5a54'
const ashlar=material('weatheredAshlar','#b3a58c'),paint=material('paint','#e6deca')
const source='VCH Oxford III, Worcester College plan. HE 1046604. Picture Oxon POX0100965 (c.1880), POX0089575 (1880), POX0076370 (1890–1900).'
const inferred='EA ridge breaks and plan bays. Obscured rear lights, stack sections and individual sill heights estimated.'
const prefix='worcester-college/'

// Plane through the outer leaves. Keep the masonry of each house at
// one level even though the thresholds climb towards Worcester Street.
function house(p,id,x,z,yaw,w,d,h,rise,{through,attics=[],next,level=groundLevel(p,x,z),cover=slate}={}){
  const s=placed(p,x,z,yaw,level),base=-1.7
  const model=building(s,{id:prefix+id,period:1909,width:w,depth:d,eaves:h,
    wall:id.startsWith('camerae/')?ashlar:wheatley,roof:{rise,cover},
    source,inferred,joins:next?[{to:prefix+next,straight:true}]:undefined})
  const [axis,span,head]=through??[0,0,0]
  const core=d-2*facingDepth
  for(const k of sides){
    const width=(w-span)/2-k*axis,u=k*(w-width)/2
    s.box(u-k*facingDepth/2,(h+base)/2,-d/2,width-facingDepth,h-base,core,wheatley)
    s.block(u,-d/2,width,d)
  }
  if(through){
    s.box(axis,(h+head)/2,-d/2,span,h-head,core,wheatley)
    model.part('through',{kind:'passage',x:axis,width:span,y:head/2,height:head})
  }
  const [front,rear]=[s,face(s,0,-d,pi)].map((plane,i)=>{
    const f=model.elevation(i?'rear':'front',plane,{base,skin:true,...(i?{wall:wheatley}:{})})
    if(through){
      const u=i?-axis:axis
      f.aperture({x:u,width:span,base,top:head})
      f.box(u,head+.09,.019,span+.42,.18,.19,freestone)
      for(const k of sides)f.box(u+k*(span/2+.075),(head+base)/2,.017,.15,head-base,.17,freestone)
    }
    f.box(0,h-.075,.055,w,.135,.18,lead)
    return f
  })
  const [left,right]=sides.map(k=>{
    const end=face(s,k*w/2,-d/2,k*pi/2)
    gableFace(end,{width:d,base,eaves:h,rise,wall:wheatley})
    return model.elevation(k<0?'left-gable':'right-gable',end,{width:d,base,top:h+rise})
  })
  const openings=[],pitch=rise*2/d
  for(const [i,[side,u,width,lift,peak,setback]] of attics.entries()){
    const f=side===1?front:rear,y=h+pitch*setback
    const cut=dormer(f,{x:u,z:-setback,y,pitch,opening:width,lift,rise:peak,headRise:0})
    if(side===-1)cut.plan=cut.plan.map(([a,b])=>[-a,-d-b])
    openings.push(cut)
    f.part('dormer-'+i,{kind:'dormer',x:u,y:y+lift/2,z:-setback,width,height:lift,rise:peak})
    if(side===-1)barge(face(f,u,-setback),width,y+lift,peak)
  }
  roofPlanes(s,{wings:[{width:w,depth:d+.24,z:-d/2,y:h-.12*pitch,rise:rise+.12*pitch}],
    colour:cover,thickness:.105,openings})
  return {s,front,rear,left,right}
}

// POX0076370: pierced bargeboards and a pendant on the western gable.
// Two edges with a row of open triangles between, not a painted pattern.
function barge(f,width,y,rise){
  const a=width/2,n=Math.max(3,Math.round(a/.36))
  for(const k of sides){
    const point=(i,h)=>[k*a*i/n,y+rise*(1-i/n)+h,.148]
    f.beam(k*a,y-.083,.044,0,y+rise-.083,.044,.164,oak)
    for(const h of [-.21,.025])f.beam(...point(0,h),...point(n,h),.073,freestone)
    for(let j=0;j<n;j++){
      f.beam(...point(j,.025),...point(j+.5,-.21),.046,freestone)
      f.beam(...point(j+.5,-.21),...point(j+1,.025),.046,freestone)
    }
  }
  f.cyl(0,y+rise-.31,.144,.052,.039,.82,freestone,8)
  f.ball(0,y+rise-.72,.144,.076,.123,.076,freestone)
}
function light(f,id,x,y,width,height,lights=2,kind='square'){
  f.opening({id,x,y,width,height,lights,kind,bars:kind==='square'&&height>1.8?1:0,
    rows:height>1.8?5:4,trim:kind==='sash'?paint:freestone,sill:freestone})
}
function cloisterDoor(f,id,x,shield=false){
  const sill=gradedSill(f,x,1.1),head=sill+2.09
  // Cut the outer dress separately from the boarded leaf. The low
  // arch meets a square label with two intact stone spandrels.
  const base=sill-.075,top=head+.11
  const cut=d=>openingContour({sill:base,head:head-d,rise:.263,width:1.166-2*d,pointed:true})
  f.cut(x,(top+base)/2,1.42,top-base)
  const stone=new Color(freestone.tint)
  wallOpening(face(f,x,.096),{width:1.42,base,top,depth:.151,front:stone,lining:stone,
    layers:[{depth:0,cut:cut(0)},{depth:.053,cut:cut(.058)},{depth:.081,cut:cut(.049)},
      {depth:.113,cut:cut(.097)},{depth:.151,cut:cut(.097)}]})
  f.door({id,x,z:-.113,height:2.09,width:1.08,sill,kind:'boarded',paint:oak,trim:oak})
  for(const k of sides)f.box(x+k*.67,head-.035,.082,.095,.38,.201,freestone)
  f.box(x,head+.15,.073,1.51,.116,.237,freestone)
  if(shield){
    loft(f,stone,[-.015,.128].map(z=>[[-.21,.725],[.21,.725],[.19,.421],[0,.292],[-.19,.421]]
      .map(([u,y])=>[x+u,head+y,z])),{smooth:false,caps:true})
    if(id==='eleven'){
      // Plain cross. VCH cautions against attributing the coat to
      // Canterbury on this evidence alone. No tinctures assumed.
      f.box(x,head+.556,.136,.38,.062,.038,freestone)
      f.box(x,head+.522,.138,.062,.385,.04,freestone)
    }
  }
}
function strings(f,height){
  f.course({y:height,z:.04,height:.127,depth:.177,material:freestone})
  f.course({y:height+.088,z:.022,height:.053,depth:.114,material:freestone})
}
function western(p){
  const level=groundLevel(p,gardenOrigin[0]+5,gardenOrigin[1]),lawn=gardenTop
  const {s,front,rear,right}=house(p,'camerae/west',-43.5,20.5,pi,13,8.8,6.58,4.19,
    {level,attics:[[-1,-3.75,2.15,1.53,1.13,.58],[-1,.43,1.39,1.05,.79,.87],[-1,3.55,2.3,1.48,1.15,.51]]})
  strings(front,3.24)
  // Nos 7 & 8. One niche with flanking shields, then a second
  // entrance close beside it. No. 8: only the lower tracery survives.
  cloisterDoor(front,'pershore',1.91)
  blindPanel(placed(front,1.91,0,0,2.52),{width:.46,height:.56,rise:.24,stone:freestone})
  for(const k of sides){
    front.box(1.91+k*.449,2.81,.067,.292,.263,.153,freestone)
    front.box(1.91+k*.449,2.68,.067,.187,.187,.149,freestone,0,pi/4)
  }
  cloisterDoor(front,'eight',-.41)
  light(front,'pershore-west',4.83,1.79,1.5,1.69)
  for(const u of [1.83,4.83])light(front,'pershore-upper-'+u,u,4.84,1.42,1.59,3,'casement')
  light(front,'eight-upper',-.43,4.89,1.27,1.63)
  const x=-3.62
  traceryWindow(front,{id:'eight-lower',x,sill:.85,width:1.91,height:1.94,rise:.123,jamb:.085,
    design:{lights:Array(3).fill({rise:.38,cusps:5})},stone:freestone.tint,pitch:.162})
  light(front,'eight-east',x,4.89,1.91,1.96,3,'casement')
  for(const k of sides)front.box(x+k*1.09,3.37,.083,.132,5.45,.206,freestone)
  for(const u of [-.62,0,.62])blindPanel(placed(front,x+u,.09,0,2.965),
    {width:.604,height:.715,rise:.303,stone:freestone})
  for(const [i,u] of [-4.56,-.51,3.9].entries()){
    light(rear,'garden-'+i,u,1.61,1.44,1.69)
    light(rear,'sash-'+i,u,4.74,1.38,2.39,3,'sash')
  }
  stack(s,2.94,10.91,-4.4,3,freestone)
  barge(right,8.8,6.58,4.19)
  light(right,'attic',0,7.63,1.16,1.31)
  right.door({id:'garden-door',height:2.34,sill:lawn,width:1.16,paint:oak,trim:freestone,kind:'glazed'})
  for(const k of sides)light(right,'side-'+k,k*2.03,4.77,1.31,1.97)

  // HE 1000465: the central upper door opens straight onto the bank.
  // OS marks the covered way down its eastern edge. Vault profile inferred.
  const bank=placed(p,...gardenOrigin,pi,level)
  const model=building(bank,{id:prefix+'hanging-garden',width:10,depth:8.8,eaves:lawn,wall:wheatley,
    period:1909,source:'HE 1000465, OS north sheet',inferred:'Vault section, parapet, planting and stair pitch.'})
  const way=face(bank,-2,0)
  way.w=6
  passage(way,8.8,3.08,1.18,1.98,.72,wheatley.tint)
  model.part('garden-passage',{kind:'passage',x:-2,z:-4.4,depth:8.8,width:2.36,y:1.35,height:2.7,spring:1.98,rise:.72})
  bank.box(3,.89,-4.4,4,4.38,8.8,wheatley)
  bank.block(3,-4.4,4,8.8)
  bank.box(0,3.16,-4.4,10,.16,8.8,freestone)
  bank.box(0,3.28,-4.4,10,.08,8.8,'#76814c')
  for(const z of [0,-8.8]){
    bank.box(0,3.55,z,10,.74,.35,wheatley)
    bank.box(0,3.95,z,10,.116,.437,freestone)
  }
  const {x:axis,z,edge}=garden,w=edge(0)*2
  model.part('garden-stair',{kind:'stair',x:axis,z:garden.station(.5),width:w,depth:-garden.run,
    y:lawn/2,height:lawn})
  bank.box(axis,lawn-2.27,z/2,w,4.54,-z,wheatley)
  bank.block(axis,z/2,w,-z)
  const bottom=groundLevel(bank,axis,garden.station(1))
  garden.masonry(bank,lawn,bottom,{base:bottom-.72,wall:wheatley,stone:freestone,thickness:.073})
  // Keep street walkers out of the substructure. The upper route
  // follows the actual tread levels and returns across the landing.
  garden.obstacle(bank)
}
// VCH Oxford III, Worcester College, nos. 9–12. From the court the
// west is on the right. The western pair and the Malmesbury entry
// occupy quite different widths. Only two north dormers in POX0100965.
function chambers(p){
  const nine=house(p,'camerae/nine',-33,20.5,pi,8,6.84,6.16,3.86,
    {next:'camerae/west',attics:[[-1,-1.98,1.79,1.29,.96,.48],[-1,1.87,1.74,1.34,.96,.48]]})
  cloisterDoor(nine.front,'nine',0)
  for(const k of sides){
    const f=nine.front,x=k*2.26
    f.part('bay-'+k,{kind:'bay',x,y:3,width:2.16,height:6,projection:.37})
    const bay=facetedBay(f,face(f,x,0),{id:'bay-'+k,base:-.79,top:6.09,wall:freestone,
      plan:[[-1.08,0],[-.923,.37],[.923,.37],[1.08,0]],front:1})
    light(bay.front,'lower',0,1.75,1.37,1.55)
    light(bay.front,'upper',0,4.73,1.35,1.53,3,'casement')
    strings(bay.front,3.02)
    f.box(x,6.09,.175,2.28,.12,.54,lead)
    f.obstacle(x,.176,2.08,.35)
    for(const y of [1.66,4.77])light(nine.rear,'back-'+k+'-'+y,k*2.04,y,k<0?1.47:.69,1.54,k<0?2:1)
  }
  const ten=house(p,'camerae/ten',-25,20.5,pi,8,6.84,6.35,3.68,
    {next:'camerae/nine',attics:[[1,-1.98,1.57,1.25,.52,.96],[1,1.66,1.58,1.25,.52,.96],
      [-1,-2,2,1.48,1.11,.47],[-1,2.14,1.6,1.32,1,.47]]})
  strings(ten.front,3.14)
  // VCH records removal of the Glastonbury stone from New Kitchen
  // without a year. Leave the later installation over No.10 uncertain.
  cloisterDoor(ten.front,'ten',-2)
  light(ten.front,'east',-2,4.91,.72,1.48,1)
  light(ten.front,'west',1.91,1.73,1.56,1.71)
  for(const x of [.47,2.71])light(ten.front,'upper-'+x,x,4.87,1.22,1.51,2,'casement')
  for(const y of [1.64,4.79]){
    light(ten.rear,'wide-'+y,-2.17,y,1.71,1.86,3,'sash')
    for(const x of [1.51,2.91])light(ten.rear,'single-'+x+'-'+y,x,y,.69,1.53,1)
  }
  stack(ten.s,.07,9.46,-5.38,2,freestone)
  const eleven=house(p,'camerae/eleven',-17.02,20.5,pi,7.96,6.84,6.72,3.72,
    {next:'camerae/ten',attics:[[-1,-1.33,1.78,1.41,1,.63]]})
  cloisterDoor(eleven.front,'eleven',0,true)
  strings(eleven.front,3.27)
  for(const k of sides)for(const y of [1.79,5.02])light(eleven.front,'pair-'+k+'-'+y,k*2.43,y,1.39,1.62)
  blocked(eleven.front,'stair',0,4.97,.64,1.39)
  light(eleven.rear,'upper-west',-2.35,5.02,1.44,1.56)
  light(eleven.rear,'small-west',-2.35,1.7,1.27,1.57)
  const twelve=house(p,'camerae/malmesbury',-9.12,20.5,pi,7.84,6.84,6.89,3.73,
    {next:'camerae/eleven',through:[2.84,1.72,2.64]})
  portals({stone:freestone.tint,trim:'#dbcba8'})(twelve.front,
    {id:'malmesbury-door',x:2.84,width:1.72,height:2.64,spring:2.16,depth:6.84})
  twelve.front.box(2.84,3.25,.104,.406,.38,.224,freestone)
  for(const x of [-2.35,.44]){
    light(twelve.front,'lower-'+x,x,1.77,1.37,1.57)
    light(twelve.front,'upper-'+x,x,5.07,1.37,1.57,3,'casement')
  }
  light(twelve.left,'east',-.48,4.98,.71,1.62,1)
  stack(twelve.s,-3.16,10.78,-3.48,3,freestone)
}
function blocked(f,id,x,y,w,h){
  f.part(id,{kind:'blocked',x,y,width:w,height:h})
  for(const k of sides){
    f.box(x+k*(w/2+.051),y,.016,.102,h,.108,freestone)
    f.box(x,y+k*(h/2+.054),.024,w+.37,.108,.155,freestone)
  }
}
export function worcesterCamerae(p){
  western(p)
  chambers(p)
  pump(p)
  kitchens(p)
}

function cinquefoil(f,x,sill){
  traceryWindow(f,{id:'cinquefoil',x,sill,width:.796,height:1.63,rise:.231,jamb:.083,
    design:{rise:.373,cusps:5},stone:freestone.tint,pitch:.15})
}
function pump(p){
  // VCH Bury (d) and Glastonbury: former public entrance filled in
  // before Loggan. Only two first-floor street apertures remained open.
  // The 1824 top floor carries markedly shorter sashes under close eaves.
  // Street widths reduced to meet Worcester Street's surveyed west kerb.
  const level=groundLevel(p,11.8,24),h=9.14
  const e=house(p,'pump/east',11.8,24.65,-pi/2,13.3,4.98,h,1.88,{level})
  for(const x of [-4.93,-1.67,2,4.99]){
    light(e.front,'attic-'+x,x,7.84,1.15,1.87,3,'sash')
    light(e.rear,'top-'+x,-x,7.84,1.08,1.78,3,'sash')
  }
  for(const x of [-4.93,-1.67,1.84,4.21]){
    blocked(e.rear,'filled-'+x,-x,1.96,1.27,1.46)
    if(x===-1.67||x===1.84)light(e.rear,'chamber-'+x,-x,4.69,1.28,1.95,3,'sash')
    else blocked(e.rear,'blocked-'+x,-x,4.69,1.25,1.93)
  }
  for(const f of [e.front,e.rear])f.box(0,4.48,.013,.116,9.3,.105,freestone)
  blocked(e.rear,'stair',3.19,4.17,.46,.86)
  cloisterDoor(e.front,'bury',-4.93,true)
  cinquefoil(e.front,-4.93,3.88)
  light(e.front,'bury-upper',-1.67,4.66,1.48,1.92)
  for(const x of [-1.67,1.84,4.21])light(e.front,'lower-'+x,x,1.57,1.1,1.87,3,'sash')
  light(e.front,'high-sash',4.21,4.56,1.31,2.41,3,'sash')
  stack(e.s,-.21,11.32,-2.73,3,freestone)

  // Oblique frontage, one in eight. The covered passage bends east
  // immediately behind staircase 13 to emerge in the 1844 service court.
  const yaw=pi-Math.atan(.12),w=Math.hypot(16.25,1.95)
  const south=house(p,'pump/south',3.675,30.325,yaw,w,6.67,h,2.41,{level,through:[-1.31,1.97,2.55]})
  for(const [i,x] of [-5.49,-1.31,2.37,5.87].entries()){
    light(south.front,'top-'+i,x,7.91,1.17,1.78,3,'sash')
    light(south.front,'upper-'+i,x,4.51,i===3?1.35:1.03,2.11,i===3?2:3,i===3?'square':'sash')
    if(i!==1)light(south.front,'lower-'+i,x,1.55,1.15,1.8,3,'sash')
    if(i<=1)light(south.rear,'court-top-'+i,-x,7.75,1.23,1.82,3,'sash')
  }
  light(south.rear,'kitchen-yard',4.27,1.62,1.36,1.53)
  light(south.rear,'tudor',6.42,1.67,1.17,1.43)
  blocked(south.rear,'tudor-closed',7.37,1.67,.49,1.43)
  for(const x of [-2.94,-5.51])stack(south.s,x,11.32,-5.57,2,freestone)
  // The last short stretch behind the diagonal door turns with the road.
  const corner=house(p,'pump/return',13.48,37.92,0,3.36,6.62,h,1.8,{level})
  // The two skew returns leave wedges, widening in opposite
  // directions. Close them on the vertical jambs, clear of the lights.
  for(const points of [
    [[-5.2,29.3],[-4.45,29.35],[-5.245,35.973]],
    [[11.8,31.3],[11.8,37.92],[11.005,37.923]]]){
    loft(p,new Color(wheatley.tint),[-1.3,h+.01].map(y=>points.map(([x,z])=>[x,y+level,z])),
      {caps:true,smooth:false,range:1600})
  }
  // The face along the passage is shared with the south range.
  light(corner.front,'yard-sash',0,4.7,1.16,1.97,3,'sash')
  light(corner.front,'yard-upper',0,7.78,1.18,1.8,3,'sash')
  blocked(corner.right,'former',0,4.68,1.23,1.9)
  light(corner.right,'upper',0,7.78,1.11,1.88,3,'sash')

  // Pump Quad with Diagonal Medieval Door (VCH reproduction at Aston
  // Rowant). The doorway cuts across the corner but the smaller opening
  // retreats up the stone weathering and the top sash returns to the wall.
  const jamb=placed(p,10.96,30.35,-3*pi/4,level)
  const entry=e.front.elevation('diagonal',jamb,{width:2.43,top:2.83,base:-1.1,skin:true})
  cloisterDoor(entry,'diagonal',0)
  jamb.obstacle(0,-.29,2.14,.57)
  const high=e.front.elevation('corner-light',face(jamb,0,-.52),{width:1.39,base:3.35,top:5.76,skin:true})
  cinquefoil(high,0,3.68)
  for(let i=0;i<6;i++)jamb.box(0,2.875+i*.09,-.46-i*.04,2.54-i*.19,.101,1.04-i*.152,slate,0,0,.096)
  high.box(0,5.81,.01,1.49,.168,.334,freestone)
}

function kitchens(p){
  // Behind No.12 the old buttery link stops short of the western jamb.
  // The north face of the Old Kitchen forms the outside of the dog-leg.
  const link=house(p,'buttery',-5.2,28.32,pi/2,1.96,5.86,6.89,1.03)
  light(link.front,'pantry',0,1.6,.77,1.36,1)
  for(const x of [-.44,.44])light(link.front,'upper-'+x,x,4.71,.51,1.19,1)
  const old=house(p,'old-kitchen',-11.85,36.02,0,13.3,6.72,8.15,3.04)
  for(const x of [-5.11,-2.43,1.15,4.66]){
    light(old.front,'rooms-'+x,x,5.35,1.31,2.03,3,'sash')
    if(x<0)light(old.front,'ground-'+x,x,1.97,1.28,1.73)
  }
  for(const x of [-.52,2.43,5.29]){
    light(old.rear,'passage-'+x,x,5.23,1.17,1.97,3,'sash')
    if(x>0)light(old.rear,'lower-'+x,x,1.75,1.09,1.58)
  }
  for(const k of sides)light(old.left,'west-'+k,1.94*k,5.21,1.17,2.04,3,'sash')
  stack(old.s,-5.51,11.18,-3.36,3,freestone)
  old.s.box(-6.93,3.82,-3.31,.57,9.28,3.74,wheatley)
  old.s.block(-6.93,-3.31,.57,3.74)

  // Teague & Ford, Oxoniensia 81 (2016), pp. 196–7. Wheatley rubble
  // with dressed quoins, brick fireplaces south, larder then scullery
  // east. Leave the service yard and gate ramp clear of the 1939 bunker.
  const k=house(p,'kitchen-1844',-1.68,45.24,0,7.04,9.22,7.98,2.86)
  for(const x of [-2.39,2.39]){
    light(k.front,'upper-'+x,x,5.46,1.18,1.95,3,'sash')
    light(k.front,'kitchen-'+x,x,2.28,1.22,2.34,3,'sash')
    k.front.box(x*1.41,3.94,.012,.293,8.12,.122,freestone)
  }
  for(const x of [-3,0,3]){
    light(k.left,'garden-'+x,x,5.33,1.31,1.95,3,'sash')
    light(k.left,'cook-'+x,x,2.07,1.24,1.96,3,'sash')
  }
  stack(k.s,0,10.49,-1.49,4,material('brick','#945d48'))
  const l=house(p,'scullery',6.67,45.71,pi/2,13.26,4.83,7.41,2.52)
  for(const x of [-4.84,-1.54,1.55,4.83]){
    light(l.front,'rooms-'+x,x,5.19,1.18,1.82,3,'sash')
    if(x===1.55)l.front.door({id:'yard',x,width:1.21,sill:gradedSill(l.front,x,1.21),height:2.13,kind:'boarded',paint:oak})
    else light(l.front,'lower-'+x,x,1.87,1.11,1.61,3,'sash')
  }
  for(const x of [-1.51,-4.84])light(l.rear,'west-'+x,x,5.19,1.19,1.82,3,'sash')
  for(const y of [1.86,5.37])light(l.left,'south-'+y,0,y,1.39,1.71,3,'sash')
  stack(l.s,-4.85,10.12,-2.4,2,freestone)

  // Wall 643 on the south side of Kitchen Quad. Keep the opening
  // onto the rising pavement between the two lengths of street wall.
  function wall(a,b,x,z){
    const f=face(p,(a+x)/2,(b+z)/2,Math.atan2(b-z,x-a)),span=Math.hypot(x-a,z-b)
    const y=groundLevel(f,0,0)+2.47
    f.box(0,y-1.91,0,span,3.82,.46,wheatley)
    f.obstacle(0,0,span,.46)
    f.box(0,y,0,span+.095,.139,.57,freestone)
  }
  wall(14.84,37.92,11.91,44.12)
  wall(10.97,46.72,9.36,51.11)
  wall(9.36,51.11,6.67,50.88)
  for(const [x,z] of [[11.91,44.12],[10.97,46.72]]){
    const y=groundLevel(p,x,z)
    p.box(x,y+1.08,z,.68,3.44,.68,freestone,-.35)
    p.box(x,y+2.84,z,.83,.176,.83,freestone,-.35)
    p.obstacle(x,z,.68,.68,-.35)
  }
}
