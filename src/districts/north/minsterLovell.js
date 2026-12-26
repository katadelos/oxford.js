import {range,light,entry,chimney,yard,fieldWall,stone,dress,iron} from './minsterVillage.js'
import {dormers} from './minsterRoofs.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {mainStreet,cottage} from './minsterStreet.js'
import {schoolhouse} from './minsterSchool.js'
import {crossings} from './minsterBridge.js'
import {site} from '../../core/site.js'
import {grid,world} from '../../survey/southRoads.js'
import {gradeTerrain,heightAt} from '../../landscape/terrain.js'
import {mill} from './minsterMill.js'
import {tree,broadleaf,willow} from '../../landscape/trees.js'
import {ivy} from '../../landscape/shoots.js'
import {path,parcel,lawn,pasture,gravel} from '../../landscape/cover.js'
import {run,face,pi,sides,pitch,gradedSill} from '../../architecture/range.js'
import {material,masonry} from '../../architecture/materials.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {hedge} from './duckWest.js'
import {newMinster} from './minsterNew.js'
import {littleMinster} from './minsterLittle.js'

export {minsterLovellDeck} from './minsterBridge.js'

const ash='#c3b399',trim='#d7c6a7',slab='#7a766b',oak='#56402e'
const slate='#53575a',dark='#372c22'

export function minsterLovell(g){
  approachLevels()
  swan()
  mainStreet()
  mill(g)
  villageGardens(g)
  vicarage(g)
  schoolhouse(g)
  guidePost(-19549.4,-4678,.05)
  littleMinster(g)
  windrushFarm(g)
  turnpike(g)
  grove(g)
  crossings()
}

// SP3111. The road descending from the school turns sharply onto
// the valley floor. Ease the break in the four-metre ground samples
// between the two measured grades. Retain the bank above the bend.
function approachLevels(){
  const west=heightAt(...world(-19326,-4605)),east=heightAt(...world(-19302,-4596.8))
  gradeTerrain(-19326,-4612,-19302,-4589,(x,z,h)=>{
    const [a,b]=grid(x,z),u=a+19314,v=b+4598-u*(u<0?7/12:.1)
    const t=Math.min(1,Math.max(Math.abs(u)/12,Math.max(0,Math.abs(v)-2)/5))
    const y=west+(east-west)*(u+12)/24
    return y+(h-y)*t*t*(3-2*t)
  })
  // The little pen on the rise above the water has a level yard
  // cut into the bank. Leave the fork and river grading intact.
  gradeTerrain(-19207,-4585,-19190,-4568,(x,z,h)=>{
    const [a,b]=grid(x,z)
    const d=Math.max(Math.abs(a+19198.36)-2.7,Math.abs(b+4577)-4.1)
    return h-Math.max(0,h-27)*Math.min(1,Math.max(0,1-d/4))
  })
}

