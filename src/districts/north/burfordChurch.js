import {site} from '../../core/site.js'
import {face,sides} from '../../architecture/range.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {southGlass} from './burfordChurchLights.js'
import {churchyard} from './burfordChurchyard.js'
import {gableFace} from '../../architecture/gable.js'
import {range,roof,sill,parapet,tabling,buttresses,light,recess,dress,edge,grey} from './burfordChurchFabric.js'
import {porch} from './burfordChurchPorch.js'
import {gild} from './burfordChurchGild.js'
import {tower,westDoor} from './burfordChurchTower.js'

// St John, c.1913. Street's restoration and five-bay nave per NHLE
// 1053287. Reconcile SP2512 with the History of Burford ground plan
// (BL 11297589815) at the crossing and west door. East and north
// lights follow that plan, detail of north tracery less certain.
const trefoil={rise:.52,cusps:3}
const triple={lights:[trefoil,trefoil,trefoil]}
const threeHead={lights:[trefoil,{tiers:[
  {head:4.132,arch:.483,rise:.467,cusps:3},
  {lights:[{rise:.234,cusps:3},{rise:.234,cusps:3}],mullion:.081}
]},trefoil]}
function greatWindow(n,h){
  const small={rise:.207,cusps:3}
  return {lights:Array.from({length:n},(_,i)=>({tiers:[
    {head:h-2.623+.596*Math.min(i,n-1-i),arch:.591,rise:.623,cusps:5},
    {lights:[small,small],mullion:.068}
  ]}))}
}

function nave(p,order){
  const r=range(p,'nave',-26.42,-4.08,-3.79,3.79,11.38)
  roof(r,.881)
  for(const f of [r.south,r.north]){
    for(let i=-2;i<=2;i++)light(order,f,'clerestory-'+(i+3),4.24*i,8.749,2.569,2.025,.751,
      {lights:[trefoil,trefoil,trefoil]},{pitch:0})
    parapet(f,11.38,.983)
  }
  light(order,r.west,'great',0,3.991,5.007,6.952,2.139,greatWindow(5,6.952))
  westDoor(r.west)
  buttresses(order,r.west,[-3.285,3.285],11.085)
  tabling(r.west,11.38,.881)

  // POX0170857 and West End of St John (Geograph 4350043). The
  // five lights in the west front are flanked by much smaller groups.
  const aisle=range(p,'north-aisle',-26.42,-4.08,-10.77,-3.79,6.734)
  roof(aisle,.756)
  parapet(aisle.north,6.734,.84)
  parapet(aisle.west,6.734,.84)
  for(let i=-2;i<=2;i++)light(order,aisle.north,'north-'+(i+3),4.178*i,1.416,2.633,4.943,1.618,threeHead)
  light(order,aisle.west,'west',0,1.461,3.298,4.838,1.529,threeHead)
  buttresses(order,aisle.north,[-10.443,-6.267,-2.089,2.089,6.267,10.443],6.61)
  buttresses(order,aisle.west,[-3.042],6.63)
  sill(aisle.north,1.22,[0,1])
  sill(aisle.west,1.22,[1,0])

  // The south arcade meets the skew north wall of the former Gild
  // chapel. A tapered lead valley rather than another ridge.
  const south=range(p,'south-aisle',-26.42,-4.08,3.79,5.25,7.55,{outline:[
    [-26.42,3.79],[-4.08,3.79],[-4.08,5.25],[-13.65,5.25],[-13.889,4.854],[-26.42,5.242]
  ]})
  south.south.box(0,7.653,-.741,22.366,.161,1.572,'#626363',0,0,.128)
  light(order,south.west,'small',0,1.55,.81,4.657,.611,trefoil,{jamb:.086})
}

