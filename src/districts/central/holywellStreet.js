import {brooksGarden,bathGarden} from './holywellYards.js'
import {throughPassage} from '../../architecture/passage.js'
import {entranceDepth,recessedEntrance} from '../../architecture/entrance.js'
import {crossGable} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {run,face,pitch,stack,wall,gradedSill,brickHead,arch,pi,sides,trim,stone,iron,oak,brick,slate} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {facingDepth} from '../../core/facade.js'

// Holywell in 1907. Survey metres from OS 25-inch north and east insets,
// house numbers checked against S. Jenkins, Oxford History, Holywell plan.
// Keep the changes in bearing and the separate ground datum of each plot.
// The plates bracket the street date. Paint, rear lights and the sections
// through the back kitchens are estimates. EA roof groups from the survey.
const lime=material('render','#d8ccb6'),wash=material('render','#e0d8c6')
const straw=material('render','#cdb995'),pink=material('render','#d3b6a1')
const buff=material('ashlar','#c1aa84'),rubble=material('rubble','#bfaf93')
const red=material('brick','#9b604c'),tiles=material('tile','#795143'),grey=material('slate',slate)
const white='#e3dac6',green='#29463f',umber='#513c32',pipe='#49453e'
const centre='Oxford History 24–33. POX0066121, POX0103837 (1913) and POX0149532 (1907), POX0149533 (1913).'

function light(f,id,x,y,width,height,lights=3,kind='sash',rows=4,paint=white){
  f.opening({id,x,y,width,height,lights,kind,rows,trim:material('paint',paint)})
}
function entrance(f,x,{id='door',width=1.01,height=2.08,step=.133,fan=.375,paint=green,round=false,paired=false}={}){
  const sill=gradedSill(f,x,width,step)
  f.door({id,x,width,height,sill,paint,trim:white,paired,fanHeight:fan,fanlight:fan?(round?'round':'square'):null})
  if(step>.2)f.box(x,sill-.161,.108,width+.27,.162,.468,stone)
  if(step>.36)f.box(x,sill-.328,.183,width+.39,.186,.59,stone)
  return sill+height+fan
}
function shutters(f,x,y,w,h){
  for(const k of sides){
    const u=x+k*(w/2+.328)
    f.box(u,y,.054,.544,h,.069,green)
    for(const j of sides)f.box(u,y+j*h*.239,.092,.423,h*.401,.031,'#394e44')
    for(const j of sides)f.box(u,y+j*h*.387,.12,.471,.042,.016,iron)
  }
}
function bay(f,id,x,width,projection,tiers,{splay=.42,base,top,lights=2,columns=2,rows=4,
  surround=white,courses=[],returnLights=1,joinery='sash',brackets=false}={}){
  f.bay({id,x,width,frontWidth:width-2*splay,projection,tiers:tiers.map(([y,height])=>({y,height})),
    base,top,lights,columns,rows,surround,courses,returnLights,joinery,brackets,mullion:.079,trim:material('paint',white)})
}
function drain(f,h,x,parapet){
  if(!parapet)f.cyl(0,h-.076,.157,.071,.071,f.w,pipe,8,pi/2)
  else f.cyl(x,h-.231,.142,.06,.161,.267,pipe,8)
  f.cyl(x,h/2-.103,.142,.047,.047,h-.091,pipe,8)
  for(let y=.44;y<h-.5;y+=2.28)f.cyl(x,y,.142,.063,.066,.094,pipe,8)
  f.beam(x,.337,.142,x,.167,.279,.099,pipe)
}
function finish(f,h,c,parapet,down){
  if(parapet){
    f.box(0,h+.202,-.043,f.w,.536,.308,c)
    f.box(0,h+.5,-.027,f.w+.056,.095,.428,trim)
    f.box(0,h-.157,.109,f.w,.112,.229,trim)
    f.box(0,h-.079,.141,f.w,.069,.317,white)
    for(const k of sides){
      f.box(k*(f.w/2-.132),h+.22,-.523,.264,.482,.693,c)
      f.box(k*(f.w/2-.132),h+.5,-.546,.337,.093,.636,trim)
    }
  }
  drain(f,h,down,parapet)
}
function plot(number,source,line,depth,eaves,rise,wall,options={}){
  const {parapet=false,cover=grey,pots=[1],down,shop=false,gableEnds}=options
  const [a,b,A,B]=line
  const roof={kind:'pitched',rise,cover,parapet}
  const spec={id:'holywell/'+number,period:options.period??1907,source:'OS 25-inch. '+source,
    inferred:'Paint, rear lights, joinery sections and roof pitch.',
    from:[a,b],to:[A,B],depth,eaves,wall,roof,gableEnds,frontDepth:options.reveal??(shop?.56:facingDepth)}
  const house=options.rightBoundary?mitredRange({...spec,rightBoundary:options.rightBoundary}):streetRange(spec)
  const s=house.front
  finish(house.front,eaves,wall,parapet,down??s.w/2-.183)
  for(const k of pots){
    const end=house.ridge?house.ridge[k>0?1:0]:k*s.w/2
    stack(s,end-k*.695,eaves+rise-.338,-depth/2,3,brick)
  }
  return {...house,s,depth,h:eaves,r:rise,c:wall,cover}
}

// The passage is a separate roof bay with occupied space overhead. One
// cheek carries a side door back from the street. Nothing spans the track
// below the lintel, including the building and infill collision records.
function coach(number,source,line,depth,h,r,c,{head=3.07,pier=.265,doorSide,cover=grey,period=1907}={}){
  const s=run(...line),w=s.w,[a,b,A,B]=line
  const reveals=doorSide?[{id:'inner',side:doorSide,doors:[
    {id:'door',at:2.14,step:.133,width:1.01,height:2.08,fanHeight:.27,fanlight:'square',paint:umber,trim:white}
  ]}]:[]
  const joist=.147,clearance=head-.049-joist/2
  const {model,front,rear,section}=throughPassage(s,{id:'holywell/'+number,period,source,
    inferred:'Opening width and joist heights.',from:[a,b],to:[A,B],base:-1,depth,eaves:h,
    wall:c,roof:{kind:'pitched',rise:r,cover}},
    {id:'drive',width:w-2*pier,height:head-.031,soffit:{thickness:.031,material:umber},clearance,reveals})
  for(const {x,side,edge,width} of section.cheeks){
    s.box(x,head/2-.173,.07,width+.04,head+.346,.176,umber)
    s.beam(x,head-.48,.066,edge-side*.444,head,.066,.153,umber)
  }
  for(let u=.06;u<depth;u+=1.47)s.box(section.x,clearance+joist/2,-u,section.width+.047,joist,.133,oak)
  for(const f of [front,rear])f.box(0,head+.084,.054,w,.232,.215,umber)
  pitch(s,0,h,-depth/2,w,depth,r,cover,c)
  return {s,model,front,rear,h,r,c,depth,cover}
}
function backRooms({rear:f,h},n,{floor=3,door=0,levels=3}={}){
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    if(i===door)entrance(f,x,{width:.892,height:1.968,fan:.2,paint:umber})
    else light(f,'kitchen-'+i,x,1.51,1.092,1.337,2,'casement')
    for(let j=1;j<levels;j++){
      const dy=(h-floor)/(levels-1)
      light(f,'room-'+j+'-'+i,x,floor+dy*(j-.5),1.016,Math.min(1.52,dy*.598),2)
    }
  }
}
function gable(p,x,width,rise,id,{z=.085,y=p.h,base=y,wall=p.c,depth=p.depth*.5,lights=2,kind='casement',height=1.092}={}){
  const f=crossGable(p.front,id,{x,width,base,eaves:y,rise,z,depth,wall,cover:p.cover,coping:stone})
  if(y>base)f.box(0,(base+y)/2,-depth/2-.081,width-.026,y-base,depth-.162,wall)
  const v=Math.min(width*.44,1.705),head=y+rise*(1-v/width)-.222
  light(f,'attic',0,head-height/2,v,height,lights,kind,3)
  return f
}

