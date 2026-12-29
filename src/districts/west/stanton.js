import {site} from '../../core/site.js'
import {house,outbuilding,boundary,stone,brick,buff,lime} from '../east/oldHeadingtonFabric.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {run,face,arch,pitch,pi,sides,oak,stack,gradedSill} from '../../architecture/range.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {light,rubble,dress,red,boards,washed,stoneSlates} from './standlakeFabric.js'
import {pump} from './standlakeWalls.js'
import {path,parcel,lawn,gravel,clay} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

// 25-inch OS SP4105, NLS. Preserve the open corner between the
// Harcourt Arms and the school. The map fixes groups and bearings,
// not heights, precise bay spacings or joinery. Use c.1910 throughout.
function range(id,f,depth,eaves,rise,wall,entry){
  return streetRange({id:'stanton-harcourt/'+id,source:'OS SP4105. NHLE '+entry,
    inferred:'Window dimensions, roof pitch, elevations of returns and yards.',
    period:1910,depth,eaves,wall,gableEnds:sides,roof:{rise,cover:stoneSlates}},f)
}

// NHLE 1053130. The middle first-floor opening is blocked. Keep its
// brick head and sill level with the two surviving cross windows.
function harcourtArms(){
  const g=run(-9460,794,-9469,784)
  const {front,rear}=range('inn',g,6.34,5.24,3.053,rubble,1053130)
  const head=(x,y,w)=>arch(front,x,y,w/2+.08,.149,.173,.216,red)
  for(const k of sides){
    const x=k*3.99
    for(const y of [1.469,3.976]){
      light(front,'cross-'+x+'-'+y,x,y,1.603,1.46,2,'casement',boards)
      front.box(x,y+.12,.031,1.628,.092,.143,oak)
      front.box(x,y,.034,.107,1.482,.148,oak)
      head(x,y+.766,1.603)
      light(rear,'yard-'+x+'-'+y,-x,y,1.162,1.141,2,'casement',boards)
    }
    stack(g,k*(g.w/2-.477),8.023,-3.17,2,brick)
    for(let i=0;i<16;i++){
      const width=i%2?.308:.494
      g.box(k*(g.w-width)/2,i*.328+.148,.011,width,.314,.097,dress)
    }
  }
  head(0,4.742,1.603)
  front.box(0,3.976,.007,1.603,1.46,.021,washed)
  front.box(0,3.183,.044,1.864,.132,.237,dress)
  const y=gradedSill(front,0,1.108)
  front.door({id:'entry',x:0,width:1.108,sill:y,height:2.084,kind:'boarded',paint:oak})
  head(0,y+2.11,1.108)
  pitch(face(g,0,.621,pi/2),0,y+2.535,0,1.27,1.99,.522,stoneSlates,boards)
  for(const k of sides){
    g.box(k*.781,y+2.455,.552,.127,.16,1.147,boards)
    g.beam(k*.781,y+1.852,.064,k*.781,y+2.431,.921,.131,boards)
  }
  const wing=face(g,g.w/2+3.792,0)
  wing.w=7.584
  const ext=range('inn-brick',wing,6.34,5.162,2.931,red,1053130)
  for(const k of sides){
    light(ext.front,'upper-'+k,1.917*k,3.918,1.781,1.22,3,'casement',boards)
    light(ext.rear,'back-'+k,1.917*k,1.524)
  }
  // Single-storey projection in front of the brick range. Only the
  // upper half of each gable is hipped. Stop below the casement sills.
  const lean=face(wing,0,3.136)
  lean.w=6.716
  const one=streetRange({id:'stanton-harcourt/forewing',source:'NHLE 1053130',
    period:1910,depth:3.136,eaves:2.339,wall:red,roof:{rise:.914,cover:stoneSlates},
    inferred:'Position of the passage door and form of the two ground lights.'},lean,f=>{
    const slope=(side,end,t)=>[end*3.484,2.339+.914*t,-1.568+side*1.661*(1-t)]
    const peak=end=>[end*2.611,3.253,-1.568]
    const faces=[]
    for(const k of sides){
      faces.push([slope(k,-1,0),slope(k,1,0),slope(k,1,.5),peak(1),peak(-1),slope(k,-1,.5)])
      faces.push([slope(1,k,.5),slope(-1,k,.5),peak(k)])
      f.box(k*3.251,2.541,-1.568,.212,.459,2.39,red)
      for(const j of sides)f.beam(k*3.251,2.297,-1.568+j*1.417,k*3.251,2.693,-1.568+j*.704,.22,red)
    }
    roofPlanes(f,{faces,colour:stoneSlates,thickness:.087})
  })
  one.front.door({id:'yard',x:2.19,width:1.017,height:2.043,kind:'boarded',paint:oak})
  for(const x of [-2.116,.121])light(one.front,'bar-'+x,x,1.383,1.441,1.034,3,'casement',boards)
  outbuilding(-9463,770,-9474,757,5.45)
  parcel([[-9472,779],[-9464,777],[-9451,791],[-9457,796]],gravel)
}

