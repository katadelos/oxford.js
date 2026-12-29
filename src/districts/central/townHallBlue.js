import {placed,retain} from '../../core/placement.js'
import {channel,layPaving,pavingColours} from '../../survey/flagstones.js'
import {building} from '../../architecture/building.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {face,pi,sides,groundLevel,pitch,stack} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {archPath} from '../../architecture/profiles.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {sweep,samples,revolve,loft} from '../../architecture/geometry/surfaces.js'
import {rosette,scroll,carving} from '../../architecture/ornament/relief.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {ironBar,collar} from '../../architecture/craft/wrought.js'
import {panel} from '../../architecture/craft/oak.js'
import {glazedLight} from '../../architecture/windows/lights.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {ash,dress,bed,stone,slates,lead,iron,drip,ledge,band,archivolt,lights,grille,bow,
  casementStays,hopper,rect} from './townHallBlueMasonry.js'
import {library} from './townHallBlueLibrary.js'
import {libraryLine} from '../../survey/townHallSteps.js'

// 6 July 1911. Hare's 1892 plan (Norbury figs 4/5) is not the executed
// building. Minn looks past the foot of a bow to the loggia, then the
// second bow. The 25-inch block stops before the later flat-roof offices.
const source='Minn POX0101141, 6.7.1911. Keevill Conservation Plan gazetteer 2, 25–27. Google Street View Blue Boar Street June 2022, St Aldate’s July 2026. EA and Earth obliques for roof intersections.'
const inferred='Rear openings, door leaves, grille pitch, roof heights, carving and internal well depths.'
const brick=material('brick','#965d47'),oak='#66412c'
const base=-2.12

