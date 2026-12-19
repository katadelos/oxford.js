import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {facade} from '../../core/facade.js'
import {framedSash} from '../../core/sash.js'
import {masonry} from '../west/castle.js'
import {hip} from '../north/woodstockCentre.js'
import {run,face,pitch,pi,sides,arch,opening,iron,pane,oak,trim} from '../central/highSouthStone.js'

// Elsfield under the Parsons family, c.1904. OS 25-inch at SP 539 101,
// SP 540 099. Compare Elsfield Village History, The Parsons Years and
// Education. The outline and divisions of each steading follow the OS,
// even where the farm has since been rebuilt. EA 1 m DSM/DTM and Earth
// plan and SW/E obliques for the surviving houses. Yard uses, joinery,
// colours and the heights of the lost ranges are inferences.
const rubble='#c1b18f',ashlar='#d0bf9f',lime='#ebe3c9',clay='#93573e'
const flags='#7e705d',slate='#555860',thatch='#987c4e',green='#405347'

function range(line,d,h,r,roof=flags,wall=rubble,shape='gable'){
  const f=run(...line),w=f.w
  const base=Math.min(-1.4,...[0,-d].flatMap(z=>[-w/2,0,w/2].map(
    x=>heightAt(...world(...f.point(x,z)))-f.height-.36)))
  const fabric=wall===ashlar?'ashlar':'rubble'
  masonry(f,0,(h+base)/2,-d/2,w,h-base,d-.32,wall,0,fabric)
  f.block(0,-d/2,w,d)
  f.rear=face(f,0,-d,pi)
  for(const side of [f,f.rear]){
    side.cut=facade(side,w,h,base,(...a)=>masonry(side,...a,wall,0,fabric))
    side.box(0,h-.099,.027,w,.161,.189,roof===thatch?'#755e40':iron)
  }
  if(shape==='cross')pitch(face(f,0,-d/2,pi/2),0,h,0,d,w,r,roof,wall)
  else if(shape==='hip'&&w<d)hip(face(f,w/2,-d/2,pi/2),d,w,h,r,roof)
  else if(shape==='hip')hip(f,w,d,h,r,roof)
  else if(shape==='pair'){
    for(const k of sides)pitch(f,0,h,-d/2+k*d/4,w,d/2,r,roof,wall)
  }else if(roof===thatch){
    // Deep thatch over the wall plate, turned down at the eaves.
    for(const k of sides){
      f.gable(k*(w/2-.086),h,-d/2,.19,r,d,wall)
      f.box(0,h+r/2,-d/2+k*d/4,w+.45,.42,Math.hypot(d/2,r)+.6,roof,0,0,k*Math.atan2(2*r,d))
      f.box(0,h+r-.16,-d/2+k*.32,w+.54,.54,1.07,'#ab8e5f',0,0,k*.68)
    }
  }else pitch(f,0,h,-d/2,w,d,r,roof,wall)
  return f
}

function light(f,x,y,w=1.14,h=1.2,n=3,sash=false){
  const z=f.cut?.(x,y,w,h)??.041
  framedSash(f.box,x,y,0,w,h,pane,lime,trim,n,sash?4:3,1,z)
  if(!sash)for(let i=1;i<n;i++)f.box(x+w*(i/n-.5),y,z+.031,.075,h,.093,lime)
  f.box(x,y+h/2+.15,.045,w+.46,.174,.185,sash?trim:oak)
  if(sash)f.box(x,y+h/2+.17,.087,.244,.285,.23,ashlar)
}

function door(f,x,h=2.02,c=green,w=.97){
  const z=f.cut?.(x,h/2+.06,w,h)??.035
  for(let i=0;i<6;i++)f.box(x+w*(i-2.5)/6,h/2+.06,z,w/6-.007,h,.079,c)
  for(const k of sides){
    f.box(x+k*(w/2+.055),h/2,.023,.11,h+.2,.18,trim)
    f.box(x-.2,h/2+k*h*.33,z+.052,.5,.058,.038,iron)
  }
  f.box(x,h+.161,.05,w+.47,.202,.256,oak)
  f.ball(x+.32,1,z+.096,.046,.047,.047,'#be9c58')
  f.box(x,.012,.22,w+.39,.143,.55,ashlar)
}

