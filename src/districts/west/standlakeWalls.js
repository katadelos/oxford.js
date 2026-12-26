import {retain} from '../../core/placement.js'
import {run,face,groundLevel,sides,iron} from '../../architecture/range.js'
import {path,oval,clay,gravel} from '../../landscape/cover.js'
import {rubble,dress,boards} from './standlakeFabric.js'
import {dryWall} from '../north/duckWalls.js'

// POX0200458, POX0157954 and POX0200398. Slabs on the high wall,
// exposed rubble on the folds. The short garden returns step with the
// property, long copings follow the bank. Individual joints inferred.
export function boundary(points,h=1.16){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.ceil(f.w/3.65),w=f.w/n
    f.obstacle(0,0,f.w,.423)
    let a=groundLevel(f,-f.w/2,0)
    for(let j=0;j<n;j++){
      const x=w*(j+.5)-f.w/2,b=groundLevel(f,x+w/2,0),y=(a+b)/2+h
      const slope=Math.atan2(b-a,w),span=Math.hypot(b-a,w)
      f.box(x,y-(h+.48)/2,0,span+.036,h+.48,.403,rubble,0,slope)
      f.box(x,y-.128,0,span+.04,.103,.441,rubble,0,slope)
      f.box(x,y+.038,0,span+.023,.13,.491,dress,0,slope)
      const m=Math.ceil(span/.86)
      for(let q=0;q<m;q++){
        const t=(q+.5)/m-.5
        f.box(x+t*w,y+.111+(b-a)*t,0,span/m-.014,.054,.454,q%3?dress:rubble,0,slope)
      }
      a=b
    }
  }
}

export function pier(a,b,h=1.53){
  const f=run(a-.25,b,a+.25,b)
  f.box(0,h/2-.18,0,.54,h+.36,.54,rubble)
  f.box(0,h-.12,0,.61,.102,.61,dress)
  f.box(0,h,0,.67,.144,.67,dress)
  f.box(0,h+.111,0,.493,.091,.493,dress)
  f.obstacle(0,0,.59,.59)
  return f
}

// Gate open against the inner cheek. Measured endpoints are post
// centres, the iron heel and diagonal rotate with the hanging stile.
export function gate(a,b,side=1,stone=false){
  const f=run(...a,...b),d=stone?.32:.14
  for(const k of sides){
    const x=k*f.w/2,h=groundLevel(f,x,0)
    if(stone)pier(...f.survey(x,0))
    else{
      f.box(x,h+.48,0,.221,1.87,.229,boards)
      f.box(x,h+1.41,0,.248,.117,.262,boards,0,.16)
      f.obstacle(x,0,.25,.25)
    }
  }
  const x=-f.w/2+d,len=f.w-2*d,g=face(f,x,side*len/2,-side*Math.PI/2)
  const a0=groundLevel(g,-len/2,0),a1=groundLevel(g,len/2,0)
  const slope=Math.atan2(a1-a0,len),y=(a0+a1)/2
  for(const u of [-.5,0,.5])g.box(u*len,y+.694+(a1-a0)*u,0,.085,1.11,.104,boards)
  for(const v of [.24,.425,.63,.89,1.18])g.box(0,y+v,0,len,.085,.064,'#827052',0,slope)
  g.beam(-len/2,a0+.245,.06,len/2,a1+1.16,.06,.08,boards)
  for(const v of [.24,1.18])g.box(-len/2+.13,a0+v,.085,.51,.082,.043,iron)
  g.obstacle(0,0,len,.152)
  return f
}

