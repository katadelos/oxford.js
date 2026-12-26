import {Color} from 'three'
import {groundLevel,run} from '../../architecture/range.js'
import {mouldings,patch,repeatRelief} from '../../architecture/nearby.js'
import {path,parcel,oval} from '../../landscape/cover.js'
import {broadleaf,gardenTree,willow} from '../../landscape/trees.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'

// Run the turf of the V2 bank down into the ground round the end of
// each hedge. Keep the crest back from the foot of a gatepost.
function bankEnd([a,b],next){
  const f=run(a,b,...next),draw=patch(f,108)
  const h=.24+.047*Math.sin(.71*a+.41*b)
  const rows=[]
  for(const [x,scale,rise] of [[.12,1,.83],[0,1,1.04],[-.22,.92,.78],[-.42,.69,.41],[-.56,.49,-.45]]){
    const u=x-f.w/2
    rows.push([[-1.21,-.08],[-.79,h*.47],[-.46,h*.72],[0,h*.66],[.46,h*.72],[.79,h*.47],[1.21,-.08]]
      .map(([z,y])=>[u,groundLevel(f,u,z*scale)+(y<0?y:rise*y),z*scale]))
  }
  draw(new Color('#636733'),rows)
}

// OS SP38/39/40 02–04, 1910. Of the Vale generated traces, 197 touch
// the inset. Keep the long hedges and standards. The short runs below
// pick up missed field ends on the road or a ditch under tree symbols.
// Thorn management and the positions of individual gates are inferred.
function limits(s){
  const haw={hawthorn:9,blackthorn:1}
  const mix={hawthorn:6,blackthorn:2,hazel:2}
  const boundaries=[]
  function bank(kind,points,management,species,brush){
    boundaries.push({id:boundaries.length,points,gaps:[],kind,management,species,brush})
    if(kind==='hedge'){
      bankEnd(points[0],points[1])
      bankEnd(points.at(-1),points.at(-2))
    }
  }
  const hedge=(points,species=haw,management='trimmed',brush=1)=>bank('hedge',points,management,species,brush)
  const ditch=points=>bank('ditch',points)
  const rail=points=>bank('fence',points)

  // The broken shoulders of 232 and 233. Keep the side lane opposite,
  // and the pump and yard of 247 open. Ends meet the hanging posts.
  hedge([[-12345,2152],[-12338,2169],[-12333,2184],[-12332,2198],[-12333,2206],[-12338.34,2220.03]],haw,'laid',-1)
  hedge([[-12339.66,2223.97],[-12352,2257],[-12370,2295]],mix,'trimmed',-1)
  hedge([[-12463,2544],[-12467,2556],[-12498.39,2632.16]],mix,'laid',-1)
  hedge([[-12499.99,2636],[-12505,2649],[-12517,2684],[-12521,2697]],haw,'trimmed',-1)
  // The two ends of the field share the long NW–SE drilling direction.
  hedge([[-11804,2777],[-11799,2770],[-11766.8,2727.48]],haw,'trimmed',-1)
  hedge([[-11764.28,2724.16],[-11725,2673]],mix,'laid',-1)
  hedge([[-11382,3980],[-11338.76,4022.9]],mix,'trimmed',-1)
  hedge([[-11335.82,4025.84],[-11296,4065]],haw,'laid',-1)
  // The lower closes between the two arms of the former common.
  // Ditches at 24/32 and 45, with an unbanked crossing between 30–31.
  ditch([[-11408,3971],[-11355,4024],[-11288,4091],[-11234,4140]])
  hedge([[-11539,3859],[-11521,3870]],mix,'overgrown',-1)
  hedge([[-11452,3919],[-11415,3948],[-11405,3958]],haw,'laid',-1)
  hedge([[-11266,4094],[-11240,4117]],haw,'trimmed',-1)
  // South of 124, the lane runs between two unconnected long closes.
  hedge([[-12426,3625],[-12336,3500]],mix,'overgrown')
  hedge([[-12273,3431],[-12220,3357]],haw,'trimmed')
  hedge([[-12243,3199],[-12221,3226],[-12189,3257]],haw,'trimmed',-1)
  // Malthouse paddock backs. POX0200486 (pre-1914) shows a rail
  // division, mature open trees and short uneven turf beside barns.
  // Its precise viewpoint is not established.
  rail([[-12714,2950],[-12735,2924],[-12726,2892]])
  rail([[-12723,2887],[-12715,2861]])
  hedge([[-12928,3296],[-12882,3255]],mix,'laid')
  hedge([[-12957,3325],[-13027,3397]],haw,'trimmed',-1)
  // The meadow-side of the school walk. Leave the junction of both
  // footpaths entirely clear, including the turn towards the churchyard.
  rail([[-11317,2985],[-11289,3005],[-11255,3030]])
  rail([[-11323,2993],[-11262,3046]])
  hedge([[-11278,3089],[-11355,3031]],mix,'laid')
  ditch([[-11100,2619],[-11095,2698],[-11085,2752],[-11076,2828]])
  ditch([[-11032,2409],[-11009,2452],[-10983,2496]])
  ditch([[-10807,3095],[-10707,3027]])
  ditch([[-10608,2794],[-10580,2863],[-10545,2892],[-10524,2936]])
  ditch([[-10454,3078],[-10301,3019]])
  ditch([[-10587,4184],[-10531,4209],[-10455,4230]])
  farmlandV2(s,{parcels:[],boundaries,paths:[]})
}

