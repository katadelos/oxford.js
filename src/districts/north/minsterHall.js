import {building} from '../../architecture/building.js'
import {retain} from '../../core/placement.js'
import {tracery,splayedArch,doorway} from './minsterHallCarving.js'
import {site} from '../../core/site.js'
import {face,pi,sides,groundLevel} from '../../architecture/range.js'
import {ranges} from './minsterHallRanges.js'
import {grounds} from './minsterHallGrounds.js'
import {rubble,grey,ashlar,pale,pier,wall,scar,broken,tornEnd,returnWall,order,bay,measured,gable,plaster,head,limestone} from './minsterHallStone.js'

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
  for(const x of [1.13,3.41,7.81,11.9,15.37]){
    if(z<0&&x<2)continue
    for(let j=0;j<3;j++)f.box(x,10.45+j*.144,z,.37+.116*j,.144,.248+.203*j,ashlar)
    f.ball(x,10.394,z,.193,.178,.191,grey)
  }
}
function hall(s,model){
  // Original 50 x 26 ft clear hall, open to the sky. The cross-passage
  // is at the low (east) end. Lost glass and timber screen omitted.
  const n=face(s,0,.16),south=face(s,0,9.24)
  measured(model,'north',n,.62,15.87,10.99,1.13,[
    ['dais-north',1.61,1.26,-1.56,2.324,.45],
    ['screens',14.01,2.03,-1.56,2.33,1.01,true],
    ['cinquefoils',5.13,2.12,7.164,10.045,0,true,
      (f,x,b,w,h)=>tracery(f,x,b,w,h,-.341)],
    ['stripped',9.51,2.11,7.21,10.036,0,true]
  ])
  doorway(n,14.01,1.015,2.33,1.01,1.13)
  for(const x of [5.13,9.51]){
    // The arched rear lips are distinct from the square outer frame.
    head(face(n,0,.401),x,2.119,9.754,.317,.319)
    order(n,x,9.754,1.049,.317,.515,.199,ashlar)
    for(const k of sides)n.box(x+k*1.05,8.453,.521,.168,2.645,.198,ashlar)
    n.box(x,10.108,0,2.458,.146,1.178,grey)
    n.box(x,7.126,.49,2.422,.155,.312,ashlar)
  }
  broken(n,.62,8.18,10.99,u=>11.62-.053*u+.137*Math.sin(2.59*u),1.13)
  broken(n,11.02,15.87,10.99,u=>11.05+.147*(u-11),1.13)
  scar(n,8.18,11.02,11,1.13,3)
  corbels(n,.619)
  sockets(n,.568,[1.03,3.52,7.17,11.56],[4.75,6.51])
  // The aperture from the robbed apartment fireplace ends within
  // the wall. No corresponding hearth on the open-hall side.
  const hearth=face(n,6.199,-.576)
  plaster(hearth,0,.943,-.003,1.652,1.856,'#645444')
  plaster(hearth,.056,1.742,-.004,1.401,.846,'#76614d')
  for(const k of sides){
    tornEnd(hearth,k*.927,1.806,.269,-k)
    for(let j=0;j<6;j++){
      const a=(j+.5)*pi/12
      hearth.box(k*.962*Math.cos(a),1.652+.853*Math.sin(a),-.059,
        .33,.208,.291,j%2?grey:rubble,0,k*a)
    }
  }
  limestone(hearth,0,.039,-.156,1.936,.228,.565,grey)
  hearth.obstacle(0,-.086,1.923,.249)
  dress(n,8.256,3.787,-.568,15.207)
  plaster(n,12.892,6.887,-.598,2.828,5.329,'#b4a088')
  plaster(n,6.717,5.073,-.587,5.219,1.421)
  for(const x of [1.323,3.302,7.295,11.368,14.914]){
    n.box(x,8.889,-.626,.441,.236,.355,ashlar)
    n.box(x,9.064,-.716,.525,.124,.557,grey)
  }

  // South lights: western rear arch and a fragment of the head survive.
  // The other light has lost its head and its outer jamb stones.
  const low=measured(model,'court-east',south,8.576,15.87,7.132,1.148,[
    ['court-entry',14.059,2.05,-1.56,2.301,.469]
  ],1,rubble,11.74)
  low.part('lost-head',{x:10.007-12.223,y:9.416,width:2.155,height:4.57,kind:'breach'})
  // POX0119130: the stair head is to the east of the door at
  // ground level. Its eastern cheek almost meets the first light.
  const stairHead=3.234
  // Keep the first void open all the way to its high arch.
  measured(model,'court-west',south,.62,8.576,9.41,1.148,[
    ['dais-south',1.61,1.26,-1.56,2.324,.45],
    ['stair-landing',stairHead,.917,4.061,6.217,.419,true],
    ['transom-stubs',5.642,2.022,5.47,10.443,.786,true]
  ],1,rubble,11.658)
  pier(face(south,stairHead,-.415),-.467,.467,6.676,.318,4.061,grey)
  // POX0119130: a ragged diagonal from the west corner up to the
  // first light. No continuous level parapet across the dais.
  broken(south,.62,4.631,9.41,u=>9.519+1.131*Math.sqrt(u-.603),1.148)
  pier(south,4.631,6.653,11.658,1.148,11.301)
  pier(south,6.653,8.576,11.658,1.148,9.41)
  pier(south,8.576,8.93,11.628,1.148,7.132)
  pier(south,11.085,15.87,11.74,1.148,7.132)
  scar(south,4.631,8.93,11.656,1.148)
  // F.J. Hall POX0119129 & 130: the eastern light retains its
  // western jamb and a stub of the arch, the western its transom ends.
  const stone=retain(south,'court-light')
  for(const k of sides){
    const a=5.642+k*.997
    stone.box(a,7.939,.521,.184,5.006,.292,ashlar)
    stone.box(a+k*.141,7.961,.616,.116,5.044,.181,grey)
    stone.box(a-k*.107,8.279,.481,.331,.249,.325,grey)
    stone.beam(a,7.924,.555,a-k*.281,8.198,.555,.142,ashlar)
    stone.box(a-k*.157,8.362,.566,.46,.088,.243,pale)
    stone.box(a,10.721,.591,.164,.693,.188,ashlar)
  }
  order(south,5.642,10.443,1.004,.776,.516,.19)
  stone.box(8.909,9.324,.488,.219,4.452,.265,ashlar)
  stone.box(9.066,8.327,.501,.397,.168,.224,grey)
  stone.beam(8.894,10.61,.511,9.099,10.937,.511,.213,ashlar)
  stone.beam(9.099,10.937,.511,9.361,11.112,.511,.19,ashlar)
  tornEnd(south,11.085,4.529,1.148,-1,7.13)
  tornEnd(south,.62,3.206,.926,-1,6.656)
  scar(south,8.93,11.085,7.132,1.148)
  scar(south,11.085,15.87,11.74,1.148)
  // Broken string above the stripped facing. Leave the inner
  // string continuous round the three walls.
  dress(south,5.571,3.34,.621,4.04)
  dress(south,10.612,3.34,.621,4.575)
  dress(south,14.868,3.34,.621,1.958)
  broken(face(south,0,.604),3.281,12.685,2.686,x=>3.164+.158*Math.cos(4.3*x),.117)
  dress(south,8.29,3.34,-.621,15.23)
  dress(south,5.642,5.34,.659,2.54)
  order(south,5.642,10.44,1.053,.876,-.621,.163,pale)
  for(const k of sides){
    south.box(5.642+k*1.073,9.728,.57,.119,1.52,.206,ashlar)
    south.beam(5.642+k*1.034,10.422,.57,5.642+k*.784,10.831,.57,.127,ashlar)
  }
  sockets(south,.583,[3.312,7.817,12.428,15.691],[4.622,6.393,8.517,10.341])
  plaster(south,7.464,1.103,.592,5.679,2.601,'#b4aa96')
  plaster(south,11.084,.876,.592,2.79,1.899,'#b6ac98')
  plaster(south,10.578,2.141,.594,1.179,.607,'#b8ad9b')
  plaster(south,5.041,1.362,.603,1.068,2.819,'#c6bca7')
  plaster(south,9.611,2.244,-.591,5.687,5.813,'#bf9e77')
  plaster(south,7.619,7.041,-.59,1.629,5.678,'#c5a274')
  plaster(south,3.543,3.162,-.59,2.51,7.201)
  corbels(south,-.624)

  const east=returnWall(s,16.459,0)
  const kitchen=measured(model,'kitchen',east,-.399,9.82,11.737,1.179,[
    ['service-arch',4.548,2.236,-1.56,2.335,.89,true],
    ['stair-entry',1.098,.94,-1.56,1.875,.45],
    ['vent-1',2.274,.48,11.003,11.489,0,true],
    ['vent-2',4.655,.481,11.003,11.489,0,true],
    ['vent-3',7.091,.475,11.003,11.489,0,true]
  ],-1,rubble,15.969)
  kitchen.part('high-vent',{kind:'vent',x:.019,y:13.643,width:.492,height:.718})
  gable(east)
  for(const k of sides){
    tornEnd(east,4.548+k*1.128,2.201,1.142,-k)
    // Alternating radial stones of the kitchen arch survive over
    // the torn jambs, with the keystone bed exposed on the east.
    for(let j=0;j<10;j++){
      const a=(j+.5)*pi/20
      east.box(4.548+k*1.26*Math.cos(a),2.335+1.028*Math.sin(a),-.584,
        .302,.146+.024*Math.sin(a),.106,grey,0,k*a)
    }
  }
  east.box(4.71,15.425,0,.716,.917,1.22,grey)
  east.box(4.71,15.904,0,.79,.13,1.291,ashlar)
  for(const z of [-.607,.607]){
    dress(east,4.717,3.347,z,10.219)
    sockets(east,z,[.315,3.145,6.411,8.931],[4.475,6.54,8.411,10.174])
    plaster(east,7.426,1.193,z,2.635,3.745)
    plaster(east,2.513,1.243,z,1.35,3.362)
    if(z>0)order(east,4.548,2.334,1.162,.942,z,.132,ashlar)
  }
  // Dais end. Deliberately unglazed high-level opening into the stair.
  const west=returnWall(s,.054,0)
  measured(model,'dais',west,-.399,9.82,8.633,1.132,[
    ['stair-slit',7.973,.685,4.635,6.269,.388,true]
  ],-1)
  for(const k of sides)tornEnd(west,7.973+k*.36,1.595,1.135,-k,4.802)
  broken(west,-.399,9.82,8.633,v=>10.23+.169*v-.92*Math.sin(v*1.06),1.132)
  dress(west,4.697,4.036,-.6,10.091)
  plaster(east,4.379,6.226,.609,6.477,5.621,'#c09b69')
  plaster(east,7.429,6.917,.614,1.488,4.69,'#bc9663')
  plaster(east,6.328,9.109,.607,1.76,1.467,'#c49c6d')
  plaster(east,2.612,9.162,.607,2.46,1.046,'#c09b69')
  plaster(east,8.702,4.509,.608,.467,1.296,'#bfa17c')
  plaster(west,4.67,1.761,-.581,6.51,4.266,'#bea480')
  plaster(west,4.617,7.008,-.579,4.213,3.116,'#b8915c')
  sockets(west,-.58,[1.34,3.84,6.57],[5.743,7.311])
  upperStair(s,stairHead)
}

