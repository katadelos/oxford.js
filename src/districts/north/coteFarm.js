import {broadleaf} from '../../landscape/trees.js'
import {gravel,lawn,parcel,path,pasture} from '../../landscape/cover.js'
import {run,pitch,slate} from '../central/highSouthStone.js'
import {barn,boundary,brick,house,tile} from './wolvercotHouses.js'
import {hedge} from './summertownGardens.js'

// NLS OS 25-inch, Kidlington inset SP 510 105, plots 8–11.
// Keep the sheet's spelling of Cutslow Farm (later Cutteslowe).
// The long approach follows the dogleg around plot 9. The second
// drive continues as a footpath past the orchard in Water Eaton (Det.).
const drive=[[-666,-4002],[-624,-4015],[-565,-4028],[-464,-4036],[-398,-4047],
  [-371,-4039],[-277,-4055],[-200,-4081],[-151,-4099],[-141,-4093],
  [-129,-4061],[-107,-3974],[-102,-3967],[44,-4001],[78,-4010],[74,-4033],[69,-4047]]
const nursery=[[-500,-3376],[-460,-3386],[-269,-3441],[-229,-3449],
  [-215,-3456],[-205,-3470],[-201,-3484],[-202,-3494]]
const footway=[[-201,-3484],[-132,-3560],[3,-3602],[115,-3630],[223,-3662],[298,-3684],[330,-3696]]
export const coteFarmRoads=[[drive,3.6,false],[nursery,3.2,false],[footway,1.5,false]]
export const coteFarmViews=[
  ['Cutslow Farm',78,-4009,15,5],
  ['Water Eaton glasshouses',-243,-3447,330,2],
  ['Water Eaton orchard',-159,-3540,298,-23,49]
]

// The courtyard, short detached southern range and house are visible
// on the sheet. Roof coverings, openings and farm uses are inferred.
function farm(s){
  parcel([[47,-4069],[91,-4092],[109,-4051],[71,-4036],[62,-4023]],gravel)
  parcel([[77,-4033],[111,-4050],[132,-4058],[144,-4029],[86,-4011]],lawn)
  barn(61,-4067,92,-4083,6.9,3.72,slate)
  barn(69,-4026,54,-4064,6.5,3.37)
  barn(81,-4057,72,-4072,4.6,2.63,slate)
  barn(57,-4015,72,-4020,6.8,3.06)
  house(81,-4032,98,-4037.5,7.65,1,5.43)
  barn(93,-4051,96,-4044.8,5.4,3.12)
  boundary([[86,-4011],[144,-4029],[132,-4058],[108,-4049]],1.04)
  boundary([[92,-4084],[107,-4051],[99,-4048]],1.36)
  path([[82,-4011],[87,-4020],[89,-4035]],1.3)
  for(const t of [[101,-4021,6],[128,-4032,7.2],[122,-4048,5],[116,-4043,4.2],
    [43,-4078,9.3],[48,-4039,7.8],[99,-4096,10.4]])broadleaf(s,...t,true)
}

// Summertown inset SP 507 100. Four cross-hatched glass ranges on
// the west of the yard. The number of roof spans and glazing bar
// spacing are conjectural. Use a common sill for each bank of lights.
function glass(a,b,A,B,n){
  const f=run(a,b,A,B),w=f.w,d=5.18,depth=d*n
  f.block(0,-depth/2,w,depth)
  f.box(0,-.2,-depth/2,w,1.65,depth,brick)
  f.box(0,1.28,-depth/2,w,1.36,depth,'#75918c')
  const paint='#dfd9ba',count=Math.ceil(w/1.72)
  for(let i=0;i<n;i++){
    const z=-(i+.5)*d
    pitch(f,0,1.93,z,w,d,1.34,i%2?'#96ada3':'#a6b7ae','#829794')
    f.box(0,3.4,z,w+.25,.123,.12,paint)
    for(const k of [-1,1]){
      f.box(k*w/2,1.29,z,.1,1.4,.12,paint)
      for(let j=0;j<=count;j++){
        const x=w*(j/count-.5)
        f.beam(x,2.04,z+k*d/2,x,3.39,z,.073,paint)
      }
    }
  }
  for(const z of [0,-depth]){
    f.box(0,1.95,z,w+.18,.16,.16,paint)
    for(let j=0;j<=count;j++)f.box(w*(j/count-.5),1.27,z,.082,1.4,.14,paint)
  }
}

