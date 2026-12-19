import {site} from '../../core/site.js'
import {face,pi,sides} from '../central/highSouthStone.js'
import {ranges} from './minsterHallRanges.js'
import {grounds} from './minsterHallGrounds.js'
import {rubble,grey,ashlar,pale,pier,wall,scar,broken,tornEnd,returnWall,order,bay,tracery,quatrefoil,plaster} from './minsterHallStone.js'

// Minster Lovell Hall, c.1905. NLS OS 25-inch SP3211 plot 134,
// EA 1 m DSM minus DTM E432280–432620 N211200–211550. Fit the local
// frame to the hall, east gable and stair turret, not to the displaced
// OS watercourse. English Heritage, Minster Lovell Hall: History,
// photographs from the court and west meadow. Compare Geograph 1630370.
// NHLE 1053431 and 1015321, Anthony Emery,
// Greater Medieval Houses III, 2006, pp.118–121, fig.24.
// The house was quarried from 1747. Avoid exposing the earlier manor
// foundations revealed in 1937–39. Missing profiles, old scar heights,
// plaster and cobble pattern are interpretations. Compare Kelly's
// Directory 1891, Minster Lovell (Oxford History transcription), for
// the dismantled east wing and the low wall beside the tower. UK
// Southwest, Minster Lovell photographs, 14 Feb 2020, for the upper
// newel, west end, east arch, chapel and south stair.
const bearing=-.336