const shade={colour:'#778448',height:.12*current.growth,priority:-2}
function orchards(s,stems){
  // Explicit tree symbols. Keep openings in the old rows: the OS
  // symbol interval does not supply fruit variety or tree height.
  const orchard=[
    // Brighthampton, west of the chapel crossroads. 175–173.
    [-12295,3171],[-12338,3189],[-12314,3188],[-12293,3190],
    [-12357,3211],[-12335,3210],[-12314,3210],[-12293,3210],[-12272,3210],
    [-12356,3230],[-12335,3230],[-12313,3230],[-12292,3230],[-12271,3230],[-12248,3230],
    [-12356,3245],[-12334,3246],[-12313,3246],[-12291,3247],[-12269,3246],[-12245,3244],[-12212,3262],
    [-12310,3264],[-12291,3264],[-12269,3264],[-12243,3264],[-12269,3284],[-12245,3283],
    [-12266,3303],[-12243,3302],[-12256,3318],
    // At St Giles, 189 occupies the low wedge across the leat.
    [-11197,2818],[-11209,2831],[-11185,2837],[-11215,2843],[-11195,2841],
    [-11167,2847],[-11189,2858],[-11147,2867],[-11163,2875],
    // Below the school footpath, 165 and 137.
    [-11266,3124],[-11243,3135],[-11288,3138],[-11260,3154],
    [-11231,3155],[-11336,3219],[-11341,3230],[-11315,3230],[-11297,3245],
    // Fruit trees above Rack End and behind High Street, 142, 97.
    [-11060,3241],[-11042,3250],[-11026,3262],[-11006,3272],[-10989,3280],
    [-11068,3267],[-11048,3279],[-11027,3291],
    [-11158,3370],[-11129,3372],[-11097,3392],[-11072,3392],[-11046,3404],
    [-11120,3350],[-11097,3360],[-11073,3371],[-11050,3385],[-11027,3396],
    [-11160,3414],[-11138,3421],[-11112,3439],[-11090,3457],[-11073,3450]
  ]
  for(const [a,b] of [[-11201,2816],[-11186,2831],[-11171,2848],[-11155,2863]]){
    // This side of the channel is a bank. Leave clear water next to it.
    oval(a,b,3.7,1.8,.74,{colour:'#7a8b46',height:.36*current.growth,priority:-2})
  }
  for(const points of [
    [[-12357,3210],[-12344,3193],[-12287,3164],[-12256,3210],[-12206,3258],
      [-12253,3325],[-12351,3245]],
    [[-11221,2839],[-11196,2813],[-11140,2867],[-11163,2878]],
    [[-11273,3112],[-11209,3151],[-11227,3184],[-11296,3146]],
    [[-11338,3214],[-11267,3251],[-11282,3270],[-11352,3236]],
    [[-11069,3235],[-10975,3285],[-11009,3315],[-11081,3262]],
    [[-11184,3363],[-11139,3329],[-11007,3388],[-11065,3457]]
  ])parcel(points,shade)
  const rand=random(175)
  for(const [a,b] of orchard){
    const height=4.35+1.65*rand()
    if(a> -11230&&a< -11135&&b<2900||a< -12000&&b<3212)stems.push([a,b,height,'orchard'])
    else gardenTree(s,a,b,height,0x75873d)
    oval(a,b,1.1,1.4,.48,{colour:'#706b42',height:.037,priority:-1})
  }
}