function pots(f,x,y,z,n=2,stone=false){
  const w=.21+.363*n,colour=stone?ashlar:clay
  masonry(f,x,y-.51,z,w,3,.76,colour,0,stone?'ashlar':'brick')
  for(const dy of [.71,.96])f.box(x,y+dy,z,w+.192,.148,.938,colour)
  for(let i=0;i<n;i++){
    const u=x+.363*(i-(n-1)/2)
    f.cyl(u,y+1.31,z,.12,.144,.551,'#a56144',9)
    f.cyl(u,y+1.56,z,.137,.137,.087,'#8c5139',9)
  }
}

function dormer(f,x,y,roof=flags){
  const g=face(f,x,-.19)
  masonry(g,0,y,-.86,1.69,1.5,1.76,rubble)
  pitch(face(g,0,-.83,pi/2),0,y+.74,0,1.91,1.84,.85,roof,rubble)
  light(g,0,y,1.09,.99,2)
  for(const k of sides)g.beam(0,y+1.59,.19,k*.98,y+.67,.19,.119,roof===thatch?thatch:lime)
}

function barn(line,d,h=3.08,r=1.95,roof=flags,n=1){
  const f=range(line,d,h,r,roof)
  for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*f.w,w=Math.min(2.82,f.w/n-.84),H=Math.min(3.42,h-.22)
    const z=f.cut(x,H/2,w,H)
    for(let j=0;j<10;j++)f.box(x+w*(j-4.5)/10,H/2,z,w/10-.009,H,.093,j%3===1?'#53402e':oak)
    for(const k of sides){
      for(const dy of [.24,.78])f.box(x+k*w/3,H*dy,z+.057,w*.33,.086,.051,iron)
      f.box(x+k*(w/2+.08),H/2,.03,.16,H,.23,oak)
    }
    f.box(x,H+.09,.051,w+.57,.18,.25,oak)
  }
  const bays=Math.ceil(f.w/5)
  for(let i=0;i<bays;i++)f.rear.box(f.w*((i+.5)/bays-.5),h*.65,.015,.141,.72,.046,'#352d22')
  return f
}

