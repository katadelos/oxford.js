import {cornmarketYards} from './cornmarketYards.js'
import {boxSash,fittedDoor} from '../../union/michaelJoinery.js'
import {light as barLight} from '../../union/streetJoinery.js'
import * as T from 'three'
import {string,cornice,casework,trimPath,hood,canopy,hopper,rosette} from './cornmarketWestDetail.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {retain} from '../../core/placement.js'
import {carving,acanthusSpray} from '../../architecture/ornament/relief.js'
import {mouldings} from '../../architecture/nearby.js'
import {section,archPath} from '../../architecture/profiles.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {stoneBed} from '../../architecture/masonry/jointedStone.js'
import {tree} from '../../landscape/trees.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {block,elevation,cased,door,sash,opening} from './cornmarket.js'
import {run,face,pitch,opening as bayLight,stack,sides,pi,iron,cream,oak,slate,pane,gilt,brick} from '../../architecture/range.js'

// West Cornmarket c.1910. Numbers, frontage surveys (1772) and directory
// tables throughout: Oxford History / Cornmarket / west, 38–65. Survey
// breaks read against the OS 25-inch plan, with the narrower tenancies
// restored. EA 1m DSM less DTM and Earth L20, 274 184 & 306 266.
// Colours, stock, lost rear ranges and the precise roof slopes are inferred.
const pale='#e4d7bd',bath='#d3bd96',buff='#baa381',wine='#672f32',green='#254338',navy='#233544',tile='#764a3d'
export function gables(f,h,d,n,r,c,roof=slate){
  const w=f.w/n
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*w
    pitch(face(f,x,-d/2,pi/2),0,h,0,d,w,r,roof,c)
    for(const k of sides)f.beam(x+k*w/2,h,.133,x,h+r,.133,.161,c)
  }
}
export function balcony(f,x,y,z,w,c=iron){
  f.box(x,y,z*.5,w,.118,z+.122,buff)
  for(const h of [.15,.67,.82])f.box(x,y+h,z,w,.048,.064,c)
  const n=Math.ceil(w/.19)
  for(let i=0;i<=n;i++){
    const a=x+w*(i/n-.5)
    f.box(a,y+.426,z,.033,.832,.045,c)
    if(i%2===0)f.ball(a,y+.584,z,.055,.067,.055,c)
  }
  for(const k of sides)f.box(x+k*w/2,y+.82,z/2,.06,.069,z,c)
}
// Canted lights with glazed returns. The back of each bay sits a little
// inside the masonry to keep the mitres closed at oblique viewing angles.
export function bay(f,x,y,w,h,c,frame,n=3,depth=.73){
  const b=face(f,x,0),cut=w*.19,span=w-2*cut
  b.box(0,y,depth*.47,span+.04,h+.46,depth*1.06,c)
  bayLight(face(b,0,depth),0,y,span-.21,h,n,1,frame)
  for(const k of sides){
    const a=k*Math.atan2(depth,cut),len=Math.hypot(cut,depth)
    b.box(k*(span+cut)/2,y,depth/2-.068,len+.064,h+.45,.142,c,a)
    const side=face(b,k*(span+cut)/2,depth/2,a)
    side.box(0,y,.065,len-.11,h,.078,pane)
    side.box(0,y,.132,len,.073,.074,frame)
    side.box(k*len/2,y,.101,.108,h+.24,.144,frame)
    for(const j of sides)side.box(0,y+j*(h/2+.175),.082,len+.138,.152,.34,c)
  }
}
function hanging(f,x,y,text,c){
  f=retain(f,'sign-bracket')
  f.box(x,y,.79,.081,.084,1.73,iron)
  f.beam(x,y+.53,.06,x,y,1.42,.046,iron)
  for(const k of sides){
    f.box(x,y-.178,1.025+k*.414,.034,.312,.038,iron)
    f.sign(text,x+k*.078,y-.641,1.026,1.192,.736,c,gilt,k*pi/2)
  }
  f.box(x,y-.641,1.026,.142,.796,1.25,oak)
}

// Vernon's Plough Inn from Ship Street and Oxford History 38_plough_2019:
// the two pediments and seven-light window survived the 1925 rebuilding.
// Retain the narrow 1772 frontage and the high gable rising behind them.
// Ground-floor subdivision follows the left door in Vernon. The older
// St Michael's Street flank and its bar joinery are conjectural.
function plough(s){
  const f=block(s,'cornmarket/38',6.37,12.6,pale,'38, Plough Inn from Ship Street, before 1925',
    {role:'render',ends:[1],endDepth:{1:.573},roof:{rise:2.96}})
  gables(f,6.37,12.6,1,2.96,pale)
  const a=f.w/4,timber='#3b3028',b=retain(f,'plough-pediments')
  trimPath(f,[[-2*a,6.361],[0,9.32],[2*a,6.361]],timber,.661,.124)
  const high=cased(f.model,'attic',face(f,0,.032),{base:6.38,top:9.31},timber)
  high.opening({id:'light',x:0,y:7.171,width:1.271,height:.911,kind:'casement',lights:3,rows:3,trim:oak})
  const width=f.w-.861,step=width/7
  // One central opening light crosses the junction of the gables.
  // Keep a continuous frame behind the two separate raking cornices.
  const bay=elevation(f.model,'jetty',face(f,0,.638),{width:width+.197,base:3.35,top:5.332,skin:true,wall:timber})
  b.box(0,4.34,.186,width+.197,1.974,.594,timber)
  for(let i=-3;i<=3;i++){
    bay.opening({id:'light-'+(i+4),x:i*step,y:4.338,width:step-.066,height:1.558,kind:'casement',
      lights:3,rows:6,trim:timber,sill:false})
    if(!i)bay.box(0,4.052,.014,step,.094,.094,timber)
  }
  bay.moulding({y:3.462,profile:string,colour:iron})
  for(const k of sides){
    const x=k*a
    pitch(face(f,x,-.346,pi/2),0,5.46,0,2.378,2*a,1.411,slate,timber)
    const rake=[[x-a,5.439],[x,6.865],[x+a,5.439]]
    trimPath(f,rake,iron,.982,.838)
    trimPath(f,[[x-a+.344,5.522],[x,6.564],[x+a-.344,5.522]],timber,.491,.824)
    for(const j of sides)for(let i=1;i<5;i++){
      const t=i/5
      b.box(x+j*(a-.284)*t,6.607-t*1.123,.823,.068,.105,.158,oak,0,-j*.785)
    }
    for(let i=-4;i<=4;i++)b.box(x+i*.274,5.22,.714,.076,.176,.261,timber)
    b.box(x,5.353,.397,2*a,.213,.998,iron)
    b.box(x,5.481,.429,2*a,.068,1.032,timber)
    b.beam(k*(2*a-.231),4.883,.015,k*(2*a-.231),5.277,.687,.122,oak)
  }
  const front=retain(f,'bar-lining')
  f.door({id:'bar-door',x:-1.877,width:1.094,height:2.191,sill:.088,kind:'glazed',paint:oak,
    trim:timber,fanlight:'square',fanHeight:.343})
  for(const x of [-.325,1.511]){
    f.opening({id:f.key('bar'),x,y:1.718,width:1.641,height:1.792,kind:'fixed',
      lights:3,rows:3,trim:timber})
    front.box(x,2.239,.024,1.808,.087,.168,oak)
    front.box(x,.36,.043,1.827,.928,.142,timber)
    for(const j of sides){
      front.box(x+j*.434,.419,.112,.741,.473,.055,oak)
      front.box(x+j*.434,.419,.144,.652,.382,.022,timber)
    }
  }
  for(const x of [-2.588,-1.238,.583,2.489]){
    front.box(x,1.343,.085,.162,2.926,.27,timber)
    front.box(x,.32,.131,.23,.875,.339,oak)
    front.box(x,2.573,.151,.244,.138,.382,oak)
    front.beam(x,2.388,.138,x,2.768,.614,.144,timber)
  }
  b.box(0,3.067,.306,f.w,.676,.759,iron)
  b.box(0,2.739,.334,f.w,.083,.824,timber)
  f.sign('THE  PLOUGH',0,3.066,.697,f.w-.813,.521,iron,gilt)
  hanging(f,f.w/2-.217,4.631,'PLOUGH',green)
  const side=f.right
  for(const x of [-4.52,-1.82,1.62,4.74]){
    boxSash(side,x,4.71,1.46,1.682,3,4,{id:side.key('sash'),lift:x===1.62?.213:0})
    if(x===4.74)continue
    // The three-light bar casements sit behind an oak frame. Run the
    // quarry bars through the upper and lower fields, stopping at the sill.
    barLight(side,side.key('window'),x,1.623,1.61,1.51,3,'fixed',4,oak,
      {leaded:true,glass:'#3b3026'})
    trimPath(side,[[x-.805,.868],[x-.805,2.378],[x+.805,2.378],[x+.805,.868]],timber,.683)
    const bars=retain(side,'plough-bar')
    for(const k of sides){
      bars.box(x+k*.261,1.623,-.033,.068,1.51,.186,oak)
      bars.box(x+k*.261,1.623,.061,.026,1.51,.039,timber)
    }
    bars.box(x,1.623,.016,1.61,.073,.131,oak)
    trimPath(side,[[x-.914,2.465],[x+.914,2.465]],oak,.642,.021)
  }
  const entry=side.key('door')
  const top=fittedDoor(side,{id:entry,x:4.74,width:1.23,height:2.15,sill:.1,setback:.386,
    trim:timber,paint:green,rows:3,fanlight:'festoon',fanHeight:.39})
  trimPath(side,[[4.021,.099],[4.021,top],[5.459,top],[5.459,.099]],timber,.813)
  trimPath(side,[[3.772,top+.131],[5.708,top+.131]],oak,.986,.049)
  side.sign('ST MICHAEL’S STREET',3.72,3.267,.088,3.58,.398,iron,cream)
  side.moulding({y:.589,profile:string,colour:buff,stopAt:[entry],clearance:.168})
  side.moulding({y:6.262,profile:string,colour:oak})
  hopper(side,-5.926,.166,5.87)
  stack(f,-1.34,7.61,-8.26,3,brick)
}

