import {withSite} from '../../core/site.js'
import {run,face,stack,slate,oak,iron,sides,pi} from '../../architecture/range.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {treeSeed} from '../../landscape/v2/random.js'
import {path,parcel,lawn} from '../../landscape/cover.js'
import {house,shed,hovel,range,step,light} from '../north/fulbrookPlots.js'
import {stoneRoof,honey,wash,ashlar,blue} from '../north/burfordStone.js'
import {boundary,pier,gate,pump} from './standlakeWalls.js'
import {stGeorge,stPeter,stMatthew} from './burfordValeKencotChurches.js'

// 1913. NLS OS 25-inch mosaic, village groups and farm courts.
// The sheets disagree on the age of the outer plots. Keep the
// separate holdings around Langford green and Kencot's nursery.
const evidence='OS 25-inch SP2402–2506, Broadwell, Kencot and Langford'
const estimate='Heights, doors, lights, roof finishes and internal divisions inferred'
function home(id,line,d,h,r,down,up,opts){
  return house(id,line,d,h,r,down,up,{evidence,estimate,...opts})
}
function barn(id,line,d,h=3.18,r=1.96){
  shed(id,line,d,h,r,{evidence,estimate})
}
function fold(id,line,d){
  hovel(id,line,d,2.86,1.89,stoneRoof,evidence)
}

// Inferred species and heights. Tree symbols in enclosures 45, 28
// and 22 divide the open fruit ground from the street.
function stand(s,rows,species='orchard'){
  const stems=rows.map(([a,b,height])=>{
    s.block(a,b,.34,.34,false)
    return {a,b,height,width:height*(species==='orchard'?1.06:.74),species,seed:treeSeed(a,b)}
  })
  fieldTrees(s,stems,[],{worldSpace:false})
}

