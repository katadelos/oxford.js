import {coteDrive as drive} from '../../survey/northStreetSurvey.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {gravel,lawn,parcel,path} from '../../landscape/cover.js'
import {run,pitch,slate} from '../../architecture/range.js'
import {barn,boundary,brick,house,tile} from './wolvercotHouses.js'
import {fieldHedges} from '../../landscape/v2/fieldHedges.js'
import {nurseryEdges} from '../../survey/eatonCloses.js'
import {timber} from './eatonWoods.js'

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
  timber(s,[
    ['orchard',101,-4021,6],['maple',128,-4032,7.2],['orchard',122,-4048,5],
    ['orchard',116,-4043,4.2],['ash',43,-4078,9.3],['maple',48,-4039,7.8],
    ['elm',99,-4096,10.4]
  ])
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
  workedField({points:[[-458,-3792],[-229,-3813],[-133,-3560],[-357,-3513]],use:'orchard'})
  const stock=[]
  for(let row=0;row<14;row++){
    for(let col=0;col<12;col++){
      const x=-438+20*col,b=-3776+20*row
      if(x< -448+.36*(b+3792)||x> -236+.36*(b+3813)||b> -3526-.21*(x+357))continue
      const v=row*13+col
      if(v%37===8)continue
      stock.push(['orchard',x+.87*Math.cos(v*5),b+Math.sin(v*3),4.25+.89*Math.sin(3.8*v)+.47*Math.cos(v)])
    }
  }
  timber(s,stock)
}

export function coteFarm(s){
  // The automatic trace carries the turnpike hedges and the bends
  // beside the farm drive. Fill the missing orchard sides and the
  // returns of the smaller closes. Crop and hedge types interpreted.
  workedField({points:[[-615,-3917],[-640,-3995],[-553,-4021],[-405,-4038],[-368,-4031],
    [-276,-4047],[-150,-4091],[-109,-3957],[43,-3994],[81,-3843],
    [-16,-3839],[-82,-3862],[-235,-3865],[-333,-3850],[-448,-3853]],use:'arable'})
  workedField({points:[[-223,-3812],[-235,-3860],[-85,-3860],[-64,-3741],[72,-3751],
    [108,-3636],[-125,-3565]],use:'pasture'})
  workedField({points:[[55,-3999],[166,-4032],[219,-3964],[236,-3888],[93,-3845]],use:'pasture'})
  fieldHedges(s,nurseryEdges.map(([a,b,A,B])=>({
    points:[[a,b],[A,B]],management:'trimmed',width:.82,height:1.17
  })))
  const shelter=[]
  for(const [a,b,A,B,n] of nurseryEdges){
    for(let j=0;j<n;j++){
      const t=(j+.48+.21*Math.sin(a+j))/n
      shelter.push([b< -3550?'elm':'ash',a+(A-a)*t,b+(B-b)*t,8.1+2.3*Math.cos(b+j)])
    }
  }
  timber(s,shelter)
  farm(s)
  gardens(s)
}