function narrowHouses(next){
  // The listings describe stucco at 39 and stucco over timber frames
  // at 40 and 41–42. The date of Mayo's restored finish is uncertain.
  const plaster=material('render',pale)
  function house(width,id,h,d,source){
    const f=block(next(width),id,h,d,pale,source,{role:'render',frontDepth:.792,roof:{rise:1.91}})
    pitch(f,0,h,-d/2,f.w,d,1.91,slate,plaster)
    f.box(0,h+.213,-.112,f.w,.775,.361,plaster)
    f.moulding({y:h+.508,profile:string,colour:buff})
    stack(f,f.w/2-.719,h+1.536,-d/2,2,brick)
    return f
  }
  const bland=house(2.93,'cornmarket/39',10.87,11,'39, Bland, HE 1369342')
  const watch=house(3.36,'cornmarket/40',11.24,9.87,'40, Blagrove, HE 1186051')
  const mayo=house(7.65,'cornmarket/41-42',12.29,13,'41–42, Mayo, HE 1047328')
  casework(bland,'shop',{name:'G. BLAND',trade:'umbrellas',tint:wine,entry:1,
    return:'bow',style:'oak',lights:1},.554)
  hopper(bland,-1.288,3.738,10.323,'#938568')
  for(const y of [4.86,7.46,9.85])sash(bland,0,y,1.49,1.69,2)
  hanging(bland,.98,4.62,'UMBRELLAS',wine)
  casework(watch,'shop',{name:'F. BLAGROVE',trade:'clock',tint:navy,entry:-1,style:'oak',
    return:'splay',lights:1,shelves:3},.518)
  // A projecting clock face is just visible in the view towards
  // St Michael's tower (Oxford History, st_michael_close).
  const bracket=retain(watch,'blagrove-clock')
  bracket.box(1.459,4.997,.756,.061,.063,1.65,iron)
  bracket.beam(1.459,5.529,.009,1.459,4.996,1.419,.041,iron)
  bracket.cyl(1.459,4.549,1.116,.431,.431,.229,oak,24,pi/2)
  for(const k of sides){
    const dial=face(watch,1.459+k*.112,1.116,k*pi/2)
    const drawing=carving(dial,{y:4.549,z:.026,colour:iron})
    drawing.tint(pale).oval(0,0,-.017,.366,.366,.021,28)
    for(let i=0;i<12;i++){
      const angle=i*pi/6
      drawing.child(0,0,0,1,angle).block(0,.313,.005,.018,.059,.012)
    }
    for(const [a,h] of [[.947,.206],[-1.221,.29]])
      drawing.child(0,0,.015,1,a).block(0,h/2,0,.027,h,.013)
    drawing.oval(0,0,.024,.033,.033,.024)
  }
  // HE 1186051 records two tiers at No.40. Only the lower bay
  // survives in Oxford History's Snappy Snaps view. Infer the upper
  // glazing from its eight-over-eight sash. Paint inferred throughout.
  watch.bay({id:'watch',x:0,width:2.714,projection:.445,frontWidth:1.689,lights:1,
    columns:4,rows:4,trim:oak,surround:oak,tiers:[{y:4.866,height:1.989},{y:7.765,height:1.744}]})
  watch.opening({id:'attic',kind:'sash',x:0,y:10.02,width:1.422,height:1.042,lights:4,rows:4,trim:oak})
  watch.moulding({y:11.222,profile:string,colour:iron})
  // The pair at Mayo's carries on into the parapet
  // (HE 1047328, Oxford History 41–42 photograph 2026).
  casework(mayo,'shop',{name:'WILLIAM MAYO',trade:'beer',tint:green,entry:0,shelves:3,
    font:'roman',return:'bow',lodging:true,lights:2},.523)
  for(const k of sides){
    const x=k*mayo.w/4
    const faces=mayo.bay({id:mayo.key('oriel'),x,width:2.343,frontWidth:1.364,projection:.514,lights:1,columns:3,returnColumns:2,
      rows:4,trim:iron,surround:pale,top:12.844,base:3.709,
      tiers:[{y:5.103,height:2.48,columns:6,returnColumns:3,rows:8,surround:iron},
        {y:8.15,height:1.962},{y:10.907,height:1.61}],
      compose:bay=>{
        for(const y of [6.58,12.079])bay.band(y,iron,string)
      }})
    for(const side of faces){
      const order=retain(side,'mayo-dentils'),n=Math.round(side.w/.146)
      for(let i=0;i<n;i++)order.box(side.w*((i+.5)/n-.5),6.462,.068,.054,.108,.171,iron)
    }
  }
  for(const y of [6.58,12.079])mayo.moulding({y,profile:string,colour:iron,
    stopAt:sides.map(k=>({x:k*mayo.w/4,width:2.343}))})
  for(const x of [0,-mayo.w/2+.115])hopper(mayo,x,3.704,11.574)
}