function kencot(s){
  stGeorge()
  home('kencot/rectory',[-25480,1587,-25464,1585],11.8,6.43,3.58,'sspss','sssss',
    {cover:slate,tint:honey,chimneys:[-6.96,6.96]})
  home('kencot/rectory-west',[-25514,1582,-25497,1583],8.51,5.14,3.07,'cdc-c','cccc')
  barn('kencot/rectory-stable',[-25479,1547,-25452,1546],5.23)
  fold('kencot/rectory-cart',[-25544,1537,-25526,1533],5.36)
  barn('kencot/rectory-fold',[-25536,1559,-25538,1544],5.1)
  path([[-25480,1595],[-25483,1588],[-25484,1549],[-25474,1550]],2.86)
  boundary([[-25465,1588],[-25427,1583],[-25424,1561]],1.29)
  boundary([[-25575,1580],[-25574,1562],[-25520,1563]],1.18)
  stand(s,[[-25486,1625,5.7],[-25458,1627,5.2],[-25436,1624,6.4],[-25497,1645,6.3],[-25479,1642,5.5],
    [-25457,1645,5.4],[-25434,1646,6.7],[-25503,1666,6.7],[-25481,1661,6.6],[-25459,1667,6.1],
    [-25436,1662,6.4],[-25446,1677,6.2],[-25471,1677,5.8],[-25498,1677,4.9]])
  boundary([[-25506,1644],[-25508,1679],[-25429,1680]],.97)
  home('kencot/glebe',[-25525,1680,-25524,1664],7.64,5.04,2.93,'ccdcc','cccc')
  home('kencot/opposite',[-25498,1704,-25498,1726],5.44,4.81,2.59,'cdcccd','cc-cc')
  home('kencot/close',[-25521,1714,-25522,1694],7.47,4.7,2.69,'cdccdc','cc-cc',{tint:wash})
  barn('kencot/close-fold',[-25544,1710,-25545,1689],6.58)
  barn('kencot/close-north',[-25560,1679,-25534,1680],4.63)
  barn('kencot/church-yard',[-25557,1738,-25571,1734],6.59)
  home('kencot/church-cottages',[-25526,1771,-25519,1736],5.87,4.67,2.69,'cdccdccdcc','cccccccc')
  boundary([[-25523,1731],[-25522,1719],[-25548,1721]],.89)
  boundary([[-25512,1782],[-25524,1784],[-25534,1792]],.78)
  boundary([[-25548,1796],[-25557,1802],[-25570,1813]],.97)
  // The pump stands well back in plot 37 behind the orchard.
  pump(-25624,1878,.27)
  home('kencot/east-yard',[-25488,1783,-25488,1813],5.3,4.53,2.61,'dcc-ccdc','-cc-ccc')
  fold('kencot/east-cart',[-25507,1768,-25489,1770],5.37)
  barn('kencot/east-range',[-25444,1779,-25485,1777],4.26,2.86,1.73)
  home('kencot/south-porch',[-25526,1818,-25539,1814],6.4,4.59,2.48,'cdc','ccc')
  stand(s,[[-25532,1827,6.1],[-25556,1818,5.2],[-25562,1808,6.4],[-25571,1822,5.9],
    [-25577,1834,6.3],[-25549,1830,5.86],[-25570,1853,6.4],[-25560,1841,6.2],[-25540,1846,5.1]])
  // NHLE 1200014. The lower service range turns into the yard. The
  // freestanding gate pier is far enough away to pass a loaded cart.
  home('kencot/manor',[-25522,1903,-25538,1885],9.03,6.1,3.81,'sspss','sssss',
    {evidence:evidence+', NHLE 1200014',tint:ashlar,chimneys:[-10.75,10.72],rear:false})
  home('kencot/manor-service',[-25524,1910,-25514,1921],6.03,4.96,2.83,'ccdc','cc-c',{rear:false})
  home('kencot/manor-west',[-25539,1917,-25529,1908],5.85,4.82,2.96,'mdm','mm')
  pier(-25521,1904,2.33)
  pier(-25517.37,1900.92,2.33)
  boundary([[-25516,1899],[-25506,1890],[-25509,1865]],1.46)
  home('kencot/nursery',[-25494,1879,-25470,1887],5.36,4.53,2.47,'dccc-dc','ccccc')
  // Hatching in 31. Two parallel glass ridges over a low plinth.
  const frame=run(-25490,1837,-25481,1836)
  frame.block(0,10,9,20)
  frame.box(0,-.02,10,9,.98,20,honey)
  for(const k of sides){
    const x=k*2.25
    frame.box(x,1.12,10,4.46,1.42,19.95,'#829598')
    for(const q of sides)frame.box(x+q*1.12,2.28,10,2.47,.083,20,'#9fb0ac',0,-q*.418)
    for(let i=0;i<=20;i++)for(const q of sides){
      frame.box(x+q*2.24,1.13,i,.07,1.43,.075,'#d9d6bc')
      frame.beam(x+q*2.24,1.81,i,x,2.8,i,.08,'#d9d6bc')
    }
  }
  home('kencot/the-turn',[-25538,1980,-25500,1942],6.44,4.65,2.79,'cdccdccdcdccdc','cccccc-ccc-cc')
  barn('kencot/manor-fold',[-25557,1966,-25532,1944],7.16,4.15,3.56)
  fold('kencot/manor-cart',[-25562,1963,-25582,1982],4.62)
  home('kencot/east-row',[-25454,1933,-25423,1906],6.32,4.48,2.71,'cdccdcdccdcc','cccccccccc')
  barn('kencot/east-byre',[-25425,1951,-25406,1936],5.61)
  home('kencot/institute',[-25497,1981,-25486,1990],8.14,4.02,3.37,'mmdm','',{cover:slate,rear:false})
  home('kencot/institute-south',[-25517,2013,-25503,2001],5.48,4.76,2.54,'dccc','ccc')
}

