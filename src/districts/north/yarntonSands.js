import {broadleaf,tree} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel,pasture,clay} from '../../landscape/cover.js'
import {run,face,pitch,sash,opening,door,stack,slate,sides,pi,oak,iron,trim} from '../central/highSouthStone.js'
import {barn,boundary,house,range,rubble,lime,brick,stoneSlate,tile} from './wolvercotHouses.js'

// Ivy House (1842), OA Begbroke archaeology assessment (2023) OA 382.
// Joan Roe, Bygone Yarnton, reprinted Yarnton Village News Oct 2023
// p.23, records the wing, lodge and walled garden lost to road widening.
// The 25-inch plan fixes the footprint. Sashes, porch and ivy inferred.
function ivyHouse(g){
  const f=range(-3310,-6280,-3302,-6271,10.93,5.74,3.66,rubble,slate)
  for(const k of sides){
    for(const y of [1.58,4.47]){
      sash(f,k*3.62,y,1.38,1.91)
      sash(f.back,k*3.26,y,1.32,1.72)
      sash(face(f,k*f.w/2,-4.67,k*pi/2),0,y,1.32,1.71)
    }
    stack(f,k*5.14,9.04,-5.47,3,brick)
    f.box(k*.91,1.24,.69,.168,2.79,.161,trim)
    f.beam(k*.92,2.12,.69,k*.92,2.62,.18,.108,trim)
    for(let i=0;i<8;i++)f.ball(k*(5.46-.32*Math.sin(i*1.68)),.46+i*.61,.12,
      .51+.11*Math.cos(i),.72,.21,i%2?'#364629':'#4d5c35')
  }
  door(f,0,1.19,2.42,'#313e34')
  sash(f,0,4.47,1.31,1.87)
  pitch(face(f,0,.48,pi/2),0,2.69,0,1.38,2.31,.577,slate,lime)
  house(-3291,-6282,-3281,-6272,5.31,2,4.69)
  barn(-3280,-6270,-3271,-6261,2.42)
  const lodge=house(-3258,-6221,-3251,-6215,7.26,1,3.04,rubble,slate)
  opening(face(lodge,-lodge.w/2,-3.58,-pi/2),0,1.34,1.35,1.52)
  house(-3338,-6282,-3345,-6288,4.55,1,3.81,lime,stoneSlate)
  parcel([[-3300,-6268],[-3280,-6280],[-3264,-6247],[-3242,-6219],[-3258,-6209]],lawn)
  boundary([[-3300,-6266],[-3280,-6239],[-3264,-6222]],.86)
  boundary([[-3253,-6212],[-3246,-6210],[-3238,-6219],[-3263,-6289],[-3270,-6301]],1.19)
  path([[-3313,-6276],f.point(0,.18)],2.18)
  path([[-3262,-6222],[-3271,-6242],[-3291,-6264],[-3299,-6269]],2.42)
  for(const [x,z,h] of [[-3276,-6261,7],[-3264,-6256,9],[-3287,-6260,6],[-3267,-6235,7],
    [-3251,-6234,6],[-3259,-6260,9],[-3247,-6227,6],[-3242,-6215,8]])tree(g,x,z,h)
}

// A timber cart for the gravel and farm yards.
export function cart(a,b,A,B){
  const f=run(a,b,A,B)
  f.box(0,.743,0,1.57,.12,2.09,oak)
  f.box(0,.68,0,2.38,.118,.105,iron)
  f.obstacle(0,0,2.34,2.16)
  for(const k of sides){
    const w=face(f,k*1.047,0,k*pi/2)
    w.cyl(0,.701,0,.129,.129,.414,oak,9,0,pi/2)
    for(let i=0;i<16;i++){
      const angle=pi*i/8,u=.681*Math.cos(angle),v=.7+.681*Math.sin(angle)
      const U=.681*Math.cos(angle+pi/8),V=.7+.681*Math.sin(angle+pi/8)
      w.beam(u,v,0,U,V,0,.082,iron)
      w.beam(0,.701,0,u,v,0,.044,'#836341')
    }
    f.beam(k*.61,.77,.68,k*.42,.16,3.37,.089,oak)
    for(let i=0;i<3;i++){
      f.box(k*(.74+.036*i),.87+i*.17,0,.073,.161,2.12,'#856348')
      f.box(0,.87+i*.17,k*1.03,1.48+i*.091,.161,.073,'#906d49')
    }
    for(const z of [-.86,.72])f.beam(k*.769,.707,z,k*.879,1.34,z,.073,iron)
  }
  f.ball(0,1.05,0,.763,.436,.927,'#a99773')
}

