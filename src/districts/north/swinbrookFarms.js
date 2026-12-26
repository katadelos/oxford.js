import {range,window,door,chimney,cottage,shed,stone,oak,slab} from './swinbrookStone.js'
import {run,sides,iron,groundLevel,pitch,face} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {path,parcel,lawn,clay,gravel,oval} from '../../landscape/cover.js'
import {broadleaf,gardenTree,willow} from '../../landscape/trees.js'
import {dryWall} from './duckWalls.js'
import {fieldWall,gate} from './swinbrookWalls.js'

// The dotted southern edge of the long west fold on SP2812 runs
// to the short solid return. Read as a shelter open to the yard.
function foldShelter(){
  const s=run(-23061.02,-5755.37,-23033.43,-5755.21)
  const d=5.01,h=3.25,r=2.19,w=s.w
  const model=building(s,{id:'swinbrook/manor-shelter',period:1913,width:w,depth:d,
    source:'OS SP2812 plot 108',inferred:'Open front, seven bays, trusses and roof pitch estimated',
    eaves:h,wall:stone,roof:{rise:r,cover:slab}})
  const f=model.elevation('front',s)
  s.footprint(0,-d/2,w,d)
  s.box(0,h/2-.85,.22-d,w,h+1.7,.44,stone)
  s.obstacle(0,.22-d,w,.44)
  for(const k of sides){
    const x=k*(w/2-.22)
    s.box(x,h/2-.85,-d/2,.44,h+1.7,d,stone)
    s.obstacle(x,-d/2,.44,d)
  }
  pitch(s,0,h,-d/2,w,d,r,slab,stone)
  s.box(0,h-.12,-.19,w,.24,.26,oak)
  const bay=(w-.62)/7
  for(let i=0;i<7;i++){
    const x=(i-3)*bay
    f.part('bay-'+i,{kind:'passage',x,y:h/2,width:bay-.34,height:h-.27})
    if(!i)continue
    const p=face(s,x-bay/2,-.19),y=groundLevel(p,0)
    p.box(0,y+.05,0,.369,.49,.368,stone)
    p.box(0,(h+y)/2,0,.21,h-y-.38,.22,oak)
    p.obstacle(0,0,.37,.37)
    p.box(0,h-.12,.19-d/2,.21,.24,d,oak)
    p.beam(0,h,0,0,h+r-.16,.19-d/2,.14,oak)
    p.beam(0,h+r-.16,.19-d/2,0,h,.38-d,.14,oak)
    for(const k of sides)p.beam(0,h-1,0,k*.94,h-.18,0,.142,oak)
  }
  parcel([s.survey(-w/2,-d),s.survey(w/2,-d),s.survey(w/2,1),s.survey(-w/2,1)],clay)
}