function broadwell(s){
  stPeter()
  home('broadwell/north',[-25665,2115,-25679,2104],5.82,4.66,2.81,'cdcdc','cc-c')
  barn('broadwell/north-barn',[-25659,2050,-25638,2066],6.12,3.85,2.86)
  fold('broadwell/north-cart',[-25672,2072,-25685,2086],4.5)
  home('broadwell/orchard',[-25697,2177,-25693,2152],6.36,4.37,2.85,'ccdccdc','cccccc')
  barn('broadwell/orchard-stable',[-25720,2147,-25705,2150],5.12)
  home('broadwell/bridge',[-25731,2231,-25717,2236],6.13,4.71,2.97,'cdc','cc')
  home('broadwell/bridge-east',[-25693,2258,-25672,2255],4.81,4.29,2.15,'cdccdc','cccc')
  barn('broadwell/east',[-25690,2289,-25671,2288],5)
  home('broadwell/church-end',[-25724,2311,-25735,2336],5.52,4.54,2.58,'cdcdccdc','cccccc')
  stand(s,[[-25719,2096,5.2],[-25727,2114,5.4],[-25715,2124,5.1],[-25737,2144,5.5],[-25721,2155,6.5],
    [-25729,2179,6.9],[-25747,2184,6],[-25880,2243,6.2],[-25854,2229,6.6],[-25826,2224,5.6],
    [-25844,2247,6.2],[-25821,2247,6],[-25810,2263,6.8],[-25833,2264,6.2],[-25803,2279,6.1]])
  home('broadwell/manor',[-25823,2316,-25810,2295],11.12,5.42,3.94,'mmdmm','mmmmm',{tint:honey})
  barn('broadwell/manor-barn',[-25864,2268,-25896,2229],6.55,4.47,3.18)
  fold('broadwell/manor-fold',[-25945,2230,-25916,2231],5.61)
  barn('broadwell/manor-west',[-25975,2231,-25949,2230],6.39)
  home('broadwell/manor-lodge',[-25874,2299,-25858,2308],5.52,4.06,2.83,'cdcc','ccc')
  home('broadwell/sheepwash',[-25887,2446,-25857,2461],7.04,4.52,3.09,'ccdc-dcc','cc-ccc')
  barn('broadwell/sheepwash-cart',[-25852,2460,-25839,2444],5.22)
  home('broadwell/cottage',[-25774,2376,-25789,2389],6.45,4.63,2.95,'cdcc','ccc')
  home('broadwell/farm',[-25721,2399,-25701,2406],8.44,5.41,3.54,'mmddm','mmmm')
  barn('broadwell/farm-north',[-25732,2371,-25721,2376],4.86)
  barn('broadwell/farm-west',[-25760,2403,-25737,2412],5.31)
  fold('broadwell/farm-east',[-25698,2420,-25700,2442],5.89)
  barn('broadwell/farm-south',[-25699,2446,-25716,2441],5.33)
  path([[-25769,2396],[-25753,2409],[-25729,2418],[-25718,2429]],3)
  boundary([[-25733,2378],[-25705,2389],[-25679,2398],[-25687,2424]],1.25)
  // Plot 73. Five Bells faces the school across the road. The lane
  // to the classroom leads straight past the pub's south gable.
  home('broadwell/five-bells',[-25775,2505,-25781,2521],8.44,5.17,3.18,'cdcc','cccc',{tint:honey})
  home('broadwell/five-bells-west',[-25815,2526,-25810,2513],6.58,4.79,2.77,'cdc','cc')
  home('broadwell/school',[-25833,2556,-25830,2546],9.37,3.67,3.79,'mdm','',{cover:slate,rear:false})
  home('broadwell/school-house',[-25841,2597,-25857,2593],6.54,4.51,2.91,'ccdc','ccc')
  home('broadwell/vicarage',[-25829,2628,-25838,2648],9.64,5.45,3.64,'sspss','sssss',{cover:slate})
  home('broadwell/the-well',[-25901,2785,-25894,2759],5.2,4.24,2.47,'cdccdc','cccc')
  home('broadwell/lower-pair',[-25935,2889,-25916,2869],6,4.56,2.94,'ccdcdc','cccc')
  home('broadwell/lower-farm',[-25973,2943,-25961,2950],7.32,5.34,2.95,'mdm','mmm')
  barn('broadwell/lower-byre',[-25959,2961,-25952,2945],5.51)
  fold('broadwell/lower-cart',[-25951,2947,-25913,2960],5.39)
  barn('broadwell/lower-south',[-25958,2984,-25984,2974],5.58)
  home('broadwell/the-rise',[-26064,3051,-26056,3040],5.91,4.17,2.44,'dcc','cc')
  path([[-25995,2950],[-25977,2960],[-25961,2965]],3.52)
}

