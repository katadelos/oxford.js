import {Color} from 'three'
import {run,groundLevel} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {parcel,path,oval} from '../../landscape/cover.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {current} from '../../landscape/v2/season.js'
import {parcels,boundaries,paths,standards} from '../../survey/astonCloses.js'
import {mitres} from '../../survey/streetProfile.js'

const rough={colour:'#808548',height:.32*current.growth,priority:4}
const short={colour:'#94934f',height:.105*current.growth,priority:3}
const wet={colour:'#697b3f',height:.39*current.growth,priority:4}
const scuff={colour:'#95805d',height:0,priority:15}

// The pecked lines inside 216–218 are well in from the thorn. Leave
// the street itself to the profile, turn the brushes out into the field.
// The broad bits of turf on 217 carry a separate way past the cottages.
function shoulders(){
  for(const {id,points,brush} of boundaries){
    if(!['market-north','market-south','48','53','cote-road-north',
      'cote-road-south','77','121','127','133-road'].includes(id))continue
    const normals=mitres(points)
    const verge=points.map(([a,b],i)=>[a-2.14*brush*normals[i][0],b-2.14*brush*normals[i][1]])
    path(verge,3.45,short)
  }
  path([[-16666,3412],[-16638,3399],[-16597,3382],[-16571,3372],[-16503,3349],
    [-16432,3325],[-16356,3299],[-16320,3288]],1.13,scuff)
  // Side step across the drain on the road at BM 220.6. A surfaced
  // culvert is inferred. Neither sheet shows a separate footbridge.
  for(const [a,b,t] of [[-16223,3288.7,-.22],[-16217,3303,-.26],[-16012,3372,.06]]){
    oval(a,b,3.79,2.31,t,wet)
    oval(a,b,2.71,1.34,t,{colour:'#686039',height:.053,priority:6})
  }
  path([[-16221,3298],[-16217,3295],[-16196,3298],[-16190,3292]],1.62,scuff)
  // The drain bends twice between 124 and 149. Low ground favours
  // rushes, with the kitchen plots and orchard up on the gravel.
  for(const line of [
    [[-16010,3423],[-15997,3479],[-16000,3506],[-15999,3521],[-16006,3542]],
    [[-16175,3427],[-16151,3515],[-16138,3577]],
    [[-16247,3192],[-16233,3247],[-16224,3285]]
  ])path(line,3.8,wet)
}

// Pairs of crossed sticks take a long binder. Leave a little more
// above the lashing on the downhill leg. Local heights keep the feet
// in the soil even on the return behind Aston school.
function beanFrame(f,x,z){
  const l=x+4.2,y=groundLevel(f,x,z)+1.54,h=groundLevel(f,l,z)+1.54
  f.beam(x-.15,y,z,l+.16,h,z,.058,'#69513a')
  for(let i=0;i<=6;i++){
    const u=x+.7*i,v=y+(h-y)*i/6
    for(const k of [-1,1]){
      const t=z+k*.47
      f.beam(u,groundLevel(f,u,t)-.08,t,u,v+.23,-k*.064+z,.041,'#887153')
    }
    f.box(u,v,z,.071,.058,.129,'#59472e')
  }
  f.obstacle(x+2.1,z,4.3,1.01)
}

// Give the first few yards of turned soil a section. The outside
// waits for another pass, with the tops broken off at the headland.
function earthUp(f,width){
  const draw=mouldings(f,42)
  const clay=new Color('#866842'),loam=new Color('#775a39'),crest=new Color('#957651')
  const n=Math.floor(width/.69),pitch=width/n
  for(let i=0;i<n;i++){
    const z=(i+.5)*pitch-width/2
    let last
    for(let j=0;j<=14;j++){
      const x=.39*j-f.w/2+.17,full=Math.min(1,j*.54,(14-j)*.56)
      const h=.14*full*(1+.14*Math.sin(i*3+j*1.3))
      const row=[[-.5,-.04],[-.17,h],[.13,h+.02],[.5,-.04]].map(([d,y])=>{
        const v=z+d*pitch
        return [x,groundLevel(f,x,v)+y,v]
      })
      if(last)for(const [m,tone] of [clay,crest,loam].entries())draw(tone,last[m],last[m+1],row[m+1],row[m])
      last=row
    }
  }
}

// SP3403 plot 112 and SP3503 plot 133. Small workings either side
// of the shared paths. The plan gives the outside and the walks;
// divisions, individual crops and bean supports are interpretations.
function allotments(){
  const dug={colour:'#897353',height:0,priority:6}
  const beans={colour:'#767f3d',height:.49*current.growth,priority:6}
  const roots={colour:'#879146',height:.25*current.growth,priority:6}
  function strip(x,z,X,Z,width,material,near){
    const f=run(x,z,X,Z),a=f.w/2,b=width/2
    parcel([f.survey(-a,-b),f.survey(a,-b),f.survey(a,b),f.survey(-a,b)],material)
    if(!near)return
    if(material===beans){
      beanFrame(f,1.4-a,.91-b)
      beanFrame(f,2.6-a,b-.91)
    }else if(material===dug)earthUp(f,width)
  }
  const work=[beans,dug,roots,roots,beans,dug,roots,beans]
  for(const [a,b,n,depth] of [[-15847,3338,9,33],[-15760,3333,8,37],[-15833,3348,17,-29]]){
    for(let i=0;i<n;i++){
      const x=a+i*8.1,z=b-i*.45
      strip(x,z,x-.058*depth,z-depth,6.66,work[(i+n)%work.length],i<4)
    }
  }
  // Stop the drills at the track right through the middle of 112 and
  // keep the ends of the old strips open behind the school offices.
  for(const [a,b,n,len] of [[-16798,3397,7,68],[-16720,3402,6,69],[-16695,3391,3,47]]){
    for(let i=0;i<n;i++){
      const x=a+i*4.13,z=b-i*1.79
      strip(x,z,x-len*.435,z-len,3.23,work[(i+2*n)%8],i<3)
    }
  }
  path([[-15775,3288],[-15771,3317],[-15770,3340]],2.18,scuff)
  for(const [a,b,w,h] of [[-15741,3464,17,5],[-15753,3504,19,5.5],[-15728,3538,24,6]]){
    oval(a,b,w,h,0,rough)
    oval(a+.26*w,b,w*.66,h*.67,0,{colour:'#99885a',height:.072,priority:5})
  }
}

