import {wharfRange,windowLight,bay,gallery,counter,pigeonholes} from './wharfRooms.js'
import {gasPendant} from '../../architecture/sittingRoom.js'
import {boardedGate} from '../../colleges/parksBoundary.js'
import {frontage} from '../../union/streetFabric.js'
import {stack,brickHead,groundLevel} from '../../architecture/range.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {framedSash} from '../../core/sash.js'
import * as T from 'three'
import {placed} from '../../core/placement.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {run} from '../../architecture/range.js'
import {masonry,material} from '../../architecture/materials.js'

// OS 1900, Oxford Archaeology Worcester Street study, figs 8, 10, 28.
// The 1897 junction predates the widening and the later corner shops.
// Elevations of the demolished plots are interpretations.
const stone='#b9ab90',brick='#a05841',dress='#dac8a5',yellow='#b79065'
const slate='#535458',iron='#323a38',timber='#534237',both=[-1,1]
const glass=['#434d4d','#38474d','#515550','#403e39']
const roofMat=new T.MeshLambertMaterial({color:slate,side:T.DoubleSide})

function face(p){
  const {box,cyl}=p
  function wall(u,v,w,h,d,col){
    masonry(p,u,(h-.76)/2,v,w,h+.76,d,col,0,col===stone?'ashlar':'brick')
    p.footprint(u,v,w,d)
    p.obstacle(u,v,w,d)
  }
  function sash(u,y,w=1.28,h=1.86,c=dress,lights=2){
    framedSash(box,u,y,0,w,h,glass[Math.floor(y)%4],c,dress,lights,4)
    box(u,y+h/2+.086,.03,w+.24,.154,.156,c)
  }
  function arch(u,y,r){
    for(let i=0;i<17;i++){
      const a=Math.PI*(i+.5)/17
      const x=u+r*Math.cos(a),dy=r*Math.sin(a)
      box(x,y+dy/2,.136,r*.19*Math.sin(a)+.019,dy,.094,glass[1])
      box(x,y+dy,.2,(r+.15)*.183,i===8?.33:.21,.34,i%2?stone:dress,-a+Math.PI/2)
    }
    for(let j=1;j<8;j++){
      const a=Math.PI*j/8
      box(u+r*.45*Math.cos(a),y+r*.45*Math.sin(a),.21,r*.91,.042,.049,dress,a)
    }
    box(u,y,.21,2*r+.31,.11,.29,dress)
  }
  function entry(u,w,col){
    for(const k of both){
      box(u+k*w*.25,1.33,.08,w*.5-.02,2.73,.18,col)
      box(u+k*(w/2+.12),1.34,.16,.22,2.79,.31,dress)
      for(const h of [.59,1.81])box(u+k*w*.25,h,.174,w*.5-.18,h<1?.77:1.23,.1,timber)
      box(u+k*.13,1.17,.256,.085,.16,.055,'#ba9255')
    }
    arch(u,2.71,w/2+.1)
    box(u,.065,.35,w+.64,.22,.85,stone)
    box(u,.2,.21,w+.45,.17,.55,dress)
  }
  function pipe(u,h){
    cyl(u,h/2,.16,.065,.079,h,iron,8)
    for(const y of [.61,h*.55,h-.43])box(u,y,.14,.19,.093,.23,iron)
    cyl(u,h-.19,.16,.18,.074,.32,iron,8)
  }
  function stack(u,v,y){
    box(u,y,v,.92,2.29,1.16,brick)
    for(const d of [.91,1.16])box(u,y+d,v,1.16,.14,1.41,yellow)
    for(const k of both){
      cyl(u,y+1.61,v+.32*k,.145,.216,.79,brick,9)
      cyl(u,y+2,v+.32*k,.205,.205,.115,'#85462f',9)
    }
  }
  return {...p,wall,sash,arch,entry,pipe,stack}
}