export function pump(a,b,yaw){
  const f=run(a-Math.cos(yaw),b-Math.sin(yaw),a+Math.cos(yaw),b+Math.sin(yaw))
  const green='#394739'
  f.box(0,-.09,0,1.07,.31,1.29,dress)
  for(const [y,r,R,h] of [[.21,.151,.211,.32],[.798,.115,.119,1.12],[1.3,.162,.155,.33],
    [1.48,.115,.196,.113],[1.56,.057,.119,.064]])f.cyl(0,y,0,r,R,h,green,10)
  f.ball(0,1.634,0,.053,.063,.053,iron)
  f.beam(0,1.1,.07,0,.99,.43,.094,green)
  f.cyl(0,.958,.43,.056,.054,.127,green,8)
  f.beam(0,1.31,0,.28,1.51,0,.047,iron)
  f.beam(.28,1.51,0,.66,.79,0,.049,iron)
  f.beam(.66,.79,0,.85,.69,0,.054,iron)
  for(const k of sides){
    f.box(.298*k,.171,.5,.09,.26,.58,rubble)
    f.box(0,.171,.5+k*.246,.54,.26,.09,dress)
  }
  f.box(0,.167,.5,.51,.06,.4,'#65716a')
  f.obstacle(0,.19,1.08,1.23)
  oval(a,b,1.96,1.58,yaw,gravel)
}

// One handpost beside a cross step. Keep the mapped footpath itself
// open at the side of the step, even when crossing the line diagonally.
function stile(a,b,c,d){
  const f=run(a,b,c,d)
  for(const k of sides){
    f.box(k*.56,.43,0,.13,1.4,.16,boards)
    f.obstacle(k*.56,0,.15,.18)
  }
  for(const y of [.44,.81,1.08])f.box(0,y,0,1.21,.079,.08,boards)
  f.box(-.41,.69,0,.11,1.97,.12,boards)
  f.box(0,.394,0,.284,.101,1.39,'#927755')
  for(const k of sides)f.box(0,.099,.48*k,.136,.612,.13,boards)
  f.obstacle(0,0,1.16,.27)
  oval(...f.point(0,0),1.81,1.19,-f.yaw,clay)
}

export function fieldEntries(){
  // Fence intersections on the OS. Exact gate openings and hands
  // inferred. Keep the hedge ends clear of the shafts of a turning cart.
  for(const [road,a,b,k] of [
    [[-12345,2220],[-12338.34,2220.03],[-12339.66,2223.97],-1],
    [[-12504.63,2631.8],[-12498.39,2632.16],[-12499.99,2636],-1],
    [[-11760.85,2729.39],[-11766.8,2727.48],[-11764.28,2724.16],-1],
    [[-11341.46,4028.54],[-11338.76,4022.9],[-11335.82,4025.84],-1]
  ]){
    const f=gate(a,b,k)
    path([road,f.survey(0,0),f.survey(0,k*3.3)],3.5,clay)
    for(const x of [-.78,.78])path([f.survey(x,-k*3.1),f.survey(x,k*7.5)],.44,
      {colour:'#93805c',height:0,priority:17})
  }
  stile(-12694,2858,-12694,2860)
  stile(-11789,3374,-11791,3373)
  stile(-10739,3614,-10741,3614)
}

export function brightWalls(){
  dryWall([[-12659,2860],[-12638,2863],[-12622,2866]],1.05)
  boundary([[-12662,2851],[-12658,2840],[-12635,2845]],1.04)
  boundary([[-12616,2867],[-12603,2869],[-12602,2865]],1.12)
  boundary([[-12638,2869],[-12630,2882],[-12617.8,2886],[-12614,2890],[-12606,2892]],1.13)
  boundary([[-12606.8,2906],[-12612,2921],[-12616,2933]],.97)
  gate([-12606,2892],[-12606.4,2896.7],1,true)
  boundary([[-12606.4,2896.7],[-12606.8,2906]],1.15)
  // Pump sites P on plot 247 and at the farmyard east of the chapel.
  // The court pump is a local choice, away from the GP and bench mark.
  pump(-12529.1,2837.9,1.31)
  pump(-12300.6,3023,.4)
  pump(-12613.88,2891.65,.29)
  boundary([[-12593,2874],[-12586,2877],[-12582,2866]],1.08)
  boundary([[-12587.5,2898],[-12592,2893],[-12594,2886],[-12592,2879]],.97)
  boundary([[-12508,2918],[-12502,2920],[-12499,2921]],1)
  boundary([[-12467,2937],[-12461,2939],[-12458,2931]],1.16)
  boundary([[-12454,2943],[-12448,2931],[-12438,2919]],.97)
  dryWall([[-12426,2955],[-12417,2943],[-12402,2954]],1.22)
  boundary([[-12381,2996],[-12363,3015],[-12347,2999]],1.14)
  boundary([[-12348,3030],[-12338,3019]],.89)
  boundary([[-12335,3046],[-12315,3025]],1.22)
  boundary([[-12329,3058],[-12318,3076]],.89)
  boundary([[-12326,3088],[-12335,3073],[-12348,3054]],1)
  boundary([[-12322,3101],[-12340,3112]],1.27)
  boundary([[-12638,2995],[-12649,3016],[-12656,3012]],1.22)
  dryWall([[-12673,3058],[-12688,3076],[-12703,3064]],1.12)
  boundary([[-12669,3073],[-12663,3064],[-12649,3073]],1.14)
  boundary([[-12683,3093],[-12693,3104],[-12684,3113]],.93)
  gate([-12663,3110],[-12667,3113],-1)
}

