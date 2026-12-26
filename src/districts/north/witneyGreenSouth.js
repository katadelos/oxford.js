import {path,parcel,gravel} from '../../landscape/cover.js'
import {run,face,sides,stack,brick,oak,trim,pitch,pi} from '../../architecture/range.js'
import {projection,streetRange,gateTower} from '../../architecture/stoneRange.js'
import {hip,hippedRange} from '../../architecture/hipped.js'
import {building} from '../../architecture/building.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {material} from '../../architecture/materials.js'
import {crossGable} from '../../architecture/gable.js'
import {Color} from 'three'
import {section,archPath} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {registerWindow} from '../../architecture/windows/registers.js'
import {openingContour} from '../../architecture/masonry/deepOpening.js'
import {hoodMould,keyedSurround} from '../../architecture/hood.js'
import {pediment} from '../../architecture/classical/portico.js'
import {runMoulding} from '../../architecture/geometry/moulding.js'
import {consoleBracket} from '../../architecture/ornament/relief.js'
import {shield} from '../../architecture/ornament/sculpture.js'
import {caseMould,eavesLine,ledge,mullions,quoins} from './witneyDressings.js'

// OS SP3509S. Google Street View Apr 2025 v1ZbwYjeOXjZoFpn9_lWFg,
// UBa3rwIrZ--FVq8agekAGg, B-QExzd0o20vPUOIlmQFHQ, A_-lsYOw0B6W66gQdUaZRA.
// Retain the listed fabric where the later office and school fittings differ.
const wall=material('rubble','#beae90'),dress=material('ashlar','#d6c6aa')
const stoneSlate='#817461',welsh='#565860',paint='#e5dfce',green='#445347'
function plot(name,from,to,depth,eaves,rise,source,cover=stoneSlate){
  return {id:'witney/church-green-'+name,period:1905,from,to,depth,eaves,wall,
    source:'OS SP3509S, '+source,inferred:'Rear lights, stack heights, colours and joinery estimated.',roof:{rise,cover}}
}
function sash(f,id,x,y,width=1.26,height=1.62,lights=3,rows=2){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows,trim:paint,sill:dress})
  f.box(x,y+height/2+.092,.036,width+.32,.156,.132,'#7a694e')
}
function home(spec){
  const {front:f,rear}=streetRange(spec)
  eavesLine(f,spec.eaves)
  rear.door({id:'yard',width:.99,height:2.03,paint:green})
  for(const k of sides){
    const x=k*rear.w*.287
    for(const y of [1.55,spec.eaves-1.4])sash(rear,'yard-'+k+'-'+y,x,y,1.16,1.37,2,3)
    stack(f,k*(f.w/2-.57),spec.eaves+spec.roof.rise-.23,-spec.depth/2,2,brick)
  }
  return f
}

// The line of the footpaths on SP3509S runs inside the verge. Use
// the door positions to carry gravel across the last stretch of lawn.
function apron(f,depth){
  const w=f.w/2
  parcel([f.survey(-w,-.11),f.survey(w,-.11),f.survey(w,depth),f.survey(-w,depth)],gravel)
}
function approach(f,x,length){
  path([f.survey(x,0),f.survey(x,length)],1.57)
}

function cottages(){
  const spec=plot('28-38',[-15421.95,-2842.29],[-15421.95,-2866.77],6.29,4.97,2.25,
    'NHLE 1367919. Three pairs of doors. Present joinery is C20.')
  const s=run(...spec.from,...spec.to)
  apron(s,2.58)
  const {front:f,rear,plots}=pairedTerrace(s,{...spec,width:s.w,base:-1.07,houses:6,doorInset:.721,windowFraction:.164})
  for(const {id,door,window,party,x} of plots){
    f.door({id,kind:'panelled',x:door,width:.955,height:2.03,paint:green})
    if(party!==null){
      ledge(f,2.28,2.99,party)
      f.box(party,2.19,0,2.91,.17,.137,dress)
    }
    for(const y of [1.39,3.78]){
      f.opening({id:id+'-'+y,kind:'casement',x:window,y,width:1.32,height:1.26,lights:3,rows:3,trim:paint})
      f.box(window,y+.735,.016,1.65,.18,.136,dress)
    }
    rear.door({id,x:-door,width:.91,height:1.98,kind:'boarded'})
    sash(rear,id+'-yard',-x,3.77,1.07,1.17,2,3)
  }
  eavesLine(f,4.97,sides)
  for(const x of [-11.83,-4.08,4.08,11.83])stack(f,x,7.28,-3.14,2,brick)
}

