import {courtFront,gardenWall} from './oldAshCourt.js'
import {museumScreen} from './oldAshScreen.js'
import {site} from '../core/site.js'
import {facade} from '../core/facade.js'
import {column} from '../architecture/classical/orders.js'
import {width,depth,back,west,east,origin,yaw,threshold} from './oldAshPlan.js'
import {building} from '../architecture/building.js'
import {face,sides,pi} from '../architecture/range.js'
import {course} from '../architecture/geometry/moulding.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {pipeSocket,pipeShoe} from '../architecture/roofs/eavesIron.js'
import {armorialShield,crown} from '../architecture/ornament/heraldry.js'
import {carving,blade,consoleBracket,ornamentBand,garland} from '../architecture/ornament/relief.js'
import {wall,trim,stone,pale,lead,doubleDoor,light,ledge,inset,rail,bed,crownCourse,pediment,segment} from './oldAshFabric.js'

// Old Ashmolean, c.1905. The area on Broad was cleared in 1862–4
// (Wilson, Imperial Gazetteer, Oxford). Taunt shows the balustraded
// balcony and basement door, well before the 1957 flight (NHLE 1369352).
// The NE and NW angles on the OS north plate flank five bays. The west
// wall runs through 480.084,60.595 on the return of Exeter College.
const rearWidth=west-east,rearX=(west+east)/2
const eaves=13.679,pitch=3.393
const source='OS 25-inch north sheet, RCHME Oxford no. 4, ground plan and north/east views (Aston Rowant, Old Ashmolean Building). EA 1 m surface. POX0109812 (Taunt, 1870), POX0591116 (before 1912), POX0259571 (Thomas, 1951). NHLE 1369352 and 1299669. Street View p-NB6fhiNSZft9CpDpxZAQ, 6VBQe58q_yWokJ5UqsZC3Q (April 2026), i2iBToYZyGvMjvfPvBPiqQ and CHwbcQ57Ryd07Ex0wv_rxg (May 2014).'
const inferred='Dimensions estimated across the five pairs of lights and checked against modern roof levels. Rear openings, balcony bearing, hidden roof falls, individual carvings and finishes interpreted.'
const points=[[-width/2,0],[width/2,0],[width/2,-depth],[west,-depth],[west,-back],[east,-back],[east,-depth],[-width/2,-depth]]
const gold='#c8a66a',leaf='#758068'

function duke(f){
  // RCHME reads Charles II, Oxford History the Duke of York. Draw
  // only the visible interlocking curves, numeral and crown.
  const g=carving(f,{y:8.246,z:.061,colour:gold})
  for(const k of sides)g.tube(samples(30,t=>{
    const a=(t-.5)*1.57*pi
    return [k*(.19*Math.cos(a)-.023),.185*Math.sin(a),.054]
  }),.021,{steps:8})
  for(const k of sides){
    g.block(.063*k,0,.031,.023,.227,.043,.005)
    for(const d of sides)g.block(.063*k,.105*d,.031,.061,.021,.044,.004)
    for(const [x,h,dx,r] of [[.164,-.242,.149,.457],[.271,-.261,.362,.327]]){
      const point=t=>[k*(x+dx*Math.sin(2.3*t)),h+r*t,.021+.037*t]
      g.tint(leaf).tube(samples(16,point),.017,{steps:5})
      for(let i=1;i<7;i++){
        const t=i/7,[u,v,z]=point(t)
        blade(g.tint(leaf).child(u,v,z,.133,k*((i%2?.52:-.52)-Math.atan2(2.3*dx*Math.cos(2.3*t),r))),
          {veins:false,lobes:1})
      }
    }
  }
  crown(g.child(0,.203,.052,.18),{arches:true})
  g.tube([[0,.319,.05],[0,.404,.05]],.008)
  g.tube([[-.026,.376,.05],[.026,.376,.05]],.008)
}

