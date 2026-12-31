import {wharfRange,windowLight,bay,counter,pigeonholes,gallery,loftStair} from './wharfRooms.js'
import {coalStair,loftCases} from './canalWharfLevels.js'
import {wharfHoist,crate} from './wharfHoist.js'
import {material} from '../../architecture/materials.js'
import {face,gradedSill,groundLevel,run,sides,stack,brickHead} from '../../architecture/range.js'
import {light as casement,gutter,ledge,fillet} from '../../union/streetFabric.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {fallPipe} from '../../architecture/roofs/eavesIron.js'
import {laneWall} from '../central/bulwarksWall.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {shrub} from '../../landscape/trees.js'
import {ivy} from '../../landscape/shoots.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {rangeRoof} from '../../architecture/hipped.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {gasPendant} from '../../architecture/sittingRoom.js'

const slate='#58565a',wood='#69503a',iron='#363834',cream='#d5c6a7'
const brick=material('brick','#a4654a'),buff=material('brick','#aa7c5b')
const rubble=material('rubble','#b09e83'),red=material('brick','#914f3d')
const source='Oxford Archaeology OXWOCPBA figs 8–10',period='1907'

function range(id,from,to,depth,eaves,rise,wall,hip=false){
  const s=run(...from,...to)
  const spec={id:'canal-wharf/'+id,from,to,depth,wall,eaves,roof:rangeRoof(rise,slate,hip,wood),
    period,source,inferred:'Heights, joinery and internal divisions',base:-2.5,
    gableEnds:sides}
  const row=streetRange(spec,s)
  for(const f of [row.front,row.rear]){
    f.box(0,eaves-.08,.12,s.w+.18,.155,.174,iron)
    for(const k of sides)f.cyl(k*(s.w/2-.22),eaves/2-.26,.106,.063,.063,eaves+.5,iron,7)
  }
  return row
}

function light(f,id,x,y,w,h,kind='fixed',lights=3){
  f.opening({id,kind,x,y,width:w,height:h,lights,rows:kind==='sash'?4:3,
    trim:material('paint',kind==='sash'?cream:'#766651')})
  brickHead(f,x,y+h/2,w)
}

function loading(f,id,x,w,h,sill=gradedSill(f,x,w)){
  f.door({id,x,width:w,height:h,sill,paired:w>1.44,kind:'boarded',paint:wood,trim:'#544738'})
  f.box(x,sill+h+.108,.027,w+.26,.192,.225,wood)
}