// HE CC72/00983 (1911), Oxford History 43 and 44–46. Three display
// windows each with four files of hats, paired sashes on the next
// floor and single / double / single attic lights above the cornice.
// JOJ 15 October 1898 describes the bright red brick and terracotta.
// Read the stepped heads against the sky rather than a full top floor.
function morton(s,a,c){
  const red='#a0442e',clay='#b55e3e',mould='#c67851',w=s.w/3
  const f=block(s,'cornmarket/43',9.819,13.8,red,'43, HE CC72/00983, 1911',
    {role:'brick',frontDepth:.861,roof:{rise:4.099}})
  pitch(f,0,9.819,-6.9,f.w,13.8,4.099,tile,material('brick',red))
  const stock={name:'',trade:'cloth',tint:'#503229',style:'iron',return:'splay',lights:1,shelves:1}
  const display=casework(f,'shop',{...stock,lodging:true},.648)
  const b=retain(f,'morton-facade',380)
  display.sign('H. & E. Morton',0,3.249,.753,f.w-.582,.453,'#bc9a7d',oak,0,{font:'italic',number:'43'})
  linen(display,-s.w/2+.321,-1.445,7)
  linen(display,.094,s.w/2-1.61,6)
  for(let j=-1;j<=1;j++){
    const x=j*w
    hatWindow(f,x,j,w-.553)
    for(const k of sides)sash(f,x+k*.462,7.998,.838,1.691,1,2)
    const panel=carving(f,{x,y:6.801,z:.061,colour:mould})
    panel.block(0,0,-.098,w-.498,.335,.162,.027)
    for(let i=-3;i<=3;i++){
      const u=panel.child(i*.235,0,.065,.222)
      u.block(0,0,-.044,.647,.647,.125,.055)
      u.child(0,0,0,1,pi/4).block(0,0,.036,.563,.563,.102,.039)
    }
    b.box(x,9.013,.109,w-.541,.183,.31,clay)
    rosette(f,x,9.077,.257,.149,mould)
    const width=j?1.598:2.628,head=j?11.791:12.157
    // Step the cheek walls into the main pitch. The open gaps between
    // the three attic fronts isolate the narrower outer pediments.
    const dormer=elevation(f.model,'attic-'+j,face(f,x,.073),{width,base:9.817,top:head,skin:true,wall:clay})
    const seat=6.9*(head-9.819)/4.099
    b.box(x,(head+9.817)/2,-seat/2-.037,width,head-9.817,seat-.087,material('brick',red))
    b.box(x,head+.018,-seat/2,width+.031,.097,seat+.072,slate)
    if(j)sash(dormer,0,10.816,.894,1.589,1,2)
    else for(const k of sides)sash(dormer,k*.454,10.948,.817,1.812,1,2)
    for(const k of sides){
      const u=x+k*(width/2-.155)
      b.box(u,(head+9.823)/2,.152,.291,head-9.823,.332,clay)
      b.box(u,head-.112,.234,.361,.231,.391,mould)
      if(j)continue
      const stem=face(f,k*1.105,.228)
      stem.gable(0,12.306,.011,.368,.627,.568,clay,pi/2)
      trimPath(stem,[[-.281,12.314],[0,12.922],[.281,12.314]],mould,.413,.188)
    }
    if(j){
      canopy(dormer,0,head+.026,1.455,.826,clay)
      rosette(dormer,0,head+.298,.14,.196,mould,8)
      for(const k of sides)acanthusSpray(carving(dormer,{x:k*.354,y:head+.08,z:.145,
        size:.235,angle:-k*.398,colour:mould}),{fine:false})
    }else mortonCrest(f,head,clay,mould)
  }
  for(const y of [3.786,6.412,9.566]){
    f.moulding({y,profile:cornice,colour:clay,z:.122})
    b.box(0,y,.065,f.w,.279,.178,red)
    for(let i=-13;i<=13;i++)b.box(i*.269,y-.187,.19,.117,.169,.217,mould)
  }
  for(const i of [-1.5,-.5,.5,1.5]){
    const x=i*(w-.114)
    b.box(x,6.691,.097,.341,5.711,.218,clay)
    b.box(x,5.098,.195,.296,1.993,.109,red)
    const die=carving(f,{x,y:5.067,z:.249,colour:mould})
    die.child(0,0,0,1,pi/4).block(0,0,-.009,.295,.295,.089,.027)
    die.child(0,0,.067,1,pi/4).block(0,0,0,.168,.168,.063,.021)
    for(const k of sides){
      for(let n=0;n<2;n++)acanthusSpray(die.child(0,k*(.229+.317*n),.002,.371,k<0?pi:0))
      b.box(x+k*.168,5.078,.239,.032,1.961,.079,mould)
    }
    for(const y of [3.873,6.414,9.553])b.box(x,y,.297,.513,.294,.426,clay)
    b.cyl(x,7.978,.236,.119,.142,2.113,clay,12)
    for(const y of [6.888,9.037]){
      b.cyl(x,y,.229,.172,.151,.15,mould,12)
      b.box(x,y+.114,.228,.348,.09,.336,mould)
    }
    rosette(f,x,6.659,.371,.172,mould,8)
    if(Math.abs(i)>1){
      b.box(x,10.585,-.069,.311,1.977,.701,red)
      b.box(x,11.607,-.069,.361,.167,.745,mould)
      b.cyl(x,11.871,-.041,.064,.186,.413,clay,8)
    }
  }
  stack(f,-2.36,13.036,-6.62,4,red)

  // The photograph shows a continuous fascia on two very different
  // premises. Repeat the script at 44, keeping the join between them.
  const annexe=block(a,'cornmarket/44',9.273,14,pale,'44, Morton annexe, HE CC72/00983',
    {role:'render',frontDepth:.839,roof:{rise:2.38}})
  pitch(annexe,0,9.273,-7,annexe.w,14,2.38,slate,pale)
  const next=casework(annexe,'shop',{...stock,entry:-1},.648)
  next.sign('H. & E. Morton',0,3.249,.753,annexe.w-.582,.453,'#bc9a7d',oak,0,{font:'italic',number:'44'})
  linen(next,-annexe.w/2+1.642,annexe.w/2-.309,9)
  annexe.bay({id:'bow',x:.729,width:1.922,frontWidth:1.057,projection:.402,lights:1,
    surround:pale,trim:cream,base:3.693,top:9.439,tiers:[{y:5.056,height:1.748},{y:7.989,height:1.658}],
    compose:bay=>bay.band(9.079,cream,string)})
  annexe.moulding({y:9.079,profile:string,colour:cream,stopAt:['bow']})
  annexe.box(0,9.331,-.072,annexe.w,.366,.223,pale)
  hopper(annexe,-annexe.w/2+.159,3.736,8.672,'#827567')
  stack(annexe,-1.286,10.994,-6.525,3,brick)
  cadena(c)
}

// In the plate the lengths of linen overlap, suspended just beneath
// the transom. The short pale pieces hang in front of the long ones.
function linen(f,left,right,n){
  const b=retain(f,'linen-rail')
  const width=right-left,step=width/n
  b.box((left+right)/2,2.532,.364,width,.048,.33,oak)
  const shades=['#f1e6c9','#cdbfa7','#e6d9bc','#bc9977']
  for(let i=0;i<n;i++){
    const h=[1.238,.728,1.319,1.127,.915,.645][i%6]
    const x=left+step*(i+.5),z=i%2?.399:.245
    const g=carving(f,{x,y:2.528,z,colour:shades[i%4],range:90})
    const cloth=(t,u)=>[step*((u-.5)*1.112+.053*t),-h*t+.02*Math.cos(u*2*pi),
      .087*t+.032*Math.sin(u*4*pi+.4*t)]
    const fold=(t)=>Array.from({length:17},(_,j)=>cloth(t,j/16))
    g.skin([0,.14,.74,.984,1].map(fold))
    g.tint('#94744d').skin([fold(.926),fold(.943)])
    g.tube(fold(.996),.008,{caps:true,steps:4})
  }
}

function hatWindow(f,x,j,width){
  const h=1.765,y=5.04
  // The brims face the pavement in CC72/00983. A thin plate closes
  // each case. Staggered pegs support the crowns behind the mullion.
  f.opening({id:'hat-case-'+j,kind:'fixed',x,y,width,height:h,lights:2,rows:1,trim:oak},()=>{
    const b=retain(f,'hats-'+j)
    b.box(x,y,-.742,width,h,.206,oak)
    for(const k of sides){
      b.box(x,y+k*h/2,-.292,width+.104,.108,.674,oak)
      b.box(x+k*width/2,y,-.292,.089,h,.674,oak)
    }
    b.box(x,y,-.109,.06,h,.176,oak)
    clearPane(f,x,y,width,h)
    for(let row=0;row<3;row++)for(let col=0;col<4;col++){
      const u=x+(col-1.5)*width*.232,v=y+(row-1)*.494+(col%2?.05:-.05)
      const fabric=(col+row)%3===0?cream:'#eaddbe',r=.191-(row===2?.009:0)
      const a=[.21,-.416,.374,-.274][(row+col)%4]
      b.box(u,v,-.524,.031,.032,.265,oak)
      b.cyl(u,v,-.396,r,r,.029,fabric,16,0,pi/2+a)
      b.cyl(u,v-.071*Math.sin(a),-.396+.071*Math.cos(a),.093,.114,.139,fabric,14,0,pi/2+a)
      b.cyl(u,v-.041*Math.sin(a),-.396+.041*Math.cos(a),.117,.118,.027,
        (row+col)%3===1?wine:buff,14,0,pi/2+a)
    }
  })
  f.box(x,6.058,.041,width+.112,.142,.218,'#b06345')
}

function mortonCrest(f,y,clay,mould){
  const b=retain(f,'crest',380)
  b.box(0,y+.629,.061,1.278,1.461,.559,clay)
  b.cyl(0,y+1.336,.061,.633,.633,.539,clay,24,0,pi/2)
  b.box(0,y+.029,.142,2.657,.166,.634,mould)
  b.box(0,y+.973,.141,1.435,.163,.576,mould)
  b.box(0,y+.471,.329,.788,.794,.138,mould)
  b.box(0,y+.471,.404,.653,.653,.055,clay)
  rosette(f,0,y+.461,.422,.282,mould,8)
  hood(f,0,y+1.325,.588,.601,mould,.687,false,.305)
  rosette(f,0,y+1.362,.331,.273,mould,8)
  for(const k of sides){
    const g=carving(f,{x:k*.735,y:y+.296,z:.249,colour:mould})
    g.tube([[0,.368,0],[0,.103,.019],[k*.062,-.071,.039],[k*.218,-.082,.047],
      [k*.289,.006,.038],[k*.226,.111,.046],[k*.155,.081,.047]],.059,{caps:true})
    b.box(k*.564,y+.567,.294,.143,1.045,.215,mould)
  }
  b.cyl(0,y+2.713,.008,.017,.036,1.779,iron,8)
}

