import {face,pi,sides,gradedSill} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {parcel,lawn,gravel,path} from '../../landscape/cover.js'
import {villageRange,light,stack} from './duckRanges.js'
import {barnVent} from './duckFold.js'
import {dryWall} from './duckWalls.js'
import {villageHedge} from './duckHedges.js'

const slab='#777063',tile='#81523c',oak='#5e432d',green='#3b5245',iron='#34352e'
const brick=material('brick','#995b45')
const source='OS SP3507 247–249, WODC Ducklington plan p.7, Street View Apr 2011 and May 2025'
const inferred='Agricultural uses before conversion, partition lines, lights and gate positions'

function entry(f,id,x,width=.92,height=1.97,paint=green){
  const sill=gradedSill(f,x,width)
  f.door({id,x,width,height,paint,sill,kind:'boarded',paired:width>1.6})
  f.box(x,sill+height+.103,.014,width+.42,.191,.221,oak)
  if(width>1.6)for(const k of sides){
    for(const y of [.34,height-.37]){
      f.box(x+k*width*.29,sill+y,.021,width*.406,.079,.045,iron)
      f.cyl(x+k*(width*.5-.03),sill+y,.038,.034,.034,.18,iron,8)
    }
  }
}

// POX0191346 and Simms 2905 POX0191361, both undated. Keep the blank
// end and the boarded base to the windows. Use as local joinery evidence:
// the PO mark by the farmhouse doesn't settle the later shop's exact site.
function bend(){
  const details={source:'OS 247/256, POX0191346 and POX0191361',
    inferred:'Identification of the two corners, earlier window bays and yard doors'}
  const b=villageRange('church-bend',[-15128.3,-1124.5,-15121.8,-1130.04],6,5.18,2.71,slab,
    {...details,gableEnds:[-1]})
  b.front.door({id:'ground-2',x:0,width:1.03,height:2.17,paint:oak,kind:'glazed',sill:gradedSill(b,0,1.03)})
  light(b.front,'middle',0,3.95,.9,1.21,false,1)
  const h=2.54
  for(const k of sides){
    const x=k*2.61,i=k<0?1:3
    light(b.front,'upper-'+(k<0?1:2),x,3.94,1.53,1.31,false,3)
    const front=face(b,x,.453)
    const bay=b.model.elevation('case-'+i,front,{width:1.84,base:.04,top:h,skin:true,wall:material('wood',oak)})
    bay.opening({id:'ground-'+i,kind:'fixed',x:0,y:1.577,width:1.61,height:1.32,lights:3,rows:2})
    for(const j of sides){
      const side=b.model.elevation('case-'+i+'-'+j,face(front,j*.921,-.222,j*pi/2),
        {width:.445,base:.04,top:h,skin:true,wall:material('wood',oak)})
      side.opening({id:'return',kind:'fixed',x:0,y:1.577,width:.32,height:1.32,lights:1,rows:2})
    }
    for(let i=-6;i<=6;i++)front.box(.135*i,.439,.008,.119,.737,.041,'#836047')
    front.box(0,.848,.042,1.94,.099,.183,'#cdbf9e')
    front.obstacle(0,-.215,1.88,.48)
    b.beam(k*.91,2.11,.071,k*.91,h,.576,.081,oak)
    light(b.back,'upper-'+i,-x,3.96,1.08,1.12)
    stack(b,k*(b.w/2-.54),7.87,-3)
  }
  b.box(0,2.663,.33,7.78,.119,.966,slab,0,0,.322)
  b.box(0,2.497,.774,7.85,.128,.091,iron)
  entry(b.back,'yard-0',1.68)
  light(b.back,'kitchen-0',-1.26,1.44,1.39,1.12)
  light(b.gables[-1],'scullery',-1.05,1.58,1.01,.98)
  path([b.point(0,.17),b.point(0,4.3),[-15113.96,-1121.75],[-15109,-1124],[-15105,-1131]],1.29)

  // The ridge above the narrow garden off Church Street. The two
  // shorter upper lights are over the doors rather than the parlours.
  const west=villageRange('square-west',[-15125.9,-1159.8,-15112.4,-1169.7],4.42,5.31,2.79,tile,
    {...details,wall:brick,gableEnds:[1]})
  const row=[[-6.72,2],[-4.12,1],[-1.38,2],[3.34,2],[6.11,1]]
  for(const [i,[x,n]] of row.entries()){
    light(west.front,'upper-'+(i+1),x,4.01,n===1?.746:1.16,1.24,false,n)
    if(n===2)light(west.back,'upper-'+(i+1),-x,3.97,1.09,1.08)
    if(n===1){
      entry(west.front,'entry-'+i,x)
      entry(west.back,'yard-'+i,-x,.87,1.92,oak)
      const centre=x-1.28
      west.box(centre,2.54,.547,4.51,.124,1.29,tile,0,0,.287)
      for(const k of sides)west.beam(centre+k*2,2.09,.049,centre+k*2,2.437,.891,.097,oak)
      path([west.point(x,.19),west.point(x,2.72),west.point(x,4.59)],1.01)
    }else{
      light(west.front,'living-'+i,x,1.47,1.72,1.28,false,3)
      light(west.back,'kitchen-'+i,-x,1.43,1.19,1.07)
    }
  }
  for(const x of [-7.46,.26])stack(west,x,8.1,-2.21)
  for(const [a,b] of [[-8.37,-4.87],[-3.37,5.37],[6.86,8.37]])dryWall([west.point(a,3.1),west.point(b,3.1)],.82)
  dryWall([west.point(.26,.05),west.point(.26,3.1)],.86)
  parcel([west.point(-8.37,0),west.point(8.37,0),west.point(8.37,3.1),west.point(-8.37,3.1)],lawn)
}

