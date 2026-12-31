import {pan} from '../../architecture/workshopStock.js'
import {Color} from 'three'
import {site} from '../../core/site.js'
import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {face,pi,sides} from '../../architecture/range.js'
import {profile} from '../../architecture/geometry/moulding.js'
import {samples,loft,revolve} from '../../architecture/geometry/surfaces.js'
import {ironBar} from '../../architecture/craft/wrought.js'
import {caseMoulding} from '../../architecture/shopJoinery.js'
import {upperRoom} from './marketRooms.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {spray} from '../../architecture/beddingPlants.js'
import {produce} from '../../architecture/foodDisplay.js'
import {showCard} from '../../architecture/bookDisplay.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {china} from '../../architecture/shopVessels.js'
import {butchersCounter,cheese,wrapped,plateStack,sausageRack,fruitCase,flowerPots,hamper} from './marketProvisions.js'
import {material} from '../../architecture/materials.js'
import {goods} from '../../architecture/shopStock.js'
import {marketGrid,marketAngle,aisles,north,edge} from '../../survey/marketSurvey.js'
import {avenues,stalls,shopDepth,trades,trussCount,hasRoom,shopEntry,splay} from './marketPlan.js'

const cream='#e7dabf',oak=material('wood','#815631'),pine=material('wood','#ab794e')
const show=(tint,role='paint')=>({...material(role,tint),ornament:tint})
const steel=show('#303936','iron'),light=show(cream)
const source='Oxford Covered Market Heritage Statement, figs 9 (Taunt HT11025, 1909), 17, 18, 26–27.'
const inferred='Pitch of stalls, position of Clark’s shop, paint, stock and fittings.'

// A fascia above a running rail, higher board against the gallery and
// one small square advertisement suspended between the hams (Taunt).
function clark(f){
  const black='#241e1d',white='#fff5dd'
  const board=material('paint',black)
  const frame=retain(f,'clark-board')
  // Two feet on the bearer behind the aisle head. Clear the gallery
  // trim at the top of the board and the shaft plate beneath the text.
  f.box(0,4.45,.202,2.34,1.15,.149,board)
  for(const [name,y] of [['CHARLES',4.71],['CLARK',4.2]])
    f.sign(name,0,y,.279,2.23,.5,black,white,0,{font:'egyptian',style:'paint'})
  for(const k of sides){
    frame.box(k*.936,3.731,.147,.065,.34,.076,oak)
    frame.box(k*1.154,4.45,.276,.057,1.16,.04,light)
    f.box(k*.25,2.534,.23,.019,.112,.019,steel)
  }
  f.box(0,2.163,.23,.739,.671,.05,board)
  // Both lines curve around REAL in HT11025. Leave the smaller,
  // indistinct line below the name as a pair of rules.
  tradePrint(f,'clark',0,2.163,.257,.726,.66)
  const x=f.w/2-.36
  ironBar(f,[[x,2.79,-.03],[x,2.79,1.26]],{up:[0,1,0],width:.042,depth:.05})
  for(const k of sides){
    f.box(x,2.64,.67+k*.36,.023,.29,.022,steel)
    f.sign('CLARK',x+k*.039,2.27,.67,1.03,.465,black,white,k*pi/2)
  }
  f.box(x,2.27,.67,.073,.48,1.06,board)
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
  if(!outline)return
  // Leave the long muscle to one side of the shin and a shallower
  // hollow underneath it. Cut and pale seam share the same section.
  function point([t,u,r],angle,lift=0){
    const a=angle+hand*t*.46
    const w=r*(1+.075*Math.cos(3*a+t*2)) + lift
    return [x+hand*u+w*Math.cos(a),2.45-height*t,centre+w*.81*Math.sin(a)]
  }
  const rings=outline.map(p=>samples(16,a=>point(p,2*pi*a),true))
  loft(f,new Color(outline===haunch?'#e5ccb0':'#dec1a7'),rings,{caps:true,range:42})
  const cord=new Color('#865a36')
  for(const t of [.071,.083]){
    const [,u,r]=outline[1]
    const tie=v=>[v,u*v/outline[1][0],outline[0][2]+(r-outline[0][2])*v/outline[1][0]]
    loft(f,cord,[tie(t),tie(t+.008)].map(p=>samples(12,a=>point(p,2*pi*a,.003),true)),{range:42})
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
    // The parted side in the facing shop exposes an arc of rib ends.
    if(outline!==haunch)for(let i=0;i<face.length-1;i++){
      const a=face[i],b=face[i+1]
      const rib=t=>a.map((v,k)=>v+(b[k]-v)*t)
      loft(f,new Color('#e0b596'),[.42,.56].map(w=>samples(7,t=>
        point(rib(w+.31*t*t),1.41+.71*t,.012-.004*t))),{range:42,closed:false})
    }
  }else{
    // Turn the pale rind and its darker edge together round the
    // shoulder. The two hocks are hung from opposite hands.
    const edge=(a,b,c)=>loft(f,new Color(c),outline.slice(1).map(p=>
      [a,b].map(t=>point(p,pi/2+hand*(t+.16*Math.sin(p[0]*8)),.004))),{closed:false,range:42})
    edge(.22,.295,'#ab694d')
    edge(.295,.38,'#f5dfc1')
  }
}