// Baseline runs left to right in plan. Positive local z faces the street.
function plot(s,x,z,X,Z,d,h,r,col,hip=0){
  const w=Math.hypot(X-x,Z-z),yaw=Math.atan2(z-Z,X-x)
  const a=(x+X)/2,b=(z+Z)/2
  const p=placed(s.level(a,b),a,b,yaw,0),f=face(p)
  f.wall(0,-d/2,w,h,d,col)
  f.box(0,.33,.021,w,.82,.24,'#908270')
  f.box(0,h-.17,0,w+.14,.26,.42,dress)
  f.box(0,h,.19,w+.26,.12,.19,iron)
  for(const k of both)f.pipe(k*(w/2-.22),h)
  if(hip){
    const u=w/2+.19,l=[-u,h,.19],rgt=[u,h,.19],m=[-u,h,-d-.19],n=[u,h,-d-.19]
    const A=[-u+hip,h+r,-d/2],B=[u-hip,h+r,-d/2]
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute([l,rgt,B,l,B,A,rgt,n,B,n,m,A,n,A,B,m,l,A].flat(),3))
    geo.computeVertexNormals()
    const roof=new T.Mesh(geo,roofMat)
    roof.castShadow=roof.receiveShadow=true
    p.add(roof)
    for(const [a,b] of [[l,A],[m,A],[rgt,B],[n,B]])p.beam(...a,...b,.123,'#786d60')
  }else{
    p.gable(0,h,-d/2,w,r,d,col)
    for(const k of both)p.box(0,h+r/2,-d/2+k*d/4,w+.27,.16,Math.hypot(d/2,r)+.43,slate,0,0,k*Math.atan2(2*r,d))
  }
  p.box(0,h+r,-d/2,w+.28-2*hip,.19,.26,'#77685b')
  return {...f,w,side:k=>face(placed(p,k*w/2,-d/2,k*Math.PI/2,0))}
}

function danielHouse(s){
  // The Daniel Press was at Worcester House from 1878 to 1903.
  // The front range, court and garden return follow the pre-widening plan.
  const f=plot(s,-73.35,134.62,-71.69,109.62,9.37,8.17,3.09,stone,4.27)
  for(const x of [-10.27,-6.93,-3.65,0,3.65,6.93,10.27]){
    f.sash(x,5.94,1.36,2.11,dress,3)
    if(x)f.sash(x,2.24,1.44,2.25,dress,3)
    f.box(x,7.21,.084,1.82,.17,.29,dress)
  }
  for(const y of [.69,3.96,4.22,7.69])f.box(0,y,0,25.14,.15,.41,dress)
  f.entry(0,1.65,'#394438')
  for(const k of both){
    f.cyl(k*1.35,1.93,1.03,.156,.22,3.72,dress,12)
    for(const y of [.26,3.69])f.box(k*1.35,y,1.03,.59,.26,.59,stone)
    f.stack(k*8.63,-4.75,11.37)
    for(let i=0;i<17;i++)f.box(k*12.27,.44*i+.37,.075,i%2?.61:.39,.39,.29,dress)
  }
  f.box(0,3.97,.7,3.83,.32,1.71,dress)
  f.gable(0,4.13,.68,1.68,.79,3.81,stone,Math.PI/2)
  for(const k of both)f.box(.95*k,4.53,1.51,2.18,.15,.26,dress,0,-k*.395)
  const end=f.side(-1)
  for(const u of [-3,0,3])for(const y of [2.22,5.83])end.sash(u,y,1.41,2.06,dress,3)
  end.box(0,3.99,0,9.46,.23,.38,dress)
  const garden=plot(s,-99.06,123.08,-82.15,123.39,12.21,6.62,3.33,yellow,4.72)
  for(const u of [-6.43,-3.36,0,3.36,6.43]){
    garden.sash(u,5,1.33,1.76)
    if(u)garden.sash(u,1.94,1.49,2.06)
  }
  garden.entry(0,1.32,iron)
  garden.stack(-5.11,-6,10.03)
  for(const [x,z,X,Z] of [[-101,135.04,-83.37,134.63],[-83.37,134.63,-82.76,124.46],[-101,135.04,-99.18,123.06]]){
    const a=(x+X)/2,b=(z+Z)/2,w=Math.hypot(X-x,Z-z)
    const run=face(placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0))
    run.wall(0,0,w,1.22,.43,stone)
    run.box(0,1.27,0,w+.11,.18,.61,dress)
    for(let j=.11;j<w;j+=.224)run.box(j-w/2,1.83,0,.032,1.11,.043,iron)
    for(const y of [1.47,2.19])run.box(0,y,0,w,.066,.067,iron)
    for(const k of both)run.box(k*w/2,1.21,0,.69,2.53,.73,stone)
  }
}