function range(level,id,a,b,depth,eaves,rise,transverse=true){
  const width=Math.hypot(b[0]-a[0],b[1]-a[1])
  const s=placed(level,(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(a[1]-b[1],b[0]-a[0]),0)
  const wall=id==='library'?ash:stone
  const model=building(s,{id:'town-hall/'+id,period:1911,source,inferred,width,depth,wall,base,eaves,
    roof:{kind:'pitched',rise,cover:slates}})
  if(id==='library'){
    const f=model.elevation('front',s,{top:11.28,skin:true})
    return {f,depth,eaves,rise}
  }
  if(transverse)gableFace(s,{width,base,eaves,rise,wall})
  const f=model.elevation('front',s,{top:transverse?eaves+rise:eaves,skin:!transverse})
  const loggia=id==='arcade',police=id==='police'
  const recess=loggia?2.27:.16,core=depth-recess-.16
  // Reserve headroom to the inner wall. The front leaf below the
  // string is removed in one piece for the free-standing columns.
  s.box(police?-.08:0,(eaves+base)/2,-recess-core/2,width-(police?.16:0),eaves-base,core,wall)
  if(loggia)s.box(0,(eaves+5.38)/2,-(recess+.16)/2,width,eaves-5.38,recess-.16,wall)
  s.block(0,-depth/2,width,depth)
  const rear=model.elevation('rear',face(s,0,-depth,pi),{wall:brick,skin:true})
  if(id==='judge')valley(rear,eaves)
  // Only the narrow eastern end looks out past the witness stair.
  // The adjoining range backs directly onto the sessions rooms.
  if(police){
    for(const y of [1.746,5.47,8.96])
      rear.opening({id:'yard-'+y,x:.792-width/2,y,width:.868,height:1.74,kind:'casement',lights:2})
    rear.course({y:3.51,z:.016,height:.166,depth:.192,material:dress,to:1.677-width/2})
  }
  if(transverse){
    const roof=face(s,0,-depth/2,pi/2)
    pitch(roof,0,eaves,0,depth-.29,width-.155,rise-.18,slates,brick,[1])
    for(const k of sides){
      const path=[[k*width/2,eaves,.014],[0,eaves+rise,.014]]
      sweep(s,dress,path,[[-.181,-.06],[.076,-.06],[.076,-.024],[.12,-.024],[.12,.049],
        [.085,.071],[-.195,.071]],{closed:true,caps:true})
      s.box(k*(width/2-.117),eaves-.023,-.053,.244,.433,.372,dress)
    }
    s.box(0,eaves+rise+.127,0,.236,.377,.318,dress)
    s.ball(0,eaves+rise+.356,0,.111,.111,.111,bed)
  }
  return {f,depth,eaves,rise}
}

// Close the taper between the judge's gable and the back of the
// reference room. These two lines meet 2.43 m behind the gable.
// A lead bed falling to a hopper at its broad end is inferred.
function valley(rear,eaves){
  const u=rear.w/2,run=2.43,span=.574
  const plan=[[u,0],[u+span,0],[u,-run]]
  rear.footprintPolygon(plan)
  rear.obstacle(u+span/2,-.081,span,.162)
  const bed=y=>plan.map(([x,z])=>[x,y-z*.026,z])
  loft(rear,brick,[bed(base),bed(eaves-.056)],{smooth:false,caps:true})
  loft(rear,lead,[bed(eaves-.056),bed(eaves-.019)],{smooth:false,caps:true})
  const weather=[[0,-.023],[.085,-.023],[.085,.007],[.019,.007],[.019,.156],[0,.179]]
  for(const [x,hand] of [[u,1],[u+span,-1]]){
    sweep(rear,lead,[[x,eaves-.019,0],[u,eaves-.019+run*.026,-run]],
      weather.map(([a,b])=>[hand*a,b]),{closed:true,caps:true,up:[0,1,0]})
  }
  hopper(rear,u+span/2,eaves-.361)
  rear.box(u+span/2,eaves-.048,.055,.263,.046,.19,lead)
}

function judgesRoom({f}){
  const centre=-.026
  for(const k of sides){
    const x=centre+k*1.544
    lights(f,'four-light-'+k,x,2.694,1.74,4.66,4,{rail:3.36,hood:true})
    casementStays(f,x,1.74,2.694)
    lights(f,'vent-'+k,x,.62,1.162,1.498,3)
    for(const h of sides)grille(f,'basement-'+k+'-'+h,x+h*.729,1.243,-1.13,.884)
  }
  f.moulding({y:.991,profile:drip,colour:bed})
  f.moulding({y:6.06,profile:drip,colour:dress})
  bow(f,centre,1.166,6.101,9.047)
  lights(f,'gable',0,2.676,10.012,11.221,4,{hood:true})
  for(const k of sides)hopper(f,k*(f.w/2-.126),9.655)
}

// The undercroft is reached between the two window bays. The short
// flight up to the courts is in the western arch (Keevill §2). The
// mesh hides the descending stair. Carry the dark paving up to terrain
// behind the guard, as in the open areas behind the hall.
function railings(f,x,span,w,y,gate){
  const g=retain(f,'well-guard'),top=y+1.089
  const stones=[]
  // Behind the column bases the two bays open into one another.
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const right=j<4?span/2:w/2,left=j<4?-(span/2+(gate?.371:0)):-w/2
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      const u=x+left+(right-left)*(i+a)/6,z=-2.11+.35*(j+b)
      stones.push(u,groundLevel(f,u,z)+.038,z)
    }
    stones.push(pavingColours.indexOf(channel))
  }
  layPaving(f,stones)
  for(let i=-8;i<=8;i++){
    const u=x+i*w/18
    if(gate&&Math.abs(i)<4)continue
    g.box(u,y+.499,-.238,.024,1.176,.028,iron)
    g.box(u,y+.056,-.238,.045,.067,.063,iron)
    collar(g,{x:u,y:top-.127,z:-.238,r:.021,colour:iron})
  }
  const rail=(x,w)=>{
    ledge(f,x,y+.068,w,-.238,[[-.138,-.158],[.133,-.158],[.133,-.021],[.122,-.009],
      [.063,0],[-.071,0],[-.138,-.012]])
    for(const h of [y+.124,top-.118,top])g.box(x,h,-.238,w,.039,.054,iron)
  }
  if(!gate)return rail(x,w)
  for(const k of sides){
    rail(x+k*(w/4+.31),w/2-.62)
    g.box(x+k*.62,y+.897,-.238,.051,1.918,.053,iron)
    for(let j=0;j<4;j++){
      const u=k*(j+.45)*.146
      g.box(x+u,y+.868,-.243,.021,1.624,.027,iron)
    }
    for(const u of [.018,.567])g.box(x+k*u,y+.873,-.24,.029,1.606,.039,iron)
    for(const h of [.078,.903])g.box(x+k*.291,y+h,-.241,.568,.032,.041,iron)
    for(const h of [.243,1.431]){
      g.cyl(x+k*.589,y+h,-.208,.016,.016,.118,iron,10)
      g.box(x+k*.547,y+h,-.215,.118,.041,.016,iron)
    }
  }
  g.box(x+.054,y+.897,-.208,.128,.113,.031,iron)
  g.box(x+.003,y+.904,-.181,.225,.019,.024,iron)
  g.ball(x+.089,y+.904,-.162,.019,.019,.016,iron)
  ironBar(f,archPath(x,y+1.79,.62,.52,false).map(([u,v])=>[u,v,-.238]),{width:.043,depth:.046})
  g.box(x,y+1.685,-.242,1.225,.057,.051,iron)
  for(let j=1;j<10;j++){
    const a=j*pi/10
    g.beam(x,y+1.7,-.242,x+.62*Math.cos(a),y+1.79+.52*Math.sin(a),-.242,.016,iron)
  }
}