// Across the burial ground the long runs have deep stone-slate roofs.
// The low eaves and wide surviving lintels suggest farm use. Omit
// inserted rooflights, glazed cart entrances and modern dormer pairs.
function farmBuildings(){
  const f=villageRange('square-pair',[-15059.4,-1144.4,-15042.4,-1158.3],6.01,3.59,3.23,slab,
    {source,inferred,gableEnds:[-1,1]})
  entry(f.front,'ground-2',-4.51,3.19,2.96,oak)
  entry(f.front,'ground-5',6.65,1.24,2.08)
  light(f.front,'ground-1',-8.63,1.76,1.39,.879,false,3)
  light(f.front,'ground-4',3.47,1.54,1.39,1.14)
  for(const x of [-8,-1.05,1.54,9.21]){
    barnVent(f.back,'air-'+x,-x,2.29,.218,.76)
  }
  entry(f.back,'yard-0',4.51,2.71,2.77,oak)
  entry(f.back,'yard-1',-6.49,1.16,1.99,oak)
  light(f.back,'kitchen',-3.19,1.47,1.17,1.01)
  entry(f.gables[-1],'hay',0,1.21,1.88,oak)
  for(const k of sides)barnVent(f.gables[1],'vent-'+k,k*.71,3.97,.21,.82)
  stack(f,8.69,6.83,-3.01,true)
  parcel([f.point(-7,.01),f.point(-2,.01),f.point(-2,3.72),f.point(-8,3.72)],gravel)

  // L-shaped terminal barn. Carry the western end wall out to the
  // lane, leaving the gate to the tapered rear yard open on its left.
  const east=villageRange('square-east',[-15025.4,-1154.74,-15007.64,-1166.39],
    4.82,4.28,2.91,slab,{source,inferred,gableEnds:[-1,1]})
  entry(east.front,'ground-3',.66,3.47,3.32,oak)
  entry(east.back,'yard-0',-.66,2.89,2.92,oak)
  for(const x of [-8.24,-5.98,5.62,8.96]){
    barnVent(east.front,'slit-'+x,x,2.46,.197,1.12)
    if(x> -5&&x<6)light(east.back,'shutter-'+x,-x,1.91,.791,.75)
  }
  for(const k of sides){
    const g=east.gables[k]
    g.door({id:'loft',x:0,width:1.17,height:1.49,sill:3.31,paint:oak,kind:'boarded',paired:true})
    g.box(0,4.934,.063,1.72,.194,.239,oak)
    g.box(0,5.28,.41,.137,.154,1.01,oak)
    g.beam(0,4.95,.11,0,5.25,.734,.104,oak)
    g.cyl(0,5.117,.824,.111,.111,.062,iron,10,0,pi/2)
  }
  const x=-east.w/2+5.14
  const side=villageRange('square-west-stall',[...east.point(x,-10.66),...east.point(x,-4.82)],
    5.14,3.08,2.24,slab,{source,inferred,gableEnds:[-1]})
  entry(side.front,'stall',-1.12,1.43,2.06,oak)
  light(side.front,'stall-light',1.47,1.61,1.02,.744)
  light(side.gables[-1],'hay',0,3.48,.78,.899)
  light(side.back,'road',1.09,1.91,.669,.538)
  const turn=villageRange('square-return',[-15011.3,-1170.1,-15007.66,-1182.78],4.23,2.72,1.83,slab,
    {source,inferred,gableEnds:[1]})
  entry(turn.front,'yard-0',-4.11,1.44)
  entry(turn.front,'yard-1',2.72,2.37,2.11,oak)
  light(turn.front,'yard-light',-1.81,1.47,.99,.81)
  light(turn.back,'stall-air',-3.26,1.88,.91,.596)
  light(turn.gables[1],'loft',.12,3.04,.87,.71)
}