function church(){
  // NHLE 1053164. Central crossing, two separate bell lights over
  // the round-headed Norman stage. Graduated triplets in the chancel.
  const g=site(0,0,-9325.5,843.9,-.308)
  const arm=(name,x,z,turn,w,d,h,r,wall)=>{
    const f=face(g,x,z,turn)
    f.w=w
    return range('church/'+name,f,d,h,r,wall,1053164)
  }
  const nave=arm('nave',-12.86,4.033,0,17.32,8.066,6.219,2.521,washed)
  const choir=arm('chancel',11.624,3.67,0,14.848,7.34,5.94,3.097,washed)
  const transept=arm('crossing',4.2,0,pi/2,25.31,8.4,6.23,2.932,rubble)
  const chapel=arm('chapel',9.783,10.624,0,11.166,6.954,6.89,1.334,dress)
  for(const f of [nave.front,nave.rear]){
    for(const x of [-5.861,4.591]){
      lancet(f,x,2.591,1.067,2.527,1,.537)
      arch(f,x,4.581,.582,.582,.21,.128,dress)
    }
    f.box(0,6.277,0,17.34,.544,.28,rubble)
    f.box(0,6.597,0,17.49,.128,.37,dress)
  }
  nave.rear.door({id:'north',x:-1.4,width:1.412,height:2.401,paint:oak,kind:'boarded'})
  const porch=face(nave.rear,-1.4,1.577,pi/2)
  pitch(porch,0,2.91,0,3.525,3.68,1.38,stoneSlates,rubble)
  for(const k of sides){
    porch.box(0,1.186,k*1.52,3.12,3.419,.463,rubble)
    porch.obstacle(0,k*1.52,3.12,.463)
  }
  arch(face(nave.rear,-1.4,3.21),0,1.891,1.254,.958,.28,.248,dress)
  lancet(nave.ends[-1],0,1.72,3.871,4.77,5,1.71)
  lancet(transept.ends[-1],0,1.51,3.492,4.641,5,1.681)
  lancet(transept.ends[1],0,1.72,2.781,4.224,3,1.41)
  for(const i of [-1,0,1]){
    lancet(choir.ends[1],i*1.343,1.62,.981,i?3.52:4.24,1,.792)
    for(const x of [-3.531,3.514])lancet(choir.rear,x+i*1.172,1.672,.78,i?3.06:3.362,1,.657)
    lancet(chapel.front,i*3.491,1.561,2.276,4.07,3,1.08)
  }
  lancet(chapel.ends[1],0,1.471,3.172,4.511,4,1.174)
  g.box(0,8.491,0,8.4,9.631,8.4,washed)
  g.box(0,16.212,0,8.37,5.826,8.37,rubble)
  for(const y of [13.301,18.992])g.box(0,y,0,8.771,.262,8.771,dress)
  for(let i=0;i<4;i++){
    const f=face(face(g,0,0,i*pi/2),0,4.19)
    lancet(f,0,9.671,1.497,2.587,1,.751,true)
    arch(f,0,11.507,.851,.851,.19,.234,dress)
    lancet(f,0,14.094,2.412,3.974,2,1.256,true)
    f.box(0,19.442,-.234,8.38,.769,.492,rubble)
    for(let j=-2;j<=2;j++){
      f.box(j*1.839,20.201,-.234,1.041,.804,.492,rubble)
      f.box(j*1.839,20.662,-.234,1.141,.142,.602,dress)
    }
  }
  g.cyl(5.32,4.51,-5.39,1.62,1.62,10.772,dress,8)
  g.cyl(5.32,12.82,-5.39,.044,1.811,6.05,stoneSlates,8)
  g.obstacle(5.32,-5.39,3.1,3.1)
  parcel([[-9371,820],[-9309,798],[-9288,856],[-9351,881]],lawn)
  boundary([[-9371,820],[-9339,809]],1.17)
  boundary([[-9335,808],[-9309,798],[-9288,856]],1.17)
  path([[-9337,797],[-9337,808],[-9340,834]],1.822,gravel)
}

