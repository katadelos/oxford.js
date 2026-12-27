import {Color} from 'three'
import {rackBank,millSide,meadowBend,northTie,millDrain} from '../../survey/standlakeMasks.js'
import {groundLevel,run} from '../../architecture/range.js'
import {patch} from '../../architecture/nearby.js'
import {path,oval} from '../../landscape/cover.js'
import {current} from '../../landscape/v2/season.js'

// Standlake, 1910. Registered OS 25" inset SP3903/4003. The little
// enclosures stop at each bank, leaving the yard, the hatches and both
// mouths of the bypass to standlakeWater. Hay on the longer dry ground
// and a short bite on the islands are choices, not recorded crops.
export const millCloses=[
  {id:207,use:'orchard',points:[[-11379,2603],[-11425,2639],[-11393,2677],
    [-11375,2666],[-11370,2663],[-11354,2653],[-11366,2620]]},
  {id:91,use:'pasture',points:[[-10716,3390],[-10696,3344],[-10643,3370],
    [-10623,3392],[-10628,3412],[-10619,3442],...rackBank.toReversed(),[-10664,3473],[-10699,3406]]},
  {id:88,use:'pasture',points:[...rackBank,
    [-10616,3461],[-10603,3496],[-10603,3548],[-10628,3533],[-10645,3511]]},
  {id:89,use:'marsh',points:[[-10609,3423],[-10582,3411],[-10574,3414],
    [-10557,3489],[-10574,3491],[-10584,3499],[-10600,3457]]},
  {id:87,use:'pasture',points:[[-10588,3518],[-10555,3514],[-10544,3540],
    [-10540,3579],[-10588,3553]]},
  {id:83,use:'marsh',points:[[-10584,3573],[-10541,3592],[-10530,3626],[-10569,3596]]},
  {id:84,use:'pasture',points:[[-10517,3605],[-10455,3632],[-10477,3696],
    [-10490,3675],[-10513,3622]]},
  {id:85,use:'pasture',points:[[-10506,3595],[-10511,3571],[-10514,3538],
    [-10496,3532],[-10497,3500],...millSide.slice(0,-1).reverse()]},
  {id:90,use:'hay',angle:-.16,points:[...millDrain,...meadowBend.slice(0,-1).reverse(),
    [-10497,3497],[-10499,3474],[-10529,3476]]},
  {id:165,use:'pasture',points:[...millSide,...meadowBend.slice(1),...northTie.slice(1),
    [-10336,3384],[-10400,3542],[-10401,3641]]}
]

// Cart turns inferred through the two breaks in the parish hedge.
// Both fade to turf inside the field. Neither is a second way to Gaunt.
export const cartTurns=[
  {width:3.07,points:[[-10396,3591],[-10413,3604],[-10428,3608],
    [-10439.84,3604.71],[-10451,3601],[-10459,3595]]},
  {width:2.94,points:[[-10328,3383],[-10339,3387],[-10346,3386],
    [-10350.03,3380.77],[-10355,3373],[-10364,3367]]}
]

export const millStems=[
  // Eight tree symbols above Church Mill. Keep the little line which
  // turns across the end clear of the taller trees cutting along the leat.
  [-11415,2641,4.7,'orchard'],[-11403,2656,5.2,'orchard'],[-11392,2669,4.2,'orchard'],
  [-11396,2629,5.5,'orchard'],[-11376,2658,5.1,'orchard'],[-11375,2616,4.6,'orchard'],
  [-11369,2632,5.2,'orchard'],[-11360,2648,4.3,'orchard'],
  // POX0200392, 1890–1900. Cut heads of different ages across the
  // water from the straight trees on the walk. Stations approximate.
  [-11118,2970,7.6,'pollard'],[-11096,2999,5.4,'pollard'],
  // The F.B. is reached in shade, then seen clear of the bank. Leave
  // the sightline from the planks to the High Street side of the mill.
  [-10639.8,3465.9,12.8,'ash'],[-10643.1,3468.3,3.4,'blackthorn'],
  [-10621.5,3439.8,9.7,'alder'],[-10617.8,3437.6,7.4,'alder'],
  [-10608.8,3480.4,8.3,'willow'],[-10552.1,3518.7,7.1,'alder'],
  [-10439.3,3594.1,12.3,'ash'],[-10461.1,3518,8.8,'alder'],
  [-10422.8,3465.1,3.6,'hazel'],[-10368,3418,13.4,'oak']
]

// The ground under the cattle's noses remains rough against the
// laid thorn. Let the higher edge dwindle towards the water where the
// stock turn round its end. All sections are on the local ground.
function stockEdge(){
  const f=run(...rackBank[0],...rackBank.at(-1)),draw=patch(f,58)
  const turf=new Color('#777f42'),earth=new Color('#87734f')
  for(const k of [-1,1]){
    const rows=[]
    for(let i=0;i<=64;i++){
      const x=f.w*(i/64-.5),end=Math.min(1,i/7,(64-i)/10)
      const w=end*(k<0?.46:.85)*(.93+.2*Math.sin(.84*x)+.13*Math.sin(2.1*x))
      const h=w*(.11+.044*Math.cos(2.4*x))-.099*(1-end)
      rows.push([[.84,-.07],[1.04,h],[1.17+w*.63,h*.58],[1.25+w,-.05]].map(([u,y])=>
        [x,groundLevel(f,x,k*u)+y,k*u]))
    }
    draw(k<0?earth:turf,rows)
  }
}

export function meadowEdges(){
  stockEdge()
  const bare={colour:'#8b7753',height:0,priority:8}
  const tuft={colour:'#75813f',height:.31*current.growth,priority:3}
  // The walk itself is laid by standlakeLanes. A narrow fan of worn
  // ground turns away from it at the dry foot of the western ramp.
  path([[-10632,3450],[-10625,3452],[-10622,3455],[-10622,3460],[-10626,3465]],
    1.18,{colour:'#8b884b',height:.056,priority:7})
  oval(-10622,3457,1.95,.79,1.42,bare)
  oval(-10639.8,3465.9,1.45,.8,-.64,bare)
  oval(-10620,3442,3.03,1.7,.98,tuft)
  oval(-10608.8,3480.4,3.6,1.78,1.23,tuft)
  // The toe of 89 is wetter than the grazed island below the hatches.
  path([[-10589,3485],[-10578,3481],[-10559,3482]],2.9,tuft)
  path([[-10582,3615],[-10591,3599],[-10601,3580]],2.1,tuft)
}