// Swan Inn, HER MOX2498 and WODC Minster Lovell Character Appraisal
// p.1 photograph. The C16 gabled end overhangs its ground floor.
// Use the two detached ranges on the OS, excluding the modern hotel.
// Colour of joinery and shape of inn board conjectural.
function swan(){
  const f=run(-19155.3,-4757.8,-19135.8,-4764.52)
  const g=face(f,2.63,-.57)
  g.w=14.28
  const source='NHLE 1053471, WODC p.1, OS 25-inch SP3111'
  const house=range('swan',null,5.22,4.49,3.34,source,
    {frame:g,ends:[1],buildRoof:dormers([-4.89,5.1],true)})
  for(const [x,n] of [[-5.04,3],[-1.89,2],[5.59,3]])light(house.front,'bar'+x,x,1.46,n*.51,1.23,n)
  light(house.front,'chamber',.24,3.917,1.46,.896,3,'fixed',2)
  for(const x of [-2.84,3.12])chimney(g,x,7.83,-2.61,2,false)
  for(const x of [0,3.03])entry(house.front,x?'tap':'porch',x,1.036,2.032)
  entry(house.rear,'yard',-.85)
  for(const x of [-5.29,-2.68,3.69]){
    light(house.rear,'lower'+x,x,1.46,1.36,1.17,3)
    light(house.rear,'upper'+x,x,3.59,1.12,1.09)
  }
  light(house.ends[1],'street',.06,3.66,1.12,1.16)
  const porch=face(g,0,1.5)
  for(const k of sides){
    masonry(porch,k*.904,.86,-.75,.493,3.03,1.5,ash)
    porch.obstacle(k*.904,-.75,.493,1.5)
    porch.box(k*.904,2.38,-.68,.59,.17,1.64,trim)
  }
  pitch(face(porch,0,-.74,pi/2),0,2.48,0,1.76,2.25,1.18,slab,ash)
  // Jetty beam, close studding and collar truss seen above the lane.
  const wing=face(f,-7.15,.236)
  const ground=building(wing,{id:'minster-lovell/swan/jetty',period:1905,source,
    inferred:'Jetty throw, joist ends and yard lights',width:5.29,depth:5.7,eaves:4.87,
    wall:stone,roof:{rise:3.31,cover:slab}})
  wing.block(0,-2.85,5.29,5.7)
  const bar=ground.elevation('bar',wing,{skin:true,base:-1.53,top:2.46})
  wing.box(0,.465,-2.93,5.29,3.99,5.54,stone)
  light(bar,'five',0,1.38,2.38,1.15,5,'fixed',2)
  const jetty=face(wing,0,.52),plaster=material('render','#ddd1b8')
  gableFace(jetty,{width:5.34,base:2.46,eaves:4.87,rise:3.31,wall:plaster})
  const front=ground.elevation('jetty',jetty,{width:5.34,base:2.46,top:8.18,wall:plaster})
  front.box(0,3.665,-3.22,5.34,2.41,6.12,plaster)
  pitch(face(front,0,-3.14,pi/2),0,4.87,0,6.28,5.38,3.31,slab,plaster,[-1])
  for(const y of [2.46,4.85,6.23,7.27]){
    const w=y<5?5.44:y<7?3.17:1.55
    front.box(0,y,.055,w,.2,.19,dark)
  }
  for(const k of sides){
    front.beam(k*2.656,4.86,.067,0,8.17,.067,.19,dark)
    for(const x of [.98,2.55])front.box(k*x,3.67,.079,.166,2.43,.181,dark)
    for(const y of [2.46,4.85])front.box(k*2.659,y,-3.13,.174,.209,6.39,dark)
    for(let i=1;i<=4;i++)front.box(k*2.665,3.67,-i*1.32,.148,2.43,.175,dark)
    front.beam(k*2.495,2.432,-.045,k*2.495,1.91,-.617,.173,dark)
  }
  light(front,'oriel',0,3.91,1.62,1.32,3,'fixed',3)
  for(const x of [-1.97,-.76,.76,1.97])front.box(x,2.349,-.23,.15,.18,.67,dark)
  // Stable yard left accessible from the west.
  const stall=yard('swan/stables',[-19158.7,-4765.9,-19132.4,-4774.48],5.35,3.48,2.61,'loft')
  for(const x of [-10.92,.21,10.91])light(stall,'manger'+x,x,1.72,1.18,.874,2,'fixed')
  yard('swan/coach-house',[-19158.7,-4793.3,-19136.5,-4798.3],2.8,2.74,1.55,'cart')
  yard('swan/store',[-19143.9,-4787.1,-19142.6,-4781],3.55,2.48,1.59)
  fieldWall([[-19159,-4766],[-19161,-4772],[-19159,-4773],[-19159,-4778]])
  fieldWall([[-19159,-4782],[-19159,-4793]])
  path([[-19171,-4747],[-19165,-4757],[-19165,-4778],[-19155,-4780],[-19146,-4778]],2.63)
  parcel([[-19162,-4766],[-19159,-4795],[-19138,-4800],[-19133,-4771]],gravel)
  const sign=face(f,-9.393,1.58)
  sign.box(0,1.97,0,.164,4.56,.152,oak)
  sign.box(.48,3.994,0,1.3,.132,.167,oak)
  for(const x of [.35,.933])sign.box(x,3.793,0,.046,.4,.052,dark)
  sign.box(.641,3.21,0,.95,.91,.123,oak)
  sign.sign('SWAN INN',.641,3.21,.069,.851,.626,'#344738','#edd59f')
  sign.obstacle(0,0,.194,.194)
  // NHLE 1300729, the worn octagonal foot only. The cross was
  // already lost. A guide post stands apart at the branching roads.
  const base=site(0,0,-19167.9,-4749)
  for(const [y,r,R,h] of [[.04,.99,1.08,.38],[.31,.81,.964,.183],
    [.473,.792,.79,.145],[.592,.65,.791,.106],[.768,.613,.64,.269]])
    base.cyl(0,y,0,r,R,h,ash,8)
  base.box(0,.907,0,.323,.01,.308,dark)
  base.obstacle(0,0,1.86,1.86)
  guidePost(-19169,-4736,-.45)
  parcel([[-19178,-4753],[-19154,-4759],[-19137,-4765],[-19127,-4763],
    [-19141,-4754],[-19157,-4740],[-19161,-4730],[-19166,-4732],[-19173,-4741]],gravel)
}