// Minn's low, shuttered front has two attic lights, the second directly over
// the broad gate. To its east the one high gable embraces three stacked bays.
// Oxford History, Nos 30, 29, 28 (RCHM 201–203).
function broadGate(){
  // The OS cross centres on 693.6, under the eastern dormer.
  const low=plot(30,centre,[685.68,-27.73,691.88,-27.34],10.86,5.548,3.584,lime,{down:-2.849,pots:[-1]})
  const gate=coach('30/broad-gate',centre,[691.88,-27.34,695.41,-27.12],10.79,5.548,3.584,lime,
    {pier:.296,head:3.52,doorSide:-1})
  entrance(low.front,-1.416,{fan:0,width:.897})
  light(low.front,'parlour',.603,1.425,1.853,1.323,3,'casement',3)
  shutters(low.front,.603,1.425,1.853,1.323)
  bay(low.front,'upper',.435,2.294,.287,[[4.062,1.836]],{splay:.08,lights:1,columns:3,returnLights:0})
  low.front.box(.435,3.089,.393,2.264,.036,.232,iron)
  for(let i=-5;i<=5;i++)low.front.box(.435+i*.203,3.193,.49,.024,.215,.021,iron)
  low.front.box(.435,3.296,.49,2.08,.029,.029,iron)
  light(gate.rear,'store',0,4.506,1.285,1.148,2,'casement',3)
  for(const p of [low,gate]){
    const u=p===low?.47:-.17
    gable(p,u,3.443,1.685,'loft',{z:.246,y:p.h+1.597,base:p.h,height:1.314,kind:'sash'})
    p.front.box(u,p.h+.053,.217,3.484,.197,.338,umber)
  }
  backRooms(low,2,{levels:2})
  const tall=plot(29,centre,[695.41,-27.12,702.964,-26.775],12.81,8.804,3.369,wash,{down:3.53,pots:[-1]})
  const f=tall.front
  bay(f,'west',-1.262,3.789,.612,[[1.721,1.828],[4.75,2.055],[7.478,1.787]],
    {base:-.328,top:8.633,splay:.782,lights:2,columns:2,courses:[3.039,6.175],surround:lime})
  entrance(f,2.062,{step:.234,width:1.244})
  for(const y of [4.75,7.478])light(f,'east-'+y,2.062,y,1.608,1.668,2,'square')
  for(const y of [3.039,6.175]){
    f.box(-3.475,y,.081,.615,.132,.198,stone)
    f.box(2.209,y,.081,3.133,.132,.198,stone)
  }
  gable(tall,-.17,7.11,3.285,'loft',{wall:buff,lights:3,kind:'square',height:1.403})
  backRooms(tall,3)
  const p=plot(28,centre,[702.964,-26.775,710.812,-26.35],14.919,8.636,2.466,pink,{parapet:true})
  for(const k of sides)bay(p.front,'bay-'+k,k*2.187,2.715,.512,[[1.756,1.935],[4.698,1.982],[7.374,1.617]],
    {splay:.471,lights:2,columns:2,base:-.23,top:8.39,surround:pink,courses:[2.947,5.983]})
  const top=entrance(p.front,0,{step:.23,width:1.158})
  p.front.box(0,top+.213,.097,1.318,.368,.214,white)
  p.front.box(0,top+.213,.207,1.112,.234,.044,stone)
  backRooms(p,2)
}

function row(f,id,axes,y,height,width=1.226,lights=3,kind='sash',rows=4){
  axes.forEach((x,i)=>light(f,id+'-'+i,x,y,width,height,lights,kind,rows))
}
function hood(f,x,y,w,colour=white){
  f.box(x,y+.078,.183,w,.149,.47,colour)
  f.box(x,y+.17,.22,w+.115,.052,.581,stone)
  for(const k of sides)f.beam(x+k*(w/2-.167),y-.212,.048,x+k*(w/2-.167),y+.025,.337,.106,colour)
}
function basement(f,x,w){
  const base=gradedSill(f,x,w,.036)
  light(f,'cellar-'+x,x,base+.214,w,.414,3,'fixed',1,umber)
  for(let i=-2;i<=2;i++)f.box(x+w*i*.18,base+.215,.044,.026,.485,.043,iron)
}
// Set the entrance and the backboard into one cut. On the narrow footways
// the case projects only 29 cm beyond the face of the first storey.
function casework(p,{x=0,width=p.front.w-.49,...shop}){
  p.front.aperture({x,width,base:-.28,top:3.724,part:'shop'})
  const f=p.model.elevation('shop-'+x,face(p.front,x,-.401),{width,base:-.28,top:3.724})
  f.shop({...shop,width})
}
function courtUpper(p,heights){
  for(const [j,y] of heights.entries())for(const f of [p.front,p.rear])
    light(f,'chamber-'+j,0,y,Math.min(1.314,f.w*.514),j===heights.length-1?1.328:1.62,2)
}
function dormer(p,x,id,width=1.907){
  const y=p.h+1.692,z=-.565
  gable(p,x,width,.909,id,{y,base:p.h,z,height:1.173,kind:'sash',depth:p.depth*.411})
}
function kitchen(id,line,depth,h,r,c,bays,door=0){
  const p=plot(id,'OS 25-inch, rear range. Roof profile inferred.',line,depth,h,r,c,{pots:[],cover:tiles})
  const f=p.front
  for(let i=0;i<bays;i++){
    const x=f.w*((i+.5)/bays-.5)
    if(i===door)entrance(f,x,{height:1.94,width:.893,fan:.172,step:.107,paint:umber})
    else light(f,'work-'+i,x,1.429,1.082,1.277,2,'casement',3)
    if(h>4.38)light(f,'loft-'+i,x,h-1.161,1.062,1.213,2,'casement',3)
    if(c===red)brickHead(f,x,i===door?2.23:2.072,1.113)
  }
  return p
}

// Oxford History, 31–33 Holywell. Five lights across No 32 including
// the coachway. The second-floor centre is blind. No 33 has the taller
// rusticated stone base and broad triple sashes under the dentil course.
function musicRoomNeighbours(){
  const source='Oxford History, 31–33 Holywell Street. '+centre
  const p=plot(33,source,[652.918,-28.207,664.927,-28.473],12.854,10.11,2.718,straw,{pots:sides})
  const f=p.front
  for(let i=0;i<9;i++)f.course({y:.187+i*.37,z:.043,height:.351,depth:.128,material:buff})
  f.course({y:3.362,z:.091,height:.144,depth:.251,material:trim})
  const head=entrance(f,0,{width:1.408,height:2.366,step:.242,fan:.51,round:true})
  hood(f,0,head,2.095)
  for(const k of sides){
    const u=k*3.67
    for(let j=-1;j<=1;j++)light(f,'ground-'+k+'-'+j,u+j*.767,1.934,.708,2.127,2)
    f.box(u,3.076,.154,2.515,.118,.364,trim)
    f.box(.827*k,1.561,.11,.182,2.977,.235,trim)
  }
  row(f,'first',[-3.67,0,3.67],5.233,2.131,1.483)
  row(f,'attic',[-3.67,0,3.67],8.395,1.674,1.483)
  for(const x of [-3.67,0,3.67])hood(f,x,6.382,1.762)
  for(let i=-17;i<=17;i++)f.box(i*.337,9.687,.102,.143,.156,.287,trim)
  // No 33's door opens beside its long wing into the west half of the court.
  entrance(p.rear,.11,{width:.892,height:1.968,fan:.2,paint:umber})
  light(p.rear,'kitchen',3.922,1.51,1.092,1.337,2,'casement')
  for(const y of [4.83,7.889])row(p.rear,'yard-'+y,[.11,3.922],y,1.57,1.076,2)
  const q=plot(32,source,[664.927,-28.473,675.313,-28.196],15.551,9.143,2.344,buff,{parapet:true,pots:[-1]})
  const g=q.front,axes=[-3.814,-1.17,1.474,4.118]
  const drive=coach('32/yard',source,[675.313,-28.196,678.416,-28.114],8.537,9.143,2.344,buff,{doorSide:-1})
  finish(drive.front,drive.h,buff,true,1.392)
  courtUpper(drive,[4.728,7.753])
  row(g,'ground',[-3.814,-1.17,4.118],1.746,1.821)
  hood(g,1.474,entrance(g,1.474,{width:1.214,paint:umber}),1.858)
  for(const k of sides)g.box(1.474+k*.754,1.418,.063,.164,2.441,.166,trim)
  row(g,'first',axes,4.728,1.844)
  row(g,'top',[-3.814,-1.17,4.118],7.753,1.328)
  g.box(1.474,7.753,.016,1.214,1.32,.044,'#aa9879')
  g.box(1.474,7.044,.034,1.366,.098,.192,trim)
  g.course({y:3.169,z:.065,height:.139,depth:.221,material:trim})
  backRooms(q,3)
  const r=plot(31,source,[678.416,-28.114,685.68,-27.73],7.186,8.147,2.644,lime,{pots:sides,down:-3.452})
  const t=r.front
  light(t,'parlour',-2.141,1.694,2.025,1.843,3)
  light(t,'hall',2.194,1.694,1.241,1.843)
  hood(t,.187,entrance(t,.187,{paint:umber,width:1.125}),1.917)
  for(const k of sides){
    t.box(.187+k*.718,1.396,.085,.172,2.496,.231,white)
    t.box(.187+k*.718,2.521,.114,.244,.216,.282,trim)
  }
  row(t,'first',[-2.02,1.802],4.307,1.647,1.904,4)
  row(t,'top',[-2.02,1.802],6.941,1.355,1.904,4)
  backRooms(r,2)
  kitchen('33/wing',[663.317,-42.05,658.24,-59.47],4.012,5.682,1.842,red,4,1)
  kitchen('30/stable',[685.76,-39.16,683.74,-49.19],4.353,4.946,1.497,red,3,1)
}

