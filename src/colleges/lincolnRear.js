import {gableFace} from '../architecture/gable.js'
import {building} from '../architecture/building.js'
import {jointedPassage} from '../architecture/masonry/jointedPassage.js'
import {placed,retain} from '../core/placement.js'
import {face,pi,sides,gradedSill,stack} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {historicDoor} from '../architecture/craft/historicDoor.js'
import {pediment} from '../architecture/classical/portico.js'
import {bed,lawn,parcel,surround,path} from '../landscape/cover.js'
import {broadleaf} from '../landscape/trees.js'
import {landmarkTree} from '../landscape/v2/trees.js'

// Early 1905. NLS 25-inch city plate, before Read & MacDonald's library.
// The Grove is open to the south. Keep the Rector's garden, back court
// and kitchen yard distinct even where today's site closes the gaps.
const clipsham=material('ashlar','#c8b48f'),rag=material('rubble','#b7a17f')
const trim='#dcc7a2',shade='#aa9472',iron='#423f39',tile='#874e3b',slate='#645f58'
const drip=[[-.03,-.07],[.1,-.07],[.15,-.045],[.15,.01],[.19,.01],[.19,.062],[-.02,.125]]
function wing(f,id,width,depth,eaves,rise,wall,source,inferred,cover=slate,stacks=[],cross=[],gableWall=wall){
  f.w=width
  const house=streetRange({id,depth,eaves,period:1905,wall,gableWall,gableEnds:sides,
    roof:{kind:'pitched',rise,cover},source:'OS 25-inch city. '+source,inferred},f,g=>{
    const openings=stacks.map(([x,n])=>({
      plan:roofFootprint({x,z:-depth/2,width:n*.388+.17,depth:.736}),apron:.12,upstand:.21
    }))
    roofPlanes(g,{wings:[{width,depth:depth+.18,z:-depth/2,y:eaves-.09*rise*2/depth,rise:rise*(1+.18/depth)},
      ...cross.map(x=>({x,y:eaves,z:-depth/4,width:depth/2,depth:3.36,rise:2.03,yaw:pi/2}))],
      openings,colour:cover,thickness:.095})
    for(const [x,n] of stacks)stack(g,x,eaves+rise-.18,-depth/2,n,wall)
  })
  for(const k of sides){
    const end=house.ends[k]
    for(const j of sides)end.beam(j*(depth/2+.07),eaves,.01,0,eaves+rise+.127,.01,.2,trim)
  }
  for(const [i,x] of cross.entries()){
    const plane=face(f,x,0)
    gableFace(plane,{width:3.36,base:eaves,eaves,rise:2.03,wall})
    const dormer=house.model.elevation('attic-'+i,plane,{width:3.36,base:eaves,top:eaves+2.03})
    light(dormer,'pair',0,eaves+.615,2,.89,1.19)
    for(const k of sides)plane.beam(k*1.75,eaves,.024,0,eaves+2.12,.024,.151,trim)
  }
  for(const g of [house.front,house.rear]){
    const gaps=g===house.front?cross:[]
    let start=-width/2
    for(const stop of [...gaps.map(x=>x-1.68),width/2]){
      g.box((start+stop)/2,eaves-.115,.121,stop-start,.113,.169,iron)
      start=stop+3.36
    }
  }
  return house
}
function pipe(f,x,h){
  const g=retain(f,'pipe-'+x)
  g.cyl(x,h-.244,.176,.172,.072,.246,iron,8)
  g.beam(x,h-.366,.176,x,h-.61,.247,.099,iron)
  g.cyl(x,h/2-.166,.247,.06,.06,h-.888,iron,8)
  g.beam(x,.28,.247,x,.122,.389,.113,iron)
  for(let y=.7;y<h-.85;y+=1.89)g.box(x,y,.14,.161,.057,.336,iron)
}
function entry(f,id,x,width=1.24,head='segmental',height=2.45){
  historicDoor(f,{id,x,width,height,head,sill:gradedSill(f,x,width,.097),paint:'#553827',trim,
    paired:width>1.45,hardware:'strap'})
}
function light(f,id,x,y,n,h=1.78,w=n*.61+.08){
  stoneLight(f,id,x,y,w,h,n,h>1.5?1:0,{trim:clipsham})
  f.box(x,y-h/2-.055,.061,w+.29,.117,.326,shade)
}

