import {georgeHighSchool} from './georgeHighSchool.js'
import {georgeMews,hoist} from './georgeMews.js'
import {frontage,light,lobby,ledge,fillet,ridge,gutter,back,dress,old,putty,grey} from '../../union/streetFabric.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {timber} from '../../architecture/craft/timber.js'
import {pavedApron} from '../../survey/pavedApron.js'
import * as T from 'three'
import {gableFace} from '../../architecture/gable.js'
import {building} from '../../architecture/building.js'
import {run,face,pitch,stack,brickHead,gradedSill} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {facingDepth} from '../../core/facade.js'
import {material} from '../../architecture/materials.js'

// Oxford History, Kelly's 1895/6 and 1896/7 directories, George Street.
// Footages follow the OS revision of 1900 and its later surviving plot lines.
// EA DSM minus DTM supplies the surviving ridge heights, not those of the
// 1908 Co-operative block which replaced four of these smaller traders.
const pale='#decead',slate='#525359',rust='#9b5442',iron='#363936'
const sides=[-1,1],pi=Math.PI
// New numbers run westwards. The gaps at 19 and 31 m are George Street
// Place and Queen's Court. Trade fittings and display stock are inferred.
const plots=[
  // number, plot edges, frontage depth, eaves, bays, wall, joinery, legend
  [77,-57.2,-47.1,6.14,8.74,4,'#b6987d','#35443d',''],
  [75,-47.1,-42.7,9.1,6.6,2,'#ac755c','#4f4034',''],
  [73,-42.7,-36.3,11.3,8.84,3,'#b27e5f','#672f2a','PLUME OF FEATHERS'],
  [71,-36.3,-31.7,8.5,7.21,2,'#b39876','#345453','G. TIBBLE'],
  [69,-31.7,-26.5,10.9,7.64,2,'#9e6051','#3c4833','ODDFELLOWS ARMS'],
  [67,-26.5,-21.2,9.3,6.71,2,'#b19174','#503828',''],
  [65,-21.2,-10.4,12.2,9.07,4,rust,'#474638','OXFORD CO-OPERATIVE & INDUSTRIAL SOCIETY'],
  [63,-10.4,-4.8,8.3,7.29,2,'#bdae94','#744640',''],
  [61,-4.8,6.2,10.1,8.23,3,'#ab704c','#4e4e36','J. CORBETT  ·  TOYS'],
  [59,6.2,17.1,25.5,11.49,4,rust,'#354448','W. F. LUCAS & CO.'],
  [47,44.8,49.1,7.6,6.62,2,rust,'#504038','A. BATTS'],
  [45,49.1,52.9,10.4,6.73,1,'#b56f50','#414d42',''],
  [43,52.9,56.5,6.2,6.9,1,'#a26249','#424136','W. WOOD'],
  [41,56.5,59.8,6.3,7.16,1,rust,'#483a32',''],
  [39,97.4,103.7,9.4,8.62,2,'#b3624a','#682d25','']
]
function street(x){
  // OS city plate. Step back across George Street Place, then take
  // a steeper bearing from the school railings to the Royal Champion.
  if(x< -10.4)return 153+(x+57.2)*.184
  if(x<18)return 161.61+(x+10.4)*.055
  if(x<60)return 160.6-(x-21.6)*.184
  return 145.76-(x-97.4)*.218
}
// The Packet, Punch Bowl and Royal Champion closed in 1903–04
// (Oxford History, George Street pubs). Retain the joinery without
// public-house signs. At Nos. 63–65 the Society still occupies the
// houses before its new frontage of 1908.
const source='Kelly 1896/7 via Oxford History, George Street shops, pubs and Co-op. OS 1900, OA OXWOCPBA fig 10. POX0105575.'
const inferred='Continuity of private trades to 1907, roof lines, openings, display fittings, colours and rear loading arrangements.'
const trade={73:'pub',71:'jars',69:'pub',65:'grocer',63:'jars',61:'toys',59:'cloth',47:'boots',43:'chair'}

function showcase(f,no,tint,name){
  const entry=f.w>6?0:no%4===1?1:-1
  recessedShop(f,{id:'shop-'+no,setback:.491,shop:{entry,trade:trade[no],name,tint,
    arched:[39,69,73,77].includes(no),return:no===77?'square':'splay',style:no===59?'iron':'paint'}})
}

