import {witneyCorner} from './witneyCorner.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {run,wall,face,shell,pitch,passage,door,sash,opening,pediment,arch,stack,sides,pi,trim,slate} from '../../architecture/range.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {hedge} from './duckWest.js'

// Corn Street c.1913. OS 25-inch SP3509N, EA metre DSM less DTM.
// Each line follows a separately measured stretch of building line.
// Distances in the schedules are eastings west of the survey origin.
// Bays on unlisted plots, dormer locations and shop fittings inferred.
// No modern shop names or fascia lettering carried back.
const stone='#bead91',cream='#e5ddc8',buff='#cab899',wash='#d9ccb3',brick='#8b5542'
const oak='#593b2e',green='#31463e',red='#73382d',tile='#837462',iron='#31302c'

function light(f,x,y,w){
  opening(f,x,y,w,1.42,2,1,trim)
  f.box(x,y+.83,.08,w+.32,.162,.18,oak)
}

function display(f,x,w,c){
  const p=face(f,x,.24)
  p.box(0,.14,-.132,w,.94,.31,c)
  opening(p,0,1.62,w-.23,2.01,Math.max(2,Math.round(w/.82)),1,c)
  for(const k of sides){
    p.box(k*(w/2-.085),1.41,0,.16,3,.24,c)
    p.box(k*(w/2-.085),2.69,0,.27,.21,.32,trim)
  }
  p.box(0,2.98,-.04,w+.15,.42,.46,c)
  p.box(0,3.23,-.04,w+.26,.115,.62,trim)
}

function dormer(f,x,h,c){
  const d=face(f,x,-.63)
  d.box(0,h+.57,-.91,1.57,1.45,1.86,c)
  opening(d,0,h+.56,1.21,1.08,2,1,trim)
  pitch(face(d,0,-.91,pi/2),0,h+1.27,0,2.25,1.76,.61,tile,c)
}

// Bay keys read left to right from the road. 'a' is a through arch,
// 'g' a closed pair of carriage gates, 't' a three-light window.
function row(a,b,A,B,plots){
  const z=x=>b+(x-a)*(B-b)/(A-a)
  let u=a
  for(const [v,d,h,r,bays,c=stone,attic=[],roof=tile,paint=green,name] of plots){
    const f=run(-u,z(u),-v,z(v))
    u=v
    const w=f.w/bays.length
    if(bays==='a'){
      passage(f,d,h,Math.min(1.49,f.w*.397),2.49,.56,c)
      pitch(f,0,h,-d/2,f.w,d,r,roof,c)
      sash(f,0,h-1.26,1.26,1.39,2)
      continue
    }
    const rear=shell(f,d,h,r,c,roof)
    for(let i=0;i<bays.length;i++){
      const x=(i+.5)*w-f.w/2,key=bays[i],width=Math.min(w*.58,1.29)
      if(key==='d'||key==='p'){
        door(f,x,1.02,2.33,paint)
        if(key==='p')pediment(f,x,2.68,1.98,.47)
      }else if(key==='w')display(f,x,w-.21,paint)
      else if(key==='g'){
        f.box(x,1.19,.036,w-.12,3.09,.11,oak)
        for(let j=1;j<13;j++)f.box(x+(j/13-.5)*(w-.12),1.38,.108,.022,2.68,.043,iron)
        f.box(x,2.83,.063,w,.19,.31,oak)
      }else if(key==='c')light(f,x,1.49,width)
      else if(key==='t')opening(f,x,1.57,Math.min(2.28,w-.39),1.79,3,3,name?paint:trim)
      else sash(f,x,1.58,width,1.73,3)
      if(h>7.6)sash(f,x,4.05,width,1.52,2)
      if(key==='c'||name==='CHEQUERS')light(f,x,h-1.1,width)
      else if(key==='p'&&bays==='sps')f.box(x,h-1.25,.064,1.19,1.56,.14,buff)
      else if(bays==='tptt'){
        opening(f,x,h-1.33,1.41,1.31,2,3,oak)
        arch(f,x,h-.67,.75,.37)
      }else sash(f,x,h-1.19,width,1.47,2)
      opening(rear,x,h-1.21,width,1.18,2,1)
      if(i===0)door(rear,x,.91,2.11,oak)
      else opening(rear,x,1.51,width,1.29,2,1)
    }
    if(name){
      f.box(0,3.05,.21,f.w-.32,.177,.57,oak)
      f.sign(name,0,3.47,.134,Math.min(f.w-.56,5.32),.53,paint,trim)
      f.box(-f.w*.36,4.02,.85,.073,.092,1.91,iron)
      f.box(-f.w*.36,3.41,1.31,.102,1.07,.79,paint)
    }
    for(const x of attic)dormer(f,x*f.w,h,c)
    f.box(0,h-.11,.17,f.w,.115,.14,iron)
    f.box(-f.w/2+.18,h/2,.14,.088,h,.091,iron)
    stack(f,-f.w/2+.59,h+r-.44,-d/2,f.w>8?3:2,brick)
    if(f.w>11||name)stack(f,f.w/2-.58,h+r-.53,-d/2,2,brick)
  }
}