// Manor Farm, SP2812 107–108. NHLE 1300614, the single-storey hall
// between unequal cross-wings. Omit the C20 porch and stone window.
export function manorFarm(s){
  const source='NHLE 1300614, OS SP2812 plot 108, Kelly 1911 p332'
  const inferred='Rear openings, stack placement and extent of later alterations uncertain'
  const {front:f,rear}=range('swinbrook/manor-hall',[-22992.6,-5713,-22986.4,-5712.7],
    5.66,3.41,2.82,{source,inferred,lights:[[-1.43,1.58],[1.61,1.51]]})
  door(f,-1.51)
  window(f,'hall',1.21,1.39,1.47,1.51,3)
  f.box(-1.5,2.51,.68,2.18,.143,1.65,slab,0,0,.293)
  for(const k of sides)f.box(-1.51+k*.92,1.079,1.34,.133,2.47,.132,oak)
  door(rear,-1.23)
  for(const k of sides){
    const a=k<0?-22992.58:-22979.1,z=k<0?-5711.4:-5709.85
    const wing=range(k<0?'swinbrook/manor-west':'swinbrook/manor-east',
      [a,z,a+.51,z-12.37],k<0?6.71:7.32,4.99,2.91,{source,inferred})
    const g=wing.ends[-1]
    window(g,'room',-1.44,1.51,1.38,1.37,2)
    window(g,'chamber',-.41,3.91,1.41,1.39,2)
    window(g,'attic',0,5.61,.92,1.13,1)
    if(k>0)door(g,1.34,1.17,'glazed')
    else window(g,'right',1.42,1.42,1.17,1.29)
    const outside=k<0?wing.rear:wing.front
    window(outside,'court',3.24,1.39,1.17,1.4)
    window(outside,'stair',1.14,3.19,.77,1.07,1)
    chimney(wing.front,3.9,-3.43,7.9,1.24,1.42)
  }
  cottage('swinbrook/manor-east-end',[-22978.96,-5711.61,-22968.8,-5711.19],
    5.31,3.94,2.81,[[-3.05,2],[-.81,0],[2.92,2]],[[1.61]])
  // Long backs facing the fields, two southward fingers, then
  // a break to the smaller western yard.
  shed('swinbrook/manor-barn',[-23013.6,-5755.16,-22989.61,-5755.24],5.28,4.13,2.74,1)
  shed('swinbrook/manor-barn-east',[-22989.61,-5755.24,-22960.06,-5755.36],5.28,3.88,2.71,1)
  shed('swinbrook/manor-partition',[-22985.16,-5740.51,-22985.33,-5755.16],4.51,3.48,2.23)
  shed('swinbrook/manor-byre',[-23008.1,-5740.71,-23008.14,-5755.14],5.73,3.23,2.2,1)
  shed('swinbrook/manor-cart',[-22966.83,-5748.64,-22969.65,-5734.94],5.13,3.77,2.42,-1)
  foldShelter()
  shed('swinbrook/manor-shelter-end',[-23033.43,-5755.21,-23021.27,-5755.15],4.91,3.17,2.33,1)
  shed('swinbrook/manor-yard',[-23031.23,-5737.49,-23017.2,-5739.92],3.43,2.71,1.91)
  shed('swinbrook/manor-fold',[-23043.1,-5726.62,-23065.71,-5723.61],4.02,2.97,1.97)
  parcel([[-23060,-5757],[-22964,-5756],[-22968,-5726],[-23013,-5731],[-23061,-5724]],clay)
  parcel([[-23063,-5720],[-22968,-5725],[-22971,-5699],[-23056,-5712]],lawn)
  path([[-22959,-5729],[-22972,-5731],[-23013,-5733],[-23049,-5730]],3.25)
  path([[-22966,-5689],[-22981,-5692],[-23011,-5698],[-23069,-5710],[-23082,-5691],[-23083,-5687]],2.95)
  path([[-22994,-5695],[-22994,-5707],[-22991,-5713]],1.52)
  fieldWall([[-22970,-5698],[-22991,-5701]],1.04)
  fieldWall([[-22996,-5702],[-23037,-5708],[-23065,-5713],[-23063,-5722]],1.14)
  fieldWall([[-23061,-5728],[-23061,-5757]],1.13)
  dryWall([[-22965,-5711],[-22965,-5722],[-22964,-5725]],1.19)
  gate([-22964,-5725],[-22964,-5733],1)
  // Vicarage, a private approach from the shared drive.
  cottage('swinbrook/vicarage',[-23094.64,-5669.4,-23091.82,-5686.46],9.36,5.71,3.47,
    [[-7.13,2],[-4.13,3],[.39,0,2],[3.88,3],[7.04,2]],[],true)
  shed('swinbrook/vicarage-wing',[-23102,-5688.14,-23101.36,-5692.83],5.31,4.1,2.54)
  path([[-23082,-5687],[-23091,-5680]],1.49)
  parcel([[-23117,-5698],[-23081,-5701],[-23079,-5673],[-23119,-5672]],lawn)
  for(const p of [[-23053,-5694,9.81],[-23018,-5687,8.9],[-23080,-5706,9.2],
    [-23009,-5727,7.72],[-22979,-5702,6.6]])broadleaf(s,...p)
}

