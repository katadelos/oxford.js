import * as T from 'three'
import {broadleaf,tree} from '../../landscape/trees.js'
import {parcel,path,lawn,pasture,gravel} from '../../landscape/cover.js'
import {run,face,pitch,opening,door,sash,stack,arch,slate,trim,pi,sides,oak,iron} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {barn,boundary,dormer,house,inn,range,rubble,lime,stoneSlate,thatch,tile,brick} from './wolvercotHouses.js'
import {yarntonManor} from './yarntonManor.js'
import {cart,yarntonSands} from './yarntonSands.js'
import {hedge} from './summertownGardens.js'

// Public lanes and open yards on the OS 25-inch plan SP 46–48 11–13.
export const yarntonViews=[
  ['Yarnton',-3343,-5528,294,6],
  ['Yarnton Manor',-3280,-5133,249,11],
  ['St Bartholomew’s, Yarnton',-3224,-5155,301,14],
  ['Yarnton School',-3287,-5366,233,6],
  ['Yarnton Smithy',-3348,-5529,67,4],
  ['Red Lion, Yarnton',-3440,-5520,143,6],
  ['College Farm, Yarnton',-3499,-5666,273,6],
  ['Hill Farm, Yarnton',-3580,-5501,299,6],
  ['The Grapes, Yarnton',-2721,-5741,76,6],
  ['Mead Farm, Yarnton',-3075,-5009,263,6],
  ['Yarnton Gardens',-3337,-5106,65,9],
  ['Ivy House, Yarnton',-3314,-6275,68,6],
  ['The Sands, Yarnton',-3488,-6463,34,4],
  ['Sandy Lane Gravel Pit',-3369,-6582,43,1],
  ['Spring Hill Farm',-4555,-6354,334,8]
]

function endWindows(f,d,h){
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    opening(end,0,h+.42,.87,1.04,2,1)
    opening(end,d*.22,1.58,1.17,1.28,2,1)
  }
}

function postRails(pts){
  for(let i=1;i<pts.length;i++){
    const [a,b]=pts[i-1],[A,B]=pts[i],n=Math.ceil(Math.hypot(A-a,B-b)/2.75)
    const at=j=>[a+(A-a)*j/n,b+(B-b)*j/n]
    for(let j=0;j<n;j++){
      const f=run(...at(j),...at(j+1))
      f.box(-f.w/2,.29,0,.149,1.72,.149,oak)
      if(j===n-1)f.box(f.w/2,.29,0,.149,1.72,.149,oak)
      for(const y of [.42,.92])f.box(0,y,.075,f.w+.018,.11,.077,'#81694e')
      f.obstacle(0,0,f.w,.12)
    }
  }
}