// NHLE 1199644. Three bays, two and one, in one white front.
// Both doors are in the additions, flanking the original end stacks.
function bell(){
  const {front:f}=range('langford/bell',[-26101,3837,-26118,3817],6.77,4.84,2.87,
    {evidence:evidence+', NHLE 1199644',estimate,tint:wash,cover:slate})
  for(const [j,x] of [-11.21,-5.85,-2.03,1.65,7.12,11.11].entries()){
    const n=j>=1&&j<=3?2:3
    light(f,'up-'+j,x,4.02,n===2?1.15:1.61,1.11,'c',n)
    light(f,'room-'+j,x,1.51,j===2?1.22:1.65,1.28,'c',j===2?2:3)
  }
  for(const x of [-8.72,4.37]){
    step(f,'door-'+x,x,.98,blue)
    stack(f,x,7.54,-3.385,2,honey)
  }
  f.box(4.37,2.46,.42,1.74,.127,.984,slate,0,0,.21)
  for(const k of sides)f.beam(4.37+k*.69,1.94,.07,4.37+k*.69,2.35,.67,.093,oak)
}

function langford(s){
  stMatthew()
  bell()
  home('langford/chapel',[-26341,3656,-26338,3639],7.17,4.43,3.04,'mdmm','',{rear:false,cover:slate})
  home('langford/chapel-row',[-26332,3644,-26314,3648],5.41,4.41,2.52,'cdccdc','cccc')
  home('langford/crown',[-26289,3670,-26285,3651],6.53,4.74,2.98,'cdccc','cccc')
  home('langford/west-row',[-26362,3663,-26368,3680],5.29,4.43,2.8,'ccdc','cc-c')
  home('langford/green-north',[-26242,3708,-26255,3702],6.25,4.69,2.81,'dccd','ccc')
  home('langford/green-head',[-26229,3733,-26228,3716],7.37,4.59,2.66,'ccdc','ccc')
  home('langford/upper-fold',[-26236,3694,-26222,3701],5.44,4.72,3.17,'cdcc','ccc')
  barn('langford/upper-west',[-26238,3668,-26233,3651],5)
  barn('langford/upper-east',[-26223,3667,-26204,3669],5.27)
  fold('langford/cart',[-26230,3644,-26199,3656],5.51)
  home('langford/lane',[-26218,3707,-26201,3717],7.08,5.22,2.61,'ccdc','ccc')
  barn('langford/lane-stable',[-26201,3696,-26182,3702],5.71)
  home('langford/turn',[-26196,3726,-26181,3705],6.21,4.4,2.88,'cdccdc','cccc')
  home('langford/east',[-26144,3750,-26125,3723],5.57,4.81,2.5,'cdccdccd','cccccc')
  barn('langford/east-barn',[-26112,3702,-26136,3690],4.94)
  home('langford/vicarage',[-26099,3754,-26087,3767],8.68,5.71,3.74,'sspss','sssss',{tint:ashlar})
  home('langford/smithy',[-26149,3777,-26161,3771],6.19,3.5,2.91,'mddm','',{cover:slate})
  home('langford/post-office',[-26140,3774,-26151,3787],7.47,4.78,2.64,'dccc','ccc')
  home('langford/green-east',[-26184,3758,-26186,3783],7.3,4.92,3.16,'cdccdc','cccc')
  barn('langford/green-yard',[-26186,3785,-26197,3784],4.46)
  home('langford/green-west',[-26221,3780,-26212,3790],5.12,4.66,2.8,'dcc','ccc')
  home('langford/green-south',[-26230,3797,-26208,3808],5.39,4.38,2.96,'cdccdc','cc-cc')
  home('langford/methodist',[-26149,3801,-26136,3813],7.25,4.16,3.31,'mdm','',{cover:slate,rear:false})
  home('langford/school',[-26083,3801,-26094,3790],6.87,4.82,3.29,'mdmm','',{rear:false,cover:slate})
  home('langford/school-east',[-26085,3812,-26072,3801],7.41,4.59,3.19,'cdcc','ccc')
  home('langford/approach',[-26051,3866,-26047,3874],6.76,4.44,2.96,'cdc','cc')
  parcel([[-26235,3754],[-26217,3750],[-26211,3760],[-26214,3788],[-26232,3778]],lawn)
  stand(s,[[-26225,3762,9.7],[-26222,3773,10.8],[-26118,3756,11],[-26103,3738,10]],'elm')
  // Outside of the hook at the western end, then the farm and the
  // staggered cottages in the triangular plot below the chapel.
  home('langford/west-end',[-26413,3774,-26398,3759],6.48,4.46,2.74,'cdccdc','cccc')
  barn('langford/west-end-barn',[-26400,3740,-26391,3717],6.39)
  fold('langford/west-end-yard',[-26413,3742,-26398,3749],4.74)
  home('langford/bend',[-26384,3754,-26375,3737],5.54,4.39,2.56,'cdcc','ccc')
  home('langford/fold',[-26336,3735,-26317,3730],6.34,4.57,2.95,'ccdc','cccc')
  barn('langford/fold-byre',[-26326,3698,-26311,3698],4.9)
  home('langford/low-cottages',[-26452,3846,-26464,3858],6.56,4.43,2.56,'dccd','ccc')
  home('langford/west-farm',[-26411,3830,-26421,3838],7.31,4.74,2.91,'ccdc','ccc')
  // The cottage plots feather out at the sharp point of the green.
  // Leave open the two paths through to the Methodist chapel.
  boundary([[-26232,3751],[-26211,3749],[-26188,3751]],.8)
  boundary([[-26184,3752],[-26165,3757],[-26150,3764]],.84)
  boundary([[-26140,3768],[-26128,3777],[-26139,3785]],.95)
  boundary([[-26158,3806],[-26169,3811],[-26182,3810],[-26193,3809]],.91)
  boundary([[-26223,3784],[-26234,3775],[-26242,3757]],.81)
  boundary([[-26130,3795],[-26122,3790],[-26112,3800]],.88)
  boundary([[-26087,3806],[-26078,3818],[-26056,3837],[-26046,3824]],.96)
  boundary([[-26120,3844],[-26090,3861],[-26078,3882]],1.08)
  // Church Lane and both sides of the long descent to Station Road.
  home('langford/rectory-farm',[-26045,3996,-26064,4004],8.91,5.22,3.41,'mdmm','mmmm')
  barn('langford/rectory-long',[-26041,4004,-26034,4033],5.33,3.82,2.53)
  home('langford/rectory-west',[-26116,4006,-26124,3997],7.51,4.49,2.9,'cdc','ccc')
  barn('langford/rectory-stable',[-26125,3997,-26144,4012],5.55)
  home('langford/manor-farm',[-26040,4077,-26047,4062],8.56,5.39,3.03,'mmddm','mmmm')
  barn('langford/manor-south',[-26055,4084,-26071,4099],6.21,4.36,3.63)
  fold('langford/manor-west',[-26088,4050,-26062,4078],5.25)
  barn('langford/manor-yard',[-26068,4073,-26081,4085],4.9)
  home('langford/lower-farm',[-25979,4077,-25965,4095],7.11,4.89,3.47,'dcccc','cccc')
  fold('langford/lower-west',[-25955,4060,-25928,4043],5.41)
  barn('langford/lower-south',[-25918,4079,-25953,4100],6.54,4.08,3.34)
  barn('langford/manor-road',[-26009,4119,-26015,4093],5.01)
  boundary([[-26062,4011],[-26038,4051],[-26032,4055]],1.08)
  path([[-25989,4065],[-25968,4078],[-25940,4062]],3.14)
}

