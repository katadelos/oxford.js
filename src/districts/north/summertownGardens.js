import {tree} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'
import {lawn,parcel,path} from '../../landscape/cover.js'
import {run,shell,sash,door,slate,brick,oak,sides} from '../central/highSouthStone.js'

// Sunnymead. OS 25-inch SP 507 098–511 099. Short service ranges
// around the pumps, with long narrow wash-house yards behind Islip
// Road. Use and height of individual sheds are uncertain.
function yard(a,b,A,B,d,h,c){
  const f=run(a,b,A,B)
  shell(f,d,h,Math.min(2.2,d*.39),c,slate)
  door(f,0,1.48,2.14,oak)
  if(f.w>5)for(const k of sides)sash(f,k*f.w*.31,1.57,1.04,1.16,2)
}
export function summertownGardens(g){
  enclosures(g)
  yard(-293,-3208,-278,-3214,5.52,3.68,brick)
  yard(-276,-3210,-263,-3216,7.4,4.31,brick)
  yard(-263,-3220,-257,-3207,4.6,2.97,oak)
  yard(-186,-3271,-166,-3263,4.3,3.53,brick)
  yard(-185,-3253,-177,-3253,4.85,2.78,brick)
  yard(-168,-3251,-168,-3242,7.5,3.4,oak)
  yard(-180,-3238,-171,-3237,4,2.91,brick)
  yard(-57,-3250,-59,-3273,4,3.12,brick)
  yard(-21,-3255,-5,-3259,4,2.87,oak)
}

// Boundary lengths from the hedgerows on the 25-inch sheets. Break
// the planting at drives. Individual varieties, spacing and heights
// reconstructed from the tree symbols and surviving lines of gardens.
export function hedge(g,a,b,A,B,n=0,h=1.35){
  const f=run(a,b,A,B)
  f.box(0,h*.43-.47,0,f.w,h+.76,.68,'#465932')
  f.obstacle(0,0,f.w,.63)
  const sections=Math.ceil(f.w/2.84)
  for(let i=0;i<sections;i++){
    const x=f.w*((i+.5)/sections-.5)
    f.ball(x,h-.25,0,f.w/sections*.69,.32+Math.sin(x)*.084,.42,i%3?'#546736':'#536436')
  }
  for(let i=0;i<n;i++){
    const seed=Math.abs(Math.round(a+5*i+7*b))
    const u=(i+.31+.07*(seed%6))/n
    tree(g,...world(...f.point(f.w*(u-.5),.48*((i%2)*2-1))),5.2+seed%8)
  }
}

function enclosures(g){
  // The smallholdings of Sunnymead, with two yards on the north
  // side of Hernes Road and the winding hedge behind the west arm.
  for(const [a,b,A,B,n] of [
    [-392,-3221,-357,-3220,4],[-357,-3220,-326,-3208,3],[-326,-3208,-295,-3217,4],
    [-294,-3218,-229,-3253,6],[-229,-3253,-188,-3276,3],[-192,-3296,-185,-3262,3],
    [-189,-3269,-167,-3220,2],[-185,-3260,-152,-3259,1],[-181,-3239,-152,-3237,1],
    [-279,-3202,-263,-3168,2],[-259,-3203,-245,-3177,2],[-238,-3227,-219,-3190,2],
    [-299,-3087,-239,-3103,6],[-239,-3103,-172,-3130,6],[-170,-3131,-113,-3152,5],
    [-178,-3194,-155,-3138,2],[-254,-3155,-234,-3107,3],[-221,-3144,-207,-3119,2],
    [-108,-3154,-28,-3183,5],[-27,-3177,37,-3193,3],[37,-3193,128,-3210,5],
    [-104,-3261,-64,-3265,2],[-98,-3258,-93,-3239,1],[-48,-3260,-37,-3229,1],
    [-48,-3259,-5,-3265,3],[31,-3294,37,-3253,2],[-125,-3345,7,-3335,7],
    [7,-3335,129,-3355,7],[127,-3318,126,-3250,6],[126,-3234,128,-3173,4],
    [130,-3154,136,-3060,6],[131,-3040,92,-2974,6],[83,-2963,55,-2885,5],
    [53,-2877,37,-2840,3],[-120,-3150,-103,-3092,2]
  ])hedge(g,a,b,A,B,n)
  // Open field at the end of Harpes Road. The fence turns into
  // Water Eaton Road with an opening opposite the building there.
  for(const [a,b,A,B] of [[33,-3222,61,-3227],[65,-3228,126,-3233],
    [32,-3222,38,-3194],[36,-3237,74,-3243],[74,-3243,126,-3246]]){
    const f=run(a,b,A,B)
    const n=Math.ceil(f.w/3.2)
    for(let i=0;i<=n;i++)f.box(i*f.w/n-f.w/2,.32,0,.135,1.88,.135,oak)
    for(const h of [.38,.78,1.14])f.box(0,h,0,f.w,.095,.083,'#906b48')
    f.obstacle(0,0,f.w,.16)
  }
  // Earlier field lines remain visible in the incompletely developed
  // plots on the 1911 revision (The Lodge, Heritage Impact Statement,
  // p.10). Plot details between the roads are less certain here.
  for(const [a,b,A,B,n] of [
    [-273,-3060,-206,-3087,4],[-205,-3087,-128,-3117,5],[-128,-3117,-77,-3133,3],
    [-273,-2972,-219,-2991,4],[-218,-2992,-153,-3016,4],[-153,-3016,-61,-3050,5],
    [-59,-3050,16,-3076,4],[18,-3077,96,-3105,4],
    [-228,-2875,-151,-2902,4],[-149,-2903,-81,-2929,3],[-76,-2931,-28,-2949,3],
    [-205,-2762,-182,-2768,1],[-136,-2785,-81,-2808,3],[-81,-2808,-17,-2834,4],
    [-93,-2709,-41,-2731,3],[-37,-2733,37,-2765,4],[41,-2766,61,-2718,3]
  ])hedge(g,a,b,A,B,n,1.06)
  for(const lot of [
    [[-385,-3167],[-346,-3160],[-325,-3134],[-367,-3111]],
    [[-312,-3207],[-260,-3230],[-250,-3177],[-286,-3162]],
    [[-114,-3196],[28,-3218],[37,-3193],[-108,-3154]],
    [[-144,-3304],[-128,-3346],[32,-3334],[28,-3304]],
    [[-128,-3024],[-65,-3047],[-52,-2991],[-108,-2972]]
  ])parcel(lot,lawn)
  path([[-267,-3166],[-278,-3189],[-279,-3207]],1.76)
  path([[-157,-3218],[-162,-3225],[-163,-3247],[-165,-3263]],1.48)
  path([[-374,-3170],[-375,-3161],[-362,-3132],[-359,-3118]],1.73)
}
