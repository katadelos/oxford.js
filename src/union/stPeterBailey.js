import {placed,retain} from '../core/placement.js'
import {face,sides,pi,groundLevel} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {gothicOrder,blindPanel} from '../architecture/gothic/orders.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {gutter,downpipe} from '../architecture/roofs/rainwater.js'
import {course} from '../architecture/geometry/moulding.js'
import {wall,roll,light,portal,bath,cream,stone,slate,dark} from './baileyMasonry.js'
import {baileyTower} from './baileyTower.js'
import {churchInterior} from './baileyNave.js'

// Basil Champneys, 1872–74. Church Heritage Record 18500: Bath Box
// Ground stone with reused Oxford ashlar, four nave bays, north organ
// aisle and south door. The later college openings through the tower
// (1928) and north wall (2015/16) and Hayward east glass (1964) are absent.
// June 2022 obliques from 157.11 256.96 and 150.51 237.53 give the
// five-light net, small south window, paired gabled spurs and stair slit.
const source='HE 1369709. Church of England 18500, St Peter’s College, The Chapel, Holiday glass, nave ceiling, Heathcote font and Godwin tiles. OS 25-inch city sheet, June 2022 New Inn Hall obliques.'
const inferred='West window outside order, size of pre-1928 south porch, glazing before Hayward, roof section, turret stair levels, interior furniture, organ case and tower fittings.'
const gable=4.062,aisle=7.399,west=29.95
const chancel=10.267,pitch=(west-chancel)/4

function verge(f,w,y,h){
  roll(f,[[-w/2-.104,y-h*.208/w],[0,y+h],[w/2+.104,y-h*.208/w]],
    [[-.118,-.338],[-.118,.104],[-.042,.153],[.059,.153],[.097,.109],[.097,-.361]],stone)
}

function drip(f,top){
  const g=retain(f,'eaves')
  const n=Math.floor(f.w/.461)
  for(let j=0;j<n;j++){
    const x=f.w*((j+.5)/n-.5)
    g.box(x,top-.242,.063,.144,.219,.231,stone)
    g.beam(x,top-.369,.012,x,top-.191,.182,.122,bath)
  }
  course(f,bath,[[-f.w/2,top,0],[f.w/2,top,0]],
    [[-.049,-.217],[.196,-.217],[.257,-.148],[.257,.073],[-.049,.073]])
  gutter(f,{path:[[-f.w/2,top+.039,.252],[f.w/2,top+.039,.252]]})
}

function pier(f,order,axis,tall){
  const stages=tall?[
    {width:.793,depth:.747,top:3.913,weather:.198},
    {width:.656,depth:.618,top:5.152,weather:.241},
    {width:.569,depth:.47,top:9.165,weather:.151}
  ]:[
    {width:.701,depth:.622,top:2.486},{width:.623,depth:.48,top:4.906,weather:.261},
    {width:.527,depth:.316,top:5.232}
  ]
  order.buttresses(f,{axes:axis,base:-.794,stages})
  if(!tall)return
  for(const x of axis){
    const g=face(f,x,.472)
    blindPanel(placed(g,0,0,0,5.238),{width:.571,height:3.901,depth:.075,margin:.092,stone:bath,recess:stone})
    g.gable(0,9.135,-.219,.527,.466,.677,bath,pi/2)
    verge(g,.657,9.135,.466)
    g.box(0,3.804,.196,.879,.085,.186,stone)
  }
}

