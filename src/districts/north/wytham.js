import {broadleaf,tree} from '../../landscape/trees.js'
import {parcel,path,gravel,lawn,pasture} from '../../landscape/cover.js'
import {masonry} from '../../architecture/materials.js'
import {run,face,arch,door,opening,pitch,slate,stack,trim,oak,pi,sides} from '../../architecture/range.js'
import {lancet,westTower,villageSchool} from './wolvercot.js'
import {house,range,inn,barn,boundary,stoneSlate,rubble,lime,thatch,tile,brick} from './wolvercotHouses.js'

// Berkshire OS 25-inch, Wytham east of the woods. c.1910, before the
// university estate. NHLE 1368599 describes the nine bays, 1809–10
// remodelling, third-bay gatehouse and infilling of both courts. EA DSM
// over the house and Earth from SE give the depth and range of ridges.
// Oriel projection, attic glazing and the rear loggia are estimates.
function abbey(){
  const f=range(-3561,-2008,-3579,-2053,8.6,7.24,3.32,rubble,stoneSlate)
  const unit=f.w/9
  const bay=i=>(i-4)*unit
  for(const z of [-12.91,-21.49]){
    masonry(f,0,2.78,z,f.w-.6,8.86,8.61,rubble,0,'ashlar')
    f.block(0,z,f.w-.6,8.61)
    pitch(f,0,7.24,z,f.w-.6,8.6,3.05,z< -14?stoneSlate:slate,rubble)
  }
  const rear=face(f,0,-25.8,pi)
  for(let i=0;i<9;i++){
    const x=bay(i)
    for(const y of [2.06,5.18]){
      if(i!==2){
        const w=i<3?2.64:2.27,n=i===4||i===8?2:3
        opening(f,x,y,w,2.01,n,1)
        for(let j=0;j<n;j++)arch(f,x+w*((j+.5)/n-.5),y+.68,w/(2*n)-.035,.31,.01,.086)
      }
      if(i!==4)opening(rear,-x,y,2.08,1.75,3,1)
    }
    if([0,1,3,5,7].includes(i)){
      const g=face(f,x,.24)
      pitch(face(g,0,-3,pi/2),0,7.3,0,6.48,unit-.29,3.53,stoneSlate,rubble)
      opening(face(g,0,.25),0,8.32,1.18,1.47,2,1)
      for(const k of sides)g.beam(k*unit/2,7.22,.2,0,10.94,.2,.215,trim)
    }else if(i!==2){
      f.box(x,7.48,.08,unit,.62,.57,rubble)
      for(let j=-1;j<=1;j++){
        f.box(x+j*unit/3,8.06,.09,.96,.65,.58,rubble)
        f.box(x+j*unit/3,8.42,.09,1.07,.11,.68,trim)
      }
    }
    if(i%2===0){
      const g=face(f,x,-12)
      masonry(g,0,9,0,1.42,5.94,.91,rubble,0,'ashlar')
      for(const k of sides)g.cyl(k*.43,12.05,0,.37,.37,1.36,trim,8)
      g.box(0,12.72,0,1.78,.21,1.04,trim)
    }
  }
  // Canted garden bay, five lights to a storey. Shallow gallery
  // along the return between the projecting ranges.
  const garden=face(rear,0,2.32)
  masonry(garden,0,2.92,-1.16,4.12,8.61,2.32,rubble,0,'ashlar')
  garden.block(0,-1.16,4.12,2.32)
  for(const y of [2.12,5.19])opening(garden,0,y,3.62,2.15,5,1)
  for(const k of sides){
    const side=face(garden,k*2.06,0,k*pi/3)
    masonry(side,k*1.32,2.89,-.28,2.68,8.65,.57,rubble,0,'ashlar')
    side.block(k*1.32,-.28,2.68,.57)
    for(const y of [2.12,5.19])opening(side,k*1.32,y,1.97,2.17,2,1)
    for(const y of [.42,3.68,7.18])side.box(k*1.32,y,-.22,2.84,.18,.77,trim)
    for(const x of [.4,2.24])side.box(k*x,7.49,-.24,.8,.57,.48,rubble)
  }
  for(const y of [.42,3.68,7.18])garden.box(0,y,-1.16,4.28,.18,2.58,trim)
  for(const x of [-1.42,0,1.42])garden.box(x,7.49,-.16,.73,.57,.47,rubble)
  for(const k of sides){
    const end=face(f,k*f.w/2,-12.9,k*pi/2)
    for(const x of [-8.6,0,8.6])for(const y of [2.09,5.25])opening(end,x,y,2.38,1.93,3,1)
    if(k===-1){
      for(const x of [-12,12]){
        masonry(end,x,2.91,1.49,4.42,8.64,2.98,rubble,0,'ashlar')
        end.block(x,1.49,4.42,2.98)
        pitch(face(end,x,1.25,pi/2),0,7.24,0,3.48,4.43,2.61,stoneSlate,rubble)
        const bay=face(end,x,3)
        for(const y of [2,5.24,8.07])opening(bay,0,y,2.14,y>7?1.14:1.83,3,1)
      }
      const loggia=face(end,0,2.69)
      for(let i=-2;i<=2;i++){
        const x=i*3.89
        arch(loggia,x,2.58,1.79,.89,0,.29)
        masonry(loggia,x,3.73,0,3.91,.62,.48,rubble,0,'ashlar')
        if(i<2){
          masonry(loggia,x+1.945,.99,0,.48,3.5,.49,rubble,0,'ashlar')
          loggia.obstacle(x+1.945,0,.48,.49)
          for(const y of [.22,2.53])loggia.box(x+1.945,y,0,.68,.21,.67,trim)
        }
      }
      loggia.box(0,4.09,-1.24,19.6,.24,3.12,stoneSlate)
    }
  }
  const gate=face(f,bay(2),3.6)
  masonry(gate,0,4.83,-1.79,6,13,3.59,rubble,0,'ashlar')
  gate.block(0,-1.8,6,3.6)
  for(const k of sides){
    for(let i=0;i<6;i++){
      const x=k*(i+.5)*.23
      gate.box(x,1.2,.07,.224,3.21,.17,oak)
      for(const y of [.37,1.18,2.17,2.64])gate.ball(x,y,.169,.032,.034,.035,'#332c26')
    }
    gate.box(k*1.55,1.14,.06,.29,3.33,.36,trim)
    gate.box(k*.68,1.22,.186,.87,.077,.05,'#3f372c')
    gate.ball(k*.23,1.31,.23,.079,.085,.074,'#a98b48')
    for(let i=0;i<3;i++){
      const d=.76-i*.17
      masonry(gate,k*2.42,1.22+i*3.44,d/2,.67,3.46,d,rubble,0,'ashlar')
      gate.box(k*2.42,2.98+i*3.44,d/2,.8,.18,d+.13,trim)
    }
  }
  for(const r of [1.42,1.61])arch(gate,0,2.77,r,.68,.18,.165)
  gate.gable(0,2.71,.064,.14,.65,2.82,oak,pi/2)
  for(const y of [5.17,8.44]){
    gate.box(0,y,.34,3.41,2.63,.77,rubble)
    gate.box(0,y-1.39,.35,3.72,.23,1.14,trim)
    const oriel=face(gate,0,.76)
    opening(oriel,0,y,2.73,2.11,3,1)
    for(const x of [-.91,0,.91]){
      arch(oriel,x,y+.65,.41,.39,.037,.083)
      for(const k of sides)arch(oriel,x+.25*k,y+.69,.14,.17,.04,.065)
    }
    for(const k of sides){
      opening(face(gate,1.71*k,.38,k*pi/2),0,y,.48,2.11,1,1)
      gate.box(k*1.26,y-1.62,.24,.42,.41,.59,trim)
    }
  }
  for(const k of sides){
    const h=k>0?13.42:12.3
    gate.cyl(k*3.25,h/2-1,-.69,1.34,1.34,h+2,rubble,8)
    gate.cyl(k*3.25,h-.18,-.69,1.5,1.51,.32,trim,8)
    for(let i=0;i<8;i++){
      const t=i*pi/4
      gate.box(k*3.25+1.21*Math.sin(t),h+.25,-.69+1.21*Math.cos(t),.54,.57,.37,trim,t)
    }
  }
  for(let i=-2;i<=2;i++)gate.box(i*1.22,11.65,0,.67,.83,.49,trim)
  for(const y of [3.73,7.09,10.96])gate.box(0,y,.14,6.5,.23,.66,trim)
  house(-3588,-2051,-3594,-2064,8.2,2,5.97)
  barn(-3599,-2065,-3604,-2076,6,4.3,slate)
  barn(-3584,-2077,-3597,-2072,6,4.1,slate)
  parcel([[-3612,-2087],[-3571,-2105],[-3530,-2071],[-3537,-1999],[-3590,-1966]],lawn)
  path([[-3551,-2078],[-3554,-2059],[-3552,-2034],f.point(bay(2),3.6)],4)
  boundary([[-3572,-2095],[-3561,-2070],[-3532,-2078]],1.75)
  const piers=run(-3534,-2084,-3532,-2078)
  for(const k of sides){
    masonry(piers,k*2.86,1,0,.91,4.14,.91,rubble,0,'ashlar')
    piers.box(k*2.86,3,0,1.13,.24,1.13,trim)
    piers.ball(k*2.86,3.43,0,.37,.42,.37,trim)
    piers.obstacle(k*2.86,0,.91,.91)
  }
}

