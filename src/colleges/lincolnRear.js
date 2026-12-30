import {gableFace} from '../architecture/gable.js'
import {building} from '../architecture/building.js'
import {rubbleCorners} from '../architecture/masonry/rubble.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {jointedPassage} from '../architecture/masonry/jointedPassage.js'
import {placed} from '../core/placement.js'
import {face,pi,sides,groundLevel} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {streetRange} from '../architecture/stoneRange.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {course} from '../architecture/geometry/moulding.js'
import {clipsham,rag,trim,shade,iron,tile,slate,drip,entry,light,grille,guard,hood} from './lincolnRearFabric.js'
import {kitchenRoof,pump,screenRail} from './lincolnRearKitchen.js'
import {groveRoof,groveSets,finial,stairBay,linkParapet} from './lincolnRearGrove.js'
import {pediment} from '../architecture/classical/portico.js'
import {bed,lawn,parcel,surround,path} from '../landscape/cover.js'
import {broadleaf} from '../landscape/trees.js'
import {landmarkTree} from '../landscape/v2/trees.js'

// Early 1905. NLS 25-inch city plate, before Read & MacDonald's library.
// The Grove is open to the south. Keep the Rector's garden, back court
// and kitchen yard distinct even where today's site closes the gaps.
function wing(f,id,width,depth,eaves,rise,wall,source,inferred,
    {cover=slate,stacks=[],cross=[],crossRise=2.03,crossWidth=3.36,gableLights=true,gableWall=wall,fittings,eyes}={}){
  f.w=width
  const house=streetRange({id,depth,eaves,period:1905,wall,gableWall,gableEnds:sides,
    roof:{kind:'pitched',rise,cover},source:'OS 25-inch city. '+source,inferred},f,g=>{
    const openings=stacks.map(([x,n])=>{
      const top=eaves+rise+1.37,z=-depth/2,w=n*.388+.17
      const cut=roofStack(g,{x,z,width:w,depth:.736,flues:n,colour:reliefColour(wall),
        base:eaves+rise-1.95,shoulder:eaves+rise-.89,sill:top-.99,top})
      for(let i=0;i<n;i++)g.flue(x+w*((i+.5)/n-.5),top+.94,z)
      return {...cut,apron:.134,upstand:.21}
    })
    if(fittings)openings.push(...fittings(g,depth,eaves,rise))
    roofPlanes(g,{wings:[{width,depth:depth+.18,z:-depth/2,y:eaves-.09*rise*2/depth,rise:rise*(1+.18/depth)},
      ...cross.map(x=>({x,y:eaves,z:-depth/4,width:depth/2,depth:crossWidth,rise:crossRise,yaw:pi/2}))],
      openings,colour:cover,thickness:.095})
  })
  for(const k of sides){
    const end=house.ends[k]
    verge(end,depth,eaves,rise)
  }
  for(const [i,x] of cross.entries()){
    const plane=face(f,x,0)
    gableFace(plane,{width:crossWidth,base:eaves,eaves,rise:crossRise,wall})
    if(!gableLights){
      finial(plane,eaves+crossRise+.062)
      eyes?.(house.model,plane,crossWidth,eaves,crossRise)
    }
    else{
      const dormer=house.model.elevation('attic-'+i,plane,{width:crossWidth,base:eaves,top:eaves+crossRise})
      light(dormer,'pair',0,eaves+.615,2,.89,1.19)
    }
    verge(plane,crossWidth,eaves,crossRise)
  }
  for(const g of [house.front,house.rear]){
    g.lip=eaves-.09*rise*2/depth-.051
    const gaps=g===house.front?cross:[]
    let start=-width/2
    for(const stop of [...gaps.map(x=>x-crossWidth/2),width/2]){
      if(stop-start>.158)eavesGutter(g,stop-start,g.lip,.152,(start+stop)/2)
      start=stop+crossWidth
    }
  }
  rubbleCorners(house,wall,eaves)
  return house
}
function verge(f,span,eaves,rise){
  const out=span/2+.071,foot=eaves-.071*rise*2/span
  const path=[[-out,foot,0],[0,eaves+rise,0],[out,foot,0]]
  course(f,reliefColour(trim,'ashlar'),path,[[-.2,-.073],[.064,-.073],[.07,-.067],[.07,-.031],
    [.088,-.018],[.107,-.018],[.111,-.012],[.111,.064],[.106,.071],[-.2,.082]])
}
function pipe(f,x){
  fallPipe(f,x,f.lip,groundLevel(f,x,.28),.152,.243)
}

