import {gilesAvenueTrees} from './gilesAvenue.js'
import {lambInn} from './lambInn.js'
import {stoneWindow} from '../../core/sash.js'
import {placed} from '../../core/placement.js'
import {masonry,material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {streetRange,projection} from '../../architecture/stoneRange.js'
import {run,face,gradedSill,stack,pitch,sides,pi} from '../../architecture/range.js'
import {gardenIron,ironwork} from '../../architecture/railings.js'
import {gableFace} from '../../architecture/gable.js'
import {parcel,path,lawn} from '../../landscape/cover.js'
import {ivy} from '../../landscape/shoots.js'
import {shrubbery} from '../../university/parksPlanting.js'
import {standard,shrub,tree} from '../../landscape/trees.js'

const ash='#bfaa89',cream='#ded2bc',trim='#e6d7b8',red='#9b604d',slate='#515354'
const green='#273e35',gold='#ecd194',glass='#384041',iron='#353734',oak='#634331'
const stone=material('ashlar',ash),lime=material('render',cream),buff=material('ashlar','#cdb995')
const rubble=material('rubble','#bcaa90'),brick=material('brick','#94604a')
const lead=material('slate',slate),tile=material('tile','#845f4d')
const source="Oxford History, St Giles east tour. Street View March and July 2026, August 2024 at the Pheasant."
const inferred='Heights, rear openings, roof sections, finishes and lost joinery.'
function plot(id,from,to,depth,eaves,rise,wall,evidence,cover=lead){
  return {id:'st-giles/east/'+id,period:1898,from,to,depth,eaves,wall,source:source+' '+evidence,
    inferred,roof:{kind:'pitched',rise,cover}}
}
function range(...args){
  const spec=plot(...args),{front:f,rear}=streetRange(spec)
  const {depth,eaves,roof,wall}=spec
  const n=Math.max(2,Math.floor(f.w/3.2))
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    for(let y=eaves-1.63,j=0;y>1;y-=3.08,j++)window(rear,'room-'+i+'-'+j,x,y,1.09,1.42,2)
  }
  for(const k of f.w>10?sides:[-1])stack(f,k*(f.w/2-.79),eaves+roof.rise-.15,-depth/2,3,wall===lime?red:ash)
  return f
}
function window(f,id,x,y,width,height,lights=3,kind='sash',rows=4){
  f.opening({id,x,y,width,height,lights,kind,rows})
}
function row(f,id,axes,y,w,h,n=3,kind='sash',rows=4){
  axes.forEach((x,i)=>window(f,id+'-'+i,x,y,w,h,n,kind,rows))
}
function entry(f,x,paint=green,width=1.17,height=2.22,id='door'){
  const sill=gradedSill(f,x,width)
  f.door({id,x,width,height,paint,trim,sill,fanlight:'festoon',fanHeight:.43})
  const top=sill+height+.43
  for(const k of sides){
    f.box(x+k*(width/2+.142),sill+(height+.43)/2,.057,.158,height+.43,.21,trim)
    f.box(x+k*(width/2+.142),top,.1,.238,.149,.32,ash)
  }
  f.box(x,top+.151,.081,width+.54,.17,.31,trim)
  f.box(x,top+.279,.166,width+.69,.087,.54,trim)
}
function cornice(f,y,w=f.w){
  for(const [dy,h,d] of [[-.24,.091,.17],[-.13,.14,.24],[0,.126,.43],[.104,.078,.52]])
    f.box(0,y+dy,.038,w,h,d,trim)
}
function pediment(f,x,y,w,r,z=.18){
  f.gable(x,y,z-.17,.36,r,w,stone,pi/2)
  f.box(x,y,z,w+.16,.136,.34,trim)
  for(const k of sides)f.beam(x,y+r,z,k*w/2+x,y,z,.161,trim)
}
function rail(f,x,z,w,base,top){
  const height=top-base
  ironwork(placed(f,x-w/2,z,0,base),{width:w,height,rails:[.13,height-.15],colour:iron})
}