function upperStair(s,stairHead){
  // Openings rise one above the next in the north-west corner, on
  // corbelling above the dais. The spiral survives only overhead.
  const f=face(s,.571,.711,pi/4)
  // Faceted top still capped above the third opening, UK Southwest
  // hall-corner. Carry the fillet onto both surviving flanks.
  for(const k of [-1,0,1]){
    const edge=face(f,1.169*Math.sin(k*pi/4),1.169*Math.cos(k*pi/4),k*pi/4)
    pier(edge,-.508,.508,11.583,.363,k?11.343:10.966,ashlar)
    edge.box(0,11.564,.034,1.142,.152,.447,grey)
    edge.box(0,11.662,.048,1.174,.068,.489,ashlar)
  }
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
    head(front,0,.69,top,h,.355)
    for(const k of sides){
      const u=.462*k
      pier(front,u-.117,u+.117,top,.355,sill,ashlar)
    }
    order(front,0,top,.426,h,.116,.161,ashlar)
    order(front,0,top,.426,h,-.082,.211,grey)
    pier(front,-.574,.574,top+h+.333,.355,top+h+.073,grey)
  }
  f.cyl(0,7.404,0,.131,.156,6.089,ashlar,9)
  for(let j=0;j<24;j++){
    const a=j*pi/6
    f.box(.584*Math.sin(a),4.426+.239*j,.584*Math.cos(a),.43,.115,.856,grey,a)
  }
  // The outer half of the other stair is torn off above the door on
  // the south wall, leaving a broken canopy and a narrow spur of wall.
  // The turn is hollow. The opening seen through the outer jamb
  // continues into a recess with a short surviving flight.
  const recess=face(s,stairHead,9.442)
  recess.cyl(-.083,4.709,-.193,.097,.11,1.349,grey,9)
  for(let j=0;j<7;j++){
    const a=j*.453
    recess.box(.277*Math.cos(a),4.089+.175*j,.415-.472*Math.sin(a),
      .551,.196,.418,grey,a)
  }
  const cut=face(s,stairHead,10.186,.093)
  pier(cut,-.953,.961,4.042,.826,3.115,grey)
  // Broken landing over the passage, broadening to carry the newel.
  pier(face(s,0,10.066),.971,2.367,3.963,.641,3.293,grey)
  for(let i=0;i<9;i++){
    const x=.942+i*.369,h=.097*Math.sin(i*5.556)
    cut.box(x-stairHead,3.603+h,.24,.384,.361,.481+h,i%3?grey:rubble,-.063,.116*Math.sin(3.7*i))
  }
  order(cut,0,6.341,.776,.692,.137,.213,ashlar)
  order(cut,0,6.321,.635,.473,.024,.12,pale)
  for(const k of sides){
    cut.box(k*.657,5.174,.064,.136,2.379,.17,ashlar)
    cut.box(k*.581,5.165,.127,.052,2.397,.092,pale)
  }
  broken(cut,-.963,.941,6.963,x=>7.64+.312*Math.sin(x*2.4),.629)
  for(let j=0;j<4;j++)cut.box(.613,7.542+j*.794,-.329,.316,.459,.416,grey)
  head(cut,0,1.438,6.341,.692,.583)
  // Return of a lost arch over the parlour passage. The cant stops
  // against the standing western jamb of the first south window.
  const returnArch=face(s,0,9.827)
  order(returnArch,1.382,5.051,1.257,.973,.041,.202,grey)
  for(const k of sides){
    tornEnd(returnArch,1.382+k*1.257,4.526,.48,k,.564)
    pier(returnArch,1.382+k*1.215-.106,1.382+k*1.215+.106,5.06,.442,-1.02,grey)
  }
  for(let j=0;j<6;j++)cut.box(.796,7.797+j*.437,-.402,.513,.27,.316,
    j%2?grey:ashlar,-.061,0,.128)
  for(const k of sides){
    pier(cut,k*.792-.141,k*.792+.141,6.397,.621,3.923)
    tornEnd(cut,k*.862,2.685,.672,k,3.612)
  }
}

