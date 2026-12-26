import {diamondQuarries} from '../../architecture/craft/leaded.js'
import {building} from '../../architecture/building.js'
import {facingDepth} from '../../core/facade.js'
import {streetRange,projection} from '../../architecture/stoneRange.js'
import {throughRange} from '../../architecture/passage.js'
import {hip} from '../../architecture/hipped.js'
import {material} from '../../architecture/materials.js'
import {run,face,pitch,stack,sides,pi,slate,brick,oak,trim,iron,gradedSill} from '../../architecture/range.js'
import {parcel,path,gravel,lawn} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

// OS SP3510SE: junction with Mill Street to the strip courts south
// of Millin's Yard, c.1912–13. Retain the street bends on the plate.
// Modern EA 1 m DSM/DTM for changes of ridge and BLB for surviving
// openings. The 1915 flood views POX0069737/39 are farther south.
const rubble=material('rubble','#bdaf94'),wash=material('render','#e2dbca')
const pale=material('paint','#ece5d2'),stoneSlate='#7a7162',green='#2d473c'
const inferred='Party lines, early shop glazing, colours, yard openings and outbuilding heights estimated.'
function plot(id,from,to,depth,eaves,rise,source,wall=rubble,cover=stoneSlate){
  return {id:'witney-high/'+id,period:1905,from,to,depth,eaves,source,inferred,wall,roof:{rise,cover}}
}
function light(f,id,x,y,width,height,lights=2,rows=4,kind='sash'){
  f.opening({id,x,y,width,height,lights,rows,kind,bars:0,trim:pale})
}
function hood(f,x,width,y){
  f.box(x,y,.19,width,.122,.61,trim)
  f.box(x,y+.083,.19,width+.092,.054,.67,slate)
  for(const k of sides)f.beam(x+k*(width/2-.19),y-.35,.074,x+k*(width/2-.19),y-.061,.41,.087,trim)
}

// NHLE 1213161, BLB 116600. The open pediment, two-pane sashes
// and paired flues distinguish No.107. No.105 has a separate slate
// roof. Omit both later shop fronts. POX0069768 (c.1964) shows five
// casements inconsistent with this elevation and has not been used.
function millCorner(){
  const record='NHLE 1213161, BLB 116600'
  const {front:f,rear,ends}=streetRange({...plot('107',[-15259.1,-3662],[-15261.58,-3673],
    6.62,5.29,2.94,record,wash,slate),gableEnds:[1]})
  const x=-.41
  f.door({id:'hall',x,width:1.13,height:2.19,fanlight:'square',fanHeight:.36,paint:green})
  for(const k of sides){
    f.beam(x+k*.97,2.73,.284,x,3.11,.284,.142,trim)
    f.beam(x+k*.97,2.81,.286,x,3.19,.286,.074,stoneSlate)
    f.box(x+k*.726,2.69,.202,.41,.13,.51,trim)
    f.beam(x+k*.729,2.27,.082,x+k*.729,2.68,.389,.126,trim)
    f.cyl(k*(f.w/2-.138),2.61,.078,.048,.052,5.26,iron,8)
  }
  for(const u of [-4.12,x,3.47]){
    light(f,'upper-'+u,u,3.96,1.14,1.59,1,2)
    if(u!==x)light(f,'ground-'+u,u,1.54,1.15,1.54,1,2)
    light(rear,'back-'+u,-u,3.92,1.13,1.42,2,3,'casement')
  }
  f.course({y:.19,z:.022,height:.38,depth:.09,material:'#aaa28f'})
  rear.door({id:'back-hall',x:-x,width:1.11,height:2.08,kind:'boarded',paint:oak,
    sill:gradedSill(rear,-x,1.11,.118)})
  light(rear,'ground-room',3.37,1.56,1.31,1.44,2,3,'casement')
  const end=ends[1]
  light(end,'return',-.97,3.92,.97,1.33,2,3,'casement')
  end.box(0,.19,.022,end.w,.38,.09,'#aaa28f')
  stack(f,-4.94,7.92,-3.31,2,brick)
  stack(f,1.71,7.98,-3.31,2,rubble)
  f.box(1.71,9.05,-3.31,.95,.66,.74,brick)

  const small=streetRange(plot('105',[-15258.49,-3657.72],[-15259.1,-3662],
    6.97,5.23,2.07,record,rubble,slate))
  small.front.door({id:'house',x:-1.24,width:.98,height:2.14,paint:oak})
  light(small.front,'ground',.68,1.53,1.52,1.62,3,4)
  for(const u of [-1.13,.86])light(small.front,'upper-'+u,u,4.07,1.06,1.43,2,2)
  light(small.rear,'yard',.25,3.93,1.19,1.43,2,3,'casement')
  small.rear.door({id:'yard-entry',x:.87,width:.96,height:2.08,sill:gradedSill(small.rear,.87,.96,.106),paint:oak})
  light(small.rear,'work',-.89,1.43,.91,1.31,2,2,'casement')
  stack(small.front,-1.58,7.04,-3.49,2,brick)
}

