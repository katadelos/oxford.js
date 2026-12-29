import {house,outbuilding,boundary,belt,stone,buff,lime,brick,red,shell} from '../east/oldHeadingtonFabric.js'
import {run,face,pitch,opening,pi,iron,oak,slate} from '../../architecture/range.js'
import {gate} from './standlakeWalls.js'
import {path,parcel,lawn,gravel,clay} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

// OS Berkshire SP46–48 05–06. Plot positions and the open sides of
// the folds from the NLS 25-inch sheets. Heights, openings and cover
// inferred from the Oxfordshire village ranges. Keep 463a and b clear.
function deanCourt(s){
  house(-2897,523,-2881,521,6.14,4.71,2.71,stone,2)
  house(-2863,550,-2862,561,6.74,4.53,2.58,stone)
  house(-2921,551,-2910,553,4.95,4.541,2.186,brick)
  house(-2965,563,-2951,561,6.9,4.99,2.979,stone,2)
  outbuilding(-2930,570,-2902,568,4.29)
  house(-2825,510,-2824,499,4.72,4.33,2.57,stone)
  // The farm buildings at the Dean Court fork straddle the lane.
  house(-3391,632,-3372,624,7.521,4.913,2.98,stone,2)
  house(-3429,626,-3439,607,6.88,5.13,2.73,buff,2)
  house(-3440,635,-3424,638,6.71,4.46,2.99,stone)
  outbuilding(-3431,545,-3403,537,5.73)
  outbuilding(-3429,563,-3433,547,5.26)
  outbuilding(-3367,709,-3346,697,5.66)
  outbuilding(-3358,735,-3373,715,5.84)
  outbuilding(-3492,622,-3462,623,6.217)
  house(-3516,639,-3503,641,5.87,4.88,2.39,lime,2)
  path([[-3403,597],[-3410,557],[-3414,546]],2.91)
  parcel([[-3471,610],[-3442,608],[-3453,641],[-3489,656]],clay)
  // Noble's Hole, Red House, Woodend and Denman's.
  house(-3845,570,-3845,590,6.91,4.89,3.14,stone,2)
  outbuilding(-3855,570,-3846,572,6.97)
  outbuilding(-3861,600,-3838,604,5.59)
  house(-4092,437,-4129,437,7.341,4.98,2.99,red,4)
  outbuilding(-4141,438,-4144,453,6.03)
  outbuilding(-4133,456,-4111,458,4.12)
  house(-5158,-336,-5179,-345,5.93,4.87,2.861,stone,2)
  outbuilding(-5169,-332,-5178,-307,6.471,4.03)
  outbuilding(-5192,-295,-5178,-291,5.1)
  house(-4646,994,-4659,991,7.105,4.711,2.856,stone)
  outbuilding(-4633,1020,-4628,999,5.684)
  outbuilding(-4607,1027,-4629,1020,5.237)
  path([[-4647,784],[-4622,882],[-4629,972],[-4640,996]],2.316,clay)
  belt(s,[[-3508,619],[-3476,673],[-3454,691]],10.95,17)
}

