import {springEdges,pinsleyEdges} from '../../survey/evenlodeEdges.js'
import {run,pitch,iron,oak,slate} from '../../architecture/range.js'
import {house,barn,boundary,lime,brick,tile} from './wolvercotHouses.js'
import {estatePlanting} from './blenheimWoods.js'
import {hanboroughFarmRoads} from '../../survey/hanboroughFarms.js'
import {hanboroughRoads} from '../../survey/hanborough.js'
import {churchHanboroughRoads} from '../../survey/churchHanborough.js'
import {lodgeDrive,pinsleyRoutes} from '../../survey/pinsleyWood.js'
import {path,parcel,pasture,gravel} from '../../landscape/cover.js'

// NLS OS 25-inch SP4212. The spring in 84 drains into the sinuous
// boundary west of College Farm. A low tree belt follows plot 463.
// Distinction between fences and hedges and the species are inferred.
function springFields(p){
  for(const line of springEdges)p.hedge(line,1.05,1.48,'overgrown')
  parcel([[-8444,-5880],[-8394,-5880],[-8395,-5728],[-8455,-5719]],pasture)
  for(const [x,z,h] of [[-8605,-6069,10],[-8471,-6016,12],[-8457,-6044,9],
    [-8451,-5938,13],[-8452,-5906,12],[-8453,-5864,8],[-8492,-5775,9],
    [-8489,-5738,11],[-8501,-5701,9],[-8493,-5680,11],[-8476,-5669,9],
    [-8462,-5680,8],[-8426,-5680,12],[-8410,-5656,13],[-8394,-5612,9],
    [-8389,-5582,10],[-8379,-5561,7]])p.stand(x,z,h,false,4,true,'alder')
  // Broad crowns at either end of the tapered belt. 463 itself is
  // the very small sliver on the outside of the head stream.
  for(const [a,b,h] of [[-8494,-5689,7],[-8487,-5694,10],[-8473,-5701,13],
    [-8460,-5700,9],[-8451,-5704,8],[-8442,-5705,7],[-8420,-5710,9],
    [-8409,-5711,8],[-8400,-5713,10],[-8386,-5719,13],[-8374,-5717,8]])
    p.stand(a,b,h,false,4,false,'ash')
}

// NLS SP4312 plot 34. Two arms of New Barn are built in hanborough.js.
// The yard, pump (P), guide post at the fork and short east rail
// complete this enclosure. Pump castings and gate details are conjectural.
function newBarn(){
  parcel([[-7652,-6219],[-7638,-6219],[-7637,-6195],[-7650,-6195]],gravel)
  boundary([[-7651,-6214],[-7651,-6201]],.86)
  boundary([[-7650,-6192],[-7639,-6191]],.86)
  // Pegged gate swung back against the south side of the opening.
  const gate=run(-7651,-6193,-7646,-6193)
  for(const i of [-1,1])gate.box(2.45*i,.54,0,.17,1.41,.17,oak)
  for(const y of [.23,.52,.82,1.12])gate.box(0,y,0,4.85,.083,.065,oak)
  gate.beam(-2.42,.22,.08,2.42,1.11,.08,.09,oak)
  gate.obstacle(0,0,5,.21)
  const p=run(-7649,-6208,-7647,-6208)
  p.box(0,.07,0,1.26,.18,1.36,'#a49d87')
  p.cyl(0,.69,0,.115,.16,1.14,'#394139',8)
  p.cyl(0,1.33,0,.055,.19,.18,iron,8)
  p.beam(0,1,0,-.48,.98,0,.082,iron)
  p.beam(-.48,.98,0,-.48,.81,0,.081,iron)
  p.beam(0,1.25,0,.51,1.14,0,.058,iron)
  p.beam(.51,1.14,0,.66,.52,0,.051,iron)
  p.obstacle(0,0,1.21,.44)
  const post=run(-7655,-6236,-7653,-6236)
  post.box(0,1.38,0,.15,3,.15,oak)
  for(const i of [-1,1])post.box(.52*i,2.54+i*.13,0,1.14,.21,.087,'#ddd2b8')
  post.obstacle(0,0,.21,.21)
  const rail=run(-7629,-6220,-7629,-6193)
  for(let i=0;i<=9;i++)rail.box(i*3-13.5,.49,0,.14,1.39,.14,oak)
  for(const h of [.44,.94])rail.box(0,h,0,27,.12,.1,oak)
  rail.obstacle(0,0,27,.18)
}

