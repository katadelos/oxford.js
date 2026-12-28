import {pan} from '../../architecture/workshopStock.js'
import {Color} from 'three'
import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {face,pi,sides} from '../../architecture/range.js'
import {profile} from '../../architecture/geometry/moulding.js'
import {samples,loft,revolve} from '../../architecture/geometry/surfaces.js'
import {ironBar} from '../../architecture/craft/wrought.js'
import {caseMoulding} from '../../architecture/shopJoinery.js'
import {upperRoom} from './marketRooms.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {spray} from '../../architecture/beddingPlants.js'
import {links,roast,produce} from '../../architecture/foodDisplay.js'
import {goods} from '../../architecture/shopStock.js'
import {marketGrid,marketAngle,aisles,north,edge} from '../../survey/marketSurvey.js'
import {avenues,stalls,shopDepth,trades,trussCount,hasRoom,shopEntry,splay} from './marketPlan.js'

const iron='#303936',cream='#e7dabf',oak='#815631',pine='#ab794e'
const show=ornament=>({ornament})
const steel=show(iron),light=show(cream)
const source='Oxford Covered Market Heritage Statement, figs 9 (Taunt HT11025, 1909), 17, 18, 26–27.'
const inferred='Pitch of stalls, position of Clark’s shop, paint, stock and fittings.'

// A fascia above a running rail, higher board against the gallery and
// one small square advertisement suspended between the hams (Taunt).
function clark(f){
  const black='#241e1d',white='#fff5dd'
  f.box(0,3.94,.108,2.34,1.15,.149,black)
  for(const [name,y] of [['CHARLES',4.2],['CLARK',3.69]])
    f.sign(name,0,y,.185,2.23,.5,black,white,0,{font:'egyptian',style:'paint'})
  for(const k of sides){
    f.box(k*1.154,3.94,.182,.057,1.16,.04,cream)
    f.box(k*.31,2.47,.23,.019,.246,.019,steel)
  }
  f.box(0,2,.23,.88,.757,.05,black)
  f.sign('CHARLES CLARK\nREAL\nOXFORD SAUSAGES',0,2,.257,.86,.74,black,white)
  const x=f.w/2-.36
  ironBar(f,[[x,2.79,-.03],[x,2.79,1.26]],{up:[0,1,0],width:.042,depth:.05})
  for(const k of sides){
    f.box(x,2.64,.67+k*.36,.023,.29,.022,steel)
    f.sign('CLARK',x+k*.039,2.27,.67,1.03,.465,black,white,k*pi/2)
  }
  f.box(x,2.27,.67,.073,.48,1.06,black)
}

// Set out each side from the hook downwards. The heavy quarters pull
// away from the line of the hock. Only the cut face shows the darker
// muscle. Pale backs turn out towards the light in most of HT11025.
const haunch=[[0,0,.026],[.13,.008,.039],[.24,.048,.047],[.39,.069,.113],
  [.62,.048,.179],[.78,.019,.163],[.93,-.023,.105],[1,-.046,.032]]
const side=[[0,0,.026],[.11,.02,.036],[.21,.079,.069],[.27,.11,.115],
  [.36,.081,.142],[.51,.064,.114],[.59,.045,.156],[.72,.029,.183],
  [.83,.011,.17],[.94,-.051,.114],[1,-.095,.053]]
const flank=[[0,0,.034],[.13,.013,.064],[.22,-.03,.166],[.33,-.045,.221],
  [.48,-.015,.202],[.72,.045,.159],[.88,.056,.13],[1,.03,.046]]
