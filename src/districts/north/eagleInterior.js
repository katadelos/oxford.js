import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {tabletop,parlourWalls,gasTrim,fireGoods,shelfStock} from './eagleRoomDetails.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {eagleBar,measure} from './eagleInteriorBar.js'

const oak=material('wood','#69432e'),mahogany=material('wood','#563529'),edge=material('wood','#875a36')
const brass=material('brass','#bc9557')
const iron=material('iron','#363635'),lime=material('render','#d9cba8'),skew=Math.atan(.16)
const ceiling=2.76

// Insall, 49–51 St Giles (2024), pp.6, 36, 41, 49, 62, 66–67.
// Reinstate the pre-1959 compartment plan, following the surveyed
// stacks, stair enclosure and surviving rear doorway. The two short
// walls at the entrance are estimates on the 1987 reinstatement lines.
// Neither its glazed screens and fixed seats nor the hardboard dados
// are taken back to 1911. Loose furniture, finishes and gas drops inferred.
function partitions(f){
  const north=z=>-.29+.16*z
  const plan=[[-5.43,-.32],[north(-.32),-.32],[north(-6.11),-6.11],[-5.43,-6.11]]
  loft(f,new Color('#e0d8c5'),[ceiling,2.9].map(y=>plan.map(([x,z])=>[x,y,z])),
    {smooth:false,caps:true,range:185})

  function wall(x,z,w,d,colour){
    f.box(x,ceiling/2,z,w,ceiling,d,colour)
    f.obstacle(x,z,w,d)
    f.box(x,.076,z,w+.023,.152,d+.023,mahogany)
  }
  // G1 lobby. Keep both jambs behind the sweep of the six-panel leaf.
  for(const x of [-3.61,-2.4]){
    wall(x,-1.215,.11,1.79,lime)
    f.box(x,.592,-1.215,.129,1.18,1.79,oak)
    for(let n=0;n<=5;n++)f.box(x,.626,-.35-n*.344,.16,.942,.056,edge)
    f.box(x,1.149,-1.215,.168,.079,1.79,mahogany)
    const end=x< -3?-3.3:-3.95
    wall(x,(end-3.25)/2,.11,-3.25-end,lime)
    f.box(x,2.435,-2.68,.11,.65,1.14,lime)
    f.box(x,2.121,-2.68,.168,.113,1.284,mahogany)
    for(const z of [-2.115,-3.245])f.box(x,1.034,z,.167,2.068,.079,mahogany)
  }
  // The front rooms differ in length by about two feet.
  wall(-4.492,-3.35,1.876,.103,material('render','#bca785'))
  wall(-1.668,-3.999,1.574,.105,material('render','#a6aa89'))
  wall(-3.723,-3.47,.404,.148,oak)
  // Peg rail behind the loose chair, clear of the open fireplace.
  f.box(-1.668,1.667,-3.921,1.268,.098,.053,oak)
  for(const x of [-2.122,-1.822,-1.522,-1.222]){
    f.beam(x,1.648,-3.902,x,1.697,-3.812,.019,brass)
    f.ball(x,1.699,-3.812,.016,.022,.016,brass)
  }
  // G4 to G5. The surviving four-panel leaf faces north (pl.3.35).
  const stair=face(f,-3.944,-4.767,pi/2)
  closedDoor(stair,2.69,-.606,ceiling)
  stair.box(.686,1.013,.084,1.319,2.026,.033,oak)
  for(const i of [-1,0,1])stair.box(.686+i*.627,1.013,.108,.057,2.026,.021,edge)
  for(const y of [.091,.931,1.992])stair.box(.686,y,.11,1.329,.081,.036,mahogany)
  // Old jambs to the crush room and latch keeper, Insall p.66.
  // The opening itself is cut through the rear wall of the house.
  for(const z of [-6.087,-6.373]){
    for(const k of sides)f.box(-3.35+k*.538,1.049,z,.075,2.098,.065,mahogany)
    f.box(-3.35,2.131,z,1.15,.092,.065,mahogany)
  }
  for(const k of sides)f.box(-3.35+k*.509,1.046,-6.23,.021,2.092,.24,oak)
  f.box(-3.35,2.094,-6.23,1.018,.022,.24,oak)
  f.box(-3.842,1.034,-6.308,.014,.122,.071,iron)
  f.box(-3.834,1.034,-6.308,.004,.048,.032,'#191812')
}

