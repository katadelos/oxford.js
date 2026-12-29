import {site} from '../../core/site.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {face,pi,sides,gradedSill,pitch,arch,iron,oak} from '../../architecture/range.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {boundary} from '../east/oldHeadingtonFabric.js'
import {rubble,dress,stoneSlates} from './standlakeFabric.js'
import {path,parcel,lawn} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

// NLS Berkshire OS 25-inch, SP4604, SP4701 and SP4501. Set out from
// each west end along its own axis. Keep all three different bell stages.
function range(g,id,source,x,z,width,depth,eaves,rise,cover=stoneSlates,turn=0){
  const f=face(g,x,z,turn)
  f.w=width
  return streetRange({id,source,period:1910,wall:rubble,depth,eaves,gableEnds:sides,
    roof:{rise,cover},inferred:'Heights, tracery patterns, timberwork and glazing are estimates.'},f)
}

function light(order,f,x,n=2,sill=1.32,h=2.92,w=n===1?.76:n===2?1.57:2.29){
  const rise=Math.min(h*.42,w*.584)
  const design=n===1?{}:{lights:Array.from({length:n},()=>({rise:.423,cusps:3}))}
  order.window(f,{id:'light-'+x+'-'+sill,x,sill,width:w,height:h,rise,design,
    glass:'#536066',pitch:.22,depth:.147,jamb:.118,mullion:.109})
  order.label(f,{x,spring:sill+h-rise,width:w+.227,rise:rise+.112,drop:.106})
  f.box(x,sill-.062,.047,w+.29,.125,.31,dress)
}

function props(order,f,axes){
  order.buttresses(f,{axes,base:-1,stages:[
    {width:.67,depth:.817,top:2.44,weather:.22},
    {width:.548,depth:.476,top:3.59,weather:.24}]})
}

function porch(f,x,d){
  const y=gradedSill(f,x,1.41)
  f.door({id:'porch',x,sill:y,width:1.41,height:2.27,kind:'boarded',paint:oak})
  for(const k of sides){
    f.box(x+k*1.27,.62,d/2,.32,2.39,d,rubble)
    for(const z of [.14,d/2,d-.14])f.box(x+k*1.27,2.14,z,.23,1.51,.23,oak)
    f.box(x+k*1.27,1.83,d/2,.41,.13,d,dress)
    f.obstacle(x+k*1.27,d/2,.34,d)
  }
  pitch(face(f,x,d/2,pi/2),0,2.84,0,d+.21,2.96,1.23,stoneSlates,rubble)
  arch(face(f,x,d),0,2.08,1.121,.674,.19,.186,dress)
}