// NHLE 1285138. West garden front over a blind basement, double-gabled
// south return and porch. Keep the larger late Victorian range tight to
// the lane. Ridge heights differ sharply across the falling lawn.
function manor(){
  const house=range([2969.3,-3660.9,2970.9,-3672.2],13.81,6.56,3.18,flags,ashlar,'pair')
  for(const x of [-3.68,0,3.68]){
    for(const y of [1.86,4.96])light(house.rear,x,y,1.41,1.96,3,true)
    house.rear.box(x,-.91,.056,1.41,1.14,.134,'#b7aa90')
    house.rear.box(x,-.27,.051,1.82,.18,.156,trim)
    if(x<3)for(const y of [1.86,4.96])light(house,x,y,1.33,1.86,3,true)
  }
  house.rear.box(0,3.38,.064,house.w,.21,.212,trim)
  const south=face(house,-house.w/2,-6.905,-pi/2)
  for(const k of sides){
    for(const y of [1.89,5.03])light(south,k*3.47,y,1.41,1.92,3,true)
    light(south,k*3.47,7.71,.97,1.33,3,true)
    pots(house,4.8,9.55,-6.9+k*3.46,3,true)
  }
  dormer(house,-3.65,7.38)
  const porch=range([2974.4,-3666.6,2974.95,-3670.8],4.6,6.73,1.94,flags,ashlar,'cross')
  door(porch,0,2.59,oak,1.38)
  light(porch,0,4.92,1.27,1.89,3,true)
  // Geograph 65476, 13 October 2005, looking north-west: dark
  // timber canopy, glazed cheeks, chamfered stack and attic light.
  // Omit the Buchan plaque, modern bollards and external cabling.
  light(porch,0,7.32,.84,.74,2)
  const canopy=face(porch,0,.73,pi/2)
  pitch(canopy,0,2.56,0,1.92,2.39,1.25,flags,oak)
  for(const k of sides){
    porch.box(k*.985,.13,.71,.31,1.01,1.43,rubble)
    porch.box(k*.985,1.64,.71,.12,2.03,1.43,oak)
    porch.obstacle(k*.985,.71,.31,1.43)
    const cheek=face(porch,k*1.05,.71,k*pi/2)
    for(const x of [-.32,.32]){
      cheek.box(x,1.93,.026,.51,1.13,.053,pane)
      for(const t of sides)cheek.beam(x-.25,1.93-.55*t,.065,x+.25,1.93+.55*t,.065,.024,iron)
    }
    porch.beam(0,3.81,1.76,1.26*k,2.5,1.76,.14,oak)
  }
  masonry(porch,2.51,5.2,-.29,.91,12.58,1.01,rubble)
  porch.obstacle(2.51,-.29,.91,1.01)
  for(const h of [4.76,10.93,11.47])porch.box(2.51,h,-.29,1.13,.156,1.24,trim)
  const wing=range([2975.1,-3671.72,2977.3,-3686.8],11.21,8.1,3.35,flags,rubble,'pair')
  for(const side of [wing,wing.rear]){
    for(const x of [-5.89,-3.01,2.86,6.04]){
      opening(side,x,1.91,1.6,2.11,2,1)
      opening(side,x,5.37,1.49,1.92,2,1)
    }
    for(const k of sides){
      side.box(1.34*k,4.13,.21,.38,8.42,.47,trim)
      side.box(1.34*k,8.22,.22,.5,.24,.56,trim)
      dormer(side,k*4.92,8.7)
    }
    opening(side,0,3.41,2.13,4.95,3,2)
    arch(side,0,5.94,1.17,.88,.159,.21,trim)
    side.cyl(0,5.94,.029,.96,.96,.058,pane,19,0,pi/2)
    for(const k of sides)side.box(k*.39,6.28,.134,.114,.83,.178,trim)
  }
  const end=face(wing,wing.w/2,-5.6,pi/2)
  for(const k of sides){
    for(const y of [2,5.45,8.86])opening(end,k*2.81,y,1.72,1.84,2,1)
    pots(wing,k*6.74,11.56,-5.59+2.81*k,4,true)
  }
  wing.box(0,7.82,-5.61,16.24,.211,11.65,ashlar)

  // Manor yard (plot 57). NHLE 1181197, medieval three-bay barn.
  // Restore the paired doors and stepped buttresses before conversion.
  const old=barn([2963.6,-3724,2965.9,-3742.5],7.24,4.04,3.44,clay)
  for(const side of [old,old.rear]){
    for(const k of sides){
      side.box(k*5.9,2.56,.06,.17,.97,.145,iron)
      for(const [h,d] of [[1.33,.73],[2.74,.5],[3.42,.29]]){
        side.box(k*2.84,h/2-.53,d/2,.72,h+1.06,d,rubble)
        side.box(k*2.84,h,d/2,.84,.207,d+.16,trim,0,0,.3)
      }
      side.obstacle(k*2.84,.365,.72,.73)
    }
  }
  old.rear.box(0,1.71,.05,2.87,3.46,.14,oak)
  for(const k of sides)old.gable(k*9.36,4.03,-3.62,.08,3.47,7.22,'#61523e')
  barn([2974.8,-3729,2972.2,-3695.6],7.16,4.23,3.42,flags,4)
  barn([2966.7,-3729.8,2981.9,-3728.9],7.27,4.13,3.1,flags,2)
  barn([2953,-3705,2956.2,-3724.1],7.15,3.35,2.71,slate,2)
  barn([2974.6,-3762,2963.6,-3763.3],6.27,3.1,2.54)
  barn([2980.5,-3763,2982.5,-3773.9],6.76,3.01,2.39,clay)
  barn([2992.1,-3738.7,2990.3,-3724.1],5.92,3.4,2.58)
  barn([3007.8,-3667,3006,-3657.2],4.72,2.66,1.99,clay)
  barn([2983,-3653.7,2982.3,-3647.4],7.01,3.27,2.65)
  barn([2994.8,-3640.6,3000.8,-3639.7],4.57,2.54,1.75,clay)
  barn([3000.8,-3639.7,3006.8,-3638.8],4.57,2.51,1.73,clay)
}

