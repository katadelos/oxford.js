import {run,groundLevel} from '../../architecture/range.js'
import {parcel,path,surface,oval} from '../../landscape/cover.js'
import {broadleaf,willow,shrub} from '../../landscape/trees.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'
import {turnpike} from '../../survey/barnardGate.js'
import {hillLane,meadowWalk,clementsWalk} from '../../survey/cogges.js'
import {mitres} from '../../survey/streetProfile.js'
import {fieldFlora} from './coggesFlora.js'

// Cogges, 1913. NLS OS 25-inch SP3609–3709, Witney inset and the county
// sheets between Newland and Shores Green. Kelly's, Oxfordshire, Cogges
// p.85 (Leicester p16445coll4/49142): extensive pasture, clay and gravel
// over clay, cereals. Blair & Steane, Investigations at Cogges p.39:
// alluvial meadow, a dry spur at the village, workable limestone slopes
// eastwards. The plans give enclosures and allotments, not a crop return.
// The distribution of hay, standing grain and grazed leys is a choice.
const {growth,grain}=current
const grazing={colour:'#83924b',height:.126*growth}
const ley={colour:'#8c9a4d',height:.222*growth}
const wet={colour:'#718546',height:.295*growth}
const aftermath={colour:'#a7a05d',height:.085*growth}
const hay={colour:'#9b9c50',height:.387*growth}
const corn={colour:grain>.65?'#a5a354':'#889149',height:.14+.55*grain}
const stony={colour:'#a29d60',height:.123*growth,priority:3}
const verge={colour:'#849048',height:.32*growth,priority:3}
const tread={colour:'#ab9770',height:.023,priority:11}
const loam={colour:'#806444',height:0,priority:3}
const seed={colour:'#7f8c40',height:.11*growth,priority:4}
const leaf={colour:'#617d40',height:.25*growth,priority:4}

function clip(points,material,draw){
  const x=points.map(p=>p[0]),z=points.map(p=>p[1])
  surface([Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)],material,g=>{
    g.beginPath()
    for(const [u,v] of points)g.lineTo(u,v)
    g.closePath()
    g.clip()
    draw(g)
  })
}

// Work parallel to the longest serviceable side of each close. Beds stop
// at the headland. The narrow missed cuts in the hay retain standing grass.
function field(points,material,axis,swath){
  parcel(points,{...material,priority:1})
  if(!axis)return
  const arable=material===corn,cut=material===aftermath
  const [a,b]=points[0],angle=Math.atan2(axis[1],axis[0])
  const r=Math.max(...points.map(([x,z])=>Math.hypot(x-a,z-b)))
  const shade=arable?{colour:'#949046',height:corn.height*.81}:
    cut?{colour:'#b6a661',height:.225*growth}:{colour:'#94964a',height:.32*growth}
  clip(points,{...shade,priority:1},g=>{
    g.translate(a,b)
    g.rotate(angle)
    g.beginPath()
    g.lineWidth=swath*(cut?.18:arable?.25:.42)
    for(let i=-Math.ceil(r/swath)*swath;i<r;i+=swath){
      const bend=.42*Math.cos(i*.061)
      g.moveTo(-r,i+bend)
      g.quadraticCurveTo(r*.26,i+1.7*bend,r,i-bend)
    }
    g.stroke()
  })
  clip(points,{colour:arable?'#99924f':'#8c9149',height:(cut?.095:.18)*growth,priority:2},g=>{
    g.lineWidth=arable?9.2:cut?6.3:3.6
    g.stroke()
  })
}