// The gable is cut separately so an attic casement can pass the eaves.
function gable(f,id,x,y,w,lift,rise,wall,kind,lights,aperture,cover=lead){
  const s=face(f,x,.154),eaves=y+lift
  gableFace(s,{width:w,base:y,eaves,rise,wall})
  const b=f.elevation(id,s,{width:w,base:y,top:eaves+rise,wall})
  window(b,'attic',0,y+.81,aperture,1.23,lights,kind,3)
  const d=3.6
  if(lift>0)f.box(x,y+lift/2,-d/2-.008,w,lift,d,wall)
  for(const k of sides){
    s.box(k*w/4,eaves+rise/2,-d/2,w/2/Math.cos(Math.atan2(2*rise,w))+.11,.1,d+.21,cover,0,-k*Math.atan2(2*rise,w))
    s.beam(0,eaves+rise,.048,k*w/2,eaves,.048,.125,trim)
  }
  s.gable(0,eaves,-d/2-.16,d,rise,w,wall,pi/2)
}

// POX0119039, 1890–1900. South Buildings demolished 1881; neither
// Trinity's Dolphin Gate nor Maufe's balcony here until 1947–48.
function dolphin(){
  const from=[243.7,-108],to=[249,-85],s=run(...from,...to)
  const b=building(s,{...plot('2-4',from,to,.48,3.45,0,rubble,'POX0119039.'),width:s.w})
  const split=-s.w/2+6
  for(const [id,l,r,h] of [['wicket',-s.w/2,split,3.45],['garden',split+.98,s.w/2,2.76]]){
    const f=face(s,(l+r)/2,0)
    f.box(0,h/2-.45,-.32,r-l,h+.9,.32,rubble)
    const wall=b.elevation(id,f,{width:r-l,base:-.9,top:h,wall:rubble,skin:true})
    if(id==='wicket')wall.door({id:'postern',x:-.53,sill:.095,width:.9,height:2.02,paint:oak})
    f.box(0,h,-.23,r-l,.21,.67,trim)
    f.block(0,-.24,r-l,.48)
  }
  s.box(split+.49,1.02,-.24,.98,3.83,.48,rubble)
  s.gable(split,2.76,-.24,.471,.69,1.96,rubble,pi/2)
  s.beam(split,3.45,-.24,split+.98,2.76,-.24,.22,trim)
  s.block(split+.49,-.24,.98,.48)
}

function middleton(){
  // NHLE 5/526. Infer the 1898 openings from the c.1901–04
  // Doulting refronting, retaining older stone. The centre porch
  // stops one stage short of the balustrade; only its light is a sash.
  const from=[208.87,-276.45],to=[213.05,-256.45],s=run(...from,...to)
  const width=s.w,depth=13,eaves=10.42,wall=material('weatheredAshlar','#bda787')
  // The passage follows the inn's bearing. Narrow the hall at the
  // back to carry that same clearance through to the stable yard.
  const a=width/2,offset=1.59
  const outline=[[-a,0],[a,0],[a,-depth],[-a+offset,-depth]].map(v=>s.survey(...v))
  const b=building(s,{...plot('11',from,to,depth,eaves,2.92,wall,'NHLE 5/526; POX0410075.'),width,outline})
  s.footprintPolygon([[-a,0],[a,0],[a,-depth],[-a+offset,-depth]])
  s.obstacle(offset/2,-depth/2,width-offset,depth)
  const f=b.elevation('front',s,{base:-1.29,skin:true})
  const back=b.elevation('rear',face(s,offset/2,-depth,pi),{width:width-offset,base:-1.29,skin:true})
  const lane=face(s,-a+offset/2,-depth/2,-pi/2-Math.atan2(offset,depth))
  const w=Math.hypot(offset,depth)
  lane.box(0,4.56,-.2,w,11.72,.4,wall)
  lane.obstacle(0,-.2,w,.4)
  const garden=b.elevation('drive',face(s,a,-depth/2,pi/2),{width:depth,base:-1.29,skin:true})
  for(const y of [1.95,5.31,8.65]){
    row(back,'yard-'+y,[-7,-3.5,0,3.5,7],y,1.55,1.69,2,'square')
    row(garden,'drive-'+y,[-4,0,4],y,1.55,1.69,2,'square')
  }
  pitch(s,offset/4,eaves,-depth/2,width-offset/2,depth,2.92,lead,wall)
  for(const k of sides)stack(s,k*8.55,13.22,-depth/2,3,ash)
  const axes=[-8,-4,4,8]
  for(let j=0;j<3;j++){
    const y=[1.95,5.31,8.65][j]
    row(f,'cross-'+j,axes,y,2.29,j===2?1.51:1.97,3,'square',5)
    if(j===2)window(f,'centre',0,y,1.78,1.51,2,'square')
    f.box(0,y+(j===2?.91:1.15),.063,f.w,.154,.34,trim)
  }
  const porch=projection(f,'porch',face(f,0,1.27),{width:3.55,depth:1.27,base:-.42,top:6.7,wall:stone})
  entry(porch,0,oak,1.61,2.41)
  window(porch,'landing',0,5.26,1.61,1.9,2)
  pediment(porch,0,6.68,3.63,.91)
  f.obstacle(0,.64,3.55,1.28)
  cornice(f,10.3)
  f.box(0,11.2,0,f.w,.166,.36,trim)
  for(let i=0;i<=56;i++){
    const x=f.w*(i/56-.5)
    if(i%14===0)f.box(x,10.78,0,.41,.83,.4,stone)
    else f.box(x,10.78,0,.159,.83,.198,trim)
  }
}