// F. Frith 71696 (1921) shows the narrower Cadena shop and the first
// floor glazing. Use it only for fabric. The earlier upper floor and
// the colours of the blind and cafe fittings are inferred.
function cadena(s){
  const f=block(s,'cornmarket/45-46',11.64,17,bath,'45–46, Cadena, 1907–1911 directories',
    {frontDepth:.781,roof:{rise:2.64}})
  pitch(f,0,11.64,-8.5,f.w,17,2.64,slate,bath)
  casework(f,'cafe',{name:'CADENA CAFÉ',trade:'confectioner',tint:green,awning:'striped',
    style:'oak',shelves:3,return:'bow',entry:1,lights:2,font:'roman'},.556)
  for(const k of sides){
    const x=k*f.w/4
    f.opening({id:f.key('saloon'),kind:'segmental',x,y:5.852,width:2.071,height:3.069,
      lights:2,rows:3,bars:1,rise:.527,trim:oak})
    hood(f,x,6.859,1.048,.538,bath,.836)
    sash(f,x,9.516,1.588,2.236,2,2)
    f.box(x,10.762,.063,1.868,.149,.245,pale)
  }
  // The Bocardo corner turret occupies the southernmost half metre.
  balcony(retain(f,'cafe-rail'),.266,4.046,.654,f.w-.771)
  for(const y of [7.866,11.53])f.moulding({y,profile:cornice,colour:pale})
  hanging(f,0,7.477,'CADENA',green)
  stack(f,1.571,13.62,-8.64,3,brick)
}

export function ploughRow(){
  // Distances down the shop line from the corner at St Michael's Street.
  let a=263.44,b=150.17
  function next(w){
    const A=a+w*.31,B=b+w*.950737
    const f=run(A,B,a,b)
    a=A;b=B
    return f
  }
  plough(next(5.62))
  narrowHouses(next)
  // Retain both end controls. Divide the remaining 17.54 m in the
  // proportions of No.43's 27 ft 3 in sale frontage and Salter's
  // 1772 Nos.44, 45 & 46 (17 ft 6 in, 8 ft 9 in and 10 ft).
  const foot=17.54/(27.25+17.5+8.75+10)
  morton(next(27.25*foot),next(17.5*foot),next(18.75*foot))
}

// 47–52 turn into Frewin Court. Both ranges are in frewinGate.js.
export function banks(){
  // 30 feet to the southern party-wall, JOJ 9 July 1870. Preserve the
  // two outer survey anchors and the bearing of the hall.
  const r=9.144/Math.hypot(5.26,14.88),x=301.61-r*5.26,y=261.39-r*14.88
  bankers(run(x,y,294.43,241.06),run(301.61,261.39,x,y))
}
export function crownRow(){
  const isons=grocers(run(306.43,274.56,301.61,261.39),run(308.94,281.24,306.43,274.56))
  const bank=metropolitan(run(314.31,296.23,309.81,283.7))
  crownGate(isons,bank)
}
export function* cornmarketWest(){
  ploughRow()
  yield
  banks()
  yield
  crownRow()
  yield
  cornmarketYards()
  yield
  eastCorner()
}

// The four-window elevation in 54_barclays includes the 1922 doubling.
// Give the southern two bays (former Shakespeare Hotel) to Gillett and
// keep Twining's double gables beside them. HE CC73/00513 caption, JOJ
// 15 October 1864 and 9 July 1870, and J. Long extension photograph.
// The residual frontage to the Clarendon and its sash pattern are inferred.
function bankers(a,s){
  const twining=block(a,'cornmarket/53',8.879,12.476,pale,'53, HE CC73/00513 caption',
    {frontDepth:.787,role:'render',roof:{rise:2.786}})
  gables(twining,8.879,12.476,2,2.786,pale)
  const attic=cased(twining.model,'gables',face(twining,0,.006),{base:8.879,top:11.665},pale)
  const half=a.w/4
  for(const k of sides){
    const x=k*half
    for(const j of sides){
      const u=x+j*1.332
      sash(twining,u,5.032,1.291,1.897,3,4)
      sash(twining,u,7.589,1.167,1.499,3,4)
      twining.box(u,6.066,.039,1.473,.089,.176,cream)
    }
    sash(attic,x,9.736,1.083,1.219,2,4)
    trimPath(twining,[[x-half,8.878],[x,11.664],[x+half,8.878]],cream,.588,.159)
    twining.box(x,9.014,.074,half*2-.37,.075,.216,buff)
    stack(twining,x-k*1.486,10.64,-7.41,3,brick)
  }
  casework(twining,'grocer',{name:'FRANCIS TWINING',trade:'tea',tint:green,entry:0,
    font:'roman',style:'oak',awning:true,shelves:3,lights:3,return:'bow'},.504)
  hopper(twining,0,3.688,8.471)
  twining.moulding({y:6.37,profile:string,colour:pale})

  const f=block(s,'cornmarket/54',14.258,16,pale,
    '54, Gillett, Jackson’s Oxford Journal 15 Oct 1864 and 9 July 1870, before 1922',{roof:{rise:4.624}})
  pitch(f,0,14.258,-8,f.w,16,4.624,slate,pale)
  for(const y of [.263,.547,3.161,3.241,4.079,10.462,13.879,14.263]){
    f.moulding({y,profile:y===14.263||y===4.079?cornice:string,colour:bath})
  }
  // A 22-foot shop and the separate hall are described in the 1876
  // particulars. The bank entrance replaced the southern shop window.
  for(const k of sides){
    const u=k*f.w/4
    if(k<0){
      f.door({id:'bank',x:u,width:1.824,height:2.329,sill:.138,paint:oak,trim:bath,
        paired:true,kind:'panelled',fanlight:'festoon',fanHeight:.534})
      f.box(u,.039,.222,2.119,.184,.598,buff)
      for(const j of sides)opening(f,u+j*1.484,1.721,.636,2.421,1,1,oak)
    }else opening(f,u,1.721,3.387,2.421,4,1,oak)
    const faces=f.bay({id:f.key('oriel'),x:u,width:3.589,frontWidth:1.984,projection:.862,
      base:4.253,top:10.557,lights:1,aperture:1.452,returnAperture:.731,surround:bath,
      trim:cream,brackets:true,courses:[7.092,7.817],tiers:[{y:5.732,height:2.363},{y:9.107,height:2.271}],
      compose:bay=>bay.band(10.515,bath,cornice)})
    // A recessed apron and a turned stone balustrade on all three
    // sides of the projection. Keep the dice on the mitres.
    for(const side of faces){
      const w=side.w,count=side===faces[0]?6:3
      side.box(0,7.456,.009,w-.474,.363,.026,buff)
      side.box(0,7.456,.029,w-.558,.285,.018,bath)
      side.box(0,11.238,-.012,w+.067,.122,.241,bath)
      side.box(0,11.311,-.012,w+.087,.052,.284,pale)
      side.box(-w/2,10.934,-.012,.203,.561,.229,bath)
      for(let i=0;i<count;i++){
        const x=(w-.172)*((i+.5)/count-.5)
        revolve(side,new T.Color(bath),[[10.688,.094],[10.746,.094],[10.77,.061],
          [10.792,.071],[10.844,.098],[10.909,.094],[10.972,.062],[11.063,.046],
          [11.078,.066],[11.107,.066],[11.127,.091],[11.193,.091]],{x,steps:10,creases:[1,2,7,9]})
      }
      for(let i=0;i<2*count;i++)side.box(w*((i+.5)/(2*count)-.5),10.349,.082,.083,.124,.129,bath)
    }
    for(const j of [-1,0,1])sash(f,u+j*.921,12.557,.739,1.987,1,2)
    gillettDormer(f,u,k)
  }
  for(let i=-1;i<=1;i++){
    const x=i*(f.w/2-.243)
    f.box(x,1.846,.084,.437,4.075,.291,bath)
    f.box(x,.276,.116,.487,.984,.39,buff)
    f.box(x,3.033,.128,.496,.222,.366,pale)
    f.box(x,3.919,.187,.479,.474,.486,bath)
    if(i===0)hopper(f,x,4.169,13.481,'#635e57',.166)
    else f.box(x,9.081,.057,.354,9.871,.161,bath)
  }
  // The shadow joints stop below the plain upper masonry.
  for(let i=0;i<13;i++){
    const y=4.512+i*.431
    for(const k of sides)for(const j of sides)
      f.box(k*f.w/4+j*1.943,y,.003,.301,.018,.021,buff)
  }
  for(let j=-17;j<=17;j++)f.box(.251*j,14.022,.109,.141,.133,.226,cream)
  for(let j=-5;j<=5;j++){
    f.box(.831*j,13.818,.146,.207,.278,.334,bath)
    f.box(.831*j,13.713,.197,.177,.145,.329,cream)
  }
  f.box(0,3.627,.284,7.135,.562,.334,oak)
  f.sign('GILLETT  &  CO.      •      BANKERS',0,3.627,.461,7.02,.473,oak,gilt)
  for(const k of sides)stack(f,k*3.343,18.376,-7.637,4,buff)
}

