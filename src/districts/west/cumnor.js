import {house,outbuilding,boundary,stone,buff,lime,brick,red,green} from '../east/oldHeadingtonFabric.js'
import {face,run,stack,gradedSill,sides,pi,oak} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {light,rubble,stoneSlates,dress,boards} from './standlakeFabric.js'
import {gate,pump} from './standlakeWalls.js'
import {parcel,path,gravel,clay} from '../../landscape/cover.js'
import {broadleaf,gardenTree} from '../../landscape/trees.js'
import {stMichael,stLawrence,stPeter} from './cumnorChurches.js'
import {hillFarms} from './cumnorFarms.js'

// NLS OS Berkshire SP4504 plot 108. NHLE 1368591. Keep the open
// recess between the two wings. The three shafts on the north gable
// turn diagonally on their common stone base. The listing records C20
// replacements downstairs. Use the older mullions as a guide for 1910.
function bear(){
  const g=run(-5090.5,2418.1,-5085.36,2401)
  const source='NLS OS SP4504 108. NHLE 1368591.'
  const range=(f,id,width,depth,rise)=>{
    f.w=width
    return streetRange({id:'cumnor/bear/'+id,period:1910,source,
      inferred:'Window dimensions, planked entrance, rear plan, stack heights and joinery before alterations.',
      wall:rubble,depth,eaves:5.22,roof:{rise,cover:stoneSlates},gableEnds:sides},f)
  }
  const wing=5.94,span=g.w-2*wing
  const hall=range(face(g,0,-2.02),'hall',span,6.78,3.15)
  const sill=gradedSill(hall.front,-1.51,1.148)
  hall.front.door({id:'entrance',x:-1.51,sill,width:1.148,height:2.044,kind:'boarded',paint:oak,trim:boards})
  hall.front.box(-1.51,sill+2.179,.041,1.785,.212,.31,oak)
  hall.front.box(-1.51,sill-.094,.149,1.365,.188,.498,dress)
  const window=(f,id,x,y,w,h,n)=>{
    f.opening({id,x,y,width:w,height:h,lights:n,rows:4,kind:'casement',trim:boards})
    f.box(x,y+h/2+.105,.027,w+.381,.204,.283,oak)
    f.box(x,y+h/2+.032,.153,w+.402,.059,.056,boards)
    for(let i=1;i<n;i++)f.box(x+w*(i/n-.5),y,-.035,.074,h,.132,oak)
    if(n===5)f.box(x,y+.164,-.031,w,.085,.137,oak)
  }
  window(hall.front,'hall',1.076,1.571,2.826,1.476,5)
  window(hall.front,'upper',.297,3.995,3.047,1.503,5)
  window(hall.rear,'rear',0,1.573,1.984,1.497,3)
  window(hall.rear,'loft',0,4.171,1.421,1.27,2)
  for(const k of sides){
    const x=k*(span+wing)/2
    const rangeFrame=face(g,x+wing/2,-4.4,pi/2)
    const {front,rear,ends}=range(rangeFrame,k<0?'south':'north',8.8,wing,3.29)
    const end=ends[-1]
    window(end,'lower',-.164,1.567,2.86,1.495,5)
    window(end,'upper',.074,4,2.932,1.492,5)
    window(end,'attic',0,6.288,1.715,1.072,3)
    window(ends[1],'rear',0,1.498,2.077,1.231,4)
    window(ends[1],'upper',0,3.994,2.04,1.327,4)
    const side=k>0?front:rear
    for(const u of [-2.35,2.35])light(side,'end-'+u,u,3.928,1.27,1.104,2,'casement',oak)
    if(k<0)stack(rangeFrame,2.79,8.18,-wing/2,2,brick)
    else{
      g.box(x,6.72,-.549,1.921,4.721,.961,dress)
      g.box(x,9.08,-.549,2.07,.18,1.09,dress)
      for(const u of [-.623,0,.623]){
        g.box(x+u,9.926,-.549,.379,1.57,.379,brick,pi/4)
        g.box(x+u,10.635,-.549,.427,.142,.427,red,pi/4)
      }
    }
  }
  parcel([g.survey(-9,.2),g.survey(-8,7),g.survey(9,7),g.survey(9,.2),
    g.survey(3,.2),g.survey(3,-2),g.survey(-3,-2),g.survey(-3,.2)],gravel)
  outbuilding(-5123.5,2416.3,-5100,2412.6,5.15,3.72)
  boundary([[-5123,2416],[-5122,2429],[-5096,2425]],1.13)
}