// NHLE 1369671, Jackson 1880–83. Bradley, Pevsner & Sherwood quoted in
// fjcstudio's Rector's Lodging Heritage Mapping Report (2024), p.10:
// the present mansard replaced a steep tiled roof in 1950. Earth L21
// (499,170), heading 349, clipped at 3 m: five pedimented room groups,
// the western shallow bay, staggered stair projection and east slit.
function grove(m){
  const f=face(m,54.06,21.17,-.04)
  const {front,rear,ends}=wing(f,'lincoln/grove',24.35,8.64,10.72,4.39,clipsham,
    'NHLE 1369671, fjcstudio Rector’s Lodging heritage mapping p10. Earth L21 499,170 heading 349.',
    'Pitch and stacks before 1950, hidden ground floor, stairs and rear glazing.',tile,[[-7.45,4],[.77,4],[8.43,4]])
  const belt=perimeter([front,ends[1],rear,ends[-1]])
  for(const y of [.57,3.53,6.89,10.4])belt.moulding({y,colour:trim,profile:drip})
  for(const [i,x] of [-10.47,-4.32,-.64,5.89,9.27].entries()){
    for(const [j,y] of [1.99,5.24,8.48].entries())light(front,'room-'+i+'-'+j,x,y,3,2.08)
    pediment(front,{x,y:9.67,width:2.37,rise:.52,depth:.23,z:.165,colour:trim,stonework:shade})
  }
  // Two stair doors interrupt the bays. The landing lights don't share
  // either the lintels or the width of the windows to the sets.
  entry(front,'west-door',-7.42,1.46)
  entry(front,'east-door',2.57,1.58)
  front.bay({id:'west-landing',x:-7.42,width:2.76,frontWidth:1.83,projection:.64,
    joinery:'square',lights:2,bars:1,rows:5,base:3.15,top:6.48,brackets:true,
    tiers:[{y:4.97,height:2.17}],courses:[3.52,6.48],surround:clipsham,trim})
  front.bay({id:'stair',x:2.57,width:2.82,frontWidth:2.07,projection:.84,
    joinery:'square',lights:2,bars:0,rows:4,base:3.13,top:8.71,brackets:true,
    tiers:[{y:4.36,height:1.18},{y:6.76,height:1.49}],courses:[5.43,8.71],surround:clipsham,trim})
  light(front,'west-stair',-7.42,8.14,1,1.31,.53)
  for(const [i,y] of [2.04,5.24,8.46].entries()){
    front.opening({id:'end-'+i,x:11.32,y,kind:'segmental',lights:1,width:.51,height:1.47,bars:0})
    for(const [j,x] of [-8.62,-4.42,-.66,3.71,7.89,10.61].entries()){
      if(i<2&&x< -7.5)continue
      if(i===0&&j===3)entry(rear,'yard',x,1.22)
      else light(rear,'chamber-'+i+'-'+j,x,y,j===5?1:2,1.7)
    }
  }
  light(ends[-1],'gable',0,11.91,2,1.24)
  for(const x of [-5.88,4.21,10.78])pipe(front,x,10.72)
  // Pass beside the hall from the screens. OS gives a single continuous
  // hatch here, so the precise width and head of the link are deductions.
  const link=face(m,40.773,20.67)
  link.w=2.346
  const arch=building(link,{id:'lincoln/grove-link',width:link.w,depth:8.65,eaves:3.02,
    period:1905,wall:clipsham,roof:{kind:'flat'},source:'OS 25-inch, Lincoln College plan at Aston Rowant.',
    inferred:'West passage, opening and roof level.'})
  const [south,north]=jointedPassage(arch,link,{depth:8.65,width:1.83,spring:2.19,rise:.481,
    eaves:3.02,wall:clipsham,ring:{band:.211,key:false,count:11}})
  for(const g of [south,north]){
    g.box(0,3.06,-.1,g.w,.13,.27,clipsham)
    g.box(0,3.14,-.1,g.w+.05,.13,.38,trim)
  }
  link.box(0,3.02,-4.325,link.w,.09,8.65,'#777570')
}