// HT11025 shows the long sides opposite Clark ending just above a
// busy block, with a clear patch of rail over the neighbouring counter.
// Carry that distinction into the other avenues. Each short pitch on
// its own is an empty S-hook. Fourth column turns the cut towards us.
const loads={
  clark:[[-.81,haunch,.53],[.79,haunch,.46]],
  opposite:[[-2.03,flank,1.13],[-1.43,side,1.31],[-.83,side,1.24,true],[-.19,flank,.92],[.77,side,1.04,true],[1.41,flank,1.24],[1.94,haunch,.55]],
  quarters:[[-2.1,flank,1.2],[-1.45,side,1.27],[-.91,side,1.12,true],[.38,flank,1.06],[1.57,haunch,.52,true]],
  hams:[[-1.71,haunch,.56],[-1.15,haunch,.63],[-.58,haunch,.59,true],[.72,side,1.13],[1.36,side,1.05,true]],
  loin:[[-.65,flank,1.17],[.18,flank,1.01],[.85,flank,.87,true],[1.41],[1.63]],
  packed:[[-1.24,haunch,.64],[.08,side,1.23],[.7,side,.98,true],[1.28,haunch,.56],[1.8,haunch,.5,true]],
  brace:[[-1.23,flank,.76],[-.64],[.36,haunch,.45,true],[.88,haunch,.47]],
  shoulder:[[-1.8,haunch,.61],[-1.28,haunch,.47],[.24,side,1.09,true],[.84,flank,.92],[1.37,haunch,.51,true]],
  hanging:[[-2.13],[-1.86],[-1.59],[.24,side,1.17,true],[.79,side,1.26],[1.44,flank,1.12,true]],
  packing:[[-1.96,haunch,.44],[-.81],[-.44],[-.27],[1.62,haunch,.67],[2.19,haunch,.6,true]],
  ribs:[[-1.55,side,1.22],[-.95,flank,1.08,true],[-.4,flank,1.12],[.91],[1.19]],
  end:[[-1.23],[-1.02],[.45,side,.89],[1.07,flank,1.12,true]]
}