// The two straight garden divisions lead back to separate doors.
// One long rear range faces the lane, the shorter one faces the orchard.
function backLane(){
  const f=villageRange('east-pair',[-15039,-1195,-15022,-1187],4.59,4.57,2.43,slab,
    {source,inferred,gableEnds:[-1,1]})
  for(const k of sides){
    const x=k<0?-6.59:5.88
    entry(f.front,'entry-'+k,x,.891,1.99,k<0?green:oak)
    entry(f.back,'yard-'+k,-x,.891,1.89,oak)
    light(f.front,'parlour-'+k,k*2.87,1.43,1.64,1.18,false,3)
    light(f.front,'chamber-'+k,k*3.16,3.46,1.28,1.02)
    light(f.back,'kitchen-'+k,-k*2.91,1.51,1.34,.98)
    light(f.back,'chamber-'+k,-k*4.06,3.47,1.11,1.06)
    light(f.gables[k],'loft',-.49,4.92,.67,.82, false,1)
    stack(f,k*8.75,7,-2.29)
    path([f.point(x,.19),f.point(x,4.11),f.point(x,9.61)],1.03)
    villageHedge([f.point(k*9.39,-4.59),f.point(k*9.39,-9.31)],1.28,.67)
  }
  // Opposite side of the lane. The two entrance gates avoid the
  // shared well and give each household a way into the yard.
  const p=villageRange('smithy-pair',[-15110,-1194.58,-15090.5,-1190.55],5.69,4.83,2.71,slab,
    {source,inferred,gableEnds:[-1]})
  for(const [x,id] of [[-5.92,2],[3.66,5]]){
    entry(p.front,'ground-'+id,x,.954,2.07)
    entry(p.back,'yard-'+id,-x,.89,1.96,oak)
    path([p.point(x,.18),p.point(x,5.48)],1.11)
  }
  for(const [i,x] of [-8.13,-2.79,.69,7.16].entries()){
    const u=i===2?1.01:x
    light(p.front,'living-'+i,x,1.49,i%2?1.64:1.31,1.16,false,i%2?3:2)
    light(p.front,'upper-'+(i+1),u,3.74,1.22,1.07)
    light(p.back,'upper-'+(i+1),-u,3.67,1.08,1)
    if(i===1||i===3)light(p.back,'kitchen-'+i,-x,1.42,1.041,.91)
  }
  light(p.gables[-1],'landing',.55,2.83,.74,1.29,false,1)
  for(const x of [-9.27,-1.2,9.17])stack(p,x,7.54,-2.85,x<0)
  parcel([p.point(-9.9,0),p.point(9.9,0),p.point(9.9,3.06),p.point(-9.9,3.06)],lawn)
  dryWall([p.point(-5.08,3.06),p.point(2.78,3.06)],.73)
  dryWall([p.point(4.49,3.06),p.point(9.9,3.06),p.point(9.9,0)],.73)
}

