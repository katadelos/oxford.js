import {face,run,pi,sides,stack,gradedSill,groundLevel} from '../../architecture/range.js'
import {hippedRange,hip} from '../../architecture/hipped.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {portico,pediment} from '../../architecture/classical/portico.js'
import {carving} from '../../architecture/ornament/relief.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {quadRange} from '../../architecture/masonry/quadRange.js'
import {roofOnPlan} from '../../architecture/roofs/planRoof.js'
import {castleGardens,gatePier,gardenWall} from './newRoadEdges.js'
import {building} from '../../architecture/building.js'
import {bondRun,flatArch} from '../../architecture/masonry/brickwork.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {facade,facingDepth} from '../../core/facade.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {retain} from '../../core/placement.js'
import {ivy} from '../../landscape/shoots.js'
import {coalFloors,officeFloors,wharfWest,wharfEast} from './newRoadWharfLevels.js'
import {daylight,officeDoor,coalClerks,wharfRooms} from './newRoadWharf.js'

const stone='#c6b69b',trim='#e1d0b2',slate='#52545a',iron='#323435',wood='#4e4335'
const ash=material('ashlar',stone),brick=material('brick','#955e49'),rubble=material('rubble','#b5a384')
const source='Oxford Archaeology, Worcester Street Car Park (2008), figs 10 and 43. OS city plate. Taunt POX0102615 (1907), right edge.'
const unknown='Occupation of individual offices, yard lights, pitches, colours, fittings, floor heights, partitions and furniture inferred.'

function sash(f,id,x,y,width=1.16,height=1.65,lights=3){
  f.opening({id,kind:'sash',x,y,width,height,lights,rows:4})
}

// Little ledges on the wharf side take the tally slips. The broad
// weather board has a drip groove clear of the pierced brackets.
const ledge=stockSection('wharf-counter',[
  [-.5,-.5],[.374,-.5],[.38,-.387],[.397,-.387],[.403,-.5],[.476,-.5],
  [.5,-.371],[.5,.227],[.479,.335],[-.257,.5],[-.5,.5]
])(material('wood','#614c35'))
function counter(f,x,y,w,d){
  const h=retain(f,'tally-board')
  h.box(x,y,d/2-.027,w,.094,d,ledge)
  for(const k of sides){
    const u=x+k*(w/2-.154)
    h.box(u,y-.209,.018,.044,.366,.042,iron)
    h.box(u,y-.068,d*.43,.041,.039,d*.859,iron)
    h.beam(u,y-.337,.033,u,y-.081,d*.717,.022,iron)
    h.cyl(u,y-.331,.047,.013,.016,.019,iron,6,0,pi/2)
  }
  for(const side of sides){
    const u=x+side*(w/2-.079)
    h.box(u,y+.459,.044,.032,.851,.068,iron)
    for(const v of [.093,.829])h.cyl(u,y+v,.092,.013,.014,.029,iron,8,0,pi/2)
  }
}

