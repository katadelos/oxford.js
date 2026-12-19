// NLS OS 25-inch mosaic, quarry and oldheadington plates, SP 54 07.
// Interior divisions lost in the pale strip west of Headington Quarry.
// Fence versus hedge and the openings into the allotments are inferred.
export const eastFields=[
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
  [4090,-766,4224,-475],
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
  // Narrow wooded hollow north of Sandhills.
  [13,15,[[5360,-1512],[5430,-1482],[5500,-1481],[5650,-1520],[5740,-1575],
    [5876,-1657],[5904,-1720],[5915,-1667],[5850,-1594],[5690,-1491],
    [5592,-1474],[5500,-1419],[5380,-1410]]],
  // Thorn Hill and the Spinney.
  [12,14,[[6409,-383],[6470,-369],[6558,-317],[6645,-300],[6654,-258],[6410,-316]]],
  [12,16,[[6636,-8],[6817,-149],[6876,-175],[6890,-120],[6842,-45],
    [6800,60],[6753,184],[6611,188]]],
  [14,12,[[5341,-191],[5388,-195],[5366,-105],[5301,-169]]],
  [13,13,[[5610,-26],[5690,-37],[5660,18],[5624,8]]],
  [12,13,[[5795,-35],[5870,-35],[5862,17],[5801,11]]],
  [12,13,[[6131,106],[6190,117],[6170,163],[6142,164]]],
  // Shotover slopes. Open ground between the belts.
  [21,13,[[5130,117],[5250,9],[5343,52],[5197,175]]],
  [13,14,[[4809,277],[5000,285],[5120,302],[5064,430],[4860,375]]],
  [23,14,[[4980,453],[5169,473],[5295,550],[5250,587],[5075,552]]],
  // Cowley side of the Roman way.
  [13,15,[[4210,670],[4391,613],[4397,864],[4166,972],[4111,798],[4200,757]]],
  [19,14,[[4415,650],[4731,612],[4741,728],[4422,852]]],
  // Southern tail and eastern edge of Brasenose Wood.
  [15,15,[[4876,1406],[5024,1352],[5161,1275],[5308,1139],[5356,1186],
    [5102,1385],[4840,1571],[4760,1498]]],
  [19,13,[[5785,1140],[5919,883],[6022,857],[5964,1165],[5875,1193]]],
  [21,12,[[6034,859],[6228,866],[6155,1020],[6036,1090],[5997,955]]]
]

export function* eastTrees(rand){
  for(const [step,height,ring] of woods){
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
      yield ['wood',a,b,h,h*(.93+.37*rand())]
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
}