// POX0149532 reads from left to right as the projecting west room, flat
// single house, pair of oriels and Merritt's shop on the corner. The side
// wall is still completely blind above the shop in POX0149533.
export function northCentre(){
  musicRoomNeighbours()
  broadGate()
  const a=plot(27,centre,[710.812,-26.35,716.573,-25.92],12.384,9.237,2.743,lime,{down:-2.714})
  light(a.front,'shuttered',-.881,1.676,1.823,1.936,3)
  shutters(a.front,-.881,1.676,1.823,1.936)
  bay(a.front,'west',-.972,2.875,.494,[[4.985,2.176],[7.931,1.845]],{base:3.42,top:8.99,surround:lime,brackets:true})
  hood(a.front,1.772,entrance(a.front,1.772,{step:.286,width:1.065}),1.519)
  light(a.front,'first',1.772,4.985,1.138,2.129,2)
  light(a.front,'top',1.772,7.931,1.493,1.813,4)
  backRooms(a,2)
  const b=plot(26,centre,[716.573,-25.92,722.137,-25.529],13.26,8.355,2.511,wash)
  entrance(b.front,1.183,{width:.98,step:.182})
  light(b.front,'parlour',-1.014,1.649,1.586,1.747)
  basement(b.front,-1.014,1.062)
  b.front.course({y:2.979,z:.069,height:.156,depth:.221,material:stone})
  for(const y of [4.551,7.032])light(b.front,'double-'+y,-.08,y,1.894,1.618,4)
  backRooms(b,2)
  const pair=plot(25,centre,[722.137,-25.529,733.529,-24.269],12.241,8.481,2.864,lime,{parapet:true})
  const f=pair.front
  hood(f,.383,entrance(f,.383,{width:1.224,step:.255}),1.904)
  for(const k of sides){
    const x=k*2.968
    light(f,'ground-'+k,x,1.699,2.144,1.726,3,k<0?'casement':'sash')
    basement(f,x,1.186)
    bay(f,'upper-'+k,x,3.194,.447,[[4.454,1.679],[7.024,1.717]],{splay:.158,brackets:true,surround:lime})
  }
  f.box(0,3.098,.12,f.w,.259,.327,stone)
  f.box(0,3.212,.153,f.w,.055,.397,white)
  light(f,'stair',.204,7.114,.786,1.326,2)
  backRooms(pair,3)
  const shop=plot(24,centre+' Oxford History, 24. Merritt, stationer and bookseller, 1871–1914.',
    [733.529,-24.269,738.808,-23.591],10.124,8.894,2.772,wash,{shop:true,parapet:true,down:2.527,pots:[-1]})
  casework(shop,{entry:1,trade:'books',tint:green,return:'bow',lights:4})
  bay(shop.front,'bookseller',0,3.224,.513,[[4.936,1.757],[7.433,1.707]],
    {joinery:'casement',lights:4,surround:wash,base:3.822,top:8.512})
  backRooms(shop,1)
  kitchen('24/wing',[738.843,-34.022,738.43,-45.771],4.698,5.533,2.115,red,4,1)
  const wing=kitchen('25/wing',[731.97,-44.223,722.641,-44.878],6.927,5.501,2.335,rubble,2,0)
  light(wing.front,'upper-east',-3.85,3.803,1.136,1.324,2,'square')
  dormer(wing,1.936,'attic')
}

const east='POX0103834 and POX0103838 (1907), POX0116734 and POX0116735 (1900), POX0149534 (1913). Oxford History, Holywell north side.'
// The double doors of No 17 and the broad west entrance at No 14 fall on
// opposite sides of Carter's two shops. Keep both street-to-yard routes.
function parkPassage(){
  const end=plot(21,east,[751.466,-20.851,754.932,-20.478],9.932,8.122,2.403,straw,
    {down:-1.628,gableEnds:[-1],pots:[-1]})
  const g=end.ends[-1]
  light(g,'gable',0,8.833,1.046,1.154,2,'casement')
  g.course({y:2.873,z:.047,height:.155,depth:.196,material:stone})
  light(end.front,'ground',.575,1.732,1.185,1.81)
  entrance(end.front,-.913,{step:.231})
  for(const y of [4.383,6.978])light(end.front,'room-'+y,0,y,1.988,1.592,4)
  backRooms(end,2)
  const link=coach('20/west',east,[754.932,-20.478,756.967,-20.26],8.33,8.122,2.403,straw,{head:2.99,doorSide:1})
  courtUpper(link,[4.383,6.978])
  const twenty=plot(20,east,[756.967,-20.26,762.933,-19.463],11.411,8.584,2.519,lime,{pots:[-1]})
  const f=twenty.front
  entrance(f,0,{step:.314})
  row(f,'ground',[-1.988,1.988],1.834,1.826,1.839,4)
  row(f,'upper',[-1.988,1.988],4.511,1.809,1.839,4)
  row(f,'top',[-1.988,1.988],7.195,1.533,1.839,4)
  f.box(0,3.068,.063,f.w,.164,.279,white)
  backRooms(twenty,2)
  // King's Head Passage lies between the four-storey front and the
  // pediment of No 18. Width estimated from the remaining span west of
  // the twin gables and paired shops before the OS cross at Park Passage.
  const rooms=plot(19,east,[762.933,-19.463,769.006,-18.684],11.493,10.927,2.117,wash,{parapet:true,pots:[-1]})
  const drive=coach('19/kings-head',east,[769.006,-18.684,771.943,-18.246],8.217,10.927,2.117,wash,{doorSide:-1})
  finish(drive.front,drive.h,wash,true,1.342)
  for(const y of [1.759,4.386,6.963,9.483])row(rooms.front,'floor-'+y,[-1.57,1.57],y,y>9?1.295:1.678)
  courtUpper(drive,[4.386,6.963,9.483])
  backRooms(rooms,2,{levels:4})
  const next=plot(18,east,[771.943,-18.246,777.435,-17.316],11.147,9.028,2.735,pink,{parapet:true})
  const n=next.front
  for(const k of sides){
    for(let i=0;i<18;i++)n.box(k*(n.w/2-.177),.219+i*.494,.043,i%2?.334:.496,.471,.12,trim)
    dormer(next,k*1.362,'garret-'+k)
  }
  hood(n,1.541,entrance(n,1.541,{step:.307,width:1.145}),1.649)
  for(const k of sides)n.beam(1.541+k*.809,3.025,.27,1.541,3.547,.27,.137,white)
  const ground=[-1.641,-.07]
  row(n,'ground',ground,1.766,1.913)
  for(const x of ground){
    n.box(x,2.87,.07,.287,.363,.21,trim)
    basement(n,x,.936)
  }
  row(n,'upper',[...ground,1.541],4.781,1.971)
  row(n,'top',[...ground,1.541],7.557,1.529)
  backRooms(next,2)
  const twins=plot(17,east,[777.435,-17.316,782.797,-16.406],10.372,6.395,3.178,lime,{cover:tiles})
  for(const k of sides){
    const x=k*1.339
    entrance(twins.front,k*1.927,{width:.916,id:k<0?'service':'door',fan:k<0?0:.398,paint:k<0?umber:green})
    light(twins.front,'upper-'+k,x,4.477,1.246,1.87)
    gable(twins,x,2.627,2.314,'gable-'+k,{kind:'sash',height:1.657,y:6.981,base:6.395})
  }
  light(twins.front,'kitchen',0,1.583,1.966,1.499,3,'casement')
  backRooms(twins,2,{levels:2})
  const shops=plot('15-16',east+' Oxford History, Carter family shops.',
    [782.797,-16.406,789.624,-15.342],10.584,8.543,2.574,wash,{shop:true})
  for(const k of sides){
    const x=k*shops.s.w/4
    casework(shops,{x,width:shops.s.w/2-.29,entry:-k,trade:k<0?'jars':'confectioner',tint:k<0?umber:green,
      lights:3,return:'square'})
    light(shops.front,'room-'+k,x,4.998,1.31,1.918)
    light(shops.front,'top-'+k,x,7.303,1.257,1.315)
    hood(shops.front,x,5.981,1.515)
  }
  backRooms(shops,3)
  const park=coach('14/park-passage',east,[789.624,-15.342,793.606,-14.684],8.978,7.911,1.957,lime,{doorSide:1})
  courtUpper(park,[4.338,6.695])
  const p=plot(14,east,[793.606,-14.684,801.622,-13.873],7.927,7.911,1.957,lime)
  entrance(p.front,-2.252,{width:.951})
  light(p.front,'ground',1.084,1.619,2.366,1.654,3)
  light(p.front,'first',1.084,4.338,1.367,1.625,2)
  light(p.front,'attic',1.084,6.695,1.446,1.186,3,'casement')
  light(p.front,'stairs',-2.252,4.338,1.17,1.532,2)
  light(p.front,'loft',-2.252,6.695,1.458,1.186,3,'casement')
  backRooms(p,2)
}

