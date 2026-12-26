import {site} from '../../core/site.js'
import {burfordLevel} from '../../survey/burfordRiver.js'
import {willow} from '../../landscape/trees.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {face,pi,sides,pitch,arch} from '../../architecture/range.js'
import {range,light,entry,chimney,yard,fieldWall,dress,stone,slab,oak,iron} from './minsterVillage.js'
import {cottage} from './minsterStreet.js'

const dark='#372c22'

// Parcel 148. The early Corn Mill is upstream of the Swan. The modern
// Cullinan conference centre is excluded (WODC p.7). The footprint of
// the sluice is mapped. Wheel type, sack hoist and boarding inferred.
export function mill(g){
  const source='NLS SP3111 148 Corn Mill and Sl., WODC Appraisal p.7'
  const b=range('mill',[-19232,-4756,-19215.3,-4767.2],8.61,6.79,3.27,source,
    {ends:sides,inferred:'Storeys, timber sack hoist, breast wheel and gear. Later conversion excluded.'})
  const f=b.front
  for(const [i,x] of [-7.38,-3.81,3.76,7.32].entries()){
    light(f,'store-'+i,x,1.54,1.18,1.34,2,'fixed',3)
    light(f,'stone-'+i,x,4.16,1.07,1.29,2,'fixed',3)
    light(f,'bin-'+i,x,6.02,.92,.77,2,'fixed',2)
    light(b.rear,'loft-'+i,-x,4.07,1.14,1.18,2,'fixed',3)
  }
  entry(f,'wagon',0,2.06,2.55)
  f.door({id:'loading',x:0,sill:3.14,width:1.78,height:2.36,kind:'boarded',paired:true,paint:oak})
  for(const side of Object.values(b.ends)){
    light(side,'gable',0,7.43,1.16,1.58,2,'fixed')
    for(const x of [-2.53,2.36])light(side,'floor'+x,x,3.94,1.03,1.22,2,'fixed')
  }
  entry(b.ends[1],'sacks',.78,1.83,2.39)
  entry(b.rear,'grain',1.91,1.78,2.51)
  chimney(f,9.29,10.06,-4.31,1,false)
  for(const y of [3.26,5.17])f.box(0,y,.16,1.77,.093,.082,dark)
  f.box(0,6.82,1.09,1.96,2.26,2.49,'#836747')
  pitch(face(f,0,-.33,pi/2),0,7.95,0,5.44,2.03,1.23,slab,oak)
  for(const k of sides)f.beam(k*.88,5.79,1.97,k*.88,4.46,.03,.168,oak)
  for(let i=-5;i<=5;i++)f.box(i*.181,6.83,2.36,.17,2.28,.071,oak)
  const wheel=site(0,0,-19234.88,-4753.52,-.59)
  const axis=burfordLevel(-4753.52,-19234.88)+1.57-wheel.height
  wheel.cyl(.56,axis,0,.175,.175,6.94,dark,12,pi/2)
  for(const k of sides){
    const rim=face(wheel,k*1.47,0,pi/2)
    for(const r of [2.05,1.59])arch(rim,0,axis,r,r,0,.146,oak)
    for(const r of [2.05,1.59])arch(rim,0,axis,r,-r,0,.146,oak)
    for(let i=0;i<10;i++){
      const a=pi*i/5
      rim.beam(0,axis,0,2*Math.cos(a),axis+2*Math.sin(a),0,.146,oak)
    }
    wheel.box(k*2.25,axis-1.78,0,.41,3.87,.37,oak)
    wheel.box(k*2.25,axis-.81,-3.23,.32,4.57,.33,oak)
  }
  for(let i=0;i<28;i++){
    const a=pi*i/14
    wheel.box(0,axis+1.9*Math.sin(a),1.9*Math.cos(a),3.04,.111,.553,'#69533e',0,0,-a)
  }
  for(let i=0;i<21;i++)wheel.box((i-10)*.213,axis-.48,-3.2,.2,1.71,.165,oak)
  wheel.box(0,axis+1.44,-3.2,4.98,.19,.26,oak)
  for(const k of sides)wheel.cyl(k,axis+.93,-3.2,.05,.05,2.57,dark,9)
  // The headrace is already cut into the landscape. Locate the two
  // masonry cheeks, lifting nuts and rack from the same axle datum.
  wheel.obstacle(0,-1.54,4.82,7.57)
  for(const k of sides){
    wheel.box(k*2.49,axis-1.58,-1.54,.62,3.86,7.58,stone)
    wheel.box(k*2.49,axis+.39,-1.54,.71,.165,7.69,dress)
    wheel.box(k*2.22,axis+.09,0,.64,.44,.62,iron)
    wheel.cyl(k*1.47,axis,0,.294,.294,.33,iron,12,pi/2)
    wheel.cyl(k,axis+1.63,-3.2,.146,.146,.214,iron,8)
    wheel.box(k+.215,axis+2.23,-3.2,.47,.071,.08,iron)
    wheel.cyl(k+.43,axis+2.36,-3.2,.054,.054,.321,oak,8)
  }
  for(const z of [-.48,.12,.72])wheel.box(0,axis+z-1,-3.32,4.37,.115,.102,iron)
  f.box(0,7.68,2.62,.197,.224,1.21,oak)
  f.cyl(0,7.419,3.048,.192,.192,.122,iron,12,pi/2)
  f.cyl(0,6.48,3.21,.024,.024,1.98,'#b19568',7)
  yard('mill/bank',[-19242.4,-4741,-19235.6,-4745.8],4.12,2.68,2.12)
  cottage('mill/house',[-19206.3,-4767.4,-19194,-4776.9],5.82,5.39,2.89,
    [[-5.49,1.43,3],[-2.41],[1.39,1.47,3],[5.67,1.31]],[[-5.45,1.24],[.65,1.29],[5.63,1.24]],
    [[-7.12,2],[.21,3]],{source})
  yard('mill/house-return',[-19187.1,-4767.7,-19192.9,-4776.2],5.61,3.16,2.44,'stable')
  yard('mill/wash',[-19204.8,-4759.2,-19199.1,-4754.7],4.36,2.47,1.92)
  // Two unequal lines of service buildings. The short one presents
  // its backs to the highway and doors to the narrow inner court.
  cottage('mill/lane-north',[-19207.7,-4799,-19214,-4808],5.22,4.23,2.42,
    [[-3.9,1.29],[-1.48],[2.66,1.42,3]],[[-3.19,1.09],[2.66,1.17]],[[-4.93,2]])
  cottage('mill/lane-centre',[-19201.4,-4790,-19207.7,-4799],5.22,4.41,2.52,
    [[-3.42,1.23],[.48],[3.72,1.29]],[[-3.41,1.17],[3.74,1.19]],[[4.82,2]])
  cottage('mill/lane-end',[-19196.32,-4782.2,-19201.4,-4790],5.22,4.14,2.37,
    [[-3.52],[-1.33,1.08],[2.77,1.3]],[[.09,1.27]],[[-4.09,2]])
  yard('mill/feed',[-19211.2,-4779,-19217.6,-4787.5],6.43,3.19,2.61,'cart')
  yard('mill/stall',[-19217.6,-4787.5,-19223.5,-4795.2],6.43,3.19,2.61,'stable')
  yard('mill/granary',[-19223.5,-4795.2,-19231,-4804.9],6.43,3.71,2.86,'cart')
  yard('mill/barn',[-19231,-4804.9,-19239.4,-4815.9],6.43,3.94,2.71,'loft')
  cottage('grove/house',[-19242.8,-4846.3,-19249.4,-4858.5],8.56,4.58,3.23,
    [[-4.84,1.33,3],[-1.46],[2.02,1.15],[5.11,1.23]],[[-4.83,1.31],[.46,1.24],[5.08,1.2]],
    [[-6.12,2],[6.18,2]])
  yard('grove/shed',[-19243.8,-4838.4,-19239.5,-4829.6],4.86,2.83,1.99)
  fieldWall([[-19216,-4810],[-19228,-4829],[-19240,-4847]])
  path([[-19177,-4748],[-19195,-4751],[-19204,-4755.1],[-19216,-4759],[-19227,-4753]],3.1)
  parcel([[-19227,-4753],[-19209,-4777],[-19196,-4777],[-19183,-4755],[-19200,-4741]],gravel)
  for(const [x,z,h] of [[-19241,-4747,10],[-19203,-4717,8.8],[-19213,-4673,12.2],
    [-19193,-4691,9.8],[-19263,-4774,13],[-19296,-4776,11]])willow(g,x,z,h)
}
