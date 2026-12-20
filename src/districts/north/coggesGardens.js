import {site} from '../../core/site.js'
import {run,face,pitch,sides} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,lawn,pasture,gravel,clay} from '../../landscape/cover.js'
import {barn,boundary} from './ducklington.js'
import {hedge} from './duckWest.js'

const oak='#62503a',iron='#383732',stone='#b6a68b',cap='#cebe9e',slate='#625e58'
const track={colour:'#ac9c74',height:.043,priority:12}

// Cogges OS 25-inch SP3609, plots 167–175a and the field paths
// at 264 and 267. The map fixes yard outlines and building returns.
// Hurdles, crops, garden furniture and shed finishes are inferred.
function fence(points){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.ceil(f.w/2.31)
    for(let j=0;j<=n;j++)f.box(f.w*(j/n-.5),.36,0,.131,1.54,.145,oak)
    for(const y of [.37,.71,1.019])f.box(0,y,.06,f.w,.106,.075,'#8c7353')
    f.obstacle(0,0,f.w,.162)
  }
}

function gate(a,b,A,B,yaw){
  const s=run(a,b,A,B),w=s.w-.35
  for(const k of sides){
    s.box(k*s.w/2,.55,0,.231,1.77,.246,oak)
    s.obstacle(k*s.w/2,0,.237,.246)
  }
  const f=face(s,-w/2,0,yaw)
  for(const x of [.066,w-.066])f.box(x,.679,0,.124,1.061,.108,oak)
  for(let i=0;i<5;i++)f.box(w/2,.23+i*.222,.05,w,.087,.074,'#917054')
  f.beam(.096,.191,-.049,w-.096,1.128,-.049,.095,oak)
  for(const y of [.23,1.118])f.box(.232,y,.104,.652,.076,.042,iron)
  f.obstacle(w/2,0,w,.121)
}

function kitchenGarden(a,b,A,B,n){
  const f=run(a,b,A,B)
  for(let i=0;i<n;i++){
    const z=-i*1.64
    path([f.point(-f.w/2,z),f.point(f.w/2,z)],1.31,
      {colour:i%3===1?'#6d7644':'#806547',height:i%3===1?.212:.013,priority:6})
    if(i%3)continue
    for(let x=.373;x<f.w-.34;x+=.686){
      const p=site(0,0,...f.point(x-f.w/2,z+.136*Math.sin(i*x)))
      p.ball(0,.163,0,.332,.224,.39,'#708242')
      p.ball(.037,.29,.03,.21,.147,.191,'#97a64e')
    }
  }
  path([f.point(-f.w/2-.67,1),f.point(-f.w/2-.67,-n*1.64)],.89,track)
}

function washing(a,b,A,B){
  const f=run(a,b,A,B)
  for(const k of sides){
    f.cyl(k*f.w/2,.81,0,.049,.066,2.71,oak,8)
    f.obstacle(k*f.w/2,0,.116,.116)
    f.beam(k*f.w/2,2.104,0,0,1.773,0,.018,'#9d8b68')
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*f.w*.164,y=1.773+.662*Math.abs(x)/f.w,h=i%2?.654:1.072
    f.box(x,y-h/2,.035,f.w*.147,h,.028,i%2?'#c6bb99':'#e4ddca',0,.078*Math.sign(x),.094)
    for(const k of sides)f.box(x+k*f.w*.054,y,.01,.026,.096,.048,oak)
  }
}