// The lodging houses have the same sash construction,
// but carry the stairs, cellar lights and roof at different heights.
function lodging(id,ref,line,d,h,r,c,axes,door,levels,options={}){
  const p=plot(id,ref,line,d,h,r,c,options),f=p.front
  const [first,top]=levels
  row(f,'first',axes,first,options.firstHeight??1.815,options.width??1.218)
  row(f,'second',axes,top,options.topHeight??1.375,options.width??1.218)
  if(door!==null){
    const y=entrance(f,door,{width:options.doorWidth??1.039,step:options.step??.153,paint:options.paint})
    if(options.hood)hood(f,door,y,1.548)
  }
  const ground=options.ground??axes.filter(x=>Math.abs(x-door)>1.1||door===null)
  for(const x of ground){
    light(f,'ground-'+x,x,options.groundCentre??1.778,options.lightWidth??1.293,1.735,3,options.kind)
    if(options.cellar)basement(f,x,1.006)
  }
  backRooms(p,Math.max(1,Math.floor(p.s.w/2.7)))
  return p
}
function eastPairs(){
  const a=plot(13,east,[801.622,-13.873,809.438,-12.94],9.329,5.933,3.218,rubble,{cover:tiles})
  entrance(a.front,0,{width:.979,fan:0})
  for(const k of sides){
    const x=k*1.969
    light(a.front,'ground-'+k,x,1.452,1.742,1.363,3,'casement',3)
    light(a.front,'room-'+k,x,4.071,1.344,1.449,2,'casement')
    shutters(a.front,x,1.452,1.742,1.363)
    gable(a,x,3.716,2.906,'dormer-'+k,{kind:'square',lights:3})
  }
  a.front.box(0,5.747,.133,a.s.w,.143,.31,trim)
  backRooms(a,2,{levels:2})
  lodging(12,east,[809.438,-12.94,813.522,-12.535],9.824,8.342,2.116,lime,[-.946,.946],.965,[4.637,7.01],
    {cellar:true,parapet:true,width:1.072,lightWidth:1.204})
  const recess=.215
  const pair=plot('10-11',east,[813.522,-12.535,823.016,-11.068],13.793,8.722,2.27,wash,{parapet:true,pots:sides,reveal:entranceDepth(recess)})
  const f=pair.front
  for(const k of sides){
    const x=k*1.68
    hood(f,k*3.758,stairDoor(pair,k*3.758,3,recess),1.566)
    light(f,'room-'+k,x,1.972,1.762,1.771)
    basement(f,x,1.129)
    for(const j of sides)f.beam(k*3.758+j*.69,1.182,-.151,k*3.758+j*.69,.846,.391,.048,iron)
  }
  f.course({y:3.153,z:.084,height:.155,depth:.271,material:trim})
  row(f,'upper',[-3.65,-1.308,1.308,3.65],4.791,1.925)
  row(f,'top',[-3.65,-1.308,1.308,3.65],7.417,1.461)
  backRooms(pair,3)
  const nine=plot(9,east,[823.016,-11.068,827.231,-10.619],10.391,8.198,2.362,straw,{parapet:true,down:-1.93})
  light(nine.front,'ground',-.699,1.784,1.657,1.791)
  entrance(nine.front,1.269,{step:.224})
  basement(nine.front,-.699,.884)
  light(nine.front,'drawing',0,4.59,2.691,1.978,6)
  light(nine.front,'upper',0,6.957,1.943,1.322,4)
  backRooms(nine,1)
  lodging(8,east,[827.231,-10.619,833.925,-9.719],13.452,8.317,2.134,lime,[-1.351,1.353],-2.467,[4.506,7.009],
    {ground:[-.483,1.652],parapet:true,cellar:true,hood:true})
  const gate=run(833.925,-9.719,839.484,-9.139)
  for(const k of sides){
    gate.box(k*2.497,1.08,0,.562,4.131,.606,buff)
    gate.box(k*2.497,3.167,0,.694,.154,.752,trim)
    const x=k*1.097
    gate.box(x,1.244,-.157,2.177,2.884,.133,umber)
    gate.box(x,2.721,-.104,2.201,.101,.218,oak)
    for(const y of [.336,2.126])gate.box(k*1.747,y,-.066,.916,.073,.047,iron)
    for(let i=-5;i<6;i++)gate.box(x+i*.187,1.344,-.079,.014,2.637,.013,oak)
  }
  gate.block(0,0,gate.w,.421)
}