// Leave part of these three mown parcels in windrows. Raked material
// follows the cut direction, broken into lengths for carting and kept
// back from both turns. Their state of work is an inference for June.
function raked(flora,points,axis,swath){
  field(points,aftermath,axis,swath)
  if(current.day<155||current.day>210)return
  const [a,b]=points[0],d=Math.hypot(...axis),u=axis[0]/d,v=axis[1]/d
  const rows=points.map(([x,z])=>[(x-a)*u+(z-b)*v,(z-b)*u-(x-a)*v])
  const stations=rows.map(q=>q[1]),end=Math.max(...stations)
  const rand=random(Math.round(a*b))
  for(let z=Math.ceil(Math.min(...stations)/swath)*swath;z<end;z+=swath){
    const at=x=>[a+u*x-v*z,b+v*x+u*z],edges=[]
    for(let j=0;j<rows.length;j++){
      const [x,y]=rows[j],[X,Y]=rows[(j+1)%rows.length]
      if((y>z)!==(Y>z))edges.push(x+(X-x)*(z-y)/(Y-y))
    }
    edges.sort((x,y)=>x-y)
    for(let i=1;i<edges.length;i+=2){
      const start=edges[i-1]+7+rand()*6,stop=edges[i]-7
      if(stop-start<12||rand()<.31)continue
      const run=Math.min(stop-start,12+rand()*42)
      flora.ridge(at(start),at(start+run),.89+.22*rand(),.21+.11*rand(),true)
    }
  }
}

// Register the short ends to the two independent surveyed bank offsets.
// Existing Windrush and turnpike runs already supply the long hedge lines.
const normals=mitres(turnpike)
function bank(side){
  const line=turnpike.map(([a,b,w,n,s],i)=>{
    const [x,z]=normals[i],d=side<0?-n:s
    return [a+x*d,b+z*d]
  })
  function at(x){
    const i=line.findIndex(p=>p[0]>=x)
    const [a,b]=line[i-1],[u,v]=line[i]
    return [x,b+(x-a)*(v-b)/(u-a)]
  }
  return (start,end)=>[at(start),...line.filter(([x])=>x>start&&x<end),at(end)]
}
const north=bank(-1),south=bank(1)

// SP3609, from the moat to the head of the drift below Cogges Hill.
// Keep 132 open behind the house. The paired lines from the barn to
// the river separate this home close from 119. Plot 134 tapers away
// along the cart road. The cross-field F.P. is inside 135.
function belowManor(g,flora){
  field([[-14882,-3067],[-14842,-3086],[-14753,-3114],[-14727,-3088],
    [-14745,-3075],[-14725,-3042],[-14784,-2991],[-14851,-2939],
    [-14878,-2989],[-14881,-3020]],grazing)
  field([[-14851,-2931],[-14790,-2983],[-14738,-3023],[-14680,-3090],
    [-14616,-3028],[-14581,-2991],[-14539,-2926],[-14528,-2898],
    [-14628,-2837],[-14726,-2784],[-14765,-2756],[-14788,-2794],
    [-14844,-2882]],wet)
  field([[-14737,-3212],[-14661,-3293],[-14558,-3380],[-14510,-3350],
    [-14469,-3332],[-14418,-3295],[-14385,-3249],[-14372,-3200],
    [-14365,-3135],[-14372,-3079],[-14389,-2926],[-14390,-2827],
    [-14520,-2896],[-14534,-2922],[-14563,-2978],[-14677,-3100],
    [-14716,-3162]],hay,[153,52],5.24)
  // Drain follows the valley bed drawn in survey/windrush. Keep the
  // straight bank grazed except at the outfall and two wet hollows.
  const edge=[[-14882,-3024],[-14877,-2984],[-14850,-2910],[-14843,-2875],[-14796,-2796]]
  path(edge,5.1,{...wet,priority:2})
  path(edge,1.86,{colour:'#637740',height:.43*growth,priority:4})
  for(const p of [[-14876,-2992,8,-.2],[-14849,-2913,14,-.34],[-14822,-2831,9,-.52]]){
    const [x,z,d,a]=p
    oval(x,z,4,d,a,{colour:'#758346',height:.32*growth,priority:3})
  }
  flora.margin([[-14881,-3012],[-14878,-2983],[-14869,-2960]],'sedge',.58,4.6,2.3)
  flora.margin([[-14845,-2892],[-14840,-2873],[-14829,-2855]],'rush',.71,3.9,1.78)
  for(const p of [[-14878,-2994,6.4],[-14853,-2917,7.1],[-14840,-2875,5.9],
    [-14814,-2822,8.1],[-14803,-2809,6.6]])willow(g,...p)
  const drift=[[-14679,-3095],[-14707,-3055],[-14761,-3013],[-14832,-2958],[-14849,-2938]]
  path(drift,3.55,{...grazing,priority:6})
  path(drift,1.62,tread)
  // These lengths continue the ends of the existing manor hedge. The
  // brush is towards the field. Both ends leave room for the footpath.
  laidHedge(g,[[-14851,-2940],[-14841,-2949],[-14834,-2960]],1.38,
    {management:'laid',brush:-1,species:{hawthorn:7,hazel:2,blackthorn:1}})
  laidHedge(g,[[-14589,-3008],[-14574,-2991],[-14558,-2964]],1.12,
    {management:'trimmed',species:{hawthorn:4,blackthorn:3}})
  path([[-14569,-2998],[-14546,-2961],[-14520,-2898],[-14468,-2869],[-14385,-2825]],2.23,tread)
  flora.margin([[-14731,-3212],[-14709,-3232],[-14694,-3247]],'meadow',.47,4.2,2.4)
}

