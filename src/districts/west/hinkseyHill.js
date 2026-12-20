import {boundary} from './isisFields.js'
import * as T from 'three'
import {tree} from '../../landscape/trees.js'
import {face,door,sash,pitch,stack,stone,trim,iron,oak,brick,pi,sides} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'

const tile='#83513e',flag='#837a6b',lime='#bda982',wood='#71553b'
function walls(s,x,z,yaw,w,d,h){
  const f=face(s.level(x,z),x,z,yaw)
  masonry(f,0,h/2-1.35,0,w,h+2.7,d,lime)
  f.block(0,0,w,d)
  f.box(0,h-.08,0,w+.19,.16,d+.19,wood)
  return f
}

// NHLE 1182091, two four-bay rubble barns. The stone slate roof
// returns over the top part of each outer gable. Earth plan centred
// E450104 N204297 and OS 25-inch for the yard before the steel sheds.
function barn(s,x,z,yaw,w,earlier){
  const h=4.32,r=3.64,d=8.3
  const f=walls(s,x,z,yaw,w,d,h),a=w/2+.16,b=d/2+.18
  const vertices=[],ends=[]
  for(const k of sides){
    const l=[-a,h,k*b],u=[a,h,k*b],p=[-a,h+r/2,k*b/2],q=[a,h+r/2,k*b/2]
    const v=[-a+2.15,h+r,0],t=[a-2.15,h+r,0]
    vertices.push(...l,...u,...q,...l,...q,...p,...p,...q,...v,...q,...t,...v)
    const top=[a*k-2.15*k,h+r,0]
    vertices.push(...top,a*k,h+r/2,-b/2,a*k,h+r/2,b/2)
    for(const j of sides)f.beam(...top,a*k,h+r/2,j*b/2,.14,flag)
    const u0=k*w/2
    ends.push(u0,h,-d/2,u0,h,d/2,u0,h+r/2,d/4,
      u0,h,-d/2,u0,h+r/2,d/4,u0,h+r/2,-d/4)
    const front=face(f,0,k*d/2,k===1?0:pi)
    for(const j of sides){
      front.box(j*1.03,1.67,.09,2.04,4.26,.21,oak)
      front.box(j*2.25,1.79,.13,.44,4.23,.44,trim)
      for(const y of [.32,1.73,3.28])front.box(j*1.03,y,.23,2.03,.12,.1,wood)
      front.beam(j*2,3.24,.24,0,.32,.24,.13,wood)
      if(earlier)for(const y of [1.74,3.25])for(let i=0;i<5;i++)
        front.box(j*(3.6+i*1.53),y,.018,.15,.48,.063,iron)
    }
    front.box(0,3.94,.15,5,.28,.37,wood)
  }
  for(const [points,color] of [[vertices,flag],[ends,lime]]){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geo.computeVertexNormals()
    const roof=new T.Mesh(geo,new T.MeshLambertMaterial({color,side:T.DoubleSide}))
    roof.castShadow=roof.receiveShadow=true
    f.add(roof)
  }
  f.box(0,h+r,0,w-3.9,.19,.19,flag)
  const porch=face(f,0,-4.64,pi/2)
  for(const k of sides)masonry(porch,0,1.41,k*2.43,2.54,4.53,.42,lime)
  pitch(porch,0,3.72,0,2.94,5.31,1.91,flag,lime)
}

// NHLE 1368581. T-plan, red tile, paired dormers and eight-pane sashes.
// Reinstate a sash in place of the later French window. Yard elevations
// and the vanished ancillary ranges are inferred from the footprint.
function farmhouse(s){
  const f=walls(s,-917,2232,-.61,19,7.46,6.14)
  pitch(f,0,6.14,0,19,7.46,3.07,tile,lime)
  const g=face(f,0,3.73)
  for(const x of [-7.4,-3.72,.12,3.75,7.39]){
    if(x===.12)door(g,x,1.18,2.44)
    else sash(g,x,1.68,1.22,1.63,2)
    sash(g,x,4.58,1.19,1.55,2)
    for(const y of [2.63,5.49]){
      g.box(x,y,.13,1.69,.21,.32,stone)
      g.box(x,y,.17,.29,.35,.34,trim)
    }
  }
  for(const x of [-3.72,3.75]){
    const p=face(f,x,2.46,pi/2)
    p.box(0,6.78,0,2.16,1.58,1.85,lime)
    pitch(p,0,7.56,0,2.35,2.12,.72,tile,lime)
    sash(face(f,x,3.54),0,6.97,1.12,.93,2)
  }
  for(const x of [-8.76,-1.76,8.77])stack(f,x,8.76,0,3,brick)
  const wing=walls(s,-908,2226,.97,12,7.3,5.93)
  pitch(wing,0,5.93,0,12,7.3,2.8,tile,lime)
  for(const k of sides){
    const p=face(wing,0,k*3.65,k===1?0:pi)
    for(const y of [1.61,4.36])for(const x of [-3,2])sash(p,x,y,1.13,1.47,2)
  }
}
function byre(s,x,z,yaw,w,d){
  const f=walls(s,x,z,yaw,w,d,3.23)
  pitch(f,0,3.23,0,w,d,d*.39,flag,lime)
  const n=Math.round(w/4.13)
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    f.box(u,1.01,d/2+.05,w/n-.42,3.46,.12,oak)
    f.box(u,2.61,d/2+.15,w/n-.48,.34,.12,iron)
    for(const k of sides)f.beam(u+k*1.47,2.25,d/2+.18,u,.08,d/2+.18,.13,wood)
  }
}

