import {run,face,stack,arch,passage,pi,sides,iron} from '../../architecture/range.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {belt} from '../east/oldHeadingtonFabric.js'
import {path,parcel,lawn,clay} from '../../landscape/cover.js'
import {range,light,rubble,dress,stoneSlates,shed,carts,boards} from './standlakeFabric.js'
import {boundary,gate} from './standlakeWalls.js'
import {rackEnd} from './standlakeRack.js'
import {churchEnd} from './standlakeChurch.js'
import {standlakeHigh} from './standlakeHigh.js'
import {standlakeMills} from './standlakeWater.js'
import {brighthampton} from './standlakeFarms.js'
import {standlakeDeck as bridgeDeck} from './standlakeWater.js'
import {standlakeLanes,rackDeck} from './standlakeLanes.js'
import {standlakeFields} from './standlakeFields.js'

export function standlakeDeck(a,b){
  return bridgeDeck(a,b)??rackDeck(a,b)
}

export const standlakeViews=[
  ['Standlake',-11243,3339,49,5],
  ['Standlake Manor',-11318,3416,113,6],
  ['St Giles, Standlake',-11262,2896,311,12],
  ['Church End, Standlake',-11161,3028,287,5],
  ['The Green, Standlake',-11129,3181,311,6],
  ['Black Horse, Standlake',-11574,3656,105,8],
  ['Rack End',-10883,3314,293,5],
  ['Church Mill, Standlake',-11355,2702,29,7],
  ['Broad Bridges',-10608,3551,71,4],
  ['Gaunt House',-10254,3281,308,6],
  ['Brighthampton',-12595,2905,282,5],
  ['Brighthampton Baptist Chapel',-12319,3087,74,6],
  ['Standlake from above',-11650,3840,39,-34,364]
]

// Taunt, HT08026 / POX0118580, 1901. Pediment and rampant beast.
// The silhouette is clear, the heraldic detail isn't. Keep the arched
// opening free between the garden wall and the bridge into the court.
function gauntGate(){
  const g=run(-10251.78,3282.31,-10247.76,3279.31)
  passage(g,.78,3.28,1.21,1.99,.63,dress.tint)
  g.gable(0,3.28,-.39,.78,1.09,g.w,dress,pi/2)
  g.box(0,3.29,-.38,g.w+.32,.149,1,dress)
  for(const k of sides){
    g.beam(k*(g.w/2+.14),3.28,.052,0,4.44,.052,.159,dress)
    g.box(k*1.48,1.35,.114,.238,2.77,.25,dress)
    g.box(k*1.48,2.74,.114,.36,.156,.324,dress)
  }
  g.box(0,4.41,-.33,.69,.193,.72,dress)
  const buff='#b9a986'
  g.ball(.015,4.94,-.31,.197,.348,.169,buff)
  g.ball(-.058,5.254,-.31,.216,.217,.171,buff)
  g.ball(-.241,5.217,-.31,.102,.091,.091,buff)
  for(const k of sides){
    const z=-.31+k*.077
    g.beam(.042,4.56,z,.141,4.88,z,.124,buff)
    g.beam(-.012,4.97,z,-.356,5.059+k*.127,z,.081,buff)
  }
  g.beam(.157,4.857,-.31,.366,5.076,-.31,.064,buff)
  g.beam(.366,5.076,-.31,.308,5.336,-.31,.056,buff)
  g.box(0,.006,1.85,2.76,.184,4.41,dress)
  boundary([[-10251.78,3282.31],[-10287,3309],[-10307,3283]],1.39)
  boundary([[-10247.76,3279.31],[-10243,3276],[-10248,3270]],1.39)
}

