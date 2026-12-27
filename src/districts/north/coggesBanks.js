import {parcel,path,oval} from '../../landscape/cover.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {current} from '../../landscape/v2/season.js'
import {common,moatOrchard,crownOrchard,allotmentEdge} from '../../survey/coggesBanks.js'
import {coggesStand,fieldStand,fieldFlora} from './coggesFlora.js'
import {osier} from './millOsier.js'
import {rail} from './coggesWalls.js'

const {growth}=current
const rough={colour:'#758650',height:.33*growth,priority:3}
const trod={colour:'#8d904f',height:.074*growth,priority:7}
const worn={colour:'#8e805b',height:.018*growth,priority:8}

// Taunt POX0116189 (1900). Rank cover overhangs one bank, a low
// lip of broad leaves runs below the pollard and pasture rail on the
// other. This contrast is placed at the fork below the common. The
// photograph does not identify the bend. Heights and ages inferred.
function langel(g,flora){
  workedField({points:common,use:'pasture'})
  parcel([[-15112,-3389],[-15093,-3451],[-15052,-3452],[-14976,-3363],
    [-14939,-3294],[-14939,-3254],[-14948,-3237],[-14952,-3288],
    [-14976,-3310],[-14980,-3336],[-15040,-3327],[-15060,-3335],
    [-15051,-3356],[-15059,-3373],[-15083,-3381]],rough)
  for(const bend of [[[-15070,-3182],[-15060,-3191]],[[-15054,-3191],[-15041,-3181],[-15031,-3167]]]){
    path(bend,2.32,rough)
    flora.margin(bend,'meadow',.49,3.46,1.65)
  }
  // S.D. in 176. Keep the inside of the turn clear to the gasworks
  // F.B. and change to alder and self-set willow above the outfall.
  const drain=[[-15076,-3378],[-15060,-3373],[-15050,-3357],[-15061,-3336],
    [-15040,-3328],[-14993,-3334]]
  path(drain,3.4,rough)
  flora.margin(drain,'sedge',.58,2.37,1.72)
  flora.margin(drain.slice(2,5),'rush',.78,4.6,1.36)
  // POX0560860 (1910–20). The sky above the truss reaches down
  // to the Priory roofs. The tall mass is to the right of the tower.
  // Keep the ground at the stone cheeks short and the west bank low.
  rail([[-14997,-3171],[-14962,-3176],[-14942,-3179]])
  rail([[-15000,-3160],[-14979,-3164],[-14958,-3167]])
  path([[-15035,-3159],[-15024,-3162]],3.78,trod)
  path([[-14994,-3167],[-14952,-3173]],3.08,trod)
  const fringe=[[-15003,-3153],[-15000,-3160],[-14979,-3164]]
  flora.margin(fringe,'brome',.37,1.7,.93)
  flora.runners([-15018,-3157],[-15020,-3150],false)
  flora.runners([-15001,-3161],[-15000,-3151],true)
  fieldStand(g,[
    ['ash',-15137,-3288,9],['alder',-15127,-3317,11],
    ['willow',-15087,-3371,7],['pollard',-15066,-3350,6],
    ['alder',-15048,-3332,9.8],['hazel',-15045,-3330,3.4]
  ])
  coggesStand(g,[
    ['ash',-15117,-3153,8],['willow',-15096,-3133,7],
    ['pollard',-15072,-3166,9],['alder',-15066,-3171,8.5],
    ['willow',-15001,-3154,9],['pollard',-15021,-3183,8.7],
    ['alder',-14993,-3186,7],['elm',-14969,-3159,11.8],['ash',-14979,-3219,8]
  ])
}

// NHLE 1016269. The early manor and mill are earthworks in 1913.
// Keep plot 124 open below the graveyard. Set the fruit standards in
// short staggered lines within the moat, with room at the inlet for
// cutting the osiers. Neither fruit variety nor harvest is known.
function orchards(g,flora){
  workedField({points:[[-14966,-3083],[-14902,-3098],[-14900,-3066],
    [-14935,-3055],[-14961,-3061]],use:'pasture'})
  for(const points of [moatOrchard,crownOrchard])workedField({points,use:'orchard'})
  const rim=[[-14963,-3048],[-14964,-3022],[-14944,-3009],[-14917,-3007],
    [-14898,-3015],[-14881,-3032],[-14884,-3058],[-14914,-3061],[-14950,-3059]]
  path(rim,2.41,rough)
  flora.margin(rim,'rush',.82,3.3,2.42)
  flora.margin(rim.slice(2,6),'sedge',.51,1.16,1.85)
  flora.runners([-14943,-3017],[-14948,-3022],true)
  osier(g,-14963,-3027,2.96,2.28,123)
  osier(g,-14963,-3031,3.26,1.38,127)
  osier(g,-14956,-3041,3.05,1.04,128)
  laidHedge(g,[[-14892,-3094],[-14890,-3068],[-14869,-3076],[-14851,-3085]],.88,
    {management:'trimmed',width:.77,species:{hawthorn:7,hazel:1}})
  coggesStand(g,[
    ['orchard',-14948,-3041,4.7],['orchard',-14935,-3039,5.8],
    ['orchard',-14921,-3041,4.6],['orchard',-14909,-3046,5.2],
    ['orchard',-14903,-3039,4.9],['orchard',-14914,-3032,5.6],
    ['orchard',-14927,-3030,5.1],['orchard',-14940,-3030,5.9],
    ['orchard',-14934,-3022,4.6],['orchard',-14905,-3033,3.4]
  ])
  fieldStand(g,[
    ['ash',-14887,-3082,6.3],['orchard',-14874,-3087,5.1],
    ['orchard',-14867,-3079,4.7],['orchard',-14856,-3091,5.8],['maple',-14842,-3077,6.3],
    ['orchard',-15186,-3107,5.1],['orchard',-15181,-3095,5.9],
    ['orchard',-15171,-3112,4.7],['orchard',-15161,-3119,5.4],
    ['orchard',-15156,-3108,4.1],['orchard',-15167,-3103,6.1]
  ])
}