function hill(g,flora){
  // South of the turnpike. 162 and 156 stop together above the paired
  // line of 118. The broken footway through 136 bends up to the M.S.
  field([...south(-14369,-14242),[-14261,-3274],[-14304,-3212],[-14338,-3133],
    [-14356,-3132],[-14356,-3167],[-14372,-3240],[-14413,-3292],[-14391,-3330],
    [-14383,-3363]],ley)
  raked(flora,[...south(-14242,-14140),[-14234,-3117],[-14272,-3130],[-14338,-3133],
    [-14304,-3212],[-14261,-3274]],[107,-181],4.7)
  field([...south(-14140,-13884),[-13937,-3151],[-13992,-3074],[-13925,-3076],
    [-13944,-3026],[-13948,-2994],[-13978,-2928],[-14009,-2916],[-14030,-2932],
    [-14052,-2914],[-14104,-2960],[-14130,-2924],[-14180,-2880],[-14277,-2842],
    [-14337,-2797],[-14380,-2804],[-14381,-2923],[-14362,-3080],[-14356,-3132],
    [-14338,-3133],[-14272,-3130],[-14234,-3117]],corn,[269,83],3.62)
  field([...south(-13884,-13809),[-13830,-3144],[-13830,-3116],[-13827,-3092],
    [-13871,-3048],[-13919,-2977],[-13948,-2994],[-13944,-3026],[-13925,-3076],
    [-13992,-3074],[-13937,-3151]],grazing)
  field([...south(-13809,-13583),[-13571,-3056],[-13638,-3017],[-13715,-2995],
    [-13758,-2972],[-13804,-3038],[-13827,-3092],[-13830,-3116],[-13830,-3144]],
    hay,[55,226],6.13)
  field([[-13827,-3092],[-13804,-3038],[-13758,-2972],[-13764,-2890],
    [-13797,-2857],[-13855,-2851],[-13868,-2880],[-13921,-2922],
    [-13929,-2941],[-13919,-2977],[-13871,-3048]],ley)
  raked(flora,[[-13758,-2972],[-13715,-2995],[-13638,-3017],[-13571,-3056],[-13528,-2958],
    [-13564,-2848],[-13646,-2869],[-13764,-2890]],[127,-57],5.15)
  // The two dotted lines crossing Cogges Hill join, rather than divide,
  // the large field. A third path leaves the fork towards High Cogges.
  path(meadowWalk,3.19,{...grazing,priority:7})
  path(clementsWalk,2.73,{...grazing,priority:7})
  for(const points of [
    [[-14366,-3082],[-14279,-2990],[-14202,-2900],[-14179,-2880]],
    [[-14272,-3095],[-14114,-3056],[-13948,-2994],[-13919,-2977],[-13764,-2890]]
  ]){
    path(points,2.61,{...grazing,priority:7})
    path(points,1.28,tread)
  }
  // The drift's shoulders descend into rougher grass. Open both sides
  // at the three-way fork and the F.P.
  const drive=hillLane.map(([x,z])=>[x,z]),normals=mitres(drive)
  const edge=(i,d)=>drive[i].map((v,k)=>v+normals[i][k]*d)
  for(const side of [-1,1]){
    const grass=drive.slice(6).map((p,i)=>edge(i+6,side*(hillLane[i+6][2]/2+1.74)))
    const lip=drive.slice(6).map((p,i)=>edge(i+6,side*(hillLane[i+6][2]/2+.32)))
    path(grass,2.76,verge)
    path(lip,.99,{...stony,priority:4})
  }
  for(const [points,kind] of [
    [[[-14369,-3100],edge(14,5.3),edge(13,5.1)],'laid'],
    [[[-14363,-3071],edge(16,-5.1),edge(17,-5.6)],'overgrown']
  ])laidHedge(g,points,kind==='laid'?1.16:1.64,{management:kind,brush:-1})
  for(const p of [[-14370,-3114,8.7],[-14380,-2952,10.8],[-14385,-2882,7.1],
    [-14234,-3120,7.4],[-13963,-3078,6.1]])broadleaf(g,...p)
  flora.margin([[-14247,-3106],[-14209,-3117],[-14178,-3125]],'corn',.65,4.4,1.87)
  flora.margin([[-13974,-3186],[-13954,-3196],[-13904,-3218]],'corn',.69,4.1,1.8)
}