// Geograph 6077900. The centre sash breaks up through its two
// neighbours. Repeat this cut over the arcade, below a blind gable.
function courtWindows(f,id,x,base,width){
  const shoulder=({head,...cell})=>openingContour({...cell,head:head-.297,pointed:true,steps:5})
  const cells=[{contour:shoulder},{},{contour:shoulder}]
  registerWindow(f,{id,x,width,base,bar:.114,groups:[3],glass:'#455159',
    colours:{pale:'#caba9a',bed:'#ac987b',deep:'#86765c'},
    rows:[{head:base+2.051,pointed:true,rise:.211,device:'clear',cells,
      grid:{columns:[],rows:[.478],gauge:.05}}],
    profiles:{surround:false,sill:{width:width+.16,style:'plain',colour:dress.tint}}})
  for(const k of sides)f.beam(x,base+2.184,.075,x+k*(width*.505),base+1.741,.075,.158,dress)
}
function courtsArcade(f,span){
  const draw=mouldings(f,640),paint=new Color(dress.tint),rubble=new Color(wall.tint)
  for(let i=0;i<3;i++){
    const x=(i-1)*span
    f.part('arch-'+i,{kind:'arch',x,y:1.478,width:span,height:2.956,spring:2.226,rise:.73,depth:.58})
    const arch=archPath(x,2.226,span/2,.73,true,10)
    section(arch,[[0,-.58],[0,-.045],[.081,.017],[.164,.017],[.191,-.025]],(...pts)=>draw(paint,...pts))
    for(let j=1;j<arch.length;j++){
      const [a,b]=arch[j-1],[u,v]=arch[j]
      for(const z of [0,-.58])draw(rubble,[a,b,z],[u,v,z],[u,3.16,z],[a,3.16,z])
    }
  }
}