function lamb(s){
  const from=[207.97,-285.8]
  lambInn(s,from,[208.87,-276.45])
  // No 13 remains an independent shop.
  const f=range('13',[207.18,-289.47],from,10.4,11.64,2.41,lime,'Oxford History, No 13, 1867 sale.')
  f.shop({id:'shop',width:f.w-.09,tint:oak,entry:-1})
  for(const [i,y] of [5.12,7.94,10.39].entries()){
    window(f,'room-'+i,0,y,1.48,i===2?1.33:1.86)
    f.box(0,y+(i===2?.8:1.05),.1,1.79,.132,.38,trim)
  }
}

// The storey above the modillion cornice of No 14 belongs to it
// alone. No 15 has four closer lights and its door against No 14.
function campion(){
  const f=range('14',[205.24,-295.34],[207.18,-289.47],12,12.51,1.84,buff,'NHLE 5/528.')
  for(let i=1;i<9;i++)f.course({y:i*.379,height:.028,z:.011,depth:.044,material:'#998771'})
  entry(f,-1.91,green,1.06)
  row(f,'ground',[0,1.91],1.78,1.02,1.64)
  const a=[-1.91,0,1.91]
  row(f,'piano',a,5.27,1.15,2.32,2,'casement',5)
  row(f,'second',a,8.36,1.08,1.7)
  row(f,'third',a,11.17,1.07,1.45)
  for(const x of a)f.box(x,2.96,.092,.271,.4,.261,trim)
  pediment(f,0,6.62,1.91,.52)
  for(const k of sides)f.box(k*.653,6.49,.1,.181,.32,.281,trim)
  cornice(f,9.82)
  for(let i=-9;i<=9;i++)f.box(i*.313,9.61,.142,.118,.173,.218,trim)
  const g=range('15',[202.4,-303.25],[205.24,-295.34],12,10.01,2.54,buff,'Oxford History, No 15.')
  const axes=[-3,-1,1,3]
  entry(g,3,oak,1.19)
  row(g,'breakfast',axes.slice(0,3),1.94,1.09,1.84)
  row(g,'drawing',axes,5.37,1.16,2.21)
  row(g,'bed',axes,8.55,1.12,1.33)
  cornice(g,3.39)
  cornice(g,9.95)
  rail(g,-.89,.52,6.36,0,1.02)
}

// Narrow enclosed gardens in Minn POX0108500. The rails set the
// depth. Keep low at the bows, breaking for the actual door axis.
// Bed widths and planting behind the masonry are inferred.
function beds(s,f,a,b,depth,height){
  const p=(x,z)=>f.survey(x,z)
  parcel([p(a,.04),p(b,.04),p(b,depth),p(a,depth)],{...lawn,priority:17})
  shrubbery(s,p(a+.345,depth-.48),p(b-.345,depth-.48),.615,height)
}

