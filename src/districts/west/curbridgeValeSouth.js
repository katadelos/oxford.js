import {cottages,yard,rubble,honey,tile,reed,brick} from './bamptonFabric.js'
import {farm,home,grey,flags,straw} from './astonLanes.js'
import {coteHouse} from './curbridgeValeSouthCote.js'
import {boundary} from '../east/oldHeadingtonFabric.js'
import {groundLevel,run,sides,slate} from '../../architecture/range.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {treeSeed} from '../../landscape/v2/random.js'

// OS SP29–35/02–04, c.1905. NLS mosaic. The hatch distinguishes an
// open yard from a roof. It does not identify the arrangement of doors,
// the crops, or the eaves levels. Use the adjoining Aston and Bampton
// joinery for the smaller ranges. All these elevations are provisional.
function stand(g,species,stems){
  plantStand(g,stems.map(([a,b,height])=>({a,b,height,species,seed:treeSeed(a,b)})))
}

// Planks sit on the uninterrupted walking grade across a short culvert.
// The level at either end follows the field path rather than the brook.
export function boards(a,b,x,z,width){
  const f=run(a,b,x,z),n=Math.ceil(f.w/.235),step=f.w/n
  for(let i=0;i<n;i++){
    const u=(i+.5)*step-f.w/2,h=groundLevel(f,u,0)
    f.box(u,h+.027,0,step-.009,.112,width,'#968160')
    for(const k of sides)f.cyl(u,h+.081,k*(width/2-.21),.019,.019,.012,'#453d30',7)
  }
  for(const k of sides){
    const v=k*width/2,m=Math.ceil(f.w/2.1)
    for(let i=0;i<=m;i++){
      const u=i*f.w/m-f.w/2,h=groundLevel(f,u,v)
      f.box(u,h+.41,v,.111,1.37,.107,'#685440')
      if(!i)continue
      const start=u-f.w/m
      for(const y of [.46,1.04])f.beam(start,groundLevel(f,start,v)+y,v,u,h+y,v,.094,'#7a694d')
    }
    f.obstacle(0,v,f.w,.117)
  }
}

function upperFields(g){
  // The north yard of 348 is split into three narrow pens and an
  // open-ended court. Let the path run left of the dwelling to the wood.
  const source='NLS OS 25-inch SP3003 plot 348 and plantation 345'
  yard('bridle/pen',[-20651.6,2698.7,-20640.2,2691.2],6.16,3.51,2.54,[.85,-3.7],rubble,{source})
  yard('bridle/byre',[-20639.9,2691.1,-20624.48,2713.3],4.41,2.84,1.66,[-8.8,-1.6,5.13,10.6],honey,{source})
  yard('bridle/store',[-20632.9,2719.3,-20625.11,2713.87],4.62,2.91,2.16,[1.21],rubble,{source})
  cottages('bridle/house',[-20623.92,2730.12,-20617.8,2739.13],7.11,4.64,2.91,[11],rubble,tile,{ends:[1],source})
  boundary([[-20650,2699],[-20645,2706],[-20633,2698]],1.26)
  boundary([[-20644,2708],[-20639,2716],[-20628,2709]],1.17)
  path([[-20642,2722],[-20637,2726],[-20626,2719],[-20621,2726]],2.43)
  stand(g,'ash',[[-20656,2688,10.21],[-20608,2719,9.45],[-20612,2732,7.48]])
  // The lettering here is "Windmill House". No mill is shown.
  cottages('station-road/windmill',[-19607.7,2655.4,-19593.1,2649.7],6.01,4.79,3.07,[14.9],honey,tile,
    {ends:[-1],source:'NLS OS 25-inch, Bampton 488, BM 250.2'})
  yard('station-road/ell',[-19606.2,2648.1,-19601.1,2646.02],4.38,3.65,2.33,[0],rubble,{stall:true})
  path([[-19628,2656],[-19615,2666],[-19598,2659],[-19600,2652]],2.32)
  boundary([[-19619,2648],[-19575,2630],[-19572,2656],[-19611,2672]],1.18)
  // The two bends of Highmoor Brook remain visible through the bridge.
  boards(-20263.8,2490.65,-20251.8,2490.75,1.73)
  stand(g,'pollard',[[-20291,2460,7.12],[-20267,2477,8.28],[-20263,2519,6.8],[-20244,2508,8.4],
    [-20453,2475,9.52],[-20358,2544,7.57],[-20328,2558,8.81]])
  stand(g,'elm',[[-20505,2459,12.82],[-20497,2456,10.73],[-20491,2467,8.4],[-20540,2452,12]])
}