export function wharfStores(lots){
  // OA OXWOCPBA figs 22 and 24. Leave the east hip blank. The five
  // axes and high hatch sills survive in the later photograph. Set
  // the hoists over the two hatchways. Their tackles are conjectural.
  const coal=wharfRange('coal',6.52,2.16,buff,true)
  for(let j=0;j<5;j++){
    const x=(j-2)*3.87
    if(j===1||j===3){
      bay(coal.front,'lower-'+j,x,1.63,2.52)
      bay(coal.front,'upper-'+j,x,1.68,2.71,3.32)
      wharfHoist(coal.front,{x,y:6.271,reach:j===1?2.358:2.182,drop:j===1?3.641:2.118})
      bay(coal.rear,'cart-'+j,-x,2.32,2.51)
    }else{
      windowLight(coal.front,'quay-'+j,x,1.76,1.06,1.28)
      windowLight(coal.front,'loft-'+j,x,4.85,1.05,1.46)
      windowLight(coal.rear,'yard-'+j,-x,4.89,1.18,1.32)
    }
  }
  windowLight(coal.left,'return',0,4.81,1.15,1.31)
  const stair=coalStair
  gallery(coal.front,8.21,stair.h,{left:stair.x-stair.w/2,right:stair.x+stair.w/2,
    start:stair.z,end:stair.z+stair.n*stair.tread})
  loftStair(face(coal.front,stair.x,stair.z,-Math.PI/2),{...stair,x:0,z:0,y:0,sign:1})
  for(const [x,z,n] of loftCases)crate(coal.front,x,stair.h,z,n,false)
  for(const k of sides){
    for(const z of [-1.713,-6.44]){
      const x=k*6.139
      coal.front.cyl(x,1.52,z,.096,.119,3.039,iron,12)
      coal.front.cyl(x,.147,z,.162,.189,.294,iron,12)
      coal.front.cyl(x,2.874,z,.227,.104,.246,iron,12)
      coal.front.obstacle(x,z,.331,.331)
      crate(coal.front,k*8.63,0,z,2)
    }
    coal.front.box(k*6.139,2.897,-4.105,.198,.213,7.58,wood)
    gasPendant(coal.front,k*6.139,-4.105,2.799,2.449)
    bin(coal.front,k*8.687,-4.106,k>0?1.937:2.36,2.04)
    bin(coal.front,0,k<0?-1.451:-6.752,2.97,1.872)
  }
  // Hayloft over the two runs of stalls, with plenty of headroom
  // over a wagon standing in the middle bay.
  const stable=wharfRange('stables',4.86,1.93,rubble),g=stable.front
  for(const [j,x] of [-12.82,-8.66,-4.5,0,4.5,8.66,12.82].entries()){
    if(j===3){
      bay(g,'wagon',0,2.86,3.04)
      windowLight(g,'wagon-head',0,4.13,1.28,.65)
      continue
    }
    const hand=Math.sign(x),u=x+.91*hand
    bay(g,'stall-'+j,u,1.31,2.28,0,hand)
    windowLight(g,'air-'+j,x-.86*hand,1.92,1.08,.74,2,2)
    if(j===1||j===5)bay(g,'hay-'+j,x,1.32,1.41,3.02,hand)
    else windowLight(g,'vent-'+j,x,3.86,.72,.69,2,2)
    g.cyl(x,1.021,.084,.072,.087,.188,iron,10,0,Math.PI/2)
    g.cyl(x,1.021,.173,.094,.094,.034,iron,12,0,Math.PI/2)
    stall(g,x,hand)
  }
  for(const k of sides){
    windowLight(stable.ends[k],'end',0,4.839,.932,1.078,2,3)
    const loft=face(g,k*8.473,0)
    loft.w=13.09
    gallery(loft,5.64,3.02)
  }
  // Low stores at either end of the cut. The inland door goes all
  // the way through to the mooring. Leave the short cross aisle clear.
  const lean=wharfRange('landing',2.63,1.08,brick)
  bay(lean.rear,'entry',3.34,1.18,2.09)
  for(const x of [-4,-1])windowLight(lean.rear,'yard-'+x,x,1.57,1.55,1.1)
  windowLight(lean.left,'west',0,1.68,1.28,.96)
  counter(lean.front,1.19,-.831,2.943)
  pigeonholes(lean.front,4.281,-.612,6)
  crate(lean.front,-5.136,0,-1.112)
  crate(lean.front,5.17,0,-2.228)
  const end=wharfRange('end-store',3.04,1.39,buff)
  bay(end.left,'yard',0,2.59,2.65)
  windowLight(end.rear,'road',-.48,1.9,1.27,.71)
  bay(end.front,'landing',0,1.67,2.26)
  for(const k of sides)for(const z of [-1.24,-5.861])crate(end.front,2.268*k,0,z,z< -3?2:1)
  counter(end.front,.015,-6.243,2.169)
  // OS 'W.M.', beside the entry. A poise looks out across the
  // deck. The recording clerk has a clear route past the tally table.
  const weigh=wharfRange('weigh-house',3.09,1.04,brick,true)
  windowLight(weigh.front,'tally',0,1.76,2.63,1.41,5,3)
  weigh.front.box(0,.977,.184,2.92,.093,.548,'#b3a58c')
  bay(weigh.left,'entry',-.38,1.13,2.22)
  windowLight(weigh.right,'yard',0,1.64,1.56,1.24,2,3)
  counter(weigh.front,.282,-.854,2.533,true)
  pigeonholes(weigh.front,.516,-2.949,6)
  gasPendant(weigh.front,0,-1.77,2.834,2.435)
  // The tally desk fills the front. Corbel the single flue out
  // over the small hearth in the angle beside the door.
  const stove=face(weigh.front,-1.422,-.947)
  stack(weigh.front,-1.422,3.7,-.947,1,red)
  for(let i=0;i<4;i++)stove.box(-.242+i*.081,2.052+i*.084,0,.299+i*.162,.084,.736,red)
  stove.obstacle(0,0,.616,.651)
  stove.box(0,.032,0,.616,.064,.651,slate)
  stove.cyl(0,.487,0,.194,.224,.846,iron,16)
  for(const y of [.103,.308,.788,.906])stove.cyl(0,y,0,.243,.244,.039,iron,16)
  stove.box(0,.53,-.197,.239,.301,.055,iron)
  stove.cyl(.115,.533,-.236,.023,.023,.054,'#ba965a',10,0,Math.PI/2)
  stove.cyl(0,1.514,0,.063,.063,1.231,iron,14)
  mews(lots)
}