// POX0097535 and POX0072145 (1890). Four little pediments, the inner
// pair partly masked by the big one. The street gate stands a little
// north of the door in both views. Keep the service lane to its south.
function judges(s){
  const f=range('16',[199.5,-328.8],[204,-312],14,9.43,3.51,stone,'POX0097535, POX0072145.')
  const axes=[-6.69,-4.46,-2.23,0,2.23,4.46,6.69]
  for(const x of axes){
    window(f,'chamber-'+x,x,7.16,1.25,2.72,3,'sash',6)
    if(x)window(f,'parlour-'+x,x,3.06,1.28,2.69,3,'sash',6)
  }
  entry(f,0,oak,1.63,2.56)
  for(const k of sides)for(let i=0;i<14;i++)
    f.box(k*(f.w/2-.32),.35+i*.65,.018,i%2?.53:.71,.618,.15,buff)
  for(const x of [-3.41,3.41])f.box(x,4.64,.079,.269,9.34,.216,buff)
  cornice(f,5.17)
  cornice(f,9.36)
  for(const x of [-6.5,-2.12,2.12,6.5])gable(f,'dormer-'+x,x,9.61,1.71,1.49,.51,buff,'sash',2,1.21)
  pediment(f,0,9.47,7.19,1.72,.39)
  const z=3.94
  for(const k of sides){
    const w=f.w/2-1.46,x=k*(1.46+w/2)
    f.box(x,.398,z,w,1.91,.42,stone)
    f.box(x,1.39,z,w,.15,.51,buff)
    f.block(x,z,w,.42)
    rail(f,x,z,w,1.45,3.16)
    for(const u of [k*1.46,k*(f.w/2-.27)]){
      f.box(u,1.29,z,.57,3.73,.59,stone)
      f.box(u,3.16,z,.774,.17,.79,trim)
      f.cyl(u,3.42,z,.146,.208,.37,trim,10)
      f.ball(u,3.72,z,.214,.282,.214,ash)
      f.cyl(u,3.97,z,.174,.095,.114,trim,10)
      f.obstacle(u,z,.58,.59)
    }
  }
  path([f.survey(0,0),f.survey(0,z+.42)],2.18)
  for(const k of sides){
    beds(s,f,k<0?-8.48:1.31,k<0?-1.31:8.48,3.71,1.29)
    const gate=face(f,k*1.147,z-.296,pi/2)
    ironwork(gate,{width:1.121,height:3.226,rails:[.17,1.426,3.079],lattice:true})
    gate.beam(0,3.207,0,1.12,3.69,0,.074,iron)
    for(const y of [.307,2.782])gate.cyl(0,y,0,.052,.052,.157,iron,10)
  }
  standard(s,...f.survey(5.61,2.27),10.26,'lime',{spread:.79})
}

function lodgingHouses(s){
  const f=range('17-19',[196,-345],[199.5,-328.8],12,10.27,2.81,buff,'POX0108500, 1911; Oxford History, Nos 17–19.')
  for(const k of sides){
    const x=k*5.49
    window(f,'upper-'+k,x,8.61,2.38,1.37,4,'casement')
    window(f,'lower-'+k,x,5.28,2.39,1.92,4,'casement')
    if(k<0)window(f,'ground',x,1.91,2.39,1.87,4,'casement')
    else{
      entry(f,4.92,'#344157',1.02)
      window(f,'hall',6.73,1.83,.86,1.69,2)
    }
  }
  window(f,'attic',0,8.61,2.73,1.37,4,'casement')
  f.bay({id:'garden',width:3.9,projection:1.03,frontWidth:3.06,joinery:'casement',lights:4,
    tiers:[{y:1.91,height:1.86},{y:5.28,height:1.93}],base:-.31,top:6.54,courses:[3.41],surround:buff})
  for(const y of [3.41,7.09,10.18])f.box(0,y,.034,f.w,.157,.3,trim)
  for(const x of [-2.63,2.63])f.box(x,4.91,.12,.105,10.21,.113,iron)
  f.box(-2,.27,3.27,12.48,1.35,.42,stone)
  f.block(-2,3.27,12.48,.42)
  f.box(-2,.955,3.27,12.52,.096,.482,buff)
  gardenIron(f,{x:-2,z:3.27,width:12.48,hand:1,bed:1.003,top:1.711,leaf:.68})
  rail(f,6.9,3.27,2.53,0,1.13)
  beds(s,f,-8.16,4.09,3.02,1.17)
  standard(s,...f.survey(-4.184,1.941),11.96,'elm',{spread:.86})
  path([f.survey(4.92,.14),f.survey(4.92,3.78)],1.19)
  const g=range('20',[193,-361],[196,-345],13,10.83,2.6,lime,'Oxford History, No 20, bow-windowed breakfast parlour.')
  g.bay({id:'breakfast',x:-4.39,width:5.76,frontWidth:2.72,projection:1.31,lights:1,columns:3,
    aperture:1.31,returnAperture:1.07,returnColumns:3,rows:5,tiers:[{y:2.08,height:2.14},{y:5.64,height:2.32}],
    base:-.56,top:7.28,courses:[3.74],surround:lime})
  entry(g,0,green,1.38,2.45)
  for(const x of [2.88,5.89])window(g,'lower-'+x,x,2.08,1.26,2.14)
  row(g,'drawing',[0,2.88,5.89],5.64,1.3,2.32)
  row(g,'attic',[-5.89,-2.88,0,2.88,5.89],9.01,1.27,1.37)
  cornice(g,10.61)
  for(const k of sides){
    rail(g,4.57*k,1.83,6.81,.1,1.32)
    beds(s,g,k<0?-7.91:1.19,k<0?-1.19:7.91,1.754,k<0?.438:.817)
  }
  path([g.survey(0,.06),g.survey(0,2.16)],1.61)
  standard(s,...g.survey(4.87,.977),9.842,'lime',{spread:.86})
}

