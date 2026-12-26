import {streetRange,stoneLight} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {gradedSill,stack,oak,sides} from '../../architecture/range.js'
import {site} from '../../core/site.js'
import {path} from '../../landscape/cover.js'

// Outbuildings along the upstream leat and opposite the little F.B.
// on SP2512, parcels 11–12. The map gives ranges, not an occupier.
// Their working openings, yard roofs and sluice framing are inferred.
const wall=material('rubble','#ae9978'),roof={cover:'#766957',rise:2.732}
export function burfordMill({a,b,c,s,half,landing}){
  const source='OS SP2512, footbridges above the weir'
  const {front,rear,ends}=streetRange({id:'burford/mill/riverside',period:'1913',source,
    from:[-25741.47,-6025.16],to:[-25732.68,-6019.31],depth:10.477,eaves:5.04,
    wall,roof,gableEnds:[-1,1]})
  for(const x of [-3.027,2.973]){
    stoneLight(front,'lower-'+x,x,1.732,1.456,1.573,3,1)
    stoneLight(front,'loft-'+x,x,3.892,1.151,1.211,2,0)
  }
  front.door({id:'yard',x:0,sill:gradedSill(front,0,2.235),width:2.235,height:2.859,paired:true,kind:'boarded',paint:oak})
  stoneLight(rear,'upper',0,3.897,1.286,1.443,2,0)
  for(const k of sides){
    stoneLight(ends[k],'loft',0,5.456,1.047,1.162,2,0)
    for(const x of [-3.38,3.38])stoneLight(ends[k],'wall-'+x,x,2.035,1.147,1.482,2,0)
  }
  stack(front,-3.964,7.46,-5.242,1,wall)
  const shed=streetRange({id:'burford/mill/leat-shed',source,period:'1913',
    from:[-25755.15,-6018.76],to:[-25741.96,-6018.47],depth:4.085,eaves:3.83,
    wall,roof:{rise:1.52,cover:'#6b604f'},gableEnds:[-1]})
  for(const x of [-4.391,4.391])stoneLight(shed.front,'river-'+x,x,1.718,1.171,1.168,2,0)
  shed.rear.door({id:'cart',x:2.81,width:2.673,sill:gradedSill(shed.rear,2.81,2.673),
    height:2.57,paired:true,kind:'boarded',paint:oak})
  stoneLight(shed.rear,'yard',-1.261,1.567,1.744,1.468,3,0)
  stoneLight(shed.ends[-1],'hoist',0,4.173,.599,.951,1,0)
  for(const [side,x,w] of [[front,0,2.31],[shed.rear,2.81,2.673]]){
    const y=gradedSill(side,x,w)
    side.box(x,y-.139,.132,w+.132,.278,.409,wall)
    for(const h of [.51,1.912])for(const k of sides)
      side.box(x+k*w*.35,y+h,0,w*.25,.091,.038,'#403d35')
  }
  const sluice=site(0,0,-25796.18,-6013.75,.24)
  for(const x of [-2.42,0,2.42]){
    sluice.box(x,.07,0,.189,3.688,.223,oak)
    sluice.box(x,1.54,0,.209,.13,.236,'#3d362f')
  }
  sluice.box(0,1.702,0,5.364,.199,.241,oak)
  for(const k of sides){
    sluice.box(k*1.21,-.16,0,2.283,1.623,.163,'#75593d')
    sluice.box(k*1.21,1.341,0,.094,1.756,.096,'#39342c')
  }
  path([[-25784,-6021],[-25784,-6025],[-25758,-6029],[-25746,-6030],[-25737,-6041],
    [-25729,-6042],[a+c*(half+landing),b+s*(half+landing)],[a+c*half,b+s*half]],1.328)
}
