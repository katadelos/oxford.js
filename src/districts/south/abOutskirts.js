import {broadleaf,tree} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {ockLandscape} from './ockLandscape.js'
import {house,boundary,outbuilding,brick,red,lime,buff,stone} from '../east/oldHeadingtonFabric.js'
import {run,shell,door,opening,sash,stack,slate} from '../../architecture/range.js'

// The paper mills and isolation hospital at the north end are beyond
// the street frontage. Keep the open bend adjacent to the hospital.
function approach(){
  house(913,2311,897,2283,7.2,5.32,2.72,brick,5)
  house(949,2403,927,2355,7.97,5.68,2.27,red,9)
  house(925,2349,914,2325,7.52,5.53,2.45,brick,4)
  outbuilding(929,2300,940,2320,5.61)
  house(887,2622,855,2641,7.25,5.37,2.67,brick,6)
  house(853,2643,831,2655,7.13,5.27,2.39,buff,4)
  house(798,2648,814,2638,6.75,5.14,2.63,lime,3)
  house(760,2672,774,2661,7.05,5.09,2.68,brick,3)
  for(const [x,y] of [[1023,2484],[1052,2483],[1048,2525],[1020,2546]]){
    const f=run(x,y,x+8.4,y+2.85)
    shell(f,23.8,4.16,2.32,red,slate)
    for(const k of [-1,1])opening(f,k*2.06,1.89,1.75,2.17)
  }
  house(-202,4535,-209,4518,6.63,4.9,2.37,brick,2)
  house(-3,5194,11,5192,7.4,5.23,2.74,stone,2)
  // OS Berkshire SP5000, 194–195. The northern frontage is a belt
  // of trees. The drive drops behind it to the back of Sunningwell
  // House. House and west service range elevations conjectural.
  house(-365,5815,-340,5816,12.6,6.47,3.31,buff,1,'villa')
  house(-411,5781,-406,5769,8.22,5.27,2.77,red,2)
  path([[-400,5750],[-401,5773],[-397,5784],[-390,5791],[-375,5794],
    [-361,5796],[-343,5797],[-324,5796],[-290,5784],[-262,5775],[-240,5771],[-225,5773]],3.42,gravel)
  path([[-354,5796],[-354,5804]],2.6,gravel)
  house(-213,5778,-222,5802,7.29,5.09,2.83,brick,4)
  house(-364,6987,-387,6987,7.16,5.48,2.22,buff,4)
}

function northcourt(g){
  // The Chestnuts and Northcourt House, the farm, beerhouse and
  // short Oxford Road rows. Street and farm roof forms provisional.
  const manor=run(-1002,8073,-972,8066)
  shell(manor,13.41,6.37,3.96,lime,slate)
  for(let i=-3;i<=3;i++){
    if(i===0)door(manor,0,1.57,2.92)
    else sash(manor,i*4,1.75,1.51,1.94)
    sash(manor,i*4,4.82,1.33,1.72)
    if(Math.abs(i)===2)stack(manor,i*4.22,10,-6.7)
  }
  house(-961,8208,-985,8215,12,7.2,3.3,buff)
  house(-984,8160,-955,8150,8.21,5.13,2.58,brick,4)
  house(-925,8153,-964,8166,7.46,5.27,2.65,stone,6)
  house(-841,8094,-801,8086,7.92,5.47,2.56,red,7)
  house(-796,8085,-764,8082,8.22,5.71,2.51,brick,5)
  house(-811,8323,-865,8330,8.1,5.19,2.2,brick,8)
  for(const [x,z,X,Z,d] of [[-884,8150,-854,8139,9],[-845,8155,-836,8179,8.4],
    [-897,8181,-864,8175,6],[-918,8199,-918,8167,8],[-871,8160,-899,8168,6],
    [-984,8080,-1011,8087,5],[-979,8054,-1002,8060,8],[-942,8200,-918,8194,6]])
    outbuilding(x,z,X,Z,d,4.2,2.63)
  boundary([[-1074,8182],[-1003,8165],[-979,8159]],1.29)
  boundary([[-981,8176],[-988,8193],[-982,8202]],1.28)
  parcel([[-1031,8062],[-974,8038],[-935,8042],[-903,8119],[-970,8141]],lawn)
  for(const [x,z,h] of [[-1041,8170,12],[-1030,8173,10],[-1009,8170,11],[-1008,8185,13],
    [-1001,8204,11],[-927,8133,12],[-940,8128,16],[-950,8107,14],[-934,8108,12],
    [-944,8079,19],[-929,8077,13],[-952,8043,12],[-918,8111,10]])broadleaf(g,x,z,h,true)
  for(const [x,z] of [[-736,8437],[-753,8490],[-770,8535],[-784,8580],[-801,8609]]){
    house(x,z,x+5,z-13,9.18,6.15,3.04,brick,2,'bay')
    tree(g,x+28,z-2,9.5)
  }
  house(-786,8958,-852,8973,7.98,5.46,2.19,red,11)
  house(-780,8892,-731,8867,7.23,5.31,2.72,brick,9)
}
function caldecott(g){
  // OS Berkshire X, Caldecott Farm & bridge, Ladygrove House,
  // nurseries, allotments and fruit trees south of the Ock.
  house(-2271,9904,-2288,9904,8.7,5.7,3.49,brick)
  outbuilding(-2298,9931,-2297,9887,11.3,4.29,3.8)
  outbuilding(-2328,9884,-2309,9884,8.54)
  outbuilding(-2278,9929,-2297,9929,5.14)
  house(-2248,9891,-2252,9911,6.64,5.29,2.46,lime,3)
  house(-2199,9881,-2171,9881,10.65,6.42,2.73,brick)
  house(-2074,9908,-2104,9908,9.1,6.61,2.59,buff)
  house(-1941,9937,-1881,9932,8.11,5.77,2.32,red,9)
  house(-2303,9976,-2320,9970,6.73,5.1,2.32,brick,3)
  outbuilding(-2306,10028,-2316,10051,7.9)
  outbuilding(-2259,10036,-2268,10057,9.5)
  parcel([[-2325,9882],[-2275,9879],[-2282,9938],[-2338,9941]],gravel)
}
export function abOutskirts(g){
  ockLandscape(g)
  approach()
  northcourt(g)
  caldecott(g)
}
