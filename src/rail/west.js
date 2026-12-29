import {millTail,eastDrain,tailDrain} from '../survey/cassingtonVale.js'

// GWR c.1912. NLS OS 25-inch SP4810, 4711, 4611–4413 and 4314,
// SP4510–4308 and 4208–3508. Rail head in metres relative to 64 m.
// EA composite DTM at 5 m, interpolated through bridges, disturbed
// cuttings, gravel pits, the A40 and the dismantled Witney formation.
// The station frames also set the axes for the platforms and fittings.
export const yarnton={name:'Yarnton',a:-3511.1,b:-4859.3,h:1.81,angle:.372,side:-1}
export const leigh={name:'South Leigh',a:-11334.7,b:-1690.5,h:8.05,angle:-.357,side:1}
const hand={name:'Handborough',a:-7689,b:-7699,h:12.363,angle:.576,side:-1}
const eyn={name:'Eynsham',a:-8004,b:-2340.5,h:-.247,angle:-.018,side:1}
function axis({a,b,h,angle},x,z=0,grade=0){
  const c=Math.cos(angle),s=Math.sin(angle)
  return [a+c*x-s*z,b+s*x+c*z,h+grade]
}

// West pair of the four parallel running lines over Duke's Cut.
// Oxford Road Junction's connection from the north east is outside
// these passenger routes. The Fairford branch takes the Down road at
// the west end of the platforms, beyond the 1909 power signal box.
const common=[
  [-2132.02,-3917.86,-3.764],[-2187.04,-3997.90,-3.12],
  [-2251.58,-4091.8,-2.42],[-2272.88,-4122.8,-2.27],[-2304.04,-4167.9,-2.02],
  [-2344,-4222,-1.89],[-2392,-4278,-1.77],[-2446,-4329,-1.69],
  [-2506,-4376,-1.62],[-2575,-4421,-1.53],[-2690,-4484,-1.38],
  [-2800,-4539,-1.11],[-2930,-4603,-.59],[-3090,-4679,.03],
  [-3210,-4733,.61],[-3320,-4783,1.11],axis(yarnton,115,0,-.37),
  axis(yarnton,60),axis(yarnton,0),axis(yarnton,-60),axis(yarnton,-93)
]

// Double track along the southern edge of Burleigh Wood. Use the
// actual chords and grades in north/villageStations through the cutting.
const worcester=[
  common.at(-1),axis(yarnton,-170,0,.48),[-3850,-4992,3.62],
  [-4020,-5060,4.62],[-4213,-5140,5.65],[-4370,-5215,6.73],
  [-4510,-5288,7.61],[-4700,-5392,8.39],[-4900,-5505,8.96],
  [-5100,-5620,9.36],[-5360,-5769,9.79],[-5610,-5913,9.74],
  [-5740,-5993,9.97],[-5860,-6075,10.3],[-6010,-6187,10.67],
  [-6160,-6309,10.74],[-6300,-6427,10.06],[-6460,-6558,9.36],
  [-6600,-6691,8.9],[-6720,-6823,8.48],[-6840,-6962,8.1],
  [-6970,-7110,8.39],[-7080,-7229,9.03],[-7152,-7310.5,9.64],
  [-7190,-7352,10.14],[-7235,-7396.6,10.72],[-7267,-7423.7,11.11],
  axis(hand,485,0,-1.0625),axis(hand,60),axis(hand,-35),axis(hand,-395,0,.9)
]