// Spalls, surviving plaster, putlog sockets and sloping weatherings.
function dress(f,x,y,z,n){
  f.box(x,y,z,n,.151,.247,ashlar)
  f.box(x,y+.139,z,n+.042,.131,.34,pale,0,0,z<0?-.29:.29)
}
function sockets(f,z,xs,ys){
  for(const x of xs)for(const y of ys){
    f.box(x,y,z,.168,.167,.032,'#524a3b')
    f.box(x,y+.097,z,.301,.058,.079,grey)
  }
}
function corbels(f,z){
  for(const x of [1.13,4.11,7.81,11.9,15.37]){
    for(let j=0;j<3;j++)f.box(x,10.45+j*.144,z,.37+.116*j,.144,.248+.203*j,ashlar)
    f.ball(x,10.394,z,.193,.178,.191,grey)
  }
}
function hall(s){
  // Original 50 x 26 ft clear hall, open to the sky. The cross-passage
  // is at the low (east) end. Lost glass and timber screen omitted.
  const n=face(s,0,.16),south=face(s,0,9.24)
  wall(n,.62,15.87,10.99,1.13,[
    [1.61,1.26,-1.56,2.324,.45],[14.01,2.03,-1.56,2.33,1.01],
    [5.13,2.12,7.164,9.68,.691],[9.51,2.11,7.21,10.036,0]
  ])
  broken(n,.62,8.18,10.99,u=>11.62-.053*u+.137*Math.sin(2.59*u),1.13)
  broken(n,11.02,15.87,10.99,u=>11.05+.147*(u-11),1.13)
  tracery(n,5.13,7.164,2.12,2.495,.081,1)
  scar(n,8.18,11.02,11,1.13,3)
  corbels(n,.619)
  sockets(n,.568,[1.03,3.52,7.17,11.56],[4.75,6.51])
  // The apartment hearth backs onto the hall's north wall. The hall
  // itself had an open hearth, never a wall fireplace.
  n.box(6.199,1.003,-.577,1.574,2.18,.041,'#625848')
  for(const k of sides)n.box(6.199+k*.822,.876,-.684,.267,2.123,.317,ashlar)
  dress(n,6.199,1.98,-.737,2.104)
  for(let i=0;i<5;i++)n.box(6.16,2.276+i*.208,-.628,1.93-i*.273,.2,.171,grey)

  // South lights: western rear arch and a fragment of the head survive.
  // The other light has lost its head and its outer jamb stones.
  wall(south,8.576,15.87,7.132,1.148,[[14.059,2.05,-1.56,2.301,.73]])
  // Keep the first void open all the way to its high arch.
  wall(south,.62,8.576,11.658,1.148,[
    [1.61,1.26,-1.56,2.324,.45],[5.642,2.022,5.47,10.443,.786]
  ])
  pier(south,8.576,8.93,11.628,1.148,7.132)
  pier(south,11.085,15.87,11.74,1.148,7.132)
  scar(south,.62,8.93,11.656,1.148)
  scar(south,8.93,11.085,7.132,1.148)
  scar(south,11.085,15.87,11.74,1.148)
  dress(south,8.29,3.34,.621,15.23)
  dress(south,8.29,3.34,-.621,15.23)
  dress(south,5.642,5.34,.659,2.54)
  order(south,5.642,10.44,1.053,.876,-.621,.163,pale)
  for(const k of sides){
    south.box(5.642+k*1.073,9.728,.57,.119,1.52,.206,ashlar)
    south.beam(5.642+k*1.034,10.422,.57,5.642+k*.784,10.831,.57,.127,ashlar)
  }
  sockets(south,.583,[3.312,7.817,12.428,15.691],[4.622,6.393,8.517,10.341])
  plaster(south,8.476,1.226,.592,7.851,3.627,'#b4aa96')
  plaster(south,5.041,1.362,.603,1.068,2.819,'#c6bca7')
  plaster(south,9.611,2.244,-.591,5.687,5.813,'#bf9e77')
  plaster(south,7.619,7.041,-.59,1.629,5.678,'#c5a274')
  plaster(south,3.543,3.162,-.59,2.51,7.201)
  corbels(south,-.624)

  const east=returnWall(s,16.459,0)
  wall(east,-.399,9.82,11.737,1.179,[
    [4.548,2.236,-1.56,2.335,.89],[1.098,.94,-1.56,1.875,.45],
    [2.274,.48,11.003,11.489,0],[4.655,.481,11.003,11.489,0],[7.091,.475,11.003,11.489,0]
  ])
  // The standing triangular gable. Twin mouldings run up its weathered
  // edges, with a short chimney stump at the ridge.
  east.gable(4.71,11.737,0,1.179,3.871,10.222,rubble,pi/2)
  for(const k of sides){
    east.beam(4.71,15.612,0,4.71+k*5.147,11.719,0,.182,ashlar)
    for(let i=0;i<5;i++)east.box(4.71,11.834+i*.339,k*.599,8.93-i*.94,.078,.084,grey)
  }
  east.box(4.71,15.425,0,.716,.917,1.22,grey)
  east.box(4.71,15.904,0,.79,.13,1.291,ashlar)
  for(const z of [-.607,.607]){
    dress(east,4.717,3.347,z,10.219)
    sockets(east,z,[.315,3.145,6.411,8.931],[4.475,6.54,8.411,10.174])
    plaster(east,7.426,1.193,z,2.635,3.745)
    plaster(east,2.513,1.243,z,1.35,3.362)
    order(east,4.548,2.334,1.381,1.176,z,.182,ashlar)
  }
  // Dais end. Deliberately unglazed high-level opening into the stair.
  const west=returnWall(s,.054,0)
  wall(west,-.399,9.82,8.633,1.132,[[7.973,1.113,4.635,6.269,.471]])
  broken(west,-.399,9.82,8.633,v=>10.23+.169*v-.92*Math.sin(v*1.06),1.132)
  dress(west,4.697,4.036,-.6,10.091)
  plaster(east,4.713,6.855,.609,7.134,5.991,'#c09b69')
  plaster(west,4.67,1.761,-.581,6.51,4.266,'#bea480')
  plaster(west,4.617,7.008,-.579,4.213,3.116,'#b8915c')
  sockets(west,-.58,[1.34,3.84,6.57],[5.743,7.311])
  upperStair(s)
}