function village(s){
  house(-9776,403,-9771,415,7.17,4.77,2.861,stone)
  outbuilding(-9772,421,-9762,417,4.86)
  outbuilding(-9757,407,-9760,398,5.16)
  house(-9748,598,-9739,611,7.4,4.715,3.216,stone,2)
  outbuilding(-9725,603,-9739,611,5.16)
  outbuilding(-9720,577,-9708,566,7.56)
  outbuilding(-9706,567,-9690,589,5.12)
  path([[-9775,605],[-9758,597],[-9746,593],[-9713,574]],3.121,clay)
  house(-9727,663,-9723,670,7.113,4.344,2.702,stone)
  house(-9732,684,-9725,694,5.37,4.661,2.889,stone)
  house(-9739,707,-9756,718,5.431,4.258,3.185,stone,3,'thatch')
  house(-9752,706,-9770,719,5.846,4.151,2.791,stone,3)
  outbuilding(-9759,743,-9739,758,4.59)
  path([[-9728,704],[-9699,698],[-9679,668],[-9668,660],[-9667,601],[-9631,553]],3.039,gravel)
  // The post office and smithy face one another across the west fork.
  house(-9645,728,-9632,722,6.242,4.457,2.51,stone,2)
  house(-9626,716,-9618,708,5.274,4.156,2.462,brick)
  outbuilding(-9662,761,-9670,752,5.33)
  pump(-9727,728,.694)
  // Parsonage Farm. Two folds on either side of the winding approach.
  outbuilding(-9604,671,-9614,652,6.08)
  outbuilding(-9614,671,-9628,681,5.914)
  outbuilding(-9582,635,-9573,650,5.863)
  house(-9585,606,-9570,599,10.639,5.934,4.129,stone)
  outbuilding(-9563,611,-9541,597,5.71)
  outbuilding(-9592,622,-9608,606,5.572)
  path([[-9585,639],[-9582,622],[-9578,604]],2.877)
  house(-9512,692,-9497,703,5.941,4.832,2.756,stone,2)
  house(-9490,709,-9484,700,6.445,4.139,2.537,stone)
  // Schoolroom and the thin row opposite, behind the old stocks.
  house(-9472,729,-9459,742,7.387,4.911,3.819,stone)
  house(-9487,738,-9501,727,5.471,4.628,2.762,lime,3)
  outbuilding(-9474,750,-9486,759,5.13)
  boundary([[-9477,747],[-9453,772],[-9449,773]],.89)
  boundary([[-9445,747],[-9432,768],[-9422,784]],1.147)
  // Keep both cut-throughs around the trees at the narrowed end.
  parcel([[-9429,793],[-9404,808],[-9412,815],[-9433,824],[-9431,813]],lawn)
  for(const p of [[-9425,809,9.781],[-9417,808,7.35],[-9426,815,11.53],[-9430,817,7.85],
    [-9446,806,14.519],[-9404,761,12.3],[-9327,867,13.477],[-9361,828,11.36]])broadleaf(s,...p)
  // Bedwell's Farm, the open west end of the barn court and well.
  house(-9353,794,-9338,783,7.28,4.931,3.092,buff)
  outbuilding(-9365,734,-9337,744,6.123)
  outbuilding(-9383,753,-9366,740,7.03)
  outbuilding(-9376,755,-9391,767,5.89)
  outbuilding(-9347,818,-9331,810,6.82)
  pump(-9348,798,-.32)
  house(-9474,817,-9488,830,7.242,4.799,3.241,stone,2)
  house(-9476,865,-9473,880,6.184,4.921,2.742,stone,2)
  outbuilding(-9510,885,-9485,874,4.793)
  outbuilding(-9489,882,-9484,899,5.04)
  house(-9469,920,-9464,935,6.521,4.192,2.731,brick,2)
  outbuilding(-9453,971,-9452,982,4.88)
  outbuilding(-9445,878,-9441,896,5.196)
  house(-9439,949,-9435,988,7.654,4.918,2.861,stone,5)
  outbuilding(-9429,939,-9409,933,4.51)
  outbuilding(-9426,968,-9397,960,5.41)
  outbuilding(-9399,945,-9385,942,5.324)
  parcel([[-9441,923],[-9383,919],[-9381,949],[-9438,964]],clay)
  path([[-9449,933],[-9436,930],[-9409,927],[-9392,923]],3.78,clay)
  house(-9446,853,-9396,820,7.439,5.942,3.813,stone,3)
  house(-9417,854,-9402,880,8.274,6.8,3.575,stone)
  // NHLE 1053135 and Taunt HT12485. The square kitchen ends under
  // an octagonal smoke roof. Louvre height and framing inferred.
  const k=site(0,0,-9390.4,895.9,-.403)
  k.block(0,0,11.75,11.75)
  k.box(0,3.619,0,11.75,9.181,11.75,rubble)
  k.box(0,8.239,0,12.121,.292,12.121,dress)
  k.cyl(0,9.311,0,6.363,6.363,2.046,oak,8)
  k.cyl(0,15.249,0,.191,6.917,10.019,stoneSlates,8)
  for(let i=0;i<8;i++){
    const f=face(k,0,0,(i+.5)*pi/4)
    for(let j=0;j<5;j++)f.box(0,8.612+j*.36,5.962,4.974,.161,.302,boards,0,.47)
    for(let j=-2;j<=2;j++)f.box(j*1.193,9.261,5.957,.171,2.08,.222,oak)
    if(!(i%2))continue
    const wall=face(face(k,0,0,(i-1)*pi/4),0,5.875)
    for(const x of [-2.763,2.763])lancet(wall,x,3.942,1.452,2.469,2,.64)
  }
  const p=site(0,0,-9369.42,860.529,-.369)
  p.block(0,0,8.02,7.31)
  p.box(0,6.831,0,8.02,16.114,7.31,rubble)
  p.box(0,14.627,0,8.437,.331,7.816,dress)
  for(let i=0;i<4;i++){
    const f=face(face(p,0,0,i*pi/2),0,i%2?4.01:3.655)
    for(const h of [1.29,5.483,10.017])lancet(f,0,h,1.668,2.391,2,.673)
    for(let j=-2;j<=2;j++)f.box(j*(i%2?1.561:1.774),15.38,-.22,.919,1.1,.411,dress)
  }
}

export function stanton(s){
  harcourtArms()
  church()
  village(s)
}