function northDoor(f){
  doubleDoor(f,'balcony-door',1.714,threshold,3.114,-.254)
  for(const k of sides){
    f.box(k*.979,5.988,.024,.354,.329,.101,trim)
    ledge(f,k*.979,6.079,.332,.026,bed)
  }
  doubleDoor(f,'basement-door',1.441,.069,2.031,-.252,{panels:[.42,.58]})
  pediment(f,0,2.361,.104,1.832,.272,false)
  f.box(0,.006,.131,1.776,.126,.988,trim)
  f.box(0,2.697,.557,2.68,.302,1.407,wall)
  ledge(f,0,2.678,2.81,1.161,bed)
  rail(f,0,1.16,2.855,2.235,.676,9,.716)
  for(const k of sides){
    const x=k*1.193
    f.box(x,3.144,1.16,.235,.659,.266,wall)
    f.box(x,3.478,1.16,.29,.108,.305,trim)
    rail(face(f,x,.551,k*pi/2),0,0,2.855,1.049,.676,4,.716)
    consoleBracket(f,{x:k*.984,y:1.81,z:.011,size:.829,colour:stone})
    consoleBracket(f,{x:k*1.151,y:5.747,z:.075,size:.735,colour:stone})
    f.box(k*1.165,4.665,.046,.206,3.642,.154,trim)
  }
  f.box(0,6.348,.088,2.528,.353,.188,wall)
  for(let j=-1;j<=1;j++)garland(f,{x:.693*j,y:6.47,z:.146,width:.682,drop:.261,size:.898,count:7,colour:stone})
  ornamentBand(f,{x:0,y:6.469,z:.201,colour:pale,width:2.655,count:32,height:.092,depth:.073})
  pediment(f,0,6.646,.268,2.783,.494,true)
  const arc=segment(1.394,.502,12)
  for(let i=1;i<12;i++){
    const [u,v]=arc[i]
    for(const y of [6.534,6.628+v]){
      f.box(u,y,.341,.074,.078,.203,trim)
      f.box(u,y-.031,.347,.062,.029,.22,wall)
    }
  }
  armorialShield(f,{y:6.853,z:.292,size:.326,division:'quarterly',field:['#242e37',gold],colour:gold,
    charges:[{kind:g=>{g.block(0,0,0,.21,.97,.08);g.block(0,.157,0,.704,.21,.08)},x:-.218,y:.235,size:.213,colour:gold}]})
  for(const k of sides){
    const g=carving(f,{x:k*.172,y:6.686,z:.304,colour:leaf})
    g.tube(samples(13,t=>[k*.086*Math.sin(pi*t),t*.371,.035]),.023)
    for(let i=1;i<=6;i++)blade(g.child(.074*k*Math.sin(pi*i/7),i*.053,.021,.117,k*(i%2?-1.68:1.73)),
      {veins:false,lobes:2})
  }
  duke(f)
  f.part('balcony',{kind:'balcony',x:0,y:3.043,z:.663,width:2.81,height:1.003,depth:1.406})
}

function north(f){
  // Counted separately at each level from POX0109812. The centre lower
  // bay has the smaller, lower segment. Its apex leaves the cipher clear.
  for(const x of [-8.459,-5.111,-1.677,1.677,5.111,8.459]){
    f.box(x,.877,.289,.449,3.355,.581,wall)
    f.box(x,2.556,.245,.49,.122,.542,trim)
    f.box(x,2.764,.145,.484,.383,.379,trim,0,0,-.693)
  }
  for(let j=-2;j<=2;j++){
    const x=j*pitch
    if(j){
      light(f,'cellar-'+j,x,.265,1.697,1.889,{transom:0,bars:2})
      light(f,'hall-'+j,x,3.807,1.911,3.226)
      pediment(f,x,7.662,.127,2.342,Math.abs(j)===2?.448:.431,Math.abs(j)===2)
      f.box(x,7.252,.047,2.166,.38,.113,trim)
      for(const k of sides)f.box(x+k*1.081,5.627,.025,.094,3.786,.068,wall)
      f.box(x,3.106,.044,2.06,1.061,.107,wall)
      for(const k of sides)f.box(x+k*.972,3.112,.107,.131,1.017,.097,trim)
      ledge(f,x,3.551,2.164)
    }
    light(f,'upper-'+j,x,9.003,1.911,3.538)
    f.box(x,8.221,.028,2.067,1.271,.074,wall)
    inset(f,x,7.72,1.561,.929,.066)
    f.box(x,12.892,.027,2.156,.739,.064,trim)
    pediment(f,x,13.623,.289,2.392,j%2?.453:.423,!!(j%2))
  }
  for(const y of [7.402,8.716])ledge(f,0,y,width,.007,bed)
  for(const k of sides){
    const x=k*(width/2-.329)
    f.box(x,7.833,.046,.65,10.913,.167,trim)
    for(const y of [7.343,7.481,13.098])ledge(f,x,y,.713,.089,bed)
  }
  northDoor(f)
}

function parapet(f,w,n){
  const run=w/n
  for(let j=0;j<=n;j++){
    const x=(j-n/2)*run
    f.box(x,14.202,-.157,.674,1.123,.563,wall)
    f.box(x,14.755,-.157,.759,.104,.629,trim)
    f.box(x,14.831,-.157,.785,.048,.655,lead)
    if(j<n)rail(f,x+run/2,-.157,13.678,run-.674,1.101,Math.round((run-.674)/.339))
  }
}