// The many thin divided rectangles above the road at Chawley Works
// are separate from the two longer pairs on the clay-pit side. Read as
// drying sheds. Kiln, flues, framing and the open bays are conjectural.
function chawley(){
  const works=run(-3615,2099,-3560,2077)
  shell(works,12.78,4.47,3.321,brick,slate)
  for(let j=-4;j<=4;j++)opening(works,5.907*j,2.083,3.752,2.399,5,3,iron)
  const flue=face(works,12,-12.74)
  flue.box(0,2.4,0,3.39,7.92,3.39,red)
  flue.cyl(0,14.2,0,.962,1.52,16.21,brick,12)
  flue.cyl(0,22.3,0,1.094,1.041,.74,red,12)
  flue.cyl(0,22.69,0,.877,.877,.063,iron,12)
  flue.obstacle(0,0,3.41,3.41)
  const drying=(a,b,A,B,d)=>{
    const f=run(a,b,A,B),n=Math.round(f.w/3.6)
    pitch(f,0,3.21,-d/2,f.w+.32,d+.48,1.358,'#73675b',brick,[])
    for(const z of [0,-d]){
      f.box(0,3.126,z,f.w,.181,.18,oak)
      for(let i=0;i<=n;i++){
        const x=f.w*(i/n-.5)
        f.box(x,.99,z,.172,4.27,.172,oak)
        f.obstacle(x,z,.18,.18)
        if(i%3===0)f.beam(x,2.19,z,x+(i===n?-.93:.93),3.08,z,.115,oak)
      }
    }
    for(let i=0;i<n;i+=2){
      const x=f.w*((i+.5)/n-.5)
      f.box(x,.394,-d/2,2.485,1.632,d*.75,brick)
      f.obstacle(x,-d/2,2.485,d*.75)
    }
  }
  drying(-3744,2021,-3705,2005,6.63)
  drying(-3739,2046,-3713,2035,5.86)
  drying(-3767,2064,-3747,2058,5.39)
  drying(-3649,2191,-3591,2248,6.78)
  drying(-3616,2173,-3544,2245,5.43)
  parcel([[-3783,2041],[-3698,1994],[-3601,2060],[-3597,2114],[-3690,2143]],clay)
  outbuilding(-3652,2105,-3612,2089,6.462)
  outbuilding(-3789,2071,-3778,2063,7.29)
  // Chawley Row and the separate farms above the brickfield.
  house(-4175,2231,-4134,2216,7.011,4.89,2.88,brick,6)
  path([[-4155,2251],[-4159,2224]],2.163)
  house(-3859,1964,-3841,1946,7.11,4.551,2.816,stone,3)
  outbuilding(-3838,1949,-3810,1977,5.642)
  outbuilding(-3903,1897,-3921,1870,6.21)
  house(-3942,1848,-3928,1840,7.21,4.911,3.2,stone)
  outbuilding(-3978,1829,-3952,1827,6.88)
  outbuilding(-3904,1864,-3911,1837,6.66)
  house(-4147,1744,-4121,1753,5.94,4.56,2.487,stone,3)
  outbuilding(-4137,1754,-4114,1762,5.41)
  outbuilding(-4110,1764,-4106,1756,4.9)
  house(-3416,1869,-3398,1860,6.3,4.56,2.768,stone,2)
  outbuilding(-2871,2158,-2847,2166,6.13)
}

// SP4501–4603. Bradley Farm has a pair of long detached ranges
// facing one another. On the turnpike the Greyhound occupies the
// point of the triangle and Long's Farm the opposite unbroken verge.
function besselsLeigh(s){
  house(-4522,3248,-4518,3269,7.87,5.46,3.176,stone)
  outbuilding(-4594,3242,-4559,3231,6.483,4.11)
  outbuilding(-4562,3258,-4568,3237,5.573)
  outbuilding(-4534,3296,-4538,3270,6.66,4.12)
  outbuilding(-4586,3281,-4605,3288,5.56)
  parcel([[-4609,3244],[-4550,3222],[-4514,3283],[-4560,3310]],clay)
  path([[-4726,3253],[-4644,3246],[-4607,3254],[-4555,3258]],3.162,clay)
  house(-4720,4124,-4719,4154,7.652,4.852,2.774,brick,4)
  outbuilding(-4697,4130,-4698,4116,6.71)
  house(-5310,4444,-5300,4465,7.376,5.12,3.306,buff)
  house(-5231,4576,-5214,4585,5.89,4.54,2.57,stone,2)
  outbuilding(-5254,4568,-5267,4594,6.14,4.1)
  outbuilding(-5267,4595,-5279,4618,5.435)
  outbuilding(-5250,4590,-5257,4606,5.763)
  outbuilding(-5229,4593,-5251,4579,4.95)
  path([[-5244,4573],[-5249,4584],[-5265,4604]],2.935)
  house(-5168,4601,-5145,4607,5.748,4.11,2.54,stone,3,'thatch')
  house(-5124,4609,-5113,4613,6.556,4.772,2.71,stone)
  house(-5044,4680,-5023,4702,7.957,5.381,3.777,stone)
  outbuilding(-5014,4698,-5005,4688,5.7)
  outbuilding(-5030,4667,-5020,4681,6.56)
  parcel([[-5043,4682],[-5024,4703],[-5004,4701],[-5006,4719],[-5046,4693]],gravel)
  house(-5094,4847,-5105,4869,5.82,4.56,2.433,stone,3)
  broadleaf(s,-5087,4613,10.48)
  broadleaf(s,-5066,4638,9.89)
  // Great Park Farm and the Rectory below the bend.
  outbuilding(-5041,5601,-4997,5601,6.91,4.52)
  outbuilding(-5039,5602,-5042,5629,6.39)
  outbuilding(-5001,5628,-5002,5602,6.82)
  house(-5047,5646,-5020,5646,7.119,5.127,3.142,stone)
  path([[-4971,5609],[-4993,5638],[-5027,5636]],3.052,clay)
  house(-5408,5724,-5421,5701,8.731,5.532,3.67,buff)
  outbuilding(-5415,5736,-5396,5758,5.116)
  outbuilding(-5712,5813,-5690,5827,6.67)
  path([[-5750,5704],[-5785,5767],[-5757,5797],[-5710,5820]],2.96,clay)
}