function roundLight(f,x,y,r,depth=.11){
  f.cyl(x,y,depth,r,r,.116,trim,16,0,pi/2)
  f.cyl(x,y,depth+.066,r*.78,r*.78,.035,'#435155',16,0,pi/2)
}

function archedLight(f,x,sill,spring,w){
  const y=(sill+spring)/2,h=spring-sill
  f.cyl(x,spring,.062,w/2,w/2,.114,'#394349',16,0,pi/2)
  f.box(x,y,.073,w,h,.114,'#394349')
  for(const k of sides)f.box(x+k*(w/2+.036),y,.133,.077,h,.144,trim)
  arch(f,x,spring,w/2+.036,w/2+.036,.133,.086,trim)
}

// 40 Corn Street. Christian Messenger 1904 p.242, reproduced by
// My Primitive Methodists (Witney Primitive Methodist chapel). Match
// the iron fence, round-headed triple lights and centre door to that
// view. Janet Gimber, Witney pm.jpg (2023), for the surviving quatrefoil
// and date panel above the later shopfronts. EA ridge about 8.6 m.
function primitiveChapel(){
  const f=run(-15580.27,-3080.37,-15572.04,-3080.32),d=15.94,h=6.14
  f.box(0,h/2-.6,-d/2,f.w,h+1.2,d,stone)
  f.block(0,-d/2,f.w,d)
  pitch(face(f,0,-d/2,pi/2),0,h,0,d+.24,f.w+.18,2.61,slate,stone)
  for(const k of sides){
    const x=k*2.34
    for(const dx of [-.43,0,.43])archedLight(f,x+dx,1.82,4.46,.345)
    for(const j of sides)roundLight(f,x+j*.209,4.88,.212,.166)
    f.box(x,1.73,.138,1.72,.152,.32,trim)
    f.box(x,3.43,.149,1.39,.072,.114,buff)
    for(const dx of [-.699,.699])f.box(x+dx,3.09,.107,.149,2.83,.212,trim)
    arch(f,x,4.41,.765,.821,.167,.154,trim)
    arch(f,x,4.41,.886,.951,.129,.108,buff)
    const pier=k*(f.w/2-.245)
    f.box(pier,2.85,.139,.47,6.65,.318,buff)
    for(let j=0;j<10;j++)f.box(pier,1.17+.511*j,.267,.5,.225,.117,trim)
    f.box(pier,6.25,.146,.57,.174,.43,trim)
    f.gable(pier,6.34,.146,.44,.34,.59,trim,pi/2)
    f.beam(pier,6.25,.128,0,8.87,.128,.109,slate)
    for(const z of [-7.14,-10.27,-13.54]){
      const side=face(f,k*f.w/2,z,k*pi/2)
      archedLight(side,0,1.93,4.43,1.18)
      side.box(0,3.35,.156,1.24,.07,.09,trim)
    }
    const fence=k*2.58
    f.box(fence,.035,1.98,3.04,.38,.28,buff)
    for(let i=-7;i<=7;i++){
      f.box(fence+i*.193,.87,1.98,.036,1.42,.039,iron)
      f.cyl(fence+i*.193,1.63,1.98,.005,.065,.182,iron,4)
    }
    for(const y of [.36,1.43])f.box(fence,y,1.98,3.04,.063,.061,iron)
    f.box(k*1.09,.82,1.98,.114,1.95,.115,iron)
    f.ball(k*1.09,1.86,1.98,.095,.108,.095,iron)
    f.obstacle(fence,1.98,3.04,.248)
  }
  for(let i=0;i<4;i++){
    const t=i*pi/2
    roundLight(f,.324*Math.sin(t),5.79+.324*Math.cos(t),.221,.165)
  }
  f.cyl(0,5.79,.095,.589,.589,.15,trim,24,0,pi/2)
  f.sign('1869',0,7.54,.142,1.04,.32,buff,iron)
  arch(f,0,7.39,.57,.42,.112,.088,buff)
  f.box(0,8.88,0,.327,.298,.319,buff)
  // Three steps behind the railings, with the opening on the street axis.
  for(let i=0;i<3;i++)f.box(0,.069+i*.134,1.24-i*.36,2.04,.143,.36,buff)
  f.box(0,.092,.18,2.04,.598,.36,buff)
  f.cyl(0,2.87,.074,.862,.862,.138,oak,24,0,pi/2)
  f.box(0,1.65,.086,1.72,2.55,.14,oak)
  for(const k of sides){
    for(const y of [1.22,2.21])f.box(.426*k,y,.166,.663,.811,.065,'#614936')
    f.box(k*.985,1.622,.154,.246,2.61,.326,trim)
    f.box(k*.985,2.87,.19,.343,.137,.434,trim)
  }
  arch(f,0,2.87,.98,1.11,.163,.239,trim)
  arch(f,0,2.87,1.147,1.303,.118,.115,buff)
  parcel([f.point(-4,0),f.point(4,0),f.point(4,2.22),f.point(-4,2.22)],gravel)
}

