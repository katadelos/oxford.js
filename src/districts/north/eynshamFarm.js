import {placed} from '../../core/placement.js'
import {run,pitch,slate,oak,iron,trim} from '../central/highSouthStone.js'
import {house,boundary,brick,tile} from './wolvercotHouses.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,lawn,clay} from '../../landscape/cover.js'
import {hedge} from './duckWest.js'

// NLS OS 25-inch, SP3912 and SP4012, Home Farm plots 549 and 548.
// James Mason and the Eynsham Hall Estate (map 3, MERL OXF 22/16/4/6)
// describes timber sheds, pens and workshops by 1897. The particular uses
// of the ranges, elevations and colours are inferred. NHLE 1001288 places
// the kitchen garden north-east of the house, separate from Home Farm.
const boards='#77614d',post='#584536',paint='#ddd5bb'

function shed(a,b,A,B,d,h=3.2,open=false){
  const f=run(a,b,A,B),w=f.w,bays=Math.max(1,Math.round(w/4.3)),step=w/bays
  pitch(f,0,h,-d/2,w+.24,d+.33,d*.35,slate,boards)
  f.box(0,h/2-.64,-d+.09,w,h+1.28,.18,boards)
  f.block(0,-d+.09,w,.18)
  for(const k of [-1,1]){
    const x=k*(w/2-.09)
    f.box(x,h/2-.64,-d/2,.18,h+1.28,d,boards)
    f.block(x,-d/2,.18,d)
    for(let j=1;j<d;j++)f.box(x+k*.11,h/2,-j,.09,h,.065,post)
  }
  f.box(0,h-.14,0,w,.25,.26,post)
  for(let i=0;i<=bays;i++){
    const x=i*step-w/2
    f.box(x,h/2-.53,0,.19,h+1.06,.19,post)
    if(open)f.block(x,0,.19,.19)
    if(i===bays)break
    if(open){
      for(const k of [-1,1]){
        const u=x+(k<0?step:0)
        f.beam(u,h-.97,0,u+k*.81,h-.24,0,.125,post)
      }
      f.box(x+step/2,.35,-d+.76,step-.28,.55,.78,oak)
    }else{
      const u=x+step/2
      f.box(u,h/2-.55,0,step,h+1.1,.14,boards)
      if(i%3===0){
        f.box(u,1.24,.09,2.86,2.85,.12,oak)
        for(const k of [-1,1]){
          f.beam(u,.16,.16,u+k*1.31,2.49,.16,.105,boards)
          f.box(u,1.32+k*1.21,.16,2.75,.11,.08,boards)
        }
      }else{
        f.box(u,1.83,.1,1.75,.91,.12,iron)
        for(let j=-2;j<=2;j++)f.box(u+j*.43,1.83,.18,.056,.98,.07,paint)
      }
    }
  }
  if(!open)f.block(0,0,w,.14)
}

function glasshouse(a,b,A,B,d){
  const f=run(a,b,A,B),w=f.w,n=Math.ceil(w/1.1),r=d*.35
  const glass='#879e9b'
  f.block(0,-d/2,w,d)
  f.box(0,-.17,-d/2,w,1.56,d,brick)
  f.box(0,1.35,-d/2,w,1.49,d,glass)
  pitch(f,0,2.1,-d/2,w,d,r,glass,glass)
  f.box(0,2.1+r+.11,-d/2,w+.23,.17,.16,paint)
  for(const k of [-1,1]){
    const z=(k-1)*d/2
    f.box(0,2.13,z,w,.19,.19,paint)
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5)
      f.box(x,1.35,z,.085,1.55,.095,paint)
      f.beam(x,2.2,z,x,2.2+r,-d/2,.082,paint)
    }
    f.box(k*w/2,1.37,-d/2,.11,2.8,1.21,oak)
  }
}