// NHLE 1289181, BLB 114725. The double doors and overlight at
// the south end are independent of the C20 shop to their right.
// Keep the four timber-headed upper sashes and omit modern fascia.
function number103(){
  const {front:f,rear,ends}=streetRange({...plot('103',[-15256.9,-3646.5],[-15258.49,-3657.72],
    7.84,5.38,2.15,'NHLE 1289181, BLB 114725'),gableEnds:[-1]})
  f.door({id:'paired',x:-4.22,width:1.6,height:2.18,fanHeight:.42,fanlight:'square',
    paired:true,paint:'#243947'})
  hood(f,-4.22,2.11,2.83)
  for(const [i,x] of [-4.22,-1.98,-.11,3.19].entries()){
    light(f,'upper-'+i,x,4.07,1.02,1.49)
    f.box(x,4.91,.028,1.36,.146,.146,oak)
    if(i){
      light(f,'ground-'+i,x,1.53,1.17,1.66)
      f.box(x,2.48,.034,1.48,.154,.14,oak)
    }
  }
  f.door({id:'north',x:1.56,width:.94,height:2.19,paint:green})
  rear.door({id:'yard',x:.91,width:.97,height:2.14,sill:gradedSill(rear,.91,.97,.118),paint:oak})
  for(const x of [-2.35,3.79])light(rear,'work-'+x,x,1.59,1.51,1.57,2,3,'casement')
  for(const x of [-3.23,.21,3.74])light(rear,'rear-'+x,x,4.05,1.1,1.39,2,3,'casement')
  light(ends[-1],'side',.67,3.94,1.12,1.37,2,3,'casement')
  stack(f,-5.04,7.35,-3.92,2,brick)
  stack(f,1.48,7.5,-3.92,2,brick)
  f.box(5.14,7.25,-3.92,.935,1.12,.82,rubble)
  f.box(5.14,7.83,-3.92,1.03,.15,.95,trim)
}

// SP3510SE marks the covered entrance to the fire station with an X.
// Give the approaching engine a straight clear span between timber posts.
function millinsYard(){
  const spec=plot('101',[-15255.1,-3634.4],[-15256.3,-3645.3],8.24,5.47,2.27,
    'OS SP3510SE, Millin’s Yard behind No.101')
  const s=run(...spec.from,...spec.to),x=-s.w/2+2.56,width=3.33,height=3.09
  const {ends}=throughRange(s,spec,{id:'engine-way',x,width,height,lintel:oak})
  pitch(s,0,spec.eaves,-spec.depth/2,s.w,spec.depth,spec.roof.rise,stoneSlate,rubble)
  for(const [i,{upper,flanks}] of ends.entries()){
    const k=i?-1:1
    for(const u of [x,.78,3.82])light(upper,'loft-'+u,k*u,4.34,1.15,1.4,2,3)
    const lower=flanks[1]
    lower.door({id:'entry',x:-1.79*k,width:1.03,height:2.31,paint:green})
    light(lower,'casement',k*.94,1.52,1.91,1.68,3,3,'casement')
    for(const j of sides)upper.box(k*x+j*(width/2+.076),1.49,.037,.157,3.19,.211,oak)
  }
  for(let z=-.29;z>-spec.depth;z-=1.39)s.box(x,height-.071,z,width,.143,.21,oak)
  stack(s,4.81,7.46,-4.12,2,brick)
}