// Each skewback sits on the square abacus. A smaller transverse arch
// runs from the back of that abacus to the corbel on the inner wall.
function arcade({f}){
  const span=3.767,r=span/2-.371,spring=3.306,roof=5.38,end=1.5*span
  const recess=2.11,y=groundLevel(f,-span,.032)+.031
  const wall=f.elevation('loggia',face(f,0,-recess),{base,top:roof,skin:true})
  f.aperture({width:f.w,top:roof})
  for(const k of sides){
    const w=f.w/2-end
    f.box(k*(end+w/2),(roof+base)/2,-recess/2,w,roof-base,recess,ash)
  }
  const draw=mouldings(f,920),trace=stoneTrace(draw)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*span,b=groundLevel(f,x,.057)
    f.box(x,(b+.24+base)/2,-.326,.706,b+.24-base,.698,bed)
    revolve(f,dress,[[b+.23,.346],[b+.288,.346],[b+.318,.311],[b+.357,.304],[b+.383,.327],
      [b+.415,.328],[b+.447,.304],[b+.46,.272],[b+.49,.272],[b+.504,.296],
      [spring-.407,.261],[spring-.39,.283],[spring-.372,.283],[spring-.353,.265],
      [spring-.238,.265],[spring-.218,.292],[spring-.182,.319],[spring-.141,.333],[spring-.11,.334]],
      {x,z:-.326,steps:24,caps:true,creases:[1,3,6,7,8,9,10,11,12,13,14]})
    f.box(x,spring-.076,-.326,.726,.078,.703,dress)
    f.box(x,spring-.026,-.326,.802,.066,.758,bed)
    if(i&&i!==3){
      const side=face(f,x,-1.387,pi/2)
      const arch=archPath(0,spring,.71,.718,false)
      const shape=[[-.773,spring],...arch,[.775,spring],[.775,roof],[-.773,roof]]
      const stonework=stoneTrace(mouldings(side,640))
      for(const z of [-.33,.33])stonework.plane(ash,z,shape)
      stonework.bevel(ash,shape,-.33,shape,.33)
      f.box(x,spring-.112,-1.963,.424,.237,.303,dress)
      f.box(x,spring-.275,-2.023,.292,.127,.198,bed)
      f.box(x,4.974,.015,.404,.417,.088,ash)
      rosette(f,{x,y:4.963,z:.054,size:.296,petals:7,colour:bed})
    }
  }
  for(let i=-1;i<=1;i++){
    const x=i*span
    const arc=archPath(x,spring,r,r,false)
    const plane=[[x-span/2,spring],...arc,[x+span/2,spring],[x+span/2,roof],[x-span/2,roof]]
    trace.plane(stone,0,plane)
    trace.plane(ash,-.644,plane)
    trace.bevel(ash,plane,0,plane,-.644)
    // The remaining length is the rear part of the barrel, stopping on
    // the transverse webs so the three bays communicate beneath it.
    for(let j=1;j<arc.length;j++){
      const [u,v]=arc[j-1],[a,b]=arc[j]
      draw(dress,[u,v,-.644],[a,b,-.644],[a,b,-recess],[u,v,-recess])
      if(j%3===0)draw(bed,[a,b,-.015],[a,b,-recess],[a-.006,b-.006,-recess],[a-.006,b-.006,-.015])
    }
    band(f,arc,archivolt)
    for(let j=0;j<17;j++){
      const a=j*pi/17,d=(j+1)*pi/17-.003
      const point=(v,t)=>[x+(r+v)*Math.cos(t),spring+(r+v)*Math.sin(t),.013]
      draw(j===8?dress:ash,point(.17,a),point(.348,a),point(.348,d),point(.17,d))
    }
    if(i<0){
      const top=y+.932
      for(let j=0;j<5;j++){
        f.box(x,y-.49+(j+1)*.0932,-.144-j*.288,2*r,.98+(j+1)*.1864,.288,bed)
        ledge(f,x,y+(j+1)*.1864,2*r,-j*.288,[[-.29,-.058],[.023,-.058],[.034,-.049],[.034,-.01],[.021,0],[-.29,0]])
      }
      f.box(x,top-.41,-1.786,2*r,.82,.698,dress)
      wall.door({id:'courts',x,sill:top,width:1.884,height:2.572,paired:true,paint:oak,trim:oak,fanlight:'round',fanHeight:.942})
    }else{
      lights(wall,'arch-'+i,x,2.622,1.19,4.649,4,{rail:3.19,rise:1.225})
      if(i)grille(wall,'cells',x,2.115,-1.83,.831)
      else wall.door({id:'lower',x,width:1.091,height:2.14,sill:-1.34,kind:'boarded',paint:oak,trim:oak})
      railings(f,x,span,2*r+.152,groundLevel(f,x,.08),!i)
      ledge(f,x,1.066,2*r+.072,-recess)
    }
  }
  f.moulding({y:5.614,profile:drip,colour:bed})
  // High Venetian rather than a full row of chamber windows.
  lights(f,'royal-arms',0,1.72,9.819,12.285,2,{rail:11.38,rise:.811,stained:true})
  for(const k of sides){
    lights(f,'side-light-'+k,k*1.398,.886,9.819,11.334,1,{stained:true})
    for(const x of [.903,1.878]){
      f.box(k*x,10.575,.054,.116,1.514,.177,dress)
      for(const y of [9.93,11.264])f.box(k*x,y,.092,.191,.142,.22,bed)
    }
    rosette(f,{x:k*1.713,y:11.612,z:.039,size:.239,colour:dress})
  }
  ledge(f,0,9.707,4.401)
  ledge(f,0,12.524,4.153)
  for(let i=-2;i<=2;i++)f.box(i*.563,13.241,.005,.264,.255,.103,bed)
  hopper(f,f.w/2-.091,10.04)
}