// The 1900 plate has the L-shaped weigh office alone. Taunt shows
// the low flat-headed range west of the gate by 1907, with a high
// light band over the street windows. Use the later six divisions.
function offices(){
  const s=run(...wharfWest),workroom={openRoof:true}
  const west=hippedRange({id:'new-road/wharf-west',period:1907,source,inferred:unknown,workroom,
    depth:3.85,eaves:3.93,wall:brick,roof:{kind:'flat',rise:0,cover:slate}},s)
  const pitch=s.w/6
  eavesGutter(west.rear,s.w,3.871,.242)
  const raised=retain(west.front,'panel-frame')
  for(const [i,k] of [-2.5,-1.5,-.5,.5,1.5,2.5].entries()){
    const x=k*pitch
    daylight(west.front,'desk-'+i,x,1.82,1.29,1.78,2)
    officeDoor(west.rear,'clerk-'+i,-x-.77,1.053,coalFloors[i])
    daylight(west.rear,'counter-'+i,-x+.64,1.72,1.36,1.42,3,3,true)
    // POX0102615 only shows the high panels running off the
    // right edge. Leave the names off, retain both framing fillets.
    raised.box(x,3.352,.09,pitch-.145,.638,.125,'#c1b29a')
    for(const j of sides){
      const u=x+j*(pitch/2-.121)
      raised.box(u,3.35,.148,.087,.629,.077,ash)
      raised.box(u-j*.067,3.35,.153,.018,.552,.035,trim)
      raised.box(x,3.35+j*.262,.157,pitch-.361,.022,.035,trim)
      raised.box(x+j*.723,1.839,.027,.126,1.988,.079,ash)
    }
    west.front.box(x,.842,.007,1.769,.131,.206,ash)
    flatArch(west.front,{width:1.29,positions:[{x,y:2.71}],field:brick,brick:'#9b4e34',joint:.008})
    const u=x+1.556
    fallPipe(west.rear,u,3.871,groundLevel(west.rear,u,.153),.242)
    counter(west.rear,-x+.64,.971,1.492,.381)
  }
  const band=perimeter([west.left,west.front,west.right],{closed:false})
  for(const y of [3,3.71])band.moulding({y,colour:trim,
    profile:[[-.024,-.062],[.109,-.062],[.109,-.041],[.177,-.009],[.197,.036],[-.024,.075]]})
  band.moulding({y:.207,colour:rubble,profile:[[-.023,-.811],[.11,-.811],[.11,.273],[-.023,.304]]})
  for(const g of [west.left,west.right]){
    g.course({y:3.38,z:.058,height:.759,depth:.14,material:ash})
    g.box(0,1.92,.01,.37,3.98,.194,ash)
  }
  coalClerks(west)
  const east=streetRange({id:'new-road/wharf-east',period:1907,source,inferred:unknown,workroom,
    depth:5.3,eaves:5.96,gableEnds:sides,
    wall:brick,roof:{kind:'pitched',rise:1.67,cover:slate}},run(...wharfEast))
  for(const x of [-3.729,0,3.729]){
    daylight(east.front,'upper-'+x,x,4.48)
    if(x===0)officeDoor(east.front,'door',0,1.34,officeFloors.hall)
    else daylight(east.front,'desk-'+x,x,1.82,1.4,1.82)
  }
  flatArch(east.front,{width:1.16,field:brick,brick:'#a6553b',joint:.006,camber:.022,
    positions:[-3.729,0,3.729].map(x=>({x,y:5.305}))})
  flatArch(east.front,{width:1.4,field:brick,brick:'#a6553b',joint:.006,camber:.018,
    positions:[-3.729,3.729].map(x=>({x,y:2.73}))})
  east.front.box(0,2.814,.079,1.846,.156,.283,ash)
  eavesGutter(east.front,east.front.w,5.925,.207)
  for(const k of sides){
    const x=k*(east.front.w/2-.191)
    fallPipe(east.front,x,5.925,groundLevel(east.front,x,.144),.207,.217)
    east.front.box(.768*k,1.398,.045,.146,2.743,.126,ash)
    east.front.box(.768*k,2.645,.087,.208,.218,.19,trim)
  }
  const belt=perimeter([east.ends[-1],east.front,east.ends[1]],{closed:false})
  belt.moulding({y:.323,colour:rubble,profile:[[0,-.343],[.083,-.343],[.083,.29],[0,.343]]})
  belt.moulding({y:3.019,colour:trim,profile:[[0,-.075],[.173,-.075],[.173,.021],[0,.076]]})
  officeDoor(east.ends[-1],'gate',-.93,1.246,officeFloors.accounts)
  daylight(east.ends[-1],'cash',.968,1.84)
  counter(east.ends[-1],.968,.929,1.419,.397)
  daylight(east.ends[-1],'lookout',0,4.49)
  daylight(east.rear,'back',-2.51,4.46)
  officeDoor(east.rear,'yard',-2.51,1.194,officeFloors.manager)
  stack(east.front,3.85,7.41,-2.65,3,brick)
  const wing=face(east.front,-2.743,-5.3)
  wing.w=east.front.w-5.486
  const back=streetRange({id:'new-road/wharf-wing',period:1907,source,inferred:unknown,workroom,
    depth:5.86,eaves:5.54,gableEnds:sides,wall:brick,roof:{kind:'pitched',rise:1.59,cover:slate}},wing)
  for(const x of [-1.286,1.286]){
    daylight(back.ends[-1],'stores-'+x,x,1.722)
    daylight(back.rear,'upper-'+x,x,4.199)
  }
  officeDoor(back.rear,'door',.92,1.184,officeFloors.accounts)
  eavesGutter(back.rear,back.rear.w,5.526,.204)
  fallPipe(back.rear,-2.544,5.526,groundLevel(back.rear,-2.544),.204)
  for(const x of [-1.286,1.286])counter(back.ends[-1],x,.824,1.391,.377)
  const shed=face(east.front,east.front.w/2+2.49,-.074)
  shed.w=4.98
  const store=streetRange({id:'new-road/wharf-store',period:1907,source,inferred:unknown,workroom,
    depth:2.31,eaves:2.82,gableEnds:sides,wall:brick,roof:{kind:'pitched',rise:.692,cover:slate}},shed)
  wharfRooms(east,back,store)
  const frontage=run(38.5,289.5,51,296.5)
  const opening=face(frontage,0,-.658)
  opening.w=frontage.w
  // Leave a cart sweep on either side of the weigh deck.
  for(const k of sides){
    const jamb=k*(opening.w/2-.783),edge=opening.survey(k*opening.w/2,0)
    const post=opening.survey(jamb,0)
    gardenWall(k===1?[post,edge]:[edge,post],1.226,{width:.529,wall:ash})
    gatePier(opening,jamb,1.915,.614)
    for(const y of [.448,1.309])opening.cyl(jamb-.327*k,y,-.019,.039,.04,.238,iron,9)
  }
}

