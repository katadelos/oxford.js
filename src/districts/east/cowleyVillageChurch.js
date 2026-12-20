import {tree} from '../../landscape/trees.js'
import {lawn,parcel,path} from '../../landscape/cover.js'
import {lancet,crest} from '../../colleges/collegeGothic.js'
import {face,run,door,opening,pi,sides,iron,oak,slate,trim,stack} from '../../architecture/range.js'
import {belt,boundary,house,outbuilding,shell,gable,stone,buff,lime,red,tile} from './oldHeadingtonFabric.js'
import {masonry} from '../../architecture/materials.js'

// St James, SP 53984 03825, NHLE 1185096. OS 25-inch, EA 1 m survey
// and Earth plan and south and east obliques centred at 2980,2670.
// Street's 1860s aisle shares the roof with the nave. The west tower
// barely clears the ridge. See the SW photograph in Oxford's Beauchamp
// Lane Conservation Area Appraisal (2010), pp 10–12, also for the
// school, churchyard path, Benson Cottage and the lost vicarage plot.
function stJames(){
  const nave=run(2969,2684.6,2987.5,2679.1)
  const north=shell(nave,10.22,5.18,5.28,stone,tile)
  nave.box(0,2.31,.06,nave.w,5.48,.15,lime)
  nave.box(0,.17,.12,nave.w,.57,.25,stone)
  for(const x of [-7.3,-.6,6.22])opening(face(nave,0,.19),x,2.93,1.4,2.92,3,0)
  for(const x of [-7.16,-2.71,2.02,6.95])lancet(north,x,1.66,1.28,2.75,2,.8)
  const porch=face(nave,-3.69,2.14)
  porch.w=3.14
  shell(porch,2.07,2.23,.34,stone,tile)
  gable(porch,0,3.34,2.2,1.61,stone,2.2)
  lancet(face(porch,0,.13),0,.05,1.66,2.68,1,.87)
  door(face(porch,0,.32),0,1.4,1.89,oak)

  const east=face(nave,nave.w/2+4.52,-.54)
  east.w=9.04
  shell(east,6.4,4.16,3.62,stone,tile)
  east.box(0,1.79,.05,9.04,4.53,.14,lime)
  for(const k of sides)opening(face(east,0,.16),k*2.41,2.34,.82,1.91,2,0)
  const end=face(east,4.52,-3.2,pi/2)
  for(const i of [-1,0,1]){
    lancet(end,i*1.04,1.87,.76,i?2.81:3.71,1,.63)
    end.box(i*2.57,.52,.29,.61,2.13,.61,buff)
    end.box(i*2.57,1.6,.31,.72,.23,.73,trim,0,0,.43)
    end.obstacle(i*2.57,.29,.61,.61)
  }
  const vestry=face(nave,nave.w/2+3.57,-6.94)
  vestry.w=7.14
  shell(vestry,3.1,4.38,1.94,stone,tile)
  lancet(face(vestry,3.57,-1.54,pi/2),0,1.52,1.4,2.74,2,.87)

  const tower=face(nave,-nave.w/2-1.91,-2.35)
  masonry(tower,0,4.63,0,3.9,11.65,4.19,stone)
  tower.block(0,0,3.9,4.19)
  tower.box(0,.07,0,4.14,.88,4.43,buff)
  for(let i=0;i<4;i++){
    const side=face(face(tower,0,0,i*pi/2),0,i%2?1.81:1.95)
    crest(side,i%2?4.16:3.88,10.17,4)
    if(i!==1)opening(face(side,0,.18),0,8.67,.89,1.53,2,0)
    if(i===3)lancet(face(side,0,.18),0,1.86,1.92,4.03,3,1.43)
  }
  for(const [x,z,y] of [[nave.w/2, -5.11,10.46],[nave.w/2+9.04,-3.74,7.78]]){
    nave.box(x,y+.34,z,.12,.93,.12,iron)
    nave.box(x,y+.47,z,.12,.13,.56,iron)
  }
}

function school(){
  const f=run(2985.7,2663.4,2980.3,2647.8)
  shell(f,8.23,4.34,2.69,stone,slate)
  for(const x of [-5.42,-1.63,1.77,5.22])opening(f,x,2.24,2.71,2.48,5,3)
  gable(f,4.63,6.54,4.31,2.94,stone,5.08)
  f.cyl(4.63,5.46,.21,.59,.59,.22,buff,14,0,pi/2)
  f.cyl(4.63,5.46,.35,.43,.43,.13,iron,14,0,pi/2)
  stack(f,-7.42,6.28,-4.1,2,stone)
  const rear=run(2967,2654,2974,2652)
  shell(rear,9,3.48,2.37,stone,slate)
  opening(rear,0,1.95,2.59,2.29,4,2)
  boundary([[2995,2626],[2996,2644],[2998,2658]],.87)
  path([[2999,2645],[2981,2648]],1.4)
}

