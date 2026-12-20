import {placed} from '../../core/placement.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {tree} from '../../landscape/trees.js'
import {grid} from '../../survey/southRoads.js'
import {cutting} from '../../survey/headingtonSurvey.js'
import {masonry} from '../../architecture/materials.js'
import {face,pitch,pediment,stack,sash,arch,door,stone,trim,brick,iron,slate,pi,sides,cream} from '../../architecture/range.js'

const clamp=t=>Math.max(0,Math.min(1,t))
const profile=cutting.slice(1).map(([A,B,H,K],i)=>{
  const [a,b,h,k]=cutting[i],w=Math.hypot(A-a,B-b)
  return {a,b,h,k,w,c:(A-a)/w,t:(b-B)/w,rise:H-h,walk:K-k}
})
function section(x,z){
  let best=Infinity,point
  for(const {a,b,h,k,w,c,t,rise,walk} of profile){
    const u=(x-a)*c-(z-b)*t,v=(x-a)*t+(z-b)*c,f=clamp(u/w)
    const d=(u-w*f)**2+v*v
    if(d<best){
      best=d
      point=[v,h+rise*f,k+walk*f]
    }
  }
  return point
}
export function gradeHeadington(){
  gradeTerrain(2070,-90,2460,150,(x,z,y)=>{
    const [a,b]=grid(x,z)
    // Only the NW covered tank is present in the 1898 reservoir plan.
    const u=(a-2377)*.82-(b-8)*.572,v=(a-2377)*.572+(b-8)*.82
    if(v>25)y+=clamp(Math.min((v-25)/8,(85-v)/10,(26-Math.abs(u))/6))*(35.35-y)
    if(a<2090||a>2397)return y
    const [l,h,k]=section(a,b)
    const target=h+(k-h-.26)*clamp((-l-6)/6)
    return y+(target-y)*clamp(Math.min((a-2090)/14,(2397-a)/12,l<0?(16+l)/4:(12-l)/6))
  })
}
export function headingtonDeck(a,b){
  if(a<2084||a>2381||b< -60||b>123)return null
  const [v,,k]=section(a,b)
  return v< -7&&v> -12?k+.055:null
}

// Headington History, Raised Footpath, two telegraph-pole photographs.
// The northern walk passes through the narrow span of Morrell's bridge.
function climb(s){
  const base=s.level(2260,29),fixed=placed(base,0,0,0,-base.height)
  let previous
  for(const {a,b,h,k,w,c,t,walk} of profile.slice(0,-1)){
    const f=placed(fixed,a,b,Math.atan2(t,c),k),slope=Math.atan2(walk,w)
    const length=Math.hypot(w,walk)
    f.box(w/2,walk/2-.12,-9.55,length+.36,.31,5.16,'#b7a68a',0,slope)
    f.box(w/2,walk/2-2.55,-7.19,length+.26,5.06,.5,stone,0,slope)
    f.box(w/2,walk/2+.04,-7.19,length+.3,.19,.64,trim,0,slope)
    f.obstacle(w/2,-7.19,w,.24)
    const n=Math.ceil(w/2.25)
    for(let j=0;j<n;j++)f.box(w*j/n,walk*j/n+.58,-7.17,.079,1.12,.079,iron)
    for(const y of [.53,1.12])f.beam(0,y,-7.17,w,y+walk,-7.17,.069,iron)
    const g=face(s,a,b,Math.atan2(t,c))
    g.box(w/2,.63,7.85,w+.25,2.26,.48,'#ab795b')
    g.box(w/2,1.8,7.85,w+.28,.14,.59,trim)
    g.obstacle(w/2,7.85,w,.48)
    for(let j=0;j<4;j++)g.box(w*j/4,.98,7.85,.62,2.08,.64,brick)
    if(Math.abs(a-2260)<12)continue
    const x=a+t*5.35,z=b+c*5.35,y=h+8.4
    const pole=placed(fixed,x,z,Math.atan2(t,c),y)
    pole.cyl(0,-4.46,0,.088,.15,9.6,'#584638',8)
    for(const dy of [0,-.52,-1.04]){
      pole.box(0,dy,0,.124,.11,2.17,'#594532')
      for(const j of sides)pole.cyl(0,dy+.14,j*.88,.06,.087,.21,cream,7)
    }
    if(previous){
      const [X,Y,Z]=previous
      for(const dy of [.22,-.82]){
        const m=(x+X)/2,n=(z+Z)/2,q=(y+Y)/2+dy-.44
        fixed.beam(x,y+dy,z,m,q,n,.03,iron)
        fixed.beam(m,q,n,X,Y+dy,Z,.03,iron)
      }
    }
    previous=[x,y,z]
  }
}
export function headington(s){
  climb(s)
  summit(s)
  warneford(s)
  parkland(s)
}