function closedDoor(f,w,x,top){
  const h=2.035
  for(const k of sides){
    const a=k*w/2,b=x+k*.42
    f.box((a+b)/2,top/2,0,Math.abs(a-b),top,.14,lime)
    f.box(b,1.038,.084,.074,2.076,.055,mahogany)
    f.box(b-k*.038,1.021,.072,.023,2.042,.039,edge)
  }
  f.box(x,(h+top)/2,0,.84,top-h,.14,lime)
  f.box(x,2.056,.084,.93,.08,.055,mahogany)
  f.obstacle(0,0,w,.14)
  f.box(x,h/2,0,.84,h,.047,mahogany)
  for(const k of [-1,0,1])f.box(x+k*.362,h/2,.039,.098,h,.038,oak)
  for(const [y,H] of [[.088,.176],[.91,.145],[1.982,.106]])f.box(x,y,.043,.817,H,.039,oak)
  for(const k of sides){
    for(const [y,H] of [[.506,.619],[1.457,.895]])f.box(x+k*.181,y,.028,.231,H,.022,'#754832')
  }
  f.box(x+.349,.96,.069,.063,.128,.024,brass)
  f.ball(x+.349,.969,.112,.042,.042,.047,brass)
}

// Pls 3.32–34 locate each breast. The present grates may have been
// brought in later. Give both openings a small iron register grate
// with an inset summer hearth and coloured tile slips.
function hearth(f,paint,tile){
  const wash=material('render',paint),ceramic=material('tile',tile)
  fireGoods(f,paint==='#8d977e')
  f.box(0,1.835,.126,1.351,1.85,.255,wash)
  f.box(0,.015,.333,1.157,.03,.66,'#706861')
  f.obstacle(0,.145,1.35,.29)
  f.box(0,.457,.036,.52,.868,.08,'#4b3930')
  for(const k of sides){
    f.box(k*.464,.455,.126,.424,.91,.255,wash)
    f.box(k*.401,.441,.267,.096,.882,.061,iron)
    f.box(k*.247,.422,.168,.036,.808,.245,iron)
    for(let j=0;j<6;j++){
      f.box(k*.309,.106+.122*j,.269,.09,.119,.033,ceramic)
      f.box(k*.309,.106+.122*j,.288,.04,.04,.009,material('tile','#ceb079'),0,pi/4)
    }
    f.box(k*.406,.095,.292,.121,.171,.078,'#252425')
    f.cyl(k*.401,.483,.304,.022,.022,.604,material('iron','#63594c'),12)
    f.box(k*.401,.804,.302,.121,.056,.073,iron)
    f.box(k*.205,.193,.325,.03,.326,.032,iron)
    f.box(k*.188,.092,.132,.03,.13,.035,iron)
    f.ball(k*.205,.363,.325,.025,.026,.025,brass)
  }
  f.box(0,.858,.247,.879,.117,.143,iron)
  f.box(0,.914,.218,.996,.045,.276,mahogany)
  const shelf=profile().projection(.056).cavetto(.029,.037).fillet(.01).ovolo(.015,.019)
  course(f,reliefColour(oak.tint,'glaze'),[[-.503,.93,.253],[.503,.93,.253]],shelf.points,{range:48})
  f.box(0,1.005,.313,1.103,.04,.22,edge)
  f.box(0,.161,.206,.403,.052,.232,iron)
  for(let j=0;j<6;j++)f.box(0,.106+.041*j,.325,.411,.017,.023,iron)
  for(let j=0;j<5;j++)f.ball((j-2)*.073,.233,.243,.053,.061-(j%2)*.014,.067,'#302c29')
}

// Round dial clock on the chimney breast over the north mantel.
function dial(f){
  for(const [z,r,d,c] of [[.295,.219,.096,mahogany],[.349,.188,.02,brass],[.361,.18,.01,'#ddcda7']])
    f.cyl(0,1.848,z,r,r,d,c,24,0,pi/2)
  for(const [z,r,c] of [[.337,.226,oak],[.346,.214,edge],[.356,.198,mahogany],[.361,.19,brass]])
    f.cyl(0,1.848,z,r,r,.009,c,40,0,pi/2)
  for(let i=0;i<60;i++){
    const a=i*pi/30
    f.box(.167*Math.sin(a),1.848+.167*Math.cos(a),.368,.002,i%5?.007:.016,.004,iron,0,-a)
  }
  for(let i=0;i<12;i++){
    const a=i*pi/6
    f.box(.147*Math.sin(a),1.848+.147*Math.cos(a),.368,.009,.028,.006,iron,0,-a)
  }
  f.beam(0,1.848,.374,-.02,1.936,.374,.014,iron)
  f.beam(0,1.848,.374,.122,1.848,.374,.011,iron)
  f.ball(0,1.848,.377,.012,.012,.009,brass)
}