function joint(f,x,outline,height,hand,cut){
  const centre=.105
  ironBar(f,[[x,2.55,.194],[x,2.605,.2],[x,2.623,.242],[x,2.6,.267],
    [x,2.55,.26],[x,2.486,.11],[x,2.42,.094],[x,2.405,.152],[x,2.45,.174]],
    {width:.013,depth:.013,up:[1,0,0]})
  // Leave the long muscle to one side of the shin and a shallower
  // hollow underneath it. Cut and pale seam share the same section.
  function point([t,u,r],angle,lift=0){
    const a=angle+hand*t*.46
    const w=r*(1+.075*Math.cos(3*a+t*2)) + lift
    return [x+hand*u+w*Math.cos(a),2.45-height*t,centre+w*.81*Math.sin(a)]
  }
  const rings=outline.map(p=>samples(16,a=>point(p,2*pi*a),true))
  loft(f,new Color(outline===haunch?'#e5ccb0':'#dec1a7'),rings,{caps:true,range:42})
  const cord=new Color('#997655')
  for(const t of [.071,.083]){
    const [,u,r]=outline[1]
    const tie=v=>[v,u*v/outline[1][0],.026+(r-.026)*v/outline[1][0]]
    loft(f,cord,[tie(t),tie(t+.005)].map(p=>samples(12,a=>point(p,2*pi*a,.003),true)),{range:42})
  }
  if(cut){
    const face=outline.slice(2,-1)
    const strip=(colour,l,w,lift)=>loft(f,new Color(colour),face.map(([t,u,r],j)=>{
      const end=j===0||j===face.length-1
      return samples(8,a=>point([t,u,r],l+.18*Math.sin(8*t)+w*(end?.31+.38*a:a),lift))
    }),{closed:false,range:42})
    strip('#ae6451',.41,1.988,.004)
    strip('#854033',.78,.87,.007)
    strip('#e5c5a3',1.54,.066,.009)
  }else{
    loft(f,new Color('#c99676'),outline.slice(1).map(p=>
      [.51,.59].map(a=>point(p,a+.21*Math.sin(p[0]*8),.003))),{closed:false,range:42})
  }
}

// The upper double rack survives at Nos 61–64 (fig. 18). Flat straps
// tie it back to the posts above the plate. A second, lower rail
// carries the cuts in the photograph. Leave working spaces between lots.
function rails(f,{x,z,d,id}){
  const [start,end]=avenues[aisles.indexOf(x)].find(([a,b])=>z>=a&&z<=b)
  const pitch=2*(end-start)/trussCount(end-start)
  const width=f.w-.26,brackets=Math.ceil(width/2.2),isClark=id==='clark'
  const rack=!isClark&&(x===aisles[1]||x===aisles[2])
  f.box(0,2.58,.23,width,.043,.046,steel)
  for(let i=0;i<=brackets;i++){
    const u=width*(i/brackets-.5)
    f.box(u,2.58,.093,.046,.042,.335,steel)
    if(!rack)continue
    ironBar(f,[[u,3.44,-.06],[u,3.73,.56],[u,4.58,.56],[u,4.58,-.08]],
      {up:[1,0,0],width:.043,depth:.046})
    f.box(u,3.73,.23,.046,.043,.68,steel)
    f.box(u,3.98,-.045,.05,1.283,.051,steel)
  }
  if(rack)for(const y of [3.73,4.58])f.box(0,y,.56,width,.045,.048,steel)
  const lots=isClark?[[-.81,haunch,.53],[.79,haunch,.46],[-1.48,haunch,.42]]:
    id==='butcher'?[[-.83,side,1.28],[-.5,haunch,.49],[-.13,flank,.92],[.77,side,1.04],[1.41,flank,1.24],[1.94,haunch,.55]]:
    d<0?[[-1.23,flank,.76],[-.64,haunch,.58],[.36,haunch,.45],[.88,haunch,.47]]:
    [[-1.8,haunch,.61],[-1.28,haunch,.47],[.24,side,1.09],[.84,flank,.92],[1.37,haunch,.51]]
  for(const [i,[u,shape,h]] of lots.entries()){
    const v=z+d*u
    if(Math.abs(u)>width/2-.23||Math.abs(v-start-Math.round((v-start)/pitch)*pitch)<.31)continue
    joint(f,u,shape,h,i%2?1:-1,i===2||i===4)
  }
}

