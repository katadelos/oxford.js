import {row,red,stock,local,lime,rubble,dress} from './newHeadingtonPlots.js'

// SP5406, plots between the old toll site, East Road and the nursery.
// 1912, when Southern Road reached Western Road. Jenkins, Windmill Road
// timeline, house names, censuses and old shops. Later numbering locates the groups. In particular
// omit the 1915–21 west pairs and the 1916 pair north of Alexandra Road.
// POX0118912 (1906) shows the bare flank with one stair light, gabled
// double bays, paling and four pots. Assignments to individual pairs,
// the rear lengths under lettering and the shop joinery are inferred.
const source='OS 25-inch SP5406. POX0118912 (1906), Jenkins, Windmill Road timeline, house numbers and census.'
function fronts(runs){
  for(const [name,a,b,A,B,n,depth,eaves,wall,style,setback,yard,wing,extra] of runs){
    // POX0118912, right edge. Brick separates the lower boxes. The
    // corresponding piers on Lime Walk (POX0027659, 1916) read pale.
    row('windmill/'+name,[a,b],[A,B],n,{period:1912,depth,eaves,wall,style,setback,yard,wing,source,
      lowerPiers:style==='gable'?wall:undefined,...extra})
  }
}

// The 1910 tablet over Powell's central entrance survives. Jenkins,
// The shop at 14 Windmill Road. The original fascia wording is unknown.
function tablet(f,x,width){
  f.box(x,3.978,.028,.914,.39,.131,dress)
  f.sign('1910',x,3.978,.099,.731,.259,dress.tint,'#615241')
  // The price cards sit on the narrow lip at the edge of the shelf.
  for(const k of [-1,1])f.box(x+k*(width/4+.29),.678,.541,width/2-1.07,.031,.053,'#806034')
}

// Jeffreys, No. 58. Use the depth between the backing and the plate
// for shallow trays of produce. The arrangement is conjectural.
function produce(f,x,width){
  const wood={ornament:'#956944'}
  for(const [i,tint] of ['#778b49','#ae6532','#92864c','#943d29','#617d43'].entries()){
    const u=x+width/2-1.115-i*.897
    f.box(u,.715,.348,.841,.158,.369,wood)
    f.box(u,.787,.523,.846,.078,.025,wood)
    for(let j=-2;j<=2;j++){
      f.ball(u+j*.152,.845,.424,.076,.074,.076,{ornament:tint})
      f.ball(u+j*.152,.897,.28,.076,.107,.076,{ornament:tint})
    }
  }
}