function schoolGrounds(g){
  // School play yard, vicarage kitchen plots and hedged paddock.
  parcel([[-14889,-3176],[-14849,-3171],[-14856,-3145],[-14882,-3145]],lawn)
  parcel([[-14870,-3173],[-14850,-3171],[-14856,-3146],[-14875,-3147]],gravel)
  boundary([[-14879,-3178],[-14877,-3154],[-14873,-3145]],1.08)
  boundary([[-14852,-3169],[-14866,-3172]],.83)
  fence([[-14874,-3174],[-14877,-3175]])
  gate(-14872,-3175,-14868,-3174,-1.24)
  kitchenGarden(-14883,-3164,-14879,-3165,5)
  kitchenGarden(-14891,-3162,-14885,-3163,4)
  path([[-14875,-3173],[-14875,-3151],[-14861,-3146]],1.11)
  const bench=run(-14871,-3147,-14868,-3147)
  for(const k of sides){
    bench.box(0,.465,k*.129,3,.089,.241,oak)
    bench.box(k*1.039,.183,0,.274,.527,.458,stone)
  }
  bench.obstacle(0,0,3,.51)
  for(const point of [[-14884,-3152,6],[-14887,-3158,5],[-14894,-3165,7],[-14880,-3173,6]])tree(g,...point)
  parcel([[-14895,-3224],[-14879,-3228],[-14883,-3191],[-14897,-3196]],pasture)
  parcel([[-14869,-3228],[-14808,-3240],[-14803,-3213],[-14842,-3183],[-14870,-3191]],pasture)
  hedge([[-14897,-3191],[-14881,-3188]])
  hedge([[-14869,-3186],[-14848,-3182],[-14836,-3183]],1.02)
  hedge([[-14868,-3227],[-14837,-3218],[-14809,-3214]],.9)
  path([[-14838,-3219],[-14813,-3212],[-14795,-3218],[-14773,-3237]],1.49,track)
  fence([[-14837,-3216],[-14821,-3192]])
  gate(-14834,-3184,-14830,-3186,1.16)
  for(const p of [[-14893,-3210,7],[-14863,-3221,8],[-14846,-3188,7],
    [-14830,-3215,7],[-14810,-3222,8],[-14784,-3229,6]])tree(g,...p)
}

function churchLane(g){
  // The southern edge carries an independent footpath all the way
  // from the corner of the manor to the guidepost below Newland.
  path([[-14754,-3217],[-14743,-3215],[-14717,-3240],[-14690,-3263],
    [-14651,-3305],[-14625,-3328],[-14585,-3361],[-14549,-3392]],1.21,track)
  path([[-14747,-3204],[-14719,-3199],[-14648,-3177],[-14572,-3151],[-14502,-3127]],1.43,track)
  path([[-14688,-3109],[-14666,-3082],[-14626,-3042],[-14569,-2998]],2.53,track)
  parcel([[-14738,-3212],[-14659,-3290],[-14505,-3360],[-14500,-3139],[-14625,-3173]],pasture)
  parcel([[-14741,-3197],[-14622,-3158],[-14505,-3119],[-14542,-2996],[-14667,-3092]],{colour:'#a2a155',height:.224})
  hedge([[-14738,-3216],[-14694,-3257],[-14658,-3294]],1.08)
  hedge([[-14651,-3301],[-14631,-3320],[-14588,-3355],[-14557,-3384]],.96)
  hedge([[-14742,-3199],[-14724,-3168],[-14704,-3136],[-14688,-3116]],1.22)
  hedge([[-14680,-3091],[-14706,-3058],[-14761,-3015],[-14834,-2960]])
  hedge([[-14676,-3094],[-14635,-3054],[-14594,-3020]],1.05)
  gate(-14684,-3112,-14682,-3108,-.87)
  // Short banks and fencing around the old fish pond.
  fence([[-14771,-3237],[-14767,-3228],[-14757,-3223]])
  hedge([[-14763,-3248],[-14747,-3252],[-14732,-3268]],.85)
  fence([[-14717,-3289],[-14713,-3279],[-14709,-3276]])
  path([[-14746,-3225],[-14761,-3231],[-14764,-3244]],1.44,track)
  path([[-14725,-3302],[-14736,-3300],[-14753,-3291],[-14776,-3273]],1.47,track)
  // The hatched linear shed lies between the channel and the pond.
  barn([-14767,-3271,-14757,-3278],3.14,2.32,1.49,slate)
  barn([-14756,-3279,-14751,-3283],3.54,2.68,1.47)
  fence([[-14762,-3280],[-14752,-3287]])
  for(const [a,b,h] of [[-14745,-3248,7],[-14736,-3260,6],[-14712,-3288,7],
    [-14674,-3294,9],[-14649,-3319,7],[-14717,-3235,7],[-14670,-3280,8],
    [-14616,-3335,7],[-14570,-3368,7],[-14704,-3130,7],[-14678,-3102,6],
    [-14661,-3074,7],[-14715,-3056,9],[-14780,-3003,9]])tree(g,a,b,h)
}

