import {horspathLine,horspathRailHead,horspathHalts} from '../survey/horspath.js'

// GWR, c.1912. OS 25-inch SP5103–5502, Kennington Junction, the
// sewage works, Littlemore station and Minchery. Rail head relative
// to 64 m. EA composite DTM sections, interpolating through the modern
// roads, over the Isis and through the cutting west of Littlemore.
const approach=[
  [890,3050,-7.874],[946,3150,-7.99],[1003,3250,-8.08],
  [1058,3350,-7.95],[1096,3416,-7.74],[1116,3450,-7.57]
]
export const littlemoreStop={name:'Littlemore',a:2590,b:3970,side:1,h:2.8,angle:Math.atan(.8)}
const branch=[
  [1117.58,3449.06,-7.57],[1153,3504,-7.35],[1193,3554,-7.08],
  [1238,3602,-6.88],[1283,3641,-6.59],[1325,3671,-6.24],
  [1360,3695,-6.03],[1397,3714,-5.86],[1413,3721,-5.78],
  [1461,3737,-5.47],[1508,3747,-5.1],[1562,3753,-4.66],
  [1620,3756,-4.18],[1690,3756,-3.58],[1756,3754,-3.05],
  [1890,3745,-1.94],[2010,3738,-.84],[2100,3743,.04],
  [2190,3764,.83],[2290,3788,1.67],[2380,3825,2.26],
  [2440,3859,2.6],[2500,3898,2.78],[2525,3918,2.8],
  [littlemoreStop.a,littlemoreStop.b,littlemoreStop.h],[2615,3990,2.8],
  [2640,4008.5,2.65],[2690,4038,2.32],[2780,4079,1.53],[2870,4096,.7],
  [2970,4108,.12],[3070,4109,-.41],[3160,4096,-.88],
  [3250,4070,-1.24],[3340,4030,-1.38],[3410,3989,-1.27],
  [3480,3936,-1.05],[3540,3874,-.8],[3600,3809,-.47],
  [3680,3696,.05],[3750,3582,.64],[3820,3470,1.22],
  [3890,3377,1.83],[3950,3311,2.18],[4010,3257,2.53],[4070,3211,2.84]
]
const east=horspathLine.map(([a,b,h])=>[a,b,h+horspathRailHead])
// Culham Ticket Office, Oxford towards Thame, 1910 revision. Iffley
// Halt was on the south side, short of the viaduct. Horsepath and
// Garsington Bridge had their original single platforms until 1915.
export const wycombeLines=[
  {points:approach,tracks:2,stops:[]},
  {points:[...branch,...east],tracks:1,built:[[branch.length,branch.length+east.length-1]],
   decks:[[7,9]],stops:[
     {name:'Iffley Halt',a:1360,b:3695,side:1},
     littlemoreStop,
     ...horspathHalts.map(([name,a,b])=>({name,a,b,side:-1}))
   ]},
  // Didcot main line continues south beyond the facing points.
  {points:[approach.at(-1),[1164,3550,-7.34],[1209,3650,-7.18],[1256,3750,-6.89],
    [1303,3850,-6.56],[1348,3950,-6.24],[1391,4050,-5.88]],tracks:2,stops:[]}
]