function standards(s){
  const stems=[]
  orchards(s,stems)
  // Leave the church framed by the orchard. Pollard the narrow reaches
  // above and below decks; keep a fuller willow at a watercourse turn.
  for(const [a,b,h] of [
    [-11427,2340,6.53],[-11448,2398,5.25],[-11414,2436,7.37],
    [-11395,2513,6.36],[-11376,2558,5.43],[-11359,2594,7.58],
    [-11052,2725,5.86],[-11066,2814,6.37],[-11142,2843,7.31],
    [-11163,2919,5.75],[-11048,3044,6.33],[-10895,3202,5.17],
    [-10620,3443,6.76],[-10582,3403,6.33],[-10579,3547,7.23],
    [-10541,3577,6.89],[-10471,3701,6.41],[-10467,3752,5.21],
    [-10586,3943,6.88],[-10596,4035,5.1],[-10616,4152,6.21],[-10743,4350,5.95]
  ])stems.push([a,b,h,'pollard'])
  for(const [a,b,h] of [[-12751,2921,11.7],[-12748,2948,13.7],[-12737,2975,10.1],
    [-12518,2606,11.3],[-12526,2781,10.4],[-11374,4006,10.5]])stems.push([a,b,h,'ash'])
  plantStand(s,stems.map(([a,b,height,species],i)=>({a,b,height,species,seed:384020+i})))
  for(const [a,b,h] of [[-12560,2713,13],[-12529,2742,10.65],[-12570,2760,12.4],
    [-12780,2908,13.7],[-12435,2994,9.32],[-11360,3065,12.2],
    [-11260,3073,9.1],[-11049,3198,8.4],[-10694,3447,11.3],
    [-12427,3605,12.8],[-12418,3597,9.4],[-12500,3750,8.91]])broadleaf(s,a,b,h,true)
  for(const [a,b,h] of [[-11427,2285,10.8],[-11107,2979,8.5],[-10575,2497,9.35],[-10565,2603,8.38],
    [-10491,3047,10.3],[-10548,3221,9.2],[-10638,3308,8.9],[-10437,3766,9.8],
    [-10639,3992,8.63],[-10655,4211,9.2],[-10726,4378,10.5]])willow(s,a,b,h)
}

const oat=new Color('#adb455'),flag=new Color('#84993c'),pale=new Color('#c1b96f')
const rush=new Color('#728445'),blade=new Color('#98a44d'),seed=new Color('#785c39')
const cream=new Color('#e7ddad'),leaf=new Color('#65793e')

// Push a little of the surface plan up into the light. Each instance
// spans several culms, a folded crown of rushes or a branched umbel.
// The larger stand continues in the moving growth pass, including on
// touch. The two approaches to 232 have the same drill centres.
function ears(host){
  const tri=mouldings(host,56),h=current.grain
  for(let k=0;k<4;k++){
    const x=(k-1.5)*.15,z=.043*Math.cos(k*3.8),y=(.76+.074*Math.sin(k*2.4))*h
    const top=x+.08
    tri(flag,[x-.014,-.05,z-.012],[x+.012,-.05,z+.014],[top+.006,y,z],[top-.006,y,z])
    tri(oat,[x,.2*h,z],[x+.056,.48*h,z-.045],[x+.17,.685*h,z-.19])
    tri(flag,[x+.05,.35*h,z],[x+.1,.47*h,z+.067],[x+.185,.5*h,z+.22])
    for(const sign of [-1,1]){
      tri(pale,[top-.013,y-.034,z],[top+.033,y+.112,z-.012],[top+.012,y+.051,z+sign*.023])
      tri(oat,[top+.01,y+.018,z+sign*.018],[top+.03,y+.107,z],[top+.074,y+.136,z+sign*.027])
    }
  }
}