function gillettDormer(f,u,k){
  // Segmental sash and key under the curved crest. The two concave
  // shoulders spring directly from the projecting cornice.
  const g=elevation(f.model,'dormer-'+k,face(f,u,-.085),
    {width:2.281,base:14.258,top:16.34,skin:true,wall:bath})
  g.box(0,15.299,-1.847,2.281,2.082,3.374,bath)
  g.opening({id:'sash',kind:'segmental',x:0,y:15.264,width:1.522,height:1.455,
    rise:.332,lights:2,bars:0,trim:cream})
  hood(g,0,15.659,.771,.342,bath,.91)
  g.box(0,16.113,.078,.192,.247,.234,pale)
  g.box(0,16.30,-1.738,2.443,.127,3.74,bath)
  const crest=[[-1.216,16.359],[-1.09,16.393],[-.957,16.455],[-.843,16.557],[-.739,16.818]]
  for(let i=0;i<=24;i++){
    const t=pi*i/24
    crest.push([-.664*Math.cos(t),16.906+.664*Math.sin(t)])
  }
  crest.push(...crest.slice(0,5).reverse().map(([x,y])=>[-x,y]))
  const draw=mouldings(g,480),stone=new T.Color(bath)
  for(let i=1;i<crest.length;i++){
    const [x,y]=crest[i-1],[a,b]=crest[i]
    draw(stone,[x,16.311,.029],[a,16.311,.029],[a,b,.029],[x,y,.029])
    draw(stone,[x,y,.029],[a,b,.029],[a,b,-.347],[x,y,-.347])
    draw(stone,[x,y,-.347],[a,b,-.347],[a,16.311,-.347],[x,16.311,-.347])
  }
  trimPath(g,crest,pale,.869,.035)
  for(const j of sides)g.box(j*.977,15.296,.039,.149,1.952,.157,bath)
}

// Grimbly's 46 ft frontage, 60 ft to the gables and 17 ft shop. JOJ
// 15 October 1864 gives the four arches and different shaft stones.
// The northward 55_58_old view (1940s) supplies the paired white heads
// and thin balcony. Keep 57–58 in the separate ironmonger's occupation.
function grocers(s,a){
  const w=s.w/4,red='#9e503b',granite='#726865',hornton='#a97e52'
  const f=block(s,'cornmarket/55-57',15.192,17.3,red,'55–56, Grimbly, Jackson’s Oxford Journal 15 Oct 1864',
    {role:'brick',frontDepth:.711,roof:{rise:3.103}})
  const attic=cased(f.model,'gables',face(f,0,.006),{base:15.192,top:18.295},bath)
  gables(f,15.192,17.3,2,3.103,bath,tile)
  for(const k of sides){
    // Keep the central lobby clear of the granite shaft. Signs over
    // the sales windows are inferred from the directory trades.
    casework(f,'shop-'+k,{name:'',trade:k<0?'beer':'tea',tint:green,shelves:3,
      displayTrades:k<0?['jars','beer']:['tea','jars'],
      return:'splay',entry:-k,style:'iron',lights:3},.412,k*w,2*w)
    for(const j of [0,1]){
      const x=k*(j+.5)*w
      const label=k<0?['WINES','GROCERIES'][j]:['TEAS','PROVISIONS'][j]
      f.sign(label,x,3.24,.346,w-.61,.47,green,gilt)
    }
    for(const j of sides){
      const u=k*w+j*.676
      f.box(u,15.328,.043,1.411,.131,.218,bath)
      attic.opening({id:attic.key('gable'),x:u,y:16.131,kind:'pointed',width:1.113,
        height:1.651,rise:.589,lights:1,bars:0,trim:cream})
      hood(attic,u,16.366,.557,.589,bath,.619,true)
    }
    rosette(f,k*w,17.529,.081,.265,buff,8)
    trimPath(f,[[k*w-w,15.213],[k*w,18.293],[k*w+w,15.213]],buff,.863,.144)
    stack(f,k*5.942,16.913,-5.677,4,brick)
  }
  const b=retain(f,'granite-arcade')
  for(let j=-2;j<=2;j++){
    const x=j*w
    const shaft=Math.abs(j)===2?x-Math.sign(j)*.147:x
    // Cornish granite base under the Aberdeen stone. The capital
    // carries both adjoining archivolts, including their return.
    revolve(f,new T.Color('#615852'),[[-.147,.264],[.368,.264],[.41,.252],[.471,.252],
      [.508,.224],[.531,.235],[.564,.25],[.599,.238],[.627,.211]],{x:shaft,z:.486,steps:14,creases:[1,3,4]})
    b.cyl(shaft,1.946,.486,.148,.209,2.663,granite,16)
    revolve(f,new T.Color(hornton),[[3.152,.149],[3.194,.184],[3.243,.163],
      [3.284,.168],[3.451,.245],[3.52,.288],[3.546,.309],[3.61,.309]],
      {x:shaft,z:.486,steps:16,creases:[2,3,6]})
    b.box(shaft,3.669,.338,.586,.131,.683,bath)
    f.obstacle(shaft,.486,.528,.528)
    if(j===2)continue
    const u=x+w/2,r=w/2-.254
    f.opening({id:'transom-'+j,kind:'pointed',x:u,y:4.388,width:2*r,height:1.327,
      rise:1.213,lights:1,bars:0,trim:oak})
    // The arch returns the whole way to the perforated wall. Pointed
    // glass, splayed soffit and both coloured rolls share a spring.
    const path=archPath(u,3.839,r,1.213,true,19)
    const quad=mouldings(f,460),stone=new T.Color(bath)
    section(path,[[0,-.035],[0,.248],[.067,.44],[.067,.503],[.151,.503],[.151,-.013]],
      (...points)=>quad(stone,...points))
    hood(f,u,3.839,r+.068,1.281,bath,.717,true,.499)
    hood(f,u,3.839,r+.14,1.353,hornton,.436,true,.401)
    for(const off of [-.4,0,.4]){
      const a=path[Math.round((1+off)*19)]
      b.beam(u,3.754,.009,a[0],a[1],.009,.039,oak)
    }
    for(const [bottom,spring,top] of [[5.651,7.775,8.836],[9.413,10.991,11.819]]){
      for(const k of sides){
        const v=u+k*.737
        f.opening({id:f.key('lights'),x:v,y:(bottom+top)/2,width:1.223,kind:'pointed',
          height:top-bottom,rise:top-spring,lights:1,bars:1,trim:cream})
        hood(f,v,spring,.612,top-spring,pale,.775,true)
      }
      for(const k of [-1,0,1]){
        const v=u+k*1.438
        b.cyl(v,(bottom+spring)/2,.105,.078,.105,spring-bottom,k?hornton:red,12)
        b.cyl(v,spring-.097,.105,.142,.081,.17,bath,10)
        b.box(v,spring+.009,.074,.294,.067,.264,bath)
        b.cyl(v,bottom+.047,.105,.102,.142,.113,bath,10)
      }
    }
    f.opening({id:f.key('attic'),x:u,y:13.474,kind:'segmental',width:2.114,
      height:2.162,rise:.445,lights:2,bars:1,trim:cream})
    hood(f,u,14.11,1.057,.445,bath,.867)
    for(const k of sides)b.beam(u+k*(w/2-.619),4.836,.086,u+k*(w/2-.277),5.283,.818,.089,iron)
  }
  for(const y of [5.389,9.094,12.017,15.028])f.moulding({y,profile:y===15.028?cornice:string,colour:bath})
  balcony(b,0,5.42,.949,f.w)
  for(let i=-14;i<=14;i++){
    const x=i*f.w/30
    b.box(x,5.337,.43,.073,.156,.961,iron)
    for(const k of sides)b.beam(x,5.595,.934,x+k*.148,5.954,.934,.023,iron)
  }
  b.box(0,5.951,.966,7.492,.502,.078,green)
  f.sign('GRIMBLY, HUGHES & CO.',0,5.951,1.014,7.436,.462,green,cream)
  return ironmonger(a)
}