// POX0077919 (1881). The chamfered stack of windows is three storeys
// high. The two little lights above it belong to the gable itself.
function blackHall(scene){
  const from=[187.4,-377],to=[189,-370],s=run(...from,...to)
  const depth=14.5,eaves=10.28,rise=3.91,width=s.w
  const b=building(s,{...plot('21',from,to,depth,eaves,rise,stone,'POX0077919.'),width})
  s.box(-.08,eaves/2-.63,-depth/2,width-.16,eaves+1.26,depth-.32,stone)
  s.block(0,-depth/2,width,depth)
  pitch(face(s,0,-depth/2,pi/2),0,eaves,0,depth,width,rise,lead,stone,[])
  for(const [name,p] of [['front',s],['garden',face(s,0,-depth,pi)]]){
    gableFace(p,{width,base:-1.26,eaves,rise,wall:stone})
    const end=b.elevation(name,p,{base:-1.26,top:eaves+rise})
    window(end,'attic',0,11.06,1.85,1.25,2,'square')
    for(const k of sides)end.beam(0,eaves+rise,.094,k*width/2,eaves,.094,.18,trim)
    if(name==='garden')ivy(p,[[3.019,3.17,.127,1.14,3.63],[1.662,3.31,.202,1.85,.616],[-2.97,2.77,.167,.719,2.99]])
    if(name==='garden')for(const y of [1.93,5.09,8.05])row(end,'rear-'+y,[-1.62,1.62],y,1.27,1.65,2)
  }
  const side=b.elevation('south',face(s,width/2,-depth/2,pi/2),{width:depth,base:-1.26,skin:true})
  for(const y of [1.93,5.09,8.05])row(side,'side-'+y,[-4.29,0,4.29],y,1.55,1.72,2,'square')
  for(const y of [3.35,6.61,9.45])side.box(0,y,.06,depth,.16,.26,trim)
  stack(s,0,14,-5.31,3,ash)
  const f=b.elevation('bay',s,{base:-1.26,top:eaves})
  f.bay({id:'cross',width:4.13,frontWidth:2.83,projection:.89,joinery:'square',lights:4,rows:5,
    base:-.61,top:9.35,tiers:[{y:1.93,height:1.86},{y:5.09,height:2.19},{y:8.05,height:2.14}],
    courses:[3.35,6.61],surround:stone})
  for(const y of [3.35,6.61,9.45])f.box(0,y,.06,f.w,.16,.26,trim)
  f.cyl(0,14.44,.19,.049,.121,.653,trim,8)
  const g=range('21-wing',[186,-385],[187.4,-377],11,6.73,2.14,stone,'POX0077919, entrance before alteration.')
  entry(g,2.66,oak,1.06,1.94)
  row(g,'ground',[-2.54,-.82,.91],1.73,.88,1.51,2)
  row(g,'first',[-2.54,0,2.54],4.94,1.17,1.87)
  g.box(0,3.35,.06,g.w,.161,.26,trim)
  // POX0108739 looks from the east across the inner lawn. Retain
  // the conifer to one side, clear of the long view of the gable.
  parcel([[201.9,-381.21],[218.1,-387.25],[221.73,-371.07],[207.44,-365.81]],lawn)
  standard(scene,209.41,-372.51,10.464,'pine',{spread:1.34})
  shrubbery(scene,[205.22,-379.46],[219.75,-383.61],1.85,2.21)
  path([[189.23,-364.31],[193.31,-366.14],[201.16,-368.13],[211.27,-371.21]],2.47)
  // NHLE 1065706. Retain the break between the two piers.
  const boundary=run(189,-370,193,-361)
  for(const k of sides){
    const span=boundary.w/2-1.58,u=k*(1.58+span/2)
    boundary.box(u,.91,-.21,span,2.91,.42,rubble)
    boundary.box(u,2.41,-.21,span,.139,.58,buff)
    boundary.block(u,-.21,span,.42)
    boundary.box(1.67*k,1.27,-.21,.56,3.31,.56,stone)
    boundary.box(1.67*k,2.97,-.21,.75,.21,.75,buff)
  }
  const wall=run(183,-399,186,-385)
  wall.box(0,1.28,-.23,wall.w,3.89,.46,rubble)
  wall.box(0,3.26,-.23,wall.w,.19,.57,buff)
  wall.block(0,-.23,wall.w,.46)
}

