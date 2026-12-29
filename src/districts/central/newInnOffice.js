import {placed,retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {brickHead,face,gradedSill,groundLevel,pi,pitch,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {gableFace,joinedGable} from '../../architecture/gable.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {timber} from '../../architecture/craft/timber.js'
import {pitchSection} from '../../architecture/roofs/cover.js'
import {panel,shelves} from '../../architecture/craft/oak.js'
import {ironBar,scraper} from '../../architecture/craft/wrought.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {frontage,light,ledge,fillet,gutter,putty,red,old,tiles,grey,iron} from '../../union/streetFabric.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {angle,world} from '../../survey/southRoads.js'
import {layFlag} from '../../survey/streetProfile.js'

const oak=material('wood','#674732'),deal=material('wood','#9c784e'),pine=material('wood','#845a36')
const oil=material('paint','#394b41'),black=material('paint','#302e27'),stone=material('ashlar','#bca887')
const brass=material('brass','#b98c46'),lime=material('render','#dfd0b7'),board=material('floorboard','#987552')
const brick=material('brick','#934f3a'),cream='#ebd8ac'
const lead=material('lead','#625f58'),buff=material('brick','#bb8c67')
const source='OS 1876 in Graham fig.5, earlier yard divisions. Oxford Heritage Walks 6 p.55, office at back. Kelly’s Oxfordshire 1907 p.302, Taylor & Co.'
const inferred='Elevations, bay spacing, openings, furnishings, lettering and use of individual workrooms. Later OHC POX0107672–5, catalogue entries only.'
const metadata={period:1907,source,inferred}
const apron=stockSection('new-inn/apron',[[-.5,-.5],[.314,-.5],[.326,-.25],[.352,-.25],[.362,-.5],
  [.46,-.5],[.5,-.42],[.5,.125],[.478,.219],[-.19,.5],[-.5,.5]])
const mould=stockSection('new-inn/nosing',[[-.5,-.5],[.138,-.5],[.151,-.421],[.187,-.421],
  [.196,-.5],[.388,-.5],[.473,-.407],[.5,-.23],[.5,.275],[.458,.394],[.367,.5],[-.5,.5]])
const puttyBar=stockSection('new-inn/putty',[[-.5,-.5],[.096,-.5],[.369,-.29],[.426,-.29],
  [.5,-.18],[.5,.18],[.426,.29],[.369,.29],[.096,.5],[-.5,.5]])(putty)

// A fixed work light below a row of opening hoppers. Glaze at the
// rebate, so the glazing bars have an inner bead as well as outer putty.
function workLight(f,id,x,y,width,height,lights,rows=3){
  f.opening({id,kind:'fixed',x,y,width,height,lights,rows,trim:oil},()=>{
    const g=retain(face(f,x,0),'yard-light'),h=height/2,w=width/2
    const a=y-h+.079,b=y+h-.066,rail=b-(b-a)/rows
    const pane=(width-.136)/lights
    clearPane(f,x,y,width-.13,height-.126)
    for(const k of sides){
      g.box(k*(w-.034),y,-.157,.068,height,.157,oil)
      g.box(k*(w-.077),y,-.099,.025,height,.061,putty)
      g.box(k*(w-.012),y,-.29,.025,height,.139,deal)
      g.box(k*(w-.032),y,-.36,.072,height,.013,oak)
      g.box(0,y+k*(h-.034),-.157,width,.069,.157,oil)
    }
    g.box(0,rail,-.14,width-.12,.073,.124,oil)
    g.box(0,rail-.023,-.078,width-.105,.031,.078,mould(oil))
    for(let i=1;i<lights;i++){
      const u=(i-lights/2)*pane
      g.box(u,y,-.123,height-.132,.034,.058,puttyBar,0,pi/2)
      g.box(u,y,-.165,.019,height-.123,.037,oil)
    }
    for(let j=1;j<rows-1;j++)g.box(0,a+(b-a)*j/rows,-.125,width-.135,.035,.058,puttyBar)
    for(let j=0;j<lights;j++){
      const u=(j+.5-lights/2)*pane
      for(const v of [rail+.051,b-.02])g.box(u,v,-.11,pane-.018,.034,.061,putty)
      for(const k of sides){
        g.box(u+k*(pane/2-.024),(rail+b)/2,-.11,.031,b-rail-.046,.061,putty)
        g.box(u+k*pane*.29,rail+.038,-.063,.068,.038,.01,iron)
        g.cyl(u+k*pane*.29,rail+.034,-.055,.007,.007,.078,brass,8,pi/2)
      }
      g.box(u,b-.015,-.176,.066,.04,.019,brass)
      g.box(u+.012,b-.062,-.194,.016,.102,.014,brass,0,.44)
    }
    g.box(0,y-h-.052,-.095,width+.206,.123,.501,apron(old))
    g.box(0,y-h+.022,-.297,width+.149,.04,.195,mould(oak),pi)
  })
}

// The solid storey above the office seats on the inner leaves. Keep
// the two long walls cut right through and both gable ends returned.
function range(s,id,from,to,depth,eaves,rise,wall=brick,cover=grey,room=0){
  const f=frontage(s,from,to),roof={kind:'pitched',rise,cover}
  const spec={...metadata,id:'new-inn-yard/'+id,from,to,depth,eaves,wall,roof,
    frontDepth:.36,rearDepth:.192,gableEnds:sides,endDepth:{1:.24,[-1]:.24}}
  if(room)spec.workroom={level:f.datum,ceiling:room}
  const gable=id==='office'&&joinedGable(spec,{id:'office-gable',x:0,z:.083,width:5.33,rise:2.57,coping:old})
  if(gable)roof.crossings=[gable.wing]
  const {front,rear,ends}=streetRange(spec,f)
  if(gable){
    const attic=gable.build(front)
    light(attic,'attic',0,7.565,1.21,1.27,2,'casement',2)
    for(const k of sides){
      const x=k*(f.w+5.33)/4
      eavesGutter(front,(f.w-5.33)/2,eaves-.1,.162,x)
      fallPipe(front,k*(f.w/2-.235),eaves-.1,groundLevel(f,k*(f.w/2-.235)))
    }
  }else gutter(front,eaves,f.w/2-.235)
  gutter(rear,eaves,-f.w/2+.233)
  const foot=groundLevel(f,0)
  front.course({y:foot-.088,height:.811,depth:.152,z:-.037,material:old})
  front.course({y:foot+.366,height:.105,depth:.16,z:-.018,material:stone})
  if(room){
    for(const k of sides)f.obstacle(k*(f.w/2-.12),-depth/2,.24,depth)
    f.obstacle(0,-depth+.096,f.w,.192)
    f.box(0,room-.021,-depth/2,f.w-.47,.043,depth-.388,lime)
  }
  return {front,rear,ends}
}

function counter(f){
  const g=retain(f,'booking-counter')
  g.box(0,.508,-.322,7.69,.996,.644,oak)
  g.box(0,.046,-.319,7.746,.092,.692,black)
  for(let i=-5;i<=5;i++)panel(placed(f,i*.692,.023,0,.11),{width:.69,height:.826,style:'raised'})
  g.box(0,.952,.031,7.707,.024,.129,mould(pine))
  g.box(0,1.027,-.312,7.804,.067,.911,mould(deal))
  // A chased brass rail keeps the dispatch ledger clear of parcels.
  for(const k of sides){
    g.cyl(k*2.59,1.214,.046,.014,.014,2.418,brass,14,pi/2)
    for(const i of [-1,0,1]){
      const x=k*2.59+i*1.17
      g.cyl(x,1.134,.046,.012,.017,.146,brass,12)
      g.cyl(x,1.068,.046,.042,.042,.014,brass,16)
      g.ball(x,1.216,.046,.025,.025,.025,brass)
      for(const d of sides)g.ball(x+d*.03,1.075,.046,.004,.002,.004,iron)
    }
  }
  f.obstacle(0,-.312,7.804,.912)
  const top=placed(f,0,-.262,-.09,1.061)
  // Leave the working leaves blank apart from the ruling. The entries
  // in a particular day's book and the house's charges are unknown.
  for(const k of sides){
    top.box(k*.147,.007,0,.289,.014,.387,'#623124')
    top.box(k*.146,.024,0,.28,.023,.373,'#c8af7b')
    const page=retain(face(top,k*.145,0),'ledger')
    page.box(0,.037,0,.281,.004,.373,'#ebdbb2')
    for(let i=-9;i<=9;i++)page.box(0,.0392,i*.017,.262,.0004,.00072,'#9c9d8c')
    for(const x of [-.105,.072,.105])page.box(x,.0394,0,.0009,.0004,.352,'#b1755e')
  }
  top.cyl(0,.027,0,.014,.014,.39,'#592d20',12,0,pi/2)
  top.cyl(.371,.03,-.067,.04,.051,.06,'#2b3933',8)
  top.cyl(.371,.065,-.067,.026,.031,.015,brass,14)
  top.beam(.371,.068,-.067,.424,.267,-.013,.0075,oak)
  // Bell mouth, foot, plunger and narrow annular shadow.
  for(const [y,r,R,h,finish] of [[.01,.089,.095,.02,oak],[.024,.082,.087,.009,brass],
    [.052,.012,.012,.058,iron],[.071,.069,.071,.013,brass],[.088,.051,.069,.021,brass],
    [.104,.018,.051,.012,brass],[.12,.005,.005,.027,iron],[.138,.018,.015,.009,brass]])
    top.cyl(-.531,y,.202,r,R,h,finish,28)
}

function bookcase(f){
  shelves(f,{width:2.56,height:2.277,depth:.361,tiers:5})
  f.obstacle(0,.18,2.56,.411)
  const g=retain(f,'office-daybooks'),covers=['#61352d','#3e4b40','#42362a','#854a30']
  for(const k of sides)for(let i=0;i<5;i++){
    const base=.109+i*(2.277-.173)/5,x=.636*k
    if((i===1&&k<0)||(i===2&&k>0)){
      for(let j=0;j<3;j++){
        const a=x+(j-1)*.366
        g.box(a,base+.137,.18,.352,.264,.34,deal)
        g.box(a,base+.136,.351,.331,.237,.031,pine)
        g.box(a,base+.162,.37,.119,.063,.005,brass)
        g.box(a,base+.162,.374,.103,.049,.004,cream)
        g.ball(a,base+.087,.382,.022,.021,.026,brass)
      }
      continue
    }
    for(let j=0;j<(i===4?6:10);j++){
      const a=x+(j-4.5)*.106,h=.294+.018*((j+2*i)%4),v=base+h/2
      const c=covers[(j+i)%4]
      g.box(a,v,.182,.101,h,.306,c)
      g.cyl(a,v,.332,.046,.046,h,c,12)
      for(const u of [.14,.72,.91])g.cyl(a,base+u*h,.332,.047,.047,.005,brass,12)
      g.box(a,v+.029,.378,.057,.069,.005,'#d1b776')
    }
  }
}

// Over the rising east corner the terrain comes up through a floor set
// to the threshold alone. Lay a level deck above it and register the
// changing distance down to the ground in strips across the room.
function floorLevel(f,width,depth){
  let level=gradedSill(f,0,width,.087)
  const n=Math.ceil(f.w),span=(f.w-.48)/n
  for(let i=0;i<=n;i++)for(const z of [0,-depth/2,-depth])
    level=Math.max(level,groundLevel(f,(i-n/2)*span,z)+.048)
  return level
}

// Keep the standing surface out from under the counter, benches and
// uprights. 'room' has its datum at the finished boards.
function floorWalk(room,l,r,near,far){
  const n=Math.ceil(r-l),span=(r-l)/n
  for(let i=0;i<n;i++){
    const x=l+(i+.5)*span
    layFlag(...world(...room.survey(x,-(near+far)/2)),room.yaw-angle,span,far-near,0,
      [room.survey(x-span/2,-far),room.survey(x+span/2,-far)],
      -groundLevel(room,x,-far),-groundLevel(room,x,-near))
  }
}

function office(s){
  const {front:f,ends}=range(s,'office',[295.93,421.83],[295.37,409.68],5.51,6.77,2.67,stone,tiles,3.15)
  const floor=floorLevel(f,1.295,5.31)
  f.door({id:'booking',x:0,width:1.295,height:2.304,sill:floor,fanlight:'square',fanHeight:.374,
    kind:'clear',walkThrough:'left',trim:oak.tint,paint:oil.tint})
  for(const k of sides){
    f.obstacle(k*(f.w+1.295)/4,-.18,(f.w-1.295)/2,.36)
    workLight(f,'counter-'+k,k*3.86,1.67,2.87,1.84,4,3)
    f.box(k*3.86,2.708,-.031,3.21,.231,.142,old)
    for(let i=-1;i<=1;i++)f.box(k*3.86+i*.763,2.707,.041,.007,.216,.006,'#776754')
    for(const y of [1.39,1.519]){
      f.box(k*.792,y,.026,.139,.127,.078,oak)
      f.cyl(k*.792,y,.088,.031,.024,.053,brass,18,0,pi/2)
    }
  }
  for(const x of [-3.86,0,3.86]){
    light(f,'room-'+x,x,5.07,1.43,1.76,2,'sash',4,putty,{lift:x===0?.114:0})
    ledge(f,x,5.974,1.736,fillet,.043,old)
  }
  // The OHC caption of POX0107675 locates a light on the north side.
  // Adopt the upper room as its place, dimensions conjectural.
  light(ends[1],'north',0,5.07,1.43,1.76,2)
  f.box(0,3.26,.062,10.79,.746,.152,oak)
  f.sign('TAYLOR & CO.   •   OMNIBUS OFFICE',0,3.26,.141,10.632,.551,oak.tint,cream)
  for(const k of sides){
    f.box(0,3.26+k*.313,.154,10.73,.038,.056,mould(pine))
    f.box(0,3.26+k*.284,.169,10.656,.005,.005,brass)
    f.box(k*5.355,3.26,.149,.073,.667,.044,pine)
  }
  ledge(f,0,3.633,10.924,fillet,.112,old,.127)
  pavedApron(f,-1.48,.026,2.96,1.113,5,2,.078,.035)
  scraper(placed(f,1.105,.268,0,groundLevel(f,1.105,.268)+.072),{width:.443})
  f.obstacle(1.105,.268,.443,.274)
  const inside=placed(f,0,0,0,floor)
  const span=f.w-.488
  floorWalk(inside,-.64,.64,0,.36)
  floorWalk(inside,-2.668,2.668,.36,.924)
  floorWalk(inside,-5.641,5.641,.924,2.497)
  floorWalk(inside,-5.641,5.641,3.442,4.861)
  inside.box(0,-.038,-.298,1.306,.076,.124,oak)
  inside.box(0,-.137,-2.837,span,.216,4.966,oak)
  for(let i=0;i<31;i++)inside.box(0,-.015,-.358-(i+.5)*.16,span,.03,.158,board)
  inside.box(0,1.572,-5.305,span,3.173,.019,lime)
  for(const k of sides){
    inside.box(k*(span/2-.015),1.541,-2.836,.043,3.182,4.94,lime)
    inside.box(k*(span/2-.049),.131,-2.836,.045,.262,4.94,oak)
    inside.box(k*(span/2-.055),1.041,-2.836,.052,.114,4.94,pine)
    const bench=face(inside,k*4.04,-.669,pi)
    floorWalk(inside,k*4.77-.83,k*4.77+.83,2.497,3.442)
    bench.box(0,.456,0,2.645,.069,.407,mould(pine))
    for(const u of [-1.044,0,1.044])bench.box(u,.218,0,.084,.423,.322,oak)
    bench.obstacle(0,0,2.65,.407)
    bookcase(face(inside,k*2.534,-5.264))
  }
  counter(face(inside,0,-2.657))
  // Round dial facing the passage. A single pair of hands keeps the
  // clock an object on the wall, with no claim to a local timetable.
  for(const [z,r,colour] of [[-5.246,.326,oak],[-5.201,.297,brass],[-5.175,.276,cream]])
    inside.cyl(0,2.11,z,r,r,.054,colour,48,0,pi/2)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    inside.box(Math.sin(a)*.234,2.11+Math.cos(a)*.234,-5.145,.011,i%3?.029:.051,.005,black,0,-a)
  }
  inside.beam(0,2.11,-5.133,-.104,2.224,-5.133,.019,iron)
  inside.beam(0,2.11,-5.13,.184,2.205,-5.13,.012,iron)
}

// Tie the passage to the office wall. Only the end column comes down
// into the turning space. Leave the joist ends visible from the street.
function loftLink(s){
  const from=[303.45,413.16],to=[296.41,414.01],p=frontage(s,from,to)
  const depth=6.88,eaves=5.76,rise=1.97,base=3.65
  const model=building(p,{...metadata,id:'new-inn-yard/loft-link',from,to,width:p.w,
    depth,eaves,wall:brick,roof:{kind:'pitched',rise,cover:grey}})
  const f=model.elevation('front',p,{base,skin:true})
  f.box(.096,(eaves+3.94)/2,-3.52,f.w-.192,eaves-3.94,6.72,brick)
  pitch(f,0,eaves,-3.44,f.w,depth,rise,grey,brick,[1],[-1])
  const end=face(f,-f.w/2,-3.44,-pi/2)
  gableFace(end,{base:3.94,width:depth,eaves,rise,wall:brick,thickness:.192})
  const side=model.elevation('yard',end,{width:depth,base:3.94,top:eaves+rise})
  light(side,'sliding',0,4.898,2.181,1.252,4,'casement',3,putty,{slide:true})
  timber(end,[-3.438,3.883,.038],[3.438,3.883,.038],{width:.278,depth:.194,chamfer:.011})
  timber(end,[-3.438,5.702,.048],[3.438,5.702,.048],{width:.153,depth:.166,chamfer:.013})
  for(const k of sides){
    const x=k*1.157
    timber(end,[x,3.956,.035],[x,5.682,.035],{width:.134,depth:.125})
    timber(end,[x,3.981,.026],[k*3.208,5.684,.026],{width:.128,depth:.117})
    for(const y of [4.029,5.667])end.cyl(x,y,.134,.026,.026,.038,pine,8,0,pi/2)
  }
  side.opening({id:'louvre',x:0,y:6.479,width:1.082,height:.956,kind:'fixed',lights:1,rows:1},()=>{
    const vent=retain(end,'loft-vent')
    vent.box(0,6.479,-.186,1.082,.956,.026,black)
    for(const k of sides){
      vent.box(k*.513,6.479,-.047,.073,.956,.167,oil)
      vent.box(0,6.479+k*.452,-.047,1.105,.065,.179,oil)
    }
    for(let i=-4;i<=4;i++)vent.box(0,6.49+i*.092,-.051,.974,.028,.173,oil,0,0,.593)
    vent.box(0,5.976,-.018,1.248,.089,.326,apron(old))
    brickHead(side,0,6.957,1.065)
  })
  eavesGutter(f,f.w,eaves-.091)
  const beam={width:.216,depth:.264,colour:oak},g=retain(f,'link-frame')
  timber(f,[-3.84,3.758,.014],[4.64,3.758,.014],beam)
  timber(f,[-3.59,3.758,-6.76],[4.65,3.758,-6.76],beam)
  for(let i=-7;i<=7;i++){
    const x=i*.489
    timber(f,[x,3.829,.16],[x,3.829,-6.88],{width:.113,depth:.217,chamfer:.011})
    g.box(x,3.817,.165,.083,.174,.013,pine)
    g.cyl(x,3.825,.177,.016,.016,.017,iron,6,0,pi/2)
  }
  for(let i=0;i<39;i++)g.box(0,3.949,-(i+.5)*depth/39,f.w,.034,depth/39-.003,board)
  for(const k of sides){
    const x=k*2.14
    light(f,'loft-'+k,x,4.83,1.51,1.14,4,'casement',3,putty,{slide:true})
    for(const v of [4.191,5.489])g.box(x,v,.016,1.746,.134,.127,oak)
    for(const u of [x-.815,x+.815,k*3.476]){
      timber(f,[u,3.845,.012],[u,5.746,.012],{width:.126,depth:.16,chamfer:.01})
      for(const y of [4.182,5.481])g.cyl(u,y,.094,.013,.013,.013,deal,8,0,pi/2)
    }
    timber(f,[k*.052,3.874,.006],[k*1.266,5.691,.006],{width:.129,depth:.14})
  }
  timber(f,[0,3.849,.006],[0,5.739,.006])
  g.box(0,5.689,.016,f.w,.128,.194,oak)
  const post=retain(face(f,-3.65,.04),'iron-post'),foot=groundLevel(f,-3.65,.04)
  post.obstacle(0,0,.368,.368)
  post.box(0,foot-.077,0,.368,.417,.368,old)
  post.box(0,foot+.15,0,.355,.039,.355,iron)
  for(const k of sides)for(const j of sides)post.cyl(k*.142,foot+.182,j*.142,.019,.019,.026,iron,6)
  const start=foot+.169
  post.cyl(0,(start+3.599)/2,0,.111,.147,3.599-start,iron,24)
  for(const [y,r,R,h] of [[start+.031,.161,.17,.062],[start+.182,.156,.158,.24],
    [start+.318,.169,.166,.035],[start+.36,.138,.167,.049],[3.437,.129,.125,.022],
    [3.509,.164,.124,.122],[3.579,.175,.175,.026]])
    post.cyl(0,y,0,r,R,h,iron,24)
  post.box(0,3.609,0,.399,.042,.321,iron)
  post.box(.031,3.755,.114,.293,.287,.023,iron)
  for(const k of sides)for(const j of sides)
    post.cyl(.031+k*.108,3.755+j*.09,.133,.019,.019,.017,black,6,0,pi/2)
}

// The cart doors have strap hinges high and low on each leaf. Turn
// the threshold into the rebate and protect both jambs against wheels.
function cartDoor(f,id,x,width,height,paint=oil,paired=true){
  const sill=gradedSill(f,x,width,.064)
  historicDoor(f,{id,x,sill,width,height,paired,head:'segmental',rise:width*.127,
    boards:Math.round(width/(paired?.326:.163)),paint:paint.tint,trim:old.tint,z:-.154,
    profile:[[-.015,-.175],[-.015,.02],[.016,.053],[.042,.053],[.051,.064],[.137,.064],
      [.159,.042],[.159,-.023]]})
  const g=retain(face(f,x,0),'yard-door')
  g.box(0,sill-.083,-.029,width+.289,.164,.546,apron(old))
  for(const k of sides){
    const u=k*(width/2+.079)
    if(paired){
      g.cyl(u,sill+.217,.1,.068,.098,.535,iron,12)
      g.ball(u,sill+.474,.1,.068,.069,.068,iron)
      for(const y of [.096,.399])g.cyl(u,sill+y,.101,.099-y*.053,.099-y*.053,.033,black,12)
    }
    if(k<0||paired)for(const t of [.178,.835]){
      const v=sill+(height-width*.127)*t,a=k*(width/2-.014)
      g.box(a,v,-.139,.07,.161,.043,iron)
      g.cyl(a,v,-.106,.022,.022,.139,iron,10)
      g.cyl(a,v+.079,-.106,.027,.027,.019,black,10)
    }
  }
}

function sheds(s){
  const west=range(s,'west-store',[305.35,420.46],[295.93,421.83],6.74,6.16,1.84,brick,tiles)
  for(const i of [-1,0,1]){
    const x=i*3.094
    cartDoor(west.front,'coach-'+i,x,2.337,2.995,i===1?oak:oil)
    light(west.front,'loft-'+i,x,4.621,1.58,1.353,4,'casement',3,putty,{slide:true})
    brickHead(west.front,x,5.298,1.58,red)
  }
  west.front.course({y:3.382,height:.094,depth:.206,z:.011,material:old})
  const east=range(s,'east-store',[342.91,409.33],[337.17,411.05],6.09,5.26,1.97,brick,tiles)
  cartDoor(east.front,'yard',1.247,2.41,2.893)
  cartDoor(east.front,'narrow',-2.003,.903,2.18,oak,false)
  light(east.front,'side-light',-.844,1.611,.784,1.242,2,'casement',3)
  brickHead(east.front,-.844,2.232,.784)
  for(const k of sides){
    light(east.front,'store-'+k,k*1.41,4.094,1.451,1.095,3,'casement',2,oil)
    brickHead(east.front,k*1.41,4.642,1.451)
  }
  // The northern neighbour's return stops at the cheek of the gate.
  const {front:f}=range(s,'inn-return',[340.85,395.55],[342.9,400.53],3.39,7.24,1.24)
  light(f,'chamber',0,5.49,1.59,1.81,3,'sash',4,putty,{blind:.439})
  brickHead(f,0,6.395,1.59)
  f.door({id:'service',x:0,sill:gradedSill(f,0,1.461,.097),width:1.461,height:2.278,paired:true,
    fanlight:'square',fanHeight:.453,trim:oak.tint,paint:oil.tint})
  const g=retain(f,'service-hood')
  g.box(0,3.144,.437,2.34,.068,1.156,oak,0,0,.134)
  g.box(0,3.191,.437,2.394,.041,1.16,lead,0,0,.134)
  g.box(0,3.119,1.009,2.411,.056,.047,lead)
  g.box(0,3.287,.02,2.411,.146,.044,lead)
  for(const k of sides){
    const x=k*.987
    timber(f,[x,2.262,.034],[x,3.134,.034],{width:.084,depth:.116,chamfer:.009})
    timber(f,[x,2.381,.076],[x,3.012,.816],{width:.083,depth:.093,chamfer:.011})
    timber(f,[x,3.148,0],[x,3.022,.984],{width:.096,depth:.13,chamfer:.009})
    for(const y of [2.309,2.811])g.cyl(x,y,.104,.015,.015,.037,iron,6,0,pi/2)
  }
}

// A bench for long boards. The screw turns through a wooden cheek. Its
// loose handle drops to one button, leaving both hands free at the vice.
function bench(f,hasVice){
  const g=retain(f,'joiners-bench')
  for(const k of sides){
    for(const j of sides){
      const x=k*1.187,z=j*.259
      timber(f,[x,.012,z],[x,.836,z],{width:.111,depth:.096,chamfer:.008})
      g.box(x,.046,z,.122,.092,.119,pine)
      g.cyl(x,.676,z+j*.052,.02,.02,.018,iron,6,0,pi/2)
    }
    g.box(k*1.187,.329,0,.087,.123,.589,deal)
    g.box(0,.756,k*.277,2.747,.165,.059,pine)
    g.box(0,.276,k*.258,2.592,.087,.069,oak)
  }
  for(let i=-2;i<=2;i++)g.box(0,.869,i*.143,2.817,.078,.141,deal)
  g.box(0,.832,.348,2.803,.143,.046,mould(pine))
  for(let i=-8;i<=8;i++)g.box(i*.134,.9086,.251,.027,.0017,.026,black)
  f.obstacle(0,.018,2.823,.759)
  if(!hasVice){
    for(let i=0;i<4;i++)g.box(.05,.943+i*.07,-.057,2.114-i*.165,.068,.282,i%2?pine:deal)
    return
  }
  g.box(-.873,.793,.461,.428,.226,.093,pine)
  for(const x of [-1.016,-.731])g.cyl(x,.757,.351,.024,.024,.236,iron,16,0,pi/2)
  g.cyl(-.873,.787,.473,.048,.048,.226,iron,18,0,pi/2)
  g.cyl(-.873,.787,.527,.076,.076,.034,iron,18,0,pi/2)
  g.cyl(-.873,.689,.567,.016,.016,.374,deal,12)
  for(const y of [.498,.878])g.ball(-.873,y,.567,.024,.027,.024,pine)
  f.obstacle(-.873,.485,.456,.242)
  const plank=placed(f,.316,.023,.035,.908)
  plank.box(0,.024,0,1.882,.048,.224,board)
  // Single iron, wedge, throat and flush striking button of a wood plane.
  const plane=retain(placed(plank,.398,.012,0,.048),'wooden-plane')
  plane.box(0,.026,0,.351,.051,.081,pine)
  for(const k of sides){
    plane.box(k*.112,.064,0,.127,.037,.081,pine)
    plane.box(0,.052,k*.036,.119,.06,.009,pine)
  }
  plane.box(-.046,.068,0,.008,.186,.057,iron,0,.696)
  plane.box(-.019,.081,0,.024,.111,.056,oak,0,.562)
  plane.cyl(.095,.086,0,.014,.014,.011,oak,10)
}

function timberRack(f){
  const g=retain(f,'stickered-timber')
  for(const x of [-1.93,0,1.93]){
    timber(f,[x,.02,-.49],[x,3.071,-.49],{width:.113,depth:.103,chamfer:.009})
    for(const y of [.194,1.204,2.189]){
      timber(f,[x,y,-.485],[x,y,.504],{width:.085,depth:.099,chamfer:.006})
      g.beam(x,y-.177,-.45,x,y,.293,.054,iron)
      g.cyl(x,y,.451,.016,.016,.185,iron,8)
    }
  }
  for(const [y,n] of [[.244,8],[1.254,6],[2.239,4]])for(let i=0;i<n;i++){
    for(const x of [-1.91,0,1.91])g.box(x,y+.018+i*.11,-.031,.049,.035,.763,pine)
    for(let j=-1;j<=1;j++){
      const length=5.164-.228*((j+i+1)%3)
      g.box((i%3-1)*.066,y+.072+i*.11,-.031+j*.243,length,.074,.238,(j+i)%2?board:deal)
    }
  }
  f.obstacle(0,0,5.365,1.01)
}

// Kelly's 1895 p.222 lists school furniture works and a carpenter as
// well as Taylor. Borrow that use for one workshop, without assigning
// either trade to a known bay or claiming that its tenancy persisted.
function workroom(s){
  const {front:f,rear}=range(s,'north-rooms',[311.52,403.37],[327.8,399.83],6.14,7.37,2.53,stone,tiles,3.32)
  const width=1.356,floor=floorLevel(f,width,5.95)
  f.door({id:'workshop',width,height:2.377,walkThrough:'left',kind:'boarded',
    fanlight:'square',fanHeight:.444,trim:oak.tint,paint:oil.tint,sill:floor})
  f.box(0,floor+2.954,.009,2.363,.257,.196,old)
  f.box(0,floor-.069,-.111,1.962,.135,.655,apron(old))
  const room=placed(f,0,0,0,floor)
  pavedApron(f,-1.065,.049,2.13,.751,4,2,.135,.034)
  floorWalk(room,-1.774,1.774,.36,3.071)
  floorWalk(room,-1.463,1.463,3.071,3.346)
  floorWalk(room,-1.774,1.774,3.346,5.852)
  floorWalk(room,-.661,.661,0,.36)
  room.box(0,-.118,-3.151,f.w-.481,.177,5.576,oak)
  for(let i=0;i<32;i++)room.box(0,-.016,-.36-(i+.5)*.1746,f.w-.484,.032,.172,board)
  room.box(0,1.594,-5.928,f.w-.482,3.233,.045,lime)
  room.box(0,.096,-5.895,f.w-.49,.192,.053,pine)
  for(const k of sides){
    floorWalk(room,k*4.856-3.082,k*4.856+3.082,1.802,4.741)
    room.box(k*(f.w/2-.261),1.604,-3.151,.043,3.24,5.589,lime)
    timberRack(face(room,k*4.49,-5.328))
    room.obstacle(k*(f.w+width)/4,-.18,(f.w-width)/2,.36)
    for(const i of [1,2]){
      const x=k*i*3.248
      workLight(f,'joinery-'+x,x,1.888,2.481,1.924,4,4)
      light(f,'chamber-'+x,x,5.412,1.684,2.188,3,'sash',6,putty,
        {lift:x<0&&i===1?.213:0,blind:x>0&&i===2?.426:0})
      for(const y of [2.85,6.506]){
        const width=(y<3?2.481:1.684)+.38
        f.box(x,y+.117,.021,width,.233,.181,old)
        for(const j of sides)f.box(x+j*width*.315,y+.119,.113,.008,.222,.008,'#877962',0,-j*.27)
        if(y>3)ledge(f,x,y+.216,width+.087,fillet,.026,old,.106)
      }
      bench(face(room,x,-1.109),i===1)
      for(const v of [-1.624,0])timber(room,[x+k*v,3.084,-.36],[x+k*v,3.084,-5.912],
        {width:.147,depth:.251,chamfer:.014})
    }
  }
  for(const x of [-1.62,1.62]){
    timber(room,[x,0,-3.208],[x,3.069,-3.208],{width:.169,depth:.169,chamfer:.017})
    room.obstacle(x,-3.208,.176,.176)
    for(const k of sides)timber(room,[x,2.394,-3.208],[x,3.024,-3.208+k*.694],{width:.115,depth:.117})
  }
  timber(room,[-8.074,2.921,-3.208],[8.074,2.921,-3.208],{width:.234,depth:.219})
  for(const x of [-6.343,0,6.343])light(rear,'store-'+x,x,5.253,1.209,1.51,2,'casement',3)
  // A loading hatch above the broad doorway. The central pulley is
  // carried by the cheeks below a through-jib, clear of the sill.
  f.course({y:3.521,height:.163,depth:.239,z:.024,material:old})
  historicDoor(f,{id:'hatch',x:0,sill:3.777,width:1.81,height:2.319,paired:true,head:'square',
    boards:6,z:-.164,trim:old.tint,paint:oil.tint})
  f.box(0,3.736,-.043,2.239,.127,.496,apron(old))
  const g=retain(f,'loft-pulley')
  timber(f,[0,6.615,-.21],[0,6.615,1.466],{width:.176,depth:.194})
  for(const k of sides){
    timber(f,[k*.78,6.612,0],[k*.062,6.612,1.226],{width:.096,depth:.114,chamfer:.011})
    g.box(k*.067,6.437,1.256,.021,.568,.086,iron)
    g.cyl(k*.087,6.621,1.256,.029,.029,.054,iron,6,pi/2)
    g.cyl(k*.026,6.272,1.256,.156,.156,.014,iron,32,pi/2)
    g.cyl(k*.092,6.272,1.256,.022,.022,.044,black,8,pi/2)
  }
  g.cyl(0,6.272,1.256,.14,.14,.051,oak,32,pi/2)
  g.cyl(0,6.272,1.256,.04,.04,.16,iron,12,pi/2)
  g.box(0,6.722,1.256,.196,.024,.086,iron)
  const rope='#9a8054'
  for(let i=0;i<12;i++){
    const a=i*pi/12,b=a+pi/12
    g.beam(0,6.272+.146*Math.sin(a),1.256+.146*Math.cos(a),0,6.272+.146*Math.sin(b),1.256+.146*Math.cos(b),.017,rope)
  }
  g.beam(0,6.272,1.402,0,4.276,1.402,.017,rope)
  g.beam(0,6.272,1.11,.24,4.911,-.063,.017,rope)
  g.cyl(.24,4.911,-.101,.032,.032,.121,iron,10,0,pi/2)
  g.box(.24,4.909,-.048,.03,.211,.023,iron,0,.35)
  for(let i=-2;i<=2;i++){
    g.cyl(.24,4.908+i*.017,-.081,.039,.039,.016,rope,12)
    g.cyl(0,4.304+i*.014,1.402,.019,.019,.014,rope,12)
  }
  ironBar(f,[[0,4.28,1.402],[0,4.23,1.402],[-.068,4.177,1.402],[-.068,4.121,1.402],
    [-.038,4.09,1.402],[.022,4.09,1.402],[.064,4.151,1.402]],
    {colour:iron,width:.026,depth:.028,scale:t=>t>.78?.63:1})
}

function northEnds(s){
  const {front:west}=range(s,'north-west',[297.47,406.36],[311.52,403.37],9.57,5.33,2.74)
  // The back pitch meets the tail of the roof shop on a skew. Take
  // the shallower depth at the west gable, beside the carpenter.
  const {front:east}=range(s,'north-east',[327.8,399.83],[341.86,398.09],6.72,6.02,2.61,red,tiles)
  for(let i=0;i<4;i++){
    const a=(i-1.5)*west.w/4,b=(i-1.5)*east.w/4
    if(i<2)cartDoor(west,'door-'+i,a,2.59,2.884,oak)
    else{
      light(west,'shop-'+i,a,1.65,2.345,1.538,6,'casement',3,putty,{slide:true})
      brickHead(west,a,2.419,2.345)
    }
    light(west,'attic-'+i,a,4.146,1.625,1.174,4,'casement',2,oil,{slide:true})
    brickHead(west,a,4.733,1.625)
    if(i===2)cartDoor(east,'store',b,2.364,2.841)
    else{
      light(east,'room-'+i,b,1.677,1.677,1.654,3,'sash',4,putty,{blind:i===0?.604:.23})
      brickHead(east,b,2.504,1.677,buff)
    }
    light(east,'upper-'+i,b,4.426,1.318,1.733,3,'sash',4,putty,{lift:i===0?.254:0})
    brickHead(east,b,5.293,1.318,buff)
  }
  for(const v of [2.988,3.138])east.course({y:v,height:.065,z:.024,depth:.123,material:buff})
  for(let i=-1;i<=1;i++){
    const x=i*east.w/4
    for(const y of [3.081,5.655]){
      east.box(x,y,.068,.083,.556,.041,iron)
      east.box(x,y,.085,.242,.063,.041,iron)
      east.cyl(x,y,.127,.042,.042,.047,black,6,0,pi/2)
    }
  }
}

// Close the little angle between the office and the westernmost shed.
// The 1876 plan gives no way out here. Infer a wall rather than carry
// either roof across the intervening space.
function backWall(s){
  const f=frontage(s,[295.37,409.68],[297.47,406.36])
  const top=2.723,cap=stockSection('new-inn/coping',[[-.5,-.5],[.316,-.5],[.35,-.38],
    [.39,-.38],[.406,-.5],[.46,-.5],[.5,-.4],[.5,.001],[.468,.064],[0,.5],[-.48,.043],[-.5,.004]])(old)
  f.box(0,top/2-.376,-.137,f.w+.283,top+.752,.276,brick)
  f.obstacle(0,-.137,f.w,.276)
  f.box(0,top-.031,-.137,f.w+.314,.079,.358,red)
  for(let i=-2;i<=2;i++)f.box(i*.83,top+.07,-.137,.825,.135,.472,cap)
  // Iron eyes let an ostler tie up clear of the omnibus-office door.
  for(const k of sides){
    const x=k*.944,g=retain(face(f,x,0),'tether-ring')
    g.box(0,1.328,.011,.432,.275,.087,old)
    g.box(0,1.326,.068,.16,.162,.031,iron)
    for(const u of sides)for(const v of sides)g.cyl(u*.058,1.327+v*.056,.091,.011,.011,.018,iron,6,0,pi/2)
    g.cyl(0,1.331,.112,.021,.021,.082,iron,10,0,pi/2)
    g.ball(0,1.331,.157,.027,.027,.022,iron)
    for(let i=0;i<20;i++){
      const a=i*pi/10,b=a+pi/10
      g.beam(.079*Math.sin(a),1.256+.079*Math.cos(a),.128,.079*Math.sin(b),1.256+.079*Math.cos(b),.128,.015,iron)
    }
  }
}

function roofLight(f,x){
  const {angle,fall,thickness}=pitchSection(6.56,1.97)
  const z=-1.62,y=6.72+1.97+thickness/2-fall*(3.28+z)
  const g=retain(face(f,x,z),'glazing-cap')
  function slope(u,v,d,w,h,length,paint){
    const c=Math.cos(angle),s=Math.sin(angle)
    g.box(u,y+v*c-d*s,d*c+v*s,w,h,length,paint,0,0,angle)
  }
  slope(0,.039,0,2.78,.097,2.89,oak)
  slope(0,.09,0,2.699,.024,2.765,material('glass','#6c7c7c'))
  for(let j=-3;j<=3;j++){
    const a=j*.448
    slope(a,.105,0,.042,.057,2.849,oil)
    slope(a,.138,0,.054,.011,2.873,lead)
    for(const d of [-1.221,0,1.221])slope(a,.147,d,.016,.008,.016,iron)
  }
  for(const k of sides){
    slope(0,.103,k*1.379,2.787,.07,.112,lead)
    slope(k*1.406,.043,0,.133,.035,2.952,lead)
    slope(0,.109,k*.468,2.69,.016,.028,putty)
  }
}

// Separate narrow roof runs on the early layout. The later OS city
// plate shows a single enlarged north-side block here.
function northBacks(s){
  const rows=[
    ['back-west',[297.63,393.08],[313.28,389.31],3.99,5.86,2.47,4,brick,tiles],
    ['back-east',[313.28,389.31],[332.6,385.34],4.11,6.27,2.21,5,stone,grey],
    ['roof-shop',[332.74,385.29],[313.54,389.32],6.56,6.72,1.97,5,brick,grey],
    ['back-store',[312.66,389.67],[297.13,393.15],3.29,4.52,1.23,4,brick,grey]
  ]
  for(const [id,from,to,depth,eaves,rise,n,wall,cover] of rows){
    const {front:f,rear:exterior}=range(s,id,from,to,depth,eaves,rise,wall,cover)
    // The facing walls of each back-to-back pair are common walls.
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*f.w/n
      if(i===1)cartDoor(exterior,'yard',x,1.035,2.181,oak,false)
      else light(exterior,'lower-'+i,x,1.611,1.366,1.318,3,'casement',3)
      light(exterior,'upper-'+i,x,eaves-1.169,1.284,eaves<5?1.033:1.316,3,'casement',3)
      if(id==='roof-shop')roofLight(f,(i-2)*3.71)
    }
  }
}

export function newInnOffice(s){
  office(s)
  loftLink(s)
  sheds(s)
  workroom(s)
  northEnds(s)
  backWall(s)
  northBacks(s)
}
