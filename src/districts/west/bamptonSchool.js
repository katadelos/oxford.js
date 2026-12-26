import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {face,run,pi,slate,sides,gradedSill,trim,iron} from '../../architecture/range.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {registerWindow} from '../../architecture/windows/registers.js'
import {cuspedHead} from '../../architecture/gothic/traceryLayout.js'
import {wallOpening,openingContour} from '../../architecture/masonry/deepOpening.js'
import {retain} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {parcel,gravel,path} from '../../landscape/cover.js'
import {boundary} from '../east/oldHeadingtonFabric.js'
import {rubble,honey,ashlar,tile,atticRoof,cottages,yard} from './bamptonFabric.js'

// William Wilkinson, 1863. NHLE 1246856 distinguishes the east
// porches from the three western gables in BCA 2022.3660 (1988-92).
// OS 1899 BCA 2022.3831/2. Keep both later C19 infills. Bay widths,
// cusping profile and the two levels of projecting weatherings inferred.
function classroom(f,n,head){
  const grid={columns:[.5],rows:[.333,.667],gauge:.021}
  const contour=({x,width:w,sill,head,rise})=>[[x-w/2,sill],
    ...cuspedHead(x,head-rise,w/2,rise),[x+w/2,sill]]
  registerWindow(f,{id:'schoolroom',width:n*.822,base:1.12,groups:[n],range:380,
    profiles:{rebate:[[.012,.052,'pale'],[.024,-.023,'bed']],surround:[[-.154,-.04],[-.154,.041],[-.109,.082],[-.042,.082],[-.021,.036]]},
    glass:'#627377',rows:[{head:2.66,grid},{head,rise:.366,contour,grid:{...grid,rows:head<3.8?[.4]:[.29,.58]}}]})
}

function porch(f,north){
  const sill=gradedSill(f,0,1.47,.09)
  const cut=(w,h)=>openingContour({width:w,sill,head:sill+h,rise:.52,pointed:true})
  f.door({id:'school-door',sill,width:1.44,height:2.54,paint:'#674735',kind:'boarded',z:-.112})
  wallOpening(face(f,0,.148),{width:1.94,base:sill,top:sill+2.81,depth:.217,
    layers:[{depth:0,cut:cut(1.61,2.62)},{depth:.065,cut:cut(1.39,2.48)},{depth:.217,cut:cut(1.39,2.48)}]})
  const strap=retain(f,'school-hinges')
  for(const y of [.48,1.76]){
    strap.box(-.199,sill+y,-.069,.929,.076,.043,iron)
    for(const k of sides)strap.beam(-.186,sill+y,-.062,.073,sill+y+k*.164,-.062,.053,iron)
  }
  f.box(0,sill-.157,.123,1.89,.284,.65,trim)
  if(north)f.box(0,3.28,.054,1.36,.664,.157,ashlar)
  for(const k of sides){
    const x=k*(f.w/2-.226)
    f.box(x,1.064,.274,.45,3.42,.55,honey)
    f.box(x,.944,.424,.465,1.91,.47,honey)
    for(const [y,z] of [[1.92,.455],[2.84,.271]])f.box(x,y,z,.516,.16,.657,trim,0,0,.31)
  }
}

