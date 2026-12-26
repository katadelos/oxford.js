import {face,run,sides,stack,gradedSill,groundLevel} from '../../architecture/range.js'
import {hippedRange} from '../../architecture/hipped.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {portico} from '../../architecture/classical/portico.js'
import {carving} from '../../architecture/ornament/relief.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {quadRange} from '../../architecture/masonry/quadRange.js'
import {roofOnPlan} from '../../architecture/roofs/planRoof.js'
import {parcel,path,gravel,lawn} from '../../landscape/cover.js'

const stone='#c6b69b',trim='#e1d0b2',slate='#52545a',iron='#323435',wood='#4e4335'
const ash=material('ashlar',stone),brick=material('brick','#955e49'),rubble=material('rubble','#b5a384')
const source='Oxford Archaeology, Worcester Street Car Park (2008), figs 10 and 43. OS city plate. Taunt POX0102615 (1907), right edge.'
const unknown='Occupation of individual offices, yard lights, pitches, colours and fittings inferred.'

function sash(f,id,x,y,width=1.16,height=1.65,lights=3){
  f.opening({id,kind:'sash',x,y,width,height,lights,rows:4})
}

function door(f,id,x,width=1.13){
  f.door({id,x,width,height:2.12,sill:gradedSill(f,x,width,.11),paint:wood,fanlight:'square',fanHeight:.416})
}