// Ranges measured on the OS 25-inch plan. Domestic elevations without
// surviving photographs use inferred bay counts, stacks and rear doors.
function range(s,a,b,yaw,w,d,h,r,c=stone,levels=2,bays=Math.max(2,Math.round(w/3.1))){
  const f=face(s.level(a,b),a,b,yaw)
  masonry(f,0,h/2-1,0,w,h+2,d,c,0,c===brick?'brick':'ashlar')
  f.block(0,0,w,d)
  f.box(0,h-.09,0,w+.36,.22,d+.38,trim)
  pitch(f,0,h,0,w,d,r,c===brick?'#80493b':slate,c)
  if(!levels){
    const g=face(f,0,d/2)
    for(const k of sides){
      g.box(k*.89,1.21,.087,1.76,2.93,.17,'#513e2d')
      g.beam(k*1.68,2.48,.2,0,.14,.2,.12,'#806445')
    }
    g.box(0,2.72,.092,3.86,.21,.26,trim)
    return f
  }
  for(const side of sides){
    const p=face(f,0,side*d/2,side===1?0:pi)
    for(let i=0;i<bays;i++){
      const x=w*((i+.5)/bays-.5)
      for(let j=0;j<levels;j++){
        if(!j&&i===Math.floor(bays/2))door(p,x)
        else sash(p,x,(j+.53)*h/levels,Math.min(1.36,w/bays*.45),Math.min(1.88,h/levels*.51))
      }
    }
    if(w>7)stack(f,side*(w/2-1.12),h+r-.36,0,levels+1,brick)
  }
  return f
}
function boundary(s,points,h=1.3,wall=false){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i]
    const f=face(s,x,z,Math.atan2(z-b,a-x)),w=Math.hypot(a-x,b-z)
    if(wall){
      masonry(f,w/2,h/2-.32,0,w,h+.64,.38,stone)
      f.box(w/2,h,0,w+.08,.13,.46,trim)
    }else{
      const n=Math.ceil(w/3)
      for(let j=0;j<n;j++)f.box(w*j/n,h/2,0,.11,h+.2,.11,'#57412c')
      for(const y of [.42,.91])f.box(w/2,y*h,0,w,.082,.081,'#67513b')
    }
    f.obstacle(w/2,0,w,.22)
  }
}
function belt(s,points,spacing,height,spread=3){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i],n=Math.ceil(Math.hypot(a-x,b-z)/spacing)
    for(let j=0;j<n;j++){
      const t=j/n,k=x*13+z*7+j*17.3
      tree(s,x+(a-x)*t+spread*Math.sin(k),z+(b-z)*t+spread*Math.cos(k*3.71),height*(1+.24*Math.sin(k*2.8)))
    }
  }
}
function summit(s){
  // Headington History, Hill Top House front photograph, The Firs 1899
  // and laundry 1899 maps. The school occupies the former laundry yard.
  const villa=range(s,2414,-40,-1.17,13,11,7.74,1.72,'#c4b596',2,3)
  const porch=face(villa,0,5.5)
  for(const k of sides){
    porch.cyl(k*1.56,1.62,1.63,.187,.24,3.24,stone,12)
    for(const y of [.22,3.09])porch.box(k*1.56,y,1.63,.61,.32,.61,trim)
    for(const y of [1.75,5.62])porch.box(k*6.17,y,.06,.62,3.52,.2,trim)
  }
  porch.box(0,3.4,.86,4.25,.37,2.35,trim)
  arch(porch,0,2.6,.79,.59)
  boundary(s,[[2398,-48],[2402,-41]],.94,true)
  boundary(s,[[2407,-34],[2415,-23]],.94,true)
  for(const z of [-41,-34]){
    const gate=face(s,2402+(z+41)*.71,z,.4)
    gate.box(0,.88,0,.68,2.27,.68,stone)
    gate.box(0,2.05,0,.86,.18,.86,trim)
  }
  range(s,2422,-44,.39,8,6,5.9,1.56)
  range(s,2427,-27,.39,12,4.3,4.7,1.24,brick,1)
  range(s,2427,-17,.37,14,7.2,6.24,2.12,cream)
  range(s,2469,-30,.38,8.5,8,6.7,2.18,brick)
  range(s,2447,5,.34,12,7,5.8,2.2)
  range(s,2491,33,1.23,19,11,7.3,2.72,cream)
  range(s,2496,30,.32,8.7,8.2,7.72,2.33)
  range(s,2513,37,.33,11,5,3,1.38,brick,0)
  range(s,2522,16,1.26,17,8,5.74,2.02,brick,2,6)
  for(const line of [
    [[2402,-54],[2424,-62],[2436,-34],[2419,-27]],[[2436,-34],[2476,-48],[2495,-4],[2438,15]],
    [[2425,-22],[2460,-34],[2471,-2]],[[2445,-1],[2448,9]],[[2448,12],[2488,62],[2532,61],[2509,1]],
    [[2493,-49],[2526,61],[2633,31],[2598,-74]],[[2540,-32],[2567,49]],[[2605,-76],[2647,26],[2720,-1]]
  ])boundary(s,line,1.15)
  for(const [x,z,w,d,h] of [[2517,-39,12,10,6.8],[2534,-48,28,6,4],[2522,-84,24,5,3.2],
    [2570,-61,26,8,5.7],[2598,-69,24,5,3.2],[2582,-111,40,6,3.7],[2570,-94,15,4,3.3],[2572,-87,15,4,3.2],[2595,-117,16,10,6.2]]){
    range(s,x,z,.36,w,d,h,d*.26,h<5?brick:stone,h<5?0:2)
  }
  range(s,2588,-99,1.92,18,6,4.36,1.61,brick,0)
  range(s,2609,-79,1.92,12,4.2,3,1.14,stone,0)
  // Oxford Corporation Water Works, 1898. The grass cover and banks
  // come from the EA terrain. Vent fittings are indicative.
  boundary(s,[[2351,-14],[2387,-39],[2473,73],[2448,79],[2366,63],[2324,5],[2341,-7]],1.36)
  const tank=face(s,2377,8,.61)
  for(const i of sides)for(const j of sides){
    tank.cyl(i*15,.54,j*15,.24,.34,1.42,iron,10)
    tank.cyl(i*15,1.29,j*15,.12,.46,.27,iron,10)
  }
  boundary(s,[[2337,3],[2386,-30],[2416,13],[2370,45],[2337,3]],.87)
  range(s,2346,29,.65,10,6.3,4.2,1.68,brick,1)
  range(s,2435,26,.66,8,7,4.9,2.04,brick,1)
  // Villas on the old road approaching Gipsy Lane.
  range(s,2435,-111,.16,15,12,7.25,2.6)
  range(s,2447,-112,.16,9,7,5.9,2,brick)
  range(s,2532,-124,.41,6,8,4,2,stone,1)
  for(const [x,z,w,d] of [[2603,-168,13,12],[2628,-192,16,8],[2644,-171,22,8],[2666,-187,20,10],[2688,-204,12,9]]){
    range(s,x,z,.45,w,d,6.92,2.6,x===2644?brick:cream)
    boundary(s,[[x-9,z-21],[x+10,z+15],[x+22,z+9]])
  }
  belt(s,[[2422,-164],[2432,-134],[2474,-117],[2504,-136],[2587,-198],[2661,-225]],10,12)
  belt(s,[[2612,-133],[2660,-151],[2702,-172],[2739,-61],[2760,-8],[2693,2],[2650,15]],8,10)
  belt(s,[[2468,64],[2489,53],[2514,49],[2535,59]],8,9)
}