// Roadside pump, post office and smithy at the original fork. Shop
// furniture, fire and the form of the pump are interpretations of the
// labels and hatching. No unverified tradesmen's names.
function smithy(){
  const f=run(-3327.4,-5532.1,-3314.6,-5531.25)
  for(const k of sides){
    const x=k*4.26
    masonry(f,x,1.08,-2.48,4.26,4.53,4.96,rubble)
    f.block(x,-2.48,4.26,4.96)
    opening(f,x,1.65,1.89,1.66,3,2)
    const leaf=face(f,k*2.13,.06,-k*.27)
    for(let j=0;j<9;j++)leaf.box(k*(.115+j*.231),1.41,.079,.226,3.09,.108,'#554736')
    for(const y of [.38,2.42])leaf.box(k*1.042,y,.169,2.074,.102,.062,iron)
    leaf.beam(k*.15,.43,.154,k*1.94,2.39,.154,.119,oak)
    leaf.obstacle(k*1.04,.091,2.09,.112)
  }
  masonry(f,0,.98,-4.74,4.26,4.54,.48,'#776151')
  f.obstacle(0,-4.74,4.26,.48)
  f.box(0,3.13,.035,4.67,.34,.33,oak)
  pitch(f,0,3.34,-2.48,f.w,4.96,2.33,tile,rubble)
  masonry(f,-1.12,.28,-3.89,1.87,1.17,1.16,brick,0,'brick')
  f.box(-1.12,1.15,-4.28,1.76,.72,.215,'#301f1a')
  f.box(-1.12,.913,-3.82,.81,.093,.43,'#ad4e25')
  f.cyl(-1.12,2.19,-3.87,.44,1.24,1.26,iron,4,0,0,pi/4)
  masonry(f,-1.12,4.64,-3.87,.83,4.18,.83,brick,0,'brick')
  f.box(-1.12,6.65,-3.87,.986,.194,.986,brick)
  f.cyl(.69,.21,-1.4,.28,.34,.86,oak,9)
  f.box(.69,.68,-1.4,.43,.24,.283,iron)
  f.box(.69,.844,-1.4,.713,.104,.291,iron)
  f.cyl(.19,.832,-1.4,.113,.027,.345,iron,8,pi/2)
  f.obstacle(.69,-1.4,.89,.58)
  f.obstacle(-1.12,-3.89,1.87,1.16)
  parcel([[-3331,-5532],[-3312,-5531],[-3311,-5522],[-3333,-5529]],gravel)
  const po=house(-3309.6,-5520.1,-3305.2,-5532.5,5.15,2,4.93,rubble,stoneSlate)
  po.sign('POST OFFICE',-3.1,2.82,.16,4.61,.554,'#72382a','#e7d9ad')
  po.box(.152,1.13,.14,.512,.776,.26,'#943129')
  po.box(.152,1.34,.278,.35,.06,.055,iron)
  po.box(.152,1.046,.278,.23,.198,.044,trim)
  const p=run(-3319,-5514,-3317,-5514)
  p.cyl(0,.71,0,.118,.174,1.78,'#3b5343',9)
  for(const y of [.135,1.33,1.62])p.cyl(0,y,0,.201,.201,.128,iron,10)
  p.beam(0,1.16,0,-.41,1.13,0,.121,iron)
  p.beam(-.41,1.13,0,-.46,1,0,.102,iron)
  p.beam(0,1.6,0,.6,.89,0,.059,iron)
  p.obstacle(0,0,.81,.31)
}

// The parish council's History of Yarnton dates today's Red Lion to
// 1957. Use the smaller angled building and its yard on plot 199,
// south of the road in the 25-inch mosaic. Elevation conjectural.
function redLion(){
  const f=house(-3429,-5516,-3439,-5508,8.71,1,4.86,lime,stoneSlate)
  endWindows(f,8.71,4.86)
  inn(f,'RED LION',2.94)
  dormer(f,-2.64,4.86,stoneSlate)
  dormer(f,2.64,4.86,stoneSlate)
  barn(-3448,-5509,-3442,-5513,4.49)
  barn(-3421,-5487,-3430,-5482,4.61)
  parcel([[-3445,-5518],[-3421,-5521],[-3419,-5508],[-3434,-5496]],gravel)
  boundary([[-3447,-5516],[-3452,-5507],[-3449,-5474],[-3432,-5481]],.86)
  boundary([[-3423,-5517],[-3415,-5495],[-3421,-5487]],.71)
}

// Historic England 1210970 and Taunt BB73/03301 catalogue. Grapes
// Inn before the twentieth-century door changes. Retain the jettied
// front and adjoining one-storey cottage. Fascia and doors inferred.
function grapes(){
  const f=range(-2691,-5750,-2672,-5733,7.12,5.39,3.3,rubble,stoneSlate)
  f.box(0,3.947,.141,f.w,2.89,.395,lime)
  f.box(0,2.535,.24,f.w,.215,.41,oak)
  for(let i=0;i<15;i++)f.box(i*1.74-12.14,2.36,.221,.137,.213,.466,oak)
  const top=face(f,0,.345)
  opening(f,-9.77,1.41,3.55,1.39,5,1)
  opening(top,-9.77,4.26,2.71,1.48,4,1)
  for(const x of [-5.31,-.85,3.332,8.17]){
    sash(top,x,4.23,1.39,1.48)
    if(x===3.332)door(f,x,1.15,2.18,'#3f4f40')
    else sash(f,x,1.39,1.34,1.59)
  }
  for(const x of [-3.57,6.13])dormer(f,x,5.39,stoneSlate)
  for(const x of [-12.02,-7.16,1.62,11.49])stack(f,x,8.11,-3.56,3,brick)
  for(const x of [-8,-4,0,4,8])opening(f.back,x,2.1,1.32,1.29,2,1)
  endWindows(f,7.12,5.39)
  top.w=f.w
  inn(top,'THE GRAPES',3.07)
  house(-2672,-5733,-2664,-5725.8,6.13,1,3.14,lime,stoneSlate)
  parcel([[-2691,-5751],[-2665,-5727],[-2671,-5724],[-2697,-5744]],gravel)
  postRails([[-2697,-5754],[-2709,-5764],[-2700,-5776]])
  house(-2726,-5702,-2732,-5684,5.16,3,4.72,lime)
  barn(-2717,-5737,-2710,-5731,4.72)
  house(-2755,-5586,-2759,-5572,5.1,2,4.33,rubble,tile)
  house(-2770,-5538,-2774,-5527,5.7,2,4.31,lime,slate)
  house(-2759,-5835,-2740,-5818,6.5,3,5.13,brick,slate)
  house(-2850,-5855,-2866,-5828,6.66,5,5.04,rubble,tile)
  boundary([[-2768,-5548],[-2749,-5628],[-2733,-5674]],.7)
}