// The map records cottage pairs and outbuildings without elevations.
// The Lodge roofs, tile, slate and brick choices are provisional.
function holdings(p){
  // Plot 128 below Pinsley Wood. Do not repeat the main coppice.
  house(-7934,-6533,-7928,-6530,6.5,1,4.31,brick,tile)
  barn(-7953,-6550,-7950,-6556,3.7)
  barn(-7959,-6565,-7955,-6570,5)
  path(lodgeDrive,2.21)
  path([[-7974,-6551],[-7959,-6541],[-7958,-6559]],1.74)
  // Cottage and detached return opposite the river, plot 28.
  house(-7279,-5822,-7262,-5823,5.65,2,4.56,lime,slate)
  barn(-7239,-5818,-7239,-5828,5.3)
  barn(-7239,-5826,-7232,-5826,2.83)
  path([[-7263,-5813],[-7246,-5816],[-7241,-5816]],1.84)
  p.hedge([[-7334,-5831],[-7298,-5832],[-7281,-5831]],.92)
  p.hedge([[-7260,-5831],[-7246,-5831]],.92)
  parcel([[-7280,-5820],[-7249,-5832],[-7243,-5819],[-7252,-5808],[-7268,-5810]],pasture)
  // SP4212, yard 71 south of the paired barns and orchard 72.
  // The hatched south range has a short return beside the W mark.
  barn(-8264.5,-6088,-8265.5,-6100.5,7.6,3.41)
  barn(-8259,-6096,-8259.3,-6101,5.9)
  barn(-8264,-6110,-8273,-6112,3.35)
  barn(-8256.3,-6102.4,-8256.3,-6109.5,3.64,2.56)
  parcel([[-8264,-6087],[-8259,-6101],[-8255,-6108],[-8230,-6110],
    [-8230,-6091],[-8252,-6085]],gravel)
  const well=run(-8256,-6093.5,-8254,-6093.5)
  well.cyl(0,.29,0,.84,.87,.96,'#b4a48a',12)
  well.cyl(0,.82,0,.93,.93,.16,'#d1c4a8',12)
  well.cyl(0,.91,0,.61,.61,.03,'#362e24',12)
  well.obstacle(0,0,1.63,1.63)
  barn(-8247,-6207,-8242,-6207,4.1)
  for(const [a,b] of [[-8252,-6135],[-8236,-6138],[-8222,-6142],[-8206,-6144],
    [-8194,-6146],[-8180,-6149],[-8205,-6130],[-8187,-6132],[-8176,-6132],
    [-8211,-6119],[-8193,-6117],[-8170,-6119],[-8233,-6132],[-8224,-6098],
    [-8210,-6100],[-8461,-6109],[-8445,-6109],[-8425,-6128],
    [-8402,-6133],[-8389,-6148],[-8366,-6149],[-8355,-6167]
  ])p.stand(a,b,5.4+Math.cos(a*4+b),false,4,true,'orchard')
}

export function hanboroughFarms(g){
  const p=estatePlanting(g,[hanboroughRoads,churchHanboroughRoads,hanboroughFarmRoads,pinsleyRoutes])
  springFields(p)
  newBarn()
  holdings(p)
  eastFolds(p)
  // Off-road boundaries supplementary to survey/hanboroughFields.
  // Retain the open headlands under the perimeter of Pinsley Wood.
  for(const line of pinsleyEdges)p.hedge(line,1.09,1.24,'laid')
  for(const [x,z] of [[-8373,-7547],[-8354,-7546],[-8339,-7529],[-8485,-7372],
    [-8521,-6978],[-8490,-6834],[-8384,-6755],[-8217,-7376],[-8195,-7379],
    [-8089,-7340],[-7983,-7429],[-7866,-7231],[-7722,-7253],[-7683,-7069],
    [-7593,-7031],[-7529,-7023],[-7423,-7277],[-7398,-6930],[-7405,-6887],
    [-7394,-6840],[-7359,-6754],
    [-8051,-6572],[-7996,-6543],[-7961,-6525],[-7941,-6525],[-7911,-6529],
    [-7884,-6472],[-8097,-6458],[-8188,-6442],[-8167,-6408],[-8074,-6354],
    [-8338,-6082],[-8209,-5956],[-8044,-6121],[-8034,-5961],[-7878,-5924],
    [-7725,-5842],[-7695,-5893],[-7354,-5836],[-7283,-5836],[-7240,-5809]
  ])p.stand(x,z,11+4*Math.sin(x+z))
  p.finish()
}

// NLS SP4313: detached stippled rectangles in 49 below Handborough
// Mill and on the track between plots 45 and 37. Open stock shelters
// are a reading of these marks. No house or tenant is assumed.
function eastFolds(p){
  for(const [a,b,A,B,d] of [[-7231.4,-7107.5,-7222.6,-7111.3,5.85],[-7394,-6474,-7382,-6472,6.4]]){
    const s=run(a,b,A,B)
    pitch(s,0,2.76,-d/2,s.w,d,1.59,'#7a6553','#ab987c')
    s.box(0,1.03,-d,s.w,3.49,.25,'#ae9f82')
    for(const k of [-1,1])s.box(k*(s.w/2-.13),1.03,-d/2,.26,3.49,d,'#ae9f82')
    for(const k of [-1,1])s.box(k*s.w/6,1.17,0,.16,3.19,.16,oak)
    s.box(0,2.62,0,s.w,.27,.21,oak)
    s.block(0,-d/2,s.w,d)
  }
  // The narrow west lean-to stops just short of the main eaves.
  const lean=run(-7234.1,-7106.6,-7231.5,-7107.7)
  lean.box(0,.88,-2.31,2.85,2.83,4.62,'#ae9f82')
  lean.box(0,2.51,-2.31,3.23,.17,5.01,'#7a6553',0,.17)
  lean.block(0,-2.31,2.85,4.62)
  // The opening near the cross hedge is immediately east of the shed.
  for(const [x,z] of [[-7591,-6524],[-7571,-6519],[-7535,-6513],[-7506,-6507],
    [-7477,-6502],[-7449,-6495],[-7422,-6490],[-7407,-6487],[-7371,-6479],
    [-7352,-6476],[-7327,-6472],[-7303,-6467],[-7274,-6461],[-7245,-6457],
    [-7227,-6455]])p.stand(x,z,9+3*Math.sin(x+z),false,4,true,'ash')
}