// SP3509N. The little gable immediately east of the open path
// stops short of its neighbour at the bend into the court.
function puckCottage(){
  const {front,rear,ends}=streetRange({
    id:'witney-corn/puck-cottage',period:1913,source:'OS 25-inch SP3509N',
    inferred:'Eaves, return light, dormer and joinery estimated. Retain the adjacent Corn Street building line.',
    from:[-15619.92,-3086.23],to:[-15616.5,-3085.116],depth:5.84,eaves:5.28,
    wall:material('rubble',stone),roof:{rise:2.72,cover:tile},gableEnds:[-1]
  })
  const light=(f,id,x,y,width)=>f.opening({id,x,y,width,height:1.26,kind:'casement',lights:2,rows:3,trim})
  front.door({id:'entry',x:-.83,width:.93,height:2.12,paint:green})
  light(front,'street',.76,1.47,1.18)
  light(front,'bedroom',.12,4.09,1.25)
  light(ends[-1],'lane',-.72,3.99,.91)
  rear.door({id:'court',x:.84,width:.91,height:2.05,paint:oak})
  light(rear,'kitchen',-.78,1.42,1.04)
  light(rear,'upper',-.43,4.03,1.13)
  dormer(front,0,5.28,stone)
  stack(front,-1.18,7.56,-2.92,2,brick)
}

function north(){
  // NHLE 1212580 Croftdown, 1289475 No.32, 1212554 Eagle Tavern.
  // Geograph 3084053 east to west: slate between stone roofs,
  // pale stucco and end stacks. Later pub canopy omitted.
  row(15547.2,-3079.21,15454.1,-3080.7,[
    [15532,9.61,6.53,3.78,'tptt',buff,[-.34,0,.34]],
    [15522,8.81,5.73,2.68,'sps',wash,[-.27,.27]],
    [15516,7.86,6.21,2.78,'wd',cream,[0],tile,red],
    [15507,7.12,5.94,2.98,'wdw',wash,[],tile,red],
    [15502,7.39,5.53,2.52,'dw',cream,[0]],
    [15493.2,8.36,5.69,2.52,'tdt',cream,[],slate,oak,'EAGLE TAVERN'],
    [15483.4,7.71,5.92,2.81,'wdw',wash],
    [15477.3,6.71,5.74,2.36,'ds',stone,[0]],
    [15469.8,8.96,5.81,3.03,'sds',buff],
    [15463.8,8.37,5.91,2.43,'dw',cream,[],slate],
    [15454.1,8.56,5.83,2.49,'sds',stone,[0]]
  ])
  row(15605,-3081.24,15561.3,-3079.58,[
    [15597,5.53,4.32,2.09,'cdcd'],[15589.3,5.72,4.19,2.04,'dcdc'],
    [15581,5.56,4.26,2.21,'cddc',buff]
  ])
  primitiveChapel()
  row(15571.82,-3078.92,15561.3,-3078.93,[
    [15566.49,5.19,4.68,1.88,'ds',stone],[15561.3,5.19,4.69,1.91,'sd',wash]
  ])
  // NHLE 1212582 Ancient House, 1212583 Nos.58–62, 1212584 No.64,
  // 1212653 No.90 and 1289449 Butcher's Arms.
  row(15701.5,-3112.81,15605.4,-3081.5,[
    [15691,6.63,5.64,2.45,'sds',stone,[0]],
    [15681,14.51,6.09,3.3,'dss',buff],
    [15676,6.74,5.14,2.63,'dc'],[15666,6.76,5.21,2.52,'sds',cream],
    [15654,7.41,5.71,2.93,'dssd',stone,[-.23,.23]],
    [15638.9,8.22,6.03,3.01,'ssdss',buff,[-.34,0,.34]],
    [15622,7.24,5.73,2.75,'sdgds',stone,[0]]
  ])
  puckCottage()
  row(15616.5,-3085.116,15605.4,-3081.5,[
    [15611.6,6.65,5.32,2.36,'cd',wash],[15605.4,6.52,5.36,2.68,'sd']
  ])
  row(15844,-3164.85,15702,-3113.06,[
    [15832,7.44,5.73,3.03,'ssds',buff,[.29]],
    [15825,7.01,5.32,2.37,'cd'],[15820,6.35,5.24,2.31,'dc'],
    [15811.8,6.53,5.48,2.59,'sds',wash],[15803.4,6.67,5.53,2.64,'dccd'],
    [15795,6.84,5.49,2.58,'dsd',cream],
    [15786,7.11,5.45,2.69,'sd'],
    [15776,8.87,5.54,2.92,'tdt',stone,[-.29,.29],tile,red,"BUTCHER'S ARMS"],
    [15770,7.31,5.43,2.71,'ds',buff],
    [15765.9,7.34,5.44,2.65,'a'],[15756,7.31,5.51,2.66,'sds',wash],
    [15745.6,7.34,5.45,2.65,'dsd'],[15736.4,7.25,5.48,2.54,'sds',buff],
    [15726,7.19,5.73,2.53,'wdg',stone,[0],tile,oak],
    [15719,7.41,5.73,2.67,'ds'],[15712.4,7.29,5.65,2.76,'sd',cream],
    [15708.6,7.13,5.61,2.74,'a'],[15702,7.04,5.46,2.58,'dc']
  ])
}