// OS SP 477 118 school and its detached narrow yard range. EA 1 m
// composite peaks at 6.1 m. Bell, glazing and north porch inferred.
function school(){
  const s=run(-3295,-5341,-3303,-5359),d=6.31
  masonry(s,0,1.01,-d/2,s.w,5.98,d,rubble)
  s.block(0,-d/2,s.w,d)
  pitch(s,0,4,-d/2,s.w,d,2.22,slate,rubble)
  for(const x of [-7.61,-3.74,.13,4]){
    opening(s,x,2.21,2.13,2.34,3,3)
    opening(face(s,x,-d,pi),0,2.21,2.13,2.34,3,3)
    s.box(x,3.56,.06,2.73,.188,.214,brick)
  }
  for(const k of sides){
    const end=face(s,k*s.w/2,-d/2,k*pi/2)
    opening(end,0,2.16,3.36,2.43,4,3)
    for(const j of sides)end.beam(j*3.26,3.96,.104,0,6.35,.104,.18,trim)
    end.box(0,4.67,.06,.64,.684,.174,trim)
  }
  const p=face(s,7.94,1.82)
  masonry(p,0,.728,-.91,3.11,3.85,1.82,rubble)
  p.block(0,-.91,3.11,1.82)
  pitch(face(p,0,-.91,pi/2),0,2.66,0,2.13,3.11,1.29,slate,rubble)
  door(p,0,1.22,2.21)
  for(const k of sides)s.box(8.88+k*.45,6.63,-d/2,.17,1.45,.21,oak)
  s.cyl(8.88,6.65,-d/2,.13,.333,.511,'#766144',10)
  pitch(s,8.88,7.22,-d/2,1.45,1.33,.62,slate,oak)
  stack(s,-5.62,5.93,-d/2,2,brick)
  barn(-3311,-5347,-3317,-5358,3.53)
  boundary([[-3290,-5355],[-3287,-5346],[-3309,-5335],[-3323,-5362],[-3300,-5377]],1.02)
  path([[-3298,-5356],p.point(0,.3)],1.78)
  parcel([[-3303,-5372],[-3290,-5347],[-3307,-5337],[-3321,-5361]],gravel)
}