function weald(g){
  // OS SP3002 279. A deep court west of the well, and the long
  // cross-bank separating it from the two lower buildings on the bend.
  const source='NLS OS 25-inch SP3002, Weald 279, BM 238.6'
  const id=name=>'weald/folds/'+name
  cottages(id('bend'),[-20125.3,4210.44,-20114,4194.23],5.23,4.95,2.56,[6.64,-6.59,6.08],rubble,tile,
    {source,ends:[1]})
  cottages(id('corner'),[-20116.36,4189.64,-20109.8,4174.37],6.41,5.48,3.28,[16.62],honey,tile,
    {source,ends:[-1],sash:true})
  yard(id('stable'),[-20130.7,4195.4,-20122.48,4175.55],5.11,3.53,2.29,[4.64,-7.45,.56],rubble,{source})
  yard(id('byre'),[-20170.91,4170.73,-20145.1,4204.8],4.03,2.72,1.92,[-12.2,-4.98,4.4,13.91],rubble,{source})
  yard(id('stack'),[-20189.6,4204.53,-20169.04,4191.62],7.16,4.82,3.03,[.4,-8.83,8.41],honey,{source})
  yard(id('west'),[-20203.83,4182.89,-20208.42,4163.76],5.03,3.86,2.17,[4.42,-3.2],rubble,{source})
  yard(id('south'),[-20177.1,4225.2,-20154.42,4209.14],4.5,3.25,2.12,[-1.95,5.63,-9.58],rubble,{source})
  yard(id('stalls'),[-20224.33,4248.31,-20213.09,4230.46],5.06,2.72,1.82,[1.7,-6.22,7.73],rubble,{source})
  yard(id('well'),[-20172.04,4254.71,-20198.92,4237.15],4.8,3.61,2.13,[5.3,-13.82,-4.85],honey,{source})
  yard(id('lower'),[-20221.45,4256.1,-20194.68,4275.56],4.63,4.02,2.19,[.92,11.82,-9.08],rubble,{source})
  path([[-20154,4241],[-20165,4231],[-20175,4222],[-20184,4210],[-20191,4195]],3.27)
  path([[-20125,4228],[-20132,4217],[-20140,4206],[-20148,4197]],3.12)
  boundary([[-20207,4164],[-20255,4201],[-20227,4247]],1.36)
  boundary([[-20156,4213],[-20143,4222],[-20136,4217]],1.08)
  boundary([[-20123,4153],[-20114,4163],[-20097,4159]],1.23)
  parcel([[-20216,4252],[-20204,4244],[-20182,4258],[-20194,4271]],gravel)
  // Separate households on the open side of the road at 282, a
  // second group at 253. The gap in between is the lane to the meadows.
  cottages(id('orchard'),[-20063.63,4155.64,-20049.57,4162.45],5.45,4.78,2.53,[7.41,-8.21],rubble,reed,{source,ends:[-1]})
  cottages(id('pump'),[-20200.44,4311.29,-20181.36,4322.45],6.15,4.73,2.75,[7.68,-6.41,7.9],honey,tile,{source})
  yard(id('pump-west'),[-20210.13,4331,-20187.26,4340.49],4.13,2.78,1.87,[3.12,-6.57,9],rubble,{source})
  cottages(id('last'),[-20226.82,4379.7,-20216.13,4385.24],6.27,4.52,2.92,[11.85],rubble,tile,{source})
  path([[-20206,4297],[-20200,4301],[-20187,4309],[-20195,4326]],2.66)
  // OS 315 and 286. Retain the little run of farm doors facing
  // the Manor footpath. College Farm already owns the turn farther up.
  cottages(id('upper'),[-19943.9,3909.38,-19917.2,3916.71],5.68,4.58,2.58,[6.58,7.8,-6.3,-7.12],brick,slate,{source})
  yard(id('upper-west'),[-19941,3928,-19941.7,3915.3],5.05,3.11,2.07,[-1.86,4.63],rubble,{source})
  cottages(id('east'),[-19905.67,3966.71,-19894.52,3952.32],6.17,4.78,2.57,[8.53,-9.42],rubble,tile,{source})
  yard(id('east-store'),[-19926.4,3983.8,-19913.07,3990.9],3.64,2.43,1.47,[1.3,-4.26],rubble,{source})
  path([[-19919,3939],[-19929,3933],[-19938,3920]],2.61)
  stand(g,'orchard',[[-20073,4169,5.93],[-20066,4176,5.57],[-20054,4178,6.12],
    [-20080,4180,6.61],[-20062,4193,5.54],[-20087,4191,5.62],[-20077,4203,5.6],[-20071,4216,5.12]])
  stand(g,'elm',[[-20210,4275,10.4],[-20174,4237,11.63],[-20125,4143,11.38],[-20100,4277,12.1]])
}