function south(){
  witneyCorner()
  row(15463.63,-3067.35,15512.91,-3065.73,[
    [15473.22,6.47,5.51,2.44,'sds',buff],
    [15482.4,7.14,5.74,2.43,'sdw',wash,[],tile,oak],
    [15489,6.49,5.76,2.68,'dw',stone,[0]],
    [15496.5,7.04,5.79,2.76,'sds',cream],
    [15504.3,6.63,5.32,2.41,'dss',stone,[0]],
    [15512.91,7.42,5.43,2.31,'wds',buff]
  ])
  row(15513,-3065.71,15570,-3063.17,[
    [15519.91,6.41,5.46,2.39,'sd',stone],
    [15524.47,6.49,5.49,2.48,'a',buff],
    [15530.2,6.65,5.37,2.31,'ds',buff],
    [15535.31,6.54,5.41,2.28,'dc',stone],
    [15540.02,6.44,5.36,2.27,'cd',cream],
    [15547.08,6.63,6.91,3.14,'sd',stone,[0]],
    [15555,7.32,5.72,2.75,'dss',wash],
    [15561.93,6.68,5.53,2.67,'cd',stone],
    [15570,7.34,5.64,2.89,'dss',buff,[-.24,.24]]
  ])
  // NHLE 1212935 Chequers Inn. The OS puts a projection on
  // the pavement. The present pentice and window lights are later.
  row(15570.1,-3063.04,15650,-3062.18,[
    [15580.43,7.39,5.95,2.61,'ssd',stone],
    [15585.81,6.98,5.74,2.47,'sd',wash],
    [15590.42,7.35,5.72,2.43,'dc'],
    [15594.28,6.06,5.59,2.51,'a'],
    [15602.16,5.69,5.52,2.54,'sds',buff],
    [15609.02,6.12,5.49,2.58,'cd'],
    [15614.11,7.83,7.91,3.37,'sd',cream,[],slate],
    [15621.74,7.41,5.63,2.71,'sds',stone],
    [15629.23,7.06,5.68,2.63,'ds',buff],
    [15637.29,7.34,5.69,2.61,'td',cream,[],tile,green,'CHEQUERS'],
    [15643.19,7.08,5.21,2.34,'dc'],[15650,6.73,5.19,2.42,'cd',wash]
  ])
  row(15650.18,-3062.36,15700.16,-3075.49,[
    [15659,6.77,5.34,2.56,'sds',stone],
    [15668,7.13,5.51,2.73,'dssd',cream],
    [15675.23,6.59,5.39,2.49,'dc',buff],
    [15682.5,6.92,5.32,2.63,'sd',stone],
    [15692,7.21,5.42,2.66,'ssd',wash],
    [15700.16,6.87,5.46,2.57,'dss',buff]
  ])
  // Corner of The Crofts, NHLE 1212939 (63, formerly 65 & 67).
  row(15701,-3076.12,15730,-3090.69,[
    [15709.6,7.61,5.52,2.58,'dsd',stone],
    [15716.93,6.87,5.57,2.65,'sc',wash],
    [15730,6.43,5.53,2.91,'tdss',stone]
  ])
  row(15734.9,-3093.75,15839.21,-3134.62,[
    [15746,7.48,5.96,2.96,'sds',cream,[0]],
    [15751.62,5.54,5.28,2.53,'dc',buff],
    [15758.34,5.62,5.27,2.49,'cd'],
    [15768,5.81,5.26,2.51,'dcdc',stone],
    [15772,5.74,5.28,2.46,'a',stone],
    [15781.11,6.29,5.47,2.52,'sds',wash],
    [15789.6,6.63,5.41,2.61,'dssd',stone],
    [15796.74,6.26,5.14,2.45,'sd',buff],
    [15800.43,6.27,5.14,2.45,'a',buff],
    [15808.63,6.34,5.27,2.54,'dc',cream],
    [15816.34,6.19,5.42,2.61,'sds',stone],
    [15823,6.44,5.47,2.58,'ds',stone],
    [15829.03,6.52,5.43,2.61,'cd',buff],
    [15839.21,7.18,5.51,2.83,'dss',wash,[-.24,.24]]
  ])
}