function garden(g){
  boundary([[-11300,-5914],[-11296,-5914],[-11294,-5882]],2.76)
  boundary([[-11294,-5878],[-11292,-5852],[-11300,-5850]],2.76)
  glasshouse(-11299,-5862,-11272,-5867,8)
  glasshouse(-11299,-5887,-11295,-5888,13)
  glasshouse(-11230,-5881,-11205,-5886,2.6)
  house(-11249,-5866,-11234,-5870,7,2,4.5,brick,tile)
  shed(-11200,-5879,-11196,-5880,8)
  boundary([[-11250,-5880],[-11198,-5891],[-11194,-5878],[-11229,-5871]],2.1)
  path([[-11300,-5879],[-11289,-5879],[-11254,-5866],[-11250,-5863],[-11234,-5866],
    [-11185,-5881],[-11169,-5883],[-11112,-5871],[-11096,-5870]],2.1)
  for(const [x,z] of [[-11291,-5856],[-11283,-5852],[-11267,-5856],[-11262,-5862],
    [-11254,-5851],[-11243,-5860],[-11233,-5857],[-11226,-5862],[-11216,-5864],[-11204,-5867],
    [-11192,-5861],[-11188,-5884],[-11199,-5901],[-11211,-5912],[-11230,-5920],[-11262,-5942]])
    tree(g,x,z,6+Math.abs(z%6),-x)
}

// The long axis of the small lake shelter is parallel to the bank.
// Deck datum relative to the lake, with piles down through the shallows.
function boatHouse(){
  const shore=run(-11140,-5693,-11132,-5689)
  const f=placed(shore,0,0,0,35.27-shore.height)
  pitch(f,0,3.1,-3,9.2,6.9,2.21,tile,boards)
  for(const x of [-4,0,4]){
    for(const z of [0,-5.9])f.box(x,.52,z,.26,5.34,.26,post)
    f.box(x,.33,-3,.91,.3,6.86,oak)
    f.block(x,-3,.91,6.86)
    for(const k of [-1,1])if(Math.abs(x+k)<4.1)
      f.beam(x,2.06,0,x+k*.91,3.03,0,.15,trim)
  }
  for(const k of [-1,1]){
    f.box(k*4,1.72,-3,.14,2.78,6,boards)
    f.box(k*4.08,1.84,-3,.1,1.09,1.84,iron)
    for(let j=-1;j<=1;j++)f.box(k*4.15,1.84,-3+j*.64,.09,1.1,.08,trim)
  }
  f.box(0,1.4,-6,8.1,3.4,.19,boards)
  f.block(0,-6,8.1,.2)
  f.box(0,2.97,0,8.28,.23,.24,trim)
}

function yards(){
  path([[-11112,-5875],[-11074,-5857],[-11069,-5848],[-11067,-5832],[-11068,-5814],
    [-11071,-5786],[-11074,-5765],[-11071,-5752],[-11083,-5742],[-11084,-5730],
    [-11076,-5711],[-11069,-5708],[-11049,-5708],[-11025,-5716],[-11009,-5725],[-10997,-5739]],3.1)
  path([[-11068,-5812],[-11032,-5811],[-10999,-5807],[-10990,-5804],[-10988,-5817],[-10983,-5829],[-10972,-5839]],3.3)
  path([[-11068,-5814],[-11074,-5816],[-11125,-5816],[-11131,-5810],[-11135,-5782],
    [-11135,-5746],[-11138,-5725],[-11128,-5709],[-11121,-5693]],2.25)
  path([[-11135,-5747],[-11112,-5724],[-11078,-5701],[-11049,-5701],[-11010,-5712],[-10969,-5740],[-10931,-5776]],1.94)
  path([[-11140,-5698],[-11135,-5705],[-11128,-5709]],1.6)
  path([[-11071,-5752],[-11053,-5760],[-10993,-5792],[-10981,-5800]],1.7)

  parcel([[-11103,-5813],[-11067,-5813],[-11063,-5834],[-10996,-5826],[-11001,-5793],
    [-11047,-5799],[-11049,-5778],[-11105,-5782]],clay)
  house(-11093,-5827,-11084,-5830,6.9,1,5.1,brick,slate)
  shed(-11083,-5831,-11073,-5830,6.6)
  house(-10986,-5796,-10974,-5796,6.2,1,5.32,brick,tile)
  house(-10983,-5802,-10977,-5802,7.4,1,4.6,brick,tile)
  shed(-11114,-5802,-11074,-5800,5.1,3,true)
  shed(-11113,-5808,-11096,-5807,4.1)
  shed(-11102,-5779,-11101,-5796,4.3,2.7,true)
  boundary([[-11100,-5796],[-11074,-5795],[-11075,-5780],[-11101,-5781]],1.48)
  glasshouse(-11057,-5818,-11046,-5817,3.7)
  shed(-11065,-5829,-11066,-5813,5.6,4.1)
  shed(-11063,-5823,-11026,-5820,7.21,3.67,true)
  shed(-11033,-5818,-11034,-5807,6.8)
  shed(-11025,-5806,-11016,-5805,6,3.2,true)
  shed(-11016,-5826,-11017,-5805,17,4.6)
  shed(-11030,-5798,-11066,-5800,5,3,true)
  shed(-11061,-5789,-11060,-5795,4.1)
  shed(-11068,-5778,-11047,-5777,9.4,3.2,true)
  shed(-11033,-5786,-11045,-5787,3.6)
  shed(-11022,-5797,-11026,-5797,8)
  // Broad roof east of the tank. Two ridges and ventilating lanterns
  // interpret the span, which has no internal divisions on the plate.
  for(const x of [-11005,-10996]){
    shed(x,-5786,x,-5738,9,3.55)
    const f=run(x,-5786,x+9,-5786)
    // A short series of louvred outlets at the ridge.
    for(let i=0;i<4;i++){
      const z=7+i*11
      f.box(0,6.94,z,1.48,.78,2.48,iron)
      for(let j=0;j<3;j++)f.box(0,6.66+j*.23,z,1.67,.084,2.63,boards)
      pitch(f,0,7.32,z,1.93,2.86,.51,slate,boards)
    }
  }
}