// NHLE 1213215, BLB 115679. Square C18 bays with individual hipped
// roofs. The upper eight-pane sash boxes sit directly over their centres.
function squareBays(){
  const {front:f,rear}=streetRange(plot('99',[-15254.72,-3626.94],[-15255.1,-3634.4],
    7.64,5.38,2.83,'NHLE 1213215, BLB 115679'))
  f.door({id:'centre',width:1.08,height:2.19,paint:green})
  hood(f,0,1.57,2.43)
  for(const k of sides){
    const x=k*2.14
    f.bay({id:'bay-'+k,x,width:1.79,projection:.74,base:-.26,top:2.45,
      y:1.42,height:1.51,lights:1,columns:3,rows:4,bars:0,trim:pale,surround:oak})
    hip(face(f,x,.37),1.86,.84,2.47,.55,stoneSlate)
    f.obstacle(x,.37,1.79,.74)
    light(f,'sash-'+k,x,4.21,1.16,1.48)
    f.box(x,5.04,.032,1.53,.129,.164,oak)
    stack(f,k*3.19,8.1,-3.82,2,brick)
  }
  // NHLE 1213215. Only one of the three lights is quarried.
  // Which light, and the setback of the bay into the C19 service
  // range, are inferred. Keep the upper sash over its own sill.
  for(const k of [-1,0,1]){
    const x=-1.63+k*.583
    light(rear,k?'casement-'+k:'rear--1',x,3.96,.508,1.37,1,k?3:1,'casement')
    if(!k)diamondQuarries(face(rear,x,0),[[-.163,3.349],[.163,3.349],[.163,4.571],[-.163,4.571]],
      {z:-.058,pitch:.154,gauge:.011})
  }
  rear.box(-1.63,4.74,.043,2.06,.169,.197,oak)
  rear.door({id:'back',x:-.29,width:.94,height:2.14,sill:gradedSill(rear,-.29,.94,.116),paint:oak})
  light(rear,'wash',-2.16,1.41,1.29,1.27,3,2,'casement')
  const bay=projection(rear,'rear-bay',face(rear,1.87,1.57),{width:2.57,depth:1.61,
    base:-1.36,top:4.91,wall:rubble})
  bay.block(0,-.785,2.57,1.57)
  hip(face(bay,0,-.789),2.67,1.69,4.93,.76,stoneSlate)
  light(bay,'rear-1',0,3.92,1.42,1.41,3,3,'casement')
  light(bay,'below',0,1.54,1.28,1.49,2,3,'casement')
  const south=streetRange({...plot('south-of-99',[-15254.4,-3620.8],[-15254.72,-3626.94],
    7.64,5.42,2.35,'SP3510SE southern division inferred',wash),gableEnds:[-1]})
  south.front.door({id:'house',x:-1.69,width:1.07,height:2.23,paint:oak})
  light(south.front,'lower',1.03,1.57,1.73,1.61,3,4)
  for(const x of [-1.62,1.12])light(south.front,'upper-'+x,x,4.05,1.21,1.49)
  for(const y of [1.54,4.06])light(south.ends[-1],'return-'+y,.88,y,1.13,1.36,2,3,'casement')
}