// HE 1046618 identifies the figures, vessel and skyline. A small
// Coade tablet in low relief, with the disposition and drapery inferred.
function britannia(f){
  const c=carving(f,{y:8.88,z:.055,colour:'#e0cda7'})
  f.part('britannia',{kind:'relief',x:0,y:8.88,width:3.62,height:1.54,projection:.24})
  c.block(0,0,-.067,3.63,1.54,.099,.03)
  const earth=c.child(0,0,.03,1,0,.795)
  earth.block(0,-.513,0,3.23,.057,.05)
  earth.slab([[-1.46,-.332],[-1.39,.042],[-1.12,.042],[-1.12,.269],[-1.02,.27],
    [-.932,.675],[-.855,.27],[-.759,.27],[-.745,-.124],[-.534,-.124],[-.494,-.332]],0,.07,.012)
  earth.oval(1.16,.059,.035,.28,.34,.092,14)
  earth.block(1.16,.452,.042,.087,.115,.082)
  earth.block(1.16,-.181,.056,.563,.42,.057)
  for(const x of [.92,1.04,1.16,1.28,1.4])earth.block(x,-.185,.105,.039,.433,.035)
  earth.block(1.16,.038,.092,.647,.061,.055)
  c.slab([[.373,-.323],[1.594,-.332],[1.433,-.479],[.557,-.479]],.086,.056,.014)
  c.block(.817,-.253,.105,.516,.144,.06,.008)
  c.slab([[-.45,-.492],[-.343,-.14],[-.177,-.024],[-.186,.271],[.005,.364],[.176,.201],
    [.115,-.17],[.321,-.488]],.05,.096,.022)
  c.oval(-.041,.464,.135,.134,.155,.066)
  c.slab([[-.225,.484],[-.089,.63],[.098,.652],[.19,.578],[.09,.553],[.12,.458]],.123,.068)
  c.tube([[-.144,.277,.132],[-.323,.08,.137],[-.53,.128,.124]],.05)
  c.tube([[-.598,-.55,.116],[-.46,.503,.116]],.019)
  for(const dx of [-.091,0,.091])c.tube([[-.46,.473,.116],[-.46+dx,.593,.116]],.013)
  c.slab([[.028,.085],[.439,.101],[.436,-.204],[.252,-.39],[.055,-.21]],.119,.094,.015)
  c.block(.252,-.115,.212,.024,.43,.018)
  c.block(.248,-.053,.212,.368,.024,.018)
}