function sanctuary(m,model,order){
  const w=gable*2,h=10.479,rise=5.146
  const east=wall(model,'east',face(m,0,0,pi),w,h,rise)
  light(east,'east-window',0,3.316,4.953,9.535,3.946,5)
  verge(east,w,h,rise)
  // The string leaves the pier at sill level then drops beneath the
  // entire opening and climbs again on the other side.
  roll(east,[[-gable,3.126],[-2.791,3.126],[-2.791,2.48],[2.791,2.48],[2.791,3.126],[gable,3.126]],
    [[-.105,-.013],[-.092,.051],[-.034,.085],[.051,.124],[.112,.104],[.125,.039],[.156,-.033]],stone)
  pier(east,order,[-3.631,3.631],true)
  east.close()
  const south=wall(model,'south-chancel',face(m,gable,2.334,pi/2),4.668,h)
  light(south,'choir',-.217,3.013,1.92,6.443,1.583,2)
  pier(south,order,[1.883],true)
  drip(south,h)
  downpipe(south,{path:[[-1.931,h,.233],[-1.931,h-.267,.233],[-1.931,h-.6,.128],[-1.931,.323,.128],[-1.931,.093,.271]]})
  south.close()
  const towerBase=wall(model,'sanctuary-return',face(m,gable,(4.635+chancel)/2,pi/2),chancel-4.635,h)
  towerBase.close()
  const north=wall(model,'north-chancel',face(m,-gable,1.146,-pi/2),2.292,h)
  pier(north,order,[-.668],true)
  drip(north,h)
  north.close()
  const side=wall(model,'organ-chamber',face(m,-aisle,(chancel+2.293)/2,-pi/2),chancel-2.293,6.449)
  for(const k of sides)light(side,'organ-'+k,k*1.955,1.923,1.606,3.664,1.373,2)
  pier(side,order,[-3.562,0],false)
  drip(side,6.428)
  side.close()
  const end=wall(model,'organ-east',face(m,-(aisle+gable)/2,2.293,pi),aisle-gable,9.466,0,-.92,.452,
    [[-1.669,-.92],[-1.669,9.311],[1.669,6.507],[1.669,-.92]])
  light(end,'vestry',0,2.279,1.714,4.106,1.424,2)
  roll(end,[[-1.68,9.327],[1.723,6.461]],[[-.076,-.32],[-.076,.101],[.081,.104],[.081,-.32]],stone)
  end.close()
  const upper=wall(model,'north-choir',face(m,-gable,(chancel+2.293)/2,-pi/2),chancel-2.293,h,0,6.683)
  upper.close()
  drip(upper,h)
  roofPlanes(m,{wings:[{x:0,z:chancel/2,y:10.346,width:chancel+.437,depth:2*gable+.582,yaw:pi/2,rise:5.277}],
    faces:[[[-gable+.089,9.392,2.243],[-aisle-.216,6.386,2.243],[-aisle-.216,6.386,chancel],[-gable+.089,9.392,chancel]]],
    colour:slate,thickness:.173,lining:dark})
}

function porch(m,model){
  const p=face(m,9.68,23,pi/2),w=4.397,d=9.68-aisle
  const front=wall(model,'porch',p,w,3.893,2.327)
  portal(front,0,2.42,false)
  verge(front,w,3.893,2.327)
  front.close()
  for(const k of sides){
    const g=wall(model,'porch-'+k,face(p,k*w/2,-d/2,k*pi/2),d,3.899)
    g.close()
    drip(g,3.812)
    const a=face(p,k*1.877,.182)
    a.box(0,1.635,.018,.563,4.124,.691,bath)
    a.block(0,.096,.567,.526)
    a.box(0,3.671,.124,.687,.173,.75,stone,0,0,.302)
    a.box(0,1.093,.143,.635,.147,.667,stone)
    a.cyl(0,2.216,-.747,.095,.106,2.861,cream,10)
  }
  p.box(0,-.224,-d/2,w,.635,d,bath)
  const toe=groundLevel(p,0,.547)
  const count=Math.max(0,Math.ceil((.096-toe)/.154)-1)
  for(let j=0;j<count;j++){
    const z=.285*(j+.5),y=.096+(toe-.096)*(j+1)/(count+1)
    p.box(0,y-.217,z,2.82,.434,.285,stone)
    p.box(0,y-.034,z+.011,2.856,.068,.316,bath)
  }
  for(let j=-2;j<=2;j++)p.box(j*.651,.096,-d/2,.647,.028,d,stone)
  roofPlanes(p,{wings:[{z:-d/2,width:d+.494,depth:w+.462,yaw:pi/2,y:3.719,rise:2.542}],
    colour:slate,thickness:.138})
}