// NHLE 1053543. The overshot wheel is on the left gable. A launder
// from the higher mill head feeds the metal buckets above the axle.
// The fall, wheel diameter and number of buckets are reconstructed.
function mill(s){
  const {front:f,ends}=range('broadwell/mill',[-25336,4009,-25333,4001],5.96,5.53,2.91,
    {evidence:evidence+', NHLE 1053543',estimate})
  light(f,'pit',-3,.88,.64,.52,'c',1)
  light(f,'mill',2.11,1.44,1.43,1.17)
  for(let i=-2;i<=2;i++)f.box(2.11+i*.292,1.44,.091,.028,1.25,.028,iron)
  const top=step(f,'stable',-.87,1.17,oak,2.19)
  f.box(-.87,top+.157,.079,1.67,.283,.206,'#9c6041')
  f.box(-.87,top+.134,.131,.253,.347,.204,ashlar)
  light(f,'upper',1.97,4.12,1.48,1.21)
  stepAtLoft(f)
  light(ends[-1],'attic',0,6.04,.87,.81)
  ends[-1].box(1.44,4.74,.116,.87,.54,.22,ashlar)
  ends[-1].sign('HS 1827',1.44,4.74,.235,.68,.193,ashlar,oak)
  const wheel=face(f,-f.w/2-1,-2.98)
  const centre=1.32,radius=1.56
  const rim=(a,r)=>[centre+r*Math.cos(a),r*Math.sin(a)]
  for(let j=0;j<24;j++){
    const angle=j*pi/12,[y,z]=rim(angle,radius),[Y,Z]=rim(angle+pi/12,radius)
    for(const k of sides){
      wheel.beam(k*.68,y,z,k*.68,Y,Z,.108,oak)
      if(j%3===0)wheel.beam(k*.68,centre,0,k*.68,y,z,.144,oak)
    }
    wheel.box(0,y,z,1.39,.059,.39,'#4c4b44',0,0,angle+.38)
    const [u,v]=rim(angle+.105,radius-.094)
    wheel.box(0,u,v,1.39,.24,.053,'#5a5b53',0,0,angle-.06)
  }
  wheel.cyl(0,centre,0,.14,.14,3.31,iron,12,pi/2)
  wheel.box(-1.11,.24,0,.45,2.05,4.06,honey)
  wheel.box(-1.11,1.31,0,.51,.23,.58,iron)
  wheel.box(0,3.13,-3.04,1.36,.093,6.44,oak)
  for(const k of sides){
    wheel.box(k*.684,3.35,-3.04,.095,.48,6.44,oak)
    for(const z of [-2.24,-5.64])wheel.box(k*.68,1.17,z,.18,4.11,.183,oak)
  }
  wheel.obstacle(0,-2,2.91,8.65)
  home('broadwell/mill-house',[-25333,4001,-25327.5,3986.3],5.96,5.33,3.11,'sdsc','ssss',
    {evidence:evidence+', NHLE 1053543',chimneys:[-6.69,6.74],attic:[-3.91,4.34]})
  barn('broadwell/mill-store',[-25327.5,3986.3,-25320,3966.2],5.21,3.45,2.17)
  fold('broadwell/mill-yard',[-25338,3954,-25324,3946],4.52)
  boundary([[-25315,3968],[-25308,3974],[-25303,3987]],.95)
  boundary([[-25336,3949],[-25351,3969],[-25335,3987]],1.09)
  stand(s,[[-25314,4017,5.61],[-25305,4024,6.49],[-25310,4007,6.12],[-25311,3979,5.74]])
}
function stepAtLoft(f){
  f.door({id:'sack-hoist',x:-.87,width:1.24,height:1.96,sill:3.06,kind:'boarded',paint:oak})
  f.box(-.87,5.17,.64,.16,.19,1.69,oak)
  f.beam(-.87,5.06,1.39,-.87,4.49,.17,.108,oak)
  f.cyl(-.87,5.01,1.43,.15,.15,.085,iron,12,pi/2)
}