function yards(g){
  // The short range and lean-to below the bend stop before the
  // entrance to the next Mill Street court. The high street corner
  // is the blind end of No.107, not another Mill Street shop.
  const back=streetRange({...plot('mill-return',[-15268.07,-3671.55],[-15282.31,-3675.97],
    5.23,3.17,1.63,'NHLE 1213161, late C19 rear range. SP3510SE'),gableEnds:[1]})
  back.front.door({id:'stores',x:4.83,width:1.71,height:2.32,paired:true,kind:'boarded',paint:oak})
  for(const x of [-5.01,-1.44,1.74])light(back.front,'workroom-'+x,x,1.72,1.53,1.39,3,3,'casement')
  light(back.ends[1],'court',.42,1.59,1.01,1.18,2,3,'casement')
  const godstone=streetRange({...plot('105a',[-15280.13,-3662.92],[-15266.66,-3661.23],
    4.31,4.84,2.01,'NHLE 1213161, Godstone Cottage. SP3510SE'),gableEnds:[-1]})
  const f=godstone.front
  f.door({id:'studded',x:1.11,width:1.07,height:2.03,kind:'boarded',paint:oak})
  for(let i=-2;i<=2;i++)for(const y of [.38,1.26,1.85])
    f.ball(1.11+i*.18,y,.018,.03,.03,.03,{ornament:iron})
  for(const x of [-4.99,-1.95,4.28]){
    if(x!==4.28)light(f,'casement-'+x,x,1.49,1.23,1.39,2,3,'casement')
    light(f,'loft-'+x,x,3.78,1.06,1.16,2,3,'casement')
  }
  for(const k of sides)f.box(1.11+k*.612,1.141,.059,.13,2.26,.166,rubble)
  f.box(1.11,2.319,.054,1.49,.128,.223,rubble)
  // The old plank door belongs to the outshut. The short slate
  // pitch and aperture return towards Mill Street.
  const shed=projection(f,'outshut',face(f,5.42,1.24),{width:2.36,depth:1.29,wall:rubble,base:-.82,top:2.42})
  shed.block(0,-.62,2.36,1.24)
  shed.box(0,2.73,-.66,2.58,.127,1.73,slate,0,0,.48)
  shed.door({id:'plank',width:.93,height:1.96,kind:'boarded',sill:gradedSill(shed,0,.93,.128),paint:oak})
  godstone.ends[-1].door({id:'yard',width:.94,height:1.94,kind:'boarded',paint:oak})
  stack(f,-3.41,6.44,-2.16,2,brick)

  // West wings on the long boundaries beside the X. Openings and
  // the subdivisions within each strip are inferred. The engine
  // house, path and enclosing walls belong to the market court.
  const north=streetRange({...plot('103-wing',[-15291,-3650.3],[-15266,-3647.1],
    6.61,4.96,2.31,'SP3510SE north service range'),gableEnds:[-1,1]})
  for(const x of [-10.47,-6.41,-2.35,2.08,6.19,10.28]){
    light(north.front,'loft-'+x,x,3.84,1.05,1.26,2,3,'casement')
    if(x===-6.41||x===6.19)north.front.door({id:'door-'+x,x,width:1.21,height:2.19,
      paint:oak,kind:'boarded'})
    else light(north.front,'store-'+x,x,1.47,1.27,1.41,2,3,'casement')
  }
  for(const k of sides)light(north.ends[k],'end',0,3.64,1.16,1.34,2,3,'casement')
  const store=streetRange({...plot('101-store',[-15279.4,-3642.3],[-15265.4,-3640.8],
    4.37,3.23,1.47,'SP3510SE Millin’s Yard'),gableEnds:[-1]})
  store.front.door({id:'doors',x:-3.96,width:2.48,height:2.49,paired:true,kind:'boarded',paint:oak})
  for(const x of [.14,4.48])light(store.front,'light-'+x,x,1.67,1.51,1.32,3,3,'casement')
  light(store.ends[-1],'west',0,1.71,1.04,1.39,2,3,'casement')
  // Turn the east end short of No.99's two-storey rear bay so
  // the service way can bend beside the exposed gable.
  const terrace=streetRange({...plot('99-wing',[-15286.1,-3626.5],[-15266.54,-3624.08],
    8.07,5.15,2.32,'SP3510SE, NHLE 1213215 service extension'),gableEnds:[-1,1]})
  for(let i=0;i<4;i++){
    const x=(i-1.5)*terrace.front.w/4
    terrace.front.door({id:'door-'+i,x:x-1.22,width:.97,height:2.04,paint:green})
    light(terrace.front,'ground-'+i,x+.89,1.48,1.28,1.45,2,3,'casement')
    light(terrace.front,'upper-'+i,x+.31,3.94,1.16,1.38,2,3,'casement')
    light(terrace.rear,'yard-'+i,-x,3.84,1.13,1.37,2,3,'casement')
  }
  for(const x of [-6.91,3.22]){
    terrace.rear.door({id:'service-'+x,x,width:1.06,height:2.06,kind:'boarded',paint:oak,
      sill:gradedSill(terrace.rear,x,1.06,.123)})
    light(terrace.rear,'wash-'+x,x+2.14,1.42,1.02,1.19,2,2,'casement')
  }
  for(const k of sides){
    stack(terrace.front,k*5.42,7.18,-4.04,3,brick)
    light(terrace.ends[k],'gable',0,3.87,1.48,1.38,3,3,'casement')
  }
  parcel([[-15288,-3643],[-15264,-3640],[-15263,-3631.8],[-15287,-3635]],gravel)
  parcel([[-15292,-3669],[-15282,-3666],[-15282,-3657],[-15295,-3658]],lawn)
  broadleaf(g,-15288.42,-3662.13,8.2)
  run(-15288.62,-3662.13,-15288.22,-3662.13).obstacle(0,0,.4,.4)
}