function barristers({f}){
  const x=-.461
  bow(f,x,1.254,6.101,9.047)
  const u=1.462
  lights(f,'four-light',u,3.389,1.74,4.66,4,{rail:3.36,hood:true})
  casementStays(f,u,1.74,3.389)
  f.moulding({y:6.06,profile:drip,colour:dress})
  const door=-2.121
  const foot=groundLevel(f,door)+.053
  f.door({id:'side',x:door,sill:foot,width:1.472,height:2.584,paired:true,kind:'boarded',paint:oak,trim:bed})
  f.box(door,foot+2.714,.059,1.928,.198,.27,ash)
  f.box(door,foot+2.822,.127,.313,.53,.267,dress)
  const ring=r=>samples(44,t=>[door+r*Math.sin(2*pi*t),3.363-r*Math.cos(2*pi*t)],true)
  f.opening({id:'oculus',x:door,y:3.363,width:1.12,height:1.12,kind:'square',lights:1},()=>{
    const trace=stoneTrace(mouldings(f,800)),hole=ring(.493),glass=insetContour(hole,.055)
    trace.plane(ash,.002,rect(door,1.12,2.803,3.923),[hole])
    trace.bevel(dress,hole,.002,glass,-.117)
    stoneTrace(glassFaces(f,800)).plane(reliefColour('#758589'),-.117,glass)
    for(let j=-2;j<=2;j++)for(const k of sides){
      const d=Math.sqrt(.437**2-(j*.154)**2)
      f.beam(door+(k<0?j*.154:-d),3.363+(k<0?-d:j*.154),-.099,
        door+(k<0?j*.154:d),3.363+(k<0?d:j*.154),-.099,.012,lead)
    }
  })
  const path=ring(.509)
  sweep(f,dress,path.map(([u,v])=>[u,v,.003]),[[0,0],[0,.031],[.021,.044],[.065,.045],[.075,0]],
    {up:[0,0,1],loop:true,closed:true})
}