// HE 1047617, Home Farm in plot 68. Five bays, iron trellis porch and
// gable stacks. Keep the two older yards in place of modern grain bins.
function homeFarm(){
  const f=range([3042.7,-3580.4,3042.7,-3567.5],10.3,6.49,2.63,flags,rubble,'pair')
  for(const x of [-5.03,-2.54,0,2.54,5.03]){
    for(const y of [1.84,4.96]){
      if(!x&&y===1.84)continue
      light(f,x,y,1.29,1.73,4,true)
      if(y===1.84){
        f.box(x,2.85,.056,1.74,.18,.221,clay)
        f.box(x,2.86,.088,.25,.25,.234,trim)
      }
    }
    light(f.rear,x,4.96,1.29,1.73,4,true)
  }
  door(f,0,2.45,green,1.18)
  for(const k of sides){
    f.box(k*.98,1.29,.64,.071,2.62,.08,iron)
    f.box(k*.98,1.29,1.33,.071,2.62,.08,iron)
    for(let j=0;j<4;j++)for(const t of sides)
      f.beam(k*.98,.65*j,.98+t*.33,k*.98,.65*(j+1),.98-t*.33,.038,iron)
    const x=k*(f.w/2+.19)
    masonry(f,x,3.62,-2.59,.76,9.21,1.25,ashlar,0,'ashlar')
    pots(f,x,9.21,-2.59,3,true)
  }
  f.box(0,2.69,.69,2.38,.113,1.61,slate,0,0,.131)
  dormer(f,0,7.12)
  dormer(f.rear,0,7.12)
  const wing=range([3053,-3576.4,3063.5,-3576.4],4.42,5.16,2.29,slate)
  door(wing,-1.7)
  for(const x of [-3.68,0,3.75])light(wing,x,3.97,1.11,1.36,3,true)
  barn([3064,-3576,3077,-3576.7],4.5,2.7,1.96)
  barn([3076.5,-3569.8,3077.4,-3576.3],3.25,2.68,1.83)
  barn([3078,-3571.1,3096,-3568.9],5.1,3.2,2.35,flags,3)
  // The north side climbs three metres. Step the sheds between bays.
  for(const [line,h] of [
    [[3045,-3623.3,3062.3,-3620.47],3.35],
    [[3062.3,-3620.47,3079.7,-3617.63],3.2],
    [[3079.7,-3617.63,3097,-3614.8],3.02]
  ])barn(line,6.07,h,2.67,slate,2)
  barn([3053.3,-3611,3055.1,-3621.6],7.06,3.61,2.77)
  barn([3052.1,-3593.9,3054,-3608],7.59,3.88,3.01)
  barn([3074.6,-3590.7,3079.2,-3617.6],6.04,3.9,2.94,flags,3)
  barn([3092.2,-3615.4,3087.9,-3586.4],5.34,3.44,2.7,slate,3)
  barn([3107,-3599,3108.6,-3610.3],5.68,2.9,2.36)
}