function farm(s){
  farmhouse(s)
  barn(s,-902.5,2179.2,.793,28.6,true)
  barn(s,-882.3,2178.7,-.744,24.5,false)
  byre(s,-931,2207,.825,21.3,6.4)
  byre(s,-866,2195,2.371,23,5.4)
  byre(s,-869,2224,-2.21,26,5.8)
  byre(s,-884,2197,.81,11,3.2)
  byre(s,-822,2220,-.41,9,6)
  // Fruit trees in the enclosed strip above the Chilswell footpath.
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    if(i===5&&j===2)continue
    tree(s,-854+12*i+12*j,2241+13*i-10*j,4.6+Math.cos(i+j))
  }
  for(const line of [
    [[-926,2168],[-892,2130],[-842,2179],[-866,2208]],
    [[-928,2227],[-948,2253],[-923,2273],[-900,2244]],
    [[-860,2247],[-778,2339],[-718,2307],[-757,2260],[-839,2216],[-860,2247]],
    [[-878,2233],[-869,2239],[-854,2251]]
  ])boundary(s,line,'hedge')
  boundary(s,[[-946,2211],[-920,2189],[-888,2216],[-858,2183]],'rail')
  for(const [x,z] of [[-942,2218],[-929,2251],[-916,2254],[-903,2242],[-895,2146],[-850,2182]])tree(s,x,z,10.2)
}

// Field corners rather than modern road verges. The scattered orchard
// and copse marks are on the 25-inch sheet. Species are conjectural.
export function hinkseyHill(s){
  farm(s)
  for(const line of [
    [[-130,2112],[-119,2215],[-84,2265]],
    [[-383,1978],[-485,2113],[-597,2248],[-700,2094],[-890,1945]],
    [[-818,2215],[-772,2147],[-684,2085],[-597,2045],[-474,1884],[-317,1664]],
    [[-762,2253],[-696,2350],[-620,2286]],
    [[-612,2280],[-551,2228],[-450,2165],[-387,2270]],
    [[-376,2276],[-341,2320],[-285,2393],[-259,2403]],
    [[-131,2336],[-180,2362],[-211,2370],[-248,2361],[-287,2328],[-326,2258]],
    [[-197,2422],[-139,2485],[-100,2524],[-44,2574],[-21,2559]],
    [[-89,2488],[-70,2477],[-52,2470]],
    [[-218,2417],[-258,2440],[-309,2502],[-371,2541],[-441,2572]],
    [[-368,2531],[-427,2590],[-508,2679],[-604,2755],[-756,2791],[-897,2805]],
    [[-627,2517],[-597,2495]],
    [[-585,2486],[-516,2435],[-489,2406]],
    [[-478,2391],[-453,2363],[-387,2269],[-283,2134],[-130,1922]],
    [[-46,2629],[-76,2651],[-161,2694],[-266,2735],[-382,2762],[-464,2717],[-594,2775]],
    [[-36,2657],[33,2754],[67,2813],[50,2868],[12,2932],[-45,2965],[-126,2989]],
    [[-25,2598],[33,2544],[66,2525]],
    [[79,2532],[154,2512],[217,2534],[275,2536]],
    [[13,2448],[40,2389],[57,2371],[64,2305]],
    [[73,2295],[90,2318],[124,2374],[156,2392],[253,2420]],
    [[-106,1914],[-88,1941],[-36,1996],[23,2070],[66,2096]],
    [[-976,2782],[-1016,2719],[-1057,2738],[-1015,2814],[-976,2782]],
    [[-908,2806],[-1036,2878],[-1141,2949],[-1286,3041]],
    [[-119,3160],[-11,3070],[146,2991],[182,2977]],
    [[205,2961],[298,2941]]
  ])boundary(s,line,'hedge')
  for(const line of [
    [[-210,2090],[-141,2101],[-85,2103],[-21,2127],[23,2155]],
    [[72,2212],[73,2273],[84,2299]],
    [[126,2387],[160,2407],[202,2415],[250,2436]],
    [[-463,2720],[-502,2733],[-607,2784],[-824,2846]]
  ])boundary(s,line,'willows')
  // Chilswell Copse and the edge of Bagley Croft.
  for(const [x,z,n] of [[-991,2886,42],[-1024,2755,30],[184,3102,98],[-97,3026,27]]){
    for(let i=0;i<n;i++){
      const a=1.41*i-7*Math.sin(i*.39)-n*.7,b=19*Math.cos(i*2.4)
      tree(s,x+a+b,z-.73*a+b,8.4+3.1*Math.sin(i*17.9))
    }
  }
}