function gallowsEnd(){
  const a=lodging(7,east,[839.484,-9.139,849.987,-7.689],10.688,8.276,2.863,lime,[-3.24,0,3.24],0,
    [4.54,6.988],{ground:[-3.24,3.24],lightWidth:1.852,cellar:true,hood:true,step:.322})
  const surround=retain(a.front,'holywell-7-arches')
  for(const k of sides){
    const x=k*3.24
    arch(surround,x,2.76,1.051,.22,.047,.149,trim)
    surround.box(x,2.987,.086,.223,.314,.213,stone)
  }
  const b=plot(6,east,[849.987,-7.689,861.799,-6.198],12.992,6.417,2.896,wash,{parapet:true,pots:sides})
  const f=b.front
  hood(f,.099,entrance(f,.099,{step:.252}),1.772)
  row(f,'ground',[-3.777,3.804],1.837,1.924,1.923)
  row(f,'upper',[-3.777,3.804],4.783,1.969,1.923)
  bay(f,'centre',.062,2.442,.302,[[4.783,1.969]],{returnLights:0,lights:1,splay:.09,columns:3})
  f.box(0,3.192,.099,f.w,.141,.273,white)
  for(const x of [-3.777,.062,3.804])dormer(b,x,'roof-'+x)
  // The kitchen wing takes the middle bay. Keep the back door in
  // the clear strip between its east face and the next house.
  entrance(b.rear,-4.103,{width:.892,height:1.968,fan:.2,paint:umber})
  light(b.rear,'kitchen',3.87,1.51,1.092,1.337,2,'casement')
  for(const k of sides)light(b.rear,'room-'+k,k*4.002,4.743,1.016,1.52,2)
  const five=plot(5,east,[861.799,-6.198,866.038,-5.819],10.066,8.196,2.619,lime)
  entrance(five.front,.997)
  light(five.front,'ground',-.751,1.625,1.69,1.712)
  for(const y of [4.529,6.918])light(five.front,'room-'+y,-.047,y,1.521,1.579)
  gable(five,0,3.733,2.541,'attic',{height:1.045})
  backRooms(five,1)
  const four=plot(4,east,[866.038,-5.819,870.996,-5.235],8.734,8.156,2.43,wash,{parapet:true})
  hood(four.front,1.261,entrance(four.front,1.261,{step:.197}),1.59)
  light(four.front,'ground',-.944,1.666,1.548,1.744)
  bay(four.front,'upper',-.327,2.437,.536,[[4.377,1.859]],{brackets:true})
  row(four.front,'top',[-1.059,1.059],6.812,1.482,1.103)
  backRooms(four,1)
  const three=plot(3,east,[870.996,-5.235,889.627,-2.558],10.846,5.893,3.862,buff,{pots:sides})
  // Four sharp gables and a single splayed projection. The mullion
  // replacements from the 1972 restoration are excluded (POX0103834).
  const g=three.front
  for(const [i,x] of [-6.878,-2.316,2.32,6.862].entries()){
    gable(three,x,4.339,3.67,'attic-'+i,{lights:2,kind:'casement',height:1.327})
    if(i===1)continue
    light(g,'ground-'+i,x,1.56,1.934,1.395,3,'casement',3)
    shutters(g,x,1.56,1.934,1.395)
    light(g,'upper-'+i,x,4.378,1.695,1.506,2,'casement',3)
  }
  entrance(g,.069,{width:.954,fan:0,step:.212})
  bay(g,'west',-2.316,2.638,.594,[[1.56,1.395],[4.378,1.506]],{lights:3,joinery:'casement',
    rows:3,courses:[2.819],base:-.304,top:5.44,surround:buff})
  backRooms(three,4,{levels:2})
  const low=plot('2/west',east,[889.627,-2.558,894.281,-1.91],7.661,4.139,2.78,lime,{pots:[]})
  light(low.front,'room',0,2.153,2.273,1.94,4)
  basement(low.front,0,1.356)
  dormer(low,0,'dormer',2.104)
  backRooms(low,1,{levels:1})
  const setback=.65
  const two=plot(2,east,[894.281,-1.91,907.259,.789],8.573,9.734,2.431,lime,{pots:sides,reveal:entranceDepth(setback)})
  const t=two.front
  stairDoor(two,0,5,setback)
  for(const k of sides){
    const x=k*3.458
    t.beam(k*.864,1.521,-.509,k*.864,.812,.174,.049,iron)
    t.box(k*.864,.458,.174,.049,.871,.049,iron)
    basement(t,x,1.181)
    light(t,'ground-'+k,x,2.259,2.242,2.003,4)
    bay(t,'oriel-'+k,x,3.152,.659,[[5.263,2.103]],{splay:.231,brackets:true,surround:lime})
  }
  t.course({y:3.677,z:.101,height:.241,depth:.309,material:white})
  t.box(0,6.874,.128,t.w,.178,.381,white)
  row(t,'top',[-5.09,-2.575,0,2.575,5.09],8.279,1.6,1.31)
  backRooms(two,3)
}

export function northEast(){
  parkPassage()
  eastPairs()
  gallowsEnd()
  // The return in POX0103838 has only its pipe, basement light and
  // masonry base. The north wing is carried by the St Cross builder.
  const corner=plot(1,east,[907.259,.789,919.494,4.373],13.927,9.813,2.551,wash,{parapet:true,gableEnds:[1],pots:[-1]})
  const f=corner.front,g=corner.ends[1],axes=[-5.005,-2.526,0,2.526,5.005]
  for(const a of [f,g]){
    // The low ashlar courses wrap the corner independently, stopping
    // at the projecting cellar lights above the footing.
    for(const [base,top] of [[-.243,.033],[.033,.483],[.483,.966]])
      a.moulding({y:base,profile:[[0,0],[.099,0],[.099,top-base-.012],[.081,top-base],[0,top-base]],
        colour:buff,mitres:a===f?[0,1]:[1,0]})
    a.moulding({y:1.011,profile:[[0,-.053],[.142,-.053],[.142,.026],[.119,.053],[0,.053]],colour:stone,mitres:a===f?[0,1]:[1,0]})
  }
  for(const x of axes)if(x){
    light(f,'ground-'+x,x,2.129,1.237,1.904)
    basement(f,x,1.021)
  }
  row(f,'first',axes,5.416,1.942,1.237)
  row(f,'upper',axes,8.428,1.535,1.237)
  const head=entrance(f,0,{width:1.606,height:2.439,round:true,fan:.792,step:.396,paired:true,paint:umber})
  hood(f,0,head,2.354,trim)
  for(const k of sides){
    f.box(k*.983,1.612,.041,.243,2.567,.263,buff)
    f.box(k*.983,2.841,.128,.401,.144,.382,trim)
    f.box(k*.751,5.429,.071,.156,2.246,.221,buff)
    f.beam(k*.946,6.555,.164,0,7.174,.164,.139,trim)
  }
  f.box(0,6.548,.141,1.948,.148,.355,buff)
  basement(g,-4.7,.903)
  drain(g,9.813,-4.067,true)
  kitchen('14/service',[795.88,-36.978,794.521,-29.182],2.874,4.987,1.86,red,2)
  kitchen('12/service',[814.92,-23.281,815.964,-30.211],3.491,4.628,1.482,red,2)
  kitchen('8/service',[830.048,-23.211,831.501,-30.913],4.102,4.88,1.565,red,2,1)
  kitchen('6/service',[860.21,-19.48,861.06,-26.218],3.031,4.75,1.487,red,2)
  kitchen('7/service',[845.901,-19.022,846.514,-22.633],5.213,4.567,1.607,rubble,1)
  // OS plot edges stop at the outbuildings of the Jowett Walk builder.
  // Keep both long yards behind the coachways unobstructed.
  for(const line of [
    [755.151,-30.14,754.02,-73.784],[765.14,-31.02,768.04,-58.11],
    [776.879,-30.622,781.141,-71.342],[784.642,-26.227,790.482,-70.418],
    [796.242,-37.179,800.584,-65.342],[802.991,-25.464,804.016,-30.816],
    [814.625,-30.413,818.285,-66.577],[825.083,-21.29,827.286,-48.966],
    [827.286,-48.966,830.966,-48.252],[837.408,-29.327,841.626,-50.796],
    [864.224,-15.349,869.74,-45.308],[876.147,-13.877,881.006,-39.985],
    [891.077,-11.217,898.314,-46.156],[907.895,-12.029,909.171,-26.784],
    [855.956,-49.02,875.045,-44.985],[891.113,-43.004,908.972,-40.535]
  ])wall(...line,1.981,rubble)
}