function eastYards(g){
  // The missing terminal of the long track in 62, an outlying fold
  // above the laundry. A gate in the south wall opens onto this track.
  farm('closes/62-west',[-17426.15,3045.62,-17435.62,3035.54],4.46,3.17,2.08,[[4.21,2.63],[10.5,1.37]],
    {source:'OS SP3303, 62'})
  farm('closes/62-north',[-17435.55,3035.48,-17416.04,3018.62],4.22,3.61,2.84,
    [[5.67,2.87],[19.36,3.27]],{vents:[2,11,14,23],source:'OS SP3303, 62'})
  boundary([[-17416,3019],[-17404,3032],[-17420,3044]],1.31)
  // The north-south cross passage of 76 is the end of the public
  // footpath from Bull Lane. Avoid the parallel pens to either side.
  const source='NLS OS SP3503 parcels 72–76, BM 217.9'
  const id=name=>'cote-fold/'+name
  farm(id('barn'),[-16048.9,3056.82,-16008.45,3049.27],5.72,4.68,2.91,
    [[5.1,1.82],[15,3.54],[27.57,3.39],[38.66,1.48]],{back:[15,3.54],loft:1,source,vents:[8.7,10.2,20,24,32,34]})
  farm(id('west'),[-16048,3076.3,-16053,3057.8],4.25,2.72,1.82,[[5.74,2.44],[12,1.23]],{source})
  farm(id('mid'),[-16032.55,3054.3,-16030.84,3067.87],5.6,3.18,2.41,[[4.33,1.51],[10.68,2.63]],{source})
  farm(id('north'),[-16054.2,3040.04,-16042.53,3038.1],5.55,2.77,2.16,[[5.31,3.16]],{source})
  farm(id('stores'),[-16005,3046.21,-15985.86,3042.51],3.87,2.52,1.64,
    [[4.52,2.16],[16.32,1.48]],{source,vents:[9,11.81]})
  home(id('yard-house'),[-15997.72,3071.89,-16013.46,3072.71],6.84,5.33,2.69,[2.34,12.86],[7.76],
    [2.39,7.73,12.61],[.64,15.09],{source,wall:grey,rearLights:[3.28,7.46,11.74],rearDoor:5.52})
  farm(id('south'),[-16025.91,3097.41,-16028.65,3078.08],5.19,3.12,2.16,
    [[2.57,1.41],[8.56,3.05],[15.33,1.94]],{source,vents:[5.3,11.76]})
  path([[-15930,3063],[-15981,3067],[-16010,3067],[-16021,3068]],3.1,gravel)
  boundary([[-16004,3045],[-16001,3057],[-15986,3054],[-15986,3042]],1.15)
  boundary([[-16046,3078],[-16041,3086],[-16012,3114],[-15926,3067]],1.1)
  home(id('lodge'),[-15887.01,3042.45,-15887.29,3031.2],10.03,5.29,3.04,[1.99,9.31],[5.23],
    [1.94,5.11,9.23],[.72,10.69],{source,wall:grey,cover:flags,rearLights:[2.83,8.13],left:[[-1.62,1.37],[1.69,4.22]]})
  farm(id('lodge-wing'),[-15877,3023.12,-15876.93,3042.7],4.27,3.52,1.97,
    [[2,1.41],[6.56,2.18],[15.28,1.27]],{source})
  path([[-15919,3054],[-15903,3050],[-15895,3036],[-15887,3036]],2.17)
  boundary([[-15912,3044],[-15914,3022],[-15862,3020],[-15860.32,3043]],1.22)
  stand(g,'oak',[[-15872,3042,11.56],[-15898,3022,10.73],[-16018,3021,12.84],[-16031,3099,11.6]])
}

