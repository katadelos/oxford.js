import {site} from '../../core/site.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {parcel,oval,gravel,lawn,clay} from '../../landscape/cover.js'
import {hedge} from '../north/duckWest.js'
import {face,run,opening,door,pitch,trim,pi,slate,sides,iron,oak} from '../central/highSouthStone.js'
import {shell,house,outbuilding,belt,boundary,gable,buff,stone,brick,red,lime,tile} from '../east/oldHeadingtonFabric.js'

// Abingdon Town Council, Spring Road Cemetery (1860), Kelly’s Berkshire
// p.19, OBR Gazetteer of Historic Ironwork figs.195–196 (descriptions).
// The OS shows different returns on the two small Decorated chapels.
// Heights from 1 m EA composites. Tracery, hinge patterns and planting
// are reconstructed. Grave markers indicate groups, not named burials.
function chapel(a,b,A,B,d,anglican){
  const f=run(a,b,A,B),h=anglican?5.02:4.7,r=anglican?4.67:4.08
  const rear=shell(f,d,h,r,stone,slate)
  for(const wall of [f,rear]){
    for(const x of [-1.31,1.31,3.59])lancet(wall,x,1.31,1.12,2.96,1,1.01)
    for(const k of sides){
      wall.box(k*(f.w/2-.3),1.81,.18,.59,4.79,.6,buff)
      wall.box(k*(f.w/2-.3),4.3,.18,.67,.19,.71,trim,0,0,.44)
    }
  }
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    lancet(end,0,1.39,3.02,4.96,3,1.73)
    for(const j of sides)end.beam(j*d*.51,h,.131,0,h+r+.21,.131,.23,buff)
    if(anglican&&k===1){
      end.box(0,h+r+.87,.1,.16,1.55,.17,trim)
      end.box(0,h+r+1.16,.1,.97,.18,.17,trim)
    }
  }
  const p=face(f,-3.53,2.06)
  p.box(0,1.34,-1.04,3.09,3.89,2.08,stone)
  p.block(0,-1.04,3.09,2.08)
  pitch(face(p,0,-1.06,pi/2),0,3.28,0,2.21,3.16,1.95,slate,stone)
  lancet(p,0,.05,1.91,3.04,1,.98)
  door(face(p,0,.197),0,1.79,2.07,oak)
  for(const k of sides)for(const y of [.59,1.62]){
    p.box(k*.62,y,.47,.59,.08,.065,iron)
    for(const j of sides)p.beam(k*.45,y,.46,k*.29,y+j*.14,.46,.061,iron)
  }
}

function cemetery(s){
  const edge=[[-2147,9211],[-2150,9219],[-2192,9217],[-2236,9228],[-2260,9244],
    [-2302,9289],[-2354,9293],[-2365,9177],[-2160,9149],[-2138,9157],[-2147,9206]]
  parcel(edge,lawn)
  boundary(edge.slice(1),1.08)
  chapel(-2265.6,9219.7,-2256.3,9218.5,6.89,true)
  chapel(-2207.2,9177,-2197.9,9176.3,7.35,false)
  oval(-2265,9231,6.28,6.24,0,gravel,.62)
  oval(-2205,9186,6.63,6.4,0,gravel,.66)
  const lodge=house(-2156,9208.3,-2148.4,9208.9,8.63,4.54,3.49,stone)
  gable(lodge,0,5.31,4.5,3.26,stone,4.48)
  lancet(lodge,0,4.83,1.52,1.86,2,.56)
  lodge.cyl(0,8.38,.24,.025,.086,1.36,iron,7)
  lodge.ball(0,8.78,.24,.15,.15,.15,iron)
  for(const b of [9210,9217]){
    const p=site(0,0,-2147,b)
    p.box(0,.87,0,.68,2.91,.68,stone)
    p.cyl(0,2.54,0,.16,.58,.54,buff,4,0,0,pi/4)
    p.obstacle(0,0,.68,.68)
  }
  for(const [a,b,n,m] of [[-2344,9185,9,5],[-2337,9216,6,4],[-2336,9243,12,4],
    [-2342,9267,9,5],[-2293,9196,4,5],[-2242,9205,4,3],[-2225,9169,3,7],[-2180,9167,4,3]]){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      if((i*17+j*13+b)%7===0)continue
      const t=site(0,0,a+i*3.07+j*.23,b+j*2.21-i*.34,-.12)
      const h=.81+.23*Math.sin(i*31+j*5+a)
      t.box(0,.04,0,.41,.32,.87,stone)
      if((i+3*j)%5){
        t.box(0,h/2,0,.169,h,.58,buff)
        t.box(0,h,0,.19,.11,.64,stone)
      }else{
        t.box(0,h*.72,0,.14,h*1.4,.14,lime)
        t.box(0,h,0,.14,.14,.75,lime)
      }
    }
  }
  belt(s,[[-2357,9182],[-2291,9173],[-2228,9164]],10.3,14)
  belt(s,[[-2348,9290],[-2311,9287],[-2262,9242]],8.7,12)
  for(const [a,b] of [[-2163,9215],[-2181,9214],[-2198,9214],[-2218,9219],[-2278,9224],
    [-2251,9204],[-2193,9182],[-2170,9184],[-2311,9203],[-2238,9194]])tree(s,a,b,8.52)
}