export function dispensary(){
  // OS 1900, Worcester Street fig. 10. Retain the open yards between
  // fingers of hatching north of PH, before the later continuous back line.
  // EPW024628 looks across the market from George Street. Too oblique
  // for opening counts. Jackson's Oxford Journal, 17 Feb 1894, dates
  // the dispensary to 1887. The front gable and joinery are conjectural.
  const base=run(-55.63,110.06,-37.23,111.83)
  function range(id,p,width,depth,eaves,rise,tint,gableEnds){
    p.w=width
    return streetRange({id:'worcester-'+id,period:1900,
      source:'Oxford Archaeology, Worcester Street, fig. 10 (OS 1900)',
      inferred:'Roof forms, heights, materials, lettering and openings. PH obscures part of the yard.',
      depth,eaves,wall:material('brick',tint),roof:{rise,cover:slate},gableEnds},p)
  }
  function light(f,x,y,width,height,kind='sash',lights=2){
    f.opening({id:kind+'-'+x+'-'+y,x,y,width,height,kind,lights,rows:4})
  }
  function drain(f,x,h){
    eavesGutter(f,f.w,h-.044,.182)
    fallPipe(f,x,h-.044,groundLevel(f,x,.183)+.106,.182)
  }
  const {front:f,rear,ends}=range('dispensary',base,base.w,12.48,8.61,3.53,brick,both)
  for(const x of [-7.42,-4.37,4.37,7.42]){
    light(f,x,2.51,1.62,2.62,'segmental')
    light(f,x,6.16,1.58,2.43)
  }
  f.door({id:'entrance',width:1.97,height:2.55,paint:'#2c4742',paired:true,fanlight:'round',fanHeight:.93})
  light(f,0,6.25,3.25,2.03,'fixed',4)
  const west=ends[-1],market=ends[1]
  for(const u of [-4.46,-1.5,1.5,4.46]){
    light(west,u,2.46,1.45,2.6,'segmental')
    light(west,u,6.21,1.37,2.33)
  }
  const belt=perimeter([west,f,market],{closed:false})
  for(const y of [.63,3.98,4.24,7.92])belt.moulding({y,colour:material('ashlar',dress),profile:[
    [0,-.079],[.147,-.079],[.147,-.062],[.164,-.061],[.174,-.079],[.197,-.079],
    [.21,-.066],[.21,.031],[.196,.039],[.193,.047],[.098,.076],[0,.076]]})
  // The fanned rubbing bricks stop against the outer quoins. A shallow
  // splay on the stone bed below them throws water clear of the boxes.
  for(const [wall,cols,head,w] of [[f,[-7.42,-4.37,4.37,7.42],7.375,1.58],
    [west,[-4.46,-1.5,1.5,4.46],7.375,1.37],[market,[-4.73,-2.27,1.26],7.23,1.28]]){
    for(const x of cols){
      brickHead(wall,x,head+.015,w,yellow)
      wall.box(x,4.88,.057,w+.256,.086,.219,dress,0,0,.072)
    }
  }
  for(const x of [-4.73,-2.27,1.26]){
    light(market,x,2.58,1.38,2.32,'segmental')
    light(market,x,6.14,1.28,2.18)
  }
  market.door({id:'yard',x:4.39,width:1.38,height:2.29,paint:'#374842',fanlight:'square',fanHeight:.48})
  light(market,4.39,5.18,1.22,1.81)
  light(market,0,9.74,1.15,1.41,'segmental')
  light(rear,-7.13,2.47,1.29,1.82)
  light(rear,-7.13,5.96,1.29,2.04)
  drain(rear,-8.81,8.61)
  drain(f,8.32,8.61)
  for(const k of both){
    f.box(k*2.37,4.39,.19,.45,8.83,.55,material('brick',brick))
    f.obstacle(k*2.37,.235,.488,.494)
    f.obstacle(k*8.92,.149,.629,.298)
    for(const y of [1.01,3.83,7.91,8.76])f.box(k*2.37,y,.27,.61,.21,.66,dress)
    for(let i=0;i<17;i++)f.box(k*8.92,.53+i*.457,.16,i%2?.52:.76,.35,.31,yellow)
  }
  f.gable(0,8.57,-2.78,6.22,3.99,5.14,material('brick',brick),Math.PI/2)
  for(const k of both){
    f.box(k*1.285,10.57,-2.7,4.91,.15,6.54,slate,0,-k*.999)
    f.box(k*1.285,10.57,.48,5.11,.19,.24,dress,0,-k*.999)
  }
  f.cyl(0,9.87,.4,.78,.78,.21,dress,24,0,Math.PI/2)
  f.cyl(0,9.87,.54,.58,.58,.19,iron,24,0,Math.PI/2)
  for(let j=-2;j<=2;j++)f.box(0,9.87+j*.19,.66,1.12-.1*Math.abs(j),.064,.07,yellow)
  for(let j=0;j<25;j++){
    const a=(j+.5)*2*Math.PI/25
    f.box(.706*Math.cos(a),9.87+.706*Math.sin(a),.52,.164,.225,.161,
      j%5?dress:stone,0,a-Math.PI/2)
  }
  f.sign('CUTLER BOULTER PROVIDENT DISPENSARY',0,4.37,.38,8.86,.71,'#464536','#f2deaa')
  f.sign('1887',0,8.33,.43,1.37,.54,dress,'#66513b')
  for(const k of both)face(f).stack(k*6.11,-6.1,12.35)

  // Measure north from the dispensary party wall. The thinner returns
  // have their own transverse roofs and doors onto the intervening yards.
  function row(id,n,w,d,h,r,col,offset=1.45){
    const p=placed(base,-base.w/2+offset,-12.48-n-w/2,-Math.PI/2,0)
    return range(id,p,w,d,h,r,col,both)
  }
  const pub=row('public-house',0,7.71,12.06,7.42,2.71,'#ad714d')
  const bar=pub.front
  for(const k of both){
    light(bar,k*2.39,1.83,2.18,1.91,'fixed',4)
    light(bar,k*2.41,5.59,1.53,1.94)
    for(const x of [1.07,3.63])bar.box(k*x,1.79,.11,.22,3.58,.26,timber)
  }
  bar.door({id:'bar',width:1.42,height:2.23,paint:'#334238',paired:true,fanlight:'square',fanHeight:.46})
  bar.sign('ALES  •  PORTER',0,3.56,.22,bar.w-.13,.56,'#513328','#e9cb88')
  face(bar).stack(2.94,-6.03,10.11)
  const yard=pub.rear
  yard.door({id:'cellar',x:-2.47,width:1.56,height:2.12,kind:'boarded',paired:true})
  light(yard,.04,2.01,1.23,1.54)
  light(yard,2.48,2.15,1.21,1.26,'fixed',3)
  for(const x of [-2.27,.34,2.51])light(yard,x,5.55,1.24,1.76)
  drain(yard,3.46,7.42)

  const middle=row('middle',7.71,4.81,8.98,6.67,2.27,brick)
  const north=row('north',12.52,5.42,8.61,6.12,2.27,'#ac805e')
  for(const [house,h,d,hand] of [[middle,6.67,8.98,-1],[north,6.12,8.61,1]]){
    const g=house.front
    g.door({id:'street',x:hand*1.23,width:1.05,height:2.13,paint:iron})
    light(g,-hand*1.05,1.81,1.39,1.72)
    for(const k of both)light(g,k*1.12,h-1.53,1.29,1.61)
    face(g).stack(hand*1.67,-d/2,h+2.49)
    light(house.rear,-1.32,1.84,1.14,1.52)
    light(house.rear,-1.32,h-1.55,1.09,1.61)
    light(house.rear,1.12,h-1.39,.86,1.23)
    drain(house.rear,-2.12,h)
  }
  for(const x of [-2.88,-.32,2.52])light(north.ends[-1],x,4.49,1.13,1.62)
  light(north.ends[-1],-.32,1.77,1.13,1.52)
  const kitchen=row('kitchen',10,2.52,5.71,3.12,.98,'#975e49',10.43)
  light(kitchen.ends[-1],.76,1.97,1.42,.96,'casement',3)
  kitchen.ends[1].door({id:'scullery',x:-1.24,width:.96,height:2.01,kind:'boarded'})
  light(kitchen.ends[1],1.29,1.78,1.18,1.28)
  light(kitchen.rear,0,1.86,1.26,1.16,'fixed',3)
  const store=row('store',14.95,2.99,5.95,3.36,1.15,'#98694f',10.06)
  for(const x of [-1.53,1.59])light(store.ends[-1],x,2.16,1.21,.81,'fixed',3)
  store.rear.door({id:'loading',width:1.93,height:2.42,paired:true,kind:'boarded'})
  light(store.ends[1],-1.38,1.89,1.37,1.14,'fixed',3)
  light(store.ends[1],1.18,1.89,1.37,1.14,'fixed',3)

}

