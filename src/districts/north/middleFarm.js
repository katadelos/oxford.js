import {broadleaf} from '../../landscape/trees.js'
import {path,parcel,gravel,clay,pasture,lawn} from '../../landscape/cover.js'
import {run,face,door,sash,stack,slate,oak,pi,sides} from '../central/highSouthStone.js'
import {barn,boundary,range,rubble,stoneSlate,brick,tile} from './wolvercotHouses.js'
import {hedge} from './duckWest.js'

// OS Kidlington inset SP 511 123, Middle Farm. The two folds open
// onto the same bridleway. The probable dwelling is the irregular
// block north of it. Elevations, roof materials and uses tentative.
export const middleFarmViews=[
  ['Middle Farm, Water Eaton',133,-5858,55,6]
]

function farmhouse(){
  const f=range(157,-5868,172,-5874,8.13,5.61,3.61,rubble,stoneSlate)
  for(const k of sides){
    for(const y of [1.51,4.38]){
      sash(f,k*5.12,y,1.37,1.68)
      sash(face(f,k*f.w/2,-4.04,k*pi/2),0,y,1.04,1.39)
    }
    stack(f,k*7.14,9.01,-4,3,brick)
  }
  door(f,0,1.12,2.32,'#414b39')
  sash(f,0,4.38,1.19,1.47)
  f.box(0,2.63,.49,2.06,.143,1.2,slate,0,0,.29)
  for(const k of sides)f.beam(k*.83,1.91,.06,k*.83,2.47,.88,.105,oak)
  const rear=range(149,-5887,154,-5876,9.08,4.26,3.18)
  door(rear,-2,1,2.16)
  sash(rear,2.68,1.45,1.18,1.39)
  stack(rear,-4.74,7.31,-4.54,2,brick)
  barn(162,-5883,175,-5888,4.32,2.66,slate)
  barn(173,-5882,177,-5874,5.68,3.49,stoneSlate)
  parcel([[126,-5858],[143,-5873],[151,-5880],[158,-5868]],lawn)
  path([[146,-5862],[153,-5863],[164,-5871]],1.75)
  boundary([[128,-5856],[138,-5861],[143,-5862]],.85)
  boundary([[150,-5866],[156,-5868]],.85)
}

// Shallow open cart shelter against the southern yard's east wall.
function shelter(){
  const f=run(174,-5867,185,-5842)
  f.box(0,1.26,-4.55,f.w,4.3,.4,rubble)
  f.box(0,3.19,-2.23,f.w+.32,.18,5.16,tile,0,0,.207)
  f.box(0,2.56,0,f.w,.23,.21,oak)
  f.footprint(0,-2.25,f.w,4.7)
  f.obstacle(0,-4.55,f.w,.4)
  for(let i=0;i<=6;i++){
    const x=(i/6-.5)*(f.w-.23)
    f.box(x,1.03,0,.2,3.13,.2,oak)
    f.box(x,.11,0,.38,.54,.38,rubble)
    f.obstacle(x,0,.38,.38)
    f.beam(x,2.61,0,x,3.56,-4.56,.15,oak)
    for(const k of sides)if(i+k>=0&&i+k<=6)f.beam(x,1.83,0,x+k*.81,2.56,0,.11,oak)
  }
}

function yards(){
  barn(135,-5920,154,-5927,6.46,3.47,stoneSlate)
  barn(138,-5919,147,-5899,5.14,2.81,tile)
  barn(153,-5900,162,-5904,5.16,2.64,slate)
  barn(161,-5931,170,-5908,4.52,3.22,stoneSlate)
  parcel([[135,-5920],[160,-5930],[171,-5905],[151,-5896]],clay)
  path([[110,-5889],[127,-5900],[141,-5893],[150,-5895],[150,-5902],[148,-5910],[164,-5917]],2.83)
  path([[123,-5852],[146,-5861],[174,-5870],[184,-5871],[200,-5878],[250,-5876],[310,-5900]],3.06,gravel)
  path([[44,-5706],[44,-5750],[49,-5777],[62,-5810],[85,-5830],[123,-5852]],3)
  parcel([[150,-5858],[178,-5869],[195,-5840],[161,-5829]],clay)
  shelter()
  barn(165,-5832,186,-5840,4.1,2.86)
  barn(152,-5852,161,-5832,5.63,3.39,stoneSlate)
  barn(184,-5856,199,-5862,5.22,3.13,slate)
  boundary([[146,-5858],[159,-5827],[194,-5839],[185,-5859]],1.08)
  path([[162,-5866],[167,-5854],[175,-5840]],2.69)
  // Detached L beside the southern boundary of parcel 41.
  barn(81,-5718,84,-5703,7.34,3.92,stoneSlate)
  barn(86,-5698,107,-5701,6.35,3.13)
  path([[44,-5706],[64,-5709],[79,-5711]],2.36)
  boundary([[64,-5706],[66,-5688],[78,-5689],[81,-5691],[81,-5706]],1.26)
}

function orchard(s){
  parcel([[197,-5914],[247,-5917],[259,-5901],[250,-5877],[200,-5879]],pasture)
  hedge([[199,-5881],[197,-5914],[247,-5917],[259,-5901],[252,-5880]])
  for(const [a,b] of [[204,-5910],[216,-5912],[233,-5913],[247,-5912],[204,-5897],
    [218,-5897],[250,-5898],[206,-5882],[220,-5883],[237,-5882],[251,-5886]])
    broadleaf(s,a,b,5.97+1.1*Math.sin(a+b),true)
  hedge([[251,-5873],[251,-5843],[202,-5839],[195,-5839]])
  hedge([[237,-5841],[251,-5799],[206,-5797],[179,-5799],[167,-5829]])
  hedge([[46,-5709],[31,-5905],[64,-5917],[77,-5914],[101,-5897],[115,-5861]])
  hedge([[120,-5846],[137,-5817],[158,-5779],[176,-5734],[89,-5720]])
  hedge([[31,-5905],[28,-5940],[41,-5948],[64,-5917]])
  hedge([[29,-5941],[19,-5961],[-11,-5987]])
  for(const p of [[32,-5941,10],[36,-5928,7],[43,-5929,8],[104,-5742,11],[38,-5705,9],
    [131,-5863,8],[146,-5886,7],[242,-5840,9]])broadleaf(s,...p,true)
}

export function middleFarm(s){
  farmhouse()
  yards()
  orchard(s)
}
