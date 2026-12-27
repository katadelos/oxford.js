// NLS OS 25-inch, Kidlington inset SP 47–48 10–11, c.1910. The
// bank of West Mead turns sharply round plot 1. At Oxey Mead the
// double line from Oxford Road Junction opens out onto the common.
// Keep the path on the south of 18 (dukesMeadows), with a clear
// turn at the end of the drove. Cut depth and spoil sides inferred.
export const meadDrains=[
  [[-4412,-4062],[-4316,-4069],[-4241,-4072],[-4088,-4062],[-3934,-4047],[-3884,-4069]],
  [[-3884,-4069],[-3866,-4019],[-3806,-3962],[-3703,-3978],[-3650,-4006],
    [-3619,-3931],[-3566,-3925],[-3478,-3991],[-3434,-4011],[-3310,-4006],[-3278,-4012]],
  [[-3434,-4011],[-3458,-4144],[-3491,-4278],[-3534,-4422]],
  [[-3278,-4012],[-3262,-4091],[-3297,-4192],[-3303,-4294],[-3278,-4406]],
  [[-3331,-4766],[-3341,-4734],[-3350,-4691],[-3349,-4671],[-3313,-4532],[-3292,-4456],[-3281,-4431]],
  [[-3263,-4424],[-3181,-4450],[-3099,-4481],[-3004,-4520],[-2910,-4549],[-2884,-4546]]
]

// Keep the close west of the drove separate from the wider common
// on the Thames side. The inset places the F.P. inside the north
// margin of the common. A late hay cut with aftermath grazing is
// inferred. Keep short turf clear of the stone at the river bend.
const [,west,middle,east,drove,north]=meadDrains
const dogleg=[-3546,-4016],fork=[-3706,-4347]
export const meadCloses=[
  {id:'5',use:'hay',points:[fork,[-3781,-4238],[-3888,-4097],...west.slice(0,5),dogleg]},
  {id:'4',use:'pasture',points:[fork,dogleg,...west.slice(4,8),...middle]},
  {id:'2',use:'hay',cutDay:188,edge:0,points:[...middle.toReversed(),west[9],...east,
    ...drove.slice(5).toReversed(),[-3319,-4509]]},
  {id:'oxey',use:'hay',cutDay:198,points:[...east.toReversed(),[-3223,-4026],[-3165,-4062],[-3110,-4077],
    [-2951,-4065],[-2857,-4066],[-2740,-4095],[-2662,-4068],[-2607,-4035],[-2605,-4116],
    [-2660,-4210],[-2710,-4384],[-2751,-4461],[-2884,-4546],...north.slice(0,-1).toReversed()]}
]

// The straight horizontal at b ≈ -4275 continues through the plot
// numbers and the river. Its return at a ≈ -2883 is another sheet
// edge. Both became hedges in the automatic trace. Spare the real
// field divisions on either side and the planted banks above.
const noHedge=['boundary','standard']
export const yarntonMasks=[
  {points:[[-4484,-4269],[-4054,-4271],[-3751,-4275],[-3290,-4282],[-2885,-4285]],width:32,targets:noHedge},
  {points:[[-2882,-4526],[-2885,-4285],[-2887,-4074]],width:26,targets:noHedge},
  ...meadDrains.map(points=>({points,width:24,targets:noHedge})),
  // The coarse trace picks up both edges of the pollard symbols.
  // Keep the hand line on the high side of 5, 4 and 2. The west
  // bank of 18 is the other side of the drove.
  ...meadCloses.slice(0,3).map(({points})=>({points,auto:true})),
  {points:[[-3782,-4295],[-3748,-4295]],width:14,auto:true},
  {points:[fork,[-3566,-4412],[-3522,-4434],[-3353,-4484],[-3319,-4509]],width:44,auto:true},
  {points:[[-3336,-4672],[-3315,-4579],[-3272,-4427]],width:36,auto:true},
  {points:[[-4417,-4055],[-4313,-4033],[-4227,-4000],[-4078,-3961],[-3900,-3938],
    [-3816,-3925],[-3703,-3914],[-3602,-3903],[-3544,-3906],[-3439,-3934],[-3321,-3971],[-3165,-4041]],width:15},
  {points:[[-3326,-4760],[-3335,-4733],[-3343,-4672],[-3327,-4615],
    [-3307,-4532],[-3286,-4458],[-3273,-4418],[-3255,-4417],[-3180,-4441],
    [-3076,-4476],[-2994,-4506],[-2909,-4533],[-2876,-4532],[-2846,-4538]],width:8},
  {points:[[-3298,-4457],[-3284,-4430],[-3277,-4417],[-3259,-4425],[-3247,-4428]],width:17},
  // Local orchard, garden and footpath treatments, SP 46–47 11–13.
  {points:[[-3516,-5516],[-3453,-5524],[-3386,-5524],[-3322,-5516],[-3325,-5460],[-3505,-5438]]},
  {points:[[-3496,-5683],[-3395,-5693],[-3370,-5684],[-3348,-5574],[-3394,-5528],[-3484,-5521]]},
  {points:[[-4150,-7312],[-4137,-7270],[-4127,-7251],[-4103,-7218],[-4076,-7163],
    [-4059,-7131],[-4030,-7083],[-4044,-7022],[-4058,-7002],[-4099,-6966],[-4144,-6923]],width:8},
  // The other sheet join crosses 190, 109, 111 and 110 at Rutten Lane.
  {points:[[-3475,-5888],[-3092,-5893],[-2898,-5896]],width:9,targets:noHedge},
  {points:[[-2901,-5896],[-2897,-5488]],width:9,targets:noHedge},
  {points:[[-3290,-5579],[-3176,-5607],[-3105,-5590],[-3022,-5571],
    [-3087,-5499],[-3129,-5510],[-3178,-5490],[-3251,-5503],[-3288,-5532]]},
  {points:[[-4170,-7407],[-4161,-7373],[-4163,-7352]],width:8}
]