function risingGround(g,flora){
  // The long narrow numbered plots between Newland and the well.
  field([[-14414,-3578],[-14326,-3549],[-14374,-3481],[-14463,-3523]],grazing)
  field([...north(-14434,-14343),[-14320,-3414],[-14278,-3456],[-14240,-3522],
    [-14326,-3549],[-14374,-3481]],ley)
  field([[-14278,-3456],[-14240,-3522],[-14198,-3507],[-14246,-3399],
    [-14297,-3427]],grazing)
  field([[-14246,-3399],[-14198,-3507],[-14164,-3498],[-14226,-3359],[-14260,-3379]],ley)
  field([...north(-14235,-14184),[-14126,-3486],[-14164,-3498]],grazing)
  field([...north(-14184,-14123),[-14068,-3463],[-14126,-3486]],hay,[57,-164],5.3)
  field([...north(-14123,-13951),[-13927,-3316],[-13895,-3416],
    [-13996,-3443],[-14068,-3463]],corn,[49,-164],3.39)
  field([...north(-13951,-13822),[-13808,-3246],[-13770,-3232],[-13762,-3273],
    [-13745,-3353],[-13732,-3417],[-13720,-3457],[-13790,-3476],[-13801,-3506],
    [-13814,-3521],[-13832,-3523],[-13872,-3516],[-13895,-3416],[-13927,-3316]],
    ley)
  // The small detached oval in 153 is shown without a watercourse.
  // Treat as a seasonal wet hollow, retaining the higher meadow round it.
  oval(-13775,-3418,7.53,9.7,.49,{...wet,priority:3})
  oval(-13776,-3416,4.81,6.74,.48,{colour:'#635e38',height:.03,priority:4})
  flora.margin([[-13782,-3418],[-13778,-3424],[-13773,-3424]],'rush',.69,2.6,2.6)
  field([...north(-13743,-13597),[-13620,-3164],[-13621,-3193],[-13588,-3190],
    [-13591,-3224],[-13591,-3278],[-13577,-3342],[-13564,-3375],[-13552,-3432],
    [-13732,-3417],[-13745,-3353],[-13762,-3273],[-13732,-3267]],corn,[-35,151],3.23)
  field([...north(-13569,-13552),[-13458,-3180],
    ...north(-13392,-13240),[-13319,-3303],[-13463,-3435],[-13552,-3432],
    [-13564,-3375],[-13577,-3342],[-13591,-3278],[-13591,-3224],[-13574,-3189]],
    grazing)
  field([[-13463,-3435],[-13319,-3452],[-13236,-3459],[-13319,-3303]],
    hay,[-77,156],5.84)
  // 198 and 199a above the closes. Respect the orchard and return to
  // Northfield Farm further north. The east edge of 198 is stepped.
  field([[-14225,-3518],[-14145,-3660],[-14022,-3658],[-13882,-3516],
    [-13872,-3516],[-13895,-3416],[-13996,-3443],[-14068,-3463],[-14126,-3486],
    [-14164,-3498]],corn,[227,75],3.74)
  field([[-13832,-3523],[-13846,-3621],[-13787,-3631],[-13594,-3618],[-13632,-3498],
    [-13708,-3473],[-13720,-3457],[-13790,-3476],[-13801,-3506],[-13814,-3521]],ley)
  // No second hedge over the generated standards and the spinney on
  // the 154 corner. Supply only the missing short returns.
  laidHedge(g,[[-14426,-3404],[-14411,-3429],[-14395,-3452]],1.32,
    {management:'trimmed',species:{hawthorn:5,hazel:1}})
  laidHedge(g,[[-14230,-3357],[-14219,-3379]],1.24,
    {management:'laid',species:{hawthorn:4,blackthorn:1}})
  for(const p of [[-14226,-3424,6.7],[-14367,-3492,7.6],[-13960,-3436,9.5],
    [-13714,-3421,10.3],[-13561,-3401,7.9],[-13314,-3310,8.1]])broadleaf(g,...p)
  flora.margin([[-14084,-3318],[-14041,-3306],[-14012,-3296]],'corn',.66,4.1,1.14)
}