function bin(f,x,z,w,d){
  f.obstacle(x,z,w,d)
  for(const k of sides)for(let j=0;j<5;j++){
    f.box(x+k*w/2,.111+j*.201,z,.068,.193,d,wood)
    f.box(x,.111+j*.201,z+k*d/2,w+.135,.193,.072,wood)
    if(!j)for(const h of sides)f.box(x+k*(w/2-.055),.568,z+h*(d/2-.055),.104,1.136,.108,iron)
  }
  f.box(x,.483,z,w-.112,.945,d-.112,'#27252b')
  for(let j=-4;j<=4;j++)for(let i=-6;i<=6;i++){
    const n=(11*j+7*i+130)%5
    f.box(x+i*(w-.467)/12,1.164-.013*j*j-.006*i*i,z+j*(d-.373)/8,
      .252,.247,.263,n<3?'#303036':'#403d41',.76*n,.375*i,.43*j)
  }
}

function stall(f,x,k){
  const u=x-k*2.037
  f.obstacle(u,-3.811,.174,3.024)
  f.obstacle(x,-4.867,3.37,.746)
  f.box(u,1.424,-2.298,.167,2.849,.167,wood)
  for(let i=0;i<14;i++)f.box(u,.712,-2.402-i*.205,.079,1.394,.199,wood)
  for(const h of [.154,1.371])f.box(u,h,-3.816,.14,.109,2.918,'#926c4a')
  for(const v of [-5.11,-4.632])f.box(x,.861,v,3.312,.324,.068,wood)
  f.box(x,.706,-4.883,3.289,.066,.542,wood)
  for(let j=-7;j<=7;j++)f.beam(x+j*.203,1.47,-5.17,x+j*.203,2.256,-4.801,.034,iron)
  f.box(x,2.259,-4.801,3.183,.051,.038,iron)
}