// Oxford Inscriptions, Former Law Court, and the surviving lintel
// (June 2022, looking north from 414.19,391.93). The hanging bowls
// interrupt the Virgil ribbon. VR is a single monogram on each side.
function justice(f,h){
  const key=carving(f,{y:h,z:.089,colour:dress})
  key.slab([[-.351,.433],[.351,.433],[.282,-.151],[-.282,-.151]],0,.141,.008)
  const sword=key.child(0,0,.141)
  sword.slab([[-.042,.01],[-.028,.321],[0,.389],[.028,.321],[.042,.01]],0,.042,.012)
  sword.tube([[-.107,-.009,.038],[-.058,.015,.034],[0,.021,.037],[.058,.015,.034],[.107,-.009,.038]],.014)
  sword.tube([[0,-.117,.027],[0,.019,.027]],.021)
  sword.oval(0,-.127,.032,.03,.027,.025)
  for(let i=0;i<4;i++)sword.tube([[-.017,-.107+i*.026,.042],[.018,-.094+i*.026,.042]],.006)
  for(const k of sides){
    const pan=key.child(k*.212,0,.141)
    pan.oval(0,.083,.003,.091,.071,.069)
    pan.tube([[-.094,.097,.023],[0,.097,.079],[.094,.097,.023]],.009)
    for(const u of [-.084,0,.084]){
      pan.tube([[0,.301,.031],[u,.096,.025+(u?0:.048)]],.005)
    }
    pan.oval(0,.302,.032,.02,.021,.02)
    sword.tube([[0,.326,.029],[k*.153,.313,.026],[k*.231,.332,.026],[k*.251,.315,.026]],.012)
    const text=k<0?'DISCITE IUS':'TITIAM MONITI'
    const x=k*.814
    f.box(x,h+.226,.092,1.011,.213,.176,ash)
    inscription(f,{text,x,y:h+.163,z:.181,colour:dress,height:.115,
      advance:.955/(text.length*.115),transform:([u,v,z])=>[u,v+.075*(Math.abs(u)-.8),z]})
    // The V and R share a vertical stroke. The right leg of the R
    // curls down to almost touch the upper arris of the ribbon.
    inscription(f,{text:'R',x:k*.872,y:h+.607,z:.003,height:.339,colour:dress,
      glyphs:{R:[[[0,8],[2.6,0],[5.4,8]],[[1.4,0],[3.9,0]],[[2.6,0],[2.6,6.9],[5.5,6.9],
        [6.2,6.35],[6.3,5.22],[5.6,4.12],[2.6,4.12]],[[4.4,4.12],[5.6,2.7],[6.4,.64],[7.4,-.22],[8.4,-.17]]]}})
  }
  ledge(f,0,h+.099,2.672,0,[[0,-.088],[.081,-.088],[.125,-.076],[.153,-.055],[.157,-.029],
    [.154,-.021],[.154,-.014],[.163,-.014],[.166,.004],[.152,.011],[0,.011]])
}