function henwood(){
  // SP4702. Keep the opening in the uphill corner of Henwood's fold.
  house(-3718,3622,-3706,3634,7.63,5.14,2.943,stone)
  outbuilding(-3752,3654,-3727,3632,6.457)
  outbuilding(-3744,3671,-3757,3658,5.315)
  outbuilding(-3735,3643,-3721,3657,5.73,4.01)
  parcel([[-3761,3656],[-3734,3629],[-3714,3652],[-3739,3679]],clay)
  path([[-3786,3679],[-3768,3656],[-3743,3652]],2.91)
  gate([-3769,3653],[-3768,3658],-1)
  house(-4010,4243,-4001,4266,6.12,4.637,2.837,stone,3)
  house(-3992,4271,-3982,4289,6.13,4.834,2.57,brick,2)
  outbuilding(-3945,4318,-3942,4340,5.737)
  house(-4141,4498,-4124,4484,6.88,4.893,3.151,stone)
  outbuilding(-4134,4504,-4111,4518,5.997)
  outbuilding(-4189,4525,-4151,4500,5.481)
  house(-3890,4626,-3875,4618,6.81,4.63,2.839,stone)
  outbuilding(-3874,4618,-3859,4609,6.281)
  path([[-3906,4599],[-3924,4572],[-3962,4563],[-4001,4560],[-4041,4550],[-4102,4501]],2.71,clay)
  // The two farms lie either side of the road above Wootton.
  outbuilding(-3208,4403,-3177,4377,5.821)
  house(-3175,4379,-3162,4390,7.54,5.154,2.553,stone)
  outbuilding(-3098,4450,-3080,4463,5.686)
  outbuilding(-3050,4466,-3065,4482,6.9)
  house(-3069,4437,-3047,4450,6.132,4.81,2.86,buff)
  path([[-3150,4406],[-3103,4435],[-3074,4452]],3.19)
  house(-3313,4550,-3298,4569,5.95,4.481,2.48,stone,3)
  outbuilding(-3314,4587,-3338,4557,5.07)
}