// NHLE 1047614. Earlier three bays to the garden, sash bay to the
// right, with the lower wing going back to the village street.
function churchFarm(){
  const f=range([2999.6,-3496.1,3007.8,-3482.8],8.55,5.42,2.44,slate)
  door(f,-1.74,2.13)
  for(const x of [-5.8,-1.74,1.86,5.74]){
    if(x!==-1.74)light(f,x,1.55,1.38,1.54,3,x>4)
    light(f,x,4.19,1.12,1.2,3,x>4)
  }
  for(const k of sides){
    pots(f,k*7.32,7.85,-4.21)
    light(f.rear,k*5.2,4.27,1.21,1.16)
    light(f.rear,k*5.2,1.63,1.29,1.32)
  }
  const wing=range([2993.8,-3492.55,3007,-3500.69],5.87,4.12,2.35,slate)
  light(wing,-5.2,2.36)
  const gable=face(wing,wing.w/2,-2.935,pi/2)
  for(let i=0;i<5;i++)for(let j=0;j<5-i;j++)gable.box((j-2+i*.5)*.48,4.37+i*.32,.071,.24,.181,.16,'#5e5845')
  barn([3014,-3468,3012.6,-3483],5.45,3.48,2.18,slate,2)
  barn([2989.3,-3460.5,3009,-3465],4.94,3.22,1.94,clay,2)
  barn([2982,-3496.8,2971,-3519.5],5.92,3.5,2.41,slate,3)
  barn([2970,-3519.5,2984,-3525.3],3.7,2.52,1.79)
  barn([2984,-3525.3,2992.9,-3513],5.21,3.46,2.59,slate)
  barn([2984,-3480,2981,-3489.2],4.43,2.79,1.83)
}

// HE 1369210, Hill Farm (BM 304.9). The four-window face looks down
// the lane. Entrance in the west return under a semicircular arch.
function hillFarm(){
  const f=range([2950.2,-3281.3,2962.7,-3277.7],18.33,5.73,1.51,slate,ashlar,'hip')
  f.box(0,5.55,-9.165,12.87,.254,18.73,trim)
  for(const x of [-4.58,-1.63,1.24,4.46]){
    light(f,x,1.69,1.49,1.71,4,true)
    light(f,x,4.31,1.27,1.54,3,true)
  }
  const west=face(f,-f.w/2,-9.165,-pi/2),east=face(f,f.w/2,-9.165,pi/2)
  door(west,-1.18,2.2,oak,1.29)
  arch(west,-1.18,2.23,.78,.78,.15,.19,trim)
  west.box(-1.18,3.14,.11,2.19,.171,.45,trim)
  for(const x of [-6,4.23])for(const y of [1.71,4.26])light(west,x,y,2.4,1.52,3,true)
  for(const x of [-6,-2.92,1.59,5.32])for(const y of [1.7,4.37])light(east,x,y,1.09,1.47,3,true)
  for(const k of sides)pots(f,k*3.42,6.88,-9.1,3)
  barn([2934,-3264.8,2939,-3304.5],5.39,3.7,2.41,slate,5)
  barn([2921,-3308,2944,-3303.8],3.99,2.48,1.44,clay,3)
  barn([2949,-3300,2956.7,-3315.9],7.02,3.53,2.55)
  barn([2953,-3323,2965,-3319],3.54,2.35,1.38,clay)
  barn([2971.6,-3310.4,2975.3,-3320.5],4.5,2.99,1.92)
  barn([3002.2,-3284,2994.6,-3267.4],5.74,3.1,2.31,slate,2)
  barn([2993.3,-3266.2,2974,-3274.9],5.92,3.33,2.47,slate,3)
  barn([2993,-3265.9,2984.3,-3245.1],5.86,3.26,2.25,flags,2)
}

export function elsfieldEstate(){
  manor()
  homeFarm()
  churchFarm()
  hillFarm()
}