// Jackson's Farmhouse. NHLE 1290358. The lane runs hard against
// the west shed. Broken lines on the OS SP 47 12 mark the shallow
// garden in front of the house. Wall, planting and gate inferred.
function jacksons(){
  const f=range(-3384.2,-5530.3,-3362.8,-5532.6,5.9,5.06,2.74,rubble,stoneSlate)
  function light(s,x,y,n){
    const w=.61*n
    opening(s,x,y,w,1.28,n,0,'#ad956c')
    s.box(x,y+.766,.084,w+.57,.213,.22,'#694f38')
    for(let i=0;i<n;i++)s.box(x+.61*(i-(n-1)/2),y,.021,.023,1.26,.027,iron)
    for(const k of sides)s.box(x,y+k*.223,.022,w,.023,.026,iron)
  }
  for(const k of sides){
    const end=face(f,k*f.w/2,-2.9,k*pi/2)
    for(const y of [1.46,3.94]){
      light(f,k*6.54,y,3)
      light(f.back,k*6.54,y,3)
      light(end,0,y,2)
    }
    stack(f,k*(f.w/2-.71),7.48,-2.95,3,brick)
    f.box(k*.684,2.24,.5,.142,.147,1.02,oak)
    f.beam(k*.684,1.74,.11,k*.684,2.25,.876,.124,oak)
    f.box(k*.594,.935,.075,.146,2.59,.229,oak)
    for(let j=0;j<4;j++)f.box(k*(.068+j*.132),.927,.092,.127,2.41,.161,'#444f3f')
    f.box(k*9.91,2.09,.25,.093,5.86,.1,iron)
    f.beam(k*9.91,4.51,.25,k*9.91,4.98,.125,.108,iron)
    for(const y of [.35,1.98,3.84])f.box(k*9.91,y,.24,.205,.073,.128,iron)
  }
  light(f,0,3.94,2)
  f.box(0,2.172,.098,1.72,.21,.254,oak)
  f.box(0,1.118,.19,1.016,.077,.048,iron)
  f.ball(.32,1.06,.234,.061,.061,.062,'#b09a57')
  pitch(face(f,0,.512,pi/2),0,2.367,0,1.17,1.86,.647,stoneSlate,lime)
  f.box(0,7.86,-2.95,f.w+.17,.173,.211,tile)
  for(const k of sides){
    boundary([f.point(k*1.17,1.96),f.point(k*10.68,1.96),f.point(k*10.68,0)],.657)
    masonry(f,k*1.138,.34,1.96,.426,1.57,.456,rubble)
    f.box(k*1.138,1.138,1.96,.518,.132,.529,trim)
    for(let j=0;j<13;j++){
      const x=k*(1.86+.66*j)
      f.ball(x,.37+.139*Math.sin(x),1.264,.516,.554+.126*Math.cos(x*2.3),.459,j%3?'#546135':'#738044')
      if(j%4===0)for(let m=0;m<4;m++)
        f.ball(x+Math.cos(m*2.6)*.21,.88+.127*Math.sin(m),1.456,.104,.137,.098,j%3?'#d4ab95':'#c4b56a')
    }
  }
  path([f.point(0,0),f.point(0,4.6)],1.37)
  // The plot to the west is a separate court. Door and louvres
  // face the public side, with a gap through to the back ranges.
  const shed=barn(-3385,-5534.8,-3395,-5533.6,4.3)
  const s=face(shed,0,-4.3,pi)
  for(const x of [-3.82,-.63,2.92]){
    s.box(x,2.16,.048,.433,.889,.1,iron)
    for(let j=0;j<5;j++)s.box(x,1.77+j*.171,.113,.487,.07,.108,'#7b5f43',0,0,.23)
  }
  const gate=face(shed,-shed.w/2,-2.19,-pi/2)
  for(let j=0;j<8;j++)gate.box((j-3.5)*.257,1.09,.065,.248,2.74,.16,'#68553e')
  for(const y of [.364,1.93])gate.box(0,y,.16,2.029,.145,.098,oak)
  gate.box(0,2.51,.093,2.52,.209,.196,oak)
  gate.box(0,3.24,.058,.34,.834,.144,iron)
  cart(-3405,-5534,-3401,-5535)
  parcel([[-3408,-5552],[-3394,-5551],[-3392,-5529],[-3408,-5528]],gravel)
  boundary([[-3394,-5530],[-3401,-5529]],1.11)
  boundary([[-3405,-5528.5],[-3408,-5528.1],[-3410,-5553],[-3395,-5554]],1.12)
}