// The unmoulded open counter sits on a separate trestle in front of
// the boarded lining. Keep the voids clear under the cutting boards.
function trestle(f,width,deep,offset,id){
  const bays=Math.ceil(width/1.72),pitch=(width-.18)/bays
  for(let i=0;i<=bays;i++){
    const x=offset+(i-bays/2)*pitch
    for(const z of [.014,.2-deep])f.box(x,.456,z,.085,.86,.086,cream)
    for(const k of sides)if(i+k>=0&&i+k<=bays)
      f.beam(x,.29,.01,x+k*.39,.804,.01,.078,light)
  }
  f.box(offset,.802,.012,width,.13,.087,cream)
  f.box(offset,.91,.106-deep/2,width,.083,deep,'#c49d74')
  caseMoulding(f)(pine,[[offset-width/2,.106],[offset+width/2,.106]],
    [[.872,-.01],[.883,.014],[.928,.014],[.95,-.012]])
  for(let i=0;i<bays;i++){
    const u=offset+(i+.5-bays/2)*pitch
    const z=.106-deep/2
    f.box(u,.983,z,.86,.063,Math.min(deep-.03,.599),oak)
    if(i===0){
      // Read the shallow pan at Clark's counter as a scale.
      f.box(u,1.059,z,.456,.088,.315,iron)
      f.cyl(u,1.184,z,.039,.071,.181,steel,8)
      revolve(f,new Color('#b99b69'),[[1.268,.05],[1.289,.136],[1.341,.196],[1.344,.183],[1.301,.128],[1.279,.05]],
        {x:u,z,steps:16,caps:true,range:42})
      for(let j=0;j<3;j++){
        const x=u+.307,r=.053-.008*j,v=z+.134-.128*j
        revolve(f,new Color('#635241'),[[1.015,r],[1.071,r*.87],[1.08,r*.48],[1.095,r*.59]],
          {x,z:v,steps:10,range:42,caps:true})
      }
    }else if(id==='clark'&&(i===1||i===bays-1))links(f,u,1.015,z)
    else if(i<bays-1){
      const n=i%2?3:2
      for(let j=0;j<n;j++)roast(f,u+(j-(n-1)/2)*.248,1.015,z,j+i)
    }
  }
}

// Fig. 26. An 8 by 2 upper leaf slides in front of four broad lights.
// The horns run past the meeting rail. The surviving leaf has lost panes.
function lights(f,x,width,paint,horns){
  // The meeting rail separates two planes of glass and a pair of
  // recessed brass pulls on the shop side of the lower leaf.
  clearPane(face(f,0,.13),x,1.406,width,1.07)
  clearPane(face(f,0,.204),x,2.278,width,.65)
  for(const side of sides){
    const u=x+side*width*.31
    f.box(u,.954,-.022,.144,.084,.042,show('#b79050'))
    f.box(u,.98,-.055,.144,.018,.049,show('#e1bc70'))
    f.box(x+side*(width/2-.032),1.903,.081,.059,.153,.069,paint)
  }
  const n=horns?8:Math.ceil(width/.72)
  for(let i=0;i<=n;i++){
    const u=x+(i/n-.5)*width
    if(!horns||i%2===0)f.box(u,1.39,.013,i===0||i===n?.072:.043,1.183,.067,show(paint))
    const end=i===0||i===n
    f.box(u,end?2.224:2.29,.086,end?.061:.032,end?.789:.66,.057,show(paint))
  }
  f.box(x,.921,.011,width,.084,.079,paint)
  for(const y of horns?[1.954,2.29,2.599]:[1.954,2.599])
    f.box(x,y,.083,width,y===2.29?.034:.069,.078,paint)
  caseMoulding(f)(paint,[[x-width/2,.099],[x+width/2,.099]],
    [[1.91,-.021],[1.921,.034],[1.947,.041],[1.961,.021]])
}