export function witneyCorn(g){
  // OS 25-inch SP3409. Lowell Place and Swinburn Place at the
  // west end. Irregular runs and rear terraces, openings conjectural.
  // The X over the yard entry is west of the open allotment path.
  // Preserve the small dogleg in the building line at the arch.
  row(15979.1,-3214.53,15941.97,-3200.96,[
    [15960.44,6.69,5.42,2.71,'cdcdcc'],[15949.75,5.74,5.91,2.97,'sdsd',buff],
    [15941.97,7.49,6.05,2.83,'tdt',cream,[],slate]
  ])
  row(15941.97,-3200.96,15929.77,-3196.16,[
    [15938.99,5.29,5.76,2.8,'a'],[15933.61,7.67,5.66,2.44,'dc'],
    [15929.77,5.41,5.63,2.93,'cd',wash]
  ])
  row(15926.11,-3194.84,15877,-3173.14,[
    [15919,6.91,5.77,2.63,'dw',wash],[15904,7.77,5.76,2.8,'dscdss',stone,[-.23,.26]],
    [15886,6.86,5.42,2.68,'cdccdc',buff],
    [15877,6.27,5.12,2.86,'dcd',stone,[0]]
  ])
  row(15867,-3173,15845,-3165.1,[
    [15858,7.11,5.85,3.38,'sds',wash],
    [15845,7.84,6.27,2.97,'sdst',cream,[],slate]
  ])
  row(15846,-3138.1,15876,-3150.2,[
    [15859,6.62,5.83,2.64,'sdsd'],[15876,7.35,6.23,2.88,'cdcdds',buff,[],slate]
  ])
  // Breaks at the lane to Swinburn Place and both ends of plot 56.
  row(15890.1,-3160.09,15932.02,-3177.58,[
    [15903,7.04,5.71,2.39,'sds',wash],[15919.96,6.13,5.22,2.61,'cddccddc'],
    [15926.84,7.35,6.46,3.16,'sd',buff,[.12]],[15932.02,5.67,5.37,2.64,'dc']
  ])
  row(15939.15,-3180.38,15950.27,-3184.89,[
    [15943.21,5.53,5.16,2.62,'dc'],[15950.27,6.41,5.51,2.92,'dsc',buff]
  ])
  row(15959.61,-3188.77,16000.51,-3204.42,[
    [15977,7.22,5.59,2.81,'dcsdc',cream],[15989.42,6.12,5.91,2.87,'sdss',wash,[],slate],
    [16000.51,7.03,5.48,2.54,'cddc',buff]
  ])
  row(16014.23,-3209.83,16063.64,-3228.25,[
    [16028,6.69,5.21,2.51,'dccddc'],[16046,6.94,5.16,2.64,'dcdccddc',buff],
    [16063.64,6.11,5.35,2.62,'cdccdc',stone,[-.3,.31]]
  ])
  swinburn(g)
  lowell()
  north()
  south()
  yards()
}