function rooms(){
  const f=run(-19673.18,3395.6,-19677.65,3375.3),depth=14.9,h=4.18
  const model=building(f,{id:'bampton/school/national',period:1905,width:f.w,depth,eaves:h,wall:rubble,
    source:'OS 1899 BCA 2022.3831/2, NHLE 1246856, west gables BCA 2022.3660',
    inferred:'Roof heights, porch details and interior valley.'})
  f.block(0,-depth/2,f.w,depth)
  f.box(0,h/2-.56,-depth/2,f.w-.32,h+1.12,depth,rubble)
  const wings=[]
  // Parallel ridges run north-south. Return both pairs of cut end
  // gables to the middle valley before intersecting the classroom roofs.
  for(const i of [0,1]){
    const z=-(i+.5)*depth/2,rise=i?3.07:3.36
    wings.push({width:f.w+.081,depth:depth/2,y:h,z,rise})
    for(const k of sides){
      const side=face(f,k*f.w/2,z,k*pi/2)
      gableFace(side,{width:depth/2,base:-1.12,eaves:h,rise,wall:rubble})
      const e=model.elevation((k<0?'south-':'north-')+i,side,{width:depth/2,base:-1.12,top:h+rise})
      if(k===1||!i)classroom(e,i?3:4,4.43)
      for(const j of sides)e.beam(j*depth/4,h+.07,.054,0,h+rise+.06,.054,.161,trim)
    }
  }
  const gable=(side,x,width,out,eaves,rise,id,n)=>{
    const z=side>0?out:-depth-out
    const p=face(f,x,z,side>0?0:pi)
    p.block(0,-out/2,width,out)
    p.box(0,eaves/2-.51,-(out+.16)/2,width,eaves+1.02,out-.16,rubble)
    gableFace(p,{width,base:-1,eaves,rise,wall:rubble})
    const g=model.elevation(id,p,{width,base:-1,top:eaves+rise})
    for(const k of sides)g.beam(k*width/2,eaves+.071,.059,0,eaves+rise+.084,.059,.178,trim)
    const run=out+depth/4+.06
    wings.push({x,z:z+side*(.06-run/2),width:run,depth:width,y:eaves,rise,yaw:pi/2})
    if(n)classroom(g,n,n===2?3.62:eaves+.09)
    else porch(g,id==='north-porch')
    return g
  }
  gable(1,-8.92,2.91,3.49,3.33,1.64,'south-porch',0)
  gable(1,-4.24,6.45,3.41,h,3.32,'cross-wing',4)
  gable(1,1.06,3.99,.85,3.94,2.21,'small-room',2)
  gable(1,5.11,4.11,.85,3.94,2.21,'middle-room',3)
  gable(1,8.82,3.18,2.39,3.65,1.98,'north-porch',0)
  gable(-1,-6.98,6.52,2.93,h,3.29,'west-south',4)
  gable(-1,-.54,5.61,1.03,3.83,2.72,'west-centre',4)
  gable(-1,6.13,5.49,3.95,3.84,2.91,'west-north',2)
  const stack=face(f,2.48,-depth-1.21)
  stack.block(0,0,1.12,.87)
  for(const [y,w,d,t] of [[1.29,1.12,.87,4.57],[4.49,.85,.72,2.1],[6.68,.61,.56,2.52]])
    stack.box(0,y,0,w,t,d,honey)
  for(const [y,w] of [[3.51,1.16],[5.51,.928],[7.93,.842]])stack.box(0,y,0,w,.213,w,ashlar)
  f.box(2.91,1.16,1.37,2.05,3.19,1.12,honey)
  f.block(2.91,1.37,2.05,1.12)
  f.box(2.91,2.82,1.37,2.24,.184,1.31,slate)
  f.box(-f.w/2-1.29,1.17,-10.61,2.72,3.39,5.87,honey)
  f.block(-f.w/2-1.29,-10.61,2.72,5.87)
  f.box(-f.w/2-1.29,2.91,-10.61,2.84,.182,6.14,slate)
  roofPlanes(f,{wings,colour:slate,thickness:.104})
}

export function nationalSchool(s){
  // The little yards on the outer curve and the narrow passage to
  // the market are separated by a long outbuilding (1899, 2022.3831).
  cottages('lane/west-head',[-19676.7,3286.9,-19686.55,3272],5.44,4.77,3.05,[7.84,-9.86],rubble,tile)
  cottages('lane/sandford',[-19665.4,3305.4,-19676.7,3286.9],9.18,6.41,3.24,[10,11.7],ashlar,slate,
    {hip:3.83,blind:[0,1],stacks:[-8.42,1,8.37]})
  yard('lane/sandford-north',[-19686,3306,-19684,3299],10.24,3.44,2.13,[0])
  yard('lane/sandford-yard',[-19691,3316,-19674,3313],5.41,3.41,2.21,[0,-6.43])
  boundary([[-19689,3306],[-19691,3326],[-19674,3322]],1.5)
  cottages('lane/west-middle',[-19658.61,3327,-19665,3307.1],6.06,5.18,2.96,[-6.37,7.6,-6.97],rubble,tile,
    {previous:[-19655,3347.7],stacks:[-8,1.73,8]})
  cottages('lane/west-row',[-19655,3347.7,-19658.61,3327],8.17,5.27,3.05,[5.46,-8.08,7.6],rubble,tile,
    {next:[-19665,3307.1],sash:true})
  cottages('lane/west-foot',[-19651.3,3369.4,-19655,3347.7],4.11,4.95,2.82,[8,-5.69,8.01],honey,tile,
    {roof:atticRoof([-6.38,6.26]),stacks:[-9.61,1.91,9.33]})
  cottages('lane/east-head',[-19664.1,3288,-19658.6,3296],7.32,4.99,2.87,[9.7],rubble,tile,{ends:[1]})
  cottages('lane/east',[-19657,3305,-19653,3314.8],7.79,5.19,3.17,[10],honey,slate)
  cottages('lane/east-foot',[-19650.5,3317.4,-19647,3333],6.84,5.44,3.18,[8.14,-7.87],rubble,tile)
  yard('lane/east-back',[-19635,3299,-19631,3329],5.42,3.77,2.28,[6.71,-11.63,-4.12])
  yard('lane/east-stalls',[-19623,3299,-19619,3332],5.34,3.16,2.06,[-6.41,2.97,10.11])
  yard('lane/cart-house',[-19642,3334,-19640,3344],3.85)
  yard('lane/market-path',[-19630,3350,-19646,3354],4.61)
  rooms()
  parcel([[-19695,3377],[-19653,3367],[-19647,3394],[-19690,3404]],gravel)
  path([[-19662,3384],[-19649,3380],[-19644,3380]],2.51)
  boundary([[-19668,3370],[-19652,3366],[-19650,3378]],1.3)
  boundary([[-19649,3382],[-19648,3393],[-19682,3402]],1.46)
  tree(s,-19658.3,3374,9.35)
  tree(s,-19655,3390,10.43)
}