function heaps(plots){
  for(const [a,b,width,height] of plots){
    const f=run(a-1,b,a+1,b)
    f.cyl(0,height/2-.23,0,width*.131,width,height+.46,'#ae9879',9)
    f.obstacle(0,0,width*1.23,width*1.23)
    for(let i=0;i<17;i++){
      const t=i*2.4,r=width*(.59+.4*Math.sin(i))
      f.ball(Math.cos(t)*r,height*(1-r/width),Math.sin(t)*r,
        .199,.121,.237,i%3?'#baa883':'#8d7d66')
    }
  }
}

// Oxford Archaeology, Land South of Sandy Lane, YASLADA (2020),
// §§7.7.4, 7.8.1 and 8.1.5. Early twentieth-century gravel extraction
// and the tracks mapped in 1880. Exclude the 1922 house and windpump.
// The extent worked and the arrangement of stockpiles c.1910 are uncertain.
function pit(g){
  parcel([[-3398,-6602],[-3317,-6634],[-3280,-6584],[-3340,-6559],[-3376,-6584]],clay)
  parcel([[-3356,-6590],[-3300,-6611],[-3299,-6601],[-3349,-6581]],gravel)
  path([[-3373,-6585],[-3344,-6596],[-3324,-6601]],2.77,gravel)
  heaps([[-3353,-6584,3.77,1.94],[-3341,-6588,4.16,2.01],[-3329,-6592,3.37,1.83],
    [-3304,-6597,2.45,1.22],[-3310,-6609,3.69,1.77]])
  cart(-3364,-6593,-3360,-6594)
  // Pair on Sandy Lane with dated plaque, OA Begbroke 2023, OA 381.
  const pair=house(-3376,-6605,-3388,-6601,5.49,2,5.18,brick,slate)
  pair.sign('1883',0,4.26,.091,.72,.351,'#ccb999','#594435')
  for(const k of sides)opening(face(pair,k*pair.w/2,-2.75,k*pi/2),0,4.14,.94,1.28)
  for(let i=0;i<10;i++)tree(g,-3278+i*3.1,-6642+i*8.5,7.3+i%4)
  parcel([[-3292,-6555],[-3251,-6575],[-3222,-6486],[-3320,-6435]],pasture)
  for(let i=0;i<8;i++){
    const x=-3353+12.7*i,z=-6479-6*i
    path([[x,z],[x+17.42,z+37.53]],7.96,{colour:i%2?'#798447':'#826844',height:.14})
  }
  boundary([[-3384,-6508],[-3362,-6460],[-3340,-6411]],.61)
  for(let i=0;i<6;i++)tree(g,-3378+10*i,-6514-4.21*i,4+i%3)
}

export function yarntonSands(g){
  ivyHouse(g)
  pit(g)
  // OS plots 193, 191. Smallholds on both sides of Gravel Pits Lane.
  // Wall and roof materials, subdivision of cottages and gardens inferred.
  house(-3474,-6492,-3469,-6487,9.4,1,4.82,rubble,stoneSlate)
  barn(-3454,-6506,-3448,-6501,4.26,3.2,tile)
  boundary([[-3488,-6483],[-3460,-6511],[-3442,-6495],[-3470,-6476]],.8)
  path([[-3495,-6463],[-3477,-6485],[-3471,-6490]],2.67)
  house(-3324,-6325,-3317,-6331,7.65,1,4.59,lime)
  house(-3294,-6342,-3280,-6349,4.92,2,4.91,rubble,tile)
  house(-3267,-6360,-3260,-6364,6.17,1,4.63)
  house(-3303,-6304,-3310,-6315,5.98,2,4.42,brick,slate)
  house(-3217,-6394,-3222,-6405,4.34,1,4.59,lime)
  barn(-3221.5,-6405,-3213,-6409,4.46)
  barn(-3273,-6374,-3265,-6378,2.87)
  barn(-3309,-6344,-3306,-6340,3.37)
  barn(-3177,-6353,-3163,-6356,4.53)
  house(-3139,-6383,-3148,-6373,6.65,1,4.84)
  parcel([[-3281,-6312],[-3227,-6344],[-3182,-6362],[-3204,-6341]],gravel)
  heaps([[-3253,-6325,2.6,1.37],[-3245,-6329,3.46,1.53],[-3211,-6344,2.14,1.3]])
  for(const line of [
    [[-3333,-6310],[-3301,-6334],[-3295,-6320]],[[-3318,-6339],[-3302,-6352]],
    [[-3283,-6355],[-3258,-6373],[-3254,-6368]],[[-3238,-6366],[-3227,-6352]],
    [[-3208,-6383],[-3201,-6364]],[[-3161,-6383],[-3153,-6403],[-3138,-6388]]
  ])boundary(line,.78)
  for(const [x,z,h] of [[-3480,-6498,8],[-3452,-6489,9],[-3464,-6476,7],
    [-3317,-6317,8],[-3284,-6336,8],[-3276,-6365,6],[-3212,-6382,9],
    [-3178,-6378,8],[-3222,-6409,8],[-3281,-6303,10]])broadleaf(g,x,z,h,true)
}