// Hill Farmhouse DD/1731 (NHLE 1210893) and Windmill Farmhouse
// (1290363). OS plots 63 and 64.
function farms(){
  const hill=range(-3606,-5511,-3583,-5515,6.04,3.33,3.25,rubble,stoneSlate)
  for(const x of [-9.02,-5.19,-1.13,5.31,9.06]){
    opening(hill,x,1.47,1.43,1.42,2,2)
    hill.box(x,2.33,.095,1.96,.184,.223,oak)
    opening(hill.back,-x,1.42,1.23,1.22,2,2)
  }
  for(const x of [-8.29,-1.21,7.67])dormer(hill,x,3.33,stoneSlate)
  for(const x of [-10.85,2.19,10.85])stack(hill,x,6.29,-3.02,2,brick)
  door(hill,2.43,1.03,2.19)
  pitch(face(hill,2.43,.44,pi/2),0,2.39,0,1.02,1.95,.59,stoneSlate,rubble)
  endWindows(hill,6.04,3.33)
  const wind=house(-3579,-5491,-3595,-5491,6.61,1,5.33)
  for(const x of [-4.68,4.68])dormer(wind,x,5.33,stoneSlate)
  for(const k of sides)wind.beam(k*.68,1.94,.08,k*.68,2.26,.58,.056,iron)
  endWindows(wind,6.61,5.33)
  jacksons()
  house(-3382.3,-5547.9,-3368.2,-5549.4,5.5,2,4.36)
  // Paternoster, College, Mead, and the farmstead at the east bend.
  house(-3275.1,-5478.2,-3295.8,-5474.6,5.9,1,5.27)
  house(-3518.3,-5660.1,-3520.8,-5677.7,7.2,1,5.56)
  house(-3164,-5501,-3148,-5496,6.01,1,4.55)
  house(-3136,-5484,-3135,-5507,7.27,2,4.89)
  const mead=house(-3101,-5003,-3108,-5024,8.5,1,5.22)
  endWindows(mead,8.5,5.22)
  dormer(mead,3.99,5.22,stoneSlate)
  dormer(mead,-4.11,5.22,stoneSlate)
  for(const row of [
    [-3576.9,-5662.6,-3535.8,-5674.3,7,4.54],[-3532.6,-5662.1,-3558.4,-5651.2,5.5],
    [-3516.5,-5686.4,-3497.5,-5686.4,5.5],[-3512,-5694,-3515,-5726,5.47],
    [-3498,-5728,-3512,-5726,5.29],[-3509,-5638,-3517,-5638,4.52],
    [-3609,-5530.5,-3595.5,-5532.7,5.9],[-3590.8,-5544.4,-3592,-5554.1,4.2],
    [-3621,-5516,-3621,-5528,3.67],[-3587,-5484,-3587,-5461,5.51],
    [-3611,-5491,-3610.6,-5468,5.1],[-3617,-5491,-3617,-5471,5.13],
    [-3632,-5467.2,-3632,-5487.2,5.5],[-3631,-5446,-3608,-5446,6.54],
    [-3520.8,-5479.5,-3534.4,-5488,7.5],[-3508,-5525,-3496,-5526,6.22],
    [-3527.3,-5534.4,-3527.3,-5524,4.7],[-3526,-5544,-3517,-5545,3.68],
    [-3521,-5586,-3510,-5586,3.73],
    [-3392,-5550,-3393,-5561,5.1],[-3401,-5568,-3393,-5569,3.18],
    [-3359,-5545,-3359,-5534,5.31],[-3279,-5466.8,-3273.4,-5449.5,7.4,4.48],
    [-3254.9,-5474.8,-3254,-5461.5,4.9],[-3245.7,-5456.2,-3225.6,-5458.7,5.9],
    [-3267,-5444,-3258,-5446,4.89],[-3152,-5512,-3141,-5511,4.81],
    [-3129,-5010,-3115,-5015,5.18],[-3090,-5005,-3100,-5003,4.28],
    [-3102,-4971,-3111,-5000,6.56,4.27],[-3137,-4967,-3112,-4975,6.51,4.56],
    [-3135,-4966,-3130,-4952,5.18],[-3119,-4957,-3123,-4970,6.18]
  ])barn(...row)
}

function cottages(){
  house(-3336,-5589,-3328,-5590,8.75)
  house(-3310,-5594,-3297,-5595,6.36,2,4.46,lime,stoneSlate)
  house(-3303,-5559,-3294,-5560,6.63,1,5.04,brick,slate)
  house(-3295,-5520,-3283,-5515,5.63,2,4.71)
  house(-3282,-5513,-3267,-5509,5.21,2,3.03,lime,thatch)
  house(-3274,-5524,-3271,-5533,5.69)
  house(-3310,-5503,-3307,-5494,4.17,1,3.58,rubble,thatch)
  house(-3325,-5457,-3306,-5460,5.06,3,4.73,lime,tile)
  house(-3099.4,-5443.4,-3115.6,-5421.8,6,3,4.43)
  house(-3061,-5447,-3062,-5440,6.53)
  house(-3131.2,-5048.1,-3143.7,-5059,6.5,3,4.61,brick,slate)
  barn(-3295,-5534,-3285,-5531,5.39)
  barn(-3288,-5528,-3293,-5531,3.72)
  barn(-3303,-5522,-3299,-5534,4.57)
  barn(-3310,-5477,-3306,-5479,3.4)
  barn(-3121,-5448,-3125,-5442,3.55)
  barn(-3742,-5510,-3753,-5514,4.88)
}

