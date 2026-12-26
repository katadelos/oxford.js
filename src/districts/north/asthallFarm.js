import {face,run,sides} from '../../architecture/range.js'
import {parcel,path,clay} from '../../landscape/cover.js'
import {pad,store,slab,timber} from './asthallFabric.js'
import {cottages} from './asthallVillage.js'
import {wall,gate} from './asthallWalls.js'

// Kitesbridge. The dotted lane runs past the backs of the ranges,
// then divides at plot 143. The OS identifies the pump and the three
// returns around 142. Uses, roof levels and door positions deduced.
const source='OS SP2911 Kitesbridge Farm, plots 142–3. 25-inch inset'
export function kitesbridgeFarm(){
  const barn=store('asthall/kitesbridge/north',[-21719.42,-5232.33,-21690.51,-5220.48],6.42,4.73,3.86,source,slab,true)
  // A sheltered loading floor below the truss.
  const hood=face(barn,-6.07,0)
  for(const k of sides){
    hood.box(k*1.69,1.62,1.12,.171,3.86,.162,timber)
    hood.beam(k*1.69,2.66,1.12,k*1.69,3.71,-.05,.131,timber)
    hood.obstacle(k*1.69,1.12,.18,.18)
    hood.box(k*.98,3.89,.56,1.16,.133,2.21,slab,0,-k*.54)
  }
  store('asthall/kitesbridge/byre',[-21727.82,-5214.47,-21720.66,-5232.87],6.69,3.32,2.49,source,slab,true)
  store('asthall/kitesbridge/stalls',[-21715,-5204.18,-21730.05,-5210.73],3.69,2.75,1.68,source)
  store('asthall/kitesbridge/south',[-21710.43,-5195.38,-21714.71,-5181.02],3.72,2.71,1.7,source)
  store('asthall/kitesbridge/yard',[-21690.3,-5210.1,-21698.22,-5193.38],4.46,3.34,2.06,source)
  cottages('asthall/kitesbridge/house',[-21675.56,-5205.42,-21667.7,-5221.59],6.3,5.09,3.21,5,[2],{source})
  store('asthall/kitesbridge/wing',[-21676.02,-5224,-21669.3,-5220.53],3.64,3.61,2.14,source)
  // Cut the upper end into the bank, fill the lower corner of the yard.
  const east=[-21648.17,-5228.81,-21638.11,-5245.54],f=run(...east)
  pad(f,5.42,f.datum,.63)
  store('asthall/kitesbridge/east',east,5.42,3.46,2.72,source)
  store('asthall/kitesbridge/fold',[-21653.21,-5200.19,-21636.24,-5193.54],4.27,3.1,2.26,source,slab,true)
  store('asthall/kitesbridge/cart',[-21645.11,-5212.04,-21656.11,-5219.31],5.49,2.84,1.92,source,slab,true)
  parcel([[-21725,-5214],[-21719,-5232],[-21683,-5219],[-21696,-5196],[-21721,-5207]],clay)
  path([[-21681,-5233],[-21684,-5222],[-21691,-5217],[-21712,-5221],[-21715,-5214]],3.14)
  path([[-21684,-5222],[-21679,-5217],[-21669,-5206],[-21653,-5203],[-21634,-5193]],2.31)
  wall([[-21720,-5205],[-21717,-5198],[-21704,-5192],[-21697,-5190]],1.19)
  wall([[-21639,-5192],[-21645,-5176],[-21662,-5183],[-21657,-5195]],1.24)
  wall([[-21735,-5244],[-21746,-5219],[-21712,-5204]],.96)
  gate([-21682,-5222],[-21687,-5224],{height:1.18})
}