// British Brick Society, Oxford visit (2015), p.9. The two public
// fronts are stone. The very different face up the lane belongs to
// the same house. Alternate centres of the headers and stretchers.
function flemish(faces,bottom,rows){
  for(const k of [0,1])bondRun(faces,{
    pattern:['RpRtScSp'],palette:{r:'#a35238',s:'#9c5037',p:'#844531',t:'#a65d45',c:'#754134'},
    phase:.057+k*.171,header:.114,course:.076,joint:.008,reveal:.069,
    beds:Array.from({length:rows},(_,i)=>bottom+(2*i+k)*.076)
  })
}

function laneWicket(){
  const f=run(96.89,283.8,95.308,280.644),width=1.066
  const sill=gradedSill(f,.047,width,.061),top=sill+3.465
  f.cut=facade(f,f.w,top,-.89,brick,.347)
  historicDoor(f,{id:'wicket',x:.047,sill,width,height:2.145,head:'square',boards:7,
    paint:'#303734',trim:'#67492f',profile:[[-.016,-.137],[-.016,-.075],[.017,-.053],[.057,-.053],[.068,-.098]]})
  flatArch(f,{width,positions:[{x:.047,y:sill+2.145}],field:brick,brick:'#964429',joint:.006,camber:.016})
  f.box(.047,sill-.066,.027,1.238,.132,.31,ash)
  f.box(0,top+.043,-.163,f.w+.089,.097,.47,ash)
  f.obstacle(0,-.173,f.w,.347)
  const n=Math.ceil(f.w/.775)
  for(let j=0;j<n;j++)f.box(f.w*((j+.5)/n-.5),top+.146,-.163,f.w/n-.007,.119,.426,stone)
}