// Shores Green. The line under the cottages is sinuous all the way
// to the small building on the lane. Its damp bottom is inferred from
// the contour and the convergence of the field edges, not a new stream.
function shores(g,flora){
  const grip=[[-13470,-3042],[-13456,-3035],[-13413,-3030],[-13392,-3019],
    [-13367,-3017],[-13351,-3022],[-13340,-3019],[-13318,-3021],[-13307,-3010],
    [-13299,-3005],[-13279,-3007],[-13252,-2995],[-13214,-2997]]
  field([...south(-13583,-13536),...grip,[-13197,-2994],
    [-13186,-2948],[-13202,-2930],[-13248,-2862],[-13297,-2833],[-13350,-2885],
    [-13528,-2958],[-13571,-3056]],ley)
  raked(flora,[...south(-13452,-13344),[-13283,-3119],[-13340,-3030]],[51,-79],4.35)
  field([[-13452,-3120],[-13340,-3030],[-13351,-3022],[-13392,-3019],
    [-13413,-3030],[-13456,-3035],[-13470,-3042],[-13441,-3080]],grazing)
  field([[-13283,-3119],[-13221,-3076],[-13197,-3046],[-13203,-2999],
    ...grip.slice(6).reverse()],hay,[58,-82],4.8)
  field([...south(-13333,-13136),[-13107,-3138],[-13153,-3024],
    [-13211,-3087],[-13279,-3140]],corn,[72,108],3.24)
  path(grip,5.52,{...wet,priority:3})
  path(grip,1.24,{colour:'#5b643a',height:.12*growth,priority:4})
  flora.margin(grip.slice(0,3),'rush',.57,5.2,1.71)
  flora.margin(grip.slice(6,10),'sedge',.49,5.8,1.22)
  for(const p of [[-13432,-3034,6.8],[-13383,-3012,5.3],[-13299,-3002,7.9]])willow(g,...p)
  // Keep the drier infield margin distinct from the turnpike ditch.
  flora.margin([[-13398,-3112],[-13371,-3088],[-13342,-3061]],'brome',.43,5.3,1.62)
  for(const p of [[-13575,-3105,1.88],[-13573,-3106,1.3],[-13568,-3103,1.8],
    [-13356,-3183,1.9],[-13359,-3181,1.49]])shrub(g,...p)
}