// Other banks may have carried fences rather than thorn.
export const approachFields=[
  [-4475,-5306,-4488,-5156,-4478,-4991,-4431,-4759,-4412,-4616,-4422,-4488],
  [-4419,-4438,-4403,-4197,-4412,-4072],
  [-4559,-4706,-4425,-4734,-4331,-4725,-4138,-4706],
  [-4328,-4728,-4325,-4831,-4344,-4909,-4331,-5059],
  [-4312,-4078,-4325,-4438,-4391,-4459],
  [-4103,-4684,-4047,-4381,-3994,-4088],
  [-4009,-4878,-3828,-4869],
  [-4022,-4875,-3984,-4994],
  [-3734,-4672,-3725,-4512,-3712,-4359],
  [-3519,-4431,-3353,-4484,-3319,-4509],
  [-3888,-4097,-3781,-4238,...fork,-3566,-4412,-3522,-4434],
  [...fork,...dogleg,...west[4]],
  [-3178,-4459,-3209,-4656],
  [-2997,-4516,-3016,-4609],
  [-3103,-4691,-3000,-4703,-2975,-4950,-3022,-4966],
  [-2912,-4966,-2753,-5012,-2644,-5050,-2538,-5028],
  [-2644,-5041,-2684,-4847,-2678,-4684],
  [-2672,-4878,-2553,-4825,-2497,-4822],
  [-2547,-4828,-2550,-4691],
  [-2694,-4594,-2603,-4597,-2478,-4566,-2388,-4591,-2297,-4644],
  [-2681,-4591,-2641,-4481,-2616,-4466,-2450,-4512],
  [-2441,-4512,-2412,-4481],
  [-2359,-4434,-2250,-4500,-2250,-4356],
  [-2241,-4356,-2209,-4344,-2194,-4344],
  [-2409,-5291,-2272,-5272,-2297,-5022,-2291,-4838],
  [-2462,-5022,-2347,-5012,-2281,-5022,-2150,-5003],
  [-2469,-4822,-2303,-4834,-2200,-4834],
  [-2559,-5338,-2600,-5275,-2728,-5306,-2966,-5388,-3072,-5425],
  [-2594,-5275,-2625,-5138,-2641,-5056],
  [-2597,-5288,-2644,-5362,-2762,-5475],
  [-2984,-5197,-2816,-5206,-2609,-5231,-2525,-5288],
  [-2778,-5491,-2756,-5588,-2719,-5716],
  [-2700,-5700,-2538,-5547]
]

// Broken tree symbols follow the drainage banks. Pollarding, species,
// height and spacing are inferred. The manor avenue is modelled separately.
const banks=[
  [-3778,-4250,-3709,-4344,6],
  [-3700,-4353,-3525,-4434,13],
  [-3525,-4434,-3325,-4506,15],
  [-3012,-4525,-3016,-4612,6],
  [-2684,-4606,-2481,-4572,14],
  [-2469,-4562,-2309,-4628,11],
  [-2269,-4688,-2169,-4853,13],
  [-2159,-4884,-2144,-4953,6],
  [-2147,-4962,-2203,-5041,6],
  [-2203,-5059,-2200,-5138,6]
]
const standards=[
  [-3272,-5850,-3106,-5866,9],
  [-3109,-5850,-3116,-5662,11],
  [-3372,-5559,-3369,-5619,4],
  [-3509,-4903,-3319,-5031,10],
  [-4491,-5153,-4491,-5094,4],
  [-4434,-4769,-4416,-4628,6],
  [-4428,-4422,-4406,-4075,13],
  [-2691,-4869,-2684,-4706,9],
  [-2528,-5350,-2528,-5038,11],
  [-2525,-5006,-2500,-4797,9],
  [-3872,-4756,-3862,-4719,3]
]

export function* approachTrees(rand){
  // Follow the whole bank round each bend. Leave lengths uncut
  // together and then a stretch of sparse low stools. Put the
  // stools west of the drove and north of the footpath.
  for(const points of meadDrains){
    let step=6+rand()*14,age=0,group=0
    for(let j=1;j<points.length;j++){
      const [a,b]=points[j-1],[x,z]=points[j],dx=x-a,dz=z-b,d=Math.hypot(dx,dz)
      while(step<d){
        if(!group){
          age=rand()
          group=2+Math.floor(4*rand())
        }
        const side=(points===north?-1:1)*(1.45+.64*rand())
        const u=a+(dx*step-dz*side)/d,v=b+(dz*step+dx*side)/d
        const species=age>.87?'alder':'pollard',h=4.1+4.8*age+rand()*1.3
        yield [species,u,v,h,h*(species==='alder'?.64:.74+.16*rand())]
        step+=--group?8+rand()*9:21+rand()*26
      }
      step-=d
    }
  }
  for(const [type,rows,height] of [['pollard',banks,7],['wood',standards,12]]){
    for(const [a,b,x,z,n] of rows)for(let i=0;i<n;i++){
      const t=(i+rand()*.55)/n,h=height*(.72+rand()*.59)
      yield [type,a+(x-a)*t+rand()*5-2.5,b+(z-b)*t+rand()*5-2.5,h,h*(.74+rand()*.44)]
    }
  }
}