function ironmonger(a){
  const f=block(a,'cornmarket/58',14.601,16.3,brick,'57–58, Isons, Kidman & Watts',
    {role:'brick',ends:[-1],frontDepth:.841,roof:{rise:2.688}})
  pitch(f,0,14.601,-8.15,f.w,16.3,2.688,slate,brick)
  casework(f,'shop',{name:'ISONS, KIDMAN & WATTS',trade:'iron',tint:navy,entry:-1,
    awning:true,style:'iron',font:'egyptian',shelves:3,lights:3,return:'square'},.651)
  const b=retain(f,'ironmonger-shafts')
  // Two groups of slender pointed arches with carved springers in
  // Oxford History 55_58_old. The attic above the crop is conjectural.
  const step=(f.w-.56)/6
  for(const [base,shoulder,top] of [[4.097,6.515,7.419],[7.956,9.984,10.762]]){
    for(let i=-3;i<=3;i++){
      const x=i*step
      b.cyl(x,(base+shoulder)/2,.122,.083,.097,shoulder-base,bath,12)
      b.cyl(x,shoulder-.121,.122,.151,.081,.144,buff,12)
      b.box(x,shoulder-.031,.096,.301,.099,.278,bath)
      b.box(x,base+.079,.095,.274,.158,.263,buff)
      for(const k of sides)rosette(f,x+k*.068,shoulder-.136,.238,.061,pale)
      if(i===3)continue
      const u=x+step/2,r=step/2-.115
      f.opening({id:f.key('arcade'),kind:'pointed',x:u,y:(base+top)/2,width:2*r,
        height:top-base,lights:1,rows:3,bars:1,rise:top-shoulder,trim:oak})
      hood(f,u,shoulder,r,top-shoulder,bath,.631,true)
      hood(f,u,shoulder,r+.116,top-shoulder+.116,buff,.324,true)
    }
  }
  for(const i of [-2,-1,0,1,2])sash(f,i*f.w/5,12.692,.925,2.034,1,2)
  for(const y of [3.934,7.693,11.038,14.439])f.moulding({y,profile:y===14.439?cornice:string,colour:bath})
  for(let i=-10;i<=10;i++)b.box(i*.317,14.187,.071,.157,.169,.213,bath)
  stack(f,-2.522,16.777,-8.762,3,brick)
  return f
}

// Retain the narrow entry between the ironmonger and the bank.
function crownGate(isons,bank){
  const gate=run(309.81,283.7,308.94,281.24)
  const model=building(gate,{id:'cornmarket/crown-passage',period:1911,width:gate.w,depth:16.31,eaves:6.85,wall:pale,
    source:'Oxford History, The Crown, OS 25-inch passage between Nos. 58 and 59.'})
  elevation(model,'front',gate).part('passage',{kind:'passage',x:0,width:gate.w,height:2.81})
  gate.box(0,3.727,-.029,gate.w+.35,.229,.44,oak)
  gate.box(0,3.226,.093,gate.w+.052,.821,.243,green)
  // The framed sign and second lintel are both visible from Cornmarket
  // in Oxford History's Crown entrance photograph. Paint and ironwork
  // inferred. Keep the original 2.81 m clear all along the centre.
  gate.sign('THE  CROWN',0,3.231,.235,gate.w-.216,.579,green,gilt)
  for(const k of sides){
    gate.box(0,3.226+k*.366,.238,gate.w,.069,.116,oak)
    gate.box(k*(gate.w/2-.036),3.226,.238,.065,.796,.116,oak)
    gate.box(k*(gate.w/2-.099),3.226,.278,.014,.602,.029,gilt)
    gate.box(0,3.226+k*.312,.278,gate.w-.192,.014,.029,gilt)
    gate.beam(k*(gate.w/2-.038),3.591,-.917,k*(gate.w/2-.038),2.952,-.048,.082,iron)
  }
  for(const side of [isons.left,bank.right]){
    side.moulding({y:.438,profile:string,colour:buff})
    for(const u of [-6,-3,0,3,6]){
      for(const y of [5.226,8.41,11.556])sash(side,u,y,1.172,1.656)
      if(u===-3)door(side,u)
      else opening(side,u,1.733,1.143,1.361,2,1,oak)
    }
  }
  // Rooms over the inner end of the passage, behind the street sign.
  gate.box(0,4.98,-13.83,2.89,3.74,4.96,pale)
  gate.footprint(0,-13.83,2.6,4.96)
  for(let i=-4;i<=4;i++)gate.box(0,3.024,-13.83+i*.551,2.941,.172,.171,oak)
  for(let i=-8;i<=8;i++)gate.box(i*.156,3.104,-13.83,.15,.044,4.949,'#856e52')
  pitch(gate,0,6.85,-13.83,3.08,5,1.37,slate,pale)
  for(const k of sides){
    const room=cased(model,k>0?'inner':'yard',face(gate,0,-13.83+2.48*k,k>0?0:pi),{base:3.11})
    sash(room,0,5.21,1.26,1.51,2)
    room.box(0,3.44,.09,2.84,.69,.29,oak)
    room.sign('THE  CROWN',0,3.44,.251,2.41,.47,iron,gilt)
  }
}

// H. G. W. Drinkwater's Metropolitan Bank, Jackson's Oxford Journal
// 11 Oct 1890. Doulting stone, three attic gables and twin oriels.
// Early Carfax views (65_draper and south_end) give tall rectangular
// lights at the bank. Their internal divisions and doorway are inferred.
// 59_61_greggs gives the levels and returns of the surviving stonework.
function metropolitan(s){
  const f=block(s,'cornmarket/59-61',13.361,16.45,bath,'59–61, Metropolitan Bank, Jackson’s Oxford Journal 11 Oct 1890',
    {ends:[1],roof:{rise:2.98}})
  const w=f.w/3
  gables(f,13.361,16.45,3,2.98,bath,'#68564d')
  for(let j=-1;j<=1;j++){
    const u=j*w
    trimPath(f,[[u-w/2,13.353],[u,16.341],[u+w/2,13.353]],buff,.564,.146)
    if(j){
      // Leave the soffit visible from below. The underside contracts
      // on the same three mitres as the windows. The photographic
      // frieze is foliated, individual leaf shapes are interpretive.
      const faces=f.bay({id:f.key('oriel'),x:u,width:3.697,frontWidth:2.128,lights:2,projection:.908,
        base:4.526,top:10.576,joinery:'square',rows:4,bars:1,trim:bath,surround:bath,
        courses:[7.418,7.962],tiers:[{y:6.094,height:2.246},{y:9.214,height:1.968}],
        support:{strips:[[[3.881,.482,.204],[3.952,.524,.319]],
          [[4.004,.611,.49],[4.083,.772,.693],[4.213,.901,.913],[4.293,.951,.948]],
          [[4.49,.991,.985],[4.526,1,1]]]},
        compose:bay=>{
          for(const y of [4.585,10.583])bay.band(y,bath,string)
        }})
      for(const side of faces){
        const front=side===faces[0],n=front?5:3
        const g=carving(side,{y:4.39,z:-.012,colour:bath})
        for(let i=0;i<n;i++){
          const x=side.w*((i+.5)/n-.5)
          acanthusSpray(g.child(x,.076,-.018,.382,pi),{fine:i%2===0})
        }
        // The paired lights have simple rounded upper corners on
        // the second storey and cusped shoulders on the first.
        for(const x of front?[-.45,.45]:[0]){
          const r=front?.375:.372
          for(const [y,h] of [[6.911,.268],[9.916,.264]]){
            hood(side,x,y,r,h,bath,.396)
            if(y>7)continue
            for(const k of sides){
              trimPath(side,[[x+k*r,y],[x+k*.295,y-.025],[x+k*.281,y+.082],[x+k*.167,y+.207]],bath,.347)
            }
          }
        }
      }
      canopy(faces[0],0,10.727,2.168,.449,bath)
      rosette(faces[0],0,10.875,.145,.126,buff)
      for(const k of sides)for(let i=-1;i<=1;i++){
        const side=faces[k<0?1:2],x=i*.304
        side.box(x,10.793,.006,.098,.382,.197,bath)
        side.box(x,10.978,.006,.315,.118,.237,bath)
      }
      opening(f,u,1.993,3.044,2.536,3,1,oak)
      f.moulding({y:.598,from:u-1.686,to:u+1.686,profile:string,colour:pale})
    }else{
      f.door({id:'bank',width:2.036,height:2.49,sill:.146,paint:oak,trim:bath,
        kind:'panelled',paired:true,fanlight:'festoon',fanHeight:.604})
      f.box(0,.04,.175,2.438,.193,.606,buff)
      for(const y of [6.094,9.214])opening(f,u,y,1.881,y<7?2.246:1.968,2,1,bath)
      for(const y of [7.418,7.962,10.583])f.moulding({y,profile:string,colour:bath})
    }
    opening(f,u,12.177,1.939,1.78,2,1,bath)
    f.box(u,13.174,.103,2.364,.139,.308,buff)
    f.box(u,13.322,.079,2.65,.083,.259,bath)
  }
  const order=retain(f,'bank-piers')
  for(const i of [-1.5,-.5,.5,1.5]){
    const x=i*w*.958
    order.box(x,1.877,.068,.491,4.279,.316,bath)
    order.box(x,.319,.12,.564,.998,.364,buff)
    order.box(x,3.172,.112,.571,.258,.431,bath)
    order.box(x,3.346,.147,.641,.109,.469,pale)
    for(const k of sides)order.box(x+k*.204,1.937,.208,.053,2.279,.114,pale)
    if(Math.abs(i)>1)hopper(f,x,3.934,13.023,iron,.182)
    else hopper(f,x,10.793,13.023,iron,.143)
  }
  f.moulding({y:3.452,profile:string,colour:bath})
  f.moulding({y:4.127,profile:cornice,colour:bath})
  f.box(0,3.793,.115,5.81,.481,.261,navy)
  f.sign('METROPOLITAN  BANK',0,3.793,.253,5.727,.451,navy,gilt)
  for(const k of sides)stack(f,k*w/2,15.181,-5.455,3,brick)
  return f
}