// The old village has three substantial orchards and a line of trees
// along the school approach. Intervals inferred within OS enclosures
// 73, 78, 82, 84 and 90. Keep the farm drives and the smithy hard clear.
function greens(g){
  function orchard(x,z,n,m,dx,dz){
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const k=i+j*n
      tree(g,x+i*dx+1.47*Math.sin(k*2),z+j*dz+1.53*Math.sin(k*.78),4.21+.52*(k%5))
    }
  }
  orchard(-3489,-5673,8,5,12.3,12.4)
  orchard(-3274,-5590,7,4,16,12.7)
  orchard(-3222,-5544,5,2,13.5,11)
  orchard(-3364,-5233,6,4,13.8,10.3)
  orchard(-3323,-5296,3,2,14.4,10.2)
  parcel([[-3498,-5674],[-3393,-5683],[-3362,-5621],[-3491,-5604]],pasture)
  parcel([[-3290,-5599],[-3158,-5629],[-3162,-5533],[-3257,-5513]],lawn)
  parcel([[-3374,-5233],[-3270,-5267],[-3284,-5195],[-3343,-5177]],lawn)
  // The pecked carriageway skirts a narrow green opposite Jackson's
  // and then the double line of trees just west of the pump.
  parcel([[-3399,-5519],[-3370,-5521],[-3347,-5522],[-3327,-5517],[-3329,-5506],
    [-3377,-5507],[-3380,-5515],[-3399,-5515]],lawn)
  for(const [a,b,A,B,h] of [
    [-3408,-5528,-3465,-5522,1.46],[-3410,-5554,-3413,-5571,1.33],
    [-3413,-5571,-3404,-5573,1.27],[-3404,-5573,-3408,-5601,1.46],
    [-3391,-5553,-3391,-5566,1.34],[-3391,-5566,-3354,-5572,1.24],
    [-3355,-5576,-3391,-5573,1.28],[-3336,-5543,-3304,-5551,1.32],
    [-3336,-5543,-3341,-5575,1.25],[-3303,-5550,-3301,-5538,1.21],
    [-3398,-5515,-3379,-5515,1.24],[-3379,-5515,-3378,-5508,1.19],
    [-3378,-5508,-3418,-5499,1.37],[-3341,-5506,-3327,-5458,1.32],
    [-3419,-5498,-3416,-5487,1.26],[-3450,-5475,-3447,-5503,1.18]
  ])hedge(g,a,b,A,B,0,h)
  boundary([[-3398,-5515],[-3398,-5518.4],[-3370,-5520.9],[-3352,-5522],[-3334,-5519]],.71)
  postRails([[-3330,-5518],[-3326,-5517],[-3328,-5508],[-3311,-5481]])
  postRails([[-3467,-5510],[-3446,-5513]])
  postRails([[-3338,-5540],[-3333,-5541],[-3333,-5533]])
  path([[-3393,-5511],[-3365,-5512],[-3342,-5514],[-3318,-5514]],1.42)
  for(const [a,b,h] of [[-3390,-5517,9],[-3378,-5518,8],[-3368,-5519,10],[-3352,-5520,7],
    [-3341,-5518,9],[-3376,-5514,7],[-3372,-5513,6],[-3364,-5513,9],[-3355,-5513,7],
    [-3346,-5512,6],[-3335,-5513,8],[-3412,-5577,7],[-3400,-5578,8],[-3358,-5579,9],
    [-3340,-5571,8],[-3330,-5554,7],[-3316,-5575,8],[-3304,-5577,7],[-3357,-5478,8],
    [-3451,-5503,7],[-3411,-5488,11],[-3378,-5464,9],[-3340,-5492,7],
    [-3313,-5485,8],[-3290,-5541,6],[-3271,-5548,9],[-3324,-5544,8],[-3438,-5547,8],
    [-3509,-5511,9],[-3512,-5561,7],[-3522,-5684,9],[-3474,-5728,8],[-3592,-5507,8],
    [-3588,-5537,7],[-3637,-5512,10],[-3554,-5488,9],[-3572,-5466,7],[-3688,-5519,8],
    [-3241,-5478,6],[-3182,-5500,11],[-3144,-5491,7],[-3146,-5446,7],[-3055,-5448,8],
    [-3290,-5379,7],[-3320,-5351,8],[-3315,-5385,8],[-3277,-5278,9],[-3260,-5245,10],
    [-3134,-5031,9],[-3126,-5042,11],[-3086,-4991,7],[-3157,-4978,12],[-3185,-5052,8],
    [-2701,-5747,8],[-2726,-5722,7],[-2744,-5676,9],[-2785,-5581,8],[-2760,-5631,7]])
    broadleaf(g,a,b,h,true)
  for(let i=0;i<9;i++)tree(g,-3284+2.95*i,-5337+6.21*i,6.69+i%4)
  for(const line of [
    [[-3532,-5661],[-3526,-5641],[-3509,-5641]], [[-3511,-5683],[-3534,-5677]],
    [[-3632,-5494],[-3643,-5494],[-3640,-5437],[-3573,-5440],[-3574,-5487]],
    [[-3619,-5509],[-3619,-5537],[-3581,-5544],[-3579,-5511]],
    [[-3564,-5499],[-3550,-5472],[-3512,-5459]], [[-3541,-5520],[-3527,-5523]],
    [[-3384,-5537],[-3384,-5548],[-3391,-5548]],
    [[-3351,-5541],[-3355,-5570],[-3374,-5569]],
    [[-3337,-5564],[-3335,-5547],[-3326,-5539]], [[-3324,-5595],[-3309,-5597]],
    [[-3314,-5508],[-3327,-5504],[-3320,-5484]], [[-3305,-5457],[-3307,-5423]],
    [[-3288,-5467],[-3280,-5441],[-3222,-5448],[-3227,-5486]],
    [[-3174,-5487],[-3163,-5524],[-3145,-5521]], [[-3135,-5454],[-3142,-5444]],
    [[-3266,-5252],[-3274,-5272],[-3254,-5278]],
    [[-3122,-5029],[-3154,-5012],[-3150,-4994]], [[-3140,-4961],[-3134,-4932]],
    [[-2715,-5698],[-2730,-5668],[-2734,-5651]]
  ])boundary(line,.87)
  postRails([[-3494,-5600],[-3421,-5608],[-3366,-5619]])
  postRails([[-3390,-5506],[-3328,-5505]])
  postRails([[-3287,-5340],[-3261,-5286],[-3305,-5270]])
  postRails([[-3276,-5370],[-3254,-5312]])
  path([[-3411,-5531],[-3418,-5578],[-3351,-5582]],2.16)
  path([[-3262,-5491],[-3273,-5488],[-3276,-5478]],3.6)
  path([[-3499,-5666],[-3520,-5657],[-3552,-5663]],3.34)
  path([[-3590,-5501],[-3594,-5514]],2.48)
}