// Stations read from left to right facing each stall, using the
// subdivisions in marketPlan. Keep a space for service beside the
// board, especially at the shallower counters against the east wall.
const butchers={
  'stall-13':['brace','chops','balance','block'],
  'stall-14':['ribs','rib','block','pair','balance'],
  'stall-22':['hams','balance','chops','joints'],
  'stall-23':['end','parcels','pair','balance','rib'],
  clark:['clark','links','balance','chops','links'],
  'stall-25':['shoulder','balance','joints','block','parcel'],
  'stall-32':['packing','block','parcels','balance','chops'],
  butcher:['opposite','parcels','block','joints','balance'],
  'stall-34':['quarters','balance','rib','pair','block'],
  'stall-38':['end','parcel','balance','block'],
  'stall-39':['shoulder','chops','balance','pair','parcels'],
  'stall-42':['ribs','balance','rib','block','parcel'],
  'stall-43':['packing','parcels','chops','pair','balance'],
  'stall-44':['hanging','pair','balance','block','rib'],
  'stall-48':['brace','balance','block','chops'],
  'stall-49':['loin','rib','parcel','balance','joints'],
  'stall-50':['hams','block','pair','balance'],
  'stall-51':['end','parcels','balance','chops','pair'],
  'stall-52':['quarters','rib','joints','balance','block'],
  'stall-53':['brace','balance','chops','pair','parcel'],
  'stall-59':['packing','parcels','chops','balance','block'],
  'stall-60':['packed','balance','joints','pair'],
  'stall-61':['loin','pair','rib','block','balance'],
  'stall-62':['hams','parcels','balance','chops','pair'],
  'stall-68':['ribs','rib','pair','balance','parcel'],
  'stall-69':['packing','parcels','balance','pair','block'],
  'stall-70':['end','chops','block','parcels','balance'],
  'stall-71':['shoulder','pair','balance','rib','parcel'],
  'stall-72':['loin','balance','rib','block','pair']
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
  for(const [i,[u,shape,h,cut]] of loads[butchers[id][0]].entries()){
    const v=z+d*u
    if(Math.abs(u)>width/2-.23||Math.abs(v-start-Math.round((v-start)/pitch)*pitch)<.31)continue
    joint(f,u,shape,h,i%2?1:-1,cut)
  }
}

// The unmoulded open counter sits on a separate trestle in front of
// the boarded lining. Keep the voids clear under the cutting boards.
function trestle(f,width,deep,offset,bay){
  const bays=Math.ceil(width/1.72),pitch=(width-.18)/bays
  for(let i=0;i<=bays;i++){
    const x=offset+(i-bays/2)*pitch
    for(const z of [.014,.2-deep])f.box(x,.456,z,.085,.86,.086,light)
    for(const k of sides)if(i+k>=0&&i+k<=bays)
      f.beam(x,.29,.01,x+k*.39,.804,.01,.078,light)
  }
  f.box(offset,.802,.012,width,.13,.087,light)
  f.box(offset,.91,.106-deep/2,width,.083,deep,material('wood','#c49d74'))
  caseMoulding(f)(pine,[[offset-width/2,.106],[offset+width/2,.106]],
    [[.872,-.01],[.883,.014],[.928,.014],[.95,-.012]])
  butchersCounter(retain(f,'butchers-counter'),bay,{bays,pitch,offset,deep,stations:butchers[bay.id].slice(1)})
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
    f.box(u,.954,-.022,.144,.084,.042,show('#b79050','brass'))
    f.box(u,.98,-.055,.144,.018,.049,show('#e1bc70','brass'))
    f.box(x+side*(width/2-.032),1.903,.081,.059,.153,.069,paint)
  }
  const n=horns?8:Math.ceil(width/.72)
  for(let i=0;i<=n;i++){
    const u=x+(i/n-.5)*width
    if(!horns||i%2===0)f.box(u,1.39,.013,i===0||i===n?.072:.043,1.183,.067,paint)
    const end=i===0||i===n
    f.box(u,end?2.224:2.29,.086,end?.061:.032,end?.789:.66,.057,paint)
  }
  f.box(x,.921,.011,width,.084,.079,paint)
  for(const y of horns?[1.954,2.29,2.599]:[1.954,2.599])
    f.box(x,y,.083,width,y===2.29?.034:.069,.078,paint)
  caseMoulding(f)(paint,[[x-width/2,.099],[x+width/2,.099]],
    [[1.91,-.021],[1.921,.034],[1.947,.041],[1.961,.021]])
}