const west='POX0106810 (1900) and POX0591097 (before 1909). Oxford History, 35–40 Holywell Street.'
export function kingsArms(){
  const pub=plot('40/west',west,[561.71,-18.998,571.161,-21.234],10.929,9.221,2.801,wash,{gableEnds:[-1],parapet:true})
  const a=pub.front,f=pub.ends[-1]
  row(a,'ground',[-3.154,0,3.154],1.727,1.992,1.421)
  row(a,'first',[-3.154,0,3.154],4.894,2.074,1.407)
  row(a,'second',[-3.154,0,3.154],7.738,1.719,1.407)
  row(f,'ground',[-3.183,3.183],1.745,1.777,1.503)
  row(f,'first',[-3.183,0,3.183],4.682,1.841,1.471)
  row(f,'second',[-3.183,0,3.183],7.74,1.777,1.471)
  entrance(f,0,{paired:true,width:1.839,height:2.118,fan:.417,paint:umber})
  f.box(0,3.114,.061,f.w,.602,.177,green)
  f.sign('KING’S ARMS HOTEL',0,3.114,.159,7.836,.579,green,'#d6b36f')
  a.box(0,3.114,.061,a.w,.602,.177,green)
  a.sign('KING’S  ARMS',0,3.114,.159,8.387,.461,green,'#d6b36f')
  a.box(-3.971,4.991,1.101,.084,.102,2.172,iron)
  a.box(-3.971,4.094,1.443,.152,1.449,1.129,green)
  for(const k of sides){
    a.cyl(-3.971+k*.084,4.192,1.443,.41,.41,.077,'#d6b36f',10,0,0,pi/2)
    a.cyl(-3.971+k*.133,4.192,1.443,.31,.31,.077,'#854535',8,0,0,pi/2)
  }
  backRooms(pub,3)
  const eastWing=lodging('40/east',west,[571.161,-21.234,580.146,-23.392],10.31,8.833,2.748,straw,
    [-3.324,-1.109,1.109,3.324],-1.109,[4.628,7.319],{hood:true})
  eastWing.front.box(0,3.082,.061,eastWing.s.w,.113,.184,stone)
  lodging('40/parks',west,[556.231,-48.366,561.499,-33.476],7.421,7.712,2.716,buff,
    [-5.696,-1.968,1.968,5.696],1.968,[4.202,6.46],{firstHeight:1.603})
  kitchen('40/stables',[565.75,-43.65,581.727,-46.929],4.705,5.997,2.352,rubble,5,2)
  // The inn and Bailey's Yard open off opposite courts, meeting back to back.
  kitchen('40/east-yard',[579.44,-46.734,581.029,-34.48],4.654,6.831,2.184,rubble,4,2)
  kitchen('38/yard',[588.797,-35.111,587.279,-46.813],3.216,5.163,2.139,red,4,2)
  // The boot maker has a double shop window below four tall sashes.
  // The adjacent low office was gone by 1970. Its narrow yard entrance
  // is counted separately (Oxford History, 38, photograph of 1912).
  const shoe=plot(39,west,[580.146,-23.392,589.602,-24.312],10.892,6.632,3.286,lime,{parapet:true,shop:true})
  casework(shoe,{name:'R. GILLMAN   ·   BOOT MAKER',tint:umber,trade:'boots',lights:4})
  row(shoe.front,'upper',[-3.446,-1.132,1.132,3.446],5.136,1.953,1.223)
  for(const k of sides)dormer(shoe,k*2.341,'attic-'+k)
  // Both yards back directly onto the blind north wall of the boot shop.
  const alley=coach('38/baileys-yard',west,[589.602,-24.312,592.097,-24.639],8.847,4.228,1.037,straw,{doorSide:1})
  const office=plot('38/office',west,[592.097,-24.639,594.425,-24.945],8.847,4.228,1.037,straw,{pots:[]})
  entrance(office.front,0,{width:1.146,height:2.244,fan:.581,paint:umber})
  for(const p of [alley,office])p.front.box(0,3.718,.071,p.s.w,.132,.248,white)
  lodging(38,west,[594.425,-24.945,598.434,-25.268],9.64,8.617,2.262,lime,[.063],-.946,[4.612,7.247],
    {parapet:true,ground:[.778],lightWidth:1.108})
  const wide=lodging(37,west,[598.434,-25.268,608.02,-26.127],14.247,10.219,2.561,buff,
    [-3.582,-1.194,1.194,3.582],-1.194,[5.344,8.422],{parapet:true,cellar:true,hood:true,step:.441,groundCentre:2.028})
  wide.front.box(0,6.974,.065,wide.s.w,.178,.213,trim)
  const mason=plot(36,west,[608.02,-26.127,617.088,-26.591],12.639,8.647,2.69,lime,{shop:true})
  casework(mason,{name:'KNOWLES  &  SON',tint:green,entry:-1,lights:5})
  row(mason.front,'upper',[-3.029,0,3.029],4.975,1.925)
  row(mason.front,'top',[-3.029,0,3.029],7.288,1.502)
  entrance(mason.rear,-3.224,{width:.892,height:1.968,fan:.2,paint:umber})
  light(mason.rear,'stairs',-3.224,4.743,1.016,1.48,2)
  light(mason.rear,'attic',-3.224,7.343,1.016,1.238,2)
  const wadham=coach('36/wadham-place',west,[617.088,-26.591,619.98,-26.724],5.865,8.647,2.69,lime,{doorSide:-1})
  courtUpper(wadham,[4.975,7.288])
  const old=plot(35,west,[619.98,-26.724,630.982,-27.365],10.912,5.766,3.356,wash,{pots:[0]})
  const o=old.front
  for(const k of sides){
    const x=k*2.856
    light(o,'ground-'+k,x,1.652,1.817,1.831)
    shutters(o,x,1.652,1.817,1.831)
    bay(o,'oriel-'+k,x,2.648,.637,[[4.186,1.879]],{splay:0,joinery:'casement',lights:4,brackets:true})
    o.beam(x,2.761,.079,x,3.084,.547,.119,umber)
  }
  hood(o,0,entrance(o,0,{width:1.095}),1.75)
  for(const k of sides)o.beam(k*.827,2.782,.198,0,3.227,.198,.116,white)
  for(const x of [-3.504,0,3.504])gable(old,x,3.303,2.135,'loft-'+x,{y:6.742,base:5.766,z:.322,height:1.45})
  backRooms(old,3,{levels:2})
  // Wadham Place widens just beyond the back of No 36. The two
  // crooked side ranges face the yard. Keep the turn past the corner.
  kitchen('36/yard',[613.725,-39.577,611.544,-50.673],4.993,5.642,1.939,red,3,1)
  kitchen('35/yard',[618.764,-57.342,621.615,-38.58],3.117,5.587,1.848,rubble,5,1)
  kitchen('36/back',[611.28,-59.397,618.121,-60.312],5.376,4.648,1.571,red,2,1)
  wall(611.544,-50.673,609.54,-59.412,2.014,rubble)
  wall(618.121,-60.312,618.764,-57.342,2.014,rubble)
}

// POX0116734. The stair continues inside the reveal. A full flight in
// front of the house would put the lower tread across the narrow flags.
function stairDoor(p,x,n,setback){
  const f=p.front,width=1.785,base=gradedSill(f,x,width,.012)
  const rise=.157,going=.193,step=n*rise,top=base+step+2.631
  const projection=(n-1)*going+.1095-setback
  const {back:d}=recessedEntrance(f,{model:p.model,id:'porch-'+x,x,width,setback,wall:p.c,top,
    threshold:{level:base,thickness:.095,material:stone,projection},
    door:{id:'door',width:1.145,height:2.173,sill:base+step,fanHeight:.394,fanlight:'square',paint:green,trim:white}})
  // Run the top tread back to the wall beneath the doorcase.
  for(let i=1;i<n;i++){
    const nose=i*going+.1095,depth=i===1?nose:going
    d.box(0,base+rise*(n-i)/2,nose-depth/2,width-.033,rise*(n-i),depth,stone)
  }
  return top
}