function display(f,k,width,offset,deep,paint,horns){
  const boards=Math.ceil(width/.156),glazed=horns||k===3||k===4
  f.box(offset,.446,-deep/2,width,.808,deep,paint)
  for(let j=1;j<boards;j++)
    f.box(offset+width*(j/boards-.5),.462,.003,.011,.712,.012,show('#453f30'))
  const ends=[offset-width/2,offset+width/2]
  const mould=caseMoulding(f),path=ends.map(x=>[x,0])
  mould(paint,path,[[.03,0],[.03,.058],[.126,.058],[.16,.016]])
  mould(paint,path,[[.736,0],[.782,.064],[.79,.077],[.835,.077],[.86,0]])
  f.box(offset,.865,-deep/2+.019,width,.063,deep+.111,k===0?cream:pine)
  if(glazed){
    const cases=Math.ceil(width/3.26)
    for(let i=0;i<cases;i++)
      lights(f,offset+width*((i+.5)/cases-.5),width/cases-.062,paint,horns)
  }
  const shelf=face(f,0,-.69),count=Math.max(1,Math.floor(width/.54))
  for(let i=0;i<count;i++){
    const x=offset+width*((i+.5)/count-.5)
    if(k===4){
      for(let j=0;j<=i%3;j++)revolve(f,new Color(trades[k][0][i%2]),
        [[.897,.173],[.912,.196],[1.034,.196],[1.046,.173]].map(([y,r])=>[y+j*.146,r]),
        {x,z:-.31,steps:12,range:42,caps:true})
    }else if(k===3||k===0)goods(shelf,x,.897,i,0,{trade:k===3?'bread':'fish'})
    else if(k===5){
      revolve(f,new Color('#596b65'),[[.896,.117],[1.26,.178],[1.28,.186],[1.29,.174]],{x,z:-.31,steps:8,range:42})
      for(let j=-1;j<=1;j++){
        spray(f,x+j*.086,1.153,-.31+.04*j,i+j+1,trades[k][0][(i+Math.abs(j))%3],true)
      }
    }else produce(f,x,.897,-deep/2,i,k===6,trades[k][0][i%3])
  }
}

function lining(f,bay,back,paint){
  const {k,len}=bay,w=len-.32,cold=k===0||k===2
  const room=hasRoom(bay),h=room?2.67:3.51
  const rear=room||bay.corner?back:Math.min(back,2.79),lining=cold?'#d2cab8':'#725139'
  const extra=bay.corner*splay,span=len+Math.abs(extra)
  f.box(extra/2,h/2,-(rear+back)/2+.032,span,h,back-rear+.064,lining)
  f.obstacle(extra/2,-(rear+back)/2+.032,span,back-rear+.064)
  if(room)upperRoom(f,bay,back)
  else f.box(extra/2,3.534,-back/2,span,.139,back,oak)
  for(const side of sides)if(side!==bay.corner){
    const u=side*(len/2-.054)
    f.box(u,h/2,-back/2,.102,h,back,oak)
    f.obstacle(u,-back/2,.102,back)
  }
  if(rear<1.78)return
  f.obstacle(0,-rear+.36,w,.62)
  const rack=face(f,0,-rear+.046)
  if(cold){
    for(let j=0;j<9;j++)rack.box(0,.28*j+.21,.021,w,.012,.016,show('#968875'))
    rack.box(0,1.986,.161,w,.061,.249,oak)
    for(let i=0;i<Math.floor(w/.54);i++)if(i%3)
      pan(rack,-w/2+.29+i*.54,1.04,.371,i)
    rack.box(0,1,.341,w,.08,.566,oak)
    return
  }
  for(let row=0;row<2;row++){
    const y=1.21+row*.612
    rack.box(0,y,.316,w,.069,.573,paint)
    const n=Math.floor(w/.61)
    for(let j=0;j<n;j++)goods(rack,w*((j+.5)/n-.5),y+.036,j,row,
      {trade:k===4?'dairy':k===3?'confectioner':row?'jars':'corn'})
  }
}