function drills(a,b,headland){
  const c=Math.cos(42*Math.PI/180),s=Math.sin(42*Math.PI/180)
  const f=run(a-21*c,b-21*s,a+21*c,b+21*s)
  const rand=random(a-b),plants=[]
  for(let row=-70;row<=70;row++){
    const z=row*.247+(a*s-b*c)%.247
    for(let x=-21+.26*rand();x<21;x+=.62+rand()*.11){
      // Clip to the same turning strip as the cover. Thin the extra
      // raised seed heads gradually into the general moving crop.
      if(headland(a+x*c-z*s,b+x*s+z*c))continue
      const falloff=1-(x/21)**2-((z-1.25*Math.sin(x*.41))/16)**2
      if(falloff<=0||rand()>falloff**3)continue
      plants.push({x,y:groundLevel(f,x,z)-rand()*.081,z,yaw:rand()*.27-.135})
    }
  }
  repeatRelief(f,plants,ears)
}

function sedges(host){
  const tri=mouldings(host,82)
  for(let j=0;j<23;j++){
    const a=j*2.39996,u=Math.cos(a),v=Math.sin(a),h=.48+.34*Math.sin(j*2.21)**2
    const curl=.28+.41*Math.cos(4.7*j)**2
    const tip=(t,r)=>[u*(.068+t*t*curl*.56)+v*r,(t*h*(1.24-curl*t*t)-.05)*current.growth,
      v*(.068+t*t*curl*.56)-u*r]
    tri(j%3?rush:leaf,tip(0,-.018),tip(0,.018),tip(.64,.011),tip(.64,-.011))
    tri(j%4?rush:blade,tip(.64,-.011),tip(.64,.011),tip(1,0))
    if(j%6===0){
      const y=h*current.growth
      tri(leaf,[u*.12,-.05,v*.09],[u*.14,y,v*.11],[u*.157,y-.01,v*.105])
      tri(seed,[u*.14,y*.83,v*.11],[u*.115,y*.89,v*.14],[u*.16,y*.94,v*.123])
    }
  }
}

function parsley(host){
  const tri=mouldings(host,48)
  for(let i=0;i<3;i++){
    const a=2.4*i,c=Math.cos(a),s=Math.sin(a),x=.18*c,z=.18*s,h=(.53+.097*i)*current.growth
    tri(leaf,[x*.2,-.06,z*.2],[x-.007,h,z+.007],[x+.007,h,z-.007])
    for(let j=0;j<5;j++){
      const b=j*1.2566+a,u=Math.cos(b),v=Math.sin(b),d=h+.063
      const A=x+.086*u,B=z+.086*v
      tri(leaf,[x,h-.036,z],[x,h-.018,z],[A,d,B])
      tri(cream,[A-.034,d,B],[A,d+.017,B+.03],[A+.031,d,B-.024],[A,d-.015,B-.045])
    }
  }
}

function fringe(wet,lines){
  const rand=random(wet?457:104)
  const mat={colour:wet?'#657945':'#8f9350',height:(wet ? .48 : .29)*current.growth,priority:-1}
  for(const [a,b,u,v] of lines){
    const f=run(a,b,u,v),plants=[]
    path([[a,b],[u,v]],wet?2.7:1.25,mat)
    for(let x=-f.w/2;x<f.w/2;x+=.54+.85*rand()){
      if(Math.sin(.32*x+b)+.6*Math.cos(x*.98)<-.37)continue
      const z=(rand()-.5)*(wet?1.7:.74)
      plants.push({x,y:groundLevel(f,x,z),z,yaw:rand()*6.28})
    }
    repeatRelief(f,plants,wet?sedges:parsley)
  }
}