export function square(){
  bend()
  farmBuildings()
  backLane()
}

// SP3507 P south of 256. The line at the pump runs from a party
// wall, the next division follows the side of the shallow outshut.
// Set out from those two breaks rather than equal thirds of the ridge.
export function pumpRow(row){
  const details={source:'OS 25-inch SP3507 south of 256, WODC pp. 3–5',
    inferred:'Tenancies, yard uses, steps, ridge heights and window pattern'}
  const r=row.w/2,d=4.86
  const f=villageRange('pump-row',[...row.point(r,-d),...row.point(-r,-d)],d,4.67,2.83,slab,
    {...details,gableEnds:[1]})
  for(const [i,x,w,n] of [[1,-10.39,1.71,3],[3,-5.96,1.16,2],[4,-2.08,1.13,2],
    [6,2.11,1.35,2],[7,5.91,1.34,2],[9,10.15,1.52,3]]){
    light(f.front,'ground-'+i,x,1.39,w,1.12,false,n)
  }
  for(const [i,x] of [[2,-7.89],[5,.13],[8,8.24]]){
    entry(f.front,'ground-'+i,x,.931,1.99,i===5?oak:green)
    path([f.point(x,.16),f.point(x,4.11)],.995)
  }
  for(const [i,x] of [-10.23,-6.08,-2.17,2.11,6.42,10.12].entries()){
    light(f.front,'upper-'+(i+1),x,3.56,i===0?1.57:1.14,1.06,false,i===0?3:2)
  }
  for(const [i,x,u] of [[0,-6.15,-9.87],[1,-2.21,1.31],[2,8.02,10.59]]){
    entry(f.back,'yard-'+i,x,.886,1.91,oak)
    light(f.back,'kitchen-'+i,u,1.41,1.09,.91)
    light(f.back,'chamber-'+i,u,3.49,1.16,1.01)
    path([row.point(x,.13),row.point(x,3.82)],.921)
  }
  light(f.back,'stair',-.97,2.76,.61,1.21,false,1)
  light(f.gables[1],'attic',-.41,5.16,.741,.869,false,1)
  for(const x of [-3.54,3.84,11.57])stack(f,x,7.5,-2.43,x!==11.57)
  for(const x of [-11.92,3.82,11.92]){
    f.cyl(x,2.27,.155,.056,.056,4.62,iron,7)
    f.cyl(x,4.44,.151,.107,.058,.209,iron,7)
  }
  const out=villageRange('pump-outshut',[...row.point(3.54,5.31),...row.point(7.04,5.31)],
    5.31,2.49,1.37,tile,details)
  entry(out.front,'yard-0',-.72,1.092,1.96,oak)
  light(out.front,'sink',.76,1.54,.792,.71,false,1)
  const low=villageRange('pump-end',[...row.point(r,0),...row.point(r+4.15,0)],3.52,2.68,1.47,slab,details)
  entry(low.front,'yard',-.76,1.52,2.06,oak)
  light(low.front,'wash',.941,1.59,.92,.813)
  light(low.back,'air',.39,1.84,.719,.51,false,1)
  // West return overlooking the pump, keeping the hedge end passage.
  const wing=villageRange('pump-west',[-15194.52,-1163.51,-15185.02,-1180.72],3.46,3.64,2.42,slab,
    {...details,gableEnds:[1]})
  for(const [i,x] of [-7.84,-2.81,2.06,7.48].entries()){
    light(wing.front,'yard-'+i,x,1.34,1.23,1.11)
    if(i!==1)light(wing.front,'loft-'+i,x,2.996,1.01,.771)
  }
  for(const x of [-5.35,4.65])entry(wing.front,'door-'+x,x,.91,1.932,oak)
  light(wing.gables[1],'street',.11,1.54,1.34,1.18)
  light(wing.gables[1],'chamber',.11,3.57,1.08,.945)
  light(wing.back,'stairs',-1.18,2.33,.71,.98,false,1)
  stack(wing,.14,6.06,-1.73,true)
}