const south='Oxford History, Holywell south side. POX0066121 and POX0591097. Upper sashes west of 51 inferred before the 1929 range.'
function southWest(){
  // The Indian Institute return in broadNorth fixes the party wall of 45.
  lodging(45,south,[593.211,-16.157,585.115,-15.07],9.463,9.398,3.443,straw,
    [-2.67,0,2.67],0,[5.064,7.887],{hood:true,cellar:true,step:.317,rightBoundary:[592.635,5.374]})
  const b=lodging('46-48',south,[609.656,-17.389,593.211,-16.157],8.151,9.134,3.164,buff,
    [-6.321,-3.143,0,3.143,6.321],0,[4.863,7.462],{cellar:true,step:.231,pots:sides})
  for(const x of [-5.355,0,5.355])dormer(b,x,'attic-'+x)
  lodging('49-50',south,[619.173,-18.233,609.656,-17.389],10.51,9.416,3.166,lime,
    [-3.088,0,3.088],-3.088,[5.021,7.982],{hood:true,step:.197})
  lodging('49-50/wing',south,[621.246,5.708,620.093,-7.783],8.871,8.467,2.511,buff,
    [-5.446,-1.916,1.916,5.446],1.916,[4.504,7.027])
  const bayShop=plot('51-52',south,[629.887,-18.844,621.017,-18.479],10.614,8.726,2.501,lime,{shop:true})
  casework(bayShop,{x:-1.384,width:5.43,entry:-1,lights:4,tint:umber,return:'bow'})
  light(bayShop.front,'parlour',2.773,1.818,1.54,1.743)
  basement(bayShop.front,2.773,1.137)
  for(const y of [5.034,7.464])row(bayShop.front,'sides-'+y,[-3.361,2.773],y,y<6?1.807:1.392)
  bay(bayShop.front,'upper',-.162,2.939,.485,[[5.034,1.807],[7.464,1.392]],
    {lights:1,columns:3,base:3.804,top:8.414,surround:lime})
  backRooms(bayShop,3)
  const drive=coach('51-52/east',south,[632.577,-18.731,629.887,-18.844],6.521,8.726,2.501,lime,{doorSide:1})
  courtUpper(drive,[5.034,7.464])
  // Nos 53–55 have one dressed stone front but three separate entrances.
  const h=plot('53-55',south,[649.747,-19.132,632.577,-18.731],9.851,8.534,2.458,buff,{parapet:true,pots:sides})
  const f=h.front
  for(const [i,x] of [-5.737,0,5.737].entries()){
    const u=i===1?-1:1
    entrance(f,x+u*1.363,{id:'door-'+i,step:.251,paint:i===1?umber:green})
    light(f,'ground-'+i,x-u*.856,1.743,1.852,1.714,4)
    basement(f,x-u*.856,1.157)
    for(const y of [4.51,7.114])row(f,'pair-'+i+'-'+y,[x-1.204,x+1.204],y,y<5?1.826:1.521,1.666,4)
  }
  for(const y of [3.029,5.923])f.box(0,y,.056,f.w,.147,.198,trim)
  dormer(h,6.517,'west')
  backRooms(h,5)
}

function lowerSouth(){
  // No 56 fronts the street with three windows. Its street door belongs
  // to Bath Place. No 58 has two unequal dormers behind the parapet.
  const corner=lodging(56,south,[663.723,-19.128,654.077,-19.224],7.171,8.585,2.414,lime,
    [-3.068,0,3.068],null,[4.722,7.126],{gableEnds:[1],cellar:true})
  const frame=retain(corner.front,'holywell-56-arches')
  for(const x of [-3.068,0,3.068]){
    arch(frame,x,2.74,.828,.363,.06,.123,trim)
    for(const k of sides)frame.box(x+k*.826,1.754,.044,.122,1.981,.131,trim)
  }
  const g=corner.ends[1]
  entrance(g,-1.963,{width:1.076,step:.188})
  light(g,'side',1.04,1.706,1.407,1.696)
  light(g,'stairs',.754,4.435,1.219,1.551)
  const p=plot(57,south,[669.142,-18.993,663.723,-19.128],10.274,8.287,2.661,wash)
  entrance(p.front,1.668,{width:.923})
  row(p.front,'ground',[-1.712,.04],1.561,1.555,1.265,2,'casement')
  bay(p.front,'jetty',0,3.003,.482,[[4.49,1.782],[6.968,1.566]],{lights:3,joinery:'casement',brackets:true,surround:wash})
  gable(p,0,5.085,2.497,'attic')
  backRooms(p,2)
  const r=lodging(58,south,[675.947,-18.744,669.142,-18.993],8.974,8.706,2.796,lime,
    [-2.143,0,2.143],-2.143,[4.699,7.227],{parapet:true,step:.265,hood:true,cellar:true})
  for(let i=0;i<9;i++)r.front.course({y:.156+i*.339,z:.047,height:.323,depth:.106,material:buff})
  dormer(r,-1.578,'small',1.602)
  dormer(r,1.359,'large',2.331)
  // Castle, Field & Castle 1900–01, after the Barley Mow. No inn fascia.
  const newPair=lodging('59-60',south,[684.241,-18.439,675.947,-18.744],10.725,9.522,2.617,red,
    [-2.836,0,2.836],0,[4.937,7.948],{hood:true,cellar:true,step:.261,lightWidth:1.785})
  for(const x of [-2.836,0,2.836])for(const y of [5.875,8.683])brickHead(newPair.front,x,y,1.226)
  const p61=plot('61-62',south,[692.961,-18,684.241,-18.439],11.467,8.936,3.034,buff,{pots:[0]})
  const p63=plot('63-64',south,[701.818,-17.548,692.961,-18],10.722,9.016,2.311,lime,{pots:[0]})
  for(const q of [p61,p63]){
    for(const k of sides){
      const x=k*.875
      hood(q.front,x,entrance(q.front,x,{id:'entry-'+k,width:.96,step:.244,paint:k<0?green:umber}),1.391)
      light(q.front,'ground-'+k,k*2.89,1.72,1.485,1.861)
      if(q===p63)shutters(q.front,k*2.89,1.72,1.485,1.861)
      else basement(q.front,k*2.89,1.117)
    }
    row(q.front,'first',[-3.109,-1.062,1.062,3.109],4.83,1.861)
    row(q.front,'second',[-3.109,-1.062,1.062,3.109],7.513,1.44)
    q.front.box(0,3.107,.094,q.s.w,.186,.265,white)
    backRooms(q,2)
  }
}

function brooksYard(){
  const yard='Taunt POX0116856, POX0089657 and POX0116736, 1913. Oxford History 65 Holywell.'
  // POX0116856, 1913. One projecting double sash over the coachway,
  // one over the shuttered parlour. Carving on the feet is unresolved.
  const west=plot(65,yard,[706.638,-17.294,701.818,-17.548],11.371,8.924,2.813,wash,
    {parapet:true,period:1913,gableEnds:[-1]})
  const drive=coach('65/brooks-yard',yard,[710.128,-16.977,706.638,-17.294],6.558,8.924,2.813,wash,
    {doorSide:1,period:1913})
  finish(drive.front,drive.h,wash,true,-1.629)
  light(west.front,'parlour',0,1.814,2.051,1.907)
  shutters(west.front,0,1.814,2.051,1.907)
  basement(west.front,0,1.193)
  for(const p of [drive,west]){
    bay(p.front,'dated-oriel',0,2.723,.515,[[4.948,1.918],[7.464,1.697]],
      {splay:.185,brackets:true,surround:wash,base:3.618,top:8.604})
    p.front.box(0,3.286,.102,p.s.w,.145,.261,white)
  }
  // The return fills the width behind the parlour. Keep its party
  // wall blind below the cottage roof, with one sash above the ridge.
  light(west.rear,'upper',-.581,7.677,1.098,1.37)
  const cheek=west.ends[-1]
  entrance(cheek,-2.507,{width:.863,fan:.213,step:.159,paint:umber})
  light(cheek,'back',-4.211,1.533,1.654,1.617,3,'casement',3,umber)
  light(cheek,'upper',-3.86,4.424,1.28,1.536)
  for(const y of [4.948,7.464])light(drive.rear,'room-'+y,0,y,1.251,1.518)
  // OS north, return up to the garden paling. Oxford History records
  // 65A separately. Both plates show glazing running under the sign.
  // The depth, division into rooms and back of this range are inferred.
  const tail=west.rear.survey(west.rear.w/2,0)
  const cottage=plot('65a',yard,[705.081,2.031,...tail],4.046,5.384,1.753,wash,
    {period:1913,rightBoundary:west.rear.survey(-west.rear.w/2,0),cover:tiles,pots:[-1]})
  const office=cottage.front
  entrance(office,2.742,{width:.904,height:2.027,fan:.207,step:.114,paint:umber})
  light(office,'office',.583,1.394,2.841,1.667,5,'casement',3,umber)
  light(office,'return',-2.485,1.443,1.371,1.367,2,'casement',3,umber)
  for(const x of [-2.285,1.626])light(office,'upper-'+x,x,3.895,1.228,1.466,3,'casement',3)
  backRooms(cottage,2,{levels:2})
  for(const y of [1.606,3.831])light(cottage.ends[-1],'end-'+y,.071,y,1.147,1.281,2,'casement',3)
  // The clear plot on the later inset was occupied in 1907. Oxford
  // History, 66–67, 1905–14 directory (Cooper, baker). Two storeys
  // per Jenkins' caption to the Matthison detail. Case and oven wing inferred.
  const baker=plot('66-67',south,[716.689,-16.188,710.128,-16.977],6.494,6.117,2.443,lime,{shop:true})
  casework(baker,{entry:1,tint:umber,trade:'bread',shelves:2,lights:4})
  row(baker.front,'upper',[-1.441,1.441],4.891,1.582)
  backRooms(baker,2,{levels:2})
  kitchen('66-67/bakehouse',[710.531,-1.411,715.852,-.812],5.33,3.244,1.997,red,2)
  lodging(68,south,[724.734,-15.331,716.689,-16.188],8.11,8.342,2.63,lime,
    [-1.788,1.788],-2.79,[4.373,6.991],{ground:[-.532,1.924],kind:'casement',parapet:true})
  const end=lodging(69,south,[731.77,-14.036,724.734,-15.331],9.978,8.778,2.782,wash,
    [-2.142,0,2.142],null,[4.733,7.234],{parapet:true,cellar:true})
  for(const x of [-2.142,0,2.142])hood(end.front,x,5.724,1.369)
  const back=kitchen('south/yard',[695.247,16.849,722.981,20.956],13.894,6.866,3.246,rubble,7,3)
  // The top of the light at the end of the garden is lost in foliage.
  // Keep the service wall visible behind the gate and leave the near
  // corner clear for the turn along the foot of the return.
  for(let i=-3;i<=3;i++){
    const x=i*3.708+.313
    if(i===1)entrance(back.rear,x,{width:1.027,height:2.03,fan:0,paint:umber})
    else light(back.rear,'store-'+i,x,1.542,1.228,1.436,2,'casement',3)
    light(back.rear,'upper-'+i,x,4.962,1.31,1.53,2,'casement',3)
  }
  brooksGarden(drive,cheek,office,back.rear)
}

