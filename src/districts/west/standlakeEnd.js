import {run,groundLevel,iron,sides} from '../../architecture/range.js'
import {cottage,shed,carts,rubble,dress,red,straw,stoneSlates,boards,washed} from './standlakeFabric.js'
import {parcel,path,oval,clay,lawn} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {site} from '../../core/site.js'

// Walls internal to the church, school, mill and folds. Follow grade at
// each end of every short lift, resetting the course round the bend.
export function yardWall(points,height=1.16){
  for(let j=1;j<points.length;j++){
    const f=run(...points[j-1],...points[j]),n=Math.ceil(f.w/6.4),w=f.w/n
    let level=groundLevel(f,-f.w/2,0)
    for(let i=0;i<n;i++){
      const x=w*(i+.5)-f.w/2,end=groundLevel(f,x+w/2,0)
      const a=Math.atan2(end-level,w),length=Math.hypot(w,end-level),y=(end+level)/2
      f.box(x,y+height/2-.395,0,length+.053,height+.79,.393,rubble,0,a)
      f.box(x,y+height-.103,0,length+.016,.116,.419,dress,0,a)
      for(const k of sides)f.box(x,y+height+.016,.117*k,length+.023,.118,.268,'#a79b83',0,a,.386*k)
      level=end
    }
    f.obstacle(0,0,f.w,.397)
  }
}

export function posts(a,b,h=1.38){
  for(const [x,z] of [a,b]){
    const f=site(0,0,x,z,Math.atan2(b[1]-a[1],b[0]-a[0]))
    f.box(0,h/2-.248,0,.417,h+.496,.417,rubble)
    f.box(0,h,0,.513,.13,.512,dress)
    f.cyl(0,h+.155,0,.121,.349,.18,dress,4,0,0,Math.PI/4)
    f.obstacle(0,0,.456,.456)
    f.box(0,h*.36,.222,.099,.227,.065,iron)
  }
  oval((a[0]+b[0])/2,(a[1]+b[1])/2,2.34,1.67,0,clay)
}

// W marks a well in each of the narrow gardens on the diagonal lane.
// Heads are local reconstructions. No unsupported house names on gates.
export function well(a,b){
  const f=site(0,0,a,b,-.47)
  f.cyl(0,.121,0,.528,.534,1.057,rubble,12)
  f.cyl(0,.671,0,.603,.603,.149,dress,12)
  f.cyl(0,.753,0,.418,.418,.023,'#4e4335',12)
  for(const k of sides)f.box(k*.486,1.073,0,.124,.947,.128,boards)
  f.cyl(0,1.348,0,.111,.111,1.32,boards,10,Math.PI/2)
  f.box(.704,1.239,0,.059,.301,.063,iron)
  f.obstacle(0,0,1.247,1.161)
  oval(a,b,1.559,1.263,0,clay)
}

function garden(a,b,A,B,d){
  const f=run(a,b,A,B),n=Math.floor((f.w-1.5)/1.709)
  const ends=(x,z)=>f.survey(x,z)
  parcel([ends(-f.w/2,0),ends(f.w/2,0),ends(f.w/2,d),ends(-f.w/2,d)],lawn)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*1.709
    path([ends(x,.876),ends(x,d-1.371)],1.253,{colour:'#816647',height:0,priority:4})
    if(i%3!==2)path([ends(x,1.168),ends(x,d-1.599)],.72,{colour:'#64703f',height:.242,priority:5})
  }
}