function south(rear,flank,shoulder){
  for(const [i,x] of [[0,-.041],[1,2.988]]){
    light(rear,'cellar-'+i,x,.216,1.423,1.714,{transom:0,bars:2})
    light(rear,'hall-'+i,x,3.807,1.592,3.147)
    light(rear,'upper-'+i,x,9.003,1.592,3.537)
  }
  for(const f of [rear,...flank,...shoulder]){
    if(f!==flank[0])ledge(f,0,2.391,f.w)
    ledge(f,0,12.747,f.w)
    parapet(f,f.w-.65,Math.max(1,Math.round(f.w/3.19)))
  }
  for(const [i,f] of flank.entries()){
    // From the court the stairs rise against the east face. Its two
    // paired lights sit at different levels to the main cross windows.
    light(f,'landing',.19,6.276,1.677,1.792,{transom:0,bars:2})
    light(f,'stair-head',.19,10.435,1.677,1.813,{transom:0,bars:2})
    const x=(i?-1:1)*(f.w/2-.265)
    f.cyl(x,6.486,.123,.058,.058,12.54,lead,16)
    for(let j=1;j<=6;j++)pipeSocket(f,x,2.017*j,.123,.058,lead)
    pipeShoe(f,x,.218,.123,.058,lead)
    f.box(x,12.77,.112,.226,.319,.246,lead)
  }
  light(shoulder[0],'upper',0,9.003,1.719,3.538)
  light(shoulder[1],'upper',0,9.003,1.801,3.538)
  for(const x of [-4.545,-1.524,1.537,4.566]){
    rear.box(x,.731,.298,.524,3.373,.607,wall)
    rear.box(x,2.335,1.537,.387,.421,3.071,trim)
  }
  rear.box(0,.502,3.154,rear.w,3.502,.391,wall)
  ledge(rear,0,2.128,rear.w,3.31)
  rear.block(0,3.154,rear.w,.391,false)
}

function roof(f){
  // EA DSM at the street and along the E-W ridge. The surface falls
  // again at the line of the south extension, behind the main parapet.
  course(f,pale,points.map(([x,z])=>[x,13.278,z]),crownCourse,{loop:true,caps:false,range:1600})
  const a=width/2-.134,b=depth-.128
  roofPlanes(f,{wings:[{width:a*2,depth:b,z:-depth/2,y:13.716,rise:.763,hip:1.502},
    {width:rearWidth-.324,x:rearX,depth:back-depth+.31,z:-(back+depth)/2+.256,y:13.698,rise:.342,hip:.947}],
    thickness:.078,colour:lead})
  for(const k of sides){
    for(let i=-9;i<=9;i++){
      const x=i*.765
      f.beam(x,14.496,-depth/2,x,13.73,-depth/2+k*b/2,.038,lead)
    }
    for(let i=-7;i<=7;i++){
      const x=rearX+.621*i,z=-(back+depth)/2+.256
      f.beam(x,14.051,z,x,13.716,z+k*(back-depth+.31)/2,.033,lead)
    }
  }
}

export function oldAsh(){
  const f=site(0,0,...origin,-yaw)
  const model=building(f,{id:'university/old-ashmolean',period:1905,source,inferred,width,depth:back,eaves,wall,
    base:-1.12,outline:points.map(p=>f.survey(...p)),roof:{kind:'hipped',rise:.763,cover:lead}})
  function wallFace(name,x,z,yaw,w,top=eaves){
    const g=model.elevation(name,face(f,x,z,yaw),{width:w,top})
    g.cut=facade(g,w,top,-1.12,wall,.359)
    return g
  }
  const front=wallFace('front',0,0,0,width)
  const flank=wallFace('east',-width/2,-depth/2,-pi/2,depth)
  const party=wallFace('west',width/2,-depth/2,pi/2,depth)
  const rear=wallFace('south',rearX,-back,pi,rearWidth)
  const stair=[wallFace('east-stair',east,-(back+depth)/2,-pi/2,back-depth),
    wallFace('west-stair',west,-(back+depth)/2,pi/2,back-depth)]
  const shoulder=[wallFace('south-west',(width/2+west)/2,-depth,pi,width/2-west),
    wallFace('south-east',(east-width/2)/2,-depth,pi,width/2+east)]
  for(const [x,z,w,d] of [[0,-depth/2,width,depth],[rearX,-(back+depth)/2,rearWidth,back-depth]]){
    const main=w===width
    if(main){
      // The lower portico steps continue inside the plane of the upper
      // light. Keep the recess free right up to the door.
      const gap=1.495
      f.footprint(x,z,w,d)
      f.obstacle(x+gap/2,z,w-gap,d)
      for(const k of sides)f.obstacle(-width/2+gap/2,z+k*(d+2.674)/4,gap,(d-2.674)/2)
    }else f.block(x,z,w,d)
    for(const y of [-.382,threshold-.156,8.142,eaves-.161]){
      const cut=main&&y>0&&y<3?1.558:0
      f.box(x+cut/2,y,z,w-.254-cut,.311,d-.214,'#655448')
    }
  }
  // RCHME plan, the two Ionic rows in the middle room (1833).
  for(const z of [-3.048,-6.047])for(const x of [-5.016,-1.567,1.738,5.158])
    column(f,{x,z,y:threshold,height:7.987-threshold,radius:.208,order:'ionic',drums:3})
  const vestibule=wallFace('vestibule',-width/2+1.354,-depth/2,-pi/2,2.674,6.401)
  courtFront(flank,vestibule)
  gardenWall(f,stair[0])
  north(front)
  parapet(front,pitch*5,5)
  parapet(party,depth-.688,2)
  flank.box(0,14.193,-.198,depth,1.084,.459,wall)
  flank.box(0,14.776,-.198,depth+.173,.124,.593,trim)
  south(rear,stair,shoulder)
  roof(f)
  museumScreen(f,model)
}