function guidePost(a,b,turn){
  const f=site(0,0,a,b,turn)
  f.box(0,1.47,0,.185,3.73,.176,trim)
  f.ball(0,3.39,0,.132,.132,.132,oak)
  for(const k of sides){
    f.box(.762*k,2.966,0,1.52,.248,.121,trim)
  }
  f.box(.016,2.676,-.613,.111,.222,1.24,trim)
  f.obstacle(0,0,.19,.19)
}

// Richly planted little front strips in the photograph captioned
// “Minster Lovell in 1900”, Catesby Design & Access Statement p.12.
// The end stack, swept dormers and low clipped hedge give the view
// east from the Swan. Flower types, plots and climbing plants inferred.
function villageGardens(g){
  const f=run(-19096.1,-4781.35,-19070.49,-4791.82)
  // One climber turns over the west door head. At the far party
  // line the dense plant comes out in front of the eave.
  ivy(f,[[-9.84,1.21,.031,.29,1.24],[-9.16,2.45,.08,.81,.244],
    [-3.31,1.33,.025,.332,1.17],[-3.11,.36,.241,1.361,.292],
    [2.11,.84,.076,.488,.948],[4.32,1.68,.13,.916,1.84],[4.91,2.96,.493,1.14,.48],
    [11.09,1.17,.04,.258,1.21],[-11.27,.36,.258,1.52,.312]])
  for(const [a,b] of [[-13.61,-9.61],[-6.16,8.47],[10.22,13.71]]){
    hedge([f.point(a,1.73),f.point(b,1.73)],.59)
    parcel([f.point(a,.01),f.point(a,1.94),f.point(b,1.94),f.point(b,.01)],lawn)
    ivy(f,[[(a+b)/2,.3,1.88,(b-a)/2-.34,.188]])
  }
  path([f.point(-12.63,.89),f.point(10.23,.89)],.83)
  path([f.point(-8.03,.43),f.point(-7.83,3.86)],1.73)
  for(const points of [
    [[-19129,-4773],[-19137,-4799],[-19109,-4805],[-19095,-4809],[-19058,-4819]],
    [[-19105,-4779],[-19114,-4803]],[[-19085,-4793],[-19093,-4809]],
    [[-19070,-4798],[-19077,-4814]],[[-19054,-4806],[-19058,-4819]],
    [[-19028,-4815],[-19036,-4832],[-19069,-4822]],
    [[-19047,-4825],[-19030,-4834],[-19017,-4837],[-19022,-4855]],
    [[-18991.34,-4812.56],[-18983,-4792],[-19065,-4760],[-19084,-4752],[-19094,-4774]],
    [[-19052,-4780],[-19046,-4768]],[[-18907,-4842],[-18898,-4826],[-18915,-4821]],
    [[-18875,-4851],[-18867,-4839],[-18897,-4826]],
    [[-18970,-4792],[-18957,-4758],[-18883,-4780],[-18818,-4793]],
  ])hedge(points,1.19)
  for(const points of [
    [[-19104,-4781],[-19111,-4803],[-19063,-4819],[-19053,-4801]],
    [[-19092,-4774],[-19006,-4808],[-18992,-4791],[-19077,-4758]],
    [[-18966,-4822],[-18904,-4847],[-18892,-4827],[-18948,-4805]],
  ])parcel(points,lawn)
  for(const [a,b,h] of [[-19043,-4816,8.97],[-19023,-4834,12.4],[-19016,-4800,7.9],
    [-18980,-4862,11.3],[-18921,-4860,9.41],[-18951,-4831,6.75],[-18990,-4796,8.82],
    [-19096,-4804,10.62],[-19122,-4785,9.84],[-19178,-4771,10.7],[-19083,-4761,7.91],
    [-18912,-4891,13.65],[-18820,-4880,9.43],[-18919,-4814,11.62],
    [-19122,-4721,10.3],[-19113,-4743,8.23]])broadleaf(g,a,b,h,true)
}