// Wilkinson's police station. The street arcade stands in front of the
// recessed hall. Only its four piers close the walk under the upper floor.
function policeStation(){
  const source='NHLE 1053061, William Wilkinson 1860. Geograph 6077900, Street View May 2022. Carriage doors folded on the left side of the arcade.'
  const a=[-15417.96,-2782.16],b=[-15418.39,-2791.69],c=[-15419.08,-2806.83],d=[-15419.61,-2813.61]
  for(const [id,p,q,depth,k] of [['south',a,b,10.53,-1],['north',c,d,9.21,1]]){
    const {front:f,right,left}=hippedRange(plot('police-'+id,p,q,depth,6.42,3.49,source,welsh))
    apron(f,1.78)
    const x=k*.73
    courtWindows(f,'triplet-1.75',x,.716,3.16)
    courtWindows(f,'triplet-4.78',0,3.862,3.056)
    mullions(f,'single',k<0?2.873:-2.17,1.873,1.08,1.646,1,{rise:.23,plain:true})
    ledge(f,3.24)
    eavesLine(f,6.42,[k])
    const side=k>0?right:left
    ledge(side,3.24)
    for(const u of [-2.61,1.85])mullions(side,'side-'+u,u,1.8,1.45,1.96,2,{rise:.22})
    stack(f,k*2.28,9.42,-depth/2,2,dress)
  }
  const s=run(...b,...c),width=s.w,span=width/3
  apron(s,1.73)
  const spec=plot('police',b,c,8.85,6.31,2.56,source,welsh)
  const inner={...face(s,span/2,-2.2),w:2*span}
  const {front:f,rear}=streetRange({...spec,depth:6.65,gableEnds:[],from:inner.survey(-span,0),
    to:inner.survey(span,0)},inner,()=>pitch(s,0,6.31,-4.425,width,8.85,3.351,welsh,wall))
  for(const k of sides){
    f.door({id:'door-'+k,x:-span/2+k*.956,width:1.411,height:2.29,kind:'boarded',paint:oak})
    hoodMould(f,{x:-span/2+k*.956,radius:.88,spring:2.11,pointed:true,rise:.68,drop:2.02})
    sash(rear,'rear-'+k,k*2.921,4.67)
  }
  mullions(f,'hall',span/2,1.68,2.68,1.89,3,{cross:true,rise:.25})
  const lane={...face(s,-span,-2.2),w:span}
  const gallery={...spec,id:spec.id+'-passage',width:span,depth:6.65,from:lane.survey(-span/2,0),to:lane.survey(span/2,0)}
  const [entry,back]=gateTower(building(lane,gallery),lane,{...gallery,radius:1.811,spring:2.227,rise:.654})
  entry.part('carriage',{kind:'passage',x:0,y:1.429,width:3.42,height:2.858})
  for(const k of sides){
    const g=face(lane,k*1.754,-1.081,-k*pi/2)
    for(let i=-4;i<=4;i++)g.box(i*.194,1.127,0,.187,2.29,.074,oak)
    for(const y of [.391,1.963])g.box(0,y,.057,1.754,.135,.067,oak)
    g.obstacle(0,0,1.758,.137)
  }
  sash(back,'loft',0,4.712,1.291,1.55,2)
  path([s.survey(-span,3.139),s.survey(-span,-9.263),[-15435.11,-2795.71]],2.584)
  const model=building(s,{...spec,id:spec.id+'-arcade',width,depth:2.2,base:3.16})
  apron(f,2.3)
  const arch=model.elevation('street',s,{base:0,top:3.16})
  courtsArcade(arch,span)
  for(const x of [-width/2+.23,-span/2,span/2,width/2-.23]){
    s.box(x,.91,-.29,.549,2.82,.58,dress)
    s.box(x,2.18,-.29,.699,.196,.74,dress)
    s.obstacle(x,-.29,.55,.58)
  }
  const upper=model.elevation('chambers',s,{skin:true})
  s.box(0,3.08,-1.37,width,.16,1.67,wall)
  s.footprint(0,-1.1,width,2.2)
  ledge(upper,3.17)
  for(const k of sides)upper.box(k*(width/2-.08),4.736,-1.17,.157,3.15,2.08,wall)
  for(const k of sides)courtWindows(upper,'court-'+k,k*2.361,3.928,2.966)
  s.box(0,6.289,-1.13,width,.124,2.31,wall)
  const g=crossGable(upper,'centre',{x:0,width:4.84,eaves:6.31,rise:2.715,depth:3.683,wall,cover:welsh})
  g.part('apex',{kind:'panel',x:0,y:7.203,width:2.17,height:1.537})
  for(const k of sides)g.beam(k*1.383,6.331,.091,0,8.209,.091,.129,dress)
  g.box(0,6.336,.073,2.743,.138,.172,dress)
  eavesLine(upper,6.31,sides)
}