// POX0108698 (1913) looking north. The shop projects beyond the
// four-storey rebuild next door. NHLE 5/533 describes its three gables.
function northEnd(s){
  const f=range('22-23',[181,-413],[183,-399],9,6.62,3.26,lime,'POX0108698; NHLE 5/533.')
  const step=f.w/3
  for(let i=-1;i<=1;i++)gable(f,'roof-'+i,i*step,6.62,step-.09,.36,2.91,lime,i<0?'sash':'casement',2,1.65)
  window(f,'north',-3.67,5.12,1.41,1.92)
  row(f,'south',[2.14,3.42],5.12,1.09,1.92,2)
  f.shop({id:'shop',x:-3.64,width:6.05,tint:'#473f38',entry:-1})
  row(f,'parlour',[1.32,2.39,3.46],1.81,.96,1.89,2)
  entry(f,5.84,oak,1.08,2.01)
  const g=range('24-26',[184.31,-448.4],[184.93,-413],14.1,13.54,3.79,brick,'POX0108698; Oxford History, 24–29, c.1920.')
  for(let i=-1;i<=1;i++){
    const u=i*g.w/3
    const pair=[u-3.04,u+3.04]
    for(const [j,x] of pair.entries()){
      g.bay({id:'sash-'+i+'-'+j,x,width:3.12,frontWidth:1.78,projection:1.03,columns:3,returnColumns:2,
        lights:1,tiers:[{y:2.14,height:2.31},{y:5.93,height:2.46}],base:-.31,top:7.53,courses:[3.78],surround:buff})
      pediment(g,x,13.41,2.58,.68)
    }
    entry(g,u,green,1.34,2.54,'hall-'+i)
    window(g,'landing-'+i,u,5.91,1.34,2.26)
    row(g,'chamber-'+i,[u-3.04,u,u+3.04],9.28,1.38,2.02)
    row(g,'attic-'+i,[u-3.04,u,u+3.04],12.19,1.23,1.63)
    // POX0108698, 1913. Little turf between the pairs of bays
    // and the low iron front, with a clipped mass at the north end.
    for(const k of sides){
      rail(g,u+k*3.41,3.24,4.68,.13,1.17)
      beds(s,g,u+k*3.41-2.33,u+k*3.41+2.33,3.19,.534)
    }
    path([g.survey(u,.15),g.survey(u,3.54)],1.55)
    if(i===-1)for(const x of [-4.83,-4,-3.09])shrub(s,...g.survey(u+x,1.97),1.924)
    if(i<1)stack(g,u+g.w/6,17.15,-7.05,5,red)
  }
  cornice(g,10.64)
  cornice(g,13.51)
  const shop=range('27',[181.13,-453.54],[181.37,-448.4],9,5.83,2.51,rubble,'POX0108698; Oxford History, cabinet maker.')
  shop.shop({id:'shop',tint:oak,entry:1})
  for(const k of sides)gable(shop,'loft-'+k,1.39*k,5.83,2.68,.61,1.89,lime,'casement',2,1.23)
  const pair=range('28-29',[180.56,-465.67],[181.13,-453.54],10,9.59,2.31,brick,'POX0108698.')
  const axes=[-5.04,-3.04,-1.04,1.04,3.04,5.04]
  for(const k of sides)entry(pair,k*1.04,oak,1.08,2.12,'door-'+k)
  row(pair,'parlour',[-5.04,-3.04,3.04,5.04],1.84,1.41,1.98)
  row(pair,'drawing',axes,5.1,1.37,2.22)
  row(pair,'upper',axes,8.11,1.28,1.62)
  pair.box(0,3.37,.042,pair.w,.18,.21,trim)
  stack(pair,0,11.74,-5,4,red)
  // OS north inset: the corner stops short of the Keble Road kerb.
  // Dgd4pBbLuyBZeK7U7qJXlw, July 2026: exposed brick round the
  // return and a narrow light either side of the broad casement.
  const inn=plot('30',[180.19,-475.24],[180.56,-465.67],9.5,6.56,3.18,lime,'NHLE 5/535; POX0108698.',tile)
  const {front:pub,ends,rear}=streetRange({...inn,gableEnds:[-1],gableWall:brick})
  const flank=ends[-1]
  for(const [i,y] of [1.77,4.92].entries()){
    window(flank,'centre-'+i,0,y,1.925,1.62,4,'casement',4)
    for(const k of sides)window(flank,'side-'+i+'-'+k,k*2.236,y,.779,1.54,2,'casement',4)
    row(rear,'yard-'+i,[-2.83,0,2.83],y,1.22,1.5,2,'casement')
  }
  stack(pub,3.65,9.59,-4.75,3,red)
  for(const k of sides){
    const x=2.38*k
    gable(pub,'gable-'+k,x,6.56,4.37,.68,3.12,lime,'casement',5,2.51,tile)
    pub.bay({id:'oriel-'+k,x,width:2.76,projection:.49,joinery:'casement',lights:6,brackets:true,
      y:5.07,height:1.83,rows:4,surround:lime})
    window(pub,'bar-'+k,x,1.82,2.63,1.67,4,'casement')
  }
  entry(pub,0,green,1.13,2.04)
  pub.sign('PHEASANT INN',0,3.41,.115,4.86,.47,green,gold)
}