// Warneford, Headington History, 1899 plan and photographs of the
// 1877/87 entrance and the 1852 chapel. The two long ward ranges are
// separate. Omit the later infill visible on the Earth orthophoto.
function warneford(s){
  const yaw=-.85,pale='#d1c4a4'
  range(s,2761,424,yaw,77,10.8,9.1,2.61,pale,3,23)
  for(const [x,z] of [[2735,410],[2781,462]])range(s,x,z,yaw+pi/2,20,9,9.7,2.36,pale,3)
  range(s,2765,426,yaw,19,14.6,11.39,2.3,pale,3,5)
  range(s,2780,414,yaw+pi/2,33,13,9.6,2.51,pale,3)
  range(s,2795,396,yaw,81,9.9,9.33,2.52,pale,3,24)
  range(s,2779,374,yaw+pi/2,23,8,8,2.35,pale,2)
  range(s,2756,366,yaw+pi/2,18,8,5.8,2.1,stone)
  range(s,2824,425,yaw+pi/2,26,8,8.5,2.33,pale,2)
  const main=range(s,2809,414,yaw+pi,26,13,11.64,2.64,pale,3,7)
  const front=face(main,0,6.5)
  pediment(front,0,11.75,11,2.3,pale)
  for(const k of sides){
    const bay=face(front,6.82*k,-1.06)
    bay.cyl(0,3.94,0,3,3,8.06,pale,24)
    for(const y of [.43,4.17,7.94])bay.cyl(0,y,0,3.13,3.13,.24,trim,24)
    for(const angle of [-.67,0,.67]){
      const p=face(bay,3*Math.sin(angle),3*Math.cos(angle),angle)
      for(const y of [2.3,5.98])sash(p,0,y,1.38,2.13)
    }
    front.box(k*2.18,1.8,1.15,.76,3.65,2.31,stone)
    front.box(k*1.27,2.1,2.05,.91,3.22,.54,trim)
  }
  for(let i=0;i<5;i++)front.box(0,.09*i,3.33-i*.27,4.46,.19*i+.11,.32,stone)
  front.box(0,3.68,1.16,5.25,.68,2.54,trim)
  front.box(0,4.12,1.16,5.66,.2,2.85,slate)
  arch(face(front,0,2.28),0,2.74,1.03,.72,.21,.24)
  const chapel=face(s.level(2707,404),2707,404,yaw+pi/2)
  masonry(chapel,0,3.75,0,16,9.5,9.6,stone)
  chapel.block(0,0,16,9.6)
  pitch(chapel,0,8.5,0,16,9.6,5.1,slate,stone)
  const end=face(chapel,8,0,pi/2)
  // Steep entrance gable and paired round lights.
  pediment(end,0,8.5,9.6,5.1,stone)
  door(end,0,1.94,3.54)
  for(const k of sides){
    end.beam(k*1.17,3.54,.21,0,4.97,.21,.23,trim)
    end.cyl(k*2.62,6.33,.22,.65,.65,.23,trim,20,0,pi/2)
    end.cyl(k*2.62,6.33,.35,.44,.44,.11,iron,20,0,pi/2)
    const p=face(chapel,0,4.8*k,k===1?0:pi)
    for(const x of [-5,-1.67,1.67,5]){
      sash(p,x,4.56,1.26,3.5,2)
      arch(p,x,6.33,.73,.91)
    }
  }
  end.box(0,9.33,.4,1.37,1.83,.91,stone)
  end.box(0,9.39,.87,.71,1.12,.08,iron)
  pediment(face(end,0,.84),0,10.22,1.85,1.07,stone)
  end.box(0,14.12,.18,.18,1.87,.2,iron)
  end.box(0,14.44,.18,.96,.17,.2,iron)
  range(s,2757,544,.76,29,8,6.5,2.5,brick)
  for(const k of sides)range(s,2759+k*9,546-k*8,.76,5.6,13,6.8,2.23,brick)
  range(s,2879,234,.57,11,7,4.2,2.45,stone,1)
  range(s,2904,260,2.1,22,10,5,2.4,brick,1)
  range(s,2631,473,.83,12,6,4,1.6,brick,1)
  // The entrance drive passes between the lodge and the return wall.
  boundary(s,[[2883,235],[2949,328],[2850,391],[2931,516],[2800,647],[2624,464],[2763,320]],1.82,true)
  boundary(s,[[2784,309],[2823,268],[2860,243],[2862,238]],1.62,true)
  belt(s,[[2861,256],[2823,267],[2807,290],[2805,327],[2822,366],[2848,386],[2917,483]],9,11)
  belt(s,[[2701,413],[2739,456],[2772,493],[2810,465]],13,7)
}