// Hare, 1896–7, HE 1186063. Oxford History 62–65, 65_draper and
// street_views/carfax_lamppost and samuels, after 1904. Two low tiers
// of narrow lights, a broad blind drum and a flared tiled cap. Keep the
// lantern and the little entrance at 63, before the 1925 assembly rooms.
export function eastCorner(){
  const d=6.267
  const f=block(run(320.02,313.91,314.31,296.23),'cornmarket/62-65',12.794,d,bath,
    '62–65, Frank East photograph and early Carfax views, HE 1186063',
    {ends:[-1],frontDepth:.838,endDepth:{[-1]:.838},roof:{rise:3.273}})
  const w=f.w,sun=6.146,main=w-sun,slopes='#63564a'
  pitch(f,0,12.794,-d/2,w,d,2.899,slopes,bath)
  const side=f.left
  const draper={name:'FRANK EAST',trade:'cloth',tint:oak,font:'roman',handbills:true,style:'iron',
    return:'bow',arched:true,spacing:.739}
  // Keep a broad stone bearing below the turret. The return display
  // finishes at the rear cheek of the Cornmarket case.
  const post=1.268
  casework(f,'draper',{...draper,entry:1,lights:2},.599,(post-sun)/2,main-post)
  const window=casework(side,'draper',{...draper,entry:-1,lights:1},.599)
  const blind=retain(window,'angle-blind')
  const width=window.w-.84
  shopBlind(blind,{id:'blind',x:-.082,width,tint:oak,
    head:[3.051,.814],rail:[2.416,2.248],pivot:[2.096,.701]})
  // Crank the bracket back to the jambs to clear the gateway on
  // one end and the corbel above the corner post on the other.
  for(const k of sides){
    const x=-.082+k*(width/2-.094),jamb=k*(window.w/2-.135)
    blind.box(jamb,2.096,.653,.083,.205,.153,iron)
    blind.box((x+jamb)/2,2.096,.729,Math.abs(jamb-x),.052,.062,iron)
  }
  f.box((post-w)/2,1.548,.043,post,3.696,.182,bath)
  f.box((post-w)/2,.238,.067,post,.416,.366,buff)
  // The framed panel on the pier faces down the street.
  const pier=face(f,-w/2+.001,-.372,-pi/2)
  pier.box(0,1.437,.08,.851,2.255,.192,buff)
  pier.box(0,1.437,.188,.696,2.087,.041,oak)
  pier.box(0,1.437,.214,.58,1.979,.023,'#947d59')
  for(const k of sides)pier.box(k*.333,1.437,.235,.038,2.096,.044,cream)
  const right=elevation(f.model,'sun',face(f,main/2,0),{width:sun})
  const dormers=cased(f.model,'dormers',face(right,0,.025),{width:sun,base:12.63,top:14})
  casework(f,'wine',{name:'SUN WINE STORES',trade:'beer',tint:green,entry:-1,style:'iron',
    shelves:3,return:'splay',arched:true,lights:1},.514,main/2-.966,sun-1.932)
  right.door({id:'vaults',x:2.11,width:1.392,height:2.284,sill:.097,kind:'panelled',paint:oak,
    paired:true,trim:bath,fanlight:'festoon',fanHeight:.468})
  hood(right,2.11,2.763,.729,.563,bath,.938)
  right.sign('SUN VAULTS',2.082,3.542,.058,1.82,.304,green,gilt)
  sunLantern(right,2.681)
  for(const y of [3.814,7.917]){
    f.moulding({y,profile:y<4?cornice:string,colour:pale,mitres:[1,0]})
    side.moulding({y,profile:y<4?cornice:string,colour:pale,mitres:[0,1]})
  }
  const gableWidth=(main-1.053)/2,braces=retain(right,'sun-dormers')
  for(const k of sides){
    // The paired arches and the gable lights have the same axes. Each
    // gable has a single round-headed centre rising between flat lights.
    const x=(1.053-sun)/2+k*gableWidth/2
    const g=elevation(f.model,'arch-'+k,face(f,x,0),{width:gableWidth})
    const attic=cased(f.model,'gable-'+k,face(g,0,.032),{width:gableWidth,base:12.42,top:16},bath)
    const slots=retain(g,'ventilation')
    pitch(face(g,0,-1.657,pi/2),0,12.681,0,3.319,gableWidth,3.273,slopes,bath)
    trimPath(g,[[-gableWidth/2,12.652],[0,15.963],[gableWidth/2,12.652]],bath,.864,.097)
    canopy(g,0,15.667,1.236,.556,bath)
    for(const j of sides){
      const a=j*1.262
      opening(g,a,9.857,1.408,1.881,2,0,bath)
      canopy(g,a,10.956,1.648,.758,bath)
      g.box(a,8.824,.043,1.768,.077,.205,buff)
      opening(attic,j*.829,13.143,.639,1.193,1,0,bath)
      attic.box(j*.829,13.804,.068,.782,.117,.192,bath)
    }
    attic.opening({id:'centre',kind:'segmental',x:0,y:13.395,width:.882,
      height:1.7,rise:.444,lights:1,bars:0,trim:bath})
    hood(attic,0,13.801,.452,.444,bath,.774)
    retain(attic,'gable-key').box(0,14.289,.105,.148,.243,.191,bath)
    g.box(0,12.422,.102,2.764,.131,.327,bath)
    const r=2.206,spring=5.374
    g.opening({id:'arcade',kind:'segmental',x:0,y:5.858,width:2*r,height:3.444,rise:2.206,
      lights:3,bars:0,trim:iron,rows:5})
    g.box(0,spring,-.04,r*2,.098,.145,iron)
    hood(g,0,spring,r,r,pale,1.18)
    hood(g,0,spring,r+.211,r+.211,buff,.549)
    g.box(0,4.034,.083,r*2+.257,.126,.346,cream)
    // Narrow ventilation slots beneath the attic sills and between
    // the paired upper windows, in the early northward photographs.
    for(const h of [8.411,12.014])for(const j of [-1,0,1]){
      slots.box(j*.177,h,.018,.102,.238,.045,buff)
      slots.box(j*.177,h,.044,.064,.194,.013,iron)
    }
    const q=k*1.533
    right.opening({id:'lower-'+k,kind:'segmental',x:q,y:5.275,width:1.591,height:2.379,
      rise:.718,lights:1,bars:0,trim:iron})
    hood(right,q,5.746,.818,.742,buff,.71)
    for(const j of sides)opening(right,q+j*.422,6.867,.674,.618,1,0,bath)
    right.box(q,7.316,.059,1.943,.136,.237,bath)
    opening(right,q,9.857,1.429,1.881,2,0,bath)
    canopy(right,q,10.956,1.669,.758,bath)
    right.box(q,13.301,-1.069,1.855,1.28,2.11,oak)
    opening(dormers,q,13.273,1.471,1.066,2,0,oak)
    pitch(face(right,q,-1.057,pi/2),0,13.937,0,2.426,2.034,.728,slate,pale)
    for(const j of sides){
      braces.beam(q,14.72,.186,q+j*1.095,13.902,.186,.107,oak)
      braces.beam(q+j*.821,12.623,.283,q+j*.821,12.036,.015,.071,iron)
    }
  }
  right.moulding({y:12.645,profile:cornice,colour:oak})
  for(const x of [(1.053-sun)/2,w/2-sun,w/2-.139])hopper(f,x,3.738,12.173,iron,.19)
  // Southern return above the street blind. A single high opening can
  // be made out to the left of the turret on the Samuel postcard.
  side.opening({id:'lower',kind:'segmental',x:-.668,y:5.357,width:2.844,height:2.519,
    rise:.934,lights:3,bars:0,trim:iron})
  hood(side,-.668,5.682,1.443,.953,pale)
  opening(side,-.672,9.857,2.466,1.881,3,0,bath)
  canopy(side,-.672,10.956,2.75,.942,bath)
  opening(cased(f.model,'return-gable',face(side,0,.034),{width:d,base:12.79,top:15.75}),0,13.558,1.387,1.036,3,0,bath)
  trimPath(side,[[-d/2,12.82],[0,15.751],[d/2,12.82]],bath,1,.089)
  side.sign('CORN MARKET STREET',-.669,4.149,.187,2.721,.319,navy,cream)
  eastTurret(f,slopes)
  for(const x of [-3.179,2.987,8.419])stack(f,x,15.734,-3.779,3,bath)
  sunVaults()
}