// The present fire exit has three panes across each leaf. Reconstruct
// their upper rails in oak and omit the modern blocking above them.
function courtLeaves(f,b){
  const width=2.17,t=b+3.32
  const oak=material('wood','#633f2b'),brass=material('brass','#9d7645')
  f.aperture({width,base:b,top:t})
  f.part('east',{kind:'entrance',x:0,y:(b+t)/2,width,height:t-b,depth:-.083,paired:true,sill:b})
  const g=retain(f,'east-door')
  const trace=stoneTrace(mouldings(f,640))
  function pane(x,w,low,high,columns,rows){
    const outer=rect(x,w,low,high),hole=insetContour(outer,.067),inner=insetContour(hole,.019)
    trace.plane(oak,-.055,outer,[hole])
    trace.bevel(oak,hole,-.055,inner,-.074)
    glazedLight(f,inner,-.091,{glass:'#66757a',grid:{columns,rows,gauge:.013}},640)
    const [a,y]=inner[0],[c,Y]=inner[2]
    for(const u of columns)g.box(a+u*(c-a),(y+Y)/2,-.075,.032,Y-y,.031,oak)
    for(const v of rows)g.box(x,y+v*(Y-y),-.075,c-a,.033,.031,oak)
  }
  pane(0,width,b+2.689,t,[.25,.5,.75],[])
  g.box(0,b+2.683,-.057,width,.105,.135,oak)
  g.box(0,b+.014,-.058,width,.053,.184,bed)
  for(const k of sides){
    const x=k*.499
    g.box(k*1.041,(b+t)/2,-.08,.087,t-b,.129,oak)
    pane(x,.995,b+1.458,b+2.672,[1/3,2/3],[1/3,2/3])
    for(const j of sides)for(const [a,h] of [[.021,.532],[.553,.905]]){
      panel(placed(f,x+j*.248,-.077,0,b+a),{width:.495,height:h,colour:oak,style:'raised'})
    }
    g.box(x,b+1.463,-.053,.988,.093,.101,oak)
    g.box(k*.071,b+1.214,-.018,.069,.319,.021,brass)
    g.cyl(k*.071,b+1.21,.062,.016,.016,.203,brass,10)
    for(const y of [b+1.11,b+1.31]){
      g.cyl(k*.071,y,.027,.016,.024,.086,brass,10,0,pi/2)
      g.ball(k*.071,y,.067,.018,.018,.018,brass)
    }
    for(const y of [b+.286,b+1.253,b+2.487]){
      g.cyl(k*.994,y,-.011,.017,.017,.134,iron,10)
      g.box(k*.942,y,-.044,.109,.084,.016,iron)
    }
  }
}