// OS SP2812 plot 50: two yards against the bend, with the wider
// cart access from the uphill lane. Eastern cottage and back sheds
// belong to 67. No attribution of farms to named tenants.
export function lowerFarm(s){
  cottage('swinbrook/lower-house',[-22820.62,-5505.83,-22820.81,-5530.99],7.41,5.31,3.06,
    [[-10.12,2],[-6.68,2],[-2.98,0,1],[.54,2],[4.76,3],[8.78,2]],[[.47]],true)
  shed('swinbrook/lower-road',[-22872.24,-5516.12,-22859.86,-5512.88],5.03,3.41,2.18,1)
  shed('swinbrook/lower-west',[-22878.13,-5553.44,-22886.41,-5527.82],6.84,4.02,2.79,-1)
  shed('swinbrook/lower-shelter',[-22872.11,-5546.81,-22852.91,-5541.02],5.66,3.7,2.41,-1)
  shed('swinbrook/lower-barn',[-22852.91,-5541.02,-22832.24,-5534.97],5.05,3.14,1.83)
  shed('swinbrook/lower-end',[-22878.85,-5527.34,-22882.82,-5519.53],5.83,3.03,1.99)
  shed('swinbrook/lower-east',[-22816.91,-5537.1,-22810.81,-5551.51],6.91,3.49,2.31,1)
  shed('swinbrook/lower-store',[-22841,-5558,-22832,-5554],5.53,2.89,1.89)
  parcel([[-22878,-5524],[-22868,-5551],[-22820,-5538],[-22824,-5510]],clay)
  fieldWall([[-22822,-5505.7],[-22842,-5509.3],[-22854,-5512.2]],1.04)
  dryWall([[-22872.24,-5516.12],[-22890,-5521.36],[-22880,-5556]],1.18)
  gate([-22854,-5512.2],[-22859.86,-5512.88],-1)
  path([[-22857,-5509],[-22856,-5526],[-22845,-5530],[-22833,-5532.4],[-22822,-5534.1],[-22811,-5533]],3.19)
  cottage('swinbrook/east-lane',[-22819.9,-5654.3,-22804.3,-5650.65],6.32,4.69,2.51,
    [[-5.77,2],[-2.79,0,1],[.37,2],[3.17,0],[5.94,2]])
  shed('swinbrook/east-fold',[-22823.16,-5668.19,-22832.85,-5670.18],6.37,3.19,2.23)
  fieldWall([[-22836,-5652],[-22832,-5691],[-22819,-5688],[-22822,-5654]],1.09)
  for(const p of [[-22825,-5683,4.78],[-22828,-5677,4.16],[-22827,-5662,4.5]])gardenTree(s,...p)
  broadleaf(s,-22893,-5542,8.46)
  broadleaf(s,-22802,-5465,8.13)
  path([[-22938,-5573],[-22907,-5561],[-22881,-5552]],1.61)
}