// Brasenose Lane, Google Aug 2018, kcKDWKam6GXeG56OhAQk1g (pair and two
// grilles) then xZhtXoNx_pdXqYzg7QNKGw (two high slits, low screen with
// paired light, single slit and wicket, then brick against ashlar).
// Lincoln College plan and 1908 kitchen photograph reproduced at
// astonrowant.wordpress.com/linoln-col-buildings/ confirm the little court,
// high roof and broad flue. Penthouse on the west covers the pump.
function laneRanges(m){
  const lane=face(m,40.27,0,-.146)
  const source='Street View Aug 2018 kcKDWKam6GXeG56OhAQk1g, xZhtXoNx_pdXqYzg7QNKGw. Aston Rowant, Lincoln College plan and Kitchen 1908.'
  const inferred='Yard openings, roof and stack profiles, pump and ironwork.'
  const rooms=wing(face(lane,4.45,4.57),'lincoln/manciple',8.9,4.57,7.08,2.14,rag,source,inferred,slate,[[-2.64,2]])
  // Close the change of bearing into the end of the buttery.
  m.box(39.94,3.04,2.27,.68,8.03,4.54,rag)
  light(rooms.rear,'pair',2.58,2.33,2,1.78)
  for(const x of [-.34,-3.34])grille(rooms.rear,'vent-'+x,x,2.9,.39,.96)
  entry(rooms.front,'court',2.78,1.18,'pointed')
  for(const x of [-2.81,.04]){
    light(rooms.front,'lower-'+x,x,1.87,2)
    light(rooms.front,'upper-'+x,x,5.28,2)
  }
  pipe(rooms.rear,4.13,7.08)
  const kitchen=wing(face(lane,13.29,7.03),'lincoln/kitchen',8.78,7.03,5.6,3.77,rag,source,inferred)
  for(const k of sides){
    grille(kitchen.rear,'vent-'+k,k*2.37,3.61,.62,1.98)
    light(kitchen.front,'court-'+k,k*2.76,3.25,2,2.02)
    // Each broad hearth gathers into a particularly tall narrow shaft.
    const x=k*3.1
    lane.box(13.29+x,6.28,1.19,1.16,3.52,1.32,clipsham)
    lane.box(13.29+x,8.02,1.19,1.32,.24,1.48,trim)
    lane.box(13.29+x,9.38,1.19,.69,2.55,.76,clipsham)
    lane.box(13.29+x,10.67,1.19,.92,.19,.99,shade)
    lane.flue(13.29+x,10.78,1.19)
  }
  entry(kitchen.front,'stores',0,1.54,'segmental',2.32)
  pump(kitchen.ends[-1])
  const gate=face(lane,20.79,.57,pi)
  gate.w=6.22
  const screen=building(gate,{id:'lincoln/service-gate',width:gate.w,depth:.51,eaves:3.67,base:-1,
    wall:clipsham,source,inferred,period:1905,roof:{kind:'flat'}})
  const wicket=screen.elevation('lane',gate,{skin:true})
  gate.box(0,1.335,-.335,gate.w,4.67,.35,clipsham)
  gate.block(0,-.255,gate.w,.51)
  entry(wicket,'wicket',-2.15,1.24,'pointed',2.27)
  grille(wicket,'watch',-.41,2.12,.33,.87)
  light(wicket,'pair',1.83,1.76,2,1.39)
  gate.box(0,3.69,-.21,gate.w,.16,.76,shade)
  gate.box(0,3.94,-.21,gate.w,.34,.56,material('brick','#905e46'))
  const rail=retain(gate,'iron-crest')
  for(let i=-14;i<=14;i++)rail.box(i*.205,4.51,-.21,.039,.99,.04,iron)
  rail.box(0,4.77,-.21,gate.w,.054,.061,iron)
  const end=wing(face(lane,26.01,9.03),'lincoln/lane-return',4.22,9.03,10.48,2.31,
    clipsham,source,inferred,tile,[],[],material('brick','#925641'))
  for(const [i,y] of [1.83,5.1,8.41].entries()){
    if(i)light(end.rear,'lane-'+i,.66,y,2,1.81)
    else grille(end.rear,'grate',.67,1.55,.82,.94)
    for(const x of [-2.32,.82])light(end.ends[-1],'yard-'+i+'-'+x,x,y,2)
  }
  pipe(end.rear,-1.79,10.48)
}
function grille(f,id,x,y,width,height){
  light(f,id,x,y,1,height,width)
  const g=retain(f,'bars-'+id)
  for(const k of sides)g.box(x+k*width*.18,y,.038,.032,height,.034,iron)
  for(const k of sides)g.box(x,y+k*height*.26,.061,width,.028,.025,iron)
}
function pump(plane){
  const g=retain(plane,'pump')
  const f=face(g,2.29,0)
  f.box(0,2.88,.73,2.21,.124,1.79,slate,0,0,.378)
  for(const k of sides){
    f.box(k*.87,1.25,1.39,.132,2.97,.13,'#674936')
    f.beam(k*.87,3.09,0,k*.87,2.54,1.53,.13,'#674936')
    f.beam(k*.87,1.92,1.39,k*.87,2.74,.67,.094,'#674936')
  }
  f.obstacle(0,.68,1.84,1.45)
  f.box(0,.13,.63,1.62,.52,.99,shade)
  f.cyl(0,.92,.48,.103,.141,1.16,iron,10)
  f.cyl(0,1.51,.48,.128,.128,.119,iron,10)
  f.beam(0,1.18,.48,0,1.11,.93,.099,iron)
  f.beam(0,1.11,.93,0,.99,.93,.1,iron)
  f.beam(0,1.47,.48,-.61,1.25,.48,.057,iron)
  f.beam(-.61,1.25,.48,-.77,.89,.48,.057,iron)
}
// Wilkinson & Moore's 1884–85 extension. Earth 490,192, 165:4 and
// 493,202, 76:17 show the two groups of pairs high in the end gable
// and the pair of small cross gables on the long return. The bridge
// in the modern view crosses the later opening to the library.
function lodgings(m){
  const source='fjcstudio heritage mapping p10. Earth L21 490,192 and 493,202.'
  const inferred='Garden sills, lower openings, stacks, east return and court door.'
  const head=wing(face(m,43.84,28.45,pi),'lincoln/rectors-extension',8.48,6.38,6.99,3.17,
    clipsham,source,inferred,tile,[[2.79,2]])
  for(const [i,x] of [-2.72,-1.33,1.43,2.77].entries()){
    light(head.front,'pair-'+i,x,5.24,2,1.8,1.113)
    if(i===2)entry(head.front,'side',x,1.04)
    else light(head.front,'study-'+i,x,1.85,2,1.61,1.123)
  }
  for(const x of [-1.78,1.78]){
    light(head.ends[-1],'room-'+x,x,5.31,2,1.75)
    light(head.ends[-1],'lower-'+x,x,1.94,2)
  }
  light(head.ends[-1],'loft',0,8.1,2,1.19)
  perimeter([head.ends[-1],head.front],{closed:false}).moulding({y:3.42,colour:shade,profile:drip})
  pipe(head.front,-3.96,6.99)
  const side=wing(face(m,41.04,43.52,-pi/2),'lincoln/rectors-return',17.38,5.7,6.97,3.1,
    rag,source,inferred,tile,[[-.24,3]],[-4.87,4.46])
  for(const [i,x] of [-6.13,-3.59,.27,3.42,5.46].entries()){
    light(side.front,'study-'+i,x,5.22,2,1.73,1.27)
    if(i===2)entry(side.front,'yard',x)
    else if(i>2)light(side.front,'yard-'+i,x,1.84,2)
    if(i===0||i===3||i===4){
      light(side.rear,'east-'+i,-x,5.11,2)
      light(side.rear,'low-'+i,-x,1.81,2)
    }
  }
  pipe(side.front,1.64,6.97)
  const garden=side.ends[1]
  for(const k of sides){
    light(garden,'upper-'+k,k*1.27,5.19,2)
    light(garden,'lower-'+k,k*1.27,1.92,2)
  }
  light(garden,'loft',0,8.08,2,1.35)
  for(const y of [.54,3.41])perimeter([side.front,garden,side.rear],{closed:false})
    .moulding({y,colour:shade,profile:drip})
}