function display(f,bay,width,offset,deep,paint){
  const {k,id}=bay,horns=id==='sash'
  const boards=Math.ceil(width/.156),glazed=horns||k===3||k===4
  f.box(offset,.446,-deep/2,width,.808,deep,paint)
  for(let j=1;j<boards;j++)
    f.box(offset+width*(j/boards-.5),.462,.003,.011,.712,.012,show('#453f30'))
  const ends=[offset-width/2,offset+width/2]
  const mould=caseMoulding(f),path=ends.map(x=>[x,0])
  mould(paint,path,[[.03,0],[.03,.058],[.126,.058],[.16,.016]])
  mould(paint,path,[[.736,0],[.782,.064],[.79,.077],[.835,.077],[.86,0]])
  f.box(offset,.865,-deep/2+.019,width,.063,deep+.111,k===0?light:pine)
  if(glazed){
    const cases=Math.ceil(width/3.26)
    for(let i=0;i<cases;i++)
      lights(f,offset+width*((i+.5)/cases-.5),width/cases-.062,paint,horns)
  }
  // In the shallower east aisle there is room for a single rank.
  // Elsewhere the step is just wide enough to lift the back row clear
  // of the nearest tray, leaving the end by the door free for serving.
  const narrow=deep<.6,d=bay.d,pitch=k===5?.621:k===1||k===6?.498:.525
  const count=Math.max(1,Math.floor(width/pitch)),centre=narrow?-.238:-.267
  const highEnd=bay.z<0?d>0:d<0
  const tag=['fish','produce',null,'bread','cheese',null,'produce'][k]
  const position=i=>offset+(highEnd?1:-1)*width*((i+.5)/count-.5)
  const top=.8965,step=k===4?.221:k===0?.092:.154,tiers=Math.ceil(count*(k===0?.38:.61))
  const two=!narrow&&count>2&&(k===0||k===3||k===4)
  if(two){
    const span=width*tiers/count-.048,mid=(position(0)+position(tiers-1))/2
    f.box(mid,top+step/2,-.634,span,step,.359,pine)
    f.box(mid,top+step-.018,-.446,span,.036,.022,paint)
    for(let i=0;i<tiers;i++){
      const x=position(i),y=top+step
      if(k===4){
        if(i%3===1)china(f,x,y,-.631,i,.86)
        else wrapped(f,x,y,-.625,0,'cheese')
      }else goods(face(f,0,k===3?-1.075:-.985),x,y,i+1,1,{trade:k===3?'confectioner':'fish'})
    }
  }
  const full=(k===1||k===6)&&!narrow
  const groups=k===6?[1,0,0,1,2,2,1,1,0]:[0,0,2,1,1,0,1,2,2]
  for(let i=0;i<count;i++){
    const x=position(i),n=i+(highEnd?2:0),z=two&&i<tiers?centre:centre-(narrow?0:.051*(i%3))
    if(k===4){
      if(i===count-1)plateStack(f,x,top,z,5)
      else cheese(f,x,top,z,n)
    }else if(k===3||k===0)goods(face(f,0,z-.35),x,top,n,0,{trade:k===3?'bread':'fish'})
    else if(k===5){
      const h=i%3===1?.274:.39
      revolve(f,material('iron','#687972'),[[0,.117],[.015,.123],[h-.034,.177],[h-.02,.186],[h,.174],[h,.165],[.018,.111]]
        .map(([v,r])=>[v+top,r]),{x,z,steps:14,range:42,caps:true})
      for(let j=-1;j<=1;j++)spray(f,x+j*.076,top+h-.104,z+.04*j,n+j+1,trades[k][0][(n+Math.abs(j))%3],true)
    }else{
      // Group the fruit by variety. Let a full box at the far end
      // raise the crate above the next one, out of the serving space.
      const back=full&&i<Math.floor(count*.42),height=back?.236:0
      const centre=back?-.482:narrow?-.235:z-.017
      if(back)fruitCase(retain(f,'produce-case'),x,top,centre,true)
      const grade=groups[(i+(highEnd?2:0))%groups.length]
      produce(f,x,top+height,centre,n,k===6,trades[k][0][grade])
    }
    if(tag&&!narrow&&(i===0||i===count-2)){
      const u=x+(highEnd?1:-1)*.119
      const card=retain(f,'showcard')
      if(glazed){
        card.box(u,top+.046,-.076,.174,.092,.05,paint)
        card.box(u,top+.097,-.076,.18,.01,.085,paint)
      }
      showCard(card,u,top+(glazed?.102:0),glazed?-.036:.05,tag,k===6||(k===3&&n%3===1)?1:0,.167)
    }
  }
}

