import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {streetDormer} from '../../architecture/roofs/streetDormer.js'
import {joinedGable} from '../../architecture/gable.js'
import {tree,standard} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel,pasture} from '../../landscape/cover.js'
import {run,stack,gradedSill,slate,trim,sides} from '../../architecture/range.js'
import {belt,boundary,buff,house,lime,outbuilding,shell,sign,stone,tile,brick} from './oldHeadingtonFabric.js'

// Barton, c.1908. OS 25-inch SP 5507–5508, parcels 123–136 and
// Headington History, Barton Village Road (Coopers' cottage postcard
// caption and 1901 census). Restore the long orchard side of the lane
// before estate building. Cottage divisions and thatch are interpretive.
function manor(){
  // NHLE 1047369, SP5508007825. The sash front faces the garden.
  // Road side blind, except the attic. Use the short OS return in
  // place of the two infill houses of 2019–20. Stone tile inferred.
  const f=run(4072.1,-1316,4081.3,-1331.7)
  // Headington History, Barton Manor (c.1940, 1950s) and NHLE
  // 1047369. Exclude later east windows visible in September 2024.
  const ashlar=material('ashlar',buff),source='OS SP5507. NHLE 1047369. Headington History, Barton Manor and Prince’s Castle.'
  const plan={period:1905,source,inferred:'Pitch, cornice, stack positions and joinery inferred.'}
  const spec={...plan,id:'barton/manor',depth:7.25,eaves:5.86,wall:ashlar,
    gableEnds:sides,eavesTrim:false,roof:{rise:3.34,cover:material('slate',tile),parapet:true}}
  const dormers=[-5.9,0,5.9].map(x=>streetDormer(x,spec,{width:1.91,maxRise:.921}))
  // Reflect the garden dormers into the road frame before resolving
  // the valleys. Keep each window cut in its own facing instead.
  spec.roof.crossings=dormers.flatMap(({wing})=>[wing,{...wing,z:-spec.depth-wing.z}])
  const {front,rear,model}=streetRange(spec,f)
  for(const [i,x] of [-6.66,-2.19,2.19,6.66].entries()){
    rear.opening({id:'upper-'+i,kind:'sash',x,y:4.33,width:1.24,height:1.64,lights:3,rows:4})
    if(i===1)rear.door({id:'garden',x,width:1.2,sill:gradedSill(rear,x,1.27),height:2.27,fanHeight:.218,fanlight:'square'})
    else rear.opening({id:'room-'+i,kind:'sash',x,y:1.64,width:1.25,height:1.81,lights:3,rows:4})
  }
  for(const [i,side] of [front,rear].entries()){
    for(const [j,dormer] of dormers.entries())dormer.build(model,side,3*i+j)
    for(const [y,d] of [[5.62,.22],[5.81,.34],[6.19,.27]])side.box(0,y,.026,f.w+.17,.14,d,trim)
    side.box(0,6.03,-.096,f.w,.37,.29,ashlar)
  }
  f.box(-3.05,2.86,.09,1.51,7.16,.65,stone)
  f.obstacle(-3.05,.09,1.51,.65)
  f.box(-3.05,6.44,.06,1.71,.24,.86,trim)
  stack(f,-3.05,7.76,.01,3,brick)
  stack(f,7.93,8.93,-3.63,3,brick)
  parcel([[4047,-1339],[4052,-1355],[4078,-1344],[4055,-1304],[4043,-1310]],lawn)
  path([[4068,-1326],[4058,-1331],[4052,-1326],[4049,-1314]],1.8)
  // Headington History, Prince's Castle (9 Barton Village Road),
  // twin gables and sign above the door. Colours, fenestration inferred.
  const inn=run(4081.9,-1332,4088.5,-1343.7)
  const castle={...plan,id:'barton/princes-castle',depth:6.9,eaves:4.95,
    wall:material('render',lime),roof:{rise:3.12,cover:slate},gableEnds:sides}
  const gables=sides.map(k=>joinedGable(castle,{id:'head-'+k,x:k*inn.w/4,z:.088,width:inn.w/2,rise:3.12}))
  castle.roof.crossings=gables.map(g=>g.wing)
  const {front:bar,rear:yard}=streetRange(castle,inn)
  for(const g of gables)g.build(bar)
  for(const k of sides){
    const u=k*inn.w/8
    for(const x of [u,3*u])bar.opening({id:'chamber-'+x,kind:'casement',x,y:3.924,width:1.238,height:1.167,lights:2,rows:3})
    bar.opening({id:'public-'+k,kind:'casement',x:3*u,y:1.42,width:1.734,height:1.436,lights:3,rows:3})
    bar.door({id:'entry-'+k,x:u,sill:gradedSill(bar,u,1.11),width:.97,height:2.02,paint:'#3c493e'})
    yard.opening({id:'back-'+k,kind:'casement',x:3*u,y:1.43,width:1.34,height:1.18,lights:2,rows:3})
    yard.opening({id:'attic-'+k,kind:'casement',x:2*u,y:3.916,width:1.19,height:1.157,lights:2,rows:3})
    stack(inn,k*(inn.w/2-.714),7.769,-3.45,2,brick)
  }
  yard.door({id:'service',sill:gradedSill(yard,0,1.21),height:2.098,width:1.054,kind:'boarded'})
  sign(inn,'PRINCE’S CASTLE',3.51,3.04)
  path([[4089,-1336],[4083,-1339]],4.3)
  outbuilding(4092,-1351,4077,-1357,4.2)
  house(4098,-1357,4111,-1380,5.1,3.78,2.89,stone,4,'thatch')
}