// NHLE 1048342. The north porch, set between the aisle windows,
// faces the High Street. The glebe behind the transept remains open.
export function stMichael(s){
  const g=site(0,0,-4866.35,2370.64,-.148),order=gothicOrder(g,{style:'decorated'})
  const source='NLS OS SP4604, plot 120. NHLE 1048342.'
  const nave=range(g,'cumnor/st-michael/nave',source,11.58,3.97,16.66,7.94,8.96,1.55)
  for(const x of [-6.21,-2.16,1.91,6.03])
    nave.rear.opening({id:'clerestory-'+x,x,y:7.38,width:1.545,height:1.665,kind:'square',lights:2,trim:dress})
  for(const x of [-5.95,-1.33]){
    nave.front.opening({id:'clerestory-'+x,x,y:7.38,width:1.585,height:1.657,kind:'square',lights:2,trim:dress})
    light(order,nave.front,x,2,1.29,3.91)
  }
  for(const f of [nave.front,nave.rear]){
    f.box(0,8.74,.092,16.78,.167,.373,dress)
    f.box(0,9.01,.054,16.74,.43,.239,rubble)
    f.box(0,9.25,.05,16.84,.138,.332,dress)
  }
  const aisle=range(g,'cumnor/st-michael/aisle',source,11.58,-3.97,16.66,4.97,4.86,.88)
  for(const x of [-5.4,5.39])light(order,aisle.rear,x)
  porch(aisle.rear,1.21,2.52)
  const crossing=range(g,'cumnor/st-michael/transept',source,19.91,7.69,7.44,7.88,5.99,3.27,stoneSlates,pi/2)
  light(order,crossing.ends[-1],0,3,1.57,4.11,2.74)
  light(order,crossing.front,0)
  const chancel=range(g,'cumnor/st-michael/chancel',source,24.72,3.21,9.62,6.42,5.04,2.91)
  light(order,chancel.ends[1],0,3,1.32,3.79,2.613)
  for(const x of [-2.54,2.54])light(order,chancel.front,x)
  light(order,chancel.rear,-1.82,1)
  chancel.rear.door({id:'priest',x:.47,width:.91,height:2.08,kind:'boarded',paint:oak})

  // Three stages. Continue the belfry hood at the spring until it
  // meets the next elevation. Keep daylight behind the parapet.
  const w=6.5
  g.block(0,0,w,w)
  g.box(0,7.45,0,w,17.54,w,dress)
  for(const [h,extra] of [[5.71,.178],[11.37,.195],[15.96,.43]])
    g.box(0,h,0,w+extra,.198,w+extra,dress)
  for(let i=0;i<4;i++){
    const f=face(face(g,0,0,i*pi/2),0,w/2)
    lancet(f,0,12.12,1.83,3.11,2,1.016,true)
    order.label(f,{spring:14.214,width:2.146,rise:1.17,stops:false})
    for(const k of sides)f.box(k*2.207,14.214,.058,2.22,.13,.196,dress)
    for(let j=-4;j<=4;j++)f.box(j*.711,15.732,.124,.27,.37,.38,dress)
    f.box(0,16.59,-.136,w,.92,.34,rubble)
    f.box(0,17.08,-.136,w+.121,.162,.461,dress)
    if(i===3){
      f.box(0,1.114,.045,1.87,2.51,.119,oak)
      arch(f,0,2.291,.94,.896,.34,.216,dress)
      for(const k of sides)f.cyl(k*1.01,1.09,.157,.127,.127,2.398,dress,10)
      lancet(f,0,6.82,.77,3.03,1,.659)
    }
  }
  order.finish()
  const edge=[[-4884,2340],[-4877,2336],[-4877,2320],[-4858,2324]]
  const east=[[-4854,2325],[-4829,2332],[-4810,2353],[-4795,2378],[-4811,2399],[-4883,2403],[-4884,2340]]
  parcel([...edge,...east],lawn)
  boundary(edge,.99)
  boundary(east,1.07)
  path([[-4856,2311],[-4856,2338],g.survey(10.37,-11.47),g.survey(10.37,-8.94)],1.93)
  path([[-4856,2341],[-4873,2352],[-4873,2371],g.survey(-3.25,0)],1.29)
  for(const p of [[-4876,2344,8.4],[-4877,2391,11],[-4827,2391,8.7],[-4824,2352,10.8]])broadleaf(s,...p)
}