function sunLantern(f,x){
  // Wall lantern identified as the billiard rooms sign in the caption
  // to 65_draper. Size, lettering layout and brackets inferred.
  const b=retain(f,'sun-lantern')
  const light={gas:'#fff0ca'}
  b.box(x,4.863,.027,.145,.92,.217,iron)
  b.box(x,4.971,.649,.063,.074,1.341,iron)
  b.beam(x,5.297,.066,x,4.953,1.136,.045,iron)
  b.cyl(x,4.881,1.048,.12,.504,.21,iron,4,0,0,pi/4)
  b.box(x,4.406,1.048,.629,.789,.639,light)
  for(const k of sides){
    const panel=retain(face(f,x+k*.319,1.048,k*pi/2),'lantern-frame')
    panel.sign('SUN',0,4.562,.007,.522,.218,pale,oak)
    panel.sign('BILLIARD',0,4.32,.007,.551,.139,pale,oak)
    panel.sign('ROOMS',0,4.158,.007,.539,.143,pale,oak)
    for(const j of sides)panel.box(j*.319,4.406,0,.035,.784,.042,iron)
    b.box(x,4.407+k*.387,1.048,.731,.048,.721,iron)
  }
  b.ball(x,3.952,1.048,.066,.088,.066,gilt)
}

function eastTurret(f,tiles){
  const corner=face(f,-f.w/2+.368,-.433),n=10,angle=2*pi/n
  const wall=material('ashlar',bath)
  // Seat the splayed corbel on the angle pier. Turn all the mouldings
  // on the very same decagon as the lights and roof, including the lip.
  const courses=[[2.481,.917],[2.554,1.003],[2.616,1.008],[2.749,1.097],
    [2.926,1.326],[3.01,1.426],[3.053,1.451],[3.121,1.456],[3.224,1.54],[3.372,1.542],
    [3.444,1.61],[3.47,1.538],[4.168,1.538],[4.229,1.612],[4.288,1.612],[4.342,1.331],
    [5.558,1.331],[5.672,1.58],[5.769,1.639],[5.818,1.639],[5.887,1.564],
    [9.209,1.564],[9.271,1.612],[9.347,1.612],[9.411,1.339],[10.949,1.339],
    [11.051,1.506],[11.114,1.552],[11.191,1.673],[11.247,1.694]]
  for(let i=1;i<courses.length;i++){
    const [y,r]=courses[i-1],[top,R]=courses[i]
    corner.cyl(0,(y+top)/2,0,R,r,top-y,top-y>.6?wall:pale,n)
  }
  for(let j=-4;j<=1;j++){
    const a=(j+.5)*angle,r=1.331*Math.cos(angle/2)
    // In 65_draper the broad blind stage has eight beds. Half stones
    // on alternate courses carry each vertical joint around the turn.
    const drum=face(corner,1.564*Math.cos(angle/2)*Math.sin(a),1.564*Math.cos(angle/2)*Math.cos(a),a)
    const ashlar=stoneBed(drum,{joint:.008,arris:.004})
    for(const [lo,hi,radius,count] of [[3.47,4.168,1.538,2],[5.887,9.209,1.564,8]]){
      const z=(radius-1.564)*Math.cos(angle/2)+.017
      const side=(radius+.017)*Math.sin(angle/2),h=(hi-lo)/count
      for(let i=0;i<count;i++){
        const y=lo+i*h
        const ends=i%2?[-side,0,side]:[-side,side]
        for(let k=1;k<ends.length;k++){
          const u=ends[k-1],v=ends[k]
          ashlar.stone([[u,y],[v,y],[v,y+h],[u,y+h]],z,.029)
        }
      }
    }
    const facet=cased(f.model,'turret-'+j,face(corner,r*Math.sin(a),r*Math.cos(a),a),
      {width:.956,base:4.27,top:11.04},bath)
    for(const [y,h] of [[4.945,1.026],[10.173,1.343]]){
      facet.opening({id:facet.key('slit'),kind:'segmental',x:0,y,width:.539,
        height:h,rise:.168,lights:1,bars:0,rows:5,trim:bath})
      const u=.433
      for(const k of sides)facet.box(k*u,y,-.049,.217,h+.179,.216,wall)
    }
  }
  // No lamp on this face in samuels or 65_draper. Treat the bull's-eye
  // reported on 15 Oct 1898 as superseded by Payne's illuminated dial
  // (Jackson's Oxford Journal 13 Oct 1900). Keep the blind stage clear.
  const finial=retain(corner,'turret-cap',380)
  const radius=t=>.121+1.472*(1-t)+.221*(1-t)**5
  for(let i=0;i<22;i++){
    const b=11.235+i*.171,r=radius(i/22),t=radius((i+1)/22)
    finial.cyl(0,b+.0855,0,t,r+.038,.171,tiles,n)
    finial.cyl(0,b+.006,0,r+.038,r+.036,.019,'#403b36',n)
  }
  finial.cyl(0,15.067,0,.073,.181,.222,iron,10)
  finial.cyl(0,15.564,0,.032,.067,.914,iron,8)
  finial.ball(0,15.496,0,.096,.109,.096,gilt)
}

function sunVaults(){
  // The Sun Vaults extend back along the north of the old churchyard.
  // The August 1861 description in Jackson's Oxford Journal names
  // Seckham and the Tudor treatment throughout. Retain the OS range
  // behind the 1897 shops. The seven bays, dressings and planting are
  // inferred. Oxford History 62–65, 17 January 1912 caption.
  const vaults=block(run(290.97,314.303,311.727,307.147),'cornmarket/sun-vaults',7.279,5.331,brick,
    '62–65, Sun Vaults, Jackson’s Oxford Journal 24 Aug 1861, Oxford Journal Illustrated 17 Jan 1912 caption',
    {role:'brick',ends:[-1],roof:{rise:2.09}})
  pitch(vaults,0,7.279,-2.667,vaults.w,5.334,2.09,slate,material('brick',brick))
  for(const x of [-9,-6,-3,0,3,6,9]){
    for(const y of [1.902,5.413]){
      if(y<3&&x===6){
        vaults.door({id:'saloon',x,width:1.459,sill:.112,height:2.243,kind:'panelled',paint:green,
          trim:bath,paired:true,fanlight:'festoon',fanHeight:.539})
        vaults.box(x,.042,.138,1.674,.153,.451,buff)
      }else{
        opening(vaults,x,y,y<3?1.836:1.52,y<3?2.044:1.791,y<3?3:2,1,bath)
      }
      const h=y<3?3.063:6.444,r=y<3?1.046:.887
      trimPath(vaults,[[x-r,h-.24],[x-r,h],[x+r,h],[x+r,h-.24]],buff,.518)
    }
  }
  for(const y of [.581,3.752,7.131]){
    vaults.moulding({y,profile:string,colour:buff,mitres:[1,0]})
    vaults.left.moulding({y,profile:string,colour:buff,mitres:[0,1]})
  }
  for(const y of [1.902,5.413])opening(vaults.left,0,y,1.529,1.827,2,1,bath)
  trimPath(vaults.left,[[-2.676,7.275],[0,9.369],[2.676,7.275]],buff,.725,.137)
  for(const k of sides){
    hopper(vaults,k*10.542,.218,6.684)
    stack(vaults,k*7.04,8.864,-2.74,3,brick)
  }
  tree(vaults,1.57,4.064,9.18)
  vaults.obstacle(1.57,4.064,.557,.557)
}