// The Rise (Cabbage Hall view) and the detached ranges of Cheney
// Farm, 1898 plan. Preserve the open slope shown before the public park.
function parkland(s){
  range(s,2081,161,1.26,19,8,6.44,2.69,stone)
  range(s,2084,149,-.38,12,4,3.6,1.52,brick,1)
  range(s,2106,178,-.38,28,7,3.96,2.25,brick,0)
  range(s,2115,172,1.15,10,6,4.62,1.69,brick,0)
  boundary(s,[[2072,143],[2065,168],[2100,189],[2121,190],[2129,155]],1.52,true)
  range(s,2678,274,1.48,20,8,5.87,2.82,stone)
  range(s,2681,260,.08,11,6,3.6,1.61,brick,0)
  range(s,2660,254,0,10,8,4.57,2.23,stone,1)
  range(s,2699,284,.03,12,7,3.35,1.79,brick,0)
  range(s,2697,262,1.56,26,5,3.14,1.45,brick,0)
  boundary(s,[[2609,241],[2645,256],[2669,293],[2707,289],[2707,244]])
  boundary(s,[[1763,311],[1846,247],[1901,216],[1967,188],[2067,138],[2079,183],[2135,231],[2170,232],[2198,213],[2207,177]])
  boundary(s,[[2126,153],[2210,178],[2294,207],[2417,221],[2593,240],[2653,243]])
  boundary(s,[[1870,645],[2007,605],[2139,606],[2179,572],[2304,698],[2456,579],[2547,510],[2620,436],[2739,330],[2844,222]])
  for(const line of [
    [[2087,128],[2126,129],[2170,144],[2228,165],[2288,182],[2327,196]],
    [[2337,183],[2391,202],[2487,215],[2577,218],[2691,220],[2745,220],[2860,207]],
    [[2405,237],[2465,229],[2596,242],[2645,248]],
    [[2750,310],[2619,430],[2529,500],[2440,569]],
    [[2173,258],[2218,363],[2261,426],[2323,491],[2437,573]],
    [[2020,511],[2052,499],[2119,479],[2095,394],[2052,337]],
    [[2150,602],[2251,512],[2344,413],[2390,284],[2420,238]],
    [[1876,639],[2018,600],[2131,605],[2172,575],[2305,690]]
  ])belt(s,line,16,12,5)
  for(const [x,z] of [[2136,116],[2203,119],[2262,115],[2306,173],[2389,270],[2515,284],[2542,431],[2369,524],[2246,357],[2057,280],[2704,326],[2857,162]]){
    for(let i=0;i<8;i++)tree(s,x+Math.sin(i*2.4)*i*3,z+Math.cos(i*2.4)*i*2,8+i%5)
  }
  belt(s,[[2163,144],[2181,115],[2198,92],[2229,88],[2252,102],[2276,130],[2256,165]],12,11)
  belt(s,[[2277,63],[2298,98],[2308,135],[2292,160]],11,10)
  belt(s,[[2125,109],[2199,75],[2231,63],[2269,51],[2294,32],[2342,3]],9,14,3)
}