// Spring Hill. NHLE 1210637, SP 46438 12875. The 25-inch plan
// (plots 226–228) shows the well, long west range, back wing and a
// single front facing down the hill. EA 1 m DSM–DTM gives an 8.3 m
// ridge and 5–6 m outbuildings. The barn doors and yard fittings,
// like the precise extent of the hip over the elbow, are inferred.
function springHill(g){
  const f=run(-4566.1,-6366.3,-4557.4,-6370.1),w=f.w/2,h=5.15,d=6.48
  masonry(f,0,h/2-.89,-d/2,2*w,h+1.78,d,rubble)
  f.block(0,-d/2,2*w,d)
  f.gable(w-.116,h,-d/2,.234,3.09,d,rubble)
  const a=[-w-.16,h,.16],b=[w,h,.16],c=[w,h,-d-.16],e=[-w-.16,h,-d-.16]
  const l=[-w+2.73,8.26,-d/2],r=[w,8.26,-d/2]
  const roof=new T.BufferGeometry()
  roof.setAttribute('position',new T.Float32BufferAttribute(
    [a,b,r,a,r,l,c,e,l,c,l,r,e,a,l].flat(),3))
  roof.computeVertexNormals()
  const stone=new T.Mesh(roof,new T.MeshLambertMaterial({color:stoneSlate,side:T.DoubleSide}))
  stone.castShadow=stone.receiveShadow=true
  f.add(stone)
  for(const p of [a,e,r])f.beam(...p,...l,.154,stoneSlate)
  for(const p of [b,c]){
    f.beam(...p,...r,.258,trim)
    f.box(w,h,p[2],.38,.26,.52,trim)
  }
  const end=face(f,w,-d/2,pi/2)
  for(const y of [1.49,4.01]){
    opening(f,1.65,y,1.96,1.36,3,0)
    opening(end,0,y,1.34,1.31,2,0)
    for(const k of sides){
      f.box(1.65,y+k*.231,.067,1.95,.03,.039,iron)
      end.box(0,y+k*.223,.067,1.33,.03,.039,iron)
    }
  }
  // Plank door under a shallow segmental arch.
  for(let j=-4;j<=4;j++){
    const y=1.92+.299*Math.sqrt(1-(j/4.5)**2)
    f.box(-2.23+j*.123,y/2-.23,.062,.118,y+.46,.145,oak)
  }
  for(const k of sides)f.box(-2.23+k*.629,.693,.113,.173,2.51,.245,trim)
  arch(f,-2.23,1.91,.628,.364,.112,.183,trim)
  for(const y of [.339,1.61])f.box(-2.39,y,.158,.779,.071,.053,iron)
  f.ball(-1.883,1.01,.19,.069,.069,.074,iron)
  masonry(f,-w+.64,6.49,-d/2,1.23,3.04,.894,rubble)
  stack(f,-w+.64,7.94,-d/2,2,brick)
  const wing=face(f,-w,-d-2.11,-pi/2)
  masonry(wing,0,1.69,-3.01,4.22,6.77,6.02,rubble)
  wing.block(0,-3.01,4.22,6.02)
  pitch(wing,.55,5.08,-3.01,5.34,6.02,2.99,stoneSlate,rubble)
  masonry(wing,-1.84,7.04,-3.01,1.11,3.78,.9,rubble)
  wing.box(-1.84,8.93,-3.01,1.34,.19,1.13,trim)
  const rear=face(wing,-2.11,-3.01,-pi/2)
  for(const y of [1.47,3.97])opening(rear,.26,y,1.37,1.41,2,1)
  for(const k of sides){
    rear.beam(k*3.17,5.08,0,0,8.16,0,.229,trim)
    rear.box(k*3.12,5.08,0,.439,.226,.333,trim)
  }
  barn(-4571.6,-6376.3,-4577,-6389,5.55,3.03,stoneSlate)
  barn(-4577,-6389,-4582.7,-6402.4,5.55,3.34,stoneSlate)
  barn(-4575,-6369.48,-4568.7,-6372.24,4.86,2.57,tile)
  const well=run(-4570.7,-6363,-4568.7,-6363.8)
  well.cyl(0,.096,0,.814,.894,1.62,rubble,14)
  well.cyl(0,.912,0,.931,.931,.184,trim,14)
  well.cyl(0,1.008,0,.659,.659,.026,'#363635',14)
  for(const k of sides)well.box(k*.784,1.644,0,.144,1.57,.138,oak)
  well.cyl(0,1.698,0,.132,.132,1.996,oak,9,pi/2)
  well.beam(.93,1.7,0,.93,1.35,0,.068,iron)
  well.beam(0,1.64,0,0,.971,0,.032,'#9b805d')
  pitch(well,0,2.34,0,2.09,1.79,.566,tile,oak)
  well.obstacle(0,0,1.87,1.87)
  boundary([[-4575,-6369.48],[-4567,-6351],[-4557,-6355.5]],.898)
  boundary([[-4553,-6357],[-4533,-6368],[-4542,-6391]],.882)
  postRails([[-4542,-6391],[-4554,-6415],[-4582,-6404]])
  postRails([[-4542,-6391],[-4558,-6384]])
  parcel([[-4567,-6351],[-4533,-6368],[-4542,-6391],[-4574,-6373]],lawn)
  parcel([[-4573,-6376],[-4583,-6404],[-4554,-6415],[-4542,-6391]],gravel)
  path([[-4560,-6364],f.point(-2.23,.46)],1.6)
  path([[-4555,-6359],[-4548,-6374],[-4558,-6392],[-4574,-6392]],2.55)
  for(const [x,z,h] of [[-4548,-6408,8],[-4565,-6414,9],[-4539,-6372,7],
    [-4544,-6385,5],[-4573,-6358,8],[-4594,-6392,9]])broadleaf(g,x,z,h,true)
}

export function yarnton(g){
  yarntonManor(g)
  yarntonSands(g)
  springHill(g)
  farms()
  cottages()
  grapes()
  school()
  smithy()
  redLion()
  greens(g)
}