// Short loose settles and scrubbed tables, with through stretchers.
// Keep the street lights clear over the tops of the settle backs.
function sitting(f,w,side,back=false){
  const elm=material('wood','#996a43')
  f.box(0,.438,0,w,.059,.364,edge)
  f.box(0,.369,.147,w-.13,.104,.046,mahogany)
  f.box(0,.769,-.164,w,.141,.053,oak)
  for(const k of sides){
    const x=k*(w/2-.095)
    f.box(x,.426,-.161,.064,.852,.061,mahogany)
    f.box(x,.205,.129,.064,.41,.061,mahogany)
    f.box(x,.147,0,.043,.058,.276,oak)
    f.box(x*.54,.574,-.164,.051,.26,.035,oak)
  }
  f.obstacle(0,0,w,.382)
  const t=w*.693
  for(const k of sides){
    const x=k*t*.33
    f.box(x,.058,.523,.095,.116,.374,mahogany)
    f.cyl(x,.342,.523,.048,.051,.505,oak,8)
    f.box(x,.635,.523,.101,.16,.3,oak)
    f.box(0,.731,.523+k*.112,t,.047,.222,elm)
  }
  f.box(0,.201,.523,t*.8,.067,.054,edge)
  f.obstacle(0,.523,t,.448)
  tabletop(f,t,side,back)
  measure(f,side>0?-.357:-t*.29,.7545,.573)
  if(side>0){
    f.cyl(-.14,.832,.491,.054,.073,.155,'#b69368',10)
    f.cyl(-.14,.929,.491,.059,.052,.043,'#744524',10)
    f.box(-.216,.877,.491,.024,.095,.027,'#704522')
    for(const y of [.832,.917])f.box(-.193,y,.491,.051,.019,.024,'#88572d')
  }
}

function chair(f){
  for(const k of sides){
    f.beam(k*.177,0,.173,k*.139,.431,.126,.039,oak)
    f.beam(k*.177,0,-.164,k*.139,.431,-.126,.039,oak)
    f.beam(k*.139,.431,-.126,k*.147,.901,-.18,.039,oak)
    f.box(k*.158,.219,0,.023,.026,.308,mahogany)
  }
  f.box(0,.448,0,.385,.054,.361,edge)
  for(const y of [.862,.706])f.box(0,y,-.126-.115*(y-.43),.309,.059,.021,oak)
  f.obstacle(0,0,.385,.385)
}

// G7, pl.3.42. Boarded up to the shoulders. A narrow ledge for a
// drink has a rounded stop before the external door.
function shelves(f,w){
  const n=Math.round(w/.158)
  f.box(0,1.025,.004,w,2.05,.012,mahogany)
  for(let i=0;i<n;i++)f.box(w*((i+.5)/n-.5),1.025,.017,w/n-.004,2.05,.036,i%3?oak:'#764c32')
  f.box(0,2.055,.038,w,.064,.075,mahogany)
  for(const x of [-1,1]){
    f.beam(x*.316*w,.846,.033,x*.316*w,.988,.161,.035,edge)
    f.beam(x*.389*w,1.846,.033,x*.389*w,2.044,.187,.035,edge)
  }
  f.box(0,1.005,.103,w-.22,.038,.148,edge)
  f.box(0,2.076,.102,w,.044,.202,oak)
  for(const k of sides)f.cyl(k*(w/2-.11),1.005,.103,.074,.074,.038,edge,12)
  f.obstacle(0,.091,w,.182)
}

function crush(f){
  // Pl.2.20 labels the east half of this wing a dairy. That trade
  // moved out in 1873. The room was private by c.1939, with an east
  // gable door. Its use in 1911 is uncertain. Keep the door closed,
  // omitting the wide breach of c.1962 and the later north passage.
  closedDoor(face(f,-4.695,-10.23),2.54,-.666,2.46)
  const z=-8.955
  const boarded=face(f,-5.35+.16*(z+6.35),z,pi/2+skew)
  shelves(boarded,2.43)
  shelfStock(boarded)
  measure(boarded,.677,1.024,.113)
  const back=face(f,-4.593,-6.351,pi)
  shelves(back,1.294)
  measure(back,.239,1.024,.111)
  sitting(face(f,-4.227,-9.886),1.164,-1,true)
}

function hanging(f,light,x,y,z,top){
  const drop=top-y-.101
  gasTrim(f,x,y,z,top)
  f.cyl(x,top-drop/2,z,.014,.014,drop,brass,10)
  light(x,y,z)
}

export function eagleInterior(frame,light){
  const f=retain(frame,'st-giles/49/parlours')
  partitions(f)
  parlourWalls(f)
  hearth(face(f,-5.43,-2.01,pi/2),'#b69772','#8e4f35')
  sitting(face(f,-4.5,-.551,pi),1.401,1)
  chair(face(f,-3.954,-1.684,-.98))
  const north=face(f,-.29-.16*1.99,-1.99,skew-pi/2)
  hearth(north,'#8d977e','#566f5b')
  dial(north)
  sitting(face(f,-1.487,-.551,pi),1.437,-1)
  chair(face(f,-1.365,-3.634,-.25))
  crush(retain(frame,'st-giles/49/crush'))
  eagleBar(frame)
  for(const [x,y,z,top] of [[-4.416,2.167,-1.323,ceiling],[-1.593,2.153,-1.33,ceiling],
      [-3.11,2.262,-3.36,ceiling],[-1.778,2.206,-4.78,ceiling],[-2.214,2.286,-7.127,2.86],
      [-4.362,2.116,-8.604,2.46]])hanging(f,light,x,y,z,top)
}