// SP3609 plot 172. NHLE 1016269 and Oxford Archaeology WITBY04:
// Madley Brook was taken past the fish pond. The OS and millChannels
// have a much smaller curved pool. Keep that later outline. The ground
// of 170/171 is left open between the brook, old crossing and Church Lane.
function fishPond(g,flora){
  field([[-14768,-3250],[-14749,-3255],[-14726,-3273],[-14713,-3296],
    [-14677,-3350],[-14656,-3359],[-14627,-3332],[-14753,-3221]],wet)
  const foot=[[-14766,-3251],[-14746,-3254],[-14726,-3273],[-14717,-3290]]
  path(foot,4.23,wet)
  path(foot,1.41,{colour:'#657439',height:.45*growth,priority:4})
  flora.margin(foot,'rush',.69,3.52,1.23)
  flora.margin([[-14759,-3263],[-14750,-3268],[-14734,-3284]],'sedge',.52,3.12,1.31)
  for(const p of [[-14754,-3265,6.3],[-14722,-3276,5.7],[-14676,-3348,7.7]])willow(g,...p)
  path([[-14695,-3332],[-14680,-3344],[-14663,-3356]],3.3,wet)
  flora.margin([[-14694,-3331],[-14679,-3342]],'meadow',.49,3.6,2.2)
  // A low raised lip along the outfall. Leave the F.B. and approach
  // free of spoil banks. These are the two grips into the bypass leat.
  farmlandV2(g,{parcels:[],paths:[],boundaries:[
    {id:'173-bottom',kind:'ditch',gaps:[],points:[[-14856,-3260],[-14825,-3260],[-14811,-3256]]},
    {id:'170-bottom',kind:'ditch',gaps:[],points:[[-14704,-3317],[-14691,-3334],[-14675,-3349]]}
  ]})
}