function orchard(g,corners,trees){
  parcel(corners,pasture)
  for(const [x,z] of trees)broadleaf(g,x,z,4.76+Math.sin(x+z)*1.19,true)
}

// The vicarage lies south of the approach. The second roof to
// the north on the conservation area plan is a later addition.
// OS 25 inch 138–141, 172a. The stables and coach-yard entries,
// windows of the vicarage and species in the orchard are inferred.
function vicarage(g){
  const vicar=range('vicarage',[-18684.1,-4889.8,-18699.6,-4889.5],10.28,6.48,2.96,
    'OS SP3211, 139 and garden wall 140, WODC appraisal plan',{ends:sides})
  const v=vicar.front
  for(const x of [-5.72,-2.98,2.98,5.72]){
    for(const y of [1.81,4.95]){
      light(v,'front'+x+'-'+y,x,y,1.29,1.91,3,'sash',4)
      light(vicar.rear,'garden'+x+'-'+y,x,y,1.14,1.77,3,'sash',4)
    }
  }
  light(v,'landing',0,4.95,1.14,1.91,3,'sash',4)
  entry(v,'hall',0,1.26,2.29,'panelled','#40483d',.41)
  entry(vicar.rear,'lawn',0,1.67,2.54,'glazed','#ece3cc')
  for(const k of sides){
    chimney(v,k*6.92,9.44,-5.14,3)
    light(vicar.ends[k],'attic',0,7.38,1.06,1.32,2,'sash',4)
    for(const y of [1.63,4.85])light(vicar.ends[k],'side'+y,2.63,y,1.17,1.52,3,'sash',4)
    v.box(k*1.08,1.43,1.11,.231,2.98,.237,dress)
    v.box(k*1.08,2.76,1.11,.34,.155,.339,dress)
    v.box(k*1.08,.17,1.11,.385,.48,.381,dress)
  }
  v.box(0,2.98,.712,2.65,.217,1.57,dress)
  v.box(0,3.131,.72,2.81,.11,1.66,'#626363')
  // The lane outbuilding stands apart at the bend. The hatched
  // spurs flanking 139 are short, leaving the garden prospect open.
  yard('vicarage/carriage',[-18770.6,-4894.8,-18773.1,-4884.8],5.49,2.84,1.94,'cart')
  for(const k of sides){
    const a=face(v,k*8.61,-3.65)
    a.w=1.72
    const spur=range('vicarage/'+(k>0?'west':'east'),null,2.81,3.14,1.03,
      'OS 139, side projections. Roof forms estimated',{frame:a})
    entry(spur.front,'side',0,.814)
  }
  fieldWall([[-18704.83,-4896.2],[-18702,-4842],[-18652,-4844],[-18651,-4900]])
  fieldWall([[-18651,-4900],[-18666,-4900]])
  fieldWall([[-18704.83,-4896.2],[-18695,-4898.53]])
  path([[-18689,-4905],[-18691,-4899],[-18691.85,-4889.8]],2.35)
  parcel([[-18657,-4899],[-18655,-4845],[-18701,-4843],[-18704,-4899]],lawn)
  for(const [x,z,h] of [[-18661,-4857,12.2],[-18688,-4861,9.3],[-18659,-4871,9.6],
    [-18698,-4896,9.8],[-18728,-4907,10.8],[-18765,-4887,9.11]])broadleaf(g,x,z,h)
  orchard(g,[[-18746,-4942],[-18638,-4979],[-18637,-4950],[-18739,-4914]],[
    [-18738,-4935],[-18724,-4941],[-18708,-4947],[-18693,-4951],[-18675,-4956],
    [-18661,-4961],[-18645,-4966],[-18733,-4921],[-18715,-4927],[-18699,-4932],
    [-18684,-4938],[-18668,-4942],[-18652,-4948],[-18640,-4954]])
  hedge([[-18754,-4944],[-18738,-4914],[-18637,-4950]])
  hedge([[-18766,-4962],[-18791,-4936],[-18815,-4913],[-18862,-4887]])
}