function suspended(f,paint,name){
  const p=face(f,f.w/2-.276,0)
  p.box(0,4.299,.049,.182,.783,.104,iron)
  p.box(0,4.443,.968,.057,.068,1.823,iron)
  p.beam(0,3.973,.086,0,4.468,.691,.046,iron)
  for(const y of [3.953,4.623])p.cyl(0,y,.103,.027,.027,.022,iron,8,0,pi/2)
  p.ball(0,4.443,1.929,.074,.074,.074,'#ac8650')
  for(const k of sides){
    p.cyl(0,4.241,1.371+k*.344,.014,.014,.432,iron,8)
    p.box(0,3.506+k*.542,1.371,.144,.071,1.011,paint)
    const panel=face(p,k*.055,1.371,k*pi/2)
    panel.sign(name.split(' ').at(-1),0,3.506,.005,.853,.336,paint,pale)
    for(const j of sides){
      panel.box(0,3.506+j*.394,.008,.77,.011,.006,'#bb9251')
      panel.box(j*.478,3.506,.007,.061,1.036,.034,paint)
    }
  }
  p.box(0,3.506,1.371,.107,1.063,.944,paint)
}

// Taunt POX0105575, view from Hythe Bridge Street c.1920. The
// papered gable is barely two-thirds as wide as it is high. A lower
// wing with the eaves towards Worcester fills out the rest of the OS
// depth. Agree the joint with the back yard of the stable-end house.
function packet(s,f,side,d){
  const span=11.7-d
  const g=frontage(s,f.survey(f.w/2,-d),f.survey(f.w/2,-11.7))
  const {front,rear}=streetRange({id:'george/south-west/77-return',period:1907,
    source,inferred,depth:f.w,eaves:5.819,wall:material('render','#b99e80'),
    roof:{rise:span*.361,cover:grey},frontDepth:.47,rearDepth:.371},g)
  for(const k of sides){
    window(front,'room-'+k,k*1.411,4.524,1.424,1.583,3)
    window(rear,'room-'+k,k*1.411,4.524,1.14,1.583,2)
  }
  lobby(front,-1.771,.986,2.196,{paint:'#39392e',fan:.36})
  window(front,'counter',.673,1.543,2.793,1.782,4)
  ledge(front,0,3.168,span,fillet,.066,old,.137)
  gutter(front,5.819)
  gutter(rear,5.819)
  // Asymmetric pasted sheets. The photograph does not establish
  // which advertisements were up in 1907. Leave the type unread.
  const wood=material('wood','#57463a')
  const w=d-.314,h=8.148
  side.box(0,4.414,.039,w,h,.094,wood)
  for(const k of sides){
    side.box(0,4.414+k*h/2,.109,w+.142,.133,.139,wood)
    side.box(k*w/2,4.414,.107,.106,h,.121,wood)
    for(let j=0;j<16;j++)side.cyl(k*w/2,.552+j*.512,.013+.16,.012,.012,.017,iron,8,0,pi/2)
  }
  const buff='#e0c792',umber='#594738'
  function sheet(l,r,b,t,paper,ink,lines,diagonal=false){
    const x=(l+r)/2,y=(b+t)/2,width=r-l,height=t-b
    side.box(x,y,.098,width-.013,height-.013,.017,paper)
    for(const k of sides){
      side.box(x,y+k*(height/2-.071),.112,width-.143,.018,.006,ink)
      side.box(x+k*(width/2-.074),y,.112,.018,height-.143,.006,ink)
    }
    for(let j=0;j<lines;j++){
      const size=height/(lines+.4),v=(j+.7)*size-height/2
      const h=(j%4===0?.488:j%4===2?.233:.146)*size,w=width*(j%3===1?.54:.73)
      if(diagonal)side.box(x,y+v*.568,.111,w,h,.005,ink,0,.477)
      else{
        const n=Math.max(3,Math.round(w/.135))
        for(let i=0;i<n;i++)if((i+2*j)%7)
          side.box(x+w*((i+.5)/n-.5),y+v,.111,w/n*(i%3?.815:.489),h,.005,ink)
      }
    }
  }
  sheet(-2.813,.737,6.033,8.469,'#8b5945',buff,4,true)
  sheet(.737,2.813,5.013,8.469,'#455452',buff,6)
  for(let j=0;j<2;j++)sheet(-2.813+j*1.775,-1.038+j*1.775,3.445,6.033,'#837054',buff,6,true)
  for(let j=0;j<3;j++)sheet(-2.813+j*1.183,-1.63+j*1.183,.386,3.445,
    ['#a48d69','#66513c','#9e644d'][j],buff,10+j)
  sheet(.737,2.813,2.342,5.013,buff,umber,14)
  sheet(.737,2.813,.386,2.342,'#c0a47d',umber,17)
}

function window(p,id,x,y,w,h,n=2,detail={}){
  light(p,id,x,y,w,h,n,'sash',4,putty,detail)
  brickHead(p,x,y+h/2,w,'#864435')
}