// All Saints, rebuilt 1811 with earlier windows and Cumnor stone.
// NHLE 1048274 and 1048275. The two reused gateways, north porch and
// short aisle are distinct on the 25-inch. Tracery and wall heights
// are interpreted. Omit the later Bell windows of 1920 and 1930.
function allSaints(){
  function traceried(g,x,y,h){
    for(const k of sides)lancet(g,x+k*.44,y,.363,h)
    for(const k of [-1,0,1])g.ball(x+k*.28,y+h+.78-Math.abs(k)*.27,.029,.19,.22,.062,'#384448')
    for(const k of sides)g.beam(x+k*.91,y+h,.07,x,y+h+1.41,.07,.17,trim)
  }
  const f=range(-3514,-2050,-3502,-2053.8,7.69,5.88,3.84,rubble,stoneSlate)
  const tower=face(f,-f.w/2-2.57,-3.91)
  westTower(tower,5.14,10.78)
  tower.cyl(1.71,3.17,2.81,1.14,1.18,8.64,rubble,8)
  tower.cyl(1.71,7.55,2.81,1.32,1.32,.19,trim,8)
  tower.obstacle(1.71,2.81,2.28,2.28)
  for(const x of [-4.23,0,4.23]){
    traceried(f,x,1.55,2.31)
    masonry(f,x-1.74,1.31,.29,.55,5.15,.62,rubble)
    f.box(x-1.74,3.96,.28,.67,.18,.81,trim,0,0,.35)
  }
  const chancel=face(f,f.w/2+3.84,-.59)
  masonry(chancel,0,1.97,-3.26,7.68,7.04,6.52,rubble,0,'ashlar')
  chancel.block(0,-3.26,7.68,6.52)
  pitch(chancel,0,5.49,-3.26,7.68,6.52,3.33,stoneSlate,rubble)
  const east=face(chancel,3.84,-3.26,pi/2)
  traceried(east,0,1.44,2.52)
  lancet(east,0,5.98,.32,.9)
  for(const k of sides){
    masonry(east,k*2.88,1.81,.35,.65,5.25,.78,rubble,0,'ashlar')
    east.beam(k*3.29,5.52,.09,0,8.91,.09,.21,trim)
    for(const g of [chancel,face(chancel,0,-6.52,pi)])lancet(g,k*1.72,1.53,.56,2.32)
  }
  // North porch opens towards the gate. The short lean-to stops
  // short of the doorway and has paired lights at either end.
  const aisle=face(f.back,-2.26,2.23)
  masonry(aisle,0,1.23,-1.12,7.82,5.37,2.24,rubble)
  aisle.block(0,-1.12,7.82,2.24)
  aisle.box(0,4.39,-1.12,8.09,.19,2.76,stoneSlate,0,0,.42)
  for(const k of sides)opening(face(aisle,k*3.91,-1.12,k*pi/2),0,2.18,1.15,1.57,2,1)
  traceried(aisle,-1.86,1.03,1.45)
  opening(aisle,1.94,1.92,1.38,1.74,2,1)
  const porch=face(f.back,3.63,3.35)
  for(const k of sides){
    masonry(porch,k*1.29,1.09,-1.67,.65,4.48,3.35,rubble,0,'ashlar')
    porch.block(k*1.29,-1.67,.65,3.35)
    lancet(face(porch,k*1.62,-1.65,k*pi/2),0,1.06,.295,1.26)
  }
  masonry(porch,0,3.05,-1.68,2.13,.57,3.37,rubble,0,'ashlar')
  pitch(face(porch,0,-1.62,pi/2),0,3.33,0,3.55,3.24,1.46,stoneSlate,rubble)
  arch(porch,0,2.1,.99,.68,.06,.19)
  door(f.back,3.63,1.46,2.23,oak)
  for(let i=-3;i<=3;i++)f.back.box(3.63+i*.193,1.15,.26,.035,2.29,.064,oak)
  path([[-3517,-2073],f.point(-3.63,-11.04),f.point(-3.63,-7.69)],1.46)
  function gateway(a,b,A,B,dated){
    const entrance=run(a,b,A,B)
    for(const k of sides){
      masonry(entrance,1.59*k,1,0,.81,4.31,.88,rubble,0,'ashlar')
      entrance.obstacle(k*1.59,0,.81,.88)
      entrance.box(k*1.59,2.05,0,1,.14,1,trim)
    }
    for(const z of [-.42,.42])arch(entrance,0,2.05,1.19,.98,z,.23)
    for(const y of [3.05,3.57])entrance.box(0,y,0,4.35,.14,1.11,trim)
    masonry(entrance,0,3.31,0,4.07,.48,.89,rubble,0,'ashlar')
    if(dated)entrance.sign('A.D. 1570',0,3.3,.46,1.62,.28,rubble,oak)
    else for(let i=-5;i<=5;i++)entrance.box(i*.39,3.74,0,.18,.28,.89,trim)
  }
  gateway(-3514,-2074,-3520,-2072,false)
  gateway(-3522,-2054,-3523,-2059,true)
  boundary([[-3519,-2072.33],[-3525,-2070],[-3523,-2058.5]],1.14)
  boundary([[-3522,-2054.5],[-3517,-2042],[-3478,-2052],[-3486,-2079],[-3515,-2073.67]],1.14)
  for(let i=0;i<8;i++){
    const x=i%4*2.91+.24,z=-12.74-Math.floor(i/4)*2.1
    f.box(x,.3,z,.18,1.35,.58,'#b0a892')
    f.ball(x,.95,z,.11,.19,.29,'#b0a892')
  }
}