// OS parcels 93, 96, 97. Windrush Farmhouse, WODC 18/76 and
// barn 18/77. Four bays in the older range. The two-bay wing has
// early C19 sashes. Infer the older doorway and windows beneath
// later work, the farmyard sheds and the keeper's hut on the corner.
function windrushFarm(g){
  const source='OS 25-inch SP3210 Windrush Farm 97, WODC 18/76–77'
  const core=range('windrush/farmhouse',[-19000.11,-4487.57,-18974.12,-4491.99],7.81,5.41,3.7,source)
  const farm=core.front
  for(const x of [-8.94,-4.17,7.41,10.69]){
    light(farm,'room'+x,x,1.54,x<0?1.56:1.68,1.29,3)
    light(farm,'bed'+x,x+.29,4.27,1.47,1.24,3)
    light(core.rear,'yard'+x,-x,4.19,1.2,1.146)
  }
  entry(core.rear,'service',2.23)
  for(const x of [-11.93,-2.68])chimney(farm,x,9.11,-3.905,2,false)
  // The projection is offset towards the east barn. The little
  // step on the 97 hatch puts the entry to one side of its centre.
  const bay=face(farm,2.19,5.38)
  bay.w=6.75
  const hall=range('windrush/hall',null,5.38,5.25,2.61,source,{frame:bay,ends:sides})
  light(hall.front,'upper',.91,4.064,1.51,1.36,3)
  light(hall.front,'parlour',-1.57,1.62,1.58,1.34,3)
  for(const k of sides)light(hall.ends[k],'side',0,3.98,1.06,1.29)
  const sill=gradedSill(bay,.91,1.57)
  historicDoor(hall.front,{id:'hall',x:.91,sill,width:1.57,height:2.49,
    head:'pointed',rise:.42,boards:9,hardware:'strap'})
  bay.box(.91,sill-.19,.251,2.19,.364,.716,dress)
  const houseEnd=range('windrush/wing',[-19006.19,-4478.34,-18996.12,-4480.13],6.41,5.71,2.91,source,
    {ends:[-1],wall:material('ashlar','#c6b596')})
  const wing=houseEnd.front
  entry(wing,'entry',-1.74,1.09,2.25,'panelled','#384537')
  light(wing,'parlour',1.74,1.58,1.48,1.69,4,'sash',4)
  for(const k of sides){
    light(wing,'bed'+k,k*1.74,4.46,1.48,1.69,4,'sash',4)
    chimney(wing,k*4.53,8.62,-3.205,2)
  }
  light(houseEnd.ends[-1],'lane',-.31,4.52,1.31,1.47,4,'sash',4)
  yard('windrush/cross-barn',[-19000.11,-4487.57,-19001.91,-4498.45],7.49,4.64,2.86,'loft')
  yard('windrush/coach',[-19006.3,-4519.4,-19011.2,-4519.1],9.18,3.11,2.31,'cart')
  yard('windrush/byre',[-19007,-4501.1,-19007.5,-4509.55],6.64,3.24,2.42,'stable')
  // Long open-front implement shed. Keep the bays open to the court.
  const shed=run(-19003.6,-4523.5,-18969,-4529.6)
  const m=building(shed,{id:'minster-lovell/windrush/cart-shed',period:1905,source,
    inferred:'OS broken line on court. Post spacing and ties estimated.',width:shed.w,depth:4.41,eaves:3.81,wall:stone})
  m.elevation('court',shed)
  shed.footprint(0,-2.205,shed.w,4.41)
  shed.box(0,1.37,-4.21,shed.w,4.88,.4,stone)
  shed.obstacle(0,-4.21,shed.w,.4)
  pitch(shed,0,3.81,-2.205,shed.w,4.41,2.72,slab,stone)
  for(let i=0;i<=8;i++){
    const x=(shed.w-.44)*(i/8-.5)
    shed.box(x,1.58,-.23,.238,4.21,.236,oak)
    shed.obstacle(x,-.23,.243,.243)
    shed.box(x,3.61,-2.22,.215,.288,4.37,oak)
    shed.beam(x,2.73,-.23,x,3.61,-1.31,.137,oak)
  }
  shed.box(0,3.69,-.23,shed.w,.26,.26,oak)
  yard('windrush/calf',[-18964.9,-4518.2,-18963.9,-4509.3],5.13,3.11,2.19,'stable')
  yard('windrush/barn',[-18965.2,-4495.1,-18959.9,-4474.6],6.38,4.65,3.19,'loft')
  yard('windrush/stables',[-18963.9,-4472.7,-18960.3,-4452.8],5.89,3.84,2.77,'stable')
  yard('windrush/wood',[-18980,-4457.9,-18973,-4459],3.29,2.41,1.59)
  cottage('windrush/lodge',[-19032.3,-4525.8,-19019.6,-4521.7],5.82,4.13,2.64,
    [[-4.53,1.32],[-.47],[3.77,1.24]],[[-2.87,1.09],[3.77,1.24]],[[-5.79,2]],{source})
  yard('windrush/turn',[-19013.2,-4405.4,-19008.4,-4404.1],5.24,2.77,1.99)
  path([[-19026,-4499],[-19011,-4499.42],[-19005,-4499.84],[-18999,-4501],
    [-18976,-4505],[-18967,-4513]],2.43)
  path([[-19017,-4472],[-19001,-4476],[-18990,-4479],bay.survey(.91,.48)],1.91)
  parcel([[-19005,-4518],[-18970,-4527],[-18965,-4501],[-19002,-4491]],gravel)
  fieldWall([[-19010.93,-4497.2],[-19008.65,-4481.22],[-19004.99,-4481.91]])
  // OS 97. The partition runs out from the house. Leave the way
  // from the lane to the east door open between the two returns.
  fieldWall([[-18992.27,-4488.92],[-18990.67,-4480.61]],1.04,true)
  fieldWall([[-18990.04,-4477.48],[-18981,-4433],[-18999,-4428]])
  hedge([[-19037,-4418],[-19022,-4473],[-19009,-4429],[-19005,-4413]])
  orchard(g,[[-18965,-4472],[-18905,-4484],[-18869,-4389],[-18958,-4401]],[
    [-18951,-4464],[-18933,-4468],[-18922,-4471],[-18944,-4446],[-18925,-4453],
    [-18909,-4454],[-18947,-4429],[-18928,-4430],[-18909,-4434],[-18897,-4436],
    [-18949,-4410],[-18931,-4413],[-18911,-4414],[-18892,-4419],
    [-18914,-4397],[-18892,-4399],[-18879,-4404]])
  for(const [x,z,h] of [[-19024,-4424,11.1],[-19014,-4435,11.71],[-19020,-4454,8.83],
    [-19020,-4438,11.3],[-19008,-4419,10.2],[-19036,-4430,12.41],
    [-19069,-4530,10.72],[-19134,-4554,11.1],[-19176,-4568,8.3],
    [-19243,-4574,13.11],[-19251,-4581,8.86]])tree(g,x,z,h)
  for(const [x,z,h] of [[-19158,-4590,10.41],[-19170,-4611,12.19],[-19160,-4628,8.08],
    [-19228,-4622,9.61],[-19221,-4606,8.91],[-19252,-4611,12.21]])willow(g,x,z,h)
  for(const [x,z,h] of [[-19192,-4597.2,7.62],[-19184,-4593.1,5.93],
    [-19189,-4594.8,3.83],[-19224,-4604.92,6.83],[-19169,-4612.6,4.6]])
    broadleaf(g,x,z,h,true)
  yard('bridge/fold',[-19220.1,-4579.22,-19214.41,-4579.38],4.29,2.59,1.86)
  yard('bridge/store',[-19209.44,-4570.66,-19214.04,-4571.98],3.76,2.32,1.58)
  yard('bridge/pen',[-19200.36,-4579.8,-19199.52,-4573.72],3.24,2.41,1.69)
}