function porch(s,model){
  // The two compartments are the east end of the former chapel range.
  // The two stone seats leave a clear passage between them.
  const port=face(s,0,-6.23)
  const entrance=measured(model,'porch',port,11.603,17.038,4.341,.958,[
    ['outer',14.01,2.39,-1.56,2.28,1.479,true]
  ],-1,grey)
  entrance.part('vaults',{x:.31,y:3.1,width:3.574,height:1.952,depth:5.41,z:-3.63,kind:'vault'})
  doorway(port,14.01,1.195,2.28,1.479,.958,true)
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
  }
  for(const z of [-4.446,-1.731])bay(s,14.01,z,2.236,1.759,1.363,1.61,z<-3)
  for(const z of [-5.728,-3.078,-.465])order(face(s,14.01,z),0,2.23,1.774,1.61,0,.139,pale)
  s.box(14.01,4.088,-3.081,3.69,.412,5.348,grey)
  scar(port,11.606,17.031,4.339,.958,2)
  for(const x of [11.775,16.257])scar(returnWall(s,x,0),-6.248,-.399,4.314,.91)
  // POX0071288 (1900–03), POX0118841: three stripped rectangular
  // openings and, beyond them, the narrow door into the lobby.
  const windows=[3.741,6.732,9.759]
  const lintel=groundLevel(port,1.118,-.473)+1.973
  measured(model,'apartments',port,-.38,11.604,3.618,.948,[
    ['lobby',1.118,.921,-1.56,lintel,.154,true],
    ...windows.map((x,i)=>['splay-'+i,x,1.685,.737,3.033,0,true])
  ],-1)
  port.box(1.118,lintel+.272,-.476,1.329,.24,.116,grey)
  for(const x of windows){
    for(const k of sides){
      const f=face(port,x+k*.944,.692,k*.432)
      f.box(0,1.335,0,.274,2.92,.598,ashlar)
      f.box(-k*.111,1.342,.319,.105,2.946,.105,grey)
      port.box(x+k*.948,1.893,-.459,.231,2.369,.136,ashlar)
    }
    splayedArch(port,x,2.365,1.09,.623,1.004)
    port.box(x,3.124,.683,2.326,.159,.537,grey)
    for(const k of sides)port.box(x+k*1.029,2.906,.687,.214,.506,.571,ashlar)
    dress(port,x,.644,-.486,2.021)
    port.box(x,3.137,-.458,2.166,.218,.149,ashlar)
  }
  broken(port,-.38,11.604,3.618,x=>3.93+.184*Math.sin(2.432*x)+.22*Math.sin(x),.951)
  const screen=returnWall(s,2.478,0)
  measured(model,'screen',screen,-5.758,-.397,3.396,.473,[
    ['north-arch',-4.736,1.093,-1.56,1.928,.642],
    ['south-arch',-1.488,1.203,-1.56,2.072,.633]
  ],-1)
  broken(screen,-5.758,-.397,3.396,z=>3.651+.262*(z+5.25),.473)

  const west=returnWall(s,.061,0)
  wall(west,-5.758,-.397,2.933,.921,[[-2.492,1.23,-1.56,2.082,.698]])
  broken(west,-5.758,-.397,2.933,z=>3.439+.213*(z+5.25),.921)
}

export function minsterHall(g){
  const s=site(0,0,-18564,-4847.2,bearing)
  const model=building(face(s,8.263,9.82),{id:'minster-lovell/hall',width:17.55,
    depth:16.529,eaves:11.737,rise:4.226,wall:rubble,period:1905,
    source:'OS SP3211 134, POX0071288, POX0118841, POX0119129–31, OAU XVIII/3 fig.3',
    inferred:'Extent of ivy, robbed jambs, transom scars and upper stair.'})
  hall(s,model)
  porch(s,model)
  ranges(s,bearing)
  grounds(g,s)
}