// County Series SP4504–4604. Hold the long interval east of the
// church and the former Hall site open. The OS fixes the shapes and
// groupings. Rural joinery and elevations away from listed fabric are
// provisional, following the working ranges at Standlake and Southmoor.
function village(s){
  bear()
  stMichael(s)
  // The open triangle is broken only at the north by the short row.
  house(-5027,2289,-5004,2285.1,6.4,4.72,2.97,stone,3)
  house(-4952,2292,-4937,2294.9,6.3,4.61,2.91,stone,2)
  house(-4931.7,2294.4,-4918,2297.4,6.88,4.56,2.51,lime,2)
  house(-4907,2298,-4893.7,2299,6.28,4.93,3.18,stone)
  outbuilding(-4884,2304.3,-4881.8,2282.6,4.93)
  house(-4988,2300,-5006,2301,5.34,4.21,2.24,stone,2)
  outbuilding(-4965,2311,-4968,2326,6.18)
  house(-4932.4,2313.5,-4957,2311.3,6.78,5.07,2.98,stone,3)
  // Plot 111 to the schoolroom, set well back behind the wall.
  boundary([[-4924,2313],[-4916,2315]],1.171)
  gate([-4916,2315],[-4912,2316],1,true)
  boundary([[-4912,2316],[-4880,2321]],1.171)
  path([[-4913,2306],[-4914,2316],[-4908,2325]],1.84)
  const school=run(-4889,2326.2,-4913,2324.5)
  const room=streetRange({id:'cumnor/school',wall:rubble,depth:6.14,eaves:4.43,roof:{rise:3.15,cover:stoneSlates},
    period:1910,source:'OS SP4604 school beside 120',inferred:'Light spacing, materials and roof heights.'},school)
  for(const x of [-9,-5.89,-2.78,3.69,6.8,9.91])light(room.front,'school-'+x,x,2.351,1.87,2.518,3,'square',dress)
  room.front.door({id:'school-door',x:.451,width:1.246,height:2.395,kind:'boarded',paint:green})
  stack(school,-11,7.191,-3.07,2,stone)
  house(-4879.5,2326,-4880.7,2340,5.59,5.51,2.61,stone)
  house(-4802,2327,-4801,2340,8.33,5.68,3.47,buff)
  outbuilding(-4787,2343,-4763,2345,4.28)
  path([[-4824,2329],[-4817,2333],[-4802,2333]],2.63)
  house(-4680,2309,-4676,2291,6.56,4.81,2.95,red,2)
  house(-4658,2319,-4656.1,2309,7.97,5.61,2.65,brick,1,'villa')
  // East arm beside the Vine Inn and smithy.
  house(-4756,2397,-4767,2386,9.31,5.61,2.53,stone)
  house(-4780,2403,-4771,2400,5.23,4.41,2.32,lime,2)
  house(-4738,2404,-4728,2423,6.61,4.52,2.72,stone,3)
  outbuilding(-4719,2441,-4710.4,2458,6.21,3.54,2.571,brick)
  house(-4718,2485,-4723,2470,5,4.19,2.32,stone,2)
  house(-4695,2492,-4685,2516,6,4.79,2.51,stone,3)
  house(-4682.4,2536,-4674.5,2553,7.32,5.09,2.74,brick,2)
  house(-4800,2302,-4797,2291,5.1,4.22,2.51,stone)
  // Post office (OS at the bend), the two angular folds and the
  // terrace beside the Bear. Private forecourts, no raised pavement.
  house(-5046.2,2322,-5037,2326,6.87,5.28,2.87,stone)
  house(-5038,2353.3,-5046.4,2351,5.4,4.74,2.33,brick)
  house(-5098,2314.1,-5083,2312,5.7,4.57,2.46,stone,2)
  outbuilding(-5126,2305,-5108,2304,6.66)
  outbuilding(-5092.3,2301.4,-5091,2289,6.15)
  house(-5099,2359,-5083,2360.6,6.98,4.882,2.61,stone,2)
  house(-5083.4,2388,-5078.4,2361,5.83,4.95,2.881,stone,4)
  outbuilding(-5125,2358,-5110,2359,4.74)
  outbuilding(-5108,2361,-5109,2381,6.17)
  parcel([[-5104,2361],[-5090,2363],[-5094,2384],[-5106,2383]],clay)
  house(-5097,2428,-5101.2,2445,6.413,4.21,2.33,stone,3)
  parcel([[-5081,2304],[-5069,2290],[-5025,2291],[-5056,2307]],gravel)
  broadleaf(s,-5074,2325,9.17)
  broadleaf(s,-4915,2353,11.69)
  broadleaf(s,-4786,2324,8.88)
  broadleaf(s,-5022,2379,12.57)
}

