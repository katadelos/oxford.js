import {spinneyWest} from './eastHedges.js'
import {ridgeFields,ridgeTrees} from './shotoverFields.js'

// NLS OS 25-inch mosaic, Quarry plate, SP 54 07. The double pecks
// in 270 connect to the F.P. and give access between the strips.
export const quarryAllotmentWays=[
  [3840,-740,3908,-593,3950,-498,4030,-328,4080,-207],
  [3800,-635,3908,-593,3976,-570,4098,-524,4270,-457],
  [3893,-757,3976,-570],
  [3819,-541,3912,-578],
  [3926,-562,4067,-508],
  [3848,-454,3950,-498],
  [3887,-372,3987,-411],
  [3926,-290,4030,-328,4134,-368],
  [4056,-277,4157,-322],
  [4052,-537,4177,-282],
  [3960,-725,4038,-747,4115,-775],
  [3995,-735,4098,-524],
  [4013,-800,4152,-505],
  [4090,-766,4224,-475]
]

export const eastFields=[
  ...ridgeFields,
  [4049,-1140,4071,-1055,4096,-1004],
  [4069,-1063,4163,-1082],
  [4222,-690,4288,-599,4390,-668],
  [4228,-694,4324,-757],
  // Turnpike north verge, breaks at the farm approaches. Most of
  // both sides from Sandhills to Forest Hill are in data/fields.js.
  [6450,-1024,6495,-1025],
  [6759,-932,6823,-890,6863,-865],
  [6720,-932,6745,-919,6810,-878,6864,-845]
]

// OS 25-inch SP 55–57/07 and SP 55–57/05–06, foresthill, quarry,
// cowley and horspath plates. Approximate stands from the tree symbols.
// Spacing, stature and species are inferred. Keep the large central
// stand of Brasenose Wood in districts/east/horspath.
const woods=[
  // Bayswater Brook. Leave the reed symbols at the sluice and below
  // the bend (235, 234 and 250) open between the two wooded reaches.
  [13,14,[[5360,-1433],[5382,-1422],[5400,-1434],[5440,-1420],[5471,-1446],
    [5480,-1421],[5447,-1402],[5384,-1389],[5360,-1395]],'alder'],
  [13,15,[[5658,-1467],[5700,-1481],[5736,-1515],[5792,-1555],[5860,-1586],
    [5914,-1623],[5910,-1601],[5840,-1545],[5674,-1454]],'alder'],
  // Thorn Hill and the Spinney.
  [12,14,[[6409,-383],[6470,-369],[6558,-317],[6645,-300],[6654,-258],[6410,-316]]],
  [12,16,spinneyWest,'pine',.38],
  [14,12,[[5341,-191],[5388,-195],[5366,-105],[5301,-169]]],
  [13,13,[[5610,-26],[5690,-37],[5660,18],[5624,8]]],
  [12,13,[[5795,-35],[5870,-35],[5862,17],[5801,11]]],
  // The copse at 6131,106 is owned by southeast’s Old London Road.
  // Shotover slopes. Open ground between the belts.
  [21,13,[[5130,117],[5250,9],[5343,52],[5197,175]]],
  [13,14,[[4809,277],[5000,285],[5120,302],[5064,430],[4860,375]]],
  [23,14,[[4980,453],[5169,473],[5295,550],[5250,587],[5075,552]]],
  // Cowley side of the Roman way.
  // Cowley 9 and 9a. Conifer symbols predominate on the rides.
  [13,15,[[4198,716],[4238,703],[4251,653],[4301,654],[4411,836],[4186,987],
    [4118,844],[4193,818],[4155,733]],'pine'],
  [19,14,[[4415,650],[4731,612],[4741,728],[4422,852]]],
  // Southern tail and eastern edge of Brasenose Wood.
  [15,15,[[4876,1406],[5024,1352],[5161,1275],[5308,1139],[5356,1186],
    [5102,1385],[4840,1571],[4760,1498]]],
  [19,13,[[5785,1140],[5919,883],[6022,857],[5964,1165],[5875,1193]]],
  [21,12,[[6034,859],[6228,866],[6155,1020],[6036,1090],[5997,955]]]
]

export function* eastTrees(rand){
  for(const [step,height,ring,dominant,share=.73] of woods){
    const xs=ring.map(p=>p[0]),ys=ring.map(p=>p[1])
    const west=Math.min(...xs),east=Math.max(...xs),south=Math.max(...ys)
    for(let y=Math.min(...ys);y<south;y+=step)for(let x=west;x<east;x+=step){
      const a=x+step*rand(),b=y+step*rand()
      let inside=false
      for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [u,v]=ring[i],[s,t]=ring[j]
        if((v>b)!==(t>b)&&a<u+(s-u)*(b-v)/(t-v))inside=!inside
      }
      if(!inside)continue
      const h=height*(.72+.52*rand())
      const species=dominant&&rand()<share?dominant:'wood'
      yield [species,a,b,h,h*(species==='pine'?.43+.16*rand():.93+.37*rand())]
    }
  }
  // Workhouse orchard, plot 234.
  for(let row=0;row<5;row++)for(let col=0;col<6;col++){
    const h=5+rand()*2
    yield ['orchard',4244+col*16+row*9,-695-col*11+row*14,h,h*1.13]
  }
  // Regular fruit-tree symbols west of the farm track off the turnpike.
  for(let row=0;row<6;row++)for(let col=0;col<4;col++){
    const h=5+rand()*2
    yield ['orchard',5753+col*13-row*2+rand()*2,-749+row*14+rand()*2,h,h*1.18]
  }
  yield* ridgeTrees(rand)
}