// Mile stones beside parcels 67 and 90. The distances are printed
// on the OS. Low rounded stones and the arrangement of the lettering
// are inferred, as are the period trade boards and the chapel windows.
function milestone(x,z,angle,witney){
  const f=site(0,0,x,z,angle)
  f.box(0,.391,0,.813,1.37,.34,ash)
  f.cyl(0,1.064,0,.407,.407,.34,ash,16,0,pi/2)
  f.sign('BURFORD '+(7-witney),0,.947,.175,.721,.154,ash,dark)
  f.sign('WITNEY '+witney,0,.696,.175,.72,.151,ash,dark)
  f.obstacle(0,0,.81,.34)
}

function turnpike(g){
  milestone(-19882,-4496,-.32,3)
  milestone(-18310,-4252,.24,2)
  // The acute inside corner follows the return down Brize Norton Road.
  // NHLE 1200423 dates the porch, modern cross-windows and casements
  // to C20. Retain the four bays without assuming that joinery in 1905.
  const source='OS 25-inch SP3110 plot 84, NHLE 1200423'
  const lime=material('rubble','#e2d9be')
  const inn=range('white-hart',[-19496.94,-4504.41,-19513.72,-4507.65],6.18,5.74,3.49,source,
    {ends:[-1],wall:lime,inferred:'Earlier window divisions, stack height, inn board, stable doors'})
  const hart=inn.front,green='#35483f'
  for(const [i,x] of [-6.24,-2.39,1.38,6.26].entries()){
    light(hart,'bed-'+i,x,4.52,1.36,1.36,3)
    light(hart,'bar-'+i,x,1.63,i===1?1.83:1.49,1.45,i===1?4:3)
  }
  entry(hart,'public',3.81,1.11,2.16,'panelled',green,.31)
  hart.sign('WHITE HART INN',-.74,3.183,.091,5.24,.545,green,'#eddcb3')
  for(const x of [-7.91,-1.14])chimney(hart,x,9.23,-3.09,2)
  entry(inn.rear,'yard',-1.53)
  for(const x of [-6.04,1.23])light(inn.rear,'back'+x,x,1.51,1.47,1.23,3)
  const end=inn.ends[-1]
  for(const y of [1.54,4.46])light(end,'gable'+y,.31,y,1.36,1.42,3)
  end.sign('WHITE HART',.31,6.38,.127,2.61,.486,green,'#f1dbad')
  // Bracket tied to the gable, with the foot clear of the posting box.
  end.box(-2.21,3.77,.762,.088,.105,1.67,iron)
  end.beam(-2.21,4.27,.03,-2.21,3.77,1.41,.058,iron)
  for(const z of [.52,1.35])end.box(-2.21,3.61,z,.039,.33,.04,iron)
  const board=face(end,-2.21,.934,pi/2)
  board.box(0,2.99,0,1.04,.928,.127,oak)
  for(const k of sides)face(board,0,k*.07,k<0?pi:0).sign('WHITE HART',0,2.99,.013,1.01,.834,green,'#eddcb3')
  const back=range('white-hart/return',[-19505.74,-4486.47,-19498.21,-4498.41],5.23,4.74,2.76,source,
    {wall:lime,ends:[-1]})
  entry(back.front,'passage',-4.95)
  for(const x of [-1.32,3.86])light(back.front,'tap'+x,x,1.57,1.29,1.27)
  for(const x of [-4.9,.06,4.13])light(back.front,'bed'+x,x,3.78,1.14,1.13)
  light(back.ends[-1],'loft',0,3.65,1.13,1.15)
  entry(back.rear,'stable',.13)
  chimney(back.front,-6.42,7.5,-2.62,2)
  yard('white-hart/stable',[-19534.37,-4506.79,-19515.08,-4502.74],4.13,3.21,2.15,'stable')
  parcel([[-19534,-4516],[-19497,-4509],[-19498,-4502],[-19533,-4508]],gravel)
  parcel([[-19517,-4502],[-19504,-4499],[-19512,-4486],[-19519,-4490]],gravel)
  fieldWall([[-19518,-4502],[-19518,-4491],[-19510,-4488]],1.24,true)
  yard('white-hart/letter-box',[-19467.9,-4509.3,-19460,-4508.11],4.87,2.54,1.61,'store',slate)
  const post=site(0,0,-19484.8,-4510.8,.2)
  post.box(0,.568,0,.211,1.82,.209,oak)
  post.box(0,1.16,.15,.379,.604,.261,'#933b29')
  post.box(0,1.28,.295,.274,.06,.036,dark)
  post.obstacle(0,.06,.39,.29)
  guidePost(-19488,-4517,.144)
  newMinster(g)
}