// Read the fruit symbols as extent and spacing. In 122 the strip is
// only two crowns deep. Preserve the larger breaks near the cart turn,
// the service path to the chapel and the parish footpath at Duckend.
const fruit=[
  // 122 and 146, beside the two cuts of the Cote brook.
  [-16150,3407],[-16134,3403],[-16117,3401],[-16098,3399],[-16079,3397],[-16065,3391],[-16048,3388],
  [-16146,3426],[-16127,3423],[-16111,3419],[-16095,3414],[-16074,3413],[-16058,3406],[-16036,3403],[-16025,3404],
  [-15985,3552],[-15970,3551],[-15953,3546],[-15936,3546],[-15917,3540],
  [-15961,3571],[-15942,3568],[-15925,3563],[-15911,3560],[-15948,3587],[-15928,3584],
  // 139–140 and 191. The footway is on the road side of the trees.
  [-15848,3770],[-15833,3767],[-15815,3759],[-15799,3755],[-15837,3793],[-15823,3783],[-15810,3780],[-15791,3776],
  [-15809,3806],[-15795,3802],[-15780,3796],[-15761,3791],[-15744,3786],[-15768,3806],[-15747,3802],
  [-15788,3858],[-15766,3855],[-15751,3850],[-15735,3849],[-15717,3846],[-15701,3846],
  [-15771,3875],[-15755,3874],[-15739,3871],[-15724,3867],[-15707,3865],[-15692,3860],
  [-15758,3890],[-15734,3888],[-15714,3883],[-15696,3880],
  // 86, 90, 92, 97 and the little pieces behind the Laundry.
  [-16973,3023],[-16951,3021],[-16939,3017],[-16924,3014],[-16907,3009],[-16881,3008],
  [-16936,3034],[-16914,3031],[-16895,3026],[-16963,3037],
  [-17064,3124],[-17081,3122],[-17099,3127],[-17122,3132],[-17142,3129],
  [-17201,3142],[-17186,3140],[-17172,3134],[-17161,3157],[-17177,3159],[-17162,3183],[-17174,3196],
  [-17221,3309],[-17204,3308],[-17191,3306],[-17206,3326],[-17192,3334],[-17185,3358],
  [-17172,3363],[-17182,3380],[-17172,3393],[-17332,3483],[-17317,3472],[-17310,3498],[-17292,3490],[-17299,3512],
  // 106, 156, 158 and 167. Pin the corners against the working courts.
  [-16907,3178],[-16894,3173],[-16879,3167],[-16904,3193],[-16890,3187],[-16872,3185],
  [-16901,3208],[-16885,3202],[-16866,3201],[-16896,3219],[-16861,3211],
  [-16784,3534],[-16772,3530],[-16760,3526],[-16780,3548],[-16768,3544],[-16756,3540],
  [-16776,3562],[-16764,3558],[-16752,3554],[-16768,3575],[-16755,3571],
  [-16746,3588],[-16733,3585],[-16720,3582],[-16743,3602],[-16730,3599],[-16717,3596],
  [-16727,3613],[-16714,3610],[-16721,3628],
  [-16758,3717],[-16742,3717],[-16729,3715],[-16711,3714],[-16753,3733],[-16736,3731],[-16719,3730],
  [-16753,3756],[-16737,3747]
]

function planting(g){
  const trees=[]
  for(const [a,b,h,species='orchard'] of [...fruit,...standards]){
    const seed=Math.abs(Math.imul(a,7919)^Math.imul(b,104729))
    const height=h??4.38+(seed%206)*.01
    const width=height*(species==='orchard'?.96:species==='oak'?1.04:.78)
    trees.push({a,b,height,width,species,seed})
    const d=height*(species==='orchard'?.058:species==='pollard'?.103:.051)
    g.block(a,b,d,d,false)
  }
  fieldTrees(g,trees,[],{worldSpace:false})
  plantStand(g,[
    {a:-16227.8,b:3283.2,species:'oak',height:13.4,seed:2206},
    {a:-16229.4,b:3278.9,species:'hazel',height:4.1,seed:2207},
    {a:-16213.2,b:3308.4,species:'pollard',height:6.25,seed:2208},
    {a:-16207.3,b:3331.7,species:'pollard',height:8.21,seed:2209},
    {a:-16275.6,b:3432.5,species:'ash',height:10.7,seed:2210},
    {a:-16271.7,b:3430.8,species:'blackthorn',height:2.91,seed:2211},
    {a:-16043.2,b:3389.9,species:'orchard',height:5.8,seed:1221},
    {a:-16022.5,b:3389.6,species:'orchard',height:5.24,seed:1222},
    {a:-17487.8,b:3655.7,species:'elm',height:12.4,seed:5101},
    {a:-17488.6,b:3659.5,species:'hazel',height:4.05,seed:5102}
  ])
}

export function astonCloses(g){
  farmlandV2(g,{parcels,boundaries,paths})
  shoulders()
  allotments()
  planting(g)
}