// OS marks Filter Bed and Sewage Works, Witney R.D.C., plot 168a.
// The revision date relative to 1914 is uncertain. Only the mapped
// open rectangles are represented, without later plant or buildings.
function filterPlot(g){
  parcel([[-14755,-3355],[-14670,-3429],[-14639,-3411],[-14673,-3368],[-14728,-3320]],pasture)
  path([[-14668,-3430],[-14649,-3407],[-14666,-3368]],1.75,track)
  hedge([[-14754,-3356],[-14703,-3401],[-14672,-3428]],.99)
  fence([[-14668,-3429],[-14639,-3460],[-14613,-3482]])
  fence([[-14669,-3426],[-14643,-3410],[-14661,-3369]])
  for(const [a,b,A,B,d] of [[-14673,-3398,-14666,-3403,5.27],
    [-14676,-3408,-14671,-3412,2.92],[-14667,-3414,-14663,-3417,2.51],
    [-14668,-3407,-14662,-3412,2.64],[-14678,-3395,-14672,-3385,4.36]]){
    const f=run(a,b,A,B)
    parcel([f.point(-f.w/2,0),f.point(f.w/2,0),f.point(f.w/2,-d),f.point(-f.w/2,-d)],{colour:'#665e51',height:0,priority:10})
    for(const k of sides){
      f.box(0,-.227,(k-1)*d/2,f.w+.18,.936,.196,stone)
      f.box(k*f.w/2,-.227,-d/2,.196,.936,d,stone)
      f.obstacle(0,(k-1)*d/2,f.w+.18,.2)
      f.obstacle(k*f.w/2,-d/2,.2,d)
    }
  }
  hedge([[-14634,-3457],[-14620,-3468],[-14613,-3456]],1.03)
  path([[-14676,-3426],[-14629,-3462],[-14612,-3475]],1.45,track)
  for(const p of [[-14679,-3373,8],[-14649,-3397,6],[-14647,-3408,7],[-14683,-3412,8],
    [-14741,-3362,8],[-14717,-3390,8],[-14700,-3384,7]])tree(g,...p)
}

