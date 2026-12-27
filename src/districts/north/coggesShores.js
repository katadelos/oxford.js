import {run,gradedSill,slate,sides,stack} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {site} from '../../core/site.js'
import {path,parcel,gravel,lawn,clay} from '../../landscape/cover.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {greenBacks} from '../../survey/coggesBanks.js'
import {fieldStand} from './coggesFlora.js'
import {dryWall} from './duckWalls.js'
import {cottages,store} from './coggesLane.js'
import {boundary,gate,rail} from './coggesWalls.js'

const oak='#745635',iron='#3b3831',stone=material('rubble','#b8a888')
const earth={colour:'#8d7355',height:.013,priority:6}

// The W marks are located on the 25-inch. Low well curb and
// windlass are local analogies. No water level is recorded.
function well(a,b,angle){
  const f=site(0,0,a,b,angle)
  f.cyl(0,.268,0,.717,.706,1.04,'#a39276',16)
  f.cyl(0,.814,0,.78,.78,.146,'#d6c4a4',16)
  f.cyl(0,.891,0,.568,.568,.016,'#27281e',16)
  for(const k of sides)f.box(k*.652,1.228,0,.141,1.186,.142,oak)
  f.cyl(0,1.537,0,.114,.114,1.632,oak,10,Math.PI/2)
  f.box(.824,1.369,0,.047,.425,.058,iron)
  f.box(.969,1.166,0,.342,.056,.059,oak)
  f.cyl(.024,1.158,.09,.014,.014,.576,iron,6)
  f.obstacle(0,0,1.53,1.49)
  path([[a-1.35,b],[a+1.52,b]],2.69,earth)
}

// Mapped kitchen plots with room for the side walk and a turning head.
function garden(ends,depth){
  const f=run(...ends),w=f.w/2
  parcel([f.point(-w,0),f.point(w,0),f.point(w,-depth),f.point(-w,-depth)],lawn)
  for(const k of sides)rail([f.point(k*w,0),f.point(k*w,-depth)],.9)
  for(let j=0;j<Math.floor((f.w-2)/1.51);j++){
    const x=j*1.51-w+1.94
    path([f.point(x,-1.91),f.point(x,-depth+1.53)],1.21,j%3?
      {colour:j%2?'#718443':'#848b48',height:j%2?.18:.29,priority:6}:earth)
  }
  path([f.point(-w+.76,0),f.point(-w+.76,-depth)],.93,clay)
}

// SP3709. The mile stone and the two bends fix the offset. The farm
// range is almost due north, at an angle to the cottage next to the first
// W. It divides plot 152 from the open cart court on its east.
export function coggesShores(s){
  cottages('mile-cottage',[-13811,-3224,-13805,-3222],11,4.75,2.26,[-6],{gable:-1})
  path([[-13814,-3196],[-13809,-3207],[-13809,-3223]],1.53)
  well(-13798,-3238,.38)
  garden([-13801,-3202,-13783,-3195],38)
  boundary([[-13820,-3205],[-13806,-3245],[-13789,-3240],[-13768,-3233]],1.07)
  const f=run(-13762.63,-3183,-13761.68,-3209)
  const {front,rear,ends}=streetRange({id:'cogges/clementsfield',period:1913,
    source:'NLS OS 25-inch SP3709 152, Clementsfield Farm',
    inferred:'Domestic end, loft, distribution of doors, eaves and stone slate',
    depth:7.09,eaves:5.23,wall:stone,gableEnds:[-1],roof:{rise:2.96,cover:'#7a7265'}},f)
  for(const [i,x] of [-10.89,-7.33,-3.84,.13,4.76,10.05].entries()){
    if(i===1||i===4){
      const w=i===4?2.32:1.07
      front.door({id:'door-'+i,x,width:w,sill:gradedSill(front,x,w),height:i===4?2.81:2.1,
        paired:i===4,kind:'boarded',paint:oak})
    }else front.opening({id:'room-'+i,x,y:1.49,width:1.49,height:1.23,kind:'casement',lights:3,rows:3})
    if(i!==4)front.opening({id:'chamber-'+i,x,y:4.03,width:1.14,height:1.19,kind:'casement',lights:2,rows:3})
    if(i<4)rear.opening({id:'rear-'+i,x:-x,y:3.99,width:1.12,height:1.03,kind:'casement',lights:2,rows:3})
  }
  ends[-1].opening({id:'attic',x:0,y:5.73,width:1.07,height:1.08,kind:'casement',lights:2,rows:2})
  stack(f,-8.79,8.18,-3.54,3,stone)
  stack(f,-.44,8.01,-3.54,2,stone)
  store('north-barn',[-13761.68,-3209,-13761,-3227],7.12,3.71,2.34,'#786f5c')
  store('cart-house',[-13761.4,-3203,-13746,-3202],5,2.81,1.73)
  store('south-fold',[-13745,-3178,-13744,-3192],6,3.08,2.13)
  parcel([[-13765,-3201],[-13744,-3200],[-13746,-3176],[-13766,-3184]],gravel)
  dryWall([[-13765,-3183],[-13761,-3183],[-13760,-3181],[-13758.2,-3180]])
  dryWall([[-13753.5,-3178],[-13745,-3174],[-13743,-3178]])
  gate(-13758.2,-3180,-13753.5,-3178,1.98)
  path([[-13756,-3170],[-13755,-3197]],3.27)
  fieldStand(s,[['orchard',-13753,-3226,5.4],['orchard',-13755,-3214,4.7]])
  store('field-fold',[-13611,-3185,-13592,-3182],5.6,3.24,2.19)
  boundary([[-13611,-3185],[-13613,-3176],[-13596,-3173]])
  path([[-13579,-3117],[-13580,-3157],[-13596,-3160],[-13593,-3175]],2.9)
  cottagesAtBend(s)
}