// Branch OS SP4711, north of Oxey Mead, round the south side of
// Cassington, over the Evenlode and past Monk's Wood. No Cassington
// Halt (1936), and no wartime crossing loop opposite Eynsham's office.
const cassington=[
  axis(yarnton,-93,1.83),[-3635,-4901.5,1.78],[-3674,-4906.9,1.69],
  [-3715,-4907.2,1.54],[-3760,-4901,1.34],[-3800,-4891.5,1.07],
  [-3840,-4879,.74],[-3880,-4862,.38],[-3920,-4840,.01],
  [-3960,-4813,-.39],[-4110,-4696,-1.85],[-4250,-4586,-2.92],
  [-4410,-4461,-3.53],[-4640,-4280,-3.48],[-4930,-4053,-3.27],
  [-5180,-3857,-3.2],[-5430,-3661,-3.19],[-5670,-3473,-2.76],
  [-5770,-3389,-2.43],[-5850,-3311,-2.02],[-5879,-3279,-1.98],
  [-5948,-3194,-1.9],[-5966,-3173,-1.9],[-6040,-3082,-2.01],
  [-6115,-3001,-2.15],[-6210,-2915,-2.23],[-6231,-2898,-2.23],
  [-6320,-2834,-2.33],[-6420,-2775,-2.34],[-6520,-2727,-2.32],
  [-6640,-2679,-2.24],[-6870,-2589,-1.93],[-7050,-2513,-1.53],
  [-7200,-2462,-1.16],[-7350,-2420,-.83],[-7409,-2405,-.68],
  [-7448,-2396,-.59],[-7530,-2378,-.46],[-7600,-2361,-.33],[-7665,-2349,-.28]
]
const eynsham=[axis(eyn,290),axis(eyn,-110),axis(eyn,-360,0,.875)]
const southLeigh=[
  [-8540,-2329,1.31],[-8680,-2321,2.25],[-8800,-2307,3.12],
  [-8950,-2282,4.06],[-9240,-2230,4.62],[-9540,-2176,4.93],
  [-9840,-2121,5.42],[-9990,-2091,6.01],[-10140,-2058,6.94],
  [-10260,-2028,7.54],[-10400,-1989,7.15],[-10590,-1930,6.71],
  [-10890,-1838,6.57],[-11070,-1782,6.99],axis(leigh,135,0,-.41),
  axis(leigh,69),axis(leigh,0),axis(leigh,-57),axis(leigh,-97,0,.31),axis(leigh,-156,2.2,.76),
  [-11600,-1579,9.85],[-11710,-1536,10.96],[-11830,-1502,11.85],
  [-11950,-1479,11.78],[-12080,-1466,11.39],[-12200,-1463,11.08],
  [-12310,-1467,10.85],[-12480,-1487,10.63],[-12600,-1499,10.55],
  [-12720,-1505,10.32],[-13050,-1503,10.64],[-13350,-1500,11.66],
  [-13480,-1499,12.24],[-13580,-1511,12.81],[-13680,-1536,13.22],
  [-13780,-1574,13.51],[-13880,-1626,13.62],[-14090,-1753,13.84],
  [-14320,-1891,14.17],[-14560,-2041,14.68]
]
// Chords in north/witneyStation, including the Down side of the
// passing loop. Rail centre is displaced 1.94 m south at the platform.
const witney=[
  [-14735,-2150],[-14875,-2237],[-14967,-2287],[-15030,-2315],
  [-15077,-2333],[-15125,-2348],[-15184,-2358],[-15284,-2370],
  [-15319,-2372.06],[-15415,-2383.06],[-15465,-2388.76],[-15512,-2393],[-15605,-2395]
].map(([a,b])=>[a,b,15.053+Math.max(0,-a-15500)*.0014])
// The three intermediate knots of the other platform road in witneyStation.
export const witneyLoop=witney.slice(-6,-1).map(([a,b,h],i)=>[a,b-(i>0&&i<4?3.88:0),h])
// OS 25-inch, Curbridge 298–304, MP by 41 and Tower Hill 294.
// Keep the station builder's chords on the illustrated branch west
// of the loop, beyond the end of the scheduled Witney service.
export const witneyWest=[[-16300,-2228],[-16180,-2279],[-16058,-2320],[-15928,-2357],
  [-15810,-2379],[-15680,-2392],[-15605,-2395]]
export const curbridgeBranch=[[-18100,-908],[-18000,-975],[-17911,-1038],[-17800,-1107],
  [-17700,-1172],[-17600,-1237],[-17500,-1312],[-17400,-1391],[-17300,-1482],
  [-17200,-1578],[-17100,-1668],[-17037,-1721],[-17000,-1751],[-16896,-1833],
  [-16800,-1905],[-16700,-1976],[-16600,-2043],[-16500,-2107],[-16400,-2168],witneyWest[0]]
const branch=[...cassington,...eynsham,...southLeigh,...witney]
const end=branch.length-1
export const westernLines=[
  {points:common,tracks:2,decks:[[2,3]],stops:[yarnton]},
  {points:worcester,tracks:2,decks:[[23,24],[25,26]],built:[[27,30]],stops:[hand]},
  {points:branch,tracks:1,decks:[[19,20],[21,22],[25,26],[35,36]],
    built:[[cassington.length,cassington.length+eynsham.length-1],[end-witney.length+1,end]],
    stops:[eyn,leigh,{name:'Witney',a:-15367,b:-2377.56,side:-1}]}
]

// Waterways intersecting the alignment, OS SP4409–4308.
// Join the pool at Eynsham Mill. Falls below the
// mill and the width of the former Cassington Cut are approximate.
export function westWaters(add){
  const river=b=>-2.386-(b+4090)*.00163
  add(tailDrain,3.9,river)
  add(eastDrain,3.1,river)
  add([...millTail,[-6207,-3615],[-6216,-3558],
    [-6211,-3505],[-6195,-3458],[-6174,-3434,7],[-6154,-3422,6],[-6144.3,-3415.4,4],
    [-6132,-3408,5],[-6102,-3382,10],[-6061,-3336],[-5992,-3317],[-5926,-3314],[-5864,-3294],
    [-5781,-3254],[-5700,-3250],[-5620,-3288],[-5507,-3304],[-5367,-3340]],12,river)
  add([[-6810,-3974],[-6812,-3958],[-6818,-3896],[-6752,-3810],[-6744,-3660],[-6614,-3560],
    [-6578,-3493],[-6494,-3370],[-6381,-3122],[-6327,-3066],[-6288,-3010],
    [-6220,-2906],[-6253,-2841],[-6254,-2808],[-6294,-2732],[-6261,-2689],
    [-6196,-2691],[-6120,-2635],[-6079,-2543],[-5994,-2493],[-5960,-2425]],6,river)
  // SP4410, Cassington Wharf. The cut ends against the wharf yard,
  // south of the road. The mill occupies the narrow sluiced channel.
  add([[-6372,-3584],[-6244,-3455],[-5957,-3184],[-5581,-2825]],9,()=>-4.86)
  add([[-7462,-2406],[-7453,-2402],[-7431,-2407],[-7426,-2404],[-7424,-2395],
    [-7400,-2389],[-7379,-2382],[-7341,-2368],[-7320,-2359],[-7292,-2323],
    [-7297,-2293],[-7275,-2290],[-7240,-2269],[-7212,-2249],[-7204,-2247],
    [-7184,-2250],[-7178,-2263],[-7163,-2271],[-7150,-2290]],4,()=>-2.48)
}
