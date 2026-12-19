import {run,face,shell,arch,pi,trim,iron,oak,pane} from '../central/highSouthStone.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {house,barn,boundary} from './ducklington.js'
import {parcel,path,gravel,pasture,clay} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

// OS 25-inch Tower Hill inset, Burwell Farm 284. Narrow east cattle
// court and western ranges on different axes. Dwelling identification,
// roof pitches, stone slate and door arrangements are inferred.
const slab='#827a6c'
function burwell(){
  parcel([[-16733,-2495],[-16641,-2519],[-16591,-2526],[-16576,-2466],
    [-16634,-2463],[-16647,-2489],[-16724,-2476]],gravel)
  house([-16658,-2512,-16640,-2516],6,4.85,2.77,'wsds','ws-w',slab)
  for(const [ends,d,h,r] of [
    [[-16731,-2493,-16702,-2501],3.8,2.68,1.84],
    [[-16689,-2481,-16695,-2506],7.2,4.03,2.83],
    [[-16693,-2500,-16679,-2503],4.6,2.82,2.14],
    [[-16625,-2516,-16621,-2497],7.1,4.15,2.91],
    [[-16634,-2489,-16617,-2492],4.62,2.83,1.93],
    [[-16603,-2468,-16626,-2466],4.4,3.12,1.98],
    [[-16593,-2524,-16588,-2501],5.61,3.22,2.04],
    [[-16591,-2481,-16576,-2479],4.17,2.71,1.69]
  ])barn(ends,d,h,r,slab)
  boundary([[-16730,-2493],[-16726,-2479],[-16691,-2485]])
  boundary([[-16600,-2467],[-16576,-2469],[-16575,-2484]])
  path([[-16614,-2534],[-16606,-2516],[-16600,-2490]],3.4)
  path([[-16669,-2543],[-16673,-2512],[-16675,-2493]],3.1)
}

// Curbridge 104–108, north approach as far as the church close.
// Gaps at the wells and field path. Cottage subdivisions conjectural.
function approach(g){
  house([-17994,-2401,-17975,-2419],4.62,4.16,2.4,'wdwwdwwdw','w-ww-ww-w',slab)
  barn([-17973,-2387,-17968,-2404],5.24,3.15,2.17,slab)
  house([-17955,-2362,-17963,-2390],4.96,4.39,2.46,'wdwwdwwdw','w-ww-ww-w',slab)
  house([-17926,-2304,-17941,-2317],4.42,4.42,2.57,'wdwwdw','w-ww-w')
  house([-17961,-2297,-17944,-2285],5.08,4.63,2.69,'wdwwdww','w-ww-ww',slab)
  barn([-17968,-2297,-17973,-2265],4.61,3.31,2.4,slab)
  barn([-17946,-2260,-17935,-2280],4.91,3.09,2.28,slab)
  house([-17908,-2207,-17915,-2228],5.9,4.4,2.65,'wdwwdw','w-ww-w')
  house([-17872,-2209,-17860,-2232],5.23,4.37,2.35,'wdwwdw','w-ww-w',slab)
  house([-17839,-2194,-17853,-2203],5.72,4.52,2.63,'wwdw','ww-w',slab)
  house([-17840,-2234,-17812,-2253],4.96,4.23,2.31,'wdwwdwwdwwdw','w-ww-ww-ww-w',slab)
  barn([-17792,-2229,-17806,-2247],5.35,3.09,2.2,slab)
  boundary([[-17965,-2300],[-17971,-2294],[-17978,-2261],[-17955,-2259]])
  boundary([[-17917,-2238],[-17906,-2249],[-17884,-2260]])
  path([[-17984,-2361],[-17969,-2388],[-17951,-2445],[-17939,-2546]],1.32,clay)
  for(const [a,b] of [[-17909,-2235],[-17894,-2233],[-17825,-2284],[-17816,-2276],
    [-17600,-2293],[-17587,-2297],[-17596,-2276],[-17622,-2263],[-17635,-2256],[-17608,-2247]])
    broadleaf(g,a,b,5.55+Math.sin(a),true)
}