// Bath Place. Taunt POX0116741 (1900–05), POX0143783 (1908), Minn
// POX0103878 (1912). Left and right here are seen looking south. Notice
// the end wall with only one paired window at each level facing back up
// the lane. Keep the offset garden palings clear of the public route.
function bathPlace(){
  const ref='Bath Place. POX0116741, POX0143783, POX0103877, POX0103878 and POX0251520.'
  const west=plot('bath/west',ref,[649.175,7.792,650.839,-6.883],4.122,5.687,2.342,lime,
    {gableEnds:[1],pots:[-1],cover:tiles,period:1913})
  row(west.front,'ground',[-5.554,1.604,5.422],1.543,1.277,2.038,3,'casement',3)
  entrance(west.front,-1.86,{width:.919,fan:0,paint:umber})
  row(west.front,'chambers',[-5.554,-1.86,1.604,5.422],4.254,1.377,1.477,2,'casement',3)
  const g=west.ends[1]
  light(g,'pair',-.913,1.433,1.254,1.489,2,'casement',2,umber)
  light(g,'pair-above',-.913,4.118,1.254,1.487,2,'casement',2,umber)
  const cottages=plot('bath/east',ref,[654.202,-11.818,653.828,1.441],4.84,7.264,2.198,wash,{pots:sides,cover:tiles,period:1913})
  const f=cottages.front
  for(const [i,x] of [-4.621,.087,4.392].entries()){
    const w=i===2?1.967:2.329
    entrance(f,x-1.099,{id:'entry-'+i,width:.82,height:1.957,fan:0,paint:green})
    light(f,'ground-'+i,x+.583,1.354,w-.348,1.115,3,'casement',3,umber)
    if(i<2){
      bay(f,'jetty-'+i,x+.536,w,.478,[[3.569,1.337],[5.978,1.349]],{splay:.087,joinery:'casement',
        lights:4,rows:3,base:2.324,brackets:true,surround:lime})
      f.box(x+.536,6.84,.281,w+.172,.106,.679,tiles,0,0,0,.217)
    }else{
      light(f,'upper',x+.563,3.569,1.476,1.255,3,'casement',3)
      light(f,'loft',x+.563,5.978,1.438,1.189,2,'casement',3)
    }
  }
  backRooms(cottages,3)
  const turf=plot('turf',ref,[642.411,19.087,649.142,19.316],11.66,5.172,2.457,lime,{cover:tiles,gableEnds:[1],period:1913})
  const tavern=turf.front
  entrance(tavern,0,{fan:0,width:1.018,height:2.071})
  row(tavern,'bar',[-2.051,2.051],1.454,1.337,1.629,3,'casement',3)
  for(const k of sides)bay(tavern,'jetty-'+k,k*1.684,2.262,.43,[[3.948,1.418]],{joinery:'casement',splay:.107,
    lights:3,rows:3,brackets:true,surround:lime})
  tavern.box(0,2.686,.119,5.382,.482,.271,green)
  tavern.sign('TURF TAVERN',0,2.686,.261,5.241,.403,green,'#d6b36f')
  const flank=turf.ends[1]
  entrance(flank,-2.327,{fan:0,width:.893,height:2.012,paint:umber})
  row(flank,'bar',[1.071,4.089],1.411,1.26,1.313,2,'casement',3,umber)
  row(flank,'chambers',[-.91,2.423],3.857,1.387,1.344,2,'casement',3)
  drain(flank,turf.h,-.237,false)
  // Minn's projecting room crosses the way from garden to inn.
  const bridge=coach('turf/passage',ref,[652.56,15.773,649.276,15.521],3.347,5.188,1.902,lime,
    {head:2.636,pier:.717,cover:tiles,period:1913})
  for(const a of [bridge.front,bridge.rear])light(a,'pair',0,4.305,1.741,1.266,4,'casement',2,umber)
  bridge.front.box(0,3.158,.144,1.913,.787,.146,green)
  bridge.front.sign('TURF TAVERN',0,3.276,.223,1.756,.348,green,'#d6b36f')
  // The high return beyond the pickets is visible between the roofs
  // in Taunt's view. OS north shows a short cross-passage behind the
  // last jetty and a gable facing back up it. The yard side is inferred.
  const rowEnd=plot('bath/return',ref,[653.786,4.812,653.021,15.767],3.969,5.648,1.967,lime,
    {gableEnds:[-1],cover:tiles,pots:[-1],period:1913})
  const north=rowEnd.ends[-1]
  for(const y of [1.56,4.044])light(north,'court-'+y,.943,y,1.156,1.442,2,'sash',3)
  light(north,'attic',0,6.163,.76,.711,2,'casement',2)
  row(rowEnd.front,'first',[-3.147,.058,3.163],4.079,1.313,1.21,2,'casement',3)
  row(rowEnd.front,'ground',[-3.147,3.163],1.518,1.289,1.23,2,'casement',3)
  backRooms(rowEnd,3,{levels:2})
  kitchen('bath/court',[655.284,16.349,671.537,18.216],5.126,5.462,2.364,rubble,5,2)
  kitchen('bath/washhouses',[618.634,12.416,640.878,13.116],3.539,4.51,1.985,red,6,2)
  // The tall stone corner already forms the west side of the entry.
  // Return to the gable behind the projecting pair of casements.
  for(const edge of [[649.828,-9.335,648.141,-7.035],[653.828,1.441,653.592,2.467],
    [652.331,18.711,675.308,22.746],[657.717,5.142,687.138,7.483],[689.211,18.347,689.398,-6.139]])
    wall(...edge,2.187,rubble)
  const fence=run(653.375,4.924,652.56,15.773)
  for(const y of [.412,1.236])fence.box(0,y,0,fence.w,.095,.11,umber)
  for(let i=0;i<=74;i++){
    const x=fence.w*(i/74-.5)
    fence.box(x,.621,.064,.103,1.754,.067,umber)
    fence.gable(x,1.498,.064,.067,.093,.103,umber,pi/2)
  }
  fence.block(0,0,fence.w,.145,false)
  bathGarden(f,west.front,fence,flank,bridge)
}
export function southernPlots(){
  southWest()
  lowerSouth()
  brooksYard()
  bathPlace()
}