function school(){
  const source='NHLE 1367893. St Mary’s School, c.1860. Five bays with porch and lancet entrance.'
  const spec=plot('school',[-15345.76,-2921.06],[-15340.89,-2895.65],7.91,4.43,3.94,source)
  const {front:f}=streetRange(spec)
  const end=crossGable(f,'classroom',{x:-9.57,width:6.5,eaves:4.43,rise:3.94,depth:5.2,z:.36,base:-.89,wall,cover:stoneSlate})
  mullions(end,'west',0,3.03,3.69,4.19,3,{cross:true,rise:.537,hood:true,trefoil:true})
  for(const k of sides)end.box(k*3.16,1.73,-.273,.18,5.39,.224,wall)
  quoins(end,4.39)
  for(const x of [-2.01,1.744,5.47,11.449]){
    mullions(f,'class-'+x,x,2.04,x>10?1.92:2.35,2.32,x>10?2:3,{cross:true})
    const dormer=crossGable(f,'dormer-'+x,{x,width:2.872,eaves:4.46,rise:2.04,base:3.41,depth:3.16,z:.194,wall,cover:stoneSlate})
    mullions(dormer,'pair',0,4.36,1.62,1.53,2,{hood:true})
  }
  for(const [x,w,h,r,porch] of [[-5.11,2.72,3.51,1.64,true],[8.494,2.86,4.68,2.93,false]]){
    const g=crossGable(f,'entry-'+x,{x,width:w,base:-1,eaves:h,rise:r,depth:3.93,z:1.43,wall,cover:stoneSlate})
    for(const k of sides)g.box(k*(w/2-.094),h/2-.48,-.781,.188,h+.96,1.55,wall)
    g.obstacle(0,-.72,w,1.44)
    approach(g,0,3.53)
    g.door({id:'entry',width:1.39,height:2.23,kind:'boarded',paint:oak})
    if(porch){
      runMoulding(g,{path:[[-.81,.06,0],[-.81,2.04,0],[-.48,2.51,0],[.48,2.51,0],[.81,2.04,0],[.81,.06,0]],
        plane:'elevation',section:[[-.17,0],[-.17,.123],[-.096,.123],[0,.045],[0,0]]})
      shield(g,{y:3.34,z:.096,size:.66,colour:trim})
    }else{
      hoodMould(g,{spring:2.09,radius:.87,rise:.91,pointed:true,drop:2.09,thickness:.21})
      g.opening({id:'lancet',x:0,y:4.57,kind:'pointed',width:.81,height:1.95,rise:.51,lights:1,bars:0})
    }
  }
  stack(f,12.29,8.43,-3.96,2,dress)
  const wing=streetRange(plot('school-wing',[-15335.86,-2912.59],[-15288.13,-2921.24],9.85,4.57,3.79,source)).front
  for(let i=-6;i<=6;i++){
    const x=i*3.61
    mullions(wing,'classroom-'+i,x,2.29,1.98,2.58,3,{cross:true,rise:i===0?.21:0})
  }
  eavesLine(wing,4.57,sides)
  path([f.survey(-12,3.16),f.survey(12,3.16),[-15344.06,-2881.83],[-15338,-2856.07]],1.82)
}

// The two dormers and keyed arch belong to Old Place, not the school.
// Street View Apr 2025 Zqy9z49gkBtbr5yGKmII2w, and NHLE 1212033.
function oldPlace(){
  const spec=plot('21',[-15340.89,-2895.65],[-15338.72,-2884.34],8.94,6.37,3.37,'Old Place, NHLE 1212033')
  const f=home(spec)
  for(const x of [-3.39,0,3.39]){
    sash(f,'upper-'+x,x,4.63,1.37,1.91)
    if(x)sash(f,'lower-'+x,x,1.71,1.43,1.997)
  }
  ledge(f,3.345)
  f.door({id:'entrance',width:1.214,height:2.218,fanlight:'round',fanHeight:.607,paint:'#dad4c6'})
  keyedSurround(f,{width:1.285,spring:2.338,rise:.612,base:.12,colour:dress})
  approach(f,0,4.03)
  for(const x of [-2.68,2.68]){
    const d=face(f,x,-.468)
    const light=projection(f,'dormer-'+x,d,{width:1.638,base:6.52,top:7.94,depth:2.29,wall:dress})
    light.opening({id:'casement',kind:'casement',x:0,y:7.218,width:1.316,height:1.112,lights:2,rows:3,trim:paint})
    hip(face(d,0,-1.06),1.76,2.22,7.94,.562,stoneSlate)
  }
}