// The eastern door has a flat lintel with a broken curved hood and
// two actual lights between it.
function police({f,depth,eaves,rise}){
  const bottom=groundLevel(f,0)+.055,h=bottom+3.32
  courtLeaves(f,bottom)
  const pier=retain(f,'session-door')
  for(const k of sides){
    pier.box(k*1.207,(h+bottom)/2,.074,.248,3.32,.282,dress)
    for(const [y,w,d] of [[bottom+.127,.391,.254],[bottom+.319,.336,.122],[h-.092,.354,.18],[h+.486,.376,.134]])
      pier.box(k*1.207,y,.093,w,d,w,bed)
    const arc=archPath(0,h+.553,1.271,1.178,false).filter(([u])=>u*k>.576)
    band(f,arc,archivolt)
  }
  justice(f,h)
  ledge(f,0,h+.478,1.613)
  lights(f,'over-door',0,1.104,h+.51,h+1.585,2,{hood:true})
  for(const x of [-.592,0,.592]){
    pier.cyl(x,h+1.017,.121,.071,.089,1.067,dress,12)
    for(const y of [h+.58,h+1.50])pier.box(x,y,.125,.197,.132,.226,ash)
    for(const k of sides)scroll(f,{x:x+k*.081,y:h+1.505,z:.236,size:.138,angle:k*pi*.637,colour:dress})
  }
  f.moulding({y:6.06,profile:drip,colour:bed})
  lights(f,'landing',0,3.245,6.123,8.807,4,{rail:7.657,hood:true})
  lights(f,'vent',0,.882,5.456,5.861,3)
  for(const k of sides){
    lights(f,'slit-'+k,k*2.099,1.127,9.394,10.256,2)
    lights(f,'air-'+k,k*2.159,.494,8.139,8.514,2)
  }
  hopper(f,f.w/2-.18,eaves-.42)
  const side=face(f,f.w/2,-9.65/2,pi/2)
  // Jessop & Cook heritage assessment, 2025, p.12. Extent of the
  // surviving render before the later infill of the well is inferred.
  const render=material('render','#ceb88f')
  gableFace(side,{width:9.65,eaves,rise,base,wall:render})
  const east=f.elevation('yard',side,{width:9.65,base,top:eaves+rise,wall:render})
  for(const [i,x] of [-3.19,0,3.16].entries()){
    if(!i)east.door({id:'yard',x,sill:groundLevel(east,x)+.09,width:1.173,height:2.291,kind:'boarded',paint:oak})
    else grille(east,'bars-'+i,x,1.157,.453,2.34)
    for(const y of [4.79,8.359])east.opening({id:'offices-'+i+'-'+y,x,y,width:1.406,height:1.991,kind:'casement',lights:2})
  }
  east.opening({id:'attic',x:0,y:eaves+1.047,width:1.603,height:1.603,kind:'fixed',lights:3})
  const d=depth-9.65
  f.box(f.w/2-.08,(eaves+base)/2,-9.65-d/2,.16,eaves-base,d,brick)
  f.box(0,eaves+.041,-9.65-d/2,f.w,.134,d,lead)
}

function eastRoof(b,p){
  // In the Earth oblique the last two fronts share a long eaves line.
  const {f,eaves,rise}=b,width=f.w+p.f.w,mid=p.f.w/2,r=4.825
  const g=face(f,mid,0),fall=rise/r
  const openings=[]
  for(const x of [-2.61,0,2.61]){
    const inset=1.469
    openings.push(dormer(g,{x,z:-inset,y:eaves+fall*inset,pitch:fall,lift:1.207,opening:1.914,
      rise:.782,headRise:0,colour:ash,lights:3}))
  }
  roofPlanes(g,{wings:[{x:0,y:eaves-.326*fall,z:-r,width,depth:2*(r+.326),rise:rise+.326*fall}],
    openings,colour:slates,thickness:.106})
  for(const k of sides){
    const x=k*width/2
    if(k<0)g.gable(x+.093,eaves,-r,.204,rise,r*2,stone)
    g.box(x-k*.098,eaves,-r,.172,.257,2*r,dress)
  }
  for(let i=0;i<34;i++)g.box((i+.5-17)*width/34,eaves-.243,.154,.089,.185,.333,bed,0,0,.194)
  stack(g,-4.673,eaves+rise-.193,-r,3,ash)
}

export function blueBoar(level){
  const [a,b]=libraryLine,c=[390.26,393],d=[402.85,391.45],e=[410.1,390.55],j=[416.25,389.79]
  library(range(level,'library',a,b,5.15,12.54,4.16))
  judgesRoom(range(level,'judge',b,c,9.65,10.192,3.417))
  arcade(range(level,'arcade',c,d,9.65,10.321,4.69))
  const west=range(level,'barrister',d,e,9.65,10.691,3.159,false)
  const east=range(level,'police',e,j,12.34,10.691,3.159,false)
  barristers(west)
  police(east)
  eastRoof(west,east)
}
