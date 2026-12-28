import {world} from '../../survey/southRoads.js'
import {parcel,path,lawn} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'
import {hedge} from './summertownGardens.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {face,run,shell,door,pitch,opening,sash,stack,trim,slate,iron,oak,ash,brick,sides,pi} from '../../architecture/range.js'

// Summer Fields and Mayfield House. SP 5096 0904, OS 25-inch and
// 1911 revision, The Lodge Heritage Impact Statement p.10. Maclarens'
// school from 1864 (Oxford History, The Gymnasium, Alfred Street).
// Earth plan and 335/20, 262/27 obliques from SP 50930 09045 show the
// tile ridge of the red brick range on the lane and the projecting
// limestone bays of the older house. Omit the modern sports buildings.
// EA surface less terrain ~10–12 m along the lane, ~8 m on the chapel
// site. Earlier roofs, service ranges and garden buildings estimated.
const buff='#c2ab87',red='#a4533e',tile='#844637',grey='#b5a488'
function range(a,b,A,B,d,h,r,c,n,floors,entry=-1){
  const f=run(a,b,A,B)
  const back=shell(f,d,h,r,c,c===red?tile:slate)
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    for(let j=0;j<floors;j++){
      const y=(j+.56)*(h/floors)
      if(!j&&i===entry){
        door(f,x,1.37,2.52,oak)
        f.box(x,2.92,.62,2.58,.18,1.56,slate,0,0,.21)
        for(const k of sides)f.box(x+k*1.05,1.33,1.19,.17,2.96,.17,trim)
      }else sash(f,x,y,Math.min(1.68,f.w/n*.54),1.74,2)
      sash(back,-x,y,1.11,1.67,2)
    }
  }
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const z of [-d*.2,d*.2])for(let i=0;i<floors;i++)sash(end,z,(i+.56)*h/floors,1.12,1.72,2)
    if(n>=4)stack(f,k*(f.w/2-1.23),h+r-.06,-d/2,3,red)
  }
  for(let j=1;j<floors;j++)f.box(0,j*h/floors,.03,f.w+.06,.19,.22,ash)
  return f
}
function chapel(){
  const f=run(-41.5,-2568.7,-24.9,-2575)
  shell(f,7.75,4.97,3.52,grey,slate)
  const east=face(f,f.w/2,-3.87,pi/2)
  lancet(east,0,1.62,3.63,4.69,3,1.83)
  for(const k of sides){
    const g=k>0?f:face(f,0,-7.75,pi)
    for(let i=-2;i<=2;i++)lancet(g,3.39*i,1.47,1.56,2.98,2,1.03)
    for(let i=-2.5;i<=2.5;i++){
      g.box(i*3.39,1.61,.25,.52,4.18,.61,grey)
      g.box(i*3.39,3.78,.24,.64,.21,.82,trim,0,0,.34)
    }
    east.beam(k*4,4.94,.13,0,8.69,.13,.24,trim)
  }
  east.box(0,9.1,.1,.11,1.26,.14,iron)
  east.box(0,9.29,.1,.78,.11,.14,iron)
}
function oldHouse(){
  const f=range(-40,-2522,-23.5,-2527.9,12.9,9.31,3.48,buff,5,3,2)
  for(const k of sides){
    const b=face(f,k*5.17,1.39)
    b.box(0,4.08,-.73,4.41,10.37,1.46,buff)
    b.block(0,-.69,4.41,1.38)
    for(const y of [1.91,5.01,8.06])opening(b,0,y,3.53,2,3)
    pitch(face(b,0,-2.32,pi/2),0,9.31,0,4.96,4.67,2.28,slate,buff)
    sash(face(b,0,.22),0,10.01,.8,1.02,2)
    for(const side of sides)b.beam(side*2.42,9.26,.28,0,11.63,.28,.15,trim)
  }
  range(-20,-2543,-26.2,-2560.4,13.1,8.61,3.47,buff,5,2)
  range(-35.8,-2559,-17.1,-2565.8,6.22,6.97,2.51,buff,5,2)
  // Entrance on the carriage side, with a low stair and a shallow
  // canopy carried on the two outer posts.
  const porch=face(f,-f.w/2,-6.28,-pi/2)
  door(porch,0,1.87,2.75,oak)
  for(const k of sides){
    porch.box(k*1.46,1.54,1.82,.23,3.28,.23,oak)
    porch.beam(k*1.46,2.31,1.82,k*.58,3.14,1.82,.11,oak)
  }
  for(let i=0;i<3;i++)porch.box(0,.19-i*.12,1.16+i*.31,3.32,.31,2.33+i*.31,ash)
  porch.box(0,3.25,.87,3.53,.18,2.4,slate,0,0,.22)
  path([porch.survey(0,3.65),[-48,-2532],[-52,-2528],[-51,-2516]],1.85)
  // Glazed lean-to on the east lawn.
  const glass=run(-17.7,-2531.9,-20.2,-2539.2)
  glass.box(0,1.31,-1.96,glass.w,3.43,3.9,'#728380')
  glass.block(0,-1.96,glass.w,3.9)
  for(let i=0;i<=9;i++){
    const x=glass.w*(i/9-.5)
    glass.box(x,1.33,0,.074,3.49,.08,trim)
    glass.beam(x,3,0,x,4.4,-4,.08,trim)
  }
  glass.box(0,3.7,-1.96,glass.w,.1,4.16,'#778884',0,0,.336)
}
function playingField(g){
  parcel([[-41,-2514],[7,-2515],[26,-2550],[-36,-2710],[66,-2750],[140,-2596]],lawn)
  parcel([[-70,-2523],[-10,-2543],[8,-2519],[-56,-2489]],lawn)
  const f=run(94,-2562,101,-2565.6)
  shell(f,5.7,2.97,1.69,'#936744',slate)
  for(const x of [-2.95,2.95])opening(f,x,1.65,2.24,1.44,3)
  door(f,0,1.12,2.27)
  f.box(0,2.84,1.13,10.7,.15,2.56,slate,0,0,.24)
  for(const x of [-4.94,-1.66,1.66,4.94])f.box(x,1.14,2.19,.14,2.81,.14,trim)
  // The wicket lies within the old field rather than the later
  // extension beyond the pavilion. Its precise position is inferred.
  const wicket=run(39,-2621,42,-2622)
  parcel([[-1.61,-10],[1.61,-10],[1.61,10],[-1.61,10]].map(([x,z])=>wicket.point(x,z)),
    {colour:'#b4a572',height:.029})
  for(const k of sides){
    for(const x of [-.105,0,.105])wicket.cyl(x,.23,9.65*k,.022,.022,1,trim,6)
    wicket.box(0,.74,9.65*k,.26,.04,.05,oak)
  }
  for(const [a,b,h] of [[3,-2513,11],[23,-2523,9],[35,-2530,12],[55,-2542,10],
    [70,-2550,9],[104,-2575,12],[119,-2582,11],[-43,-2616,9],[-48,-2631,10],
    [-55,-2628,9],[-41,-2606,8],[-49,-2600,10],[-13,-2492,11],[-67,-2491,9],
    [-31,-2512,7],[-55,-2526,7],[-116,-2564,9],[-140,-2598,8]])tree(g,...world(a,b),h)
}
// The old northern strip behind the Lonsdale gardens is already
// continuous in 1911. SP 508 091, OS 25-inch: a narrow connecting
// range, returns into the yards, and glass along the kitchen garden.
function courts(g){
  range(-149,-2665,-115,-2678,5.79,4.42,2.35,grey,9,1,1)
  range(-107,-2681,-100,-2683.7,4.31,4.09,1.83,grey,3,1,1)
  range(-148,-2659,-143,-2661,6.28,3.19,1.49,grey,2,1)
  range(-142,-2626,-139,-2618,4.14,3.54,1.74,red,2,1,1)
  range(-141,-2591,-130,-2595,6.44,5.66,2.24,buff,3,2,1)
  range(-139,-2559,-136,-2547,4.78,3.69,1.68,grey,3,1,1)
  range(-80,-2609,-70,-2613,4.7,3.51,1.83,red,3,1,1)
  range(-66,-2615,-59,-2617.6,4.25,3.3,1.82,grey,2,1)
  range(-79,-2593.5,-72,-2595.9,3.15,3.37,1.25,red,3,1,1)
  range(-77,-2561,-69,-2564,5.12,4.29,1.93,red,3,1,1)
  range(-68,-2564,-60,-2567,5.28,5.93,2.43,grey,3,2)
  for(const ends of [[-100,-2620,-70,-2631],[-130,-2496,-97,-2508]]){
    const f=run(...ends)
    f.box(0,.15,-1.34,f.w,1.22,2.68,brick)
    f.box(0,1.19,-1.34,f.w,.99,2.67,'#698381')
    f.block(0,-1.34,f.w,2.68)
    pitch(f,0,1.67,-1.34,f.w,2.68,.88,'#879895','#71827f')
    for(let x=-f.w/2;x<=f.w/2;x+=1.11){
      f.box(x,1.21,.03,.067,1.16,.09,trim)
      for(const k of sides)f.beam(x,1.74,-1.34+1.41*k,x,2.66,-1.34,.074,trim)
    }
  }
  for(const [a,b,A,B,n] of [
    [-150,-2664,-140,-2630,2],[-117,-2675,-105,-2642,1],[-59,-2692,-35,-2645,3],
    [-180,-2597,-151,-2608,1],[-147,-2603,-139,-2588,1],[-139,-2584,-104,-2596,1],
    [-184,-2577,-149,-2590,2],[-129,-2584,-121,-2561,1],[-126,-2555,-113,-2516,2],
    [-112,-2590,-92,-2531,3],[-101,-2616,-84,-2619,0],[-64,-2638,-46,-2590,3],
    [-136,-2494,-129,-2450,2],[-111,-2498,-98,-2456,2],[-95,-2506,-81,-2468,1],
    [-85,-2511,-74,-2487,2],[-44,-2459,-9,-2474,2],[1,-2487,27,-2425,4],
    [124,-2584,69,-2697,7],[61,-2705,-25,-2670,6]
  ])hedge(g,a,b,A,B,n,1.21)
  parcel([[-104,-2658],[-102,-2672],[-87,-2673],[-75,-2644],[-95,-2637]],lawn)
  for(const [a,b,h] of [[-99,-2668,6],[-85,-2658,8],[-92,-2644,7],[-119,-2638,7],
    [-62,-2631,7],[-51,-2614,10],[-40,-2619,10],[-40,-2597,8],[-22,-2605,9],
    [-12,-2572,10],[-3,-2547,9],[-58,-2503,7],[-38,-2491,9],[-33,-2504,7],
    [-128,-2520,10],[-118,-2548,9],[-132,-2572,7]])tree(g,...world(a,b),h)
}
export function summerFields(g){
  oldHouse()
  chapel()
  // Northern classroom court, then the west elevation on the lane.
  range(-61,-2551,-43,-2558,12,7.41,3,grey,5,2,1)
  range(-51,-2540,-41.2,-2543.9,13.46,7.37,3.11,grey,3,2,1)
  range(-76,-2554,-69,-2533,10.6,8.27,3.39,red,6,3,3)
  range(-79,-2566,-53,-2575,8.47,6.49,2.8,grey,7,2)
  range(-91,-2609,-85,-2589,7.2,6.18,2.55,buff,5,2,2)
  // Mayfield, two ranges and a gravel sweep round the fountain.
  range(-97,-2677,-68,-2688,9.5,7.23,3.18,buff,7,2,3)
  range(-125,-2640,-106,-2647,9.4,6.57,3.15,red,5,2,2)
  const fountain=run(-96,-2662,-90,-2664)
  fountain.cyl(0,.06,0,2.15,2.23,.64,grey,16)
  fountain.cyl(0,.39,0,1.87,1.87,.06,'#667871',16)
  fountain.cyl(0,.87,0,.17,.44,.97,ash)
  fountain.cyl(0,1.45,0,.92,.18,.32,trim,12)
  fountain.obstacle(0,0,4,4)
  path([[-106,-2643],[-102,-2656],[-99,-2667],[-90,-2672],[-81,-2669],[-73,-2644]],1.12)
  range(-114,-2619,-140,-2609,10.1,5.97,2.16,red,7,2,3)
  range(-72,-2477,-62,-2481,8,5.96,2.41,grey,3,2,1)
  courts(g)
  playingField(g)
}