export function highWalls(){
  // POX0200458, wet ruts outside the Manor. Stone posts and a single
  // gas lantern at the drive. The low iron fence returns to both jambs.
  const lamp=pier(-11298.69,3410.99,2.26)
  pier(-11296.12,3408.62,2.26)
  lamp.cyl(0,2.598,0,.054,.088,.46,iron,8)
  lamp.cyl(0,3.01,0,.231,.16,.46,'#e4dfc4',4)
  lamp.cyl(0,3.32,0,.04,.31,.18,iron,4)
  for(const k of sides)lamp.beam(k*.15,2.78,0,k*.23,3.24,0,.034,iron)
  for(const [a,b] of [[[-11298.69,3410.99],[-11306.76,3418.42]],[[-11308.09,3419.64],[-11317.08,3427.92]]]){
    boundary([a,b],.41)
    const f=retain(run(...a,...b),'manor-iron'),n=Math.ceil(f.w/.162)
    for(const y of [.62,1.31])f.box(0,y,0,f.w,.041,.048,iron)
    for(let j=0;j<=n;j++)f.box(f.w*(j/n-.5),.96,0,.031,1,.032,iron)
  }
  boundary([[-11317.08,3427.92],[-11327,3441],[-11340,3452]],1.76)
  boundary([[-11296.12,3408.62],[-11280,3398],[-11270,3389]],1.34)
  boundary([[-11262,3378],[-11269,3385],[-11259,3395]],1.32)
  dryWall([[-11228,3331],[-11240,3343],[-11251,3354]],1.06)
  boundary([[-11229,3332],[-11223,3337],[-11218,3342]],1.18)
  boundary([[-11207,3318],[-11198,3325]],1.23)
  boundary([[-11186,3298],[-11180,3291],[-11174,3295]],.87)
  boundary([[-11162,3266],[-11154,3256],[-11144,3263]],1.02)
  boundary([[-11246,3331],[-11255,3341],[-11268,3328]],1.13)
  boundary([[-11295,3370],[-11301,3377],[-11317,3362]],1.15)
  boundary([[-11361,3451],[-11370,3460],[-11391,3481]],1.18)
  boundary([[-11431,3547],[-11414,3530],[-11388,3502]],1.04)
  boundary([[-11466,3561],[-11448,3544],[-11457,3535]],.96)
  dryWall([[-11528,3610],[-11544,3586],[-11519,3562]],.98)
  boundary([[-11555,3650],[-11542,3639],[-11533,3651]],1.19)
  boundary([[-11502,3612],[-11498,3609],[-11491,3603]],1.49)
  boundary([[-11689,3754],[-11678,3769],[-11671,3762]],1.07)
  for(const [a,b] of [[-11254,3398],[-11337,3377],[-11551,3669],[-11431,3570]])pump(a,b,-.71)
}