// Timber partitions at the sides of the counter. The pale lining behind
// the hooks in HT11025 suggests a washable finish, carried round both
// returns here. Height of the jointed dado and rail section inferred.
function partition(f,u,side,h,back,cold){
  const facings=retain(f,'stall-boards')
  const bead=cold?material('paint','#c6bba5'):oak
  const boards=cold?material('paint','#dfd6c2'):material('wood','#906343')
  const head=cold?material('paint','#d4cbb7'):material('wood','#785039')
  const bays=Math.ceil(back/1.47),pitch=(back-.084)/bays,dado=1.553
  f.box(u+side*.013,h/2,-back/2,.076,h,back,material('wood','#4a3929'))
  for(let j=0;j<=bays;j++){
    const end=-.042-pitch*j
    facings.box(u,h/2,end,.102,h,.084,bead)
    if(j===bays)break
    const rank=pitch-.084,count=Math.round(rank/.139)
    for(let i=0;i<count;i++){
      const z=end-.042-rank*((i+.5)/count)
      facings.box(u-side*.035,dado/2,z,.022,dado,rank/count-.005,boards)
    }
    facings.box(u-side*.032,(dado+h)/2,end-pitch/2,.02,h-dado,rank,head)
    for(const y of [.11,dado,h-.072])facings.box(u,y,end-pitch/2,.102,.137,rank,bead)
  }
  f.obstacle(u,-back/2,.102,back)
}