// The smithy, two troughs and pump house are individually marked
// on SP2812. Smithy and yard adjusted to the fixed Fulbrook fork.
function trough(a,b,A,B){
  const t=run(a,b,A,B)
  t.box(0,.153,0,t.w,.54,.78,stone)
  for(const k of sides){
    t.box(0,.47,.34*k,t.w,.21,.104,stone)
    t.box(k*(t.w/2-.06),.47,0,.116,.21,.58,stone)
  }
  t.box(0,.445,0,t.w-.22,.062,.58,'#566258')
  t.obstacle(0,0,t.w,.78)
  oval(a,b,3.16,1.42,-t.yaw,gravel)
}
export function northLane(s){
  cottage('swinbrook/ford',[-22904.18,-5859.52,-22909.28,-5849.77],6.91,4.51,2.61,
    [[-3.82,2],[-.52,0,1],[3.27,2]])
  cottage('swinbrook/brook',[-22890.36,-5911.71,-22893.16,-5898.87],6.24,4.77,2.63,
    [[-4.55,2],[-1.89,0],[.92,2],[4.47,2]],[[1.31]])
  shed('swinbrook/brook-store',[-22886.39,-5934.72,-22886.13,-5929.09],6.29,2.77,1.92)
  shed('swinbrook/brook-byre',[-22878.51,-5935.25,-22878.22,-5930.16],5.85,2.59,1.83)
  fieldWall([[-22897,-5879],[-22871,-5884],[-22871,-5903],[-22878,-5910]],.97)
  path([[-22912,-5854],[-22907,-5852]],1.56)
  path([[-22902,-5890],[-22896,-5898],[-22893,-5903]],2.14)
  path([[-22892,-5934],[-22882,-5937],[-22863,-5942]],2.03)
  const {front:f,rear}=range('swinbrook/smithy',[-22902.08,-5991.45,-22903.16,-6000.94],
    8.72,3.81,2.66,{source:'OS 25-inch SP2812 Smithy and W.T., Kelly 1911 p332',
      inferred:'Door arrangement, forge flue, trough construction and exact offset from fork estimated'})
  door(f,-1.73,3.05,'boarded',2.74,oak)
  window(f,'bench',2.33,1.84,1.81,1.43,3,'fixed')
  chimney(f,3.71,-4.36,6.47,.84,2.07)
  rear.box(2.53,1.62,.21,2.03,3.57,.64,stone)
  for(const x of [-3.17,-2.41,-1.65])rear.box(x,2.89,.026,.138,.43,.067,iron)
  parcel([[-22915,-6004],[-22900,-6003],[-22902,-5984],[-22917,-5991]],gravel)
  shed('swinbrook/smithy-east',[-22891,-5996,-22892,-5984],5.06,2.86,1.97)
  fieldWall([[-22882,-5968],[-22875,-5988],[-22869,-6026],[-22895,-6020]],.87)
  trough(-22905.47,-5973.53,-22904.93,-5970.21)
  cottage('swinbrook/upper-west',[-22961,-6029,-22946,-6025],7.32,4.52,2.75,
    [[-5.35,2],[-1.61,0,1],[2.11,2],[5.31,2]])
  cottage('swinbrook/upper-east',[-22880.42,-6101.89,-22878.74,-6092.73],9.31,4.84,2.71,
    [[-2.83,2],[-.49,0,1],[2.51,2]])
  shed('swinbrook/upper-barn',[-22865,-6074,-22860,-6062],5.61,3.61,2.19,1)
  shed('swinbrook/park-yard',[-22854.86,-6030.89,-22861.32,-6048.83],3.77,3.07,1.89)
  path([[-22897,-6029],[-22884,-6033],[-22868,-6037],[-22858,-6039]],2.27)
  shed('swinbrook/upper-fold',[-22876,-6038,-22872,-6038.7],5.02,2.78,1.7)
  path([[-22919,-6088],[-22887,-6092],[-22879,-6095]],2.2)
  parcel([[-22882,-6099],[-22870,-6103],[-22861,-6076],[-22879,-6071]],clay)
  fieldWall([[-22889,-6084],[-22885,-6041],[-22857,-6048],[-22860,-6061]],1.13)
  shed('swinbrook/pump',[-22897,-6310,-22896,-6315],4.52,2.5,1.74)
  path([[-22875,-6303],[-22885,-6308],[-22896,-6313]],1.46)
  trough(-22852,-6350,-22850,-6353)
  shed('swinbrook/trough-shed',[-22857,-6353,-22850.9,-6349.1],4.74,2.67,1.67)
  cottage('swinbrook/spring',[-22816.26,-6400,-22805.34,-6416.01],6.73,4.64,2.43,
    [[-8.12,2],[-5.65,0],[-2.74,2],[.22,2],[3.67,0,1],[7.83,2]])
  shed('swinbrook/spring-barn',[-22823.54,-6418.96,-22834.44,-6404.01],5.73,3.4,2.73,-1)
  fieldWall([[-22836,-6406],[-22824,-6401]],.99)
  fieldWall([[-22805,-6417],[-22803,-6427],[-22818,-6437]],.99)
  for(const p of [[-22911,-5871,6.83],[-22884,-5948,6.03],[-22908,-6078,6.54]])willow(s,...p)
}