// The 1900 plate has the L-shaped weigh office alone. Taunt shows
// the low flat-headed range west of the gate by 1907, with a high
// light band over the street windows. Use the later six divisions.
function offices(){
  const s=run(20.5,279.4,38.5,289.5)
  const west=hippedRange({id:'new-road/wharf-west',period:1907,source,inferred:unknown,
    depth:3.85,eaves:3.93,wall:brick,roof:{kind:'flat',rise:0,cover:slate}},s)
  const pitch=s.w/6
  for(const [i,k] of [-2.5,-1.5,-.5,.5,1.5,2.5].entries()){
    const x=k*pitch
    sash(west.front,'desk-'+i,x,1.82,1.29,1.78,2)
    door(west.rear,'clerk-'+i,-x-.84,.89)
    west.rear.opening({id:'counter-'+i,kind:'fixed',x:-x+.64,y:1.72,width:1.36,height:1.42,lights:3,rows:3})
    west.front.box(x,3.352,.09,pitch-.145,.638,.125,'#c1b29a')
    west.rear.cyl(x+1.586,1.81,.135,.056,.056,4.03,iron,7)
  }
  for(const y of [3,3.71])west.front.course({y,height:.107,z:.08,depth:.213,material:trim})
  for(const g of [west.left,west.right]){
    g.course({y:3.38,z:.058,height:.759,depth:.14,material:ash})
    g.box(0,1.92,.01,.37,3.98,.194,ash)
  }
  const east=streetRange({id:'new-road/wharf-east',period:1907,source,inferred:unknown,
    from:[51,296.5],to:[60.5,301.9],depth:5.3,eaves:5.96,gableEnds:sides,
    wall:brick,roof:{kind:'pitched',rise:1.67,cover:slate}})
  for(const x of [-3.729,0,3.729]){
    sash(east.front,'upper-'+x,x,4.48)
    if(x===0)door(east.front,'door',0,1.34)
    else sash(east.front,'desk-'+x,x,1.82,1.4,1.82)
  }
  const belt=perimeter([east.ends[-1],east.front,east.ends[1]],{closed:false})
  belt.moulding({y:.323,colour:rubble,profile:[[0,-.343],[.083,-.343],[.083,.29],[0,.343]]})
  belt.moulding({y:3.019,colour:trim,profile:[[0,-.075],[.173,-.075],[.173,.021],[0,.076]]})
  door(east.ends[-1],'gate',-.93)
  sash(east.ends[-1],'cash',.968,1.84)
  sash(east.ends[-1],'lookout',0,4.49)
  sash(east.rear,'back',-2.51,4.46)
  door(east.rear,'yard',-2.51)
  stack(east.front,3.85,7.41,-2.65,3,brick)
  const wing=face(east.front,-2.743,-5.3)
  wing.w=east.front.w-5.486
  const back=streetRange({id:'new-road/wharf-wing',period:1907,source,inferred:unknown,
    depth:5.86,eaves:5.54,gableEnds:sides,wall:brick,roof:{kind:'pitched',rise:1.59,cover:slate}},wing)
  for(const x of [-1.286,1.286]){
    sash(back.ends[-1],'stores-'+x,x,1.722)
    sash(back.rear,'upper-'+x,x,4.199)
  }
  door(back.rear,'door',.92)
  const shed=face(east.front,east.front.w/2+2.49,-.074)
  shed.w=4.98
  const store=streetRange({id:'new-road/wharf-store',period:1907,source,inferred:unknown,
    depth:2.31,eaves:2.82,wall:brick,roof:{kind:'pitched',rise:.692,cover:slate}},shed)
  store.rear.door({id:'cart',kind:'boarded',paired:true,width:2.617,height:2.59,paint:wood})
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

function canalHouse(){
  // The old Union back range occupies the core along Bulwarks Lane.
  // Give it the four external faces of the documented three-storey house.
  const s=run(73.99,273.08,88.29,287.57)
  const {front,rear,left,right}=hippedRange({id:'new-road/canal-house',period:1907,source:source+' HE 1046618, Tawney, 1827–29.',
    inferred:'Rear facing, chimneys, NW attic openings, Doric sections, tablet composition and colour.',
    depth:9.86,eaves:10.65,wall:ash,roof:{kind:'hipped',rise:2.31,cover:slate}},s)
  const belt=perimeter([front,right,rear,left])
  for(const y of [3.26,7.041,10.51])belt.moulding({y,colour:trim,
    profile:[[-.016,-.175],[.11,-.175],[.124,-.116],[.185,-.095],[.197,-.023],[.253,.033],[.253,.102],[0,.145]]})
  for(const g of [front,left]){
    for(let i=1;i<8;i++)g.course({y:.381*i,height:.025,z:.001,depth:.022,material:'#847966'})
  }
  const pitch=(s.w-.824)/5
  for(let i=-2;i<=2;i++){
    for(const [y,h] of [[1.79,1.69],[5.19,2.38],[8.83,1.62]]){
      sash(front,'canal-'+i+'-'+y,i*pitch,y,1.38,h)
      if(i===0&&y<3)door(rear,'lane',0)
      else sash(rear,'lane-'+i+'-'+y,i*pitch,y,1.196,h)
      if(i%2===0)sash(right,'end-'+i+'-'+y,i*1.559,y,1.132,h)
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

// Castle Hill House, called Club on the later plate. Two unequal
// rectangles turn around a common mitre. The long narrow return
// beside Bulwarks Lane has no street door.
function castleHill(){
  const from=[77.52,310.31],end=[96.31,297.04],knee=[91.53,290.28],rear=[72.74,303.55]
  const conjecture='Kelly’s, Oxford p.246 (Castle Hill House). Club on OS city. Date and use of the return, sash spacing, stucco and roof breaks uncertain.'
  const body=quadRange([from,end,knee,rear],{id:'new-road/castle-hill',period:1907,
    source,inferred:conjecture,eaves:9.53,wall:material('render','#bbab8d'),roof:{kind:'hipped',rise:2.79,cover:slate}})
  roofOnPlan(body.s,{plan:body.plan,y:9.53,pitch:.675,colour:slate,thickness:.088})
  const f=body.front
  for(let i=-3;i<=3;i++){
    const x=i*3.177
    for(const [level,y] of [1.847,5.097,8.084].entries()){
      if(!level&&!i)door(f,'entrance',0,1.41)
      else sash(f,'sash-'+i+'-'+level,x,y,1.22,level===2?1.517:1.866)
      if(!i&&!level)door(body.rear,'garden',0)
      else sash(body.rear,'rear-'+i+'-'+level,x,y,1.12,1.498)
    }
  }
  for(const y of [3.337,6.859,9.413])body.belt.moulding({y,colour:stone,profile:[[-.02,-.1],[.151,-.1],[.178,.08],[-.02,.126]]})
  for(const k of sides){
    for(const y of [1.953,5.119,8.113])sash(body.left,'side-'+k+'-'+y,k*1.758,y)
    stack(f,k*7.65,12.11,-4.127,4,brick)
  }
  const wing=quadRange([[106.392,301.294],[96.89,283.8],[91.53,290.28],[101.986,305.067]],{
    id:'new-road/castle-return',period:1907,source,inferred:conjecture,wall:brick,eaves:6.838,roof:{kind:'hipped',rise:2.538,cover:slate}})
  roofOnPlan(wing.s,{plan:wing.plan,y:6.838,pitch:.65,colour:slate,thickness:.078})
  for(let i=-3;i<=3;i++){
    const x=i*2.926
    for(const y of [1.84,4.93])sash(wing.front,'lane-'+i+'-'+y,x,y,1.03,1.573,2)
  }
  // First part of the return abuts the house. Light the yard
  // only beyond its gable and leave a fire wall against the join.
  for(const x of [.928,4.109,7.266]){
    sash(wing.rear,'yard-'+x,x,4.978,1.046,1.561)
    sash(wing.rear,'store-'+x,x,1.837,.997,1.483,2)
  }
  door(wing.left,'yard',0)
  for(const k of sides)sash(wing.left,'attic-'+k,k*1.617,4.929)
  stack(wing.front,6.85,8.988,-3.771,3,brick)
  boundary([[65,304.45],[66.39,305.18],[72.74,303.55]],1.989)
  // A break on the axis of the entrance lets the lower walk
  // turn through the diagonal garden wall into the porch.
  const gate=run(84.918,307.515,87.308,305.892)
  boundary([[77.52,310.31],[79.2,311.4],gate.survey(-gate.w/2,0)],1.895)
  boundary([gate.survey(gate.w/2,0),[90.62,303.642],[107.905,312.632],[106.392,301.294]],1.895)
  for(const k of sides){
    const u=k*gate.w/2,y=groundLevel(gate,u,0)
    gate.box(u,y+.803,0,.474,2.566,.474,rubble)
    gate.box(u,y+2.112,0,.571,.183,.571,stone)
    gate.obstacle(u,0,.474,.474)
  }
  boundary([[84.39,314.32],[91.34,321.31]],1.675)
  parcel([[66,305],[64,278],[73,274],[88,288],[89,290],[72,303]],lawn)
  path([[68.7,303.35],[77.55,296.39],[82,288],[75,277],[73.564,267.89]],2.12,gravel)
  path([[82.1,314.138],[85.53,311.77],[86.113,306.704],[86.915,303.675]],2.64,gravel)
}

export function canalFront(){
  offices()
  canalHouse()
  castleHill()
}