function lining(f,bay,back,paint){
  const {k,len}=bay,w=len-.32,cold=k===0||k===2
  const room=hasRoom(bay),h=room?2.67:3.51
  const rear=room||bay.corner?back:Math.min(back,2.79),lining=cold?'#d2cab8':'#725139'
  const extra=bay.corner*splay,span=len+Math.abs(extra)
  f.box(extra/2,h/2,-(rear+back)/2+.032,span,h,back-rear+.064,material(cold?'paint':'wood',lining))
  f.obstacle(extra/2,-(rear+back)/2+.032,span,back-rear+.064)
  if(room)upperRoom(f,bay,back)
  else f.box(extra/2,3.534,-back/2,span,.139,back,oak)
  for(const side of sides)if(side!==bay.corner)partition(f,side*(len/2-.054),side,h,back,cold)
  if(rear<1.78)return
  f.obstacle(0,-rear+.36,w,.62)
  const rack=retain(face(f,0,-rear+.046),'rear-rack')
  if(cold){
    for(let j=0;j<9;j++)rack.box(0,.28*j+.21,.021,w,.012,.016,show('#968875'))
    rack.box(0,1.986,.161,w,.061,.249,oak)
    for(let k=0;k<Math.floor(w/1.18);k++){
      const u=-w/2+.51+k*1.18
      rack.beam(u,1.704,.019,u,1.965,.224,.035,steel)
      rack.beam(u,.762,.053,u,.972,.566,.054,steel)
      if(bay.id==='clark'){
        for(let j=0;j<[2,3,1,3][k];j++)sausageRack(rack,u+(j-1)*.204,1.931,.344,k+j)
        // Processed paper at the dry end, out of reach of the wet board.
        for(const j of sides)wrapped(rack,u+j*.153,2.0165,.161,j+1,'sausage')
      }
    }
    for(let i=0;i<Math.floor(w/.58);i++){
      const x=-w/2+.34+i*.58
      if(bay.id==='clark'&&i%3===1){
        for(let j=0;j<2;j++)wrapped(rack,x,1.04+j*.089,.387,j,'sausage')
      }else if((i+(bay.d>0?1:0))%4===0)plateStack(rack,x,1.04,.352,3+i%3)
      else if(i%3===2)pan(rack,x,1.04,.371,i)
    }
    rack.box(0,1,.341,w,.08,.566,oak)
    return
  }
  const intervals=Math.ceil(w/1.34),n=Math.floor(w/.61)
  for(let j=0;j<=intervals;j++){
    const x=(w-.1)*(j/intervals-.5)
    rack.box(x,1.31,.038,.062,1.07,.054,oak)
    rack.beam(x,.848,.056,x,1.184,.546,.053,oak)
    rack.box(x,1.78,.313,.033,.025,.531,steel)
  }
  for(let row=0;row<2;row++){
    const y=1.21+row*.612
    rack.box(0,y,.316,w,.069,.573,paint)
    const top=y+.0345
    for(let j=0;j<n;j++){
      const x=bay.d*w*((j+.5)/n-.5),end=j===0||j===n-1
      if(k===3||k===4){
        if(j===n-2&&row)plateStack(rack,x,top,.313,k===3?5:8)
        else if((j+row*2)%5===4)wrapped(rack,x,top,.367,j,k===4?'cheese':'bread')
        else goods(rack,x,top,j,row,{trade:k===4?'dairy':'confectioner'})
      }else if(k===5){
        if(end&&!row)hamper(rack,x,top,.318)
        else if(j%3!==row)for(const hand of sides)
          flowerPots(rack,x+hand*.106,top,.358+hand*.081,1+(j+hand+1)%4)
      }else if(end&&row)hamper(rack,x,top,.319)
      else if(j===1&&!row)pan(rack,x,top,.362,j)
      else if(k===1&&row&&j%4!==3){
        for(const hand of sides)goods(rack,x+hand*.151,top,j+hand+1,row,{trade:'jars'})
      }else if(!row||j%2){
        const double=!row&&((j+1)%3===0||j===n-1)
        fruitCase(rack,x,top,.321,double)
        if(double)fruitCase(rack,x,top+.236,.321,false)
      }
    }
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

// The two shallow eastern shops have just 1.4 m behind the cases.
// Bring the door lining forward to the column line, leaving the counter
// against the shopfront. Projecting timber cheeks and cap conjectural.
function projectedLining(f,{x,width},paint){
  const z=.30,half=width/2+.12
  for(const k of sides){
    const u=x+k*(half-.042)
    f.box(u,1.333,-.01,.084,2.616,.30,paint)
    f.box(x+k*(half-.02),1.333,.25,.04,2.616,.225,paint)
    f.obstacle(u,.101,.084,.523)
  }
  f.box(x,2.674,.185,2*half+.024,.068,.491,paint)
  const a=half+.012
  caseMoulding(f)(paint,[[x-a,.022],[x-a,.43],[x+a,.43],[x+a,.022]],
    [[2.647,0],[2.672,.024],[2.689,.024],[2.695,.044],[2.724,.044],[2.733,0]])
  return z
}

function stall(model,market,bay){
  const {x,z,d,len,k,id}=bay,back=shopDepth(x,d)
  const frame=face(market,x+2.5*d,z,-d*pi/2)
  const height=hasRoom(bay)?4.94:id==='clark'?5.03:k===2?4.62:3.5
  const f=model.elevation(id==='clark'?'front':id,frame,{width:len,top:height})
  f.part(id,{x:0,y:height/2,z:0,width:len,height,kind:'shopfront'})
  const northern=x===aisles[3]&&z< -45,paint=show(northern?'#829182':trades[k][1])
  lining(f,bay,back,paint)
  cornice(f,x===aisles[0]&&z< -6.75?light:paint)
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
  if(entry){
    const z=back<1.8?projectedLining(f,entry,paint):-.056
    f.door({id:'door',walkThrough:entry.side>0?'right':'left',x:entry.x,z,width:entry.width,height:2.24,
      fanlight:'square',fanHeight:.29,sill:.061,kind:northern?'panelled':'clear',paint:paint.tint,trim:paint.tint})
    if(hasRoom(bay)){
      // Return the case into the deep show window. Keep its inner
      // architrave outside the sweep of the 60 mm door.
      const frame=retain(face(f,entry.x,-.226),'shop-door-lining')
      for(const k of sides){
        frame.box(k*.554,1.329,.211,.092,2.602,.008,paint)
        frame.box(k*.614,1.329,.088,.068,2.602,.18,paint)
        frame.box(k*.597,1.329,-.014,.098,2.602,.03,paint)
      }
      frame.box(0,2.345,.084,1.096,.089,.226,paint)
      frame.box(0,2.632,.076,1.292,.082,.21,paint)
    }
  }
  const deep=back<1.8?.48:.879
  f.obstacle(offset,-deep/2,width,deep)
  if(k===2){
    trestle(f,width,deep,offset,bay)
    rails(f,bay)
    if(id==='clark')clark(f)
  }else display(f,bay,width,offset,deep,paint)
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