function coteCrofts(){
  // OS 139 and 140 are different orchards. The gate under the long
  // barn leads into the space between them. The planting, 140 wall
  // and hedge behind the south cottage in 191 belong to astonCloses.
  const source='NLS OS 25-inch, Cote 139–142 and 191. AHG Elm Barn in Cote used as local analogue'
  home('croft/pair',[-15737.41,3753.04,-15733.57,3760.72],6.08,4.66,2.44,
    [1.74,6.65],[4.32],[1.73,6.63],[.72,7.83],{source,wall:grey,right:[[.5,3.71]]})
  farm('croft/140',[-15745.47,3743.82,-15760.52,3751.26],4.66,3.14,1.92,
    [[3.2,1.47],[11.61,3.03]],{source})
  home('croft/139',[-15821.6,3800.6,-15793.71,3794.51],5.07,4.16,3.24,
    [1.96,6.18,11.06,17.83,21.46,26.42],[4.16,14.36,23.94],
    [1.63,11.11,17.56,26.22],[.66,9.04,19.3,27.9],{source,cover:straw,rearLights:[2.21,10.54,17.74,26.54]})
  farm('croft/139-west',[-15810.5,3821.15,-15817.62,3806.61],6.17,3.13,2.41,[[4.1,2.66],[11.91,1.31]],{source})
  farm('croft/139-granary',[-15791.77,3835.24,-15799.76,3837.31],11.35,3.67,2.78,[[4.2,2.91]],{source})
  farm('croft/road',[-15715.23,3829.02,-15700.42,3824.47],3.98,2.43,1.71,[[5.87,3.04],[11.83,1.22]],{source})
  home('croft/191',[-15683.56,3857.13,-15671.44,3875.71],5.65,4.88,2.44,[2.14,8.67,13.33,20.31],
    [5.13,17.54],[2,8.34,13.61,20.44],[.67,11.17,21.47],{source,cover:slate,wall:grey,rearLights:[1.72,8.4,15.35]})
  path([[-15700,3804],[-15722,3809],[-15747,3810],[-15796,3815],[-15806,3810],[-15806,3800]],2.79)
  boundary([[-15754,3779],[-15730,3772]],1.02)
  boundary([[-15725,3785],[-15717,3801]],.97)
  boundary([[-15709,3814],[-15696,3831],[-15738,3837],[-15817,3841]],.89)
  home('croft/203',[-15553.87,4058.7,-15533.38,4072.2],6.21,4.55,2.71,
    [1.78,9.51,14.91,21.51],[5.61,18.33],[1.91,9.62,15.43,21.48],[.67,11.82,23.71],
    {source:'NLS OS 25-inch SP3502 plot 203',wall:grey,cover:flags,rearLights:[2.12,9.58,14.68,21.94]})
  farm('croft/195',[-15490.02,4078.21,-15482.23,4084.73],5.19,3.12,2.16,[[4.18,2.93]],{source:'NLS OS 25-inch SP3502 plot 195'})
}