// Long side of the underclothing works to George Street Place. The
// ridge runs to the street. The loft sits over the rear loading doors.
function factory(s,f,spec,tint,name){
  const {depth:d,eaves:h}=spec,w=f.w
  const wall=frontage(s,f.survey(-w/2,-d),f.survey(-w/2,0))
  const {front,rear,left,right}=streetRange({...spec,depth:w,roof:{rise:1.56,cover:grey},
    frontDepth:.361,rearDepth:.36,endDepth:{1:.767,'-1':.393},gableEnds:sides},wall)
  for(const p of [front,rear]){
    gutter(p,h)
    for(let i=-4;i<=4;i++){
      if(p===rear&&i<0)continue
      for(const [j,y] of [2.19,5.882,9.461].entries()){
        const x=i*2.674
        light(p,'cutting-'+i+'-'+j,x,y,1.734,2.345,3,'casement',5)
        brickHead(p,x,y+1.173,1.734)
      }
    }
  }
  showcase(right,59,tint,name)
  for(const p of [left,right]){
    for(const k of sides)for(const y of [5.885,9.167]){
      const n=p===right?2:1
      for(let j=0;j<n;j++)window(p,'office-'+y+'-'+j+'-'+k,k*(1.37+(j+2-n)*2.61),y,1.778,2.168,3)
    }
    for(const y of [3.772,7.286,10.986])ledge(p,0,y,w,fillet,.088,old,.139)
    for(const k of sides){
      const x=k*(w/2-.192)
      p.box(x,h/2,.078,.378,h,.247,old)
      p.box(x,h-.446,.101,.486,.233,.328,dress)
      p.box(x,.177,.094,.467,.846,.331,old)
    }
    light(p,'loft',0,11.793,1.743,.867,4,'casement',2)
  }
  for(let j=-1;j<=1;j++)right.box(j*w/4,(h+3.749)/2,.062,.391,h-3.749,.176,old)
  for(const k of sides)window(left,'bench-'+k,k*3.947,1.844,1.776,2.223,3)
  for(const [id,sill,width,height] of [['dray',.114,2.721,3.004],['hatch',4.706,1.99,2.269]]){
    historicDoor(left,{id,sill,width,height,paired:true,head:'square',paint:tint,trim:old,boards:9,z:-.181})
    left.box(0,sill+height+.163,.057,width+.521,.294,.433,old)
    ledge(left,0,sill-.161,width+.391,fillet,.158,dress,.18)
  }
  hoist(left,0,7.739)
  left.box(0,9.163,.038,5.318,1.213,.183,tint)
  left.sign(name,0,9.163,.138,5.109,.916,tint,pale)
}

function shop(s,[no,L,R,d,h,n,col,paint,name]){
  const f=frontage(s,[R,street(R)],[L,street(L)]),w=f.w
  const spec={id:'george/south-west/'+no,source,inferred,period:1907,
    depth:d,eaves:h,wall:material('brick',col)}
  if(no===59)return factory(s,f,spec,paint,name)
  const height=no===77?2.672:d*(no%4===1?.23:.29),roof={rise:height,cover:grey}
  const {front,rear,ends}=mitredRange({...spec,roof,frontDepth:.757,rearDepth:.392,
    previous:no===65?[-4.8,street(-4.8)]:undefined,next:no===63?[-21.2,street(-21.2)]:undefined,
    endDepth:{'-1':.367,1:.357}},f)
  const pub=no===69||no===73,house=[41,45,67,75].includes(no)
  if(house){
    const x=(no===45?1:-1)*w*.244
    lobby(front,x,.925,2.188,{paint,round:no===67,fan:.437})
    window(front,'parlour',-x,1.699,Math.min(1.357,w*.334),1.708,2,{drape:'#925b4b'})
  }else showcase(front,no,paint,name)
  if(pub)suspended(front,paint,name)
  const floors=h>8.4?2:1,base=house?3.082:3.801,storey=(h-base)/floors
  for(let j=0;j<floors;j++)for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5),width=Math.min(w/n*.587,j?1.11:1.295)
    const y=base+storey*(j+.479),height=Math.min(storey-.736,j?1.532:1.836)
    window(front,'chamber-'+j+'-'+i,x,y,width,height,pub||no===65?3:2,
      {blind:(i+j+no)%4===0?.342:0,drape:i===1&&j===0?'#b19770':null})
  }
  ledge(front,0,h-.318,w,fillet,.076,old)
  if(pub||no===65)ledge(front,0,h-.492,w,fillet,0,dress)
  gutter(front,h,w/2-.117)
  gutter(rear,h)
  ridge(front,(no%4===1?1:-1)*(w/2-.76),h+height,-d/2,w>6?3:2)
  const upper=Array.from({length:floors},(_,j)=>base+storey*(j+.422))
  if(no===77){
    packet(s,f,ends[1],d)
    for(const k of sides)window(rear,'attic-'+k,2.355*k,7.695,1.171,1.338)
  }else back(rear,Math.max(n,2),upper,no===75?1:0)
  if(no===39){
    const end=ends[-1]
    historicDoor(end,{id:'return',width:1.083,sill:gradedSill(end,0,1.083),height:2.396,
      head:'segmental',paint,kind:'panelled',trim:old,z:-.192})
    for(const k of sides)window(end,'parlour-'+k,k*2.658,1.767,1.668,1.966,3)
    for(const y of upper)for(const i of [-1,0,1])window(end,'return-'+y+'-'+i,i*2.658,y,1.197,1.55)
    ledge(end,0,3.473,d,fillet,.086,old,.089)
  }
}