// Fig 9a: two wider holdings, seven narrow garden plots, a long
// return at the dog-leg. Fig 10 retains the open strip at the west.
// Mount Court on either side is in georgeSW.js. Sashes, paired front
// doors and the use of the little lean-tos are conjectural.
export function mews(lots){
  const a=[-38.88,192.12],b=[-23.28,194.38],c=[6.71,198.73]
  const shop=range('mews-west',b,a,5.36,5.68,1.75,buff)
  loading(shop.front,'stores',4.71,2.46,2.52)
  loading(shop.front,'loft',4.71,1.41,1.86,3.03)
  shop.front.door({id:'house',x:-1.19,sill:gradedSill(shop.front,-1.19,1.02),width:1.02,height:2.13})
  for(const x of [-5.62,-3.21,1.82]){
    light(shop.front,'upper-'+x,x,4.27,1.04,1.41,'sash')
    light(shop.front,'room-'+x,x,1.52,1.04,1.45,'sash')
  }
  light(shop.ends[1],'return',0,4.26,.98,1.25,'sash')
  loading(shop.rear,'garden',-4.05,1.1,2.08)
  for(const x of [-1.56,1.07,4.17])light(shop.rear,'back-'+x,x,4.21,1.01,1.25,'sash')
  stack(shop.front,-3.95,7.29,-2.68,3,brick)
  const s=run(...c,...b)
  const {front,rear,plots}=pairedTerrace(s,{id:'canal-wharf/mews',width:s.w,depth:6.15,
    eaves:5.53,base:-1.9,wall:brick,roof:{cover:slate,rise:1.88},houses:7,doorInset:.88,
    windowFraction:.186,source,period,inferred:'Garden divisions from fig 9a, joinery inferred'})
  // Terminate each dividing wall on the coal boundary or an outhouse
  // jamb. With seven equal plots the third washing door falls off axis.
  const stops=[[6.08,209.09],[.443,211.718],[-3.912,211.302],[-7.146,208.106],
    [-10.46,207.64],[-14.01,207.14],[-20.89,206.14],[-24.72,205.9]]
  parcel([rear.survey(-s.w/2,0),rear.survey(s.w/2,0),...stops],lawn)
  laneWall(lots,[rear.survey(-s.w/2,0),stops[7]],1.239,{width:.254})
  for(const g of [front,rear]){
    gutter(g,5.53)
    ledge(g,0,5.253,g.w,fillet,0,buff,.116)
    ledge(g,0,.418,g.w,fillet,.014,red,.106)
  }
  for(const {id,window,door,party,x,width,index} of plots){
    const sill=gradedSill(front,door,1.01)
    front.door({id:id+'-entry',x:door,sill,width:1.01,height:2.06,fanlight:'square',fanHeight:.34,
      paint:index<2?'#3e4a40':'#624532'})
    front.box(door,sill-.142,.168,1.21,.274,.419,'#b3a58c')
    brickHead(front,door,sill+2.4,1.01,red)
    for(const [name,g,u,y,w,h,n] of [
      ['parlour',front,window,1.49,1.17,1.51,3],['room',front,window,4.16,1.04,1.38,3],
      ['chamber',rear,-window,4.01,1.02,1.22,2],['kitchen',rear,-window,1.59,1.07,1.16,2]
    ]){
      casement(g,id+'-'+name,u,y,w,h,n,name==='kitchen'?'casement':'sash',4,cream)
      brickHead(g,u,y+h/2,w,red)
      ledge(g,u,y-h/2-.168,w+.192,fillet,.009,'#c5b597',.086)
    }
    historicDoor(rear,{id:id+'-back',x:-door,sill:gradedSill(rear,-door,.91,.114),
      width:.91,height:2.03,paint:'#5b4834',trim:'#b19b79',head:'segmental',hardware:'strap'})
    if(party!==null||!index)stack(front,party??x-width/2+.6,7.21,-3.075,party===null?2:4,red)
    const fence=-x+width/2,start=rear.survey(fence,0)
    laneWall(lots,[start,stops[index]],1.213,{width:.232})
    const [X,Z]=stops[index],[a,b]=stops[index+1]
    path([rear.survey(-door,.01),rear.survey(-door,1.182),[(X+a)/2,(Z+b)/2]],.786,gravel)
    for(const d of [1.117,1.892,2.611])shrub(lots,...rear.survey(-window,d),.73+.17*(index%3))
    if(index%2===1){
      fallPipe(front,-fence,5.441,groundLevel(front,-fence))
      fallPipe(rear,fence-.316,5.441,groundLevel(rear,fence-.316))
    }
    if(index===2||index===5)ivy(rear,[[fence-.495,2.177,.051,.434,.853]])
  }
  // Returns meet the actual backs of the wash houses. The wash and
  // privies break the line between the narrow yards and the coal bins.
  laneWall(lots,[[-35.78,197.95],[-37,204.08],stops[7],[-24.04,208.26],[-23.86,208.25]],
    2.14,{width:.424,green:[2]})
  laneWall(lots,[[-18.53,209.03],[-17.9,209.147]],2.14,{width:.424})
  laneWall(lots,[[-7.27,210.63],[-6.46,211.07],[5.14,212.16]],2.14,{width:.424,green:[2]})
  laneWall(lots,[[8.69,213.25],[13.8,217.06],[14.87,212.11]],2.14,{width:.424})
  const corner=range('mews-east',[12.81,199.82],c,9.52,5.34,1.8,red,true)
  loading(corner.front,'cart',-1.12,2.45,2.51)
  light(corner.front,'office',1.52,1.68,1.36,1.27)
  for(const x of [-1.26,1.46])light(corner.front,'loft-'+x,x,4.15,1.06,1.23,'sash')
  loading(corner.rear,'store',.42,1.28,2.26)
  for(const x of [-2.84,0,2.84])light(corner.left,'side-'+x,x,4.27,1.05,.97)

  // The two runs of small outbuildings leave a break between them.
  for(const [name,start,finish,n] of [['wash',[-6.91,208.14],[-17.56,206.64],3],
    ['privies',[-18.17,206.53],[-23.61,205.75],2]]){
    const row=range(name,start,finish,2.53,2.21,.66,buff)
    for(let i=0;i<n;i++){
      const x=row.front.w*((i+.5)/n-.5)
      loading(row.front,'yard-'+i,x,.89,1.85)
    }
  }
}