export function churchPlots(s,prefix){
  // OS 25-inch Church End 190, 193, 164, 163, 162. POX0200477
  // (1910) shows a rendered cottage with gabled porch and close stone
  // slating. Its assignment to this first group by the church is tentative.
  const f=cottage(prefix+'church-cottage',[-11215.8,2877.32,-11229.8,2869.46],7.42,5.04,2.812,washed)
  const x=0
  for(const k of sides){
    f.box(x+k*.844,1.077,1.003,.118,2.417,.125,boards)
    f.box(x+k*.461,2.758,.682,1.329,.162,1.782,stoneSlates,0,-k*.716)
    f.beam(x+k*.766,2.364,1.529,x,3.149,1.529,.096,washed)
  }
  shed(prefix+'church-shed',[-11215,2878,-11206.8,2885.6],4.142)
  carts(prefix+'church-lodge',[-11233,2901,-11221,2909],4.981,3.152)
  shed(prefix+'church-barn',[-11239,2932,-11222,2916],4.277,3.853)
  shed(prefix+'church-byre',[-11189,2911,-11197,2899],4.519)
  yardWall([[-11229,2878],[-11240,2899],[-11233,2901]],.991)
  yardWall([[-11221,2909],[-11212,2899],[-11202,2887]],1.296)
  path([[-11200,2880],[-11205,2887],[-11220,2905],[-11226,2914]],3.67,clay)
  posts([-11206.8,2885.6],[-11202,2887])
  parcel([[-11206,2886],[-11225,2899],[-11231,2887],[-11227,2878]],clay)
  garden(-11234,2898,-11228,2886,5.964)

  cottage(prefix+'upper-fold',[-11171.89,2969.1,-11175.91,2957.32],6.302,4.677,2.976)
  carts(prefix+'fold-cart',[-11168,2984,-11172,2971],3.458,2.991)
  shed(prefix+'north-stable',[-11191,2979,-11181,2975],4.479)
  cottage(prefix+'lower-fold',[-11192,2994,-11175,2999],5.217,4.48,2.277,washed,2)
  shed(prefix+'fold-yard',[-11170,2998,-11162.5,3000],3.592)
  parcel([[-11192,2982],[-11177,2975],[-11167,2987],[-11165,2994],[-11194,2988]],clay)
  yardWall([[-11182,2956],[-11174,2956],[-11164,2986]],.869)
  yardWall([[-11162,2991],[-11162.5,3000],[-11166,3016]],1.024)
  posts([-11164,2986],[-11162,2991])
  path([[-11157,2987],[-11164,2989],[-11180,2986]],3.17,clay)
  cottage(prefix+'rectory-row',[-11155.5,3026,-11156.4,3046],5.256,4.713,2.427,rubble,3)
  cottage(prefix+'yard-pair',[-11166,3059,-11175,3071],5.504,4.739,2.327,rubble,2)
  shed(prefix+'yard-stable',[-11208,3070,-11196,3053],4.127)
  carts(prefix+'yard-store',[-11193.4,3060,-11186.4,3064],3.926,2.6)
  cottage(prefix+'well-east',[-11187,3084,-11181,3077],5.306,3.719,2.509,rubble,1,straw)
  cottage(prefix+'well-west',[-11187.54,3111.2,-11196.39,3106.98],5.512,4.291,2.318,washed)
  cottage(prefix+'well-green',[-11174,3125,-11185,3118],5.65,4.72,2.18)
  cottage(prefix+'bank-row',[-11147.4,3115,-11139.6,3140],4.991,3.866,2.376,rubble,3,straw)
  cottage(prefix+'chapel-pair',[-11173,3139,-11154,3137],5.92,4.83,2.24,rubble,2)
  shed(prefix+'chapel-sheds',[-11174,3140,-11180,3154],3.822)
  shed(prefix+'chapel-backs',[-11184,3160,-11169,3163.7],3.841)
  cottage(prefix+'green-south',[-11147.77,3189.74,-11147.51,3176.76],5.527,4.104,2.633,rubble,2,straw)
  cottage(prefix+'green-brick',[-11148.62,3201.78,-11147.81,3190.67],6.108,5.347,2.417,red)
  for(const [a,b] of [[-11159,3069],[-11173,3087],[-11170,3111],[-11197,3071],[-11160,3145],[-11170,3194]])well(a,b)
  yardWall([[-11166,3050],[-11193,3035],[-11212,3059]],1.071)
  yardWall([[-11163,3059],[-11157,3072],[-11156,3097]],.919)
  yardWall([[-11158,3114],[-11153,3140],[-11148,3156]],.944)
  yardWall([[-11188,3116],[-11195,3137],[-11185,3145]],.78)
  path([[-11159,3057],[-11165,3055],[-11191,3060]],2.411)
  path([[-11153,3110],[-11161,3110],[-11180,3118]],1.466)
  garden(-11223,3119,-11202,3134,8.17)
  garden(-11193,3095,-11177,3106,5.96)
  garden(-11198,3074,-11206,3069,9.62)
  parcel([[-11134,3174],[-11121,3185],[-11133.5,3197]],lawn)
  for(const [a,b,h] of [[-11233,2967,11.5],[-11218,2978,10.604],[-11210,3013,9.8],
    [-11147,3029,11.866],[-11149,3055,9.624],[-11133,3088,9.672],
    [-11224,3134,10.812],[-11210,3152,9.57],[-11191,3155,8.436],
    [-11213,3095,11.2],[-11207,3080.5,10.57],[-11181,3044,7.11],[-11196,3047,6.79]])broadleaf(s,a,b,h)
}