function canalHouse(){
  // Street View Aug 2024 gUm-QQNoubIZntrY5SnqCQ and the views
  // against it from both ends. A single small upper light interrupts
  // the long brick wall. Keep the lane sill above the portico datum.
  const s=run(73.99,273.08,88.29,287.57),w=s.w,d=9.86,eaves=10.65,base=-1.48
  const model=building(s,{id:'new-road/canal-house',period:1907,source:source+
    ' HE 1046618. British Brick Society, Oxford 2015 p.9. Street View, Aug 2024. SPC 1920 aerial.',
    inferred:'East end glazing, rear door date, heights, Doric sections, tablet composition and colour.',
    depth:d,width:w,eaves,base,wall:ash,roof:{kind:'hipped',rise:2.31,cover:slate}})
  s.box(0,(base+eaves)/2,-d/2,w-2*facingDepth,eaves-base,d-2*facingDepth,brick)
  s.block(0,-d/2,w,d)
  hip(face(s,0,-d/2),w,d,eaves,2.31,slate)
  const front=model.elevation('front',s,{skin:true})
  const rear=model.elevation('rear',face(s,0,-d,pi),{skin:true,wall:brick})
  const left=model.elevation('left',face(s,-w/2,-d/2,-pi/2),{skin:true,width:d})
  const right=model.elevation('right',face(s,w/2,-d/2,pi/2),{skin:true,width:d,wall:brick})
  const belt=perimeter([left,front],{closed:false})
  for(const y of [3.26,7.041,10.51])belt.moulding({y,colour:trim,
    profile:[[-.016,-.175],[.11,-.175],[.124,-.116],[.185,-.095],[.197,-.023],[.253,.033],[.253,.102],[0,.145]]})
  for(let i=1;i<8;i++)belt.moulding({y:.381*i,colour:'#847966',
    profile:[[-.009,-.013],[.011,-.013],[.011,.007],[-.009,.013]]})
  const pitch=(s.w-.824)/5
  for(let i=-2;i<=2;i++){
    for(const [y,h] of [[1.79,1.69],[5.19,2.38],[8.83,1.62]]){
      sash(front,'canal-'+i+'-'+y,i*pitch,y,1.38,h)
      if(i%2===0&&y>3){
        sash(right,'end-'+i+'-'+y,i*1.559,y,1.132,h)
      }
    }
  }
  for(const k of [-2.5,-1.5,-.5,.5,1.5,2.5]){
    const x=k*pitch
    front.box(x,5.14,.089,.562,3.623,.223,ash)
    for(const y of [3.51,6.748])front.box(x,y,.124,.724,.173,.279,trim)
    front.box(x,6.899,.139,.811,.126,.337,trim)
  }
  portico(left,{width:8.45,depth:1.93,columns:[-3.59,-1.18,1.18,3.59],returns:[],
    order:'doric',responds:false,flutes:0,radius:.366,height:5.28,podium:.35,steps:2,splay:.12,
    rise:1.299,beam:.97,dentils:0,modillions:0,drain:false,colour:stone,trim})
  left.door({id:'door',width:1.86,height:2.53,paired:true,paint:wood,sill:.35,fanHeight:.59,fanlight:'square'})
  for(const k of sides){
    sash(left,'attic-'+k,k*3.081,8.91,1.161,1.53)
    sash(left,'desk-'+k,k*2.491,1.91,1.221,1.63)
    stack(front,k*6.115,12.555,-4.93,3,ash)
  }
  britannia(left)
  const x=3.972,sill=gradedSill(rear,x,1.087,.087)
  historicDoor(rear,{id:'lane',x,sill,width:1.087,height:2.663,head:'round',kind:'panelled',
    rows:[.26,.317,.423],paint:'#35382e',trim:'#ddcdb5',projection:.054,
    profile:[[-.016,-.129],[-.016,-.044],[.017,-.044],[.019,-.023],[.054,-.023],[.064,.007],[.084,.007]]})
  rear.box(x,sill-.077,-.013,1.279,.154,.306,ash)
  rear.opening({id:'high-light',kind:'fixed',x:1.853,y:8.616,width:.941,height:.511,rows:1,lights:2})
  flemish([{f:right},{f:rear}],.071,68)
  const lane=perimeter([right,rear],{closed:false})
  lane.moulding({y:5.059,colour:brick,profile:[[-.008,-.037],[.043,-.037],[.043,.029],[-.009,.04]]})
  lane.moulding({y:10.491,colour:brick,profile:[[-.016,-.117],[.055,-.117],[.055,.111],[-.016,.116]]})
  lane.moulding({y:10.662,colour:stone,profile:[[-.018,-.063],[.095,-.063],[.095,.042],[-.018,.071]]})
  belt.moulding({y:.035,colour:ash,profile:[[-.015,-.79],[.055,-.79],[.055,.174],[-.015,.219]]})
  lane.moulding({y:.956,colour:brick,profile:[[-.014,-.993],[.048,-.993],[.048,.47],[-.014,.496]]})
  laneWicket()
}

export function boundary(points,h,wall=rubble){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.max(1,Math.ceil(f.w/6))
    for(let j=0;j<n;j++){
      const w=f.w/n,u=(j+.5)*w-f.w/2,y=h+groundLevel(f,u,0)
      f.box(u,y-h/2-.372,0,w+.013,h+.744,.326,wall)
      f.box(u,y+.074,0,w+.068,.152,.42,stone)
    }
    f.obstacle(0,0,f.w,.326)
  }
}