function upperStair(s){
  // Openings rise one above the next in the north-west corner, on
  // corbelling above the dais. The spiral survives only overhead.
  const f=face(s,.571,.711,pi/4)
  for(let i=0;i<6;i++){
    const r=.226+i*.211
    f.cyl(0,3.072+i*.215,0,r+.185,r,.223,i%2?grey:rubble,8,0,0,pi/8)
  }
  f.cyl(0,4.321,0,1.516,1.404,.212,ashlar,8,0,0,pi/8)
  const front=face(f,0,1.182)
  for(const k of sides){
    const flank=face(f,.819*k,.819,k*pi/4)
    pier(flank,-.514,.514,11.452,.338,4.361,grey)
    broken(flank,-.514,.514,11.452,u=>11.676+.37*k*u,.338)
  }
  for(const [sill,top,h] of [[4.381,6.38,.267],[6.887,8.701,.28],[9.294,10.569,.352]]){
    for(const k of sides){
      const u=.462*k
      pier(front,u-.117,u+.117,top,.355,sill,ashlar)
    }
    order(front,0,top,.426,h,.116,.161,ashlar)
    order(front,0,top,.426,h,-.082,.211,grey)
    pier(front,-.574,.574,top+h+.229,.355,top+h-.024,grey)
  }
  for(let j=0;j<24;j++){
    const a=j*pi/6
    f.box(.584*Math.sin(a),4.426+.239*j,.584*Math.cos(a),.43,.115,.856,grey,a)
  }
  // The outer half of the other stair is torn off above the door on
  // the south wall, leaving a broken canopy and a narrow spur of wall.
  const cut=face(s,1.519,10.01)
  pier(cut,-.932,.961,4.042,.792,3.115,grey)
  order(cut,0,6.341,.776,.692,.137,.213,ashlar)
  for(const k of sides){
    pier(cut,k*.792-.141,k*.792+.141,6.397,.621,3.923)
    tornEnd(cut,k*.862,2.685,.672,k,3.612)
  }
}

function porch(s){
  // The two compartments are the east end of the former chapel range.
  // Set the stone seats outside the clear 2.7 m centre passage.
  const port=face(s,0,-6.23)
  wall(port,11.603,17.038,4.341,.958,[[14.01,2.39,-1.56,2.28,1.479]],grey)
  for(const k of sides){
    const x=14.01+k*1.787
    const flank=returnWall(s,x+k*.457,0)
    const z=k<0?-.489:.489
    wall(flank,-5.751,-.397,4.311,.914,[],grey)
    flank.box(-3.04,.185,z,5.211,.81,.665,rubble)
    flank.box(-3.04,.633,z,5.229,.142,.748,ashlar)
    flank.obstacle(-3.04,z,5.218,.748)
    for(const v of [-5.554,-3.079,-.646]){
      flank.cyl(v,1.439,z,.11,.117,1.517,ashlar,10)
      flank.box(v,2.227,z,.344,.156,.386,pale)
      flank.cyl(v,2.076,z,.184,.121,.151,ashlar,8)
    }
    for(let j=0;j<3;j++)port.cyl(14.01+k*(1.284+j*.094),.932,-.547,.076,.076,2.739,j===1?pale:ashlar,10)
    port.box(14.01+k*1.346,2.265,-.568,.52,.143,.331,pale)
  }
  for(let j=0;j<3;j++)order(port,14.01,2.275,1.273+j*.089,1.556+j*.094,-.563,.112,j===1?pale:ashlar)
  for(const z of [-4.446,-1.731])bay(s,14.01,z,2.236,1.759,1.363,1.61)
  for(const z of [-5.728,-3.078,-.465])order(face(s,14.01,z),0,2.23,1.774,1.61,0,.139,pale)
  s.box(14.01,4.088,-3.081,3.69,.412,5.348,grey)
  scar(port,11.606,17.031,4.339,.958,2)
  for(const x of [11.775,16.257])scar(returnWall(s,x,0),-6.248,-.399,4.314,.91)
  // Three deeply splayed north windows, open at their missing outer heads.
  wall(port,1.51,11.604,3.618,.948,[
    [3.741,1.632,.725,2.568,.566],[6.732,1.632,.725,2.568,.566],[9.759,1.632,.725,2.568,.566]
  ])
  for(const x of [3.741,6.732,9.759]){
    for(const k of sides){
      quatrefoil(port,x+k*.713,3.062,.576,.184)
      port.box(x+k*1.066,1.364,.623,.218,2.3,.569,ashlar,-k*.382)
    }
    dress(port,x,.645,.553,2.046)
  }
  broken(port,1.51,11.604,3.618,x=>3.772+.316*Math.sin(2.432*x)+.366*Math.sin(x),.951)
  const screen=returnWall(s,.061,0)
  wall(screen,-5.328,-.397,3.396,.921,[[-2.492,1.23,-1.56,2.082,.698]])
  broken(screen,-5.328,-.397,3.396,z=>3.651+.272*(z+5.25),.921)
  tornEnd(screen,-5.328,3.556,.921,-1)
}

export function minsterHall(g){
  const s=site(0,0,-18564,-4847.2,bearing)
  hall(s)
  porch(s)
  ranges(s,bearing)
  grounds(g,s)
}