function springGrove(s){
  // OS Berkshire X.6, 1910. Spring Grove Works (parchment etc.) with
  // fingers of narrow sheds off the main range. Lost roof forms and
  // the spacing of shutters on the drying floors are inferred.
  parcel([[-2444,9247],[-2428,9309],[-2364,9307],[-2369,9240]],gravel)
  const works=run(-2408,9305,-2428,9241)
  shell(works,12.1,6.48,3.14,brick,slate)
  for(let j=-8;j<=8;j++){
    const x=j*3.78
    opening(works,x,4.7,1.86,1.86,3,2)
    if(j%3)opening(works,x,1.64,1.1,1.43,2,2)
    else works.box(x,1.19,.05,2.16,2.64,.16,oak)
  }
  for(const p of [
    [-2420,9255,-2380,9243,6.23],[-2416,9265,-2376,9253,5.14],[-2411,9273,-2377,9264,4.56],
    [-2409,9272,-2396,9279,4.21],[-2400,9296,-2366,9294,9.15],[-2410,9309,-2371,9307,7.11],
    [-2379,9283,-2361,9280,9.44],[-2369,9303,-2348,9301,5.73]
  ])outbuilding(...p,3.32,1.8,red)
  house(-2278,9278,-2269,9286,8.95,5.32,2.41,brick,2)
  house(-2248,9267,-2240,9267,8.9,5.16,2.35,brick,2)
  house(-2229,9253,-2239,9254,9.23,5.42,2.53,red,2)
  house(-2219,9248,-2228,9249,7.9,5.44,2.64,red,2)
  house(-2207,9242,-2217,9243,8.57,5.17,2.36,brick,2)
  outbuilding(-2239,9296,-2246,9297,7.56)
  hedge([[-2254,9255],[-2251,9302],[-2179,9299]],1.33)
  // Allotments and nursery shown north of the cemetery wall.
  for(let j=0;j<20;j++){
    const x=-2304+j*7.99,b=9109-j*.93
    parcel([[x,b],[x+6.8,b-.75],[x+9.8,b+33],[x+3.3,b+34]],j%3?clay:lawn)
    if(j%4===1)outbuilding(x,b+4,x+4.11,b+3.51,2.87,2.13,1.04)
  }
  hedge([[-2310,9059],[-2306,9102],[-2133,9082]],1.22)
  for(const p of [[-2308,9068,-2283,9065,5.02],[-2298,9093,-2279,9091,4.61],[-2148,9114,-2133,9113,5.24]])
    outbuilding(...p,2.68,1.45,brick)
  house(-2130,9110,-2129,9100,9,5.22,2.66,brick)
  belt(s,[[-2450,9241],[-2430,9314],[-2355,9313]],9.61,13.8)
}