// Side elevations of back ranges off the covered ways. The long
// service buildings are mapped, their doors and loft lights inferred.
function yards(){
  for(const [a,b,A,B,d,h,r] of [
    [15968.2,3247.9,15961.1,3243.6,3.41,3.02,1.12],
    [15959.3,3242.1,15947.86,3235.21,4.13,4.82,2.32],
    [15964,3215.3,15952.2,3235,4.41,4.34,2.17],
    [15918.3,3210.3,15921.8,3203.2,3.74,4.04,1.83],
    [15915.3,3212.2,15904.9,3206.9,1.91,2.44,.85],
    [15909.6,3195.5,15904.8,3204.2,3.45,3.16,1.44],
    [15861.2,3179.12,15858.9,3183.6,3.53,4.37,1.87],
    [15452,3100,15451,3090,4.53,4.13,2.14],
    [15476,3100,15475,3089,6.16,4.48,2.27],
    [15496,3099,15495,3089,4.53,4.51,2.23],
    [15501,3089,15502,3099,4.64,4.58,2.28],
    [15519,3101.5,15518,3089,5.86,5.14,2.41],
    [15539,3100,15544,3090,5.49,7.93,1.83],
    [15604,3117,15575,3119,5.62,5.49,2.73],
    [15623,3106,15611,3106,5.28,4.77,2.35],
    [15638,3111,15623,3111,7.35,4.11,2.56],
    [15744,3140,15741,3157,4.52,4.51,2.11],
    [15722,3134,15718,3150,4.72,4.36,2.28],
    [15771,3161,15767,3170,6.22,5.04,2.52],
    [15817,3169,15810,3179,5.41,4.48,2.43],

    [15472,3059,15473,3050,4.73,4.33,2.28],
    [15488,3059,15488,3050,4.47,4.63,2.31],
    [15510,3051,15499,3052,5.62,4.82,2.36],
    [15525,3050,15515,3050,6.53,5.12,2.23],
    [15537,3057,15537,3045,4.34,4.31,2.06],
    [15547,3055,15547,3044,5.43,5.87,2.22],
    [15570,3054,15570,3046,4.62,4.12,2.19],
    [15591,3055,15591,3044,4.23,4.33,2.15],
    [15608,3055,15604,3040,5.83,6.13,2.69],
    [15620,3054,15617,3034,6.03,5.07,2.73],
    [15629,3054,15628,3034,5.56,4.67,2.14],
    [15638,3054,15637,3033,5.22,4.93,2.42],
    [15649,3054,15648,3034,5.61,4.19,2.36],
    [15721,3072,15714,3063,6.07,4.25,2.23],
    [15752,3090,15745,3072,5.05,4.57,2.31],
    [15768,3099,15759,3073,4.45,3.21,2.08],
    [15794,3105,15792,3081,7.72,5.14,2.94],
    [15893.1,3148,15899.7,3126.1,5.22,4.23,2.34],
    [15901.4,3129.1,15910.7,3132.3,4.64,3.04,1.82],
    [15926.1,3166.9,15929.41,3156.7,3.98,3.18,1.52],
    [15970.5,3162.9,15959.8,3159.6,4.89,3.39,1.59],
    [16009.2,3173.6,16012.4,3164.3,4.54,4.17,2.16],
    [16017.7,3152.6,16011.4,3150.9,3.55,2.96,1.21],
    // Small gables along the footway into the orchards.
    [15904.53,3095.31,15897.73,3106.03,3.96,3.41,1.67],
    [15913.63,3108.11,15915.74,3101.9,3.81,2.56,1.31],
    [15916.64,3091.95,15918.87,3084.27,11.41,3.54,1.62],
    [15905.61,3095.17,15911.92,3097.04,3.54,2.64,1.03],
    [15898.59,3066.13,15906.55,3066.65,3.52,2.57,1.32],
    [15904.83,3062.12,15904.91,3052.73,4.41,2.85,1.43],
    [15867.83,3120.25,15878.18,3122.68,6.38,3.93,2.14],
    [15880.73,3111.44,15871.25,3109.93,3.42,2.76,1.31],
    [15824.84,3102.13,15824.82,3086.54,5.53,3.67,1.91],
    [15818.95,3079.92,15811.17,3079.57,3.54,2.63,1.17],
    [15824.75,3058.65,15816.54,3060.51,2.66,2.63,1.17]
  ]){
    const f=run(-a,-b,-A,-B)
    const back=shell(f,d,h,r,stone,h>7?slate:tile)
    const n=Math.max(2,Math.round(f.w/4.24))
    for(let j=0;j<n;j++){
      const x=f.w*((j+.5)/n-.5)
      if(j===0)door(f,x,1.48,2.14,oak)
      else opening(f,x,1.53,1.18,1.12,2,1,trim)
      if(h>4){
        opening(f,x,h-1.04,1.08,1.12,2,1,trim)
        if(j%2)opening(back,x,h-1.06,.91,1.08,2,1,trim)
      }
      if(h>7)sash(f,x,4.14,1.03,1.34,2)
    }
  }
}