// Fig. 17 at the west end of Central Avenue. Carry the cyma and
// projecting top member forward around the heads of the two pilasters.
function cornice(f,paint){
  const caps=[]
  for(const k of sides){
    const x=k*(f.w/2-.096)
    f.box(x,1.762,-.027,.19,3.478,.202,paint)
    f.box(x,.211,.013,.194,.366,.235,paint)
    f.box(x,2.91,.044,.19,.519,.144,paint)
    caps.push(f.part(k<0?'left-pilaster':'right-pilaster',{kind:'pilaster',x,y:1.74,width:.192,height:3.48,projection:.116}))
  }
  f.box(0,3.05,-.088,f.w,.88,.219,paint)
  f.moulding({y:2.62,z:.025,around:caps,colour:paint,range:42,
    profile:profile().projection(.054).ovolo(.028,.037).fillet(.024).weather(.038,.019).points})
  f.moulding({y:3.14,z:.02,around:caps,colour:paint,range:42,
    profile:profile().projection(.041).astragal(.011).cavetto(.049,.042)
      .fillet(.029).cymaRecta(.048,.072).projection(.026).fillet(.044).weather(.125,.038).points})
}

function stall(model,market,bay){
  const {x,z,d,len,k,id}=bay,back=shopDepth(x,d)
  const frame=face(market,x+2.5*d,z,-d*pi/2)
  const height=hasRoom(bay)?4.94:id==='clark'?4.53:k===2?4.62:3.5
  const f=model.elevation(id==='clark'?'front':id,frame,{width:len,top:height})
  f.part(id,{x:0,y:height/2,z:0,width:len,height,kind:'shopfront'})
  const northern=x===aisles[3]&&z< -45,paint=northern?'#829182':trades[k][1]
  lining(f,bay,back,paint)
  cornice(f,x===aisles[0]&&z< -6.75?cream:paint)
  const entry=shopEntry(bay)
  // Leave turning space inside the splayed doors. A narrow boarded
  // cheek takes up the distance where a column displaces the case.
  const turn=bay.corner?.32:0,door=entry?1.28+entry.inset:0
  const width=len-.34-door-turn,offset=-(door*(entry?.side??0)+turn*bay.corner)/2
  const cheek=(side,w)=>{
    const u=side*(len/2-.17-w/2)
    f.box(u,1.32,-.08,w,2.6,.149,paint)
    f.obstacle(u,-.08,w,.149)
  }
  if(turn)cheek(bay.corner,turn)
  if(entry?.inset)cheek(entry.side,entry.inset)
  if(entry)f.door({id:'door',walkThrough:entry.side>0?'right':'left',x:entry.x,z:-.056,width:entry.width,height:2.24,
    fanlight:'square',fanHeight:.29,sill:.061,kind:northern?'panelled':'glazed',paint,trim:paint})
  const deep=back<1.8?.48:.879
  f.obstacle(offset,-deep/2,width,deep)
  if(k===2){
    trestle(f,width,deep,offset,id)
    rails(f,bay)
    if(id==='clark')clark(f)
  }else display(f,k,width,offset,deep,paint,id==='sash')
}

function buildStalls(part){
  const market=site(0,35,...marketGrid(0,35),marketAngle)
  const model=building(face(market,0,35),{id:'covered-market/stalls',period:1909,source,inferred,
    width:edge*2,depth:83,eaves:4.62,wall:cream,
    outline:[[-edge,35],[edge,35],[edge,north(edge)],[-edge,north(-edge)]].map(p=>marketGrid(...p))})
  for(const bay of stalls())if(!part||part===bay.id)stall(model,market,bay)
}
export function marketStalls(){
  buildStalls()
}
export function marketStallDetail(part){
  buildStalls(part)
}