// The schoolroom and adjoining teacher's house, plot 79. Thatched
// school described in Elsfield Village History, From Domesday to
// the 17th Century, introduction.
// Education records the cottage and the adjoining smithy. The room
// was lost and its glazing is an interpretation.
function school(){
  const f=range([2980.6,-3349.6,2986.5,-3370.4],5.13,3.47,3.06,thatch)
  for(const x of [-8.47,-4.72,1.77,5.19,8.59]){
    light(f,x,1.99,1.86,1.8,3)
    light(f.rear,-x,2.1,1.24,1.38,2)
  }
  door(f,-1.5,2.25,oak,1.21)
  f.box(-1.5,2.7,.091,1.61,.4,.199,green)
  f.sign('SCHOOL',-1.5,2.7,.195,1.53,.341,green,lime)
  for(const k of sides)pots(f,k*9.67,6.42,-2.58)
  const house=range([2981,-3379.6,2994.6,-3375.2],4.67,2.94,2.96,thatch)
  for(const x of [-4.45,4.45]){
    light(house,x,1.42,1.49,1.1)
    dormer(house,x,3.52,thatch)
  }
  pots(house,0,5.94,-2.36)
  door(house,0)
  barn([2974.6,-3373.9,2980.6,-3372.3],3,2.43,1.34,clay)
}

// Vicarage of 1836 (The Parsons Years), stable court and carriage loop.
// Preserve the earlier compact plan. Stack groups and the hipped slate
// roof follow the extant silhouette rather than later ground extensions.
function vicarage(){
  const f=range([3066.5,-3432.4,3063.1,-3420.8],11.94,6.26,3.32,slate,ashlar,'hip')
  door(f,0,2.58,green,1.18)
  arch(f,0,2.57,.72,.48,.2,.181,trim)
  f.box(0,3.26,.31,2.57,.246,.73,trim)
  for(const k of sides){
    f.box(k*.94,1.5,.15,.318,3.04,.327,trim)
    pots(f,k*4.33,9.16,-5.8,3,true)
    const side=face(f,k*f.w/2,-5.97,k*pi/2)
    for(const x of [-3.85,0,3.85])for(const y of [1.81,4.87])light(side,x,y,1.26,1.76,3,true)
    for(const y of [1.81,4.87])light(f,k*3.91,y,1.27,1.79,3,true)
  }
  light(f,0,4.87,1.31,1.73,3,true)
  dormer(f,0,6.88,slate)
  dormer(f.rear,0,6.88,slate)
  const rear=range([3069.3,-3431.6,3077.9,-3429.09],5.32,4.68,2.19,slate)
  door(rear,-1.58)
  light(rear,1.73,3.51)
  barn([3079,-3448.4,3090,-3445.6],3.46,2.89,1.77,slate,2)
  barn([3086.6,-3440.7,3082.9,-3427.5],4.04,3.28,2.04,slate,2)
  barn([3058.3,-3488.7,3062.8,-3488.1],2.84,2.27,1.38,flags)
  barn([3071.3,-3487.05,3078,-3486.21],2.84,2.35,1.42,flags)
  barn([3082.4,-3485.66,3086.9,-3485.1],2.84,2.33,1.4,flags)
}

// NHLE 1047618, thatched house dated 1701 opposite the farm drive.
// North of it the long thatched range sits on the east verge. The
// cottage divisions and shutter colours there are provisional.
function lowerCottages(){
  const f=range([2966.8,-3580.8,2960.6,-3595.7],5.18,2.91,3.28,thatch)
  for(const x of [-5.4,-.24,5.35]){
    dormer(f,x,3.59,thatch)
    light(f.rear,-x,1.33,1.17,1,2)
  }
  light(f,-5.36,1.39,1.11,1.13,2)
  light(f,-.48,1.39,1.71,1.13)
  for(const [x,w] of [[-5.36,1.11],[-.48,1.71]])for(const k of sides)
    f.box(x+k*(w*.75+.124),1.39,.089,w*.48,1.15,.089,green)
  door(f,2.37)
  light(f,4.11,1.4,.63,.75,2)
  f.box(-3.12,2.21,.057,.73,.42,.16,trim)
  f.sign('1701',-3.12,2.21,.143,.61,.31,trim,iron)
  for(const x of [-7.55,-2.89])pots(f,x,6.1,-2.59,2)
  const terrace=range([2981.7,-3643.2,2976.9,-3614.7],4.95,2.97,3.41,thatch)
  for(const x of [-9.74,0,9.74]){
    door(terrace,x)
    for(const k of sides){
      light(terrace,x+k*2.84,1.43,1.36,1.13,k<0?3:2)
      dormer(terrace,x+k*2.7,3.54,thatch)
      light(terrace.rear,-x+k*2.81,1.34,1.14,1.13,2)
    }
    pots(terrace,x-4.14,6.48,-2.47)
  }
  barn([2956.6,-3565.7,2971,-3570.9],4.34,3.14,2.27,slate,2)
  barn([2958,-3551.7,2976,-3558.8],3.61,2.39,1.55,clay,3)
}