export function lowerWest(g){
  millCorner()
  number103()
  millinsYard()
  squareBays()
  yards(g)
  gloucesterCorner()
  courtHouses()
}

// WODC, Witney and Cogges Conservation Area Appraisal (2013), fig.29,
// §§1.5.7, 6.4.1 and 6.7.1. No.81 has two tall pairs of sash boxes,
// a chamfered shop entrance and a Victorian red brick front. No legible
// period copy for the painted advertisement across the central band.
// The exposed Gloucester Place end and rear stair lights are inferred.
function gloucesterCorner(){
  const spec=plot('81',[-15272.1,-3578.7],[-15270.04,-3585.49],9.51,9.36,1.48,
    'WODC 2013 fig.29, §6.7.1, OS SP3510SE',material('brick','#a3644c'),slate)
  const s=run(...spec.from,...spec.to),w=s.w,{wall,depth:d,eaves:h}=spec
  const cut=1.31,base=-1.22,span=h-base,centre=(h+base)/2
  const m=building(s,{...spec,width:w,base})
  const main=d-cut,frontWidth=w-cut
  s.box(0,centre,-(d+cut-facingDepth)/2,w-2*facingDepth,span,main-facingDepth,wall)
  s.box(-cut/2,centre,-(cut+facingDepth)/2,frontWidth-facingDepth,span,cut-facingDepth,wall)
  s.block(0,-(d+cut)/2,w,main)
  s.block(-cut/2,-cut/2,frontWidth,cut)
  const f=m.elevation('street',face(s,-cut/2,0),{skin:true,width:frontWidth})
  const corner=m.elevation('corner',face(s,frontWidth/2,-cut/2,pi/4),
    {skin:true,width:Math.SQRT2*cut})
  corner.obstacle(0,-.106,corner.w,.21)
  const side=m.elevation('gloucester-place',face(s,-w/2,-d/2,-pi/2),{width:d,skin:true})
  const north=m.elevation('north',face(s,w/2,-(d+cut)/2,pi/2),{width:main,skin:true})
  const rear=m.elevation('rear',face(s,0,-d,pi),{skin:true})
  pitch(s,0,h,-(d+cut)/2,w,main,spec.roof.rise,slate,wall)
  s.box(-cut/2,h,-cut/2,frontWidth,.15,cut,slate)
  corner.box(0,h,-.21,corner.w,.149,.58,slate)
  const paint='#805f51'
  for(const plane of [f,corner]){
    for(const [y,height,depth] of [[3.24,.42,.19],[3.52,.12,.31],[9.21,.17,.26]])
      plane.box(0,y,.067,plane.w,height,depth,y===3.24?paint:trim)
  }
  corner.door({id:'entrance',width:1.14,height:2.39,kind:'glazed',
    fanlight:'square',fanHeight:.41,paint,trim:pale})
  for(const k of sides){
    const x=k*1.31
    light(f,'display-'+k,x,1.79,2.23,2.29,2,1,'fixed')
    f.box(x,2.32,.037,2.28,.087,.155,pale)
    for(const j of sides)f.box(x+j*.54,.352,.032,.98,.439,.089,paint)
    for(const y of [4.84,7.83]){
      light(f,'sash-'+y+'-'+k,x,y,1.14,1.96,1,2)
      f.box(x,y+1.1,.038,1.44,.18,.136,'#b89b77')
      light(rear,'yard-'+y+'-'+k,k*1.78,y,1.18,1.73)
    }
    light(side,'ground-'+k,k*2.35,1.69,1.27,1.88)
    light(side,'upper-'+k,k*2.35,4.91,1.27,1.84)
  }
  for(const y of [4.68,7.74])light(north,'return-'+y,2.93,y,1,1.59)
  stack(s,2.45,10.58,-5.51,2,brick)
}