function nave(m,model,order){
  const h=12.352,rise=5.062,d=west-chancel,z=(west+chancel)/2
  const r=4.303
  const westFace=wall(model,'west',face(m,0,west),2*r,h,rise)
  light(westFace,'west-window',0,3.796,5.159,10.176,4.171,5)
  pier(westFace,order,[-3.764,3.764],true)
  verge(westFace,r*2,h,rise)
  westFace.close()
  const cone=wall(model,'east-nave',face(m,0,chancel-.213,pi),2*r,h,rise,10.087,.448)
  verge(cone,r*2,h,rise)
  cone.close()
  const roofs=[]
  for(const k of sides){
    const name=k>0?'south':'north'
    const outer=wall(model,name+'-aisle',face(m,k*aisle,z,k*pi/2),d,5.972)
    if(k>0)portal(outer,z-23,1.98,true)
    pier(outer,order,k<0?[-1.5*pitch,0,1.5*pitch]:[-8.909,0,4.916],false)
    outer.close()
    drip(outer,5.948)
    const pipe=retain(outer,'aisle-pipe')
    for(const x of [-8.216,8.216])downpipe(pipe,{path:[[x,5.967,.235],[x,5.68,.235],[x,5.319,.139],[x,.238,.139],[x,.064,.253]]})
    const upper=wall(model,name+'-clerestory',face(m,k*r,z,k*pi/2),d,h,0,6.896)
    for(let j=0;j<4;j++)light(upper,'nave-'+j,(j-1.5)*pitch,8.039,2.205,3.974,1.61,2)
    drip(upper,h)
    upper.close()
    const a=aisle-r
    const side=wall(model,'west-'+name,face(m,k*(aisle+r)/2,west),a,7.864,0,-.92,.48,
      [[-a/2,-.92],[-a/2,k===1?7.861:5.982],[a/2,k===1?5.982:7.861],[a/2,-.92]])
    side.close()
    roll(side,[[-k*a/2,7.911],[k*a/2,5.972]],[[-.097,-.387],[-.097,.133],[.104,.133],[.104,-.387]],stone)
    roofs.push([[k*(r-.074),7.968,chancel-.094],[k*(aisle+.234),5.938,chancel-.094],
      [k*(aisle+.234),5.938,west+.106],[k*(r-.074),7.968,west+.106]])
  }
  roofPlanes(m,{wings:[{z,width:d+.289,depth:r*2+.563,yaw:pi/2,y:h-.151,rise:rise+.209}],faces:roofs,
    colour:slate,thickness:.191,lining:'#566886'})
}

export function stPeterBailey(s){
  const datum=placed(s.level(143.6,253.45),143.6,253.45,-1.136,0)
  // One level through the nave, with the porch making up the step
  // between the churchyard slope and the tiled cross aisle.
  const level=Math.max(...[-7,-3.5,0,3.5,7].flatMap(x=>[1,4,9,14,19,23,26,30].map(z=>groundLevel(datum,x,z))))
  const m=placed(datum,0,0,0,Math.max(0,level-.034))
  const outline=[[gable,0],[-gable,0],[-gable,2.293],[-aisle,2.293],[-aisle,west],
    [aisle,west],[aisle,25.198],[9.68,25.198],[9.68,20.802],[aisle,20.802],
    [aisle,chancel],[9.385,chancel],[9.385,4.635],[gable,4.635]]
  const model=building(m,{id:'new-inn-hall-street/st-peter-le-bailey',width:14.798,depth:west,
    outline:outline.map(p=>m.survey(...p)),eaves:12.352,wall:bath,roof:{rise:5.062},period:1909,source,inferred})
  const order=gothicOrder(m,{stone:bath,edge:stone,trim:cream,style:'decorated'})
  sanctuary(m,model,order)
  nave(m,model,order)
  baileyTower(m,model)
  porch(m,model)
  order.finish()
  churchInterior(m,chancel,west)
}