function cottages(ends,n,d,h,c){
  const f=run(...ends),rear=shell(f,d,h,2.34,c,slate)
  const w=f.w/n
  for(let i=0;i<n;i++){
    const x=w*(i+.5)-f.w/2,k=i%2?-1:1
    door(f,x+k*w*.265,.94,2.16,i%3?green:oak)
    light(f,x-k*w*.165,1.44,1.28)
    light(f,x-k*w*.165,h-1.03,1.19)
    opening(rear,-x,h-1.03,1.06,1.17,2,1)
    door(rear,-x+k*w*.27,.94,2.06,oak)
    if(i%2===0)stack(f,x+w*.41,h+1.81,-d/2,3,brick)
  }
}

// SP3409 Swinburn Place. Twelve and seven small plots facing the
// lane, one break in the roofline. The present houses and gardens
// on the EA survey are replacements. Sills and eaves are inferred.
function swinburn(g){
  cottages([-15949.63,-3137.71,-15973.52,-3144.43],5,4.84,5.12,buff)
  cottages([-15973.52,-3144.43,-15990.66,-3149.16],4,4.68,4.97,stone)
  cottages([-15990.66,-3149.16,-16005.83,-3153.58],3,4.93,5.11,cream)
  cottages([-15911.49,-3127.06,-15928.07,-3131.83],3,4.84,5.22,stone)
  cottages([-15928.07,-3131.83,-15947.16,-3137.04],4,4.53,5.14,buff)
  parcel([[-16013,-3160],[-15946,-3144],[-15912,-3135],[-15912,-3126],[-16012,-3152]],gravel)
  parcel([[-16010,-3148],[-15906,-3118],[-15910,-3100],[-16011,-3124]],lawn)
  path([[-15948,-3140],[-15950,-3132],[-15956,-3109]],1.15)
  for(const [x,z,X,Z] of [[-16000,-3163,-15980,-3158],[-15978,-3157,-15949,-3149],
    [-15940,-3146,-15911,-3138],[-15986,-3189,-15993,-3162],
    [-15973,-3185,-15981,-3159],[-15917,-3163,-15924,-3143],
    [-16012,-3126,-15986,-3119],[-15986,-3119,-15959,-3112],[-15953,-3110,-15921,-3101]])
    wall(x,z,X,Z,1.16,stone)
  // OS SP3409. Keep the rear path across the shared drying ground.
  // The sheet marks orchards and the larger property boundaries.
  // The beds, species and smaller divisions are illustrative.
  const bed={colour:'#826d4b',height:.07,priority:4}
  for(const [a,b,n] of [[-16004,-3145,9],[-15946,-3129,6]]){
    const plot=run(a,b,a+4.89*n,b+1.38*n)
    const w=plot.w/n
    for(let i=0;i<n;i++){
      const u=w*(i+.5-n/2)
      path([plot.point(u,0),plot.point(u,15.8)],.82)
      for(const k of sides)for(let j=0;j<3;j++){
        const x=u+1.31*k,z=5+j*3.54
        path([plot.point(x,z),plot.point(x,z+2.53)],1.36,(j+i+k)%3===0?
          {colour:'#6f803a',height:.24,priority:4}:bed)
      }
      if(i%3===0)broadleaf(g,...plot.point(u+.95,4.58),4.13+.86*Math.cos(i),true)
    }
  }
  path([[-16011,-3148],[-15972,-3137],[-15950,-3131],[-15911,-3120]],1.03)
  parcel([[-15863,-3116],[-15826,-3113],[-15824,-3058],[-15856,-3050]],{colour:'#7f8b46',height:.18})
  parcel([[-15910,-3051],[-15890,-3048],[-15890,-3013],[-15921,-3014]],lawn)
  for(const line of [
    [[-16016,-3149],[-16015,-3127],[-16001,-3077]],
    [[-15939,-3129],[-15946,-3109]],
    [[-15983,-3191],[-15990,-3165]],
    [[-15968,-3184],[-15976,-3160]],
    [[-15929,-3164],[-15934,-3147]],
    [[-15910,-3157],[-15913,-3139]],
    [[-15927,-3016],[-15903,-3012],[-15890,-3011]],
    [[-15897,-3066],[-15894,-3098],[-15889,-3110]],
    [[-15882,-3100],[-15870,-3101],[-15862,-3118]],
    [[-15864,-3109],[-15855,-3050],[-15819,-3059]],
    [[-15881,-3054],[-15855,-3050]],
    [[-15827,-3118],[-15824,-3105]],
    [[-15811,-3078],[-15815,-3057]]
  ])hedge(line,.96)
  for(const [a,b] of [
    [-15992,-3175],[-15982,-3177],[-15972,-3168],[-15955,-3171],
    [-15950,-3158],[-15923,-3157],[-15907,-3143],[-15931,-3111],
    [-15910,-3115],[-15911,-3074],[-15909,-3052],[-15891,-3051],
    [-15901,-3041],[-15920,-3028],[-15907,-3026],[-15894,-3023],
    [-15854,-3108],[-15850,-3092],[-15833,-3096],[-15855,-3087],
    [-15837,-3083],[-15852,-3072],[-15829,-3078],[-15840,-3064],
    [-15849,-3058],[-15831,-3065],[-15876,-3045],[-15863,-3039],
    [-15880,-3127],[-15856,-3126],[-15812,-3099],[-15815,-3089],
    [-15877,-3221],[-15884,-3212],[-15855,-3241],[-15842,-3250],
    [-15822,-3261],[-15806,-3227],[-15833,-3197]
  ])broadleaf(g,a,b,4.83+.71*Math.sin(a+b),true)
}