// NHLE 1048279. Former farm, cross gable and lateral stack, low
// leaded-casement extension on the right and a smaller bay to the left.
function whiteHart(){
  const f=range(-3415,-2154,-3411.8,-2145.3,7.51,4.97,3.26,rubble,stoneSlate)
  pitch(face(f,-1.5,-2.5,pi/2),0,5.07,0,5.25,5.78,3.51,stoneSlate,rubble)
  opening(f,-1.52,1.32,2.01,1.27,3,2)
  opening(f,-1.52,3.77,1.72,1.27,3,2)
  opening(face(f,-1.52,.14),0,6.01,1.11,.97,2,1)
  door(f,2.2,1.01,2.13)
  stack(f,-3.96,8.05,-3.75,2,brick)
  stack(f,1.21,6.63,-7.29,2,brick)
  inn(f,'WHITE HART',2.66)
  const wing=range(-3411.8,-2145.3,-3408.6,-2136.6,6.69,2.78,2.59)
  for(const x of [-2.33,2.33])opening(wing,x,1.48,1.99,1.18,3,2)
  stack(wing,3.86,5,-3.2,2,brick)
  const end=range(-3416.6,-2158.35,-3415,-2154,5.77,2.49,2.32)
  opening(end,0,1.32,1.89,1.17,3,2)
  barn(-3401,-2151,-3405,-2163,4.3,3.61,slate)
  parcel([[-3438,-2169],[-3418,-2175],[-3392,-2136],[-3428,-2124]],gravel)
}