function lowerFarm(s){
  // OS parcels 63–65 and 132, Headington History, Barton Farm,
  // 1898 map and 1911 sale plan. The narrow crossing and farm route
  // precede the modern estate. Infer an earth deck over the stone culvert.
  house(3939,-1841,3949,-1838,7.2,4.92,2.86)
  for(const r of [
    [3933,-1869,3953,-1864,6.5],[3935,-1851,3939,-1867,6],
    [3948,-1846,3952,-1862,3.2],[3939,-1845,3930,-1847,3.8]
  ])outbuilding(...r)
  parcel([[3932,-1850],[3937,-1868],[3951,-1864],[3946,-1844]],gravel)
  const brook=[[3871,-1809],[3908,-1792],[3928,-1788],[3938,-1785],[3993,-1751],[4028,-1731],
    [4052,-1726],[4096,-1727],[4152,-1727],[4169,-1739],[4189,-1737],[4219,-1723],[4265,-1696]]
  path(brook,3.2,{colour:'#686e4e',height:.3})
  path(brook,1.82,{colour:'#505f54',height:0,priority:4})
  path([[3928,-1781],[3929,-1793]],3.55)
  for(const x of [3926.5,3930.5])boundary([[x,-1784],[x+.78,-1792]],.57)
  belt(s,[[3942,-1790],[4021,-1742],[4053,-1732],[4144,-1733]],9,18)
  belt(s,[[3956,-1579],[3963,-1651],[3973,-1743]],7,22)
  // Nursery with three parallel glasshouses. The OS cross-hatching
  // records their position, not the detailed roof or frame construction.
  house(4179,-1666,4184,-1686,5,4.22,2.28,brick,2)
  outbuilding(4177,-1619,4179,-1629,7)
  for(const [a,b,w] of [[4163,-1614,13],[4154,-1605,29],[4150,-1592,32]]){
    const f=run(a,b,a+w,b+w*.22)
    shell(f,5,2.54,1.38,buff,'#72817b')
    for(let x=-f.w/2+.74;x<f.w/2;x+=1.51){
      f.box(x,1.59,.044,1.42,1.65,.059,'#6c7976')
      for(const k of sides)f.beam(x,2.61,k*2.55-2.5,x,4.02,-2.5,.093,trim)
    }
  }
}

export function barton(s){
  manor()
  lowerFarm(s)
  house(4071,-1256,4061,-1258,6.4,4.74,2.5)
  house(4056,-1278,4063.6,-1295,5.1,3.72,2.61,stone,3,'thatch')
  house(4064.4,-1296,4072.2,-1313.8,5.8,4.91,2.45,lime,3)
  outbuilding(4043,-1276,4046,-1286,4)
  house(4124,-1321,4124,-1336,8.1,5.3,3.02)
  outbuilding(4122,-1310,4104,-1314,4.8)
  outbuilding(4103,-1315,4091,-1317,4.2)
  outbuilding(4133,-1333,4156,-1320,5.3)
  house(4123,-1390,4116,-1375,5.2,4.8,2.49,lime,2)
  house(4116,-1399,4120,-1411,6.2,4.8,2.52,stone,2)
  house(4120,-1412,4120,-1425,5,3.66,2.84,stone,2,'thatch')
  house(4120,-1426,4120,-1439,5,3.84,2.71,stone,2,'thatch')
  house(4120,-1440,4117,-1448,5.6,4.46,2.21)
  house(4111,-1452,4096,-1463,4.3,3.89,2.7,lime,3,'thatch')
  house(4122,-1462,4126,-1447,6.8,5.05,2.79,stone,2)
  house(4101,-1468,4122,-1461,5.1,4.54,2.36,stone,3)
  house(3982,-1562,3999,-1558,6.1,4.4,2.52,brick,2)
  house(4129,-1428,4129,-1419,4.9,4.55,2.4)
  outbuilding(4129,-1434,4160,-1435,4.6)
  outbuilding(4163,-1413,4130,-1414,4.3)
  outbuilding(4159,-1419,4160,-1434,3.8)
  boundary([[4086,-1316],[4098,-1338],[4110,-1362]],1.04)
  boundary([[4103,-1309],[4084,-1312],[4072,-1287]],.81)
  boundary([[4116,-1360],[4128,-1352],[4127,-1341]],1.32)
  path([[4109,-1369],[4121,-1363],[4123,-1345],[4119,-1326],[4094,-1333]],2.83)
  path([[4084,-1310],[4088,-1322]],2.1)
  tree(s,4092,-1322,8.67)
  tree(s,4078,-1290,7.79)
  boundary([[4130,-1403],[4162,-1400],[4163,-1414]])
  boundary([[4095,-1348],[4070,-1356],[4053,-1316]],1.06)
  boundary([[4097,-1466],[4062,-1492],[4040,-1511]],.94)
  for(const [x,z] of [[4071,-1339],[4131,-1349],[4085,-1454],[4064,-1499],[4139,-1454],[3981,-1583]])tree(s,x,z,11.2)
  // Three orchards west of the cottages. Thin out near the curved lane.
  parcel([[3970,-1534],[4079,-1454],[4060,-1312],[3952,-1311],[3967,-1438]],pasture)
  for(let j=0;j<18;j++)for(let i=0;i<10;i++){
    const x=3968+i*12+2*Math.cos(j*7+i),z=-1510+j*12+1.6*Math.sin(17*i+j)
    if(x>3976-(z+1510)*.11&&x<Math.min(3978+(z+1510)*1.29,4070,4038-(z+1310)*.57)&&(i+7*j)%8)
      standard(s,x,z,4.9+Math.sin(i+5*j),'orchard',{spread:.75})
  }
}