export function gilesEast(s){
  dolphin()
  middleton()
  lamb(s)
  campion()
  judges(s)
  lodgingHouses(s)
  blackHall(s)
  northEnd(s)
  function edge(x,z,X,Z){
    const a=(x+X)/2,b=(z+Z)/2
    return [placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0),Math.hypot(X-x,Z-z)]
  }
  // Back wings and stables. Keep the passage south of the inn open.
  for(const [x,z,X,Z,d,h] of [
    [216,-294,235,-300,4.6,5.67],
    [217,-314,230,-318,4.7,5.38],[211,-341,221,-344,4.81,5.6],
    [196,-413,201,-388,4,4.52],[198.94,-444.31,215,-449,3.8,4.71],
    [189,-456,205,-461,3.23,3.95],[189,-470,209,-476,4.57,4.81],
    [206,-483.8,208.3,-476,4.17,4.38]
  ]){
    const [f,w]=edge(x,z,X,Z)
    masonry(f,0,h/2-.37,-d/2,w,h+.74,d,ash)
    f.block(0,-d/2,w,d)
    pitch(f,0,h,-d/2,w,d,1.86,slate,ash)
    f.box(-w*.27,1.26,.059,2.15,2.52,.16,'#65483a')
    for(const k of [-1,0,1])f.box(-w*.27,1.28+k,.153,2.16,.11,.07,'#413428')
    for(let i=0;i<w*.4;i+=3.16)stoneWindow(f,i,1.97,1.26,1.46,3,trim,glass)
  }
  for(const ab of [[190,-478.77,207,-485.76],[207,-485.76,218,-450],[218,-450,226,-437],[191,-439,226,-449],[191,-424,231,-437],[191,-418,239,-429],[202,-373,262,-400],[201,-363,270,-390],[211,-341,285,-370],[230,-318,270,-335],[213.05,-256.45,224,-259.2]]){
    const [f,w]=edge(...ab)
    masonry(f,0,.78,0,w,2.47,.39,ash)
    f.box(0,2.05,0,w,.15,.53,trim)
    f.block(0,0,w,.39)
  }
  for(const [x,z,h] of [[201,-457,9],[215,-431,7],[216,-407,13],[232,-416,11],[246,-399,9],[220,-385,10],[231,-361,9],[256,-370,13],[225,-328,8],[238,-337,10]])tree(s,x,z,h)
  gilesAvenueTrees(s)
}