export function windmillHouses(){
  const rails={railing:true},blue={railing:true,paint:'#344454'}
  // East from the Co-op to Southern Road. Leave the long orchard break
  // beyond West View and the entrance to the builder's yard open.
  fronts([
    ['1-5',3570,-605,3576.45,-591.73,3,7.86,5.44,local,'plain',1.35,14,3.45],
    ['rosslyn',3577.9,-590,3581.1,-583.4,1,9.84,5.96,stock,'square',2.1,14,3.61],
    ['cuddesdon',3582.5,-580.7,3587.29,-570.88,2,8.54,5.59,red,'bay',2.55,16,4.31,blue],
    ['sunset-north',3590,-566,3594.91,-555.92,2,8.52,5.59,red,'bay',2.94,15,3.9,rails],
    ['sunset-south',3595.53,-554.66,3600.04,-545.38,2,8.31,5.56,local,'square',2.91,16,3.7],
    ['west-view',3600.89,-544.04,3605.68,-533.59,2,7.79,5.52,stock,'bay',3.2,14,3.5,blue],
    ['lane-7-9',3614,-510,3620.96,-494.78,3,8.77,5.53,local,'plain',2.14,16,4.15],
    ['lane-10-12',3621.62,-493.43,3628.45,-478.44,3,8.17,5.37,local,'plain',2.05,14,3.74],
    ['glencairn',3655.3,-427,3659.25,-417.75,2,8.24,5.45,stock,'bay',3.28,19,4.14,rails],
    ['59',3659.55,-415.26,3662.25,-408.55,1,8.4,6.12,local,'plain',0,19,4.48,
      {shops:{0:{trade:'jars',entry:1}},paint:'#493830'}],
    ['61',3664.26,-404,3667.29,-396.66,1,7.76,5.6,red,'square',2.44,14,3.64],
    ['63',3673.41,-378.61,3676.35,-371.16,1,8.01,5.59,local,'plain',1.36,17,3.4],
    ['67-69',3684,-361,3688.37,-351.42,2,7.72,5.32,red,'bay',3.18,18,3.56],
    ['wellneath',3689.61,-349.73,3692.96,-342.55,1,8.26,5.75,local,'plain',3.28,18,3.67],
    ['73-75',3694.15,-340.03,3699.65,-327.92,2,8.09,5.54,red,'square',3.76,19,4.47,rails],
    ['79-81',3717.1,-289.62,3721.84,-279.48,2,7.84,5.39,red,'bay',3.41,19,3.66,rails],
    ['83-85',3722.47,-278.1,3727.11,-268.24,2,8.02,5.36,stock,'bay',3.32,18,3.64,rails],
    ['87',3727.82,-266.77,3730.48,-261.05,1,7.58,5.22,local,'plain',3.37,16,2.7],
    ['89-91',3731.12,-259.64,3735.61,-249.98,2,8.22,5.65,red,'gable',3.24,18,4.47,blue],
    ['redcliffe',3736.19,-248.72,3738.89,-242.91,1,8.73,5.61,local,'bay',3.27,17,4.6],
    ['95-97',3739.46,-241.69,3743.86,-232.25,2,8.14,5.62,red,'square',3.16,18,3.85,rails],
    ['99-103',3744.59,-230.69,3751.3,-217.3,3,7.71,5.48,local,'plain',2.98,16,3.19],
    // Grocer at 107 faces the west footway. Keep the school lane open.
    ['105-107',3751.63,-216.65,3756.36,-207.29,2,8.34,6.05,red,'plain',2.47,14,3.98,
      {shops:{1:{trade:'jars',entry:1}},paint:'#39483e'}]
  ])
  // Separate pairs rather than a single falling roof. The lane to
  // Margaret Road runs behind the northern return of Oaklea.
  fronts([
    ['109-111',3768.5,-182,3773.28,-172.22,2,8.02,5.73,red,'gable',3.27,19,3.71,rails],
    ['113-115',3773.93,-170.91,3778.68,-160.98,2,8.09,5.68,red,'gable',3.26,19,3.88,rails],
    ['117-119',3779.3,-159.22,3783.83,-149.61,2,8.28,5.51,stock,'bay',3.28,18,4.25,blue],
    ['121-123',3784.55,-147.64,3789.46,-137.39,2,8.18,5.6,local,'bay',3.13,18,4.21,rails],
    ['125-127',3791.2,-134.67,3795.62,-125.34,2,7.97,5.45,red,'square',3.37,18,3.75],
    ['oakdene',3796.83,-123.04,3799.25,-117.98,1,8.29,5.68,stock,'bay',3.31,18,4.1],
    ['sandvale',3799.92,-116.55,3802.54,-111.02,1,8.24,5.64,stock,'bay',3.26,18,4.1],
    ['133-135',3803.27,-109.82,3807.61,-100.67,2,7.59,5.44,red,'gable',3.45,18,4.14,rails],
    ['137-139',3808.41,-99.08,3812.86,-89.63,2,7.96,5.54,red,'gable',3.32,18,3.87,{side:1,railing:true}],
    ['hillandale',3818.79,-76.55,3821.69,-70.58,1,8.34,5.78,lime,'square',3.22,18,4.03],
    ['147-149',3822.78,-68.53,3827.19,-59.3,2,8.29,5.54,local,'bay',3.26,19,3.87,rails],
    ['151-153',3827.88,-57.92,3832.36,-48.55,2,8.22,5.48,local,'bay',3.26,19,3.87,rails],
    ['155-157',3833.51,-46.18,3838.22,-36.33,2,8.31,5.53,red,'square',3.29,19,4.16]
  ])
  // West side, read back towards High Bush Cross. Dring's yard precedes
  // the 1915 post office. Mrs Jeffreys sold produce at 58 by c.1911,
  // before the change to meat. No later lettering or striped blind.
  fronts([
    ['dring',3571.32,-566.04,3566.02,-577,2,7.61,5.43,local,'plain',1.9,16,3.17],
    // Jenkins, 14 Windmill Road. Central door between two windows,
    // boot dealer in 1911, newsagent only c.1914. The 1909 cases at
    // 6–12 precede the later named trades. Precise stock unknown.
    ['6-8',3577.15,-555.56,3572.22,-565.69,2,7.86,6.12,red,'plain',0,15,3.04,
      {shops:{0:{entry:1},1:{entry:-1}},paint:'#455041'}],
    ['10-12',3581.81,-545.93,3577.43,-554.89,2,7.43,6.12,local,'plain',0,16,3.39,
      {shops:{0:{entry:1},1:{entry:-1}},paint:'#514438'}],
    ['14',3584.55,-540.33,3581.81,-545.93,1,7.69,6.24,red,'plain',0,15,3.25,
      {shops:{0:{trade:'boots',entry:0,display:tablet}},paint:'#383e47'}],
    ['st-helens',3586.56,-533.99,3583.92,-539.61,1,8.71,5.65,stock,'bay',2.8,19,3.09],
    // The detached Huelva (1912) stands beyond the orchard. Leave
    // the next two sites unbuilt and stop short of Rougemont (1913).
    ['36',3625.81,-438.91,3621.97,-447.12,1,7.63,5.46,local,'bay',3.68,18,3.32],
    ['42-44',3638.14,-412.5,3633.88,-422.17,2,8.5,5.61,red,'bay',3.4,19,3.94,blue],
    ['50-52',3647.74,-388.38,3643.38,-397.95,2,8.23,5.65,red,'bay',3.31,18,3.91,rails],
    ['54-56',3652.72,-377.82,3648.52,-386.93,2,8.01,5.56,stock,'bay',3.26,18,3.63,rails],
    ['58',3660.39,-366.94,3657.14,-373.67,1,8.46,6.19,red,'plain',0,13,4.16,
      {shops:{0:{entry:-1,display:produce}},paint:'#424939',side:-1}],
    ['62',3679.04,-328,3676.3,-334.02,1,7.94,5.49,local,'plain',2.87,18,3.28],
    ['64-66',3685.23,-315.31,3680.17,-326.02,2,8.23,5.52,local,'plain',2.51,18,3.21],
    ['68',3689.4,-306.37,3686.75,-311.89,1,8.47,5.62,stock,'square',3.21,17,4.33],
    ['70-72',3703.56,-275.81,3698.77,-285.95,2,8.31,5.48,red,'gable',3.11,16,3.92,rails],
    ['74',3711,-253,3707.91,-259.57,1,9,5.3,local,'plain',3.88,17,4.06],
    ['76',3717.23,-245.29,3714.17,-251.76,1,8.6,5.42,rubble,'plain',2.15,16,3.4],
    ['78-80',3723.27,-231.12,3718.55,-241.1,2,8.8,5.65,red,'bay',2.8,19,4.06,blue],
    ['82',3727.4,-222.94,3724.61,-228.45,1,8.81,5.32,local,'plain',2.71,18,3.86],
    ['84-86',3733.27,-211.62,3728.35,-221.28,2,8.32,5.46,red,'bay',2.63,20,3.55],
    ['88',3737.37,-203.41,3734.39,-209.33,1,8.23,5.36,local,'bay',2.81,17,3.5]
  ])
  // Western Road between the turnpike and Southern Road. The shallow
  // rear tenements stop short of the Windmill Road yards.
  fronts([
    ['western-w1',3655.25,-575,3644,-599.33,4,8.11,5.34,local,'plain',2.19,10,3.04],
    ['western-w2',3662.5,-558.06,3655.59,-574,3,7.86,5.35,red,'plain',2.26,10,3.02],
    ['western-w3',3670.1,-542,3663.57,-556.63,3,7.77,5.23,local,'plain',2.25,10,2.88],
    ['western-w4',3690,-497,3682.55,-514.73,3,7.89,5.39,local,'plain',2,10,3.11],
    ['western-e1',3660,-603,3668.34,-584.26,3,7.62,5.4,red,'plain',1.53,14,3.11],
    ['western-e2',3672,-579,3676.52,-568.61,2,7.95,5.35,local,'bay',3.1,14,3.23],
    ['western-e3',3677.17,-567.18,3687.73,-543,4,7.95,5.35,local,'plain',2.3,14,3.12],
    ['southern',3704,-479.34,3682,-468.93,4,7.88,5.61,red,'plain',1.3,12,3.02]
  ])
}