// NHLE 1048269 and Taunt CC97/02608 catalogue, west turret and
// pyramid cap before the 1932 restoration. Porch frame conjectural.
export function stPeter(s){
  const g=site(0,0,-3384.9,5123.61,-.128),order=gothicOrder(g)
  const source='OS SP4701, Wootton 149. NHLE 1048269. Taunt CC97/02608.'
  const nave=range(g,'wootton/peter/nave',source,6.54,3.85,13.08,7.7,4.55,3.35,'#8f5841')
  light(order,nave.front,-4.19,2)
  light(order,nave.front,4.17,3)
  porch(nave.front,-.74,1.893)
  light(order,nave.rear,1.93,3)
  props(order,nave.rear,[-1.31,.163,3.88,5.98])
  light(order,nave.ends[-1],0,3,1.174,2.89)
  light(order,nave.ends[-1],0,2,4.734,1.57,1.258)
  props(order,nave.ends[-1],[-3.36,3.36])
  const east=range(g,'wootton/peter/chancel',source,17.49,2.79,8.82,5.58,4.19,2.79)
  light(order,east.ends[1],0,2,1.21,3,1.92)
  light(order,east.front,-2,2,1.16,2.65)
  light(order,east.front,2.5,1,1.36,2.37)
  props(order,east.ends[1],[-2.39,2.39])
  const north=range(g,'wootton/peter/chapel',source,14.28,-3.63,6.83,3.16,3.51,1.36)
  light(order,north.rear,0,2,1,2.07)
  order.finish()
  const b=face(g,1.571,0)
  b.box(0,7.92,0,2.51,2.88,2.51,'#574d42')
  for(let i=0;i<4;i++){
    const f=face(face(b,0,0,i*pi/2),0,1.26)
    for(let j=-7;j<=7;j++)f.box(j*.165,8.32,.015,.154,2.045,.069,'#64584a')
    for(let j=0;j<6;j++)f.box(0,8.17+j*.177,.063,1.41,.143,.161,iron,0,0,.29)
  }
  b.box(0,9.36,0,2.71,.18,2.71,oak)
  b.cyl(0,10.73,0,.015,2.095,2.67,stoneSlates,4,0,0,pi/4)
  const yard=[[-3359,5123],[-3358,5149],[-3390,5151],[-3392,5116],[-3380,5103],[-3356,5103],[-3358,5119]]
  parcel(yard,lawn)
  boundary(yard,.912)
  path([[-3353,5122],[-3359,5121],[-3362,5124],[-3371,5128],g.survey(5.8,5.7)],1.42)
  broadleaf(s,-3384,5139,9.67)
}

// NHLE 1048397. Twin bellcote on the west gable, a small stair
// projection to the north and the single unbroken line of stone slates.
export function stLawrence(){
  const g=site(0,0,-5376.44,5430.33,-.29),order=gothicOrder(g)
  const nave=range(g,'bessels-leigh/lawrence','OS SP4501, 46. NHLE 1048397.',
    10.21,3.43,20.42,6.86,4.43,3.29)
  for(const x of [-8.1,-.91,7.81])light(order,nave.front,x,2,1.2,2.72)
  for(const x of [-6.98,5.21])light(order,nave.rear,x,2,1.17,2.74)
  for(const f of [nave.front,nave.rear])props(order,f,[-6.44,1.39,5.75])
  for(const k of sides)light(order,nave.ends[k],0,3,1.52,3.27)
  porch(nave.front,-4.135,2.13)
  nave.front.door({id:'priest',x:3.97,width:.916,height:2.091,kind:'boarded',paint:oak})
  nave.rear.box(-1.131,1.314,.427,1.563,4.416,.993,rubble)
  nave.rear.obstacle(-1.131,.427,1.563,.993)
  const b=nave.ends[-1]
  b.box(0,7.23,-.31,2.56,1.11,.932,dress)
  for(const x of [-1.1,0,1.1])b.box(x,8.406,-.31,.262,1.766,.81,dress)
  for(const x of [-.55,.55]){
    b.cyl(x,8.25,-.31,.183,.357,.575,iron,12)
    b.cyl(x,8.723,-.31,.028,.028,.432,iron,7)
    arch(b,x,8.68,.432,.387,.194,.114,dress)
  }
  pitch(face(b,0,-.31,pi/2),0,9.129,0,1.26,2.64,.921,stoneSlates,dress)
  order.finish()
  const yard=[[-5351,5443],[-5359,5410],[-5384,5419],[-5373,5449],[-5357,5445]]
  parcel(yard,lawn)
  boundary(yard,.84)
  path([[-5343,5462],[-5354,5444],g.survey(6.075,5.55)],1.54)
}