// Vale of White Horse, Wytham Conservation Area Appraisal (2008),
// pp. 7–10, maps 3 and 6. Overford and Linch farms, Tudor Revival
// school, thatched smallholdings and the square. Unrecorded bay counts,
// hedges, farm doors and yard surfaces interpreted from the OS plan.
export function wytham(g){
  abbey()
  allSaints()
  whiteHart()
  house(-3418,-2127,-3422,-2138,15,1,5.74,rubble)
  house(-3415,-2103,-3420,-2122,10,2,5.46,lime)
  house(-3381,-2119,-3412,-2106,8,3,3.46,rubble,thatch)
  // P.O. on the west side of the lane above the churchyard. Lettering inferred.
  const post=house(-3532,-2102,-3531,-2112,12,1,4.25)
  post.sign('POST OFFICE',0,2.61,.12,3.37,.43,'#782e24','#ecd9b6')
  house(-3487,-2137,-3476,-2120,7.8,2,3.7,lime,thatch)
  house(-3471,-2113,-3457,-2121,7.2,2,4.64)
  house(-3430,-2168,-3442,-2164,6.5,1,4.52)
  house(-3482,-2150,-3500,-2144,5,3,3.07,rubble,thatch)
  const rectory=house(-3495,-2172,-3499,-2192,10,1,5.86,rubble,slate)
  for(const k of sides)pitch(face(rectory,k*6.22,-3.46,pi/2),0,5.8,0,7.27,6.6,3.67,slate,rubble)
  const school=villageSchool(-3440,-2258,-3435,-2245,2)
  for(const x of [-3,3])for(const k of sides){
    school.cyl(x+k*.32,6.94,-7,.31,.31,3.59,rubble,8)
    school.cyl(x+k*.32,8.68,-7,.43,.43,.27,trim,8)
  }
  house(-3462,-2223,-3468,-2244,5.5,2,4.34)
  house(-3419,-2435,-3400,-2433,6.41,2,5.21,brick,tile)
  house(-3468,-2326,-3463,-2313,6.4,1,3.1,rubble,thatch)
  house(-3423,-2288,-3409,-2291,7.6,1,5.46)
  house(-3392,-2277,-3385,-2267,6.53,1,4.98)
  house(-3383,-2237,-3375,-2211,6,3,4.61)
  house(-3301,-2107,-3290,-2097,9.5,1,4.89,lime)
  for(const row of [[-3450,-2288,-3424.7,-2291.6,5.8],[-3454,-2309,-3432,-2314,5.73],[-3432,-2314,-3403,-2320,5.73],
    [-3397,-2309,-3398,-2329,5.2],[-3409,-2293,-3398,-2295,5.1],[-3434,-2331,-3437,-2351,12.7,4.4],
    [-3397,-2365,-3399,-2395,4.35],[-3428,-2193,-3404,-2202,7.2,4.3],[-3404,-2202,-3383,-2210,7.2,4.3],
    [-3380,-2188,-3364,-2194,8.7,4.21],[-3406,-2186,-3399,-2171,4.5],
    [-3536,-2114,-3532,-2140,9.5],[-3513,-2098,-3497,-2111,4.2],
    [-3556,-2086,-3533,-2086,5.8],[-3490,-2087,-3475,-2085,5.73],
    [-3463,-2131,-3458,-2122,4.4],[-3440,-2154,-3437,-2141,3.8],
    [-3286,-2069,-3299,-2085,5.6],[-3278,-2085,-3264,-2068,6.36],
    [-3308,-2051,-3291.1,-2063.9,4.8],[-3289,-2035,-3273,-2047,4.6],
    [-3261,-2064,-3240,-2042,5.3]])barn(...row)
  for(const line of [[[-3466,-2232],[-3455,-2202],[-3448,-2176],[-3480,-2166]],
    [[-3426,-2181],[-3436,-2210]],
    [[-3465,-2309],[-3478,-2342],[-3508,-2397]],[[-3426,-2427],[-3509,-2402]],
    [[-3446,-2260],[-3437,-2231],[-3401,-2253]],[[-3429,-2218],[-3387,-2238]],
    [[-3415,-2178],[-3432,-2211]],[[-3421,-2128],[-3417,-2119],[-3384,-2128]],
    [[-3432,-2145],[-3462,-2135]],[[-3524,-2114],[-3513,-2107],[-3461,-2092]],
    [[-3530,-2143],[-3561,-2170],[-3586,-2192],[-3612,-2224]]])boundary(line,1.19)
  path([[-3442,-2222],[-3432,-2236],[-3437,-2252]],2.8)
  path([[-3445,-2168],[-3469,-2177],[-3500,-2185]],2.7)
  parcel([[-3482,-2076],[-3376,-2114],[-3287,-2027],[-3453,-1991]],pasture)
  for(const [a,b,h] of [[-3456,-2228,10],[-3459,-2267,12],[-3438,-2184,9],[-3370,-2155,11],
    [-3418,-2174,10],[-3469,-2167,13],[-3516,-2157,12],[-3545,-2161,9],[-3450,-2099,9],
    [-3491,-2078,12],[-3520,-2052,10],[-3543,-2060,14],[-3543,-2039,13],[-3530,-2105,11],
    [-3600,-2086,14],[-3617,-2039,12],[-3571,-1987,16],[-3499,-2023,13],[-3450,-2283,8]])
    broadleaf(g,a,b,h,true)
  for(let i=0;i<49;i++)tree(g,-3490+i%7*12+4*Math.sin(i),-2042+Math.floor(i/7)*12+3*Math.cos(i*3),7+i%9)
}