// Kelly 1896/7 (Oxford History, shops_1895.html) puts Queen's Court
// between the hairdresser and the Punch Bowl. OS 1900, Worcester Street
// fig.10 shows the narrow throat and its turn into the open yard.
// Oxford Drinker, Four-Candles-scaled.jpg (Feb 2022) gives the local
// pattern of long 6/6 sashes under five pale wedges. The modern pub is
// an analogue only. Its shop divisions and turret are not period evidence.
export function southWestShops(){
  const s=run(44.8,street(44.8),21.6,street(21.6))
  const width=s.w,depth=7.8,eaves=9.5,base=-1,wall=material('brick','#a8614c')
  const roof={rise:2.04,cover:material('slate',slate)}
  const model=building(s,{id:'george/south-west/49-57',period:1907,width,depth,eaves,wall,roof,base,
    source:'Kelly 1896/7 via Oxford History. OS 1900 Worcester Street fig.10. Oxford Drinker, Feb 2022, Four-Candles-scaled.jpg.',
    inferred:'Repetition of the modern sash pattern, shop widths, paint, lettering, rear openings and roof section.'})
  const scale=width/(44.8-21.6),at=x=>(33.2-x)*scale
  const centre=at(31.3),gap=2.4*scale,head=3
  const front=model.elevation('front',s,{skin:true})
  const rear=model.elevation('rear',face(s,0,-depth,pi),{skin:true})
  front.cut(centre,(base+head)/2,gap,head-base)
  rear.cut(-centre,(base+head)/2,gap,head-base)
  model.part('queens-court',{kind:'passage',x:centre,y:head/2,width:gap,height:head})
  s.footprint(0,-depth/2,width,depth)
  for(const [l,r] of [[at(44.8),at(32.5)],[at(30.1),at(21.6)]]){
    const x=(l+r)/2
    const edge=r===at(21.6)?facingDepth:0
    s.box(x-edge/2,(base+eaves)/2,-depth/2,r-l-edge,eaves-base,depth-2*facingDepth,wall)
    s.obstacle(x,-depth/2,r-l,depth)
  }
  s.box(centre,(head+eaves)/2,-depth/2,gap,eaves-head,depth-2*facingDepth,wall)
  for(const z of [-.12,-2.62,-5.18,-7.68]){
    timber(s,[centre-gap/2,head-.111,z],[centre+gap/2,head-.111,z],{width:.206,depth:.211,chamfer:.016})
    for(const k of sides){
      const u=centre+k*(gap/2-.131)
      s.box(u,head-.279,z,.224,.137,.246,old)
      s.box(u,head-.409,z,.143,.141,.218,old)
    }
  }
  for(const k of sides){
    const x=centre+k*(gap/2-.052)
    s.box(x,head/2-.291,-depth/2,.104,head+.582,depth,wall)
    for(let j=0;j<9;j++)s.box(x,.162,-depth*(j+.5)/9,.183,.472,depth/9-.007,old)
  }
  for(let j=0;j<16;j++)s.box(centre+gap*((j+.5)/16-.5),head-.016,-depth/2,gap/16-.004,.042,depth,'#6a5842')
  pavedApron(s,centre-gap/2+.147,-depth-.391,gap-.294,depth+.615,3,10,.064,.104)
  s.box(centre,head+.22,.044,gap,.44,.24,iron)
  s.sign('QUEEN’S COURT',centre,head+.22,.17,gap-.31,.32,iron,pale)
  pitch(s,0,eaves,-depth/2,width,depth,roof.rise,roof.cover,wall,[-1])
  const end=face(s,width/2,-depth/2,pi/2)
  gableFace(end,{width:depth,base,eaves,rise:roof.rise,wall})
  const lane=model.elevation('george-street-place',end,{width:depth,top:eaves+roof.rise})
  lane.door({id:'delivery',x:2.23,width:1.26,height:2.27,kind:'boarded',paint:'#3c4947'})
  lane.opening({id:'bench',x:-1.57,y:1.87,width:1.74,height:1.5,kind:'fixed',lights:4,rows:3})
  for(const x of [-1.82,1.82])for(const y of [5.07,8.02])
    lane.opening({id:'lane-'+x+'-'+y,x,y,width:1.08,height:1.62,kind:'sash'})
  lane.opening({id:'loft',x:0,y:10.08,width:.79,height:.93,kind:'casement',lights:2})
  s.box(0,eaves-.11,.062,width,.27,.29,'#594b3e')
  s.box(0,eaves,.184,width,.12,.17,iron)
  for(const x of [at(40.5),at(25.6)])stack(s,x,11.37,-depth/2,3,wall)

  // Both leaves have three panes across. The five wedges fan out from
  // the narrower head of the box, with a slightly wider central stone.
  const quad=mouldings(front),joints=[-1,-.61,-.23,.23,.61,1]
  const voussoir=new T.Color(pale)
  for(const [i,station] of [43.6,41.44,38.97,36.76,34.12,31.3,28.31,25.57,22.98].entries()){
    const x=at(station)
    for(const [j,y,height] of [[1,5.07,1.91],[2,8.02,1.72]]){
      const id='sash-'+j+'-'+i
      front.opening({id,x,y,width:1.06,height,kind:'sash',lights:3,rows:4})
      rear.opening({id,x:-x,y,width:.98,height:height-.26,kind:'sash',lights:2,rows:4})
      const h=y+height/2+.053
      for(let n=0;n<5;n++){
        const a=joints[n]+.009,b=joints[n+1]-.009
        quad(voussoir,[x+.57*a,h,.039],[x+.57*b,h,.039],[x+.82*b,h+.446,.039],[x+.82*a,h+.446,.039])
      }
    }
  }
  for(const x of [at(44.66),at(32.64),at(21.74)]){
    s.cyl(x,eaves/2,.135,.053,.053,eaves,iron,10)
    for(const y of [.46,3.88,6.72,9.16])s.cyl(x,y,.135,.083,.083,.086,iron,10)
  }
  for(const [no,a,b,name,tint,trade,entry] of [
    [51,40.5,36.1,'C. LARDNER','#536444','jars',-1],
    [53,36.1,32.5,'H. BRYANT','#31433a','barber',1],
    [55,30.1,25.6,'','#572f2a',null,-1],
    [57,25.6,21.6,'J. T. TIMMS','#3c4947',null,1]
  ]){
    const x=at((a+b)/2),w=at(b)-at(a)
    front.shop({id:'shop-'+no,x,width:w,name,tint,trade,entry,arched:no===55,return:'square'})
    rear.door({id:'yard-'+no,x:-x+.88,width:.94,height:2.12,kind:'boarded',paint:tint})
    rear.opening({id:'workroom-'+no,x:-x-.81,y:1.59,width:1.04,height:1.36,kind:'sash'})
    // Timms's lanterns. Keep the chimney, brass objective and slide
    // carrier inside the plate, with space to load from the aisle.
    if(no===57)for(const u of [x-1.35,x-.66,x+.03]){
      s.box(u,.86,.338,.44,.39,.287,iron)
      s.cyl(u,1.19,.33,.084,.11,.27,iron,10)
      s.cyl(u,.87,.499,.105,.11,.128,'#bd914f',12,0,pi/2)
      s.cyl(u,.87,.569,.074,.074,.018,'#324348',12,0,pi/2)
      s.box(u,.87,.441,.595,.152,.038,'#9a7744')
    }
  }
  front.door({id:'house-49',x:at(43.9),width:1.02,height:2.23,paint:'#514032',fanlight:'square',fanHeight:.4})
  front.opening({id:'parlour',x:at(41.93),y:1.79,width:1.39,height:1.89,kind:'sash'})
  rear.door({id:'yard-49',x:-at(43.9),width:.97,height:2.16,paint:'#514032'})
  rear.opening({id:'kitchen',x:-at(41.93),y:1.57,width:1.12,height:1.46,kind:'sash'})
}

export function georgeSW(s){
  for(const plot of plots)shop(s,plot)
  southWestShops()
  georgeHighSchool(s)
  georgeMews(s)
}