export function towerFields(g){
  burwell()
  approach(g)
  stJohn()
  villageFarms()
  // The path across 132 and the broken path from Coral Spring to Burwell.
  path([[-18100,-2589],[-17922,-2717],[-17706,-2868],[-17495,-3000],[-17398,-3081]],2.75,clay)
  path([[-17235,-2247],[-17105,-2379],[-16937,-2460],[-16809,-2497],[-16685,-2533]],1.32,clay)
  path([[-17005,-3560],[-16977,-3557]],2.25,clay)
  // Rough grazing symbols on plot 255. Sparse standards along the
  // spring ditch are interpretive, keeping the large arable closes open.
  parcel([[-16792,-3310],[-16605,-2915],[-16774,-2829],[-16842,-2966],
    [-16917,-3087],[-16974,-3049],[-16997,-3116]],pasture)
  parcel([[-17140,-3070],[-17086,-3522],[-17001,-3545],[-16960,-3360],
    [-16994,-3328],[-17091,-3277]],{...pasture,colour:'#90974f'})
  parcel([[-17836,-3181],[-17723,-3301],[-17653,-3237],[-17499,-3008],
    [-17686,-2894]],{...pasture,colour:'#9e9853'})
  for(const [a,b] of [[-18095,-3472],[-18073,-3449],[-18047,-3442],[-18012,-3423],
    [-17986,-3417],[-17972,-3414],[-17902,-3391],[-17740,-3336],[-17527,-3139],
    [-17472,-2930],[-17428,-2834],[-17262,-2298],[-17123,-2397],[-16683,-2432],[-16685,-2389]])
    broadleaf(g,a,b,7.4+1.7*Math.sin(a),true)
}