function wharfOffice(s){
  // Wharfinger’s house and office on the Worcester Street edge of
  // the goods yard. OA OXWOCPBA fig 28: low hip behind the yard.
  // Leave the dispatch room open between the street and the gate.
  const range=wharfRange('office',6.42,2.04,material('ashlar',stone),true)
  const {front:f,rear}=range
  for(const u of [-11.7,-8.72,-5.79,-2.93,0,2.93,5.79,8.72,11.7]){
    windowLight(f,'upper-'+u,u,4.74,1.24,1.63)
    windowLight(rear,'loft-'+u,-u,4.76,1.2,1.67)
    if(Math.abs(u)===8.72){
      bay(f,'street-'+u,u,1.23,2.351)
      bay(rear,'yard-'+u,-u,1.345,2.351)
    }else{
      windowLight(f,'lower-'+u,u,1.83,1.29,1.79)
      windowLight(rear,'office-'+u,-u,1.82,1.2,1.67)
    }
  }
  for(const k of both){
    for(const h of [1.78,4.74])windowLight(range.right,'return-'+k+'-'+h,k*1.24,h,1.03,1.63,2)
    stack(f,k*6.92,8.57,-2.7,3,material('brick',brick))
    counter(f,k*5.67,-1.711,2.624,k>0)
    pigeonholes(f,k*5.62,-4.777,8)
    pigeonholes(f,k*10.96,-.633,6)
    // Braced screens stop short of the central way.
    for(const z of [-1.124,-4.286]){
      f.obstacle(k*3.58,z,.147,1.759)
      for(let j=0;j<10;j++)f.box(k*3.58,1.113,z+(j-4.5)*.166,.086,2.226,.163,timber)
      for(const y of [.173,1.042,2.204])f.box(k*3.58,y,z,.129,.106,1.691,'#745439')
    }
  }
  gallery(f,5.41,3.334)
  for(const x of [-8.72,-5.67,0,5.67,8.72])gasPendant(f,x,-2.662,3.201,2.42)
  counter(f,0,-4.337,3.695)
  f.sign('OXFORD CANAL COMPANY',8.72,3.411,.187,5.49,.529,'#40473b','#eed8ad')

  // Turn the gate into the yard. The east leaf lies against the
  // office, clear of the street and of the dray turning off Worcester.
  const gate=frontage(s,[-78.15,152],[-84.2,152])
  for(const k of both){
    const x=k*gate.w/2
    gate.box(x,.754,0,.793,3.043,.804,brick)
    gate.box(x,2.29,0,.982,.23,1.013,stone)
    gate.box(x,2.459,0,.786,.112,.825,stone)
    gate.obstacle(x,0,.793,.804)
    boardedGate(gate,x-k*.391,-k,gate.w/2-.397,1.933,true)
  }
  const link=frontage(s,[-78.15,152],[-78.13,154.02])
  link.box(0,.596,0,link.w,2.749,.474,brick)
  link.box(0,1.972,0,link.w,.143,.571,stone)
  link.obstacle(0,0,link.w,.474)
}

export function worcester(s){
  danielHouse(s)
  dispensary()
  wharfOffice(s)
}
