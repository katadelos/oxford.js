import {run,pitch,oak,stone} from '../central/highSouthStone.js'
import {barn,boundary} from './ducklington.js'
import {hedge} from './duckWest.js'
import {broadleaf,willow} from '../../landscape/trees.js'
import {path,parcel,clay} from '../../landscape/cover.js'

// NLS OS 25-inch SP 42 09, Derrymerrys Barn immediately west of the
// guidepost, plots 270–271. Heights, openings and roofing inferred.
// The dotted north range is interpreted as an open cart shed.

function derrymerrys(){
  parcel([[-8873,-3471],[-8853,-3472],[-8851,-3453],[-8872,-3452]],clay)
  barn([-8873,-3451,-8872,-3471],6.4,4.31,3.22,'#797264')
  barn([-8870,-3454,-8870,-3459],2.42,2.72,1.13)
  const f=run(-8872,-3466.45,-8853,-3467.45)
  pitch(f,0,2.91,-2.26,f.w+.24,4.82,1.6,'#84543e',stone)
  f.box(0,1.05,-4.36,f.w,3.72,.32,stone)
  f.block(0,-4.36,f.w,.32)
  f.box(0,2.78,0,f.w,.26,.23,oak)
  for(let i=0;i<=5;i++){
    const x=f.w*(i/5-.5)
    f.box(x,1.14,0,.2,3.37,.2,oak)
    f.block(x,0,.2,.2)
    for(const k of [-1,1])if(i+k>=0&&i+k<=5)
      f.beam(x,2.01,0,x+.72*k,2.69,0,.13,oak)
  }
  boundary([[-8872,-3452],[-8851,-3453],[-8852,-3461]])
  hedge([[-8851,-3453],[-8829,-3452],[-8823,-3474]],1.16)
  path([[-8847,-3474],[-8851,-3464],[-8863,-3461]],3.5,clay)
}

export function eynshamRoadFarms(s){
  derrymerrys()
  // OS plots 298 and 297. The footpath continues beyond the elbow
  // of the cart track. No dwelling identified at either field yard.
  path([[-9553,-3958],[-9436,-4034],[-9331,-4120]],1.17,clay)
  parcel([[-9573,-3936],[-9555,-3949],[-9545,-3935],[-9563,-3924]],clay)
  barn([-9546,-3939,-9558,-3930],5.38,3,1.7)
  barn([-9555,-3949,-9548,-3939],3.94,2.61,1.36,'#6b6a63')
  hedge([[-9573,-3936],[-9565,-3925],[-9561,-3928]])
  barn([-9452,-3737,-9446,-3734],4.47,2.51,1.54)
  // Detached range south of the Witney 4 / Oxford 7 milestone.
  barn([-9266,-3603,-9280,-3610],11.23,4.28,3.71,'#827967')
  path([[-9251,-3617],[-9260,-3603],[-9274,-3602]],3,clay)
  // Tree marks along the sinuous parish drain south of plot 262.
  // Species inferred. Plot 293 north of the road is in witneyApproach.
  for(const [a,b,h] of [[-9796,-3311,8],[-9790,-3340,9],[-9785,-3359,7],
    [-9777,-3378,11],[-9761,-3397,8],[-9749,-3410,10],[-9730,-3416,7],
    [-9674,-3550,9],[-9362,-3553,8],[-9350,-3538,7],[-9341,-3520,11]]){
    if(a<-9750)willow(s,a,b,h)
    else broadleaf(s,a,b,h,true)
  }
}