// SP3609, 173 (5.423 ac), 187 (4.298 ac) and 164 (1.635 ac). Keep
// the two drift paths, tapered ends and clipped corner alongside
// 168a. The small holdings within them are not individually surveyed.
// Work a row up to the sloping head, omitting short remainders.
function allotments(g,flora){
  const randomPlot=random(173187)
  function plot(points,bearing){
    const [a,b]=points[0],u=Math.cos(bearing),v=Math.sin(bearing)
    const local=points.map(([x,z])=>[(x-a)*u+(z-b)*v,(z-b)*u-(x-a)*v])
    const at=(x,z)=>[a+x*u-z*v,b+x*v+z*u]
    const west=Math.min(...local.map(q=>q[0])),east=Math.max(...local.map(q=>q[0]))
    const bounds=x=>{
      const edges=[]
      for(let i=0;i<local.length;i++){
        const [A,B]=local[i],[X,Z]=local[(i+1)%local.length]
        if((A>x)!==(X>x))edges.push(B+(Z-B)*(x-A)/(X-A))
      }
      return [Math.min(...edges),Math.max(...edges)]
    }
    parcel(points,{colour:'#93804f',height:.043*growth,priority:1})
    let row=0
    for(let x=west+1.2;x<east-7;x+=7.95){
      const l=bounds(x),r=bounds(x+6.58)
      const start=Math.max(l[0],r[0])+1.1,end=Math.min(l[1],r[1])-1.3
      if(end-start<6)continue
      const n=Math.max(1,Math.round((end-start)/(25+randomPlot()*10)))
      for(let i=0;i<n;i++){
        const z=start+(end-start)*i/n,t=start+(end-start)*(i+1)/n-1.2
        const bed=(L,R,h,d,material)=>parcel([at(L,h),at(R,h),at(R,d),at(L,d)],material)
        bed(x,x+6.58,z,t,loam)
        const split=z+(t-z)*(.36+randomPlot()*.24)
        const first=randomPlot()<.32?seed:leaf,second=randomPlot()<.51?seed:leaf
        // Fork-width paths between paired drills. Vary the cultivated
        // length, retaining dug ground and room to turn a barrow.
        for(let k=0;k<4;k++){
          const L=x+.23+k*1.59,R=L+1.29
          if(randomPlot()>.14)bed(L,R,z+.24,split-.35,first)
          else if(split-z>4.1)flora.ridge(at(L+.64,z+.3),at(L+.64,split-.41),1.23,.121)
          if(randomPlot()>.26)bed(L,R,split+.34,t-.21,second)
          else if(t-split>4.1)flora.ridge(at(L+.64,split+.41),at(L+.64,t-.26),1.23,.094)
        }
        if(row%4===1){
          for(let j=0;j<5;j++)for(const offset of [.41,1.04])
            flora.shoot(...at(x+offset,z+.41+.55*j),'leaf',.25+.06*randomPlot())
        }
        if(row%13===2&&t-z>12){
          // Paired runner sticks with a single ridge, set into the bed
          // instead of the public path. Each foot follows the grade.
          const f=run(...at(x+5.54,z+.23),...at(x+5.54,z+4.02))
          const level=x=>groundLevel(f,x,0)+1.68
          for(let j=0;j<=6;j++){
            const x=f.w*(j/6-.5)
            for(const side of [-.38,.38])
              f.beam(x,groundLevel(f,x,side)-.07,side,x,level(x)+.12,-side*.075,.031,'#927751')
          }
          f.beam(-f.w/2-.18,level(-f.w/2),0,f.w/2+.18,level(f.w/2),0,.046,'#806843')
          f.obstacle(0,0,f.w,.75)
        }
        row++
      }
    }
    path([...points,points[0]],1.52,{colour:'#907d59',height:.021,priority:5})
  }
  // 173 includes a narrowing strip WEST of the public path. Leave the
  // very bottom corner to the trees and ditch. The path is kept open.
  plot([[-14865,-3431],[-14860,-3408],[-14867,-3319],[-14872,-3267],
    [-14889,-3272],[-14889,-3303],[-14881,-3337],[-14873,-3390]],.112)
  plot([[-14849,-3460],[-14827,-3451],[-14806,-3431],[-14752,-3364],
    [-14761,-3354],[-14735,-3310],[-14785,-3269],[-14809,-3255],[-14832,-3263],
    [-14864,-3264],[-14854,-3368]],.104)
  plot([[-14850,-3462],[-14796,-3536],[-14777,-3549],[-14671,-3434],
    [-14748,-3365],[-14807,-3435],[-14826,-3454]],-.72)
  plot([[-14490,-3440],[-14475,-3476],[-14442,-3465],[-14417,-3499],
    [-14395,-3489],[-14456,-3418]],.51)
  plot([[-14452,-3416],[-14391,-3487],[-14377,-3480],[-14435,-3409]],.66)
  path([[-14454,-3411],[-14417,-3456],[-14393,-3489]],1.38,tread)
  path([[-14849,-3461],[-14795,-3536],[-14775,-3551],[-14754,-3569]],1.49,tread)
  path([[-14849,-3461],[-14828,-3453],[-14805,-3432],[-14749,-3365]],1.21,tread)
  laidHedge(g,[[-14837,-3471],[-14794,-3529]],1.02,
    {management:'laid',species:{hawthorn:5,hazel:1}})
  for(const p of [[-14847,-3456,5.3],[-14812,-3434,4.43],[-14740,-3509,4.16],
    [-14753,-3361,5.1],[-14820,-3262,4.1]])broadleaf(g,...p)
}

export function coggesFields(g){
  const flora=fieldFlora()
  belowManor(g,flora)
  fishPond(g,flora)
  allotments(g,flora)
  hill(g,flora)
  risingGround(g,flora)
  shores(g,flora)
  flora.finish()
}
