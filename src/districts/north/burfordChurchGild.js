import {retain} from '../../core/placement.js'
import {face,pi,lead,iron,sides} from '../../architecture/range.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {range,roof,sill,parapet,buttresses,light,recess,dress,edge,grey,ash} from './burfordChurchFabric.js'

// The earlier chapel lies slightly off the nave axis. Anchor the new
// east end against the porch and carry its own bearing back to the vice.
// History of Burford, ground plan (BL 11297589815), Gretton pp105–6,
// pl VI and POX0063351. South door already blocked. West light and
// turret checked against Cornish Churches, Burford - Exterior View.
export function gild(p){
  const anchor=face(p,-13.65,12.55,.031)
  const r=range(anchor,'gild',-19.86,0,-7.7,0,7.76)
  const {south:f,north,west}=r
  const order=gothicOrder(f,{stone:grey,trim:dress,edge})
  roof(r,.72)
  for(const g of [f,west,north]){
    parapet(g,7.76,1.03)
    sill(g,1.36,[g===north?0:1,g===f?0:1])
  }
  // Narrow trefoils below the transom. The centre mullions divide
  // again in the shallow heads rather than dying at the springing.
  const lancet={tiers:[{head:2.17,rise:.37,cusps:3},{rise:.56,cusps:3}]}
  for(const [i,x] of [-4.11,-.18,3.78,7.72].entries()){
    light(order,f,'sylvester-'+(i+1),x,1.51,2.72,5.87,1.01,{lights:[lancet,lancet,lancet]})
    f.box(x+1.89,3.49,.072,.082,8.59,.091,iron)
  }
  buttresses(order,f,[-6.1,-2.15,1.80,5.75,9.71],7.65,.845)
  light(order,west,'west',0,1.52,5.44,5.78,1.11,{lights:Array(6).fill({tiers:[
    {head:2.18,rise:.416,cusps:3},{head:4.252,arch:.513,cusps:3,rise:.512},
    {lights:[{rise:.093},{rise:.093}],mullion:.067}
  ]})})
  // Across the mouth of the earlier south door the masonry lies in
  // shade. Only a shallow, defaced patch survives over the two orders.
  recess(f,'south-door',-7.58,-.39,1.55,3.23,.979)
  order.label(f,{x:-7.58,width:2.01,spring:1.861,rise:1.21,drop:1.89})
  recess(f,'rood',-7.58,3.26,.654,1.345,.34)
  const cross=retain(f,'rood')
  cross.box(-7.58,3.95,-.088,.096,.84,.11,ash)
  cross.box(-7.58,4.12,-.076,.42,.117,.114,ash)
  for(const x of [9,7.23])recess(north,'blocked-'+x,x,2.46,.74,2.87,.66)
  recess(north,'old-door',5.32,-.24,1.277,2.875,.71)
  const stair=face(f,-9.57,-.34)
  stair.cyl(0,4.61,0,1.04,1.04,11.37,ash,8,0,0,pi/8)
  stair.obstacle(0,0,1.866,1.866)
  for(const y of [1.36,5.98,9.83,10.31])stair.cyl(0,y,0,1.096,1.16,.153,dress,8,0,0,pi/8)
  stair.cyl(0,10.81,0,.13,1.163,.916,lead,8,0,0,pi/8)
  stair.ball(0,11.35,0,.123,.15,.123,iron)
  for(const k of sides){
    const a=face(stair,0,0,k*pi/4)
    for(const h of [2.78,6.94,9.08])a.box(0,h,.961,.104,.449,.033,'#524a3c')
  }
  order.finish()
}