// The triangle on the inside of the bend has three discrete groups,
// two wells and no continuous street wall. South of the road the
// dotted approach ends at the elbow of the L beside BM 310.3.
function cottagesAtBend(s){
  cottages('green-west',[-13480,-3141,-13467,-3147],4.85,4.37,2.29,[6.3,-7.7])
  cottages('green-middle',[-13458,-3149,-13450,-3153],5.1,4.68,2.01,[8],{gable:1})
  cottages('green-east',[-13436,-3165,-13425,-3163],4.46,4.57,2.18,[-6,5.4],{cover:slate})
  store('green-outbuilding',[-13465,-3149,-13467,-3153],3.04,2.17,1.31)
  well(-13452.3,-3144.8,-.53)
  well(-13429.7,-3161,.12)
  parcel([[-13478,-3136],[-13456,-3151],[-13442,-3155],[-13439,-3134],[-13474,-3123]],lawn)
  garden([-13493,-3127,-13482,-3130],17.5)
  rail([[-13477,-3167],[-13469,-3155],[-13464,-3144],[-13458,-3136]])
  boundary([[-13456,-3149],[-13450,-3153],[-13443,-3141]],.87)
  boundary([[-13435,-3165],[-13431,-3144]],.91)
  laidHedge(s,greenBacks,1.14,{management:'laid',brush:-1,width:.77,
    species:{hawthorn:6,blackthorn:2,hazel:1}})
  path([[-13457,-3123],[-13461,-3133],[-13468,-3143]],1.42)
  path([[-13447,-3125],[-13452,-3146],[-13454,-3151]],1.21)
  path([[-13426,-3130],[-13427,-3146],[-13429,-3163]],1.42)
  fieldStand(s,[['hazel',-13484,-3151,1.72],['blackthorn',-13479,-3156,1.41],
    ['blackthorn',-13402,-3166,1.87],['hazel',-13417,-3167,1.45],['ash',-13476,-3094,5.61]])
  cottages('green-south',[-13462,-3094,-13469,-3086],6.37,5.08,2.54,[5.5,-5.1],{gable:-1,wing:true})
  store('green-wing',[-13452.18,-3085.41,-13457.206,-3089.805],4.95,3.16,2.07)
  path([[-13490,-3115],[-13483,-3108],[-13465,-3090]],2.14)
  garden([-13464,-3079,-13455,-3087],18)
  rail([[-13534,-3101],[-13487,-3058],[-13465,-3083]])
  boundary([[-13461,-3112],[-13448,-3095],[-13438,-3089],[-13468,-3046]])
  gate(-13487,-3102,-13483,-3104,-1.33)
  // The two short ranges on the SW verge of the lane towards the GP.
  cottages('lane-end',[-13162,-3008,-13169,-3016],5.39,4.29,2.12,[5,-5],{cover:slate})
  store('lane-end-back',[-13181,-3003,-13173,-3006],4.43,2.45,1.42)
  store('lane-end-shed',[-13176,-3025,-13182,-3032],3.97,2.65,1.46)
  parcel([[-13187,-3008],[-13176,-3024],[-13165,-3009],[-13181,-3001]],gravel)
  path([[-13164,-3019],[-13171,-3019],[-13178,-3010]],2.68)
  rail([[-13192,-2996],[-13184,-3004],[-13186,-3011],[-13181,-3023]])
}