// Nos. 1–3 Terrace, NHLE 1047619, early C18. Three entrances and
// six dormers. The first blocked doorway is shown open for c.1904.
function upperVillage(){
  const row=range([3240,-4145.6,3221.8,-4130.8],6.15,2.8,3.73,thatch)
  for(const x of [-7.79,0,7.79]){
    door(row,x)
    for(const k of sides){
      light(row,x+k*2.37,1.36,k<0?1.59:1.17,1.19,k<0?3:2)
      dormer(row,x+k*2.27,3.47,thatch)
      light(row.rear,-x+k*2.02,1.37,1.07,1.02,2)
    }
  }
  for(const x of [-3.87,3.87])pots(row,x,6.58,-3.09,3)
  // OS plots 44–49 and the smaller farm at the end of the spur.
  // Distinguish the cross-wing pair and slate workers' cottages from
  // the lower range set back opposite the T-shaped red tile roofs.
  for(const [line,d,h,r,roof,doors] of [
    [[3056,-3972,3063.5,-3969],5.42,4.48,2.43,slate,1],
    [[3063.5,-3969,3071,-3966],5.42,4.3,2.43,slate,1],
    [[3097,-3967.8,3090,-3953.9],6.12,4.54,2.74,flags,2],
    [[3143.7,-4055.7,3135.4,-4042.8],5.9,4.51,2.31,slate,2],
    [[3189.9,-4096.3,3174.1,-4107.8],4.71,4.74,2.12,slate,2],
    [[3214.3,-4105.1,3205.8,-4096],7.16,4.76,2.83,clay,1],
    [[3242.2,-4162.5,3256.1,-4146.5],4.98,4.88,2.53,slate,3],
    [[3260,-4180.4,3268,-4174],5.15,4.52,2.14,slate,1],
    [[3383,-4266,3396,-4270.1],8.31,5.31,2.78,slate,1]
  ]){
    const f=range(line,d,h,r,roof)
    const span=f.w/doors
    for(let j=0;j<doors;j++){
      const x=span*(j+.5)-f.w/2
      door(f,x,2.08,j%2?oak:green)
      for(const k of sides){
        const u=x+k*span*.307
        light(f,u,1.42,1.19,1.19,2)
        light(f,u,h-1.08,1.09,1.13,2)
        light(f.rear,-u,h-1.08,.99,1.01,2)
      }
      pots(f,x-span*.407,h+r,-d/2,2)
    }
  }
  barn([3216,-4096,3221,-4091],4.33,3.63,2.13,clay)
  barn([3371,-4296,3386,-4302.6],9.41,3.22,2.7,clay,2)
  barn([3380.3,-4326.4,3395.3,-4286.9],8.79,4.2,3.79,clay,4)
  barn([3398,-4305,3413.8,-4310.6],5.77,3.26,2.29,clay,2)
  barn([3420,-4294.2,3413.8,-4310.6],5.22,3.12,2.44,clay,2)
  barn([2273,-3821.6,2302.6,-3817],6.44,3.28,2.86,flags,2)
}

export function elsfieldHouses(){
  school()
  vicarage()
  lowerCottages()
  upperVillage()
}