function springRoad(){
  house(-2147.5,9354.8,-2138.7,9353.3,10.23,5.32,2.88,red,2)
  house(-2152,9353.5,-2149,9377.9,7.35,5.59,2.65,brick,5)
  house(-2154.7,9377.8,-2148,9377.2,5.2,4.81,2.15,brick)
  // Spring Terrace and the corner group on Cemetery Road.
  house(-2159.3,9261.8,-2157.1,9232.3,8.46,5.75,2.63,red,6)
  house(-2161.8,9296.9,-2159.3,9261.8,9.19,5.54,2.48,brick,7)
  house(-2164.9,9319.7,-2162.5,9298.2,8.47,5.64,2.85,red,4)
  house(-2198.1,9339.7,-2167.5,9338.8,11.32,5.35,2.48,brick,6)
  outbuilding(-2199,9321.5,-2180.6,9321.4,5.86,3.31,1.68,red)
  outbuilding(-2201.6,9306,-2189,9306,6.89,3,1.97)
  for(let i=0;i<6;i++)outbuilding(-2170-i*.81,9258+i*7,-2179-i*.81,9257+i*7,3.3,3.17,1.27,brick)
  // Both terraces on Winterborne Road stop at the nursery track.
  house(-2170.8,9377.4,-2171.1,9365,10.36,5.08,2.41,brick,2)
  house(-2171.6,9394.3,-2170.9,9381.1,8.63,5.34,2.52,brick,3)
  house(-2265.5,9394.1,-2231.9,9393.8,7.85,5.24,2.31,red,6)
  house(-2222.2,9395.8,-2221.8,9381,8.45,5.13,2.39,brick,3)
  house(-2253,9407.7,-2298.1,9407.4,7.51,5.27,2.44,brick,12)
  house(-2210.1,9410.3,-2223.5,9409.9,10.73,5.51,2.52,red,3)
  house(-2228.8,9409.9,-2243.7,9409.4,10.55,5.43,2.72,red,3)
  house(-2172.7,9422.9,-2172.4,9412,9.04,5.34,2.39,brick,2)
  house(-2170.1,9442,-2171.7,9427.4,7.62,5.51,2.32,red,3)
  house(-2169.2,9478.5,-2170,9447.3,8.13,5.55,2.36,brick,6)
  for(const p of [
    [-2211,9373,-2196,9373,6.25],[-2230,9380,-2229,9366,6.36],[-2268,9375,-2268,9362,5.19],
    [-2265,9382,-2237,9382,3.2],[-2295,9447,-2280,9447,5.63],[-2208,9440,-2208,9421,5.21],
    [-2208,9443,-2219,9443,4.61],[-2244,9439,-2229,9439,3.72]
  ])outbuilding(...p,2.64,1.42,red)
}