// NHLE 1369671, Jackson 1880–83. Bradley, Pevsner & Sherwood quoted in
// fjcstudio's Rector's Lodging Heritage Mapping Report (2024), p.10:
// the present mansard replaced a steep tiled roof in 1950. Earth L21
// (499,170), heading 349, clipped at 3 m: five pedimented room groups,
// the western shallow bay, staggered stair projection and east slit.
function grove(m){
  const f=face(m,54.06,21.17,-.04)
  const {front,rear,ends}=wing(f,'lincoln/grove',24.35,8.64,10.72,4.39,clipsham,
    'NHLE 1369671, fjcstudio Rector’s Lodging heritage mapping p10. LC/CB/4/19, Clark pl. VII, POX0423121. Earth L21 499,170 heading 349.',
    'Pitch and stacks before 1950, hidden ground floor, stairs and rear glazing.',{cover:tile,fittings:groveRoof,cross:groveSets,crossRise:2.771,gableLights:false})
  const belt=perimeter([{face:front,stopAt:['west-landing','stair']},ends[1],rear,ends[-1]])
  for(const y of [.57,3.53,6.89,10.4])belt.moulding({y,colour:trim,profile:drip})
  for(const [i,x] of groveSets.entries()){
    for(const [j,y] of [1.99,5.24,8.48].entries())light(front,'room-'+i+'-'+j,x,y,3,2.08,2.096,{grove:true})
    pediment(front,{x,y:9.67,width:2.37,rise:.52,depth:.23,z:.165,colour:trim,stonework:shade})
  }
  // Two stair doors interrupt the bays. The landing lights don't share
  // either the lintels or the width of the windows to the sets.
  entry(front,'west-door',-7.42,1.46)
  entry(front,'east-door',2.57,1.58)
  stairBay(front,{id:'west-landing',x:-7.42,width:2.76,frontWidth:1.836,projection:.703,base:3.103,top:6.712,west:true})
  stairBay(front,{id:'stair',x:2.57,width:2.828,frontWidth:2.828,projection:.84,base:3.148,top:8.287})
  light(front,'west-stair',-7.42,8.14,1,1.31,.53,{grove:true,bars:false})
  for(const [i,y] of [2.04,5.24,8.46].entries()){
    light(front,'end-'+i,11.32,y,1,1.47,.592,{grove:true,bars:false})
    for(const [j,x] of [-8.62,-4.42,-.66,3.71,7.89,10.61].entries()){
      if(i<2&&x< -7.5)continue
      if(i===0&&j===3)entry(rear,'yard',x,1.22)
      else light(rear,'chamber-'+i+'-'+j,x,y,j===5?1:2,1.7)
    }
  }
  light(ends[-1],'gable',0,11.91,2,1.24)
  // Twin drops between the two central sets (Clark VII). The two
  // outer pipes stand off the splayed bay and the narrow end light.
  for(const [x,mouth] of [[-5.812,-6.094],[-2.546,-2.546],[-2.411,-2.411],[4.13,4.13],[10.805,11.049]]){
    const g=face(front,x,.222)
    if(mouth!==x)g.beam(0,front.lip-.041,0,mouth-x,front.lip-.024,-.057,.081,iron)
    g.box(0,front.lip-.131,0,.13,.151,.143,iron)
    pipe(front,x)
  }
  for(const x of [-10.53,-2.634,6.337])pipe(rear,x)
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
    linkParapet(g)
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
  // The inset on the OS is the pump corner of POX0104366. The first
  // pair of windows looks over the trough. Pull only the west rooms
  // forward, leaving the long wall of the penthouse in view.
  const rooms=wing(face(lane,4.45,3.23),'lincoln/manciple',8.9,3.23,6.13,1.91,rag,source,inferred,
    {stacks:[[-2.64,2]]})
  m.box(39.94,2.56,2.27,.68,7.11,4.54,rag)
  const out=face(lane,2.995,5.29)
  const court=rooms.model.elevation('return',out,{base:-1,top:5.65,width:5.99,skin:true})
  const flank=rooms.model.elevation('flank',face(out,2.995,-1.03,pi/2),{base:-1,top:5.65,width:2.06,skin:true})
  out.box(-.08,2.325,-1.11,5.83,6.65,1.9,rag)
  out.block(0,-1.03,5.99,2.06)
  roofPlanes(out,{faces:[[[-2.995,5.66,.086],[3.09,5.66,.086],[3.09,6.09,-2.06],[-2.995,6.09,-2.06]]],
    colour:slate,thickness:.084})
  eavesGutter(out,6.07,5.59)
  fallPipe(court,-2.77,5.59,groundLevel(court,-2.77))
  light(rooms.rear,'pair',2.58,2.33,2,1.52,1.24,{bars:false})
  for(const k of sides)guard(rooms.rear,'pair-'+k,2.58+k*.289,2.33,.64,1.52,2)
  light(rooms.rear,'upper-pair',1.04,4.38,2,1.47,1.13,{bars:false})
  for(const x of [-.34,-3.34])grille(rooms.rear,'vent-'+x,x,2.9,.39,.96)
  entry(court,'court',.41,1.16,'pointed',2.21)
  for(const [x,u] of [[-2.81,-1.52],[.04,2.033]]){
    light(court,'lower-'+x,u,1.78,2,1.52)
    light(court,'upper-'+x,u,4.34,2,1.55)
  }
  light(flank,'closet',0,4.21,1,1.24,.61)
  light(rooms.front,'pump-room',2.817,2.26,2,1.34,1.26,{bars:false,split:false})
  light(rooms.front,'attic',2.55,4.99,2,1.43)
  pipe(rooms.rear,4.13)
  const kitchen=wing(face(lane,13.29,8.23),'lincoln/kitchen',8.78,8.23,5.6,3.77,clipsham,
    source+' Minn POX0104366 c.1900. Clark pl. III, 1898.',inferred,{fittings:kitchenRoof})
  for(const k of sides){
    grille(kitchen.rear,'vent-'+k,k*2.37,3.61,.62,1.98,3)
    light(kitchen.front,'court-'+k,k*2.76,3.25,2,2.02)
  }
  entry(kitchen.front,'stores',0,1.54,'segmental',2.32)
  entry(kitchen.ends[-1],'yard',3.136,1.18,'pointed',2.22)
  light(kitchen.ends[-1],'high-pair',1.42,4.16,2,1.613,1.32,{bars:false})
  hood(kitchen.ends[-1],1.42,5.084,1.67)
  pump(kitchen.ends[-1])
  pipe(kitchen.rear,4.12)
  for(const f of [rooms.rear,kitchen.rear]){
    f.course({y:.285,height:1.25,z:.002,depth:.14,material:clipsham})
    f.moulding({y:.517,profile:[[-.021,0],[.108,0],[.113,.005],[.113,.052],[.071,.087],[-.021,.087]],colour:trim})
  }
  const gate=face(lane,20.79,.57,pi)
  gate.w=6.22
  const screen=building(gate,{id:'lincoln/service-gate',width:gate.w,depth:.51,eaves:3.67,base:-1,
    wall:clipsham,source,inferred,period:1905,roof:{kind:'flat'}})
  const wicket=screen.elevation('lane',gate,{skin:true})
  const yard=screen.elevation('yard',face(gate,0,-.51,pi),{skin:true})
  gate.box(0,1.335,-.255,gate.w,4.67,.19,clipsham)
  gate.block(0,-.255,gate.w,.51)
  entry(wicket,'wicket',-2.15,1.39,'pointed',2.42,true)
  grille(wicket,'watch',-.41,2.12,.33,.87)
  light(wicket,'pair',1.83,1.76,2,1.39)
  for(const k of sides)guard(wicket,'pair-'+k,1.83+k*.305,1.76,.649,1.39,2)
  entry(yard,'inside',2.15,1.39,'pointed',2.42)
  light(yard,'watch',.41,2.12,1,.87,.33,{bars:false,split:false})
  light(yard,'pair',-1.83,1.76,2,1.39)
  screenRail(gate)
  const end=wing(face(lane,26.01,9.03),'lincoln/lane-return',4.22,9.03,10.48,2.31,
    clipsham,source,inferred,{cover:tile,gableWall:material('brick','#925641')})
  for(const [i,y] of [1.83,5.1,8.41].entries()){
    if(i)light(end.rear,'lane-'+i,.66,y,2,1.81)
    else{
      grille(end.rear,'grate',.67,1.55,.82,.94)
      grille(end.rear,'slit',-.678,1.677,.421,.964)
    }
    for(const x of [-2.32,.82])light(end.ends[-1],'yard-'+i+'-'+x,x,y,2)
  }
  for(const y of [3.37,6.829])
    perimeter([end.rear,end.ends[-1]],{closed:false}).moulding({y,colour:trim,profile:drip})
  pipe(end.rear,-1.79)
}
// The Building News, 8 Oct 1886, POX0078501. Three small round
// openings directly above the common label. Vents or stone decoration
// uncertain. Leave the dark recess open and put a grille at the back.
function atticEyes(model,plane,width,eaves,rise){
  const f=model.elevation('gable',plane,{base:eaves,top:eaves+rise,width})
  const t=stoneTrace(mouldings(f,380)),s=reliefColour(clipsham)
  for(const k of [-1,0,1]){
    const x=k*.417,y=eaves+1.067
    f.aperture({x,width:.353,base:y-.1765,top:y+.1765})
    const ring=r=>samples(32,a=>[x+r*Math.cos(a*2*pi),y+r*Math.sin(a*2*pi)],true)
    const square=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>[x+.1765*u,y+.1765*v])
    t.plane(s,.001,square,[ring(.155)])
    t.bevel(s,ring(.155),.001,ring(.143),.018)
    t.bevel(s,ring(.143),.018,ring(.124),.018)
    t.bevel(s,ring(.124),.018,ring(.099),-.016)
    t.bevel(s,ring(.099),-.016,ring(.099),-.118)
    t.plane(reliefColour('#524634','iron'),-.12,ring(.099))
    for(const u of [-.052,0,.052])f.box(x+u,y,-.108,.009,.196,.008,iron)
  }
}

