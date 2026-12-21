import {run,face,groundLevel,gradedSill,oak,slate,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {parcel,gravel} from '../../landscape/cover.js'

// OS 25-inch SU6089SE, c.1905. Keep the yard between the staggered
// stores and the quay open to carts coming down the river side.
// Wallingford Conservation Area Appraisal, Appendix A (2018), p.21:
// nearby warehouse for local rubble, boarding and tile, not these sheds.
const red=material('brick','#965842'),boards=material('wood','#655448')
const rubble=material('rubble','#a7977b'),tile='#8d5139',iron='#383733',frame='#bbb297'

function store(name,ends,depth,eaves,rise,wall,cover,exposed=sides){
  const s=run(...ends)
  const spec={id:'wallingford/lower-wharf/'+name,period:1905,depth,eaves,wall,
    source:'OS 25-inch SU6089SE, Lower Wharf. Wallingford CAA Appendix A p.21 for local materials.',
    inferred:'Uses, openings, roof heights, finishes and weighing apparatus',
    roof:{kind:'pitched',rise,cover},gableEnds:exposed}
  // The inlet bank falls away under the rear of the store and its return.
  if(name.startsWith('quay')) spec.gableBase=-2.5
  return streetRange(spec,s)
}

function loading(f,x,width=2.54,height=2.55){
  const sill=gradedSill(f,x,width)
  f.door({id:'loading-'+x,x,width,height,sill,kind:'boarded',paired:width>1.7,paint:oak,trim:frame})
  f.box(x,sill+height+.14,.048,width+.39,.193,.21,oak)
  if(width>1.7)for(const k of sides)for(const y of [.37,height-.38]){
    f.box(x+k*width*.334,sill+y,.024,width*.31,.065,.054,iron)
  }
}

function light(f,x,y,w,h,lights=3){
  f.opening({id:'light-'+x+'-'+y,kind:'fixed',x,y,width:w,height:h,
    lights,rows:h<1?2:3,trim:material('paint',frame)})
  f.box(x,y+h/2+.111,.042,w+.264,.159,.176,oak)
}

// The long face addresses the two parallel divisions drawn across the yard.
// The sheds step down twice towards the weighing station at the bank.
function yardRange(){
  const long=store('yard',[9860.02,17517.06,9875.43,17519.29],8.49,4.24,2.43,red,tile,[-1])
  const bay=long.front.w/4
  for(const k of sides){
    loading(long.front,k*bay,2.81,2.95)
    light(long.rear,k*bay,2.63,1.67,.95,4)
    light(long.front,k*bay*1.677,2.45,1.21,1.29)
  }
  light(long.front,0,2.45,1.47,1.29)
  loading(long.rear,0,2.49)
  light(long.ends[-1],0,4.99,1.56,.94)
  for(const x of [-2.31,2.31])light(long.ends[-1],x,2.41,1.59,1.43)
  for(const f of [long.front,long.rear]){
    f.course({y:.19,z:.041,height:.64,depth:.134,material:rubble})
    for(const k of sides)f.cyl(k*(f.w/2-.172),2.09,.126,.065,.065,4.21,iron,7)
  }
  const short=store('yard-east',[9875.43,17519.29,9880.25,17520.02],6.44,3.29,2.09,boards,slate,[1])
  loading(short.front,-.71,2.35,2.41)
  light(short.front,1.391,1.88,1.024,.91,2)
  light(short.rear,0,1.85,1.68,1.15)
  light(short.ends[1],0,3.89,1.19,.7)
}

function weighHouse(){
  const office=store('weigh-house',[9880.11,17522.53,9885.21,17523.18],3.923,3.27,1.38,red,slate)
  loading(office.ends[-1],0,1,2.05)
  light(office.rear,-.75,1.685,1.844,1.226)
  light(office.ends[1],0,1.653,1.813,1.192)
  const shed=store('weigh-house-wing',[9880.39,17526.47,9884.69,17527.03],3.73,2.91,1.25,boards,tile)
  loading(shed.front,0,2.04,2.23)
  light(shed.ends[-1],0,1.77,1.13,.73,2)
  // W.M. marked beside the little rectangle. The plate is flush with
  // the ground. The balance stand is guessed against the office wall.
  const apron=run(9885.55,17523.64,9887.81,17523.94)
  for(let i=0;i<8;i++){
    const z=-.252-i*.503,left=groundLevel(apron,-1.13,z),right=groundLevel(apron,1.13,z)
    apron.box(0,(left+right)/2-.016,z,2.26,.092,.491,i%2?'#615e57':'#56534e',
      0,Math.atan2(right-left,2.26))
  }
  const gauge=face(office.ends[1],1.345,.208)
  gauge.box(0,.519,0,.24,1.116,.252,iron)
  gauge.box(0,1.114,0,.54,.176,.311,oak)
  gauge.box(0,1.302,0,.662,.057,.074,iron)
  gauge.box(.159,1.302,0,.087,.138,.132,'#a28349')
  gauge.obstacle(0,0,.34,.315)
}

function quayRange(){
  const quay=store('quay',[9865.32,17534.79,9848.96,17532.05],8.15,4.62,2.67,boards,tile)
  for(const f of [quay.front,quay.rear,...Object.values(quay.ends)]){
    f.course({y:-.8865,z:.029,height:3.227,depth:.142,material:rubble})
    for(let i=0;i<20;i++)f.course({y:.82+i*.188,z:.018,height:.159,depth:.069,
      material:i%3?'#796759':'#726053'})
  }
  for(const k of sides){
    loading(quay.front,k*4.144,2.823,2.851)
    light(quay.rear,k*5.473,2.62,1.624,1.04,4)
    light(quay.ends[k],0,5.268,1.35,.969)
    for(const x of [-2,2])light(quay.ends[k],x,2.614,1.54,1.107)
  }
  light(quay.front,0,2.476,1.71,1.194)
  // High boarded loading leaf above the narrow water-side apron.
  quay.rear.door({id:'quay-leaf',x:0,width:2.61,height:2.52,sill:.792,
    kind:'boarded',paired:true,paint:oak,trim:frame})
  quay.rear.box(0,.712,.112,2.91,.161,.322,oak)
  quay.rear.box(0,3.48,.063,3.07,.224,.237,oak)
  const lean=store('quay-return',[9843.83,17539.47,9847.52,17540.04],1.963,3.64,.82,red,slate)
  loading(lean.rear,0,1.496,2.098)
}

export function lowerWharf(g){
  parcel([[9860,17517],[9882,17515],[9890,17520],[9888,17536],[9866,17542],
    [9864,17533],[9849,17530],[9843,17535],[9839,17528],[9858,17525]],gravel)
  yardRange()
  weighHouse()
  quayRange()
  const west=store('west',[9838.67,17526.76,9848.43,17528.53],4.702,3.244,1.506,red,tile,[-1])
  loading(west.front,-1.16,2.43,2.32)
  for(const x of [-3.71,2.61])light(west.front,x,1.97,1.13,.94)
  light(west.rear,1.23,1.92,1.51,.78)
  const end=store('west-end',[9848.76,17526.97,9850.39,17527.27],3.074,2.486,.78,boards,slate,[1])
  loading(end.ends[1],0,1.08,1.878)
  const hut=store('hut',[9848.29,17520.89,9850.63,17521.25],3.032,2.476,.917,boards,tile)
  loading(hut.front,0,.941,1.936)
  light(hut.ends[1],0,1.631,.76,.634,2)
}
