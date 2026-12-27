import {Color} from 'three'
import {face,iron,pi,sides,slate,stack,trim} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {crossGable} from '../../architecture/gable.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {boundary} from '../east/oldHeadingtonFabric.js'
import {gravel,lawn,parcel,path} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {hamOrchard} from '../../survey/bamptonCloses.js'
import {ashlar,rubble,honey,plot,light,entry,atticRoof,tile,umber,yard} from './bamptonFabric.js'

// SP 30969 03058. BCA 2022.3832 OS 1899 (329), NHLE 1053536.
// 2023.4864 BA80E7 and BAC569 are the two faces of the SAME blocked
// passage. The gable is west, the two little dormers are east. The
// C19 work rises behind the surviving curtain in 2025.8023 plates 1,3.
const source='BCA 2022.3832, 2023.4864 pp4,6 and 2025.8023 pp1,3. NHLE 1053536.'
const stone=new Color(rubble.tint),dress=new Color(ashlar.tint)

function blockedArch(f,x,west){
  const width=west?4.64:4.97
  const cut=off=>openingContour({width:width-off,sill:-.49,head:5.894-off/2,rise:1.776,pointed:true})
  const frame=face(f,x,.296)
  wallOpening(frame,{width:6.19,depth:.296,top:6.671,base:-.49,front:stone,lining:dress,
    layers:[{depth:0,cut:cut(0)},{depth:.061,cut:cut(.131)},
      {depth:.138,cut:cut(.131)},{depth:.221,cut:cut(west?.154:.302)},{depth:.296,cut:cut(west?.154:.302)}]})
  const order=gothicOrder(f)
  order.label(frame,{width:width+.196,spring:4.118,rise:1.899,drop:.128})
  light(f,'parlour',x,1.776,west?1.88:2.458,1.58,'square',west?3:4,4)
  light(f,'chamber',x,4.44,1.755,1.589,'square',3,4)
  order.label(f,{x,width:west?2.13:2.693,spring:2.681,drop:.275})
  order.finish()
  if(!west)return
  f.box(x,6.244,.311,.559,.109,.046,iron)
  for(const k of sides){
    const u=x+k*3.13
    f.box(u,2.334,.591,.927,5.68,1.224,honey)
    f.box(u,5.741,.392,.817,1.125,.788,honey)
    f.box(u,5.253,1.012,.967,.181,.732,ashlar,0,0,.54)
    f.box(u,6.38,.414,.879,.168,.872,trim,0,0,.2)
    f.obstacle(u,.59,.929,1.22)
  }
  const g=crossGable(f,'west-gable',{x,width:7.26,eaves:6.69,rise:3.78,z:.264,depth:5.84,wall:rubble,cover:tile})
  light(g,'leaded-attic',0,8.02,1.327,1.414,'casement',3,4)
}

function gatehouse(){
  const depth=10.46
  const {front:f,rear,ends}=plot('ham/gatehouse',[-20024.3,3447.2,-20031.9,3427.5],depth,6.69,3.88,
    rubble,tile,{source,ends:sides,roof:atticRoof([-4.482,4.01],[],1.297)})
  blockedArch(f,-3.74,false)
  blockedArch(rear,3.74,true)
  const order=gothicOrder(f)
  order.window(f,{id:'lodging',x:4.692,sill:3.39,width:1.497,height:2.764,rise:.909,
    design:{lights:[{rise:.504,cusps:3},{rise:.504,cusps:3}]},pitch:.154})
  order.label(f,{x:4.692,width:1.751,spring:5.245,rise:1.032})
  entry(f,'lodging-door',2.06,umber,1.166,2.3,0,'glazed')
  light(f,'kitchen',6.3,1.536,2.08,1.411,'square',3,3)
  for(const k of sides)light(ends[1],'north-'+k,k*1.148,4.641,.807,1.335,'sash',1,2)
  light(rear,'stair',-4.414,3.176,1.159,1.78,'square',2,3)
  stack(f,8.28,10.47,-depth/2,2,honey.tint)
  const u=-8.391,z=.431
  f.cyl(u,3.89,z,1.339,1.339,9.33,honey,8)
  f.obstacle(u,z,2.606,2.606)
  f.cyl(u,8.347,z,1.477,1.455,.261,ashlar,8)
  f.cyl(u,9.422,z,.047,1.44,1.948,slate,8)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    f.box(u+1.26*Math.sin(a),8.731,z+1.26*Math.cos(a),.641,.536,.282,ashlar,a)
  }
  for(const [a,y] of [[pi/8,5.19],[-pi/8,6.806]]){
    const g=face(f,u+1.25*Math.sin(a),z+1.25*Math.cos(a),a)
    g.box(0,y,0,.207,1.041,.048,iron)
    g.ball(0,y+.539,0,.118,.169,.055,iron)
    order.label(g,{width:.341,spring:y+.46,rise:.286,stops:false})
  }
  const vane=retain(f,'ham-vane')
  vane.cyl(u,10.762,z,.028,.04,1.116,iron,8)
  vane.box(u+.268,11.061,z,.543,.226,.036,iron)
  // Set out the curtain return from the same axis. Its two cross
  // loops sit in the merlons, above the roofs of the south garden.
  const side=-f.w/2
  const wing=plot('ham/south',[...f.survey(side-8.33,-depth),...f.survey(side-8.33,.09)],
    8.33,6.29,3.67,honey,tile,{source,ends:sides})
  const south=wing.front,west=wing.ends[-1]
  south.bay({id:'garden',x:-2.369,width:3.763,frontWidth:2.166,projection:1.333,lights:3,
    y:1.749,height:1.968,base:-.35,top:2.983,surround:ashlar,trim})
  south.obstacle(-2.369,.628,3.54,1.26)
  for(const x of [-2.369,2.206]){
    light(south,'bedroom-'+x,x,4.782,1.78,1.778,'square',3,4)
    if(x>0)light(south,'study',x,1.74,1.92,1.922,'square',3,4)
    order.label(south,{x,width:2.052,spring:5.784,drop:.255})
  }
  south.course({y:3.391,z:.042,height:.197,depth:.173,material:ashlar})
  stack(south,4.431,9.94,-4.144,3,ashlar.tint)
  west.box(0,3.34,.126,8.33,7.89,.623,rubble)
  west.box(0,.239,.429,8.33,.631,.328,honey)
  west.box(0,.593,.437,8.33,.192,.319,ashlar,0,0,.344)
  for(const x of [-3.269,0,3.269]){
    const width=x?1.795:2.381
    west.box(x,7.956,.129,width,1.363,.621,honey)
    west.box(x,8.657,.112,width+.084,.168,.745,ashlar)
    if(x){
      west.box(x,7.931,.448,.044,1.023,.024,iron)
      west.box(x,8.125,.449,.293,.045,.026,iron)
    }
  }
  west.obstacle(0,.256,8.33,.531)
  order.finish()
  parcel([[-20053,3438],[-20033,3433],[-20029,3464],[-20053,3478]],lawn)
  path([[-20010,3473],[-20017,3446],[-20025,3435]],2.04)
}