// The Grove, OS 25-inch 164, 165 and 191. Deciduous planting
// follows the long bend, with conifers concentrated by the road.
// Poplars and the small pumping house by the spring are labelled.
// Trees represent the mapped stands, not individually identified stems.
function grove(g){
  const floor={colour:'#657640',height:.194}
  parcel([[-19371,-5196],[-19359,-5218],[-19316,-5172],[-19291,-5136],
    [-19289,-5066],[-19285,-4971],[-19310,-4964],[-19322,-5094]],floor)
  for(const [x,z,n,dx,dz] of [
    [-19353,-5206,8,6.73,8.79],[-19336,-5205,7,5.18,8.73],
    [-19348,-5186,7,4.52,9.88],[-19319,-5157,6,4.71,8.22],
    [-19312,-5112,12,.43,12.06],[-19300,-5044,7,1.18,11.12]
  ]){
    for(let i=0;i<n;i++){
      const a=x+i*dx+3.41*Math.sin(i+x),b=z+i*dz+2.73*Math.cos(z-i)
      broadleaf(g,a,b,12.19+3.74*Math.sin(1.82*i+z))
    }
  }
  for(let i=0;i<14;i++)tree(g,-19291+2.75*Math.sin(i),-5089+i*8.21,
    12.53+3.1*Math.cos(i*2.19),0,true)
  for(let i=0;i<10;i++)broadleaf(g,-19769+7.61*i,-5009-8.51*i+2.25*Math.sin(i),11.2+3.33*Math.cos(i))
  const pump=range('grove/pump',[-19466.4,-5371.8,-19472.9,-5375.56],5.22,3.12,2.37,
    'OS 25-inch 164, 165. Spring and pump house',{cover:slate,ends:[1]})
  light(pump.front,'engine',-1.74,1.86,1.06,1.37,2,'fixed')
  light(pump.ends[1],'vent',0,3.61,.74,.82,1,'fixed',4)
  entry(pump.front,'plant',1.36,1.51,2.39)
  path([[-19470,-5396],[-19474,-5386],[-19471,-5373]],1.91)
  // Winding hedges mark the edges of the water meadows. Leave the
  // dotted footway and the approach to each reach clear of planting.
  const field={colour:'#a2a064',height:.226,priority:-2}
  parcel([[-19257,-4869],[-19267,-4925],[-19084,-4955],[-19049,-4886],
    [-19093,-4826],[-19193,-4795]],field)
  parcel([[-19574,-4895],[-19517,-4875],[-19451,-4752],[-19515,-4728],[-19571,-4755]],pasture)
  parcel([[-19312,-4662],[-19291,-4702],[-19243,-4733],[-19209,-4700],
    [-19220,-4652],[-19251,-4628]],pasture)
  for(const p of [
    [[-19267,-4925],[-19170,-4941],[-19077,-4954],[-18985,-4974]],
    [[-19075,-4951],[-19054,-4893],[-19048,-4881]],
    [[-19274,-4982],[-19265,-4921],[-19253,-4885]],
    [[-19231,-4823],[-19220,-4809],[-19216,-4804]],
    [[-19566,-4770],[-19514,-4742],[-19483,-4724]],
    [[-19473,-4720],[-19440,-4707],[-19414,-4694],[-19376,-4715],[-19353,-4741]],
    [[-19265,-4627],[-19294,-4637],[-19324,-4657]],
    [[-19149,-4733],[-19128,-4721],[-19030,-4738],[-18962,-4754]],
    [[-19026,-4790],[-19017,-4774],[-19003,-4745]]
  ])hedge(p,1.07)
  for(const [a,b,h] of [[-19060,-4524,10.36],[-19291,-4733,13.74],[-19261,-4699,11.82],
    [-19249,-4691,9.94],[-19237,-4680,8.52],[-19206,-4639,9.13],
    [-19165,-4672,8.43],[-19192,-4706,13.32],[-19143,-4724,9.58],
    [-19184,-4742,7.48],[-19132,-4803,12.87],[-19162,-4791,12.91],
    [-19177,-4818,14.57],[-19221,-4813,11.7],[-19247,-4874,10.46],
    [-19277,-4886,11.95],[-19261,-4901,13.58],[-19145,-4804,10.83],
    [-19138,-4785,9.28],[-19195,-4745,8.6],[-19079,-4743,7.94],
    [-19523,-4519,11.8],[-19563,-4511,10.95],[-19576,-4483,8.76],
    [-19467,-4524,10.68],[-19435,-4512,12.64],[-19408,-4508,10.28]])
    broadleaf(g,a,b,h)
}