function cottageYards(g){
  // Cottages in 169, with short cross wings backing onto the brook.
  houseReturn([-14599.94,-3370.45,-14596.89,-3373.36],1.83)
  houseReturn([-14580.53,-3385.68,-14577.63,-3388.44],2.37)
  barn([-14552.36,-3414.89,-14557.27,-3418.42],2.69,2.49,1.31,slate)
  barn([-14566,-3428,-14572,-3433],3.23,2.44,1.59)
  barn([-14587,-3428,-14582,-3424],3.48,2.61,1.63,slate)
  barn([-14610,-3451,-14605,-3446],3.71,2.73,1.84)
  barn([-14615,-3473,-14609,-3467],4.04,2.52,1.72)
  barn([-14515,-3413,-14510,-3411],3.65,2.42,1.47)
  barn([-14526,-3452,-14522,-3457],3.28,2.59,1.47)
  parcel([[-14648,-3361],[-14631,-3362],[-14617,-3355],[-14633,-3338]],gravel)
  parcel([[-14581,-3453],[-14561,-3436],[-14575,-3418],[-14594,-3431]],gravel)
  parcel([[-14610,-3464],[-14596,-3472],[-14580,-3456],[-14597,-3447]],clay)
  boundary([[-14630,-3343],[-14641,-3352]],1.15)
  boundary([[-14621,-3347],[-14631,-3356]],.91)
  boundary([[-14616,-3351],[-14623,-3359]],1.12)
  boundary([[-14606,-3366],[-14609,-3369]],.88)
  fence([[-14604,-3369],[-14606,-3374]])
  fence([[-14596,-3380],[-14599,-3383]])
  boundary([[-14572,-3401],[-14576,-3409],[-14571,-3416]],1.03)
  boundary([[-14565,-3398],[-14571,-3404]],.76)
  fence([[-14564,-3412],[-14556,-3406]])
  boundary([[-14589,-3436],[-14596,-3443],[-14604,-3449]])
  boundary([[-14586,-3434],[-14580,-3429],[-14570,-3423],[-14560,-3425]])
  boundary([[-14562,-3428],[-14554,-3420]])
  boundary([[-14542,-3436],[-14538,-3443]])
  boundary([[-14517,-3443],[-14508,-3454]])
  kitchenGarden(-14622,-3349,-14618,-3353,3)
  kitchenGarden(-14615,-3368,-14610,-3372,2)
  kitchenGarden(-14588,-3384,-14585,-3387,2)
  kitchenGarden(-14544,-3459,-14535,-3451,4)
  kitchenGarden(-14521,-3447,-14515,-3442,4)
  washing(-14641,-3352,-14636,-3347)
  washing(-14559,-3414,-14554,-3411)
  washing(-14508,-3409,-14504,-3416)
  path([[-14639,-3330],[-14633,-3339],[-14630,-3346],[-14639,-3354]],1.91)
  path([[-14615,-3346],[-14619,-3354],[-14612,-3362],[-14612,-3365]],1.37)
  path([[-14599,-3360],[-14601,-3367]],1.19)
  path([[-14558,-3396],[-14559,-3409],[-14568,-3415]],1.29)
  path([[-14566,-3456],[-14570,-3449],[-14578,-3439],[-14574,-3428]],2.57)
  // Griffin service yard. Retain an open delivery route between
  // the cottage gables and the back of the inn.
  const f=site(0,0,-14577,-3437,.628)
  for(const [x,z] of [[0,0],[.796,0],[.411,.712],[1.22,.723]]){
    f.cyl(x,.237,z,.376,.316,.486,oak,14)
    f.cyl(x,.721,z,.316,.376,.489,oak,14)
    for(const [y,r] of [[.093,.34],[.41,.39],[.562,.39],[.861,.34]])f.cyl(x,y,z,r,r,.046,iron,14)
  }
  f.obstacle(.608,.34,1.94,1.39)
  for(const p of [[-14633,-3344,5],[-14613,-3359,6],[-14593,-3381,5],[-14568,-3416,6],
    [-14593,-3439,6],[-14600,-3454,7],[-14514,-3454,7],[-14513,-3405,6]])tree(g,...p)
}

function houseReturn(ends,d){
  const f=run(...ends)
  masonry(f,0,1.475,-d/2,f.w,5.71,d,stone)
  f.block(0,-d/2,f.w,d)
  pitch(f,0,4.33,-d/2,f.w,d,1.91,slate,stone)
  for(const x of [-1.11,1.11])for(const y of [1.41,3.38]){
    f.box(x,y,.034,1.068,.994,.084,'#3e4848')
    f.box(x,y,.087,.069,1.04,.073,cap)
    f.box(x,y,.087,1.104,.051,.076,cap)
    f.box(x,y+.57,.041,1.39,.151,.16,oak)
    f.box(x,y-.551,.07,1.249,.12,.211,cap)
  }
}

export function coggesGardens(g){
  schoolGrounds(g)
  churchLane(g)
  filterPlot(g)
  cottageYards(g)
}