// OS SP3409 plot 58. Witney & Cogges appraisal §9.2, coursed rubble
// and occasional render. Janet Gimber, lowell.jpg (2023), for the
// two round heads, recessed entrance, bargeboards and 1891 datestone
// of the Mission Hall. EA cross-section has two ridges, 6 and 4.7 m.
// Limewash, side openings and the earlier door leaves are inferred.
function lowell(){
  cottages([-15870,-3195,-15850,-3218],5,5.22,5.11,buff)
  cottages([-15839,-3210,-15858,-3191],5,5.02,5.37,stone)
  cottages([-15802,-3254,-15811.05,-3244.49],2,5.23,5.14,cream)
  cottages([-15811.05,-3244.49,-15819,-3236],2,5.23,5.14,cream)
  cottages([-15821,-3249,-15834,-3257],3,5.04,5.26,stone)
  cottages([-15834,-3257,-15847,-3265],3,5.04,5.26,stone)
  cottages([-15802.7,-3266.3,-15816,-3274.26],3,5.34,4.98,buff)
  cottages([-15816,-3274.26,-15829.6,-3282.42],3,5.34,4.98,buff)
  cottages([-15795.92,-3272.54,-15787.01,-3282.68],3,5.26,5.24,wash)
  const hall=run(-15837.89,-3229.85,-15834.51,-3234.31)
  const end=face(hall,0,-6.04,pi/2)
  end.box(0,1.04,0,12.08,4.56,hall.w,cream)
  end.block(0,0,12.08,hall.w)
  pitch(end,0,3.32,0,12.37,hall.w+.26,2.59,slate,cream)
  const wing=face(hall,-hall.w/2-1.76,-6.81,pi/2)
  wing.box(0,.98,0,6.77,4.08,3.52,stone)
  wing.block(0,0,6.77,3.52)
  pitch(wing,0,3.02,0,6.92,3.73,1.64,slate,stone)
  opening(face(wing,0,-1.76,pi),0,1.62,1.24,1.42,2,2)
  for(const k of sides){
    const side=face(end,0,k*hall.w/2,k>0?0:pi)
    for(const x of [-4.49,-1.58,1.58,4.49])if(k>0||Math.abs(x)>4)
      opening(side,x,1.72,1.29,1.54,2,2,cream)
    archedLight(hall,1.65*k,1.02,2.24,.68)
    hall.box(1.65*k,.95,.102,1.04,.111,.327,trim)
    hall.beam(k*(hall.w/2+.11),3.35,.228,0,6.01,.228,.157,cream)
  }
  door(hall,0,1.47,2.33,oak)
  arch(hall,0,2.49,.914,.763,.143,.103,trim)
  hall.sign('1891',0,4.75,.174,.715,.23,cream,iron)
  arch(hall,0,4.63,.386,.365,.138,.049,iron)
  hall.box(0,4.63,.138,.784,.054,.061,iron)
  hall.cyl(0,6.18,.13,.046,.078,.443,brick,8)
  hall.ball(0,6.24,.13,.088,.091,.088,brick)
  path([hall.point(0,0),hall.point(0,5.77)],1.83)
  for(const [x,z,X,Z] of [[-15800,-3257,-15781,-3245],[-15882,-3200,-15915,-3213]])wall(x,z,X,Z,1.12)
}