// Ock Mill, HER MOX8880. OS X.6 distinguishes the corn mill from
// the industrial court at Ock Bridge. Mill ridge from EA. Hoists,
// boarded loft doors, windows and the rear service ranges inferred.
function mills(s){
  parcel([[-2459,9506],[-2396,9489],[-2384,9521],[-2433,9544],[-2450,9532]],gravel)
  const mill=run(-2394,9529.6,-2409.4,9493.4)
  const rear=shell(mill,8.17,7.66,2.91,red,slate)
  for(const f of [mill,rear]){
    for(let i=-4;i<=4;i++)for(let j=0;j<3;j++){
      const x=i*4.09
      if(i===1)f.box(x,j*2.38+1.14,.08,1.67,2.21,.17,oak)
      else opening(f,x,j*2.38+1.49,1.07,1.31,2,2)
    }
    const hood=face(f,4.09,2.11)
    hood.box(0,7.49,-1.06,2.37,2.13,2.14,oak)
    pitch(face(hood,0,-1.06,pi/2),0,8.56,0,2.28,2.49,.99,slate,oak)
    for(const k of sides)hood.beam(k,6.67,-.08,k,4.75,-2,.17,oak)
  }
  house(-2422,9514,-2429,9499,8.72,5.62,2.83,brick,2)
  house(-2438,9506,-2459.4,9514,6.82,5.44,2.66,red,4)
  outbuilding(-2439,9526,-2452,9531,5.29,3.64,2.12)
  outbuilding(-2451,9522,-2459,9525,6,3.14,1.98,red)
  parcel([[-2207,9482],[-2173,9480],[-2164,9539],[-2207,9536]],gravel)
  const court=run(-2170,9527.9,-2174.7,9482)
  shell(court,7.3,6.74,2.77,brick,slate)
  for(let j=-5;j<=5;j++){
    opening(court,j*4.05,4.91,1.45,1.6,3,2)
    if(j%3)opening(court,j*4.05,1.77,1.37,1.51,3,2)
    else court.box(j*4.05,1.22,.11,2.85,2.87,.21,oak)
  }
  house(-2204.8,9535.4,-2171.4,9539.2,9.93,5.54,2.64,red,7)
  for(const p of [[-2201.1,9513.2,-2180.2,9515.9,12.63],[-2201.7,9499,-2185,9499,11.31],
    [-2224,9492,-2204,9494,12],[-2259.1,9493,-2240.4,9495,12.64],[-2283.5,9491.1,-2268.5,9492,11.91]])
    outbuilding(...p,4.27,2.03,brick)
  for(const p of [[-2458,9492,-2447,9488],[-2441,9485,-2435,9483],[-2339,9478,-2328,9485],
    [-2323,9490,-2314,9496],[-2305,9504,-2298,9508]])house(...p,7.18,5.05,2.51,brick)
  outbuilding(-2456,9459,-2438,9453,7.08)
  house(-2428,9461,-2442,9465,7.48,5.34,2.63,red,2)
  outbuilding(-2487,9427,-2475,9423,8.31,3.23,1.85,red)
  hedge([[-2459,9449],[-2402,9431],[-2399,9442]],1.24)
  belt(s,[[-2421,9539],[-2497,9561],[-2543,9576]],10.4,15.6)
}

// Marcham Road isolation hospital. Town Council biography of JGT West,
// 1900 group before the 1916 extensions. The pavilion roof vents,
// verandah construction and spacing of the ward lights are conjectural.
function isolation(s){
  const line=[[-2596,9532],[-2641,9458],[-2559,9426],[-2525,9504],[-2585,9528]]
  parcel(line,lawn)
  hedge(line,1.36)
  for(const p of [[-2605,9494,-2616,9465],[-2576,9456,-2560,9493]]){
    const f=run(...p),rear=shell(f,8.16,4.2,2.77,red,slate)
    for(const wall of [f,rear])for(let i=0;i<8;i++){
      const x=f.w*((i+.5)/8-.5)
      if(i===3||i===4)door(wall,x,1.25,2.64)
      else opening(wall,x,2.09,1.89,2.32,3,2)
    }
    for(const k of sides){
      const x=k*f.w*.27
      f.cyl(x,7.15,-4.08,.51,.51,1.49,trim,8)
      f.cyl(x,7.74,-4.08,.066,.77,.69,slate,8)
    }
    f.box(0,2.96,1.22,9.14,.14,2.61,slate,0,0,.24)
    for(let i=-2;i<=2;i++)f.box(i*2.13,.96,2.39,.114,3.53,.114,iron)
  }
  const lodge=house(-2578,9523,-2551,9511,7.36,5.56,2.38,brick,2)
  gable(lodge,0,6.85,5.56,3.12,red,3.91)
  outbuilding(-2603,9475,-2583,9465,6.72,3.81,2.14,brick)
  outbuilding(-2598,9521,-2603,9508,7.58,3.19,1.87,red)
  belt(s,[[-2634,9463],[-2564,9435],[-2537,9495]],7.84,15)
  hedge([[-2592,9540],[-2679,9570],[-2750,9586],[-2827,9588],[-2904,9577],[-3014,9540],[-3300,9505]],1.21)
  belt(s,[[-2683,9581],[-2756,9599],[-2821,9602],[-2897,9591]],8.7,23)
}

export function abSpring(s){
  springRoad()
  cemetery(s)
  springGrove(s)
  mills(s)
  isolation(s)
}