function gardens(s){
  parcel([[-291,-3506],[-213,-3530],[-201,-3490],[-218,-3455],[-265,-3443]],gravel)
  glass(-281,-3491,-256,-3499,3)
  glass(-279,-3481,-252,-3489,1)
  glass(-274,-3467,-248,-3475,2)
  glass(-267,-3448,-242,-3456,3)
  barn(-238,-3481,-249,-3514,5.7,3.1,slate)
  barn(-247,-3508,-216,-3518,6.7,2.94)
  house(-218,-3517,-211,-3492,5.8,3,4.83,brick,slate)
  barn(-206,-3526,-191,-3531,5,2.7,tile)
  barn(-286,-3507,-261,-3515,3.5,2.4,slate)
  barn(-293,-3490,-287,-3492,6.7,2.56)
  boundary([[-235,-3480],[-222,-3484]])
  boundary([[-217,-3486],[-207,-3489]])
  // Plot 5. Follow the regular tree symbols, thinning a few stations
  // and varying crown widths. Species and actual stock density unknown.
  parcel([[-458,-3792],[-229,-3813],[-133,-3560],[-357,-3513]],lawn)
  for(let row=0;row<14;row++){
    for(let col=0;col<12;col++){
      const x=-438+20*col,b=-3776+20*row
      if(x< -448+.36*(b+3792)||x> -236+.36*(b+3813)||b> -3526-.21*(x+357))continue
      const v=row*13+col
      if(v%37===8)continue
      broadleaf(s,x+.87*Math.cos(v*5),b+Math.sin(v*3),4.25+.89*Math.sin(3.8*v)+.47*Math.cos(v),true)
    }
  }
}

export function coteFarm(s){
  // The automatic trace carries the turnpike hedges and the bends
  // beside the farm drive. Fill the missing orchard sides and the
  // returns of the smaller closes. Crop and hedge types interpreted.
  parcel([[-615,-3917],[-640,-3995],[-553,-4021],[-405,-4038],[-368,-4031],
    [-276,-4047],[-150,-4091],[-109,-3957],[43,-3994],[81,-3843],
    [-16,-3839],[-82,-3862],[-235,-3865],[-333,-3850],[-448,-3853]],{colour:'#aba05c',height:.43})
  parcel([[-223,-3812],[-235,-3860],[-85,-3860],[-64,-3741],[72,-3751],
    [108,-3636],[-125,-3565]],pasture)
  parcel([[55,-3999],[166,-4032],[219,-3964],[236,-3888],[93,-3845]],{colour:'#929b50',height:.32})
  for(const [a,b,A,B,n] of [
    [-454,-3788,-420,-3698,1],[-420,-3698,-389,-3604,2],[-389,-3604,-359,-3516,1],
    [-225,-3809,-192,-3719,2],[-192,-3719,-163,-3641,1],[-163,-3641,-138,-3568,1],
    [-354,-3513,-296,-3525,1],[-286,-3527,-224,-3540,1],[-212,-3543,-143,-3558,1],
    [-227,-3444,-198,-3368,1],[-198,-3368,-192,-3346,0],
    [-162,-3567,-128,-3575,0]
  ]){
    hedge(s,a,b,A,B,0,1.13+.18*Math.cos(a))
    for(let j=0;j<n;j++){
      const t=(j+.48+.21*Math.sin(a+j))/n
      broadleaf(s,a+(A-a)*t,b+(B-b)*t,8.1+2.3*Math.cos(b+j))
    }
  }
  farm(s)
  gardens(s)
}