// Gaunt House, NHLE 1048951, SP 40729 03234. Retain the hips
// over the earlier H plan. POX0200394 shows paving, lapped door and
// a single raking canopy, POX0200398 the gate towards the barns.
function gaunt(s){
  const f=range('standlake/gaunt',[-10276.8,3279.8,-10255.8,3264.1],7.62,5.88,2.79,rubble,stoneSlates,{
    source:'NHLE 1048951, Taunt 1901 POX0200394, plot 148',gables:[],
    outline:[[-13.11,0],[13.11,0],[13.11,-14.4],[6.49,-14.4],[6.49,-7.62],[-6.49,-7.62],[-6.49,-14.4],[-13.11,-14.4]],
    roof:(s,{width,depth,eaves,rise,colour})=>roofPlanes(s,{wings:[
      {width:width+.71,depth:depth+.3,z:-depth/2,y:eaves,rise,hip:3.74},
      ...sides.map(k=>({width:11.05,depth:7.13,z:-9.04,x:9.8*k,y:5.81,rise:2.46,yaw:pi/2,hip:[0,3.1]}))
    ],colour,thickness:.134})})
  for(let i=-2;i<=2;i++){
    const x=i*5.17
    light(f.front,'upper-'+i,x,4.39,2.06,1.46,3,'square',dress)
    if(i===1){
      f.front.door({id:'hall',x,width:1.43,height:2.38,kind:'boarded',paint:'#493825'})
      arch(f,x,1.91,.87,.62)
      for(const y of [.47,1.98])f.box(x,y,.052,1.17,.082,.078,iron)
      f.box(x,2.93,.84,4.29,.144,2.03,stoneSlates,0,0,.39)
      for(const k of sides)f.box(x+k*1.82,1.25,1.71,.148,2.69,.149,boards)
    }else light(f.front,'hall-'+i,x,1.64,2.14,1.93,3,'square',dress)
    if(Math.abs(i)<2)light(f.rear,'room-'+i,-x,4.39,1.53,1.31,2)
  }
  for(const k of sides){
    const wing=face(f,k*9.8,-14.4,pi)
    wing.box(0,2.21,-3.43,6.62,7.19,6.86,rubble)
    wing.obstacle(0,-3.43,6.62,6.86)
    wing.footprint(0,-3.43,6.62,6.86)
    const side=f.model.elevation(k<0?'west':'east',face(f,k*(f.w/2+.16),-7.2,k*pi/2),
      {width:14.4,base:-1.42,skin:true})
    const end=f.model.elevation('court-'+k,face(wing,0,.16),{width:6.62,base:-1.42,skin:true})
    for(const x of [-1.57,1.57])for(const y of [1.47,4.32])light(end,'rear-'+x+'-'+y,x,y,1.47,1.61,2,'square',dress)
    for(const x of [-4.64,0,4.64]){
      light(side,'ground-'+x,x,1.49,1.75,1.77,3,'square',dress)
      light(side,'upper-'+x,x,4.32,1.63,1.43,3,'square',dress)
    }
    stack(wing,0,8.12,-3.08,2,rubble)
  }
  stack(f,-6.21,8.25,-3.81,3,rubble)
  f.box(3.74,3.49,-7.86,1.82,8.11,1.37,rubble)
  f.obstacle(3.74,-7.86,1.82,1.37)
  stack(f,3.74,7.49,-7.86,3,dress)
  f.cyl(0,9.07,-3.8,.16,.31,.96,dress,8)
  f.ball(0,9.66,-3.8,.19,.22,.21,dress)
  const barn=range('standlake/gaunt-barn',[-10253,3244,-10224,3222],6.64,4.06,3.01,rubble,stoneSlates)
  barn.front.door({id:'barn',x:-.51,width:3.27,height:3.61,paired:true,kind:'boarded',paint:boards})
  barn.ends[-1].door({id:'fold',x:.27,width:1.74,height:2.51,paint:boards,kind:'boarded'})
  barn.ends[-1].door({id:'loft',x:0,width:1.2,height:1.65,sill:3.05,paint:boards,kind:'boarded'})
  for(const x of [-12,-6.1,5.95,12])light(barn.front,'vent-'+x,x,2.43,1.18,1.04,3,'fixed')
  carts('standlake/gaunt-lodge',[-10229,3213,-10262,3185],5.23,3.87)
  shed('standlake/gaunt-byre',[-10267,3207,-10261,3196],4.28)
  shed('standlake/gaunt-dove',[-10217,3251,-10234,3232],4.39)
  shed('standlake/gaunt-fold',[-10231,3269,-10215,3258],4.66)
  shed('standlake/gaunt-lane',[-10229,3292,-10236,3303],6.45)
  parcel([[-10321,3259],[-10285,3229],[-10251,3268],[-10287,3296]],lawn)
  parcel([[-10250,3213],[-10238,3229],[-10263,3249],[-10275,3232]],clay)
  gauntGate()
  path([[-10245,3284],[-10249.77,3280.81],[-10254,3275],f.point(5.17,0)],2.41)
  path([[-10289,3307],[-10368,3197],[-10355,3185],[-10307,3243],[-10274,3219]],4.62,clay)
  // POX0200399 shows water despite the later dry moat. A wet bed
  // along its recorded outline, no inferred hydraulic link to the river.
  const moat=[[-10308,3243],[-10287,3227],[-10252,3267],[-10250,3275]]
  for(const [width,colour,height] of [[6.2,'#647345',.41],[3.8,'#5c6957',.08]])
    path(moat,width,{colour,height,priority:7})
  boundary([[-10296,3216],[-10271,3244],[-10264,3251]],1.41)
  gate([-10244,3273],[-10240,3270],-1,true)
  path([[-10242,3278],[-10242,3271],[-10252,3255],[-10237,3241]],3.12,clay)
  belt(s,[[-10290,3287],[-10348,3214],[-10361,3198]],13.2,13.5)
  belt(s,[[-10238,3179],[-10188,3153],[-10176,3154]],11.2,15)
}

export function standlake(s){
  standlakeFields(s)
  standlakeLanes()
  churchEnd(s)
  standlakeHigh(s)
  standlakeMills(s)
  gaunt(s)
  rackEnd(s)
  brighthampton(s,'standlake/golden-balls')
}