function farms(s){
  home('kencot/hill',[-26380,130,-26386,111],7.91,5.11,3.27,'mmdm','mmmm')
  barn('kencot/hill-barn',[-26426,112,-26402,108],7.23,4.17,3.33)
  barn('kencot/hill-west',[-26403,113,-26400,131],4.22)
  fold('kencot/hill-east',[-26394,92,-26388,118],5.41)
  gate([-26400,98],[-26395,96])
  home('kencot/hillview',[-25839,1465,-25823,1457],7,4.76,2.9,'ccdc','cccc')
  barn('kencot/hillview-byre',[-25797,1476,-25812,1446],6.66,3.51,2.7)
  stand(s,[[-25758,1471,5.2],[-25741,1459,6.2],[-25734,1479,6.1],[-25764,1490,5.11]])
  home('kencot/quarry',[-26563,2088,-26549,2077],6.42,4.72,2.68,'cdc','ccc')
  home('broadwell/coach-road',[-26213,3225,-26201,3206],6.12,4.48,2.52,'cdccdc','cccc')
  parcel([[-26132,3175],[-26102,3187],[-26129,3333],[-26198,3336],[-26210,3300]],lawn)
}

export function build(){
  withSite(null,(_,s)=>{
    kencot(s)
    broadwell(s)
    langford(s)
    mill(s)
    farms(s)
  })
}