function tank(){
  const f=run(-11038,-5735,-11026,-5734)
  f.box(0,.1,-5,12,2.43,10,brick)
  f.box(0,1.34,-5,11.76,.12,9.76,'#536b67')
  f.block(0,-5,12,10)
  for(const x of [-6,1.7,6])f.box(x,1.42,-5,.3,.31,10.26,trim)
  for(const z of [0,-5,-10])f.box(0,1.42,z,12,.31,.3,trim)
  hedge([[-11013,-5750],[-11044,-5752],[-11045,-5729],[-11017,-5727],[-11017,-5745]],1.41)
}

export function eynshamFarm(g){
  garden(g)
  yards()
  tank()
  boatHouse()
  parcel([[-11073,-5749],[-11049,-5761],[-11048,-5724],[-11069,-5720]],lawn)
  // Regular planting by the tank is interpretive. Ringed trees and
  // conifers on the lake bank are placed individually from the OS.
  for(let j=0;j<5;j++)for(let i=0;i<4;i++){
    const x=-11069+i*6.3+j*.38,z=-5747+j*6.52+i*.47
    tree(g,x,z,4.11+Math.sin(i*27+j),175+i*9+j)
  }
  for(const [x,z,h] of [
    [-11114,-5792,12],[-11114,-5778,10],[-11109,-5780,8],[-11114,-5762,11],
    [-11148,-5799,10],[-11146,-5771,10],[-11161,-5836,11],[-11129,-5826,9],
    [-11117,-5842,8],[-11120,-5851,8],[-11091,-5846,7],[-11077,-5866,10],
    [-11080,-5888,11],[-11058,-5867,7],[-11004,-5879,11],[-10999,-5917,9],
    [-11021,-5774,7],[-11022,-5757,6],[-11044,-5760,7],[-10983,-5775,8],
    [-10995,-5721,8],[-11006,-5713,11],[-11025,-5701,9],[-11046,-5692,9],
    [-11074,-5697,11],[-11089,-5699,8],[-11102,-5692,7],[-11123,-5698,9],
    [-11131,-5706,10],[-11138,-5712,8],[-11157,-5716,11],[-11166,-5720,10],
    [-11186,-5713,9],[-11198,-5725,12],[-11216,-5741,9],[-11237,-5762,10],
    [-11262,-5801,11],[-11270,-5824,12],[-11235,-5840,10],[-11204,-5814,9]
  ])tree(g,x,z,h,-x)
}