// OS SP2903–3502: field numbers follow the sheets. Enclosure lines are
// separate from the treatment. Use long bouts against the road and
// shorter ones along the streams, keeping the flood meadow open.
function closes(g){
  farmlandV2(g,{parcels:[
    {id:344,use:'arable',edge:2,points:[[-21326,2591],[-21249,2593],[-21159,2456],
      [-21059,2466],[-20973,2672],[-20884,2901],[-20904,2923],[-21035,2927],[-21214,2955]]},
    {id:336,use:'hay',points:[[-21185,2963],[-21021,2939],[-20880,2915],[-20727,3248],[-20923,3331],
      [-20873,3446],[-20920,3458],[-21094,3581],[-21246,3481],[-21070,3379]]},
    {id:294,use:'arable',edge:2,points:[[-21227,3951],[-21119,3855],[-20903,3787],[-20841,3747],
      [-20752,3789],[-20662,3898],[-21065,4176]]},
    {id:291,use:'pasture',points:[[-20590,3976],[-20473,3895],[-20276,3846],[-20242,3973],
      [-20341,4009],[-20264,4116],[-20360,4220],[-20418,4162],[-20486,4147]]},
    {id:285,use:'hay',points:[[-19942,4023],[-19819,4116],[-19914,4214],[-20054,4121]]},
    {id:282,use:'orchard',points:[[-20076,4162],[-20026,4184],[-20073,4224],[-20097,4205]]},
    {id:470,use:'arable',edge:1,points:[[-18861,2516],[-18552,2514],[-18546,2693],[-18861,2709]]},
    {id:467,use:'arable',edge:0,points:[[-18022,2491],[-17824,2489],[-17814,2583],[-18022,2609]]},
    {id:466,use:'pasture',points:[[-18021,2621],[-17813,2595],[-17788,2714],[-17865,2772],
      [-17918,2849],[-18011,2915],[-18025,2835]]},
    {id:45,use:'arable',edge:0,points:[[-17777,2726],[-17556,3216],[-17734,3390],[-17867,3230],
      [-17967,3063],[-18001,2930]]},
    {id:393,use:'hay',points:[[-17810,3560],[-17737,3416],[-17646,3514],[-17673,3603]]},
    {id:190,use:'arable',edge:1,points:[[-17816,3580],[-17675,3629],[-17548,3624],[-17497,3657],
      [-17473,4303],[-17718,4006],[-17971,3830]]},
    {id:81,use:'hay',points:[[-16780,2834],[-16745,2835],[-16657,2854],[-16525,2952],
      [-16655,2977],[-16789,3021],[-16834,3052],[-16850,3007]]},
    {id:67,use:'arable',edge:1,points:[[-16349,2724],[-16063,2464],[-15983,2458],[-15964,2733],[-16320,2845]]},
    {id:68,use:'pasture',points:[[-15948,2593],[-15598,2536],[-15578,2748],[-15931,2783]]},
    {id:136,use:'hay',points:[[-15782,3062],[-15507,3064],[-15558,3280],[-15780,3269],[-15792,3159]]},
    {id:192,use:'arable',edge:0,points:[[-15674,3829],[-15154,3819],[-15169,3892],[-15492,3926],[-15619,3931]]},
    {id:204,use:'hay',points:[[-15794,3966],[-15640,3927],[-15570,4022],[-15616,4111],[-15765,4119]]}
  ]})
  // At both F.B.s the path changes bank. The one below Fisher's Bridge
  // crosses obliquely. The other turns immediately beyond the east rail.
  boards(-18563.1,3899.27,-18556.8,3887,1.77)
  boards(-16357,2767,-16345,2767,1.72)
  stand(g,'pollard',[[-18564,3906,7.94],[-18545,3894,6.29],[-18766,3715,7.82],[-18471,3943,6.55],
    [-16364,2761,7.61],[-16342,2772,8.4],[-16052,4010,6.27],[-16039,4057,7.84]])
}

export function build(g){
  upperFields(g)
  weald(g)
  eastYards(g)
  coteCrofts()
  coteHouse(g)
  closes(g)
}