// Wilkinson & Moore, 1884–85. POX0078501 and Earth L21 493,193,
// 165:4 and 345:7, near clip 15 m. The gable looking towards Jackson's
// range has two single lights BELOW the paired windows. The opposite
// gable has pairs on all floors. The modern library bridge is later.
function lodgings(m){
  const source='POX0078501 (1886), fjcstudio heritage mapping p10. Earth L21 493,193 and 493,202.'
  const inferred='Sills, roof levels, stacks, east return, armorial relief and door joinery.'
  const head=wing(face(m,43.84,28.45,pi),'lincoln/rectors-extension',8.48,6.38,8.589,3.17,
    clipsham,source,inferred,{cover:tile,stacks:[[3.52,2]],cross:[0],crossRise:2.961,crossWidth:5.65,gableLights:false,eyes:atticEyes})
  const f=head.front
  for(const [i,x] of [-1.556,-.733,.733,1.556].entries()){
    light(f,'pair-'+i,x,7.377,1,1.635,.698,{bars:true})
  }
  hood(f,0,8.309,4.286)
  const stone=reliefColour(trim,'ashlar'),draw=stoneTrace(mouldings(f,185))
  for(const k of sides){
    const x=k*1.177
    light(f,'single-'+k,x,4.829,1,1.882,.782,{bars:false})
    hood(f,x,5.879,1.083)
    const u=k*2.784
    course(f,stone,[[u-.114,5.541,0],[u+.114,5.541,0]],
      [[-.023,0],[.049,0],[.089,.068],[.195,.14],[.195,.208],[.169,.228],[.169,2.973],[.234,3.008],[.234,3.063],[-.023,3.147]])
  }
  // The print resolves a shield and a raised field between the pairs.
  // No coat or tinctures assigned from the dark patch.
  const field=[[-.304,8.159],[.304,8.159],[.26,7.59],[.175,7.434],[0,7.34],[-.175,7.434],[-.26,7.59]]
  const inset=field.map(([x,y])=>[x*.828,7.82+(y-7.82)*.837])
  draw.bevel(stone,field,-.013,field,.085)
  draw.bevel(stone,field,.085,inset,.119)
  draw.plane(reliefColour(shade,'ashlar'),.119,inset)
  for(const [id,x,n,w] of [['study-0',-1.975,1,.66],['study-1',-1.194,1,.66],['study-3',1.764,2,1.436]])
    light(f,id,x,1.962,n,1.519,w,{bars:false})
  entry(f,'side',.147,1.046,'pointed',2.702)
  hood(f,.099,2.985,5.234)
  for(const x of [-1.78,1.78]){
    light(head.ends[-1],'room-'+x,x,5.31,2,1.75)
    light(head.ends[-1],'lower-'+x,x,1.94,2)
  }
  light(head.ends[-1],'loft',0,9.577,2,1.19)
  perimeter([head.ends[-1],f],{closed:false}).moulding({y:3.42,colour:shade,profile:drip})
  pipe(f,-3.96)
  const side=wing(face(m,41.04,43.52,-pi/2),'lincoln/rectors-return',17.38,5.7,6.97,3.1,
    rag,source,inferred,{cover:tile,stacks:[[-.24,3]],cross:[-4.87,4.46]})
  for(const [i,x] of [-6.13,-3.59,.27,3.42,5.46].entries()){
    light(side.front,'study-'+i,x,5.22,2,1.73,1.27)
    if(i===2)entry(side.front,'yard',x)
    else if(i>2)light(side.front,'yard-'+i,x,1.84,2)
    if(i===0||i===3||i===4){
      light(side.rear,'east-'+i,-x,5.11,2)
      light(side.rear,'low-'+i,-x,1.81,2)
    }
  }
  pipe(side.front,1.64)
  pipe(side.rear,-1.882)
  const garden=side.ends[1]
  for(const k of sides){
    light(garden,'upper-'+k,k*1.27,5.19,2)
    light(garden,'lower-'+k,k*1.27,1.92,2)
  }
  light(garden,'loft',0,7.669,4,1.337,2.471,{bars:false})
  hood(garden,0,8.46,2.812)
  hood(garden,0,6.189,4.109)
  finial(garden,10.125)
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
    {stacks:[[-7.73,2],[5.94,2]]})
  for(const [i,x] of [-10.32,-6.27,-2.99,.27,3.85,7.18,10.16].entries()){
    if(i===1||i===5)entry(yard.front,'entrance-'+i,x,1.28)
    else light(yard.front,'low-'+i,x,1.78,2,1.5)
    yard.front.opening({id:'upper-'+i,x,y:4.86,width:1.19,height:1.68,kind:'sash',lights:3,rows:4})
    if(i===2)entry(yard.rear,'yard',-x,1.77)
    // Use the kitchen's barred treatment on the store side.
    else if(i!==4)grille(yard.rear,'store-'+i,-x,2.12,.69,1.16)
    if(i%2===0)light(yard.rear,'upper-'+i,-x,4.82,2,1.44)
  }
  pipe(yard.rear,-8.95)
  pipe(yard.rear,8.434)
  pipe(yard.front,5.53)
  pipe(yard.front,-8.41)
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
  pipe(shed.front,8.77)
  pipe(shed.front,-8.941)
  pipe(shed.rear,-7.281)
  // The back runs up to Brasenose. Keep the party side blind.
  for(const x of [-3.68,6.96]){
    hood(shed.front,x,2.857,2.246)
    for(const k of sides){
      const u=x+k*1.025
      course(shed.front,reliefColour(shade,'ashlar'),[[u-.092,-.28,0],[u+.092,-.28,0]],
        [[-.03,0],[.199,0],[.199,.793],[.181,.869],[.116,.934],[-.03,.934]])
    }
  }
}
// Saddleback coping. Each stone carries both pitches and a narrow
// throat behind each projecting arris. Joints stop on the mortar bed.
const saddle=stockSection('lincoln-garden-coping',[
  [-.5,-.423],[-.489,-.47],[-.437,-.47],[-.43,-.421],[-.41,-.421],[-.401,-.47],
  [.401,-.47],[.41,-.421],[.43,-.421],[.437,-.47],[.489,-.47],[.5,-.423],
  [.5,.079],[.49,.12],[.026,.491],[-.026,.491],[-.49,.12],[-.5,.079]
])(clipsham)
function boundary(s,points,h){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],a=(x+u)/2,b=(z+v)/2
    const g=placed(s.level(a,b),a,b,-Math.atan2(v-z,u-x),0),w=Math.hypot(u-x,v-z)
    g.box(0,h/2-.49,0,w+.034,h+.98,.398,rag)
    const n=Math.ceil(w/.861),length=(w+.032)/n
    g.box(0,h+.008,0,w+.034,.057,.438,shade)
    for(let j=0;j<n;j++)g.box((j-(n-1)/2)*length,h+.109,0,length-.007,.182,.512,saddle)
    g.block(0,0,w,.398)
  }
}
function grounds(s,m){
  const q=(x,z)=>m.survey(x,z)
  const kitchen=[q(39.6,2.72),q(65.1,4.86),q(65.1,13.2),q(41.91,12.21),q(41.91,21),q(39.6,21)]
  const grove=[q(39.6,20.55),q(66.25,21.14),[514.65,186.3],[514.92,192.2],[504.73,197.79],
    [506.94,221.41],[486.9,221.66],q(29,62.38),q(29,54.76),q(35,54.76),q(35,42.86),q(39.6,42.86)]
  // Lincoln, Unlocking the Gardens. Names refer to the plots before
  // the later exchange. The present Rector's garden was then Fellows'.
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
  // Walks inferred. Turn through the gap between the wall end and
  // garden range before joining the perimeter walk below the chapel.
  const turn=[490.94,224.36],fork=q(48.89,22.604)
  path([q(10.15,62.28),[470.38,225.78],[480.44,222.8],[486.5,223.09],turn],1.52)
  path([[470.38,225.78],[466.4,227.22],[469.33,247.93],[491.22,247.34],turn],1.43)
  path([q(40.77,21),q(40.77,22.22),fork,q(64.22,23.33)],1.43)
  path([fork,q(49.22,39.84),[502.61,204.18],[503.39,219.82],[491.4,220.62],[491.4,222.62],turn],1.38)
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