// Rose Hill cemetery, OS 1898 (39.8). OS 25-inch, cemetery plots 40 and 48.
// The lodge and mortuary chapel are distinct from St James. Only
// suggest the earliest graves. Individual stones and planting inferred.
function roseHill(s){
  parcel([[2585,2492],[2828,2502],[2854,2681],[2664,2670]],lawn)
  for(const pts of [
    [[2580,2500],[2620,2502],[2705,2524],[2767,2524],[2806,2504],[2825,2504],[2853,2682]],
    [[2593,2537],[2627,2533],[2720,2555],[2795,2545],[2835,2546]],
    [[2620,2502],[2672,2624],[2723,2579],[2773,2594],[2835,2582],[2820,2655],[2828,2688]],
    [[2723,2579],[2672,2569],[2631,2581]],[[2723,2579],[2721,2553],[2694,2518]],
    [[2723,2579],[2777,2632],[2724,2683]]
  ])path(pts,1.74)
  const chapel=run(2715,2591,2727,2591.5)
  shell(chapel,7.1,4.3,3.8,stone,slate)
  for(const k of sides){
    lancet(face(chapel,k*6,-3.55,k*pi/2),0,1.61,2.35,4.47,3,1.33)
    for(const x of [2.35,4.46])lancet(chapel,k*x,1.26,.95,2.73,1,.61)
  }
  door(chapel,0,1.42,2.4)
  chapel.cyl(-5.34,8.54,-3.54,.47,.48,1.37,buff,8)
  chapel.cyl(-5.34,10.26,-3.54,.02,.71,2.27,slate,8)
  house(2596,2490,2586,2489.1,6.8,4.56,2.75,red)
  belt(s,[[2602,2498],[2743,2501],[2824,2507],[2845,2679]],7.9,15)
  belt(s,[[2662,2667],[2783,2677],[2837,2681]],6.3,14)
}

export function churchCowley(s){
  roseHill(s)
  stJames()
  school()
  parcel([[2905,2688],[2951,2672],[2946,2624],[2956,2619],[2975,2649],
    [2996,2661],[3001,2697],[2955,2710],[2959,2727],[2922,2734]],lawn)
  path([[2944,2678],[2966,2687],[2975,2687],[3008,2697]],1.52)
  for(const [a,b,n,t] of [[2919,2696,9,-.24],[2926,2703,11,-.24],[2928,2711,11,-.26],
    [2931,2719,11,-.26],[2955,2699,7,-.23],[2958,2704,8,-.23],[2950,2666,3,-.28],
    [2688,2555,8,.18],[2686,2558,8,.18],[2731,2581,8,.13],[2735,2585,7,.13]]){
    for(let i=0;i<n;i++){
      const f=run(a+i*2.4,b+i*t*2.4,a+i*2.4+.66,b+(i*2.4+.66)*t)
      const h=.74+.14*Math.sin(i*4+a),c=i%2?stone:buff
      f.box(0,.18,0,.65,.45,.34,c)
      f.box(0,h*.55,0,.57,h,.15,c)
      if(i%3)f.cyl(0,h,0,.28,.28,.15,c,12,0,pi/2)
      else f.box(0,h+.19,0,.13,.64,.14,trim)
    }
  }
  belt(s,[[2913,2701],[2926,2730],[2958,2726]],9.7,12)
  belt(s,[[2924,2662],[2949,2652],[2949,2631]],10.9,12)
  for(const [x,z,h] of [[2960,2678,6.9],[2979,2695,9.9],[2994,2689,8],[2957,2658,8.1],[2925,2695,8.9]])tree(s,x,z,h)
  // Church Street, west side including the dogleg around no. 11.
  house(2993,2585,2994,2569,8,5.13,2.72)
  house(2963,2599,2975,2599,5.6,4.35,2.49)
  house(2987,2624,2994,2624,5.3,4.32,2.55)
  house(2980.4,2714,3001,2709,7.42,4.72,3.45,stone,2)
  outbuilding(3000,2710,3003,2719,5)
  outbuilding(2991,2712,2998,2730,5)
  house(2948,2760,2958,2763,16,6.34,3.97,stone,1,'villa')
  house(2964,2757,2960,2763,8,6.21,3.6)
  belt(s,[[2918,2742],[2932,2781],[2950,2795],[2978,2781]],11,15)
  boundary([[2996,2511],[2996,2541],[2993,2591],[2993,2619]],1.29)
  boundary([[3003,2701],[3017,2738],[2985,2744]],1.12)
  boundary([[2997,2665],[3002,2692]],.78)
  // East side and the Cruel Lane yards.
  house(3009,2534,3007,2551,7.5,4.77,2.61)
  house(3006,2557,3004,2569,6.6,4.5,2.74,lime)
  house(3006,2643,3007,2657,6,4.76,2.6,stone,2)
  house(3013,2649,3029,2648,7.1,4.91,2.51,stone,3)
  house(3035,2657,3052,2657,9,5.31,2.95,red,3)
  house(3012,2681,3021,2709,6,4.31,2.6,stone,4)
  house(3021,2682,3043,2680,6.6,4.3,2.27,stone,3)
  house(3023,2720,3035,2715,5.7,4.51,2.13)
  outbuilding(3022,2695,3034,2692,4.2)
  house(3069,2681,3086,2678,5.4,4.72,2.4,stone,2)
  house(3039,2843,3048,2841,8.7,5.49,2.54,red)
  outbuilding(2983,2850,2992,2848,8.4)
  belt(s,[[3057,2774],[3061,2830]],8.2,18)
  belt(s,[[3048,2862],[3044,2982],[3027,3048]],6.1,15)
}