// Curbridge c.1910. OHCT, Curbridge St John the Baptist (dedicated
// 1906), NHLE 1368232, Nicholson & Corlette. The OS church symbol
// between 105 and Church Row gives only an approximate axis and extent.
// Belfry heights and the lean-to pitches are estimated.
function stJohn(){
  const rubble='#b9ad91',tile='#904d34'
  const nave=run(-17849,-2253,-17840,-2263)
  const north=shell(nave,5.8,4.55,2.98,rubble,tile)
  for(const x of [-4.4,0,4.4])lancet(north,x,1.45,1.05,2.49,1,.81)
  const east=face(nave,nave.w/2+2.29,-.52)
  east.w=4.58
  const back=shell(east,4.79,3.97,2.41,rubble,tile)
  for(const f of [east,back])lancet(f,0,1.11,.86,2.28,1,.69)
  const altar=face(east,2.29,-2.39,pi/2)
  for(const x of [-1.18,0,1.18])lancet(altar,x,1.3,.68,x?2.22:2.83,1,.64)

  const west=face(nave,-nave.w/2,-2.9,-pi/2)
  for(const x of [-1.48,1.48])lancet(west,x,1.31,.71,1.8,1,.28)
  for(const [r,z,c] of [[.99,.1,trim],[.79,.18,pane]])
    west.cyl(0,4.28,z,r,r,.15,c,24,0,pi/2)
  arch(west,0,4.28,1.07,1.12,.23,.15)
  west.box(0,4.28,.28,1.54,.083,.074,iron)
  west.box(0,4.28,.28,.082,1.54,.074,iron)

  const aisle=face(nave,0,2.45)
  aisle.box(0,1.06,-1.23,nave.w,4.02,2.46,rubble)
  aisle.block(0,-1.23,nave.w,2.46)
  aisle.box(0,3.65,-1.23,nave.w+.17,.16,3.02,tile,0,0,.47)
  for(let i=0;i<8;i++){
    const x=-2.1+i*.98
    aisle.box(x,2.18,.048,.67,.67,.15,trim,0,pi/4)
    aisle.box(x,2.18,.133,.51,.51,.085,pane,0,pi/4)
  }
  const porch=face(aisle,-6.19,1.31,-pi/2)
  porch.w=2.62
  shell(porch,3.08,2.69,1.32,rubble,tile)
  const entry=face(aisle,-4.65,2.6)
  entry.box(0,.85,.06,1.54,1.87,.14,oak)
  for(let i=0;i<10;i++){
    const t=(i+.5)/10
    entry.box(0,1.78+.77*t,.06,1.54*Math.sqrt(1-t*t),.083,.14,oak)
  }
  arch(entry,0,1.78,.86,.86,.14,.19)
  for(const k of [-1,1]){
    entry.box(k*.86,.89,.14,.19,1.78,.24,trim)
    entry.box(k*.86,1.78,.15,.32,.16,.32,trim)
  }
  for(const [x,h,w] of [[-3.01,5.08,.83],[5.91,7.93,1.36]]){
    aisle.box(x,h/2-.49,-.27,w,h+.98,w,rubble)
    aisle.box(x,h-.98,-.27,w+.18,.17,w+.18,trim)
    for(let j=0;j<4;j++){
      const f=face(aisle,x,-.27,j*pi/2)
      f.box(0,h-.51,w/2+.01,w*.41,.61,.06,iron)
    }
    aisle.box(x,h,-.27,w+.16,.18,w+.16,trim)
    aisle.cyl(x,h+.7,-.27,.03,w*.84,1.33,tile,4,0,0,pi/4)
  }
  parcel([[-17870,-2256],[-17850,-2278],[-17820,-2252],[-17838,-2237]],pasture)
  boundary([[-17870,-2256],[-17850,-2278],[-17820,-2252]])
  boundary([[-17870,-2256],[-17858,-2248]])
  boundary([[-17855,-2246],[-17839,-2235]])
  path([[-17857,-2245],[-17852,-2248],[-17844,-2251]],1.64)
}

// OS 25-inch 94–96. Manor and Charity Farms flank the fork. Farmhouse
// assignments, stable doors and materials inferred from range depths.
function villageFarms(){
  parcel([[-17605,-2221],[-17584,-2245],[-17544,-2225],[-17568,-2184]],gravel)
  parcel([[-17655,-2165],[-17631,-2196],[-17613,-2180],[-17634,-2150]],gravel)
  house([-17574,-2186,-17564,-2205],7.44,5.04,2.79,'wwdww','wwwww',slab)
  house([-17639,-2162,-17628,-2176],7.5,4.88,2.82,'wwdw','wwww',slab)
  for(const [ends,d,h,r] of [
    [[-17582,-2245,-17546,-2225],4.16,3.27,2.29],
    [[-17553,-2228,-17564,-2207],6.48,3.83,2.54],
    [[-17597,-2228,-17586,-2249],4.71,3.33,1.92],
    [[-17589,-2207,-17574,-2221],5.22,4.23,2.92],
    [[-17602,-2190,-17592,-2201],6.67,3.67,2.66],
    [[-17602,-2207,-17604,-2221],3.04,2.71,1.83],
    [[-17631,-2194,-17614,-2179],4.85,3.23,2.27],
    [[-17633,-2153,-17626,-2162],5.3,3.16,2.1],
    [[-17656,-2165,-17645,-2156],3.91,2.71,1.93]
  ])barn(ends,d,h,r,slab)
  path([[-17585,-2187],[-17584,-2197],[-17566,-2223]],3.41)
  path([[-17613,-2169],[-17623,-2174],[-17635,-2159]],2.92)
  boundary([[-17562,-2180],[-17540,-2166],[-17518,-2213]])
  boundary([[-17602,-2220],[-17611,-2225],[-17632,-2220],[-17648,-2202]])
}