// Castle Hill House, 19/02306/FUL, West Area Planning Committee
// 8 Dec 2020 §§5.3,6.1. Keep the white rendered C19 house on the
// lane, before the southern club extension. OA fig.10 for the plan.
// The 1920 aerial shows the pediment, small upper lights and much
// taller flues. The garden eaves are lower on the right.
function castleHill(){
  const h=8.454,render=material('render','#d6c8b0')
  const body=quadRange([[91.53,290.28],[101.986,305.067],[106.392,301.294],[96.89,283.8]],{
    id:'new-road/castle-hill',period:1907,base:-1.69,eaves:h,wall:render,
    source:source+' Kelly’s Oxford p.246. 1920 aerial, St Peter’s heritage assessment p.5. 19/02306/FUL §5.3.',
    inferred:'Footprint, fenestration facing the lane, exact depth and bay divisions, profile and finish inferred.',
    roof:{kind:'hipped',rise:2.273,cover:slate}})
  roofOnPlan(body.s,{plan:body.plan,y:h,pitch:.595,colour:slate,thickness:.089})
  const f=body.front,g=body.rear
  for(const [i,x] of [-7.297,-4.147,-.997,2.086,5.093,7.573].entries()){
    if(i===3)f.door({id:'porch',x,width:1.271,height:2.067,sill:gradedSill(f,x,1.271,.117),
      fanlight:'round',fanHeight:.635,paint:'#404732'})
    else sash(f,'parlour-'+i,x,1.553,1.209,1.852)
    sash(f,'room-'+i,x,4.659,1.2,1.916)
    sash(f,'attic-'+i,x,7.224,1.054,1.243)
  }
  const detail=perimeter([body.left,f,body.right],{closed:false})
  detail.moulding({y:3.283,colour:trim,profile:[[-.023,-.071],[.079,-.071],[.089,.063],[-.023,.11]]})
  for(const y of [6.266,8.342])body.belt.moulding({y,colour:stone,
    profile:[[-.014,-.095],[.107,-.095],[.107,-.029],[.151,-.008],[.179,.092],[-.013,.122]]})
  pediment(f,{x:-4.147,y:8.524,z:.23,width:5.676,rise:1.219,depth:.314,colour:trim})
  for(const k of sides){
    for(const y of [2.077,4.62,7.148])sash(body.left,'side-'+k+'-'+y,k*1.745,y,1.121,1.568)
    stack(f,k*6.867,10.121,-3.129,3,brick)
  }
  stack(f,-.984,10.12,-3.819,2,brick)
  // The opposite wall is only a few feet away. Daylight over it
  // reaches the stair half a storey above the passage.
  for(const [i,x] of [-7.986,-4.786,-1.576,1.671,4.862,8.087].entries()){
    const stair=i===1
    sash(g,'chamber-'+i,x,stair?6.476:7.089,1.05,stair?1.964:1.38)
    sash(g,'lane-'+i,x,stair?3.107:4.424,1.086,stair?2.04:1.603)
    if(i===2||i===4)g.opening({id:'service-'+i,x,y:2.309,kind:'fixed',width:.947,height:.638,lights:3,rows:2})
  }
  for(const x of [-6.987,5.596]){
    const y=groundLevel(g,x)
    g.box(x,y+1.071,.031,.146,2.271,.121,ash)
    g.box(x,y+2.26,.052,.175,.113,.153,stone)
  }
  body.belt.moulding({y:.016,colour:rubble,profile:[[-.012,-1.255],[.058,-1.255],[.058,1.621],[-.012,1.621]]})
  body.belt.moulding({y:1.691,colour:stone,profile:[[-.014,-.066],[.125,-.066],[.125,.029],[-.014,.071]]})
  for(const side of [g,f,body.left,body.right])eavesGutter(side,side.w,h+.03,.193)
  for(const k of sides){
    const x=k*(g.w/2-.268)
    fallPipe(g,x,h+.03,groundLevel(g,x),.193,.194)
  }
  ivy(g,[[-8.932,2.147,.068,.658,1.889],[-8.882,4.113,.017,.441,1.456],
    [-7.735,2.446,.064,1.619,.662],[7.112,2.153,.052,1.331,.869]])
}

export function canalFront(lots){
  offices()
  canalHouse()
  castleHill()
  castleGardens(lots)
}
