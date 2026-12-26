import {Color} from 'three'
import {archPath} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {run,face,pitch,slate,pi,sides,wall,gradedSill,groundLevel} from '../../architecture/range.js'
import {quadRange} from '../../architecture/masonry/quadRange.js'
import {roofField,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {gableFace} from '../../architecture/gable.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {retain} from '../../core/placement.js'
import {facingDepth} from '../../core/facade.js'
import {industrialRange} from '../../architecture/industrial.js'
import {lantern} from './thomasFabric.js'

const redBrick=new Color('#803d2f'),burnt=new Color('#6e3b32')
const dark='#383633',paint='#344939',tile='#885140',soot='#693e31',trim='#c8ae8c'
const iron=material('iron',dark),stone=material('ashlar',trim),green=material('paint',paint)
const plan='OS 25-inch city and 1910–12 valuation POX0081074. '
const taunt='Taunt POX0116802 HT13706 (1897), POX0116803 HT181, also Woolley, Oxoniensia 75 fig 8, p.79. '
const estimate='Subdivisions, height and service openings inferred within the mapped ranges.'
const id=name=>'lion-brewery/'+name
const brick=tint=>material('brick',tint)

function tiledEnd(f,x,w,y,h,c,board){
  f.gable(x,y,-.08,.16,h,w,c,pi/2)
  if(board){
    f.box(x,y,.046,w,.136,.138,board)
    for(let i=-3;i<=3;i++){
      const rise=h*(1-Math.abs(i)/4)
      f.box(x+i*w/8,y+rise/2,.04,.114,rise,.117,board)
    }
  }
  for(const k of sides)f.beam(x+k*w/2,y,.049,x,y+h,.049,.127,board||soot)
}

// Divide the two measured ends independently. The galleries between
// roofs sit on straight valley boards even where the plot narrows.
function sheds(name,outline,eaves,rise,{n=1,tint='#9c5239',cover=tile,board,party=[],
    source=plan,inferred=estimate,extra=()=>[],cutGable=false}={}){
  const wall=brick(tint)
  const q=quadRange(outline,{id:id(name),period:1907,wall,eaves,party,roof:{rise,cover},source,inferred})
  const {front,rear,plan:[a,b,c,d]}=q
  const point=([x,z],[u,v],i,up)=>[x+(u-x)*i/n,eaves+.063+up,z+(v-z)*i/n]
  const faces=extra(q)
  for(let i=0;i<n;i++){
    for(const k of [0,1])faces.push(...roofField([point(a,b,i+k,0),point(d,c,i+k,0),
      point(d,c,i+.5,rise),point(a,b,i+.5,rise)]))
    for(const f of [front,rear]){
      const w=f.w/n,x=(i+.5-n/2)*w
      if(cutGable&&f===front){
        const g=face(f,0,0)
        gableFace(g,{width:w,base:eaves,eaves,rise,wall})
        q.loft=f.elevation('shutters',g,{width:w,base:eaves,top:eaves+rise,wall})
        for(const k of sides)f.beam(k*w/2,eaves,.052,0,eaves+rise,.052,.127,soot)
      }else tiledEnd(f,x,w,eaves,rise,board?'#dac8a7':wall,board)
    }
  }
  roofPlanes(front,{faces,colour:cover,thickness:.096})
  return q
}

export function light(f,id,x,y,width,height,kind='segmental',lights=3,rows=4,finish=iron){
  f.opening({id,x,y,width,height,kind,lights,rows,bars:kind==='segmental'?1:0,trim:finish,sill:stone})
  if(kind==='segmental'){
    // Follow the glazing ellipse to its actual springers. Short radial
    // headers finish against the spandrel and turn into the reveal.
    const draw=mouldings(f),spring=y+height/2-.23
    const bed=archPath(x,spring,width/2,.23,false,7)
    const head=archPath(x,spring,width/2+.203,.433,false,7)
    for(let j=1;j<bed.length;j++){
      draw(j%3?redBrick:burnt,[...bed[j-1],.042],[...bed[j],.042],[...head[j],.042],[...head[j-1],.042])
      draw(burnt,[...bed[j-1],-.027],[...bed[j],-.027],[...bed[j],.042],[...bed[j-1],.042])
      draw(redBrick,[...head[j-1],0],[...head[j],0],[...head[j],.042],[...head[j-1],.042])
    }
  }else f.box(x,y+height/2+.105,.017,width+.28,.196,.174,stone)
}

export function door(f,id,x,width,height,paired=false){
  const sill=gradedSill(f,x,width)
  f.door({id,x,sill,width,height:height-sill,paint,trim:dark,paired,kind:paired?'boarded':'panelled'})
  f.box(x,height+.1,.027,width+.39,.183,.213,stone)
  f.box(x,sill-.119,.073,width+.22,.228,.352,stone)
}

function pipe(f,x,h){
  const g=retain(f,'lion-spout'),foot=groundLevel(f,x)-.14
  g.cyl(x,(h+foot)/2,.112,.053,.053,h-foot,dark,7)
  for(let y=h-.26;y>foot+.2;y-=2.51){
    g.cyl(x,y,.112,.074,.074,.108,dark,7)
    g.box(x,y,.055,.129,.058,.125,dark)
  }
  g.cyl(x,h-.046,.112,.156,.07,.25,dark,7)
}

function bay(f,id,x,base,y,w,projection,top){
  f.bay({id,x,width:w,frontWidth:w-.61,projection,lights:3,returnLights:1,
    base,y,height:2.056,top,rows:2,surround:green,trim:green,brackets:base>2.9,
    roof:{out:.074,ridge:[[-w*.27,top+.444,0],[w*.27,top+.444,0]],colour:tile,thickness:.065}})
}

// Drinkwater's 1892 offices. Three pairs at pavement level. The first
// two belong to a single gable and its oriel. The much deeper apron
// on the yard side sits directly above the clerk's entrance.
function offices(){
  const eaves=6.28,rise=2.42
  const {front:f,left:l}=sheds('offices',[[-157.14,364.9],[-168.8,366.16],[-168.33,376.6],[-157.82,375.74]],
    eaves,rise,{n:2,tint:'#9a583e',board:paint,party:[1,2],source:taunt+'Graham POX0202407 for paint and glass.',
      inferred:'Paint, disposition behind oriels, stack heights and valley junctions.',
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
  const x=f.w/4
  for(const [i,u] of [-x-1.31,-x+1.31,x].entries())light(f,'pair-'+i,u,1.76,1.72,1.76,'fixed',2,2,green)
  light(f,'upper',x,4.987,2.74,2.053,'fixed',3,2,green)
  bay(f,'street-oriel',-x,3.72,4.98,3.22,.68,6.097)
  f.course({y:3.09,height:.123,depth:.154,material:brick(soot)})
  for(const u of [-f.w/2+.116,0,f.w/2-.103])pipe(f,u,eaves)
  const clerk=l.w/2-2.74
  bay(l,'clerk-oriel',clerk,2.885,4.964,3.37,.82,6.104)
  for(const k of [-1,0,1]){
    const u=clerk+k*.852
    l.box(u,3.366,.825,.767,.713,.047,'#263b2f')
    l.box(u,3.366,.853,.671,.624,.035,paint)
  }
  door(l,'clerk-door',clerk,1.456,2.803)
  bay(l,'wicket',-2.31,.014,1.671,3.32,.73,2.824)
  light(l,'accounts',-2.31,4.944,2.82,1.97,'fixed',3,2,green)
  pipe(l,-.437,eaves)
  for(const [x,z,y] of [[.18,-3.46,9.17],[4.42,-8.93,8.82]]){
    f.box(x,y-1.411,z,1.066,3.41,.687,brick('#8e4c35'))
    for(const dy of [.106,.301])f.box(x,y+dy,z,1.231,.126,.84,brick(soot))
    for(const j of [-1,0,1])f.cyl(x+j*.332,y+.593,z,.113,.135,.469,'#82543e',8)
    f.flue(x,y+.827,z)
  }
}

// Count from the iron yard gate at the bend. Three dark openings
// below three tall transomed lights.
function stores(){
  const e=6.251
  const {front:f,right:r}=sheds('stores',[[-168.8,366.16],[-183,365.71],[-181.75,377.16],[-168.33,376.6]],
    e,2.18,{n:3,tint:'#8d4835',party:[2,3],source:taunt+'POX0202407.',inferred:'Return and depth of the three roof spans.'})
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
  r.box(0,e-.058,.077,r.w,.146,.193,dark)
}

function vent(f,id,x,y,width,height){
  f.aperture({x,width,base:y-height/2,top:y+height/2})
  f.part(id,{kind:'louvre',x,y,width,height})
  f.box(x,y,-.143,width,height,.042,'#262422')
  const rows=Math.ceil(height/.191)
  for(let j=0;j<rows;j++)f.box(x,y+height*((j+.5)/rows-.5),-.031,width,.075,.156,'#735747',0,0,.55)
  for(const k of sides)f.box(x+k*width/2,y,.012,.107,height+.13,.142,dark)
  for(const k of sides)f.box(x,y+k*height/2,.012,width+.18,.117,.173,dark)
}

// The tun room replaces the earlier house in 1895–96. Crawley's
// POX0105608 shows two low segmental lights, one in the middle over
// them, then almost a whole gable of shutters. Omit the later roof
// monitor seen in 1968. The dray face in HT181 is largely blind.
function tunRoom(){
  const e=8.52,rise=2.91
  const {front:f,right:r,left:l,loft}=sheds('tun-room',[[-142.36,361.94],[-150.94,363.96],[-145.04,392.18],[-134.13,391.85]],
    e,rise,{cutGable:true,cover:slate,tint:'#a6553b',source:taunt+'POX0105608, March 1968, original masonry and shutter arrangement.',
      inferred:'Depth of the fermenting floor and extent of the ventilated ridge. Wheel-side openings from industrial analogues.'})
  for(const k of sides)light(f,k<0?'east':'west',k*2.079,1.832,1.854,2.101,'segmental',3,3)
  light(f,'upper',0,5.11,2.078,1.996,'segmental',3,3)
  for(let i=-2;i<=2;i++)vent(f,'grille-'+(i+2),i*1.469,7.595,1.37,1.376)
  for(let i=-2;i<=2;i++){
    const h=2.214-.635*Math.abs(i)
    vent(loft,'roof-'+(i+2),i*.9,e+.044+h/2,.795,h)
  }
  for(const wall of [r,l]){
    const w=wall.w,n=7
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*w/n
      vent(wall,'vent-'+i,u,e-.936,3.09,1.354)
      if(wall===l||i===5)light(wall,'light-'+i,u,5.124,1.89,1.915)
      if(wall===l&&i%2===1)light(wall,'low-'+i,u,1.779,1.677,1.917)
    }
    wall.box(0,e-.071,.094,w,.146,.25,dark)
    for(const u of [-w/2+.117,w/2-.117])pipe(wall,u,e)
  }
  door(r,'dray-entry',-5.755,2.62,3.27,true)
  // The early brick projection in the bend. Door tight to the left,
  // one low sash, a single divided light and a short return to the ridge.
  const {front:bay,right:back}=sheds('yard-office',[[-147.68,377.46],[-150.91,377.78],[-149.1,384.95],[-146.53,384.68]],
    6.269,1.08,{tint:'#804b39',cover:slate,party:[2,3],source:taunt,inferred:'South return, roof behind the visible eaves.'})
  door(bay,'entry',-.878,1.146,2.345)
  light(bay,'desk',.608,1.78,1.082,1.626,'sash',2,2)
  light(bay,'loft',-.766,4.892,1.014,1.786,'sash',2,3)
  for(const u of [-1.933,1.603])light(back,'side-'+u,u,4.826,1.199,1.841,'sash',2,3)
  pipe(bay,-.142,6.269)
  bay.course({y:2.941,height:.148,depth:.221,material:brick(soot)})
}

export function drayYard(){
  offices()
  stores()
  tunRoom()
  yardRanges()
  gallery()
  rearRanges()
  wheelHouse()
  casks()
}

// West of the passage the OS distinguishes the paired wings from
// the long separate range right against the Hamel gardens. Keep the
// gallery seat blank on both sides of the dray route.
function yardRanges(){
  const division=[-168.33,376.6],south=[-167.28,400.51]
  const {front:f,right:yard}=sheds('brewing-shed',[south,[-157.38,400.6],[-157.82,375.74],division],
    7.251,2.83,{party:[2,3],cover:slate,source:taunt+plan,inferred:'Roof and floor heights. The link fixes the upper floor level.'})
  for(const k of sides){
    door(f,'cart-'+k,2.314*k,3.643,3.331,true)
    light(f,'upper-'+k,2.314*k,5.346,2.76,2.134)
  }
  for(let i=-2;i<=2;i++){
    const x=yard.w*i/5
    if(i===2||!i)door(yard,'stores-'+i,x,2.439,2.931,true)
    else light(yard,'ground-'+i,x,1.829,2.313,2.02)
    if(i)light(yard,'loft-'+i,x,5.158,2.897,2.171)
    yard.box(x-yard.w/10+.14,3.553,.026,.287,7.221,.232,brick(soot))
  }
  yard.box(0,7.194,.152,yard.w,.142,.21,dark)
  for(const x of [-yard.w/2+.17,7.38])pipe(yard,x,7.21)
  const {front:w,left:lane}=sheds('racking-room',[[-177.94,400.39],south,division,[-181.75,377.16]],
    6.786,2.356,{party:[1,2],tint:'#954936'})
  for(const k of [-1,0,1]){
    const x=k*w.w/3
    light(w,'high-'+k,x,5.182,1.834,1.697)
    door(w,'shed-'+k,x,2.91,3.219,true)
  }
  for(let i=-2;i<=2;i++){
    const x=i*lane.w/5
    light(lane,'loft-'+i,x,5.117,2.153,1.983)
    if(i===-1)door(lane,'casks',x,2.83,2.62,true)
    else light(lane,'lights-'+i,x,1.833,1.753,1.816)
  }
  pipe(lane,6.997,6.75)
  const {front:side}=industrialRange({id:id('west-range'),period:1907,from:[-186.88,405.37],to:[-187.69,365.06],
    depth:7.11,levels:2,floor:3.136,rise:2.364,wall:brick('#9b543b'),bays:9,doors:[3,6],hoist:3,ironHoist:true,
    segmental:true,rearBays:6,rearDoors:[4],windowWidth:1.6,graded:true,source:plan,inferred:estimate})
  for(let i=1;i<9;i++)side.box((i/9-.5)*side.w,3.337,.012,.293,6.672,.242,brick(soot))
  const back=run(-183.045,365.71,-187.69,365.06)
  const grille=retain(back,'lion-yard-rail')
  for(const k of sides){
    const x=k*(back.w/2-.12)
    grille.box(x,1.59,0,.233,3.467,.231,dark)
    grille.cyl(x,3.384,0,.037,.172,.272,dark,6)
  }
  for(let j=-12;j<=12;j++){
    const x=j*.168
    grille.box(x,1.449,0,.036,2.73,.036,dark)
    grille.cyl(x,2.903,0,.006,.06,.181,dark,5)
  }
  for(const y of [.32,1.44,2.628])grille.box(0,y,0,back.w,.073,.071,dark)
  back.block(0,0,back.w,.09,false)
}

// HT181. The glazed part stops short of the brick bearings. The plain
// boarded apron descends to the two rolled beams, leaving daylight
// under the floor all the way into the cask yard.
function gallery(){
  const f=run(-145.09,387.1,-157.87,387.1)
  const width=f.w,depth=2.748,base=3.787,eaves=6.704,wall=material('wood','#76523c')
  const b=building(f,{id:id('gallery'),period:1907,width,depth,eaves,base,wall,roof:{rise:.684,cover:slate},
    source:taunt,inferred:'Width from the two walls, beam depth and south fenestration estimated.'})
  f.box(0,(base+eaves)/2,-depth/2,width,eaves-base,depth-2*facingDepth,wall)
  for(const p of [f,face(f,0,-depth,pi)]){
    const side=b.elevation(p===f?'front':'rear',p,{base,skin:true})
    for(let i=-2;i<=2;i++){
      const x=i*1.554
      side.opening({id:'link-'+(i+2),x,y:5.516,width:1.404,height:1.55,kind:'fixed',lights:2,rows:2,trim:green,sill:false})
    }
    const boards=retain(side,'gallery-boards')
    for(let i=-23;i<=23;i++){
      const x=i*.264,h=Math.abs(x)<3.87?.914:2.73
      boards.box(x,base+h/2,.01,.027,h,.041,soot)
    }
    for(const y of [base+.091,4.672,6.384,eaves])side.box(0,y,.053,width,.112,.129,dark)
    side.box(0,base-.095,-.184,width,.323,.18,dark)
    for(const y of [base-.25,base+.059])side.box(0,y,-.184,width,.035,.366,dark)
  }
  for(let i=-6;i<=6;i++)f.box(i,base-.074,-depth/2,.108,.165,depth-.473,soot)
  pitch(f,0,eaves,-depth/2,width,depth,.684,slate,wall)
}

// The line of the rear range is fixed by the southern boundary on
// POX0081074. No sheds on parcels 73a or 73b in that valuation. The
// east and west yards connect across the heads of the loading bays.
function rearRanges(){
  const common={period:1907,source:plan+'Woolley, Oxoniensia 75 p.79: 1880 engine house, 1882 shed.',
    inferred:estimate,graded:true,segmental:true}
  const {frame:boiler}=industrialRange({...common,id:id('boiler-house'),from:[-175.84,411.27],to:[-194.57,411.27],
    depth:16.15,levels:2,bays:4,doors:[0,2],rearBays:5,rearDoors:[1],floor:3.914,rise:3.694,
    ends:[],windowWidth:2.459,wall:brick('#8e4a37')})
  lantern(boiler,12.9,12.08,-8.075,2.73)
  const {front:forge,left:end}=sheds('smithy',[[-199.43,415.91],[-217.86,417.84],[-217.86,427.42],[-199.43,427.42]],
    4.774,1.973,{n:2,cover:slate,tint:'#834631',source:common.source})
  for(let i=-1;i<=1;i++){
    const x=i*forge.w/3
    if(i)light(forge,'forge-light-'+i,x,2.596,2.143,1.674,'fixed',5,4)
    else door(forge,'cart',x,3.971,3.268,true)
  }
  light(end,'flank',-1.84,2.576,2.06,1.681)
  pipe(forge,forge.w/2-.138,4.774)
  const {front:d,rear:back}=sheds('maltings',[[-138.475,411.27],[-175.84,411.27],[-175.84,427.42],[-132.92,427.42]],
    8.083,2.757,{n:4,cover:slate,tint:'#8f503a',party:[1,3]})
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
  const {right:r,left:l,rear:b}=sheds('wheel-house',[[-134.13,391.85],[-145.04,392.18],[-132.92,427.42],[-124.31,427.42]],
    6.613,2.693,{tint:'#964b36',cover:slate,party:[0],source:plan+'Woolley pl.8, waterwheel and masonry at bank.',
      inferred:'Water-side aperture spacing, corner of the engine floor and pitch.'})
  for(let i=-3;i<=3;i++){
    const u=i*l.w/7
    light(l,'head-'+i,u,4.94,2.031,1.887)
    if(i!==0)light(l,'low-'+i,u,1.937,1.838,1.595,'fixed',4,4)
    if(i!==-3)l.box(u-l.w/14,3.218,.032,.404,6.696,.357,brick('#784233'))
  }
  l.box(0,6.547,.13,l.w,.145,.213,dark)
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
}

// The low batches visible under the bridge in HT181 are lying on
// their bilges. Fit the chocks to the head hoops, keep the run clear.
function casks(){
  function row(a,b,n){
    const s=run(a,b,a+n*.952,b)
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*.952,foot=groundLevel(s,x,0)
      const wood=j%2?'#956942':'#805333'
      const h=foot+.449
      for(const z of [-.337,.337])s.box(x,foot-.063,z,.953,.197,.123,soot)
      for(const k of sides){
        s.cyl(x,h,.254*k,k>0?.327:.422,k>0?.422:.327,.508,wood,12,0,pi/2)
        for(const z of [.133,.446]){
          const r=.44-z*.188
          s.cyl(x,h,z*k,r,r,.062,dark,12,0,pi/2)
        }
        s.cyl(x,h,.514*k,.289,.289,.028,'#ab8156',12,0,pi/2)
        s.box(x+k*.299,foot+.087,0,.146,.136,.876,soot)
      }
    }
    s.block(0,0,n*.952,1.022,false)
  }
  row(-151.286,376.752,2)
  row(-156.985,384.91,2)
  row(-173.47,409.186,5)
  row(-157.105,409.976,5)
  row(-144.822,409.221,4)
  row(-155.632,408.772,3)
}