// Service ranges on the OS garden and back-court lines. These footprints
// predate the 1905–06 Library (MOX24969). No surviving elevation has
// been assumed for the replaced buildings.
function service(s){
  const source='OS city, MOX24969. Lincoln College plan at Aston Rowant for the east boundary.'
  const inferred='Heights, openings, uses, roof and yard divisions of the lost ranges.'
  const frame=placed(s.level(496,232),492.43,233.94,-pi/2,0)
  const yard=wing(frame,'lincoln/garden-range',24.52,7.18,6.45,2.85,rag,source,inferred,
    slate,[[-7.73,2],[5.94,2]])
  for(const [i,x] of [-10.32,-6.27,-2.99,.27,3.85,7.18,10.16].entries()){
    if(i===1||i===5)entry(yard.front,'entrance-'+i,x,1.28)
    else light(yard.front,'low-'+i,x,1.78,2,1.5)
    yard.front.opening({id:'upper-'+i,x,y:4.86,width:1.19,height:1.68,kind:'sash',lights:3,rows:4})
    if(i===2)entry(yard.rear,'yard',-x,1.77)
    else if(i!==4)light(yard.rear,'store-'+i,-x,2.12,1,1.16)
    if(i%2===0)light(yard.rear,'upper-'+i,-x,4.82,2,1.44)
  }
  pipe(yard.front,5.53,6.45)
  pipe(yard.front,-8.41,6.45)
  light(yard.ends[-1],'garden',0,4.77,3)
  light(yard.ends[-1],'garret',0,7.48,2,1.14)
  const back=placed(s.level(509,211),505.93,211.02,-pi/2+.092,0)
  const shed=wing(back,'lincoln/back-court',26.47,5.96,4.84,2.2,rag,source,inferred)
  for(const [i,x] of [-10.82,-7.16,-3.68,.11,3.34,6.96,10.46].entries()){
    if(i===2||i===5)entry(shed.front,'yard-'+i,x,1.82,'segmental',2.61)
    else light(shed.front,'store-'+i,x,1.91,2,1.26)
    if(i===0||i===3||i===6)light(shed.front,'loft-'+i,x,3.81,2,.91)
  }
  light(shed.ends[1],'end',0,2.32,2,1.4)
  pipe(shed.front,8.77,4.84)
}
function boundary(s,points,h){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],a=(x+u)/2,b=(z+v)/2
    const g=placed(s.level(a,b),a,b,-Math.atan2(v-z,u-x),0),w=Math.hypot(u-x,v-z)
    g.box(0,h/2-.49,0,w+.034,h+.98,.398,rag)
    g.box(0,h+.01,0,w+.085,.122,.52,shade)
    for(const k of sides)g.box(0,h+.109,k*.122,w+.077,.094,.29,trim,0,0,k*.296)
    g.block(0,0,w,.398)
  }
}
function grounds(s,m){
  const q=(x,z)=>m.survey(x,z)
  const kitchen=[q(39.6,3.9),q(65.1,4.86),q(65.1,13.2),q(41.91,12.21),q(41.91,21),q(39.6,21)]
  const grove=[q(39.6,20.55),q(66.25,21.14),[514.65,186.3],[514.92,192.2],[504.73,197.79],
    [506.94,221.41],[486.9,221.66],q(29,62.38),q(29,54.76),q(35,54.76),q(35,42.86),q(39.6,42.86)]
  const fellows=[q(8.915,62.38),q(30,62.38),[487,222.1],[492.57,221.64],[492.67,249.38],
    [466.92,250.14],[463.36,226.66]]
  for(const p of [kitchen,grove,fellows]){
    s.footprintPolygon(p)
    parcel(p,surround)
  }
  const ground=placed(s,442.15,166.33,.288,0)
  bed(ground,54.83,28.82,17.91,10.04,lawn,8)
  bed(ground,56.09,36.48,12.63,5.45,lawn,4)
  parcel([[467,229],[470,225],[484.53,221.46],[490.78,224.44],[490.78,247.86],[468.4,248.57]],lawn)
  parcel([[489,212.44],[495.84,208.48],[503.67,207.28],[504.81,219.92],[489.65,220.06]],lawn)
  path([q(10.15,62.28),[470.38,225.78],[480.44,222.8],[486.5,222.38],[490.94,224.36]],1.52)
  path([[470.38,225.78],[466.4,227.22],[469.33,247.93],[491.22,247.34],[491.17,223.88]],1.43)
  path([q(40.77,21),q(40.77,22.22),q(64.22,23.33)],1.43)
  path([q(48.89,23),q(49.22,39.84),[502.61,204.18],[503.39,219.82],[487.16,221.81]],1.38)
  // OS kink below the chapel. A gap links the two gardens. The south
  // wall returns to the independent All Saints enclosure at either end.
  boundary(s,[[466.9,251.65],[466.92,250.14],[464.76,237.16],[463.36,226.66],q(8.915,62.38)],2.31)
  boundary(s,[[466.92,250.14],[495.04,249.32],[495,251.5]],2.42)
  boundary(s,[[495.04,249.32],[495.04,246.08]],2.42)
  boundary(s,[q(30,62.38),[487.09,222.12],[490.36,221.8]],2.04)
  boundary(s,[[514.65,186.3],[515.72,191.89],[508.71,194.29],[507.41,197.87]],2.66)
  boundary(s,[[507.12,224.09],[507.36,232.99],[499.44,233.37]],2.36)
  boundary(s,[[499.46,244.53],[505.1,244.4],[505.04,233.24]],2.13)
  // The Grove tree and stone-edged walk appear in S Craven's Geograph
  // 7292709 and Commons Lincoln College - The Grove. Lincoln's gardener
  // identifies the London plane (Autumn 2022). Size in 1905 unknown.
  landmarkTree(s,504.4,187.5,11.16,'plane')
  for(const [x,z,h] of [[470.39,241,7.93],[486,243,7.42],[489.55,226.85,6.08],[500.98,211.73,7.93]])
    broadleaf(s,x,z,h)
}
export function lincolnRear(s){
  const m=placed(s.level(465,179),442.15,166.33,.288,0)
  grove(m)
  laneRanges(m)
  lodgings(m)
  service(s)
  grounds(s,m)
}