function southEnd(s){
  // Cut's End, Manor Farm and the turning from Bablock Hythe.
  house(-5341,2581,-5327,2578,5.36,4.86,2.492,stone,2)
  outbuilding(-5334,2611,-5361,2610,5.1)
  outbuilding(-5379,2596,-5380,2577,4.15)
  outbuilding(-5350,2590,-5338,2587,6.11)
  outbuilding(-5402,2687,-5379,2689,6.14)
  path([[-5372,2601],[-5346,2603],[-5335,2607]],2.471,clay)
  house(-5393,2595,-5407,2598,6.5,4.13,2.489,stone,2)
  house(-5666,3323,-5672.5,3345,5.51,4.64,2.53,stone,3)
  house(-5752,3441,-5768,3470,6.89,4.81,2.642,brick,4)
  house(-5809,3615,-5819,3621,5.91,4.81,3.08,buff)
  house(-5257,1963,-5271,1938,7.72,5.112,3.11,stone,2)
  outbuilding(-5326,1970,-5283,1951,6.21,4.35)
  outbuilding(-5313,1994,-5327,1973,6.529)
  outbuilding(-5303,1970,-5292,1991,5.704)
  path([[-5269,1912],[-5280,1926],[-5278,1959],[-5283,1974],[-5304,1981]],3.31)
  house(-5265,2075,-5232.5,2053,6.733,4.96,2.86,stone,4)
  outbuilding(-5274,2043,-5267,2066,5.21)
  house(-5402,2122,-5390,2111,5.11,4.57,2.91,stone,2)
  house(-5423,2255,-5403,2248,5.65,4.79,2.487,lime,2)
  outbuilding(-5360,2236,-5330,2220,5.96)
  outbuilding(-5344,2197,-5325,2211,5.68)
  house(-5131,2138,-5117,2162,5.63,4.57,2.96,stone,3)
  outbuilding(-5132,2146,-5153,2150,4.92)
  outbuilding(-5117,2172,-5135,2175,5.66)
  house(-5100,2141,-5075,2130,5.748,4.63,2.83,stone,3)
  house(-5084.5,2173,-5073,2190,7.49,5.048,2.85,brick,2)
  house(-5052,2208,-5029,2198,6.41,4.71,2.64,stone,3)
  house(-5074,2269,-5066,2288,6.54,5.059,2.734,buff,2)
  outbuilding(-5117,2224,-5101,2226,4.5)
  boundary([[-5121,2200],[-5104,2197],[-5099,2213]],1.073)
  pump(-5106,2123,.81)
  for(const p of [[-5187,2113,5.8],[-5246,1994,9.5],[-5380,2673,7.7],[-5432,2149,8.52]])gardenTree(s,...p)
}