// Partial rake-up in the hayfield at the Newbridge Road. The widths,
// pass interruptions and date of cutting are interpretative. Reserve
// a turn across the open gate.
function looseHay(host){
  const tri=mouldings(host,32)
  for(let j=0;j<6;j++){
    const x=Math.cos(j*4.1)*.13,z=.136*Math.sin(j*2.4),t=Math.sin(j*3.7)
    const tip=[x+.17,.029+.041*t,z+.18*t]
    const first=[x,.037,z+.008],second=[x,.031,z-.011]
    tri(j%3?pale:oat,[x-.18,-.084,z],first,second)
    tri(j%3?pale:cream,second,first,tip)
  }
}

function gathered(a,b){
  const c=Math.cos(43*Math.PI/180),s=Math.sin(43*Math.PI/180)
  const f=run(a-c*21,b-s*21,a+c*21,b+s*21)
  const draw=patch(f,130),rand=random(3910),wisps=[]
  const dry=new Color('#b7ac61'),fresh=new Color('#acaa59')
  // First pass in the cover is 0.46 m off this local axis.
  for(let row=-4;row<=5;row++){
    const z=2.58*row+.46,x0=-20+3.4*rand(),x1=20-3*rand()
    for(const [left,right] of [[x0,-1-5*rand()],[2+2.8*rand(),x1]]){
      const cross=[],n=Math.ceil((right-left)*2.45)
      for(let k=0;k<=n;k++){
        const x=left+(right-left)*k/n,v=z+.16*Math.sin(.79*x+row)+.113*rand()
        const taper=Math.min(1,k*.38,(n-k)*.38),width=.49+.52*taper
        const y=groundLevel(f,x,v),h=(.178+.164*rand())*taper
        const l=.093+rand()*.12,r=.12+rand()*.146
        cross.push([[x,y-.067,v-(.31+.173*rand())*width],[x,y+h*.73,v-l*width],
          [x,y+h,v+.028],[x,y+h*.53,v+r*width],[x,y-.07,v+(.314+.192*rand())*width]])
        if(h>.14){
          wisps.push({x,y:y+h-.027,z:v,yaw:rand()*1.54-.77})
          const side=rand()>.47
          wisps.push({x:x+.107,y:y+h*(side?.61:.41),z:v+(side?-l:r),yaw:rand()*.67-.33})
        }
      }
      draw(row<2?dry:fresh,cross)
    }
  }
  repeatRelief(f,wisps,looseHay)
}

export function standlakeFlora(s){
  limits(s)
  standards(s)
  if(current.grain>.25){
    drills(-12321,2228,(a,b)=>a< -12341+(2261-b)*13/66+4.65)
    drills(-11781,2714,(a,b)=>a> -11735-(b-2671)*65/90-5.6)
  }
  if(current.day>=171&&current.day<202)gathered(-11318,4002)
  if(current.bloom>.2)fringe(false,[
    [-12343,2166,-12334,2189],[-12335,2217,-12337,2208],
    [-12472,2575,-12492,2623],[-12511,2661,-12521,2694],
    [-11771,2731,-11796,2764],[-11760,2722,-11730,2682],
    [-12423,3623,-12364,3540],[-12335,3503,-12364,3540],
    [-12976,3344,-13006,3376],[-11370,3995,-11347,4018],[-11327,4037,-11301,4062],
    [-11280,2989,-11254,3012],[-11273,3051,-11310,3020]
  ])
  fringe(true,[
    [-11408,3971,-11355,4024],[-11355,4024,-11288,4091],
    [-11408,2441,-11399,2497],[-11383,2596,-11393,2567],
    [-11100,2620,-11095,2698],[-11095,2698,-11085,2752],
    [-11085,2752,-11076,2828],[-11076,3048,-11043,3076],
    [-10853,3218,-10817,3238],[-10786,3263,-10752,3285],
    [-10608,2794,-10580,2863],[-10621,3459,-10614,3477],
    [-10580,3461,-10569,3477],[-10545,3631,-10513,3692],
    [-10446,3771,-10453,3797],[-10499,3901,-10550,3929],
    [-10601,4078,-10609,4135],[-10640,4191,-10669,4235],
    [-10765,4326,-10761,4371]
  ])
}