// SP3509, F.P. to Farm Mill. The pasture narrows below 126 until
// there is just room between channel and rail for the path in 42.
// Worn shoulders spread at the fork and contract by the mill head.
function millWalk(g,flora){
  workedField({points:[[-15057,-3119],[-15025,-3105],[-14988,-3080],[-14977,-3058],
    [-14977,-3006],[-14984,-2979],[-14996,-2957],[-15014,-2964],
    [-15034,-3021],[-15058,-3086]],use:'pasture'})
  parcel([[-14998,-2940],[-14980,-2903],[-14980,-2842],[-14927,-2819],
    [-14922,-2812],[-14939,-2777],[-14921,-2743],[-14943,-2723],[-14969,-2740],
    [-14989,-2732],[-15004,-2741],[-14998,-2783],[-14996,-2861]],rough)
  rail([[-14984,-3072],[-14956,-3087],[-14941,-3088]])
  rail([[-14998,-2953],[-14996,-2908],[-14994,-2878],[-14996,-2827]])
  path([[-15066.56,-3152.31],[-15060,-3121],[-15058,-3094],
    [-15045,-3064],[-15035,-3044],[-15020,-3014],[-15010,-2977]],3.3,trod)
  path([[-15010,-2977],[-15003,-2944],[-15001,-2908],[-15000,-2876],
    [-15001,-2820],[-15002,-2783],[-15010,-2744]],2.47,trod)
  oval(-15065,-3148.4,2.38,3.9,-.22,worn)
  oval(-15009,-2744,1.93,4.39,.21,worn)
  for(const line of [
    [[-15066,-3117],[-15063,-3099],[-15058,-3076],[-15046,-3047]],
    [[-15000,-3105],[-14977,-3093],[-14963,-3063]],
    [[-14985,-2944],[-14968,-2908],[-14967,-2856]],
    [[-15002,-2872],[-15002,-2860],[-15003,-2853]],
    [[-15003,-2827],[-15003,-2814]],
    [[-15004,-2794],[-15005,-2780]],
    [[-14995,-2743],[-14986,-2735],[-14977,-2738]]
  ]){
    path(line,2.32,rough)
    flora.margin(line,'sedge',.53,1.46,1.65)
    flora.margin(line,'rush',.77,4.89,1.12)
  }
  flora.runners([-15057,-3118],[-15055,-3107],true)
  flora.runners([-14998,-2899],[-14998,-2888],false)
  flora.runners([-15005,-2804],[-15006,-2787],false)
  osier(g,-15005,-3107,1.98,2.62,125)
  osier(g,-15002,-3105,1.83,1.24,126)
  osier(g,-14989,-2732,1.51,2.64,20)
  osier(g,-14984,-2735,1.27,1.17,21)
  osier(g,-14979,-2738,1.19,1.52,22)
  coggesStand(g,[
    ['pollard',-15047,-3123,7.1],['willow',-15009,-3110,9.3],
    ['alder',-15023,-3102,7],['pollard',-14985,-3075,6.7],
    ['ash',-14952,-3063,6.4],['alder',-14928,-3060,7.6],
    ['willow',-15044,-3076,12],['alder',-15019,-3041,7],
    ['pollard',-15004,-2983,8],['willow',-14970,-2943,7.7],
    ['pollard',-14994,-2860,8.6],['alder',-15029,-2838,8],
    ['ash',-15026,-2815,12],['alder',-15032,-2786,9],['willow',-14992,-2783,7.2],
    ['pollard',-15036,-2748,7],['alder',-14986,-2743,6.8],['willow',-14988,-2741,9]
  ])
  fieldStand(g,[
    ['ash',-15044,-2703,10],['alder',-14973,-2687,7],['willow',-14936,-2711,11]
  ])
}

// Surveyed path up the thin west margin of 173. Brush grows out into
// the holding. The crossing itself and the allotment heads stay clear.
function allotments(g,flora){
  laidHedge(g,allotmentEdge,1.21,{management:'laid',brush:1,width:.81})
  laidHedge(g,[[-14868,-3254],[-14812,-3267],[-14767,-3298]],.87,
    {management:'trimmed',width:.74})
  const verge=[[-14866.4,-3281],[-14855.3,-3371],[-14848.2,-3456]]
  path(verge,1.04,rough)
  flora.margin(verge,'brome',.44,2.61,.73)
  fieldStand(g,[
    ['alder',-14749,-3268,7.8],['pollard',-14738,-3280,6.1],
    ['willow',-14767,-3264,7.8],['alder',-14715,-3291,7.8],
    ['ash',-14784,-3270,7.8],['maple',-14852,-3416,6.3],
    ['ash',-14857,-3338,7.8],['willow',-14890,-3248,7.8]
  ])
}

export function coggesBanks(g){
  const flora=fieldFlora()
  langel(g,flora)
  millWalk(g,flora)
  orchards(g,flora)
  allotments(g,flora)
  flora.finish()
}