// The first court has a two-storey loading front. BCA 2023.6445
// shows the gabled hoists above the cart doors. Its precise position
// among the three transverse ranges is inferred, as are the sheds.
function barns(){
  const src=source+' BCA 2023.6445 and 2022.3658 (1988-92).'
  const {front:f}=plot('ham/big-barn',[-19953,3439,-20000,3457],8.34,5.31,3.85,rubble,tile,{source:src})
  for(const x of [-15.34,-7.93,8.2,16.24]){
    f.door({id:'cart-'+x,x,width:4.75,height:2.85,paired:true,kind:'boarded',paint:umber})
    f.box(x,3.106,.061,6.64,.241,.322,umber)
    const g=crossGable(f,'hay-'+x,{x,width:3.17,eaves:5.31,rise:1.688,depth:2.24,wall:rubble,cover:tile})
    light(g,'loft',0,5.602,.719,.544,'fixed',1,1)
    f.door({id:'hoist-'+x,x,width:1.64,sill:3.28,height:1.96,kind:'boarded',paint:umber})
  }
  for(const x of [-21.76,-2.13,2.22,22.166])light(f,'slit-'+x,x,2.69,.235,1.02,'fixed',1,1)
  yard('ham/bakehouse',[-20001,3446,-20006,3434],4.55,3.839,2.813,[-1.85,3.619])
  yard('ham/centre',[-19990,3441,-19975,3435],5.411,4.48,2.866,[2.48,-3.55])
  yard('ham/centre-return',[-19978,3447,-19981.6,3438],4.16)
  yard('ham/east',[-19939,3446,-19942,3436],4.726)
  yard('ham/east-wing',[-19944,3436,-19934,3433],5.166,3.17,2.709,[1.93,-3.43])
  yard('ham/middle',[-20015,3430,-19987,3419],8.06,4.73,3.669,[-8.429,1.277,9.03],honey)
  yard('ham/middle-turn',[-19976,3423,-19982,3409],5.17,3.96,2.17,[0,-4.984,4.48])
  yard('ham/rickyard',[-20026,3397,-20002,3387],8.236,4.17,3.738,[-6.5,5.51])
  yard('ham/east-stalls',[-19993,3397,-20001,3378],3.371,3.16,1.891,[2,-6.477,7.12])
  parcel([[-20019,3458],[-20026,3394],[-19997,3389],[-19968,3436]],gravel)
}

export function hamCourt(s){
  gatehouse()
  barns()
  // The Mill Street lane crosses the narrow race south of the
  // orchard. Both pecked drives skirt the orchard wall, OS 1899.
  path([[-19902,3582],[-19916,3525],[-19930,3478],[-19937,3450],[-19948,3452],
    [-19968,3460.7],[-19996,3470],[-20010,3473],[-20045,3481]],3.93)
  path([[-19937,3450],[-19931,3447],[-19929,3426],[-19937,3422],[-19967,3427],[-19977,3426.5],
    [-19989,3427],[-20007,3431.5],[-20015,3436],[-20020,3424],[-20025,3401]],3.47)
  // The pecked path turns through the NW opening and crosses the
  // southern wall in line with the FB. Allow 2.8 m here, width inferred.
  boundary(hamOrchard.slice(0,4),1.087)
  boundary([hamOrchard[6],hamOrchard[5],[-20001.9,3571.06]],1.28)
  boundary([[-19999.1,3570.93],hamOrchard[4]],1.28)
  for(const [a,b,h] of [[-20044,3462,14.1],[-20040,3475,10.43],[-20055,3422,11.23],
    [-20015,3483,9.12],[-19945,3465,12.981],[-19907,3551,9.92]])broadleaf(s,a,b,h)
}