// SP4701. Leave a gate beside the church and the passage between
// the two planted closes at Middle Farm. School massing from the plan.
function wootton(s){
  stPeter(s)
  house(-3340,4741,-3331,4718,6.92,4.931,2.471,stone,3)
  outbuilding(-3338,4741,-3346,4757,5.31)
  outbuilding(-3350,4730,-3341,4716,4.48)
  house(-3297,4704,-3337,4694,4.78,4.53,2.398,stone,6)
  house(-3278,4713,-3269,4716,6.58,4.58,2.31,red)
  house(-3270,4718,-3275,4736,7.71,4.19,3.41,stone,2)
  house(-3242,4701,-3231,4683,8.79,5.91,3.87,buff)
  outbuilding(-3224,4677,-3202,4687,6.63)
  path([[-3290,4703],[-3261,4709],[-3242,4711],[-3228,4710]],2.96)
  house(-3340,4797,-3327.8,4799,5.641,4.45,2.63,stone,2)
  house(-3357,4822,-3349,4806,5.82,4.35,2.67,stone,2)
  house(-3337,4828,-3329.5,4830,5.1,4.7,2.11,lime)
  outbuilding(-3334,4840,-3345,4839,5.76)
  // West-facing Methodist chapel gable.
  const chapel=run(-3348,4857,-3359,4837)
  const {ends}=streetRange({id:'wootton/chapel',period:1910,depth:6.247,eaves:4.87,
    source:'OS SP4701, Methodist Chapel, plot 152',inferred:'Material, fenestration and door position.',
    wall:rubble,roof:{rise:2.81,cover:stoneSlates},gableEnds:sides},chapel)
  ends[-1].door({id:'chapel',x:0,width:1.23,height:2.324,kind:'boarded',paint:green})
  for(const k of sides)light(ends[-1],'chapel-'+k,k*1.882,2.281,1.071,2.32,2,'square',dress)
  light(ends[-1],'loft',0,5.283,1.17,1.835,2,'square',dress)
  house(-3296,4937,-3300,4926,7.71,5.11,3.11,stone)
  outbuilding(-3280,4916,-3254,4907,7.186,4.22)
  outbuilding(-3273,4932,-3279,4917,6.032)
  outbuilding(-3256,4909,-3250,4926,6.1)
  outbuilding(-3313,4956,-3293,4952,5.323)
  outbuilding(-3244.4,4934,-3256,4937,8.011)
  path([[-3327,4944],[-3296,4940],[-3264,4933],[-3267,4922]],3.04,clay)
  gate([-3312,4940],[-3311,4946],-1)
  house(-3361,5019,-3383,5036,5.95,4.42,2.72,stone,3)
  outbuilding(-3334,4975,-3335,4987,6.511)
  // Manor Farm has two separate yards across the wedge east of the lane.
  outbuilding(-3371,5332,-3339,5320,6.214)
  outbuilding(-3367,5344,-3371,5333,6.536)
  outbuilding(-3336,5324,-3313,5310,6.928,4.746)
  house(-3288,5310,-3282,5329,8.12,5.34,3.254,stone)
  outbuilding(-3276,5341,-3260,5337,4.99)
  outbuilding(-3273,5368,-3277,5346,5.5)
  outbuilding(-3218,5352,-3205,5365,6.1)
  path([[-3462,5375],[-3417,5361],[-3372,5352],[-3343,5339]],2.96,clay)
  parcel([[-3381,5322],[-3313,5301],[-3297,5332],[-3374,5357]],clay)
  broadleaf(s,-3371,4772,10.2)
  broadleaf(s,-3374,5012,9.57)
  broadleaf(s,-3231,4733,12.4)
}

export function cumnor(s){
  village(s)
  southEnd(s)
  wootton(s)
  stLawrence()
  hillFarms(s)
}