// SP4702–4901. Isolated villas on the broken ground above Foxcombe.
// Hipped masses and the depth of garden planting are provisional.
function boarsHill(s){
  house(-3243,3377,-3223,3365,7.17,5.921,3.391,buff,1,'villa')
  house(-3117,3382,-3103,3396,6.81,5.157,3.475,red)
  outbuilding(-3090,3346,-3058,3329,6.28,4.1)
  outbuilding(-3054,3333,-3034,3356,5.97)
  outbuilding(-3069,3369,-3091,3351,7.754)
  house(-2973,3389,-2944,3383,10.317,7.56,4.89,red,1,'villa')
  house(-2959,3363,-2954,3372,8.47,6.83,3.5,buff)
  path([[-3082,3373],[-3118,3413],[-3217,3479],[-3247,3441],[-3227,3379]],3.113)
  house(-2465,3211,-2424,3203,6.874,5.64,3.263,stone,3)
  outbuilding(-2464,3239,-2469,3214,5.11)
  outbuilding(-2435,3183,-2458,3188,6.5)
  house(-2634,3621,-2622,3632,6.32,4.637,2.531,stone)
  outbuilding(-2619,3632,-2603,3646,6.751)
  outbuilding(-2614,3618,-2597,3631,5.388)
  house(-2718,3752,-2733,3740,6.15,5.158,3.041,red)
  house(-2529,4038,-2534,4023,6.75,4.97,3.37,brick)
  house(-2523,4316,-2513,4337,5.221,4.74,2.811,brick,3)
  house(-2561,4475,-2541,4478,6.11,4.71,2.71,brick,3)
  house(-2664,4440,-2691,4414,5.47,4.211,2.88,stone,4)
  house(-2578,4586,-2594,4589,6.981,5.14,2.933,brick,2)
  house(-2470,4551,-2449,4560,8.23,6.41,3.841,red,1,'villa')
  house(-2328,4448,-2317,4443,7.2,5.771,3.28,stone,1,'villa')
  house(-2327,4485,-2318,4473,6.79,5.09,2.83,brick)
  house(-2002,4382,-1969,4376,11.372,6.273,4.415,buff,1,'villa')
  house(-1978,4417,-1944,4432,8.224,6.137,3.631,red,2)
  house(-1864,4458,-1880,4451,7.487,5.873,3.192,red)
  house(-1753,4507,-1724,4514,8.05,5.224,3.075,stone,2)
  house(-1453,4552,-1420,4538,11.615,6.53,4.291,brick,1,'villa')
  house(-1390,4465,-1362,4456,9.13,6.157,3.871,stone,1,'villa')
  house(-1320,4450,-1285,4448,10.412,6.331,3.247,red,1,'villa')
  house(-1359,4342,-1341,4343,8.44,5.835,3.98,brick,1,'villa')
  house(-1612,4696,-1618,4724,8.781,6.733,3.715,red,1,'villa')
  house(-1667,4869,-1651,4889,8.11,6.167,3.621,buff,1,'villa')
  house(-1805,4958,-1829,4945,9.04,6.253,4.042,brick,1,'villa')
  house(-1981,4982,-2004,4976,7.61,5.141,3.109,stone)
  house(-2057,5059,-2042,5069,7.074,5.253,3.48,brick)
  path([[-1975,4356],[-1948,4402],[-1956,4418]],3.251)
  path([[-1409,4434],[-1430,4483],[-1437,4544]],3.37)
  path([[-1303,4368],[-1303,4400],[-1301,4442]],2.771)
  belt(s,[[-1570,4582],[-1458,4591],[-1393,4576]],10.9,16.9)
  belt(s,[[-2026,4424],[-2076,4462],[-2064,4491]],12.76,11.39)
}

function sunningwell(s){
  outbuilding(-2477,5872,-2429,5874,8.155,4.333)
  outbuilding(-2431,5897,-2474,5902,5.867)
  house(-2404,5897,-2390,5894,6.318,5.123,3.152,stone)
  // Bayworth roadside buildings and dispersed farms above the hamlet.
  house(-1023,5163,-1003,5147,6.017,4.45,2.33,stone,3)
  house(-981,5216,-962,5229,6.628,4.673,2.54,brick,3)
  house(-875,5267,-891,5257,7.716,4.513,2.93,lime,2)
  house(-805,5091,-784,5088,6.113,4.877,3.119,stone)
  outbuilding(-800,5123,-781,5121,5.79)
  path([[-893,5245],[-864,5215],[-799,5143],[-795,5113]],2.82)
  // Church Farm north of the bend, school, rectory and the row by
  // St Leonard's. The tower and the churchyard belong to Sunningwell.
  house(-1275,5820,-1283,5839,7.33,4.883,2.99,stone)
  outbuilding(-1293,5793,-1306,5781,5.381)
  house(-1383,5867,-1360,5859,7.81,4.921,3.43,stone)
  outbuilding(-1378,5877,-1354,5871,4.93)
  outbuilding(-1379,5853,-1390,5836,6.138)
  path([[-1340,5908],[-1352,5886],[-1366,5875]],2.922)
  house(-1468,5925,-1450,5909,7.43,4.133,3.36,red)
  house(-1503,5944,-1518,5929,5.321,4.72,2.631,stone,3)
  house(-1538,5929,-1520,5944,6.149,4.817,2.751,stone,3)
  house(-1354,5951,-1337,5968,8.42,5.912,3.617,buff)
  outbuilding(-1369,5983,-1354,5974,6.842)
  boundary([[-1342,5922],[-1317,5937],[-1289,5963]],.912)
  parcel([[-1336,5927],[-1308,5951],[-1350,5993],[-1394,5976]],lawn)
  path([[-1336,5911],[-1348,5936],[-1340,5960]],2.93)
  broadleaf(s,-1314,5964,11.38)
  broadleaf(s,-1376,5956,9.75)
}

export function hillFarms(s){
  deanCourt(s)
  chawley()
  besselsLeigh(s)
  henwood()
  boarsHill(s)
  sunningwell(s)
}