// Plate VI, Walker POX0063351 and the Burford tower photograph.
// The raised Canterbury chapel has a little doorway into the crypt,
// a markedly higher sill, and a steep bare gable with an empty niche.
// The adjoining lower gable belongs to the three-light transept.
function southArm(p,order){
  const r=range(p,'canterbury',-7.32,-1.29,9.76,12.548,8.648)
  roof(r,3.102,true,'#69645b',true)
  tabling(r.south,8.648,3.102)
  southGlass(order,r.south,true)
  sill(r.south,2.482)
  const head=gableFace(face(r.south,0,0),{width:r.width,base:r.h,eaves:r.h,rise:3.102,wall:r.stone})
  const upper=r.model.elevation('gable',head,{base:r.h,top:11.75,width:r.width})
  recess(upper,'niche',0,9.132,.791,1.524,.48,{colour:'#7d725d'})
  order.label(upper,{width:1.056,rise:.646,spring:10.176})
  const crypt=face(r.south,.603,0)
  recess(r.south,'crypt',.603,-.308,.742,1.721,.586,{colour:'#605749'})
  for(const k of sides)crypt.beam(k*.63,.973,.112,0,1.933,.112,.153,dress)
  r.south.box(0,11.982,0,.154,.615,.175,dress)
  r.south.box(0,12.068,0,.51,.129,.19,dress)

  const arm=range(p,'south-transept',-1.29,4.08,4.08,12.548,8.379)
  roof(arm,.877,true)
  tabling(arm.south,8.379,.877)
  southGlass(order,arm.south,false)
  sill(arm.south,1.279)
  buttresses(order,arm.south,[-2.319,2.319],7.897,.765)
  const cross=range(p,'south-return',-7.32,-1.29,5.25,9.76,8.44)
  roof(cross,.735)
  const link=range(p,'rood',-4.08,-1.29,4.08,5.25,8.437)
  roof(link,.181)
}

function chancel(p,order){
  const r=range(p,'chancel',4.08,18.5,-3.55,3.55,8.87)
  roof(r,1.692)
  tabling(r.east,8.87,1.692)
  light(order,r.east,'hardman',0,2.021,4.97,6.432,2.154,greatWindow(5,6.432))
  buttresses(order,r.east,[-3.116,3.116],8.324)
  sill(r.east,1.833)
  const south=range(p,'south-choir',4.08,14.971,3.55,10.109,7.456)
  roof(south,.846)
  parapet(south.south,7.456,.949)
  parapet(south.east,7.456,.949)
  for(const [i,x] of [-3.389,0,3.389].entries())
    light(order,south.south,'south-'+(i+1),x,1.85,2.204,4.775,1.293,triple)
  buttresses(order,south.south,[-5.086,-1.696,1.696,5.086],7.218,.69)
  light(order,south.east,'east',0,1.843,3.788,4.868,1.46,threeHead)
  sill(south.south,1.636,[0,1])
  sill(south.east,1.636,[1,0])

  // Emeris in Gretton pp104–5: the sacristy and Tanfield chapel
  // occupy different widths. The transept meets the latter flush.
  const north=range(p,'north-transept',-4.08,4.08,-11.71,-4.08,8.07)
  roof(north,1.077,true)
  tabling(north.north,8.07,1.077)
  light(order,north.north,'neales',0,1.683,3.909,5.533,1.869,threeHead)
  buttresses(order,north.north,[-3.615,3.615],7.71,1.086)
  const tanfield=range(p,'tanfield',4.08,11.495,-11.71,-3.55,7.598)
  roof(tanfield,.792)
  parapet(tanfield.north,7.598,.88)
  for(const k of sides)light(order,tanfield.north,'bay-'+k,1.698*k,1.754,2.43,4.844,1.501,triple)
  buttresses(order,tanfield.north,[-3.232,.084],7.272,.81)
  const vestry=range(p,'vestry',11.495,16.912,-9.619,-3.55,5.751)
  roof(vestry,.757)
  parapet(vestry.north,5.751,.837)
  for(const k of sides)light(order,vestry.north,'sacristy-'+k,1.241*k,1.657,1.363,2.97,.842,
    {lights:[trefoil,trefoil]})
  light(order,vestry.east,'east',0,1.657,2.152,3.35,.916,triple)
}

export function burfordChurch(g){
  const p=site(0,0,-25678.8,-5900.1,.244)
  const order=gothicOrder(p,{stone:grey,trim:dress,edge})
  nave(p,order)
  southArm(p,order)
  chancel(p,order)
  order.finish()
  tower(p)
  gild(p)
  porch(p)
  churchyard(g,p)
}