// SP3510SE shows two X marks and a break where the buildings fall
// back from the pavement. The Inn label in the road opposite the court
// is consistent with the Plough on the east (NHLE 1289265, No.98).
// Intermediate numbers and tenants here are uncertain.
function courtHouses(){
  const source='OS SP3510SE, WODC fig.29, EA SP35NE'
  const cottages=streetRange(plot('gloucester-pair',[-15270.04,-3585.49],[-15268.23,-3591.48],
    7.46,5.42,2.54,source))
  const f=cottages.front
  f.door({id:'panelled',x:-2.25,width:1.01,height:2.13,paint:pale})
  f.door({id:'north',x:2.21,width:1,height:2.1,paint:green})
  for(const k of sides){
    light(f,'ground-'+k,k*.92,1.47,1.19,1.51,1,2)
    light(f,'first-'+k,k*1.26,4.02,1.13,1.52,1,2)
    light(cottages.rear,'rear-'+k,k*1.41,3.92,1.15,1.31,2,3,'casement')
  }
  stack(f,2.61,7.54,-3.73,2,brick)

  function court(id,from,to,depth,x,width,door,windows){
    const s=run(...from,...to)
    const spec=plot(id,from,to,depth,5.49,2.16,source)
    const {ends}=throughRange(s,spec,{id:'court',x,width,height:2.79,lintel:oak})
    pitch(s,0,spec.eaves,-depth/2,s.w,depth,spec.roof.rise,stoneSlate,rubble)
    for(const [i,{upper,flanks}] of ends.entries()){
      const sign=i?-1:1,room=flanks[x<0?1:-1]
      room.door({id:'door',x:sign*door,width:1,height:2.16,paint:i?oak:green})
      for(const u of windows)light(room,'light-'+u,u*sign,1.53,1.29,1.59,2,3,'casement')
      const n=Math.round(s.w/2.9)
      for(let j=0;j<n;j++)light(upper,'first-'+j,s.w*((j+.5)/n-.5),4.03,1.09,1.49,2,3)
    }
    for(let z=-.37;z>-depth;z-=1.48)s.box(x,2.72,z,width,.145,.17,oak)
    stack(s,x<0?s.w/2-.61:-s.w/2+.61,7.48,-depth/2,2,brick)
    path([s.point(x,1.78),s.point(x,-depth-1.59)],width-.16)
  }
  court('gloucester-court',[-15268.23,-3591.48],[-15265.53,-3600.45],7.1,-1.86,2.56,-1.23,[.82])
  court('north-court',[-15265.53,-3600.45],[-15262.7,-3609.9],7.13,2.85,2.16,.01,[-1.97,1.97])
  const setback=streetRange({...plot('setback',[-15261.3,-3610.45],[-15258.91,-3619.53],
    8.56,5.28,2.41,source),gableEnds:[-1]})
  setback.front.door({id:'house',x:-2.97,width:1.09,height:2.16,paint:green})
  hood(setback.front,-2.97,1.48,2.51)
  for(const x of [-2.97,-.21,2.9]){
    light(setback.front,'first-'+x,x,3.98,1.13,1.48,2,3)
    if(x> -1)light(setback.front,'ground-'+x,x,1.57,1.41,1.67,2,3,'casement')
  }
  for(const y of [1.63,4.03])light(setback.ends[-1],'side-'+y,.39,y,1.31,1.44,2,3,'casement')
  stack(setback.front,4.08,7.41,-4.28,2,brick)
}