function scrollDoor(f,id,x){
  approach(f,x,3.92)
  f.door({id,x,width:1.11,height:2.19,paint:'#334c46'})
  caseMould(f,x,.11,1.11,2.32)
  for(const k of sides){
    consoleBracket(f,{x:x+k*.753,y:1.99,z:.056,size:.544,colour:trim})
    runMoulding(f,{plane:'elevation',path:[[x+k*1.063,2.61,.31],[x+k*.171,2.982,.31]],colour:trim,
      section:[[-.065,-.33],[-.065,.084],[.01,.084],[.044,.03],[.092,.03],[.092,-.33]]})
  }
  ledge(f,2.451,2.08,x,.293)
  f.box(x,2.483,.154,2.02,.15,.38,dress)
}

// NHLE 1053044 records the eight-window elevation as a five and a
// three. The rightmost light occupies the former cartway.
function wychwood(){
  const f=home(plot('23-25',[-15339.78,-2882.24],[-15334.9,-2861.12],9.43,6.12,3.48,
    'NHLE 1053044, 23 Wychwood and 25, C18 front. Dormer spacing estimated.'))
  quoins(f,6.01)
  for(const [i,x] of [-9.14,-6.41,-3.86,-1.26,1.33,3.69,6.64,9.14].entries()){
    sash(f,'upper-'+i,x,4.39,1.19,1.58,i===6?4:3)
    if(i===1||i===5)scrollDoor(f,'panel-'+i,x)
    else if(i===4){
      f.door({id:'service',x,width:1.06,height:2.12,paint:oak})
      ledge(f,2.36,1.54,x)
    }else sash(f,'lower-'+i,x,1.61,1.27,1.68,i===6?4:3)
  }
  for(const x of [-7.46,-2.38]){
    const g=crossGable(f,'roof-'+x,{x,z:-.44,width:1.73,base:6.26,eaves:7.51,rise:.751,depth:2.67,wall,cover:stoneSlate})
    g.opening({id:'casement',kind:'casement',x:0,y:6.89,width:1.29,height:.99,lights:2,rows:3,trim:paint})
  }
}

function eastHouses(){
  const first=home(plot('south-of-fleece',[-15350.87,-2940.82],[-15348.64,-2929.92],9.82,5.96,3.03,
    'Street View 4Vj1F5wMiGywljtpb7hp4g. Three first-floor sashes over paired stone windows.'))
  for(const x of [-3.29,0,3.29]){
    sash(first,'upper-'+x,x,4.43,1.26,1.56,3,4)
    if(x)mullions(first,'pair-'+x,x,1.639,2.16,1.91,2,{hood:true})
  }
  approach(first,0,5.68)
  first.door({id:'entry',width:1.21,height:2.28,paint:green})
  caseMould(first,0,.1,1.21,2.413)
  pediment(first,{y:2.61,z:.32,width:1.84,rise:.326,round:true})
  quoins(first,5.94)
  ledge(first,5.626,first.w,0,0,true)
  const south=home(plot('south-of-wychwood',[-15334.84,-2860.89],[-15331.78,-2846.23],10.71,5.66,2.83,
    'Street View A_-lsYOw0B6W66gQdUaZRA. South bays obscured by trees, original divisions uncertain.',welsh))
  for(const x of [-5.27,-1.81,1.76,5.21]){
    sash(south,'upper-'+x,x,4.24)
    if(x!==-1.81)sash(south,'lower-'+x,x,1.61,1.42,1.79)
  }
  scrollDoor(south,'entrance',-1.81)
  const last=home(plot('garden-house',[-15330.69,-2827.43],[-15328.26,-2813.84],7.88,5.34,2.55,
    'OS garden enclosure, Street View O-9g3fmwqEPIsV6j_VpZRw. Wall conceals most of front, schedule conjectural.'))
  for(const x of [-4.96,-1.88,1.52,4.71]){
    sash(last,'upper-'+x,x,3.96,1.13,1.39,2,3)
    if(x!==-1.88)sash(last,'lower-'+x,x,1.49,1.25,1.47,2,3)
  }
  approach(last,-1.88,4.21)
  last.door({id:'entrance',x:-1.88,width:1.04,height:2.07,paint:oak})
}

export function witneyGreenSouth(){
  cottages()
  policeStation()
  school()
  oldPlace()
  wychwood()
  eastHouses()
}
