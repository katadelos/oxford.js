import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {run,face,gradedSill,groundLevel,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {roofPlanes,roofWing} from '../../architecture/roofs/roofPlanes.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {goods} from '../../architecture/shopStock.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {mouldings} from '../../architecture/nearby.js'
import {ivy} from '../../landscape/shoots.js'
import {broadleaf} from '../../landscape/trees.js'
import {parcel,path,gravel,clay,lawn} from '../../landscape/cover.js'

// Aston, 1905. OS 25-inch SP 340 030 at Cross BM 231.4. AHG below =
// Aston History Group gallery. Compare the later sale particulars
// POX0055480 (1920) only for older fabric: the memorial and Jones's
// new shop both postdate the view chosen here.
const stone=material('rubble','#b9a784'),cream=material('rubble','#cbb997')
const ashlar=material('ashlar','#d0bf9b'),lime=material('render','#d9d0b9')
const red=material('brick','#894e36'),slate='#55555a',flags='#837763'
const coal='#342e29',pine='#3a4b40',milk='#efe6cf',oak='#624736'
const paint=material('paint',milk),period='1905'

function light(f,id,x,y,w,h,n=3,rows=4,kind='sash',trim=paint){
  f.opening({id,x,y,width:w,height:h,lights:n,rows,kind,trim,sill:ashlar})
}
function casement(f,id,x,y,w=1.25,h=1,n=3){
  light(f,id,x,y,w,h,n,3,'casement')
}
function door(f,id,x,width=.95,height=2.02,tint=pine,fanHeight=0,kind='panelled'){
  const sill=gradedSill(f,x,width,.075)
  f.door({id,x,width,height,sill,paint:tint,trim:tint,kind,paired:width>1.5,
    fanlight:fanHeight?'square':null,fanHeight})
  f.box(x,sill-.13,.13,width+.24,.245,.31,ashlar)
  return sill+height+fanHeight
}
function quoin(f,x,k,h){
  const n=Math.floor(h/.28),step=h/n
  for(let j=0;j<n;j++){
    const w=j%2?.24:.39
    f.box(x+k*w/2,(j+.5)*step,.008,w,step-.018,.036,ashlar)
  }
}
function board(f,x,y,w,h,label,bg=coal,fg=milk){
  f.box(x,y,.039,w,h,.091,bg)
  f.sign(label,x,y,.088,w-.063,h*.81,bg,fg,0,{font:'roman'})
}
// Brick heads stand on the ridge. Bare brick crowns are common here.
function stack(f,x,y,z,n=0,h=.98){
  const w=n>1?.88:.63,top=y+h
  f.box(x,top-(h+1.13)/2,z,w,h+1.13,.61,red)
  f.box(x,top-.23,z,w+.075,.082,.68,red)
  f.box(x,top-.109,z,w+.151,.161,.728,red)
  f.box(x,top-.009,z,w+.074,.049,.672,red)
  for(let i=0;i<n;i++){
    const a=x+(i-(n-1)/2)*.365
    f.cyl(a,top+.178,z,.119,.15,.369,'#9c664e',9)
    f.cyl(a,top+.363,z,.145,.145,.076,'#9c664e',9)
    f.cyl(a,top+.402,z,.101,.101,.01,coal,9)
  }
  f.flue(x,top+(n?.4:0),z)
}
function rail(a,b,picket=false){
  const f=run(...a,...b),n=Math.round(f.w/(picket?.137:.13)),w=f.w/n
  const col={ornament:picket?'#604536':'#383532'}
  const base=groundLevel(f,0,0)
  for(const y of [.19,.89])f.box(0,base+y,0,f.w,.05,.05,col)
  if(!picket)f.box(0,base-.076,0,f.w,.344,.17,stone)
  for(let i=0;i<n;i++){
    const x=(i+.5)*w-f.w/2
    f.box(x,base+.52,0,picket?.091:.021,1.04,.031,col)
    if(picket)f.gable(x,base+1.04,0,.032,.061,.091,col,pi/2)
    else if(f.w>5&&i+1<n){
      for(const j of [-1,1])f.beam(x+w/2*(1+j),base+1.003,0,x+w/2,base+1.082,0,.019,col)
    }else f.cyl(x,base+1.074,0,.004,.04,.132,col,5)
  }
  const posts=Math.ceil(f.w/2)
  for(let i=0;i<=posts;i++)f.box(f.w*(i/posts-.5),base+.478,0,.093,1.36,.093,col)
  f.obstacle(0,0,f.w,.118)
}

// Timber cheek and two-light attic to the older stone-slate wing.
// The cheek dies where the small ridge meets the main pitch.
function attic(f,x,z,y,pitch){
  const g=face(f,x,z),a=.66,h=.89,r=.41,d=h/pitch,t=(h+r)/pitch
  const host=f.elevation('dormer',g,{width:2*a,base:y,top:y+h,skin:true,wall:ashlar})
  light(host,'light',0,y+.445,1.078,.678,2,2,'casement')
  const fill=mouldings(g,1600),barge=new Color('#d4c9b2'),faces=[]
  fill(barge,[-a,y+h,0],[a,y+h,0],[0,y+h+r,0])
  for(const u of [-a,a]){
    fill(barge,[u,y,0],[u,y+h,0],[u,y+h,-d])
    faces.push([[u,y+h,.13],[u,y+h,-d],[0,y+h+r,-t],[0,y+h+r,.13]])
    g.beam(u,y+h-.03,.083,0,y+h+r-.03,.083,.087,milk)
  }
  roofPlanes(g,{faces,colour:flags,thickness:.068})
  return {plan:[[-a,0],[a,0],[a,-d],[0,-t],[-a,-d]].map(([u,v])=>[x+u,z+v]),upstand:.056}
}

// AHG The Square Red Lion c.1910 and The Square Before the War
// Memorial. Two different two-bay fronts. The right-hand pair is a
// full room behind the inn door. The long blind gable advertises it
// to High Street. 1 m EA DSM/DTM confirms both ridge lines and the
// 7.5 m crest. May 2025 Street View shows the door moved round the
// corner, a window in its place and a rooflight replacing the dormer.
function redLion(){
  const f=run(-16948.79,3494.06,-16947.7,3487.25)
  const w=f.w,a=w/2,h=5.46,r=2.26,d=9.09,j=3.07,end=9.45
  const outline=[[-a,0],[a,0],[a,-j],[end,-j],[end,-d],[-a,-d]]
  const m=building(f,{id:'aston/lion/inn',period,width:w,depth:d,wall:cream,eaves:h,
    outline:outline.map(p=>f.survey(...p)),roof:{rise:r,cover:flags},
    source:'AHG Red Lion c.1910 and Square before War Memorial. Leicester p16445coll4/49525 p470, Glenister.',
    inferred:'Rear service lights, slate colours and licence board colours.'})
  function core(x,X,z,Z){
    f.block((x+X)/2,(z+Z)/2,X-x,Z-z,false)
  }
  core(-a,a,-d,0)
  core(a,end,-d,-j)
  f.footprintPolygon(outline)
  const plane=(id,g,width)=>m.elevation(id,g,{width,base:-1.2,skin:true})
  const front=plane('front',f,w),snug=plane('parlour',face(f,(a+end)/2,-j),end-a)
  const north=plane('high-street',face(f,end,-(j+d)/2,pi/2),d-j)
  const rear=plane('rear',face(f,(end-a)/2,-d,pi),end+a)
  const back=plane('yard',face(f,-a,-d/2,-pi/2),d)
  plane('return',face(f,a,-j/2,pi/2),j)
  for(const [id,x] of [['south',-.66],['north',1.81]])light(front,id,x,4.39,1.085,1.48,4)
  light(front,'tap',-.66,1.83,1.1,1.41,4)
  for(const k of sides){
    light(front,'sidelight'+k,-.66+k*.715,1.83,.288,1.41,1,4,'fixed')
    const x=-.66+k*1.104
    front.box(x,1.83,.05,.43,1.434,.066,'#afb19f')
    for(const y of [1.22,2.44])front.box(x,y,.094,.412,.055,.025,milk)
    for(const y of [1.31,2.34])front.box(x-.11*k,y,.114,.171,.043,.028,coal)
    quoin(front,k*a,-k,h)
  }
  front.box(-.66,2.68,.021,2.66,.222,.132,ashlar)
  door(front,'public-door',1.81,1.09,2.1,coal,.346)
  board(front,1.81,2.886,1.45,.395,'WILLIAM GLENISTER')
  for(const x of [-1.47,.67]){
    light(snug,'bed'+x,x,4.27,1.18,1.52,2)
    light(snug,'seat'+x,x,1.69,1.18,1.58,2)
  }
  ivy(snug,[[-.35,1.83,.034,.276,1.504],[-.56,2.987,.061,1.777,.254],
    [-2.559,.982,.056,.261,.928]])
  quoin(north,-north.w/2,1,h)
  quoin(north,north.w/2,-1,h)
  north.box(0,.48,.008,d-j,.95,.053,lime)
  board(north,.05,4.797,5.55,.421,"CLINCH'S ENTIRE",milk,coal)
  board(north,.05,3.854,3.45,.913,'THE RED LION INN',milk,coal)
  for(const x of [-4.31,3.75])light(rear,'landing'+x,x,4.1,1.03,1.346)
  casement(back,'yard-sash',2.56,4.15,1.16,1.3)
  door(back,'service',2.5)
  const faces=roofWing({x:(end-a)/2,z:-(j+d)/2,y:h,width:end+a+.19,depth:d-j+.24,rise:r})
    .map(points=>({points,colour:flags}))
  for(const points of roofWing({z:-3.135,y:h,width:w+.23,depth:6.51,rise:r,hip:[0,3.37]}))
    faces.push({points,colour:slate})
  const pitch=2*r/(d-j+.24)
  roofPlanes(f,{faces,thickness:.134,openings:[attic(snug,1.31,-.84,h+pitch*.96,pitch)]
    .map(({plan,upstand})=>({plan:plan.map(([x,z])=>[x+(a+end)/2,z-j]),upstand}))})
  north.gable(0,h-.064,-.102,.2,r,d-j,cream,pi/2)
  back.gable(d/2-3.135,h-.064,-.102,.2,r,6.27,cream,pi/2)
  back.gable(d/2-(j+d)/2,h-.064,-.103,.201,r,d-j,cream,pi/2)
  stack(f,-a+.32,h+r,-3.135,1,.89)
  stack(f,end-.32,h+r,-(j+d)/2,1,.91)
  for(const g of [front,snug,rear])g.box(0,h-.098,.064,g.w+.14,.083,.136,coal)
  rail(f.survey(a,.044),f.survey(end,.044),true)
  rail(f.survey(end,.044),f.survey(end,-j),true)
}

const plan='OS 25-inch SP 340 030, Aston Cross'
function range(id,from,to,depth,eaves,rise,wall,cover,source,gableEnds=[]){
  return (gableEnds.length?streetRange:twoFaces)({id:'aston/'+id,from,to,depth,eaves,wall,roof:{rise,cover},
    period,source:plan+'; '+source,gableEnds,
    inferred:'Yard openings, chimney pots and service range heights.'})
}

// Raised eyebrows are part of the coat itself. The straw rises far
// enough to clear the small frame while the lower edge between them
// drops back to shade the lintels. AHG Old Berkshire Hounds, 1913.
function thatch(id,from,to,d,h,r,wall,source,brows=[],cart=false){
  const f=run(...from,...to),w=f.w,b=d/2
  const roof={rise:r,cover:'#8c7556'}
  const m=building(f,{id:'aston/'+id,period,source:plan+'; '+source,
    inferred:'Reed thickness and rear elevations.'+(cart?' Roof frame and cart entrance section inferred.':''),
    width:w,depth:d,eaves:h,wall,roof})
  const front=m.elevation('front',f,{skin:true,base:-1.22})
  const rear=m.elevation('rear',face(f,0,-d,pi),{skin:true,base:-1.22})
  if(cart)f.footprint(0,-b,w,d)
  else f.block(0,-b,w,d)
  const straw=new Color(roof.cover),shadow=new Color('#705a42')
  for(const k of sides){
    const end=face(f,k*w/2,-b,k*pi/2)
    m.elevation(k===1?'right':'left',end,{width:d,skin:true,base:-1.22})
    if(cart)end.obstacle(0,-.086,d,.172)
    end.gable(0,h,-.101,.203,r,d,wall,pi/2)
    const span=w/2+.145,points=[[-span,0]]
    if(k===1)for(const [x,half,rise] of brows){
      for(const u of [-1,-.76,-.47,-.25,0,.25,.47,.76,1])
        points.push([x+u*half,rise*(1-u*u)**2])
    }
    points.push([span,0])
    const profile=points.map(([x,y])=>[
      [x,h-.025+y,-b+k*(b-.08)],[x,h-.421+y,-b+k*(b+.33)],
      [x,h-.325+y,-b+k*(b+.45)],[x,h-.153+y,-b+k*(b+.44)],
      [x,h+.012+y,-b+k*(b+.33)],[x,h+r*.26+.37+y*.55,-b+k*b*.74],
      [x,h+r+.21,-b+k*.15],[x,h+r+.265,-b]])
    loft(f,shadow,profile.map(p=>p.slice(0,3)),{closed:false,range:1600})
    loft(f,straw,profile.map(p=>p.slice(2)),{closed:false,range:1600})
    if(cart)loft(f,shadow,profile.map(([p])=>[
      p,[p[0],h+.153+.08*r/b,p[2]],[p[0],h+r+.153,-b]
    ]),{closed:false,smooth:false,range:1600})
    const fill=mouldings(f,1600)
    for(const p of [profile[0],profile.at(-1)]){
      const at=[p[0][0],h+r,-b]
      for(let i=1;i<p.length;i++)fill(shadow,at,p[i-1],p[i])
    }
    for(let i=1;i<points.length;i++){
      const [x,l]=points[i-1],[X,L]=points[i]
      if(l+L>0)fill(new Color(wall.tint),[x,h,0],[X,h,0],[X,h+L+.13,0],[x,h+l+.13,0])
    }
  }
  f.cyl(0,h+r+.23,-b,.224,.224,w+.34,'#a38b68',9,pi/2)
  if(cart)cartRoof(f,b,h,r)
  return {front,rear}
}

// The bill doors face the Square. AHG does not show the frame within.
// Leave the whole threshing space clear between the two tied principals.
// From each heel carry the purlins under the common rafters and split
// laths. The underside of the reed coat rests on the tops of the laths.
function cartRoof(f,b,h,r){
  const width=f.w-.17,angle=Math.atan2(r,b),run=Math.hypot(b,r)
  const beam=retain(f,'cart-roof',380),wood=material('wood',oak)
  for(const x of [-2.788,2.953]){
    beam.box(x,h-.075,-b,.238,.248,2*b-.179,wood)
    for(const k of sides){
      const z=-b+k*(b-.296)
      beam.box(x,1.43,z,.195,3.528,.217,wood)
      f.obstacle(x,z,.195,.217)
      beam.beam(x,2.387,z,x,h-.08,z-.791*k,.137,wood)
      beam.beam(x,h+r-.267,-b,x,h+.296*r/b-.267,z,.205,wood)
    }
    beam.box(x,h+(r-.342)/2,-b,.183,r-.08,.174,wood)
  }
  beam.box(0,h+r-.207,-b,width,.207,.167,wood)
  const count=Math.ceil((width-.16)/.45)
  for(const k of sides){
    const z=t=>-b+k*b*(1-t)
    beam.box(0,h-.075,z(.038),width,.21,.256,wood)
    for(const t of [.38,.72])beam.box(0,h+r*t-.088,z(t),width,.121,.176,wood,0,0,k*angle)
    for(let i=0;i<=count;i++)
      beam.box((width-.16)*(i/count-.5),h+r/2+.045,z(.5),.087,.118,run-.055,wood,0,0,k*angle)
    const laths=Math.ceil(run/.296)
    for(let i=1;i<laths;i++){
      const t=i/laths
      beam.box(0,h+r*t+.133,z(t),width,.036,.058,'#927456',0,0,k*angle)
    }
  }
}

// AHG Long's Post Office and Shop and Long's Post Office in the
// Square. Two gates and a separate house door. Four close shelves,
// with the last three returning to a shadowed central entrance.
// The shop cornice is below the two little signs, not a full storey.
function postOffice(){
  const from=[-16962.18,3480.58],to=[-16974.82,3478.73]
  const site={id:'aston/green/post-office',period,from,to,depth:6.37,eaves:5.78,
    wall:stone,roof:{rise:2.08,cover:slate},
    source:plan+'; AHG Long’s Post Office and Shop, Long’s Post Office in the Square',
    inferred:'Goods, colours and rear windows. Four upstairs sashes retained into May 2025.'}
  const {front:f,rear}=twoFaces(site)
  for(const [i,x] of [-4.35,-1.86,1.79,4.95].entries())light(f,'chamber-'+i,x,4.367,1.15,1.836,4)
  quoin(f,-f.w/2,1,5.78)
  quoin(f,f.w/2,-1,5.78)
  door(f,'house',-4.35,1.097,2.266,pine,.305)
  light(f,'parlour',-1.86,1.64,1.134,1.886,4)
  const entry=3.339,w=5.39,shop='#344439'
  const head=door(f,'shop',entry,1.081,2.135,shop,.329,'glazed')
  f.part('provisions',{kind:'shopfront',x:entry,y:1.448,width:w,height:2.9,projection:.167})
  for(const k of sides){
    const x=entry+1.646*k,W=1.93
    f.aperture({x,width:W,base:.528,top:head,part:'provisions'})
    f.box(x,(head+.528)/2,-.447,W,head-.528,.038,'#302820')
    for(const j of sides)f.box(x+j*W/2,(head+.528)/2,-.125,.103,head-.458,.419,shop)
    const frame=face(f,0,.151),stock=face(f,0,-.495)
    clearPane(frame,x,(head+.528)/2,W,head-.528)
    for(const [row,y] of [.535,1.095,1.651,2.095].entries()){
      f.box(x,y,-.145,W,.041,.414,oak)
      f.box(x,y,.053,W,.036,.031,shop)
      if(row<2)for(let i=-2;i<=2;i++)goods(stock,x+i*.323,y+.021,i+2,row,{trade:'jars'})
      else for(const [i,u] of [-.739,-.532,-.301,.108,.315,.735].entries()){
        const h=i%2?.17:.239
        f.cyl(x+u,y+.021+h/2,-.154,.081,.081,h,{ornament:i%3?milk:'#bbaa7d'},8)
        f.cyl(x+u,y+.029+h,-.154,.086,.086,.025,{ornament:coal},8)
      }
    }
    f.box(x,.486,.054,W+.156,.089,.17,shop)
  }
  board(f,entry,head+.164,w,.295,'GROCER AND PROVISION MERCHANT',shop)
  f.box(entry,head+.364,.09,w+.17,.095,.228,shop)
  board(f,entry,head+.686,1.74,.476,'LONG.',shop)
  board(f,entry+1.48,head+.686,.888,.245,'POST OFFICE',shop)
  for(const x of [-5.97,.45,6.027])stack(f,x,7.86,-3.185,0,.812)
  ivy(f,[[-5.848,2.774,.036,.418,2.56],[-3.136,3.267,.038,.329,1.938],
    [-.323,2.984,.05,.55,2.483],[-1.697,3.044,.034,1.311,.242],[3.481,4.55,.043,.431,.676]])
  light(rear,'stair',-.316,3.42,1.011,1.531)
  casement(rear,'workroom',2.61,1.51)
  door(rear,'yard',4.08)
  for(const [a,b] of [[-f.w/2,-5.02],[-3.68,2.62],[4.06,f.w/2]])rail(f.survey(a,1.47),f.survey(b,1.47))
  rail(f.survey(-f.w/2,1.47),f.survey(-f.w/2,0))
  rail(f.survey(f.w/2,1.47),f.survey(f.w/2,0))
  const lawnEnd=f.survey(-f.w/2,1.47)
  parcel([lawnEnd,f.survey(f.w/2,1.47),to,from],lawn)
  for(const x of [-4.35,entry])path([f.survey(x,0),f.survey(x,2.35)],1.244)
  const kitchen=range('green/post-kitchen',f.survey(1.01,-6.37),f.survey(6.38,-6.37),
    3.18,4.92,1.63,stone,slate,'Rear spur on OS. Openings inferred.',[1])
  casement(kitchen.ends[1],'pantry',.1,1.438,1.18,.966)
  casement(kitchen.rear,'kitchen',-1.33,1.472)
  door(kitchen.rear,'back-door',1.01,.888,1.944,oak,0,'boarded')
  const link=thatch('green/post-link',[-16956.55,3485.02],[-16962.71,3484.22],5.63,3.65,2.86,
    cream,'AHG Long’s Post Office in the Square, low thatch under inn gable.',[[-1.29,1.063,.572]])
  casement(link.front,'kitchen',.22,1.576,1.39,.949)
  casement(link.front,'loft',-1.29,3.17,.81,.716,2)
  casement(link.rear,'back',.94,1.557,1.155,.981)
  door(link.rear,'entry',-1.18,.961,2.002,oak,0,'boarded')
  stack(link.front,2.14,6.51,-2.815,0,.883)
  rail(lawnEnd,[-16956.44,3479.95])
}

function wall(points,h=1.27){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i])
    const a=groundLevel(f,-f.w/2),b=groundLevel(f,f.w/2),slope=Math.atan2(b-a,f.w)
    f.box(0,h/2-.411+(a+b)/2,0,f.w+.072,h+.83,.379,stone,0,slope)
    f.box(0,h+.055+(a+b)/2,0,f.w+.081,.142,.461,cream,0,slope)
    f.obstacle(0,0,f.w,.382)
  }
}
function barn(id,from,to,d,h,cover=flags,rise=d*.39){
  return range('green/'+id,from,to,d,h,rise,stone,cover,'Yard ranges measured on plan. Uses inferred.',[-1,1])
}
function loading(f,x,width=2.43,h=2.47){
  const head=door(f,'loading',x,width,h,oak,0,'boarded')
  f.box(x,head+.137,.022,width+.44,.221,.179,'#554333')
  for(const y of [.474,head-.336])for(const k of sides)
    f.box(x+k*width*.367,y,.01,width*.264,.058,.042,{ornament:coal})
}

// North side. AHG Red Lion c.1910 and Aston Feast looking north
// put a blind thatched barn next to two low dwellings. The dormered
// W E Jones shop replacing the barn appears by the 1913 hunt meet.
// POX0055480 confirms the door positions of the surviving pair.
function north(){
  const junction=[-16963.21,3463.56]
  const barnFront=thatch('green/notice-barn',[-16985.68,3468.05],junction,7.55,3.69,3.66,stone,
    'AHG The Square looking East and The Square before the War Memorial')
  const f=barnFront.front
  loading(f,3.96,3.13,3.35)
  const notices=[[-.84,2.04,.537,.76],[-.171,1.804,.562,.66],[.54,1.948,.7,.948],[-.427,1.095,.756,.637]]
  for(const [x,y,w,h] of notices){
    f.box(3.96+x,y,.034,w,h,.011,'#d7cbae')
    for(const dy of [-.125,.075,.271])f.box(3.96+x,y+h*dy,.047,w*.75,dy>.2?.05:.024,.012,coal)
  }
  const pair=thatch('green/white-cottages',junction,[-16951.22,3461.164],5.34,3.47,3.02,lime,
    'AHG Hounds 1913, POX0055480 (1920). Same ridge break as c.1910 Feast.',
    [[-3.87,1.053,.638],[-.98,1.047,.628],[2.69,1.55,.687]])
  for(const x of [-3.87,-.98,2.69]){
    const width=x>0?1.17:.731
    casement(pair.front,'garret'+x,x,3.019,width,.715,x>0?3:2)
  }
  for(const [x,u] of [[-3.91,-1.54],[1.16,3.142]]){
    door(pair.front,'door'+x,x,.883,1.829,oak,0,'boarded')
    pair.front.box(x,2.023,.03,1.204,.173,.134,stone)
    casement(pair.front,'kitchen'+x,u,1.48,1.217,.952)
    door(pair.rear,'yard'+x,-x,.826,1.832,oak,0,'boarded')
    casement(pair.rear,'scullery'+x,-u,1.51,.884,.912,2)
  }
  for(const x of [-5.34,.204,5.62])stack(pair.front,x,6.49,-2.67,0,.99)
  const shed=barn('cottage-store',[-16951.22,3461.164],[-16947.66,3460.454],4.167,2.169,slate,.81)
  door(shed.rear,'plank-door',0,.849,1.86,oak,0,'boarded')
  // The OS wings turn straight off the inner face of the barn.
  const rearCorner=f.w/2,foldEnd=f.survey(rearCorner,-20.68)
  const back=barn('north-barn',f.survey(rearCorner,-7.55),foldEnd,5.807,3.46,flags,2.576)
  loading(back.front,-1.88,2.802,2.73)
  casement(back.front,'stable',3.91,1.902,1.471,.779)
  door(back.front,'feed',5.743,1.211,2.13,oak,0,'boarded')
  light(back.ends[1],'hayloft',0,3.984,1.054,1.124,2,2,'fixed')
  const granary=barn('north-granary',foldEnd,[-16968.26,3419.81],4.239,2.786)
  for(const x of [-6.73,-.66,8.75])door(granary.front,'hatch'+x,x,1.72,2.176,oak,0,'boarded')
  for(const x of [-3.218,4.92])casement(granary.front,'light'+x,x,1.72,1.494,.83)
  const sheds=barn('north-ox-sheds',[-16991.36,3427.54],[-16972.98,3423.31],3.039,2.56,flags,1.28)
  for(const x of [-7.41,-3.31,.47,4.14,7.883])
    door(sheds.front,'stall'+x,x,1.948,1.981,oak,0,'boarded')
  const cow=barn('north-fold',[-16990.28,3423.84],[-16994.15,3415.31],3.094,2.34,flags,1.422)
  door(cow.front,'stall',.452,1.565,1.934,oak,0,'boarded')
  const privy=barn('north-privy',f.survey(rearCorner-5.807,-11.48),f.survey(rearCorner-18.66,-11.48),3.93,2.485)
  for(const x of [-5.31,-1.857,1.777,5.132])door(privy.front,'shed'+x,x,1.032,1.951,oak,0,'boarded')
  // Gate width inferred where the yard boundary meets the shed.
  wall([[-16945.42,3456.32],[-16942.16,3456.08],[-16945.39,3434.1],[-16937.3,3433.09]])
  wall([[-16967.61,3424.52],[-16942.71,3418.43]])
  wall([[-16969.56,3441.52],[-16993.1,3447.57],[-16992.1,3469.07],[-16985.68,3468.05]])
  wall([[-16992.1,3447.53],[-16996.75,3428.03]])
  parcel([[-16947.73,3458.88],[-16964.38,3461.54],[-16968,3424.5],[-16943.52,3419.33]],clay)
  path([[-16946.13,3458.27],[-16946.96,3455.24],[-16954.86,3454.13],[-16960.81,3440.5],[-16963.36,3425.12]],3.175)
}
// Two exposed faces, with the end masonry closing over the reveals.
// The framework supplies the wall panels and the shared collision plan.
function twoFaces(site){
  const {from,to,eaves:h,depth:d,roof:{rise:r,cover},wall}=site
  const f=run(...from,...to),w=f.w,base=-1.13
  const m=building(f,{...site,width:w})
  const plane={skin:true,base}
  const front=m.elevation('front',f,plane),rear=m.elevation('rear',face(f,0,-d,pi),plane)
  f.block(0,-d/2,w,d)
  for(const k of sides){
    f.box(k*(w/2-.092),(h+base)/2,-d/2,.184,h-base,d-.24,wall)
    f.gable(k*(w/2-.092),h-.032,-d/2,.184,r,d,wall)
  }
  const z=.133,pitch=2*r/d
  if(site.attic!=null){
    const at=site.attic
    const cut=attic(front,at,-.752,h+.752*pitch,pitch)
    roofPlanes(f,{wings:[{z:-d/2,y:h-z*pitch,width:w+.172,depth:d+2*z,rise:r+pitch*z}],
      openings:[cut],colour:cover,thickness:.116})
  }else{
    for(const k of sides)f.box(0,h+r/2,-d/2+k*d/4,w+.137,.131,
      Math.hypot(r,d/2)+.258,cover,0,0,k*Math.atan(pitch))
  }
  f.cyl(0,h+r+.015,-d/2,.111,.111,w+.19,cover,9,pi/2)
  for(const side of [front,rear])side.box(0,h-.124,.065,w+.074,.106,.136,coal)
  return {front,rear}
}
function hood(f,x,h){
  const g=face(f,x,.255)
  for(const k of sides){
    g.box(.34*k,h+.19,0,.816,.081,.883,slate,0,-k*.462)
    g.beam(0,h+.321,.421,k*.75,h-.044,.421,.091,oak)
    g.beam(.409*k,h-.519,-.219,.409*k,h-.027,.347,.067,oak)
  }
  g.gable(0,h-.019,.38,.07,.371,1.443,oak,pi/2)
}
function fan(f,x,head,w){
  const stones=retain(f,'window-head')
  for(let i=-5;i<=5;i++){
    const angle=i*.074
    stones.box(x+1.41*Math.sin(angle)*w,head+.122-.104*(i/5)**2,.017,
      w*.094,i?.182:.262,.083,i?stone:ashlar,0,-angle)
  }
}
// Cart entrance in the thatch below the east houses. The board with
// notices in AHG Square looking east hangs from the north jamb.
// Opening back into the barn leaves the line along the road clear.
function cartDoors(f,x,bills){
  const span=3.017,h=2.842
  f.aperture({x,width:span,base:-1.22,top:h,part:'cart'})
  f.part('cart',{kind:'passage',x,y:h/2,width:span,height:h})
  f.box(x,h+.096,-.057,span+.725,.229,.43,material('wood',oak))
  // Inferred hanging detail. Keep the oak post end out of the gravel
  // on a stone pad and clear the open leaf over the rise into the barn.
  const iron={ornament:coal}
  for(const k of sides){
    const post=x+k*span/2,w=k*f.w/2-post
    f.obstacle(post+w/2,-.077,Math.abs(w),.166)
    const bed=groundLevel(f,post,-.069)+.158
    f.box(post+.015*k,bed-.195,-.069,.216,.39,.358,ashlar)
    f.box(post,(bed+2.8715)/2,-.069,.186,2.8715-bed,.336,oak)
    const leaf=face(f,post-k*.046,-.233,k*1.36)
    const half=span/4,foot=gradedSill(leaf,k*half,2*half,.055,0),top=2.773
    const gate=retain(leaf,'cart-door')
    for(let i=0;i<9;i++)gate.box((i+.5)*k*span/18,(top+foot)/2,0,span/18-.005,top-foot,.066,oak)
    gate.box(k*.061,(top+foot)/2,-.073,.122,top-foot,.08,oak)
    for(const y of [.386,2.447]){
      gate.box((half+.061)*k,y,-.073,2*half-.122,.152,.08,oak)
      // The strap sits on the ledge on the opening side. Its eye
      // turns on an upstanding pin cranked back into the fixed jamb.
      gate.box(.529*k,y,-.122,1.058,.062,.018,iron)
      gate.cyl(0,y,-.126,.035,.035,.076,iron,12)
      gate.cyl(0,y+.008,-.126,.018,.018,.122,iron,10)
      gate.box(-.032*k,y-.056,-.126,.096,.036,.04,iron)
      gate.box(-.062*k,y-.056,-.062,.036,.036,.143,iron)
      for(const u of [.079,.409,.963])gate.ball(u*k,y,-.131,.019,.019,.011,iron)
    }
    gate.beam(.182*k,.435,-.072,1.386*k,2.402,-.072,.098,oak)
    leaf.obstacle(half*k,-.016,2*half,.126)
    if(bills)for(const [u,y,W,H] of [[.43,1.39,.553,.708],[1.013,1.675,.506,.845]]){
      leaf.box(k*u,y,.043,W,H,.018,'#e6d9c1')
      for(const j of [0,1,2])leaf.box(k*u,y+.218-j*.174,.059,W*.83,j?.026:.064,.013,{ornament:coal})
    }
  }
}
// AHG J H Spurrett’s Shop, after 1919 by the foreground memorial.
// Three boxes upstairs, the middle one narrower. Keys in both brick
// arches, a little hood and an attic lost in the May 2025 views.
// Trade and sign at this address in 1905 not established.
function east(){
  const turn=[-16922.32,3460.98],south=[-16924.56,3471.94]
  const shop=twoFaces({id:'aston/green/north-corner',from:[-16920.08,3450.02],to:turn,
    depth:5.162,wall:lime,period,eaves:5.493,attic:-.112,roof:{rise:2.432,cover:flags},
    source:plan+'; AHG J H Spurrett’s Shop, May 2025 Street View, EA composite',
    inferred:'Former shop front and attic retained, date of fitter unknown.'})
  const f=shop.front
  for(const [i,x] of [-3.589,-.173,3.246].entries()){
    light(f,'upper-'+i,x,4.241,i===1?.988:1.289,1.713,i===1?3:4)
    if(i===1)continue
    light(f,'sash-'+i,x,1.665,1.378,1.846,4)
    fan(f,x,2.588,1.378)
  }
  f.box(0,2.893,.018,f.w,.273,.111,ashlar)
  f.box(0,3.045,.048,f.w,.066,.132,cream)
  const head=door(f,'entrance',-.196,1.126,2.315,oak,0,'glazed')
  hood(f,-.196,head+.094)
  stack(f,-f.w/2+.358,7.925,-2.581,2,.835)
  stack(f,f.w/2-.373,7.925,-2.581,1,.863)
  light(shop.rear,'landing',.368,4.146,.886,1.449)
  const house=range('green/south-corner',turn,south,5.402,5.347,1.972,cream,flags,
    'May 2025 three axes match EA DSM. Earlier sashes inferred from adjoining house.')
  const g=house.front
  for(const x of [-3.42,-.044,3.19]){
    light(g,'upper'+x,x,4.105,1.098,1.666,3)
    if(x<-.2||x>0)light(g,'lower'+x,x,1.643,1.136,1.786)
    else door(g,'entry',x,1.095,2.086,pine,.354)
  }
  for(const x of [-3.4,2.88])casement(house.rear,'room'+x,x,4.07)
  door(house.rear,'yard',.87)
  casement(house.rear,'larder',-1.654,1.461)
  stack(g,g.w/2-.366,7.319,-2.701,2,.934)
  const turnWing=barn('corner-ell',[-16914.59,3454.63],[-16908.09,3453.94],5.092,4.221,slate,1.651)
  casement(turnWing.ends[1],'wine',0,1.56)
  casement(turnWing.front,'upper',.081,3.191,1.417,.98)
  const works=barn('corner-works',[-16915.71,3462.61],[-16896.04,3461.64],6.42,3.17,flags,1.95)
  for(const x of [-6.86,1.168,7.29])light(works.front,'bench'+x,x,1.888,2.18,1.385,5,3,'fixed')
  loading(works.front,-2.503)
  door(works.front,'yard',4.716,1.014,2.195,oak,0,'boarded')
  const store=thatch('green/bill-barn',[-16925.26,3476.98],[-16924.86,3483.82],8.953,3.228,2.932,
    stone,'AHG Square looking east. Bill-covered doors. Open leaves and corresponding rear gap inferred.',[],true)
  cartDoors(store.front,.947,true)
  cartDoors(store.rear,-.947,false)
  parcel([[-16925.56,3476.97],[-16924.95,3483.82],[-16915.87,3483.32],[-16916.32,3476.49]],gravel)
  path([[-16928,3481.53],[-16920.24,3480.85],[-16915.2,3480.69]],3.116)
  const shed=barn('side-cote',[-16919.74,3486.82],[-16910.59,3495.11],4.512,2.673,flags,1.532)
  for(const x of [-3.769,1.83,4.72])door(shed.front,'stall'+x,x,1.736,2.135,oak,0,'boarded')
  casement(shed.ends[1],'side',0,1.653,1.077,.82)
  const rear=barn('cote-yard',[-16897.61,3480.28],[-16890.04,3478.44],6.342,2.89)
  loading(rear.front,.29)
  const carts=barn('cart-house',[-16885.35,3481.9],[-16875.15,3478.7],4.132,2.826)
  loading(carts.front,-2.365,3.201,2.35)
  door(carts.front,'store',2.356,2.758,2.416,oak,0,'boarded')
  const fold=barn('fold',[-16887.23,3447.22],[-16866.33,3441.94],3.642,2.373,slate,1.155)
  for(const x of [-7.73,-.493,6.552])door(fold.front,'pen'+x,x,2.013,1.9,oak,0,'boarded')
  const field=barn('orchard',[-16853.39,3447.74],[-16848.42,3458.85],6.428,3.742,flags,2.801)
  loading(field.front,-.042,3.713,3.044)
  casement(field.ends[1],'pitch',0,4.337,1.325,1.294,2)
  wall([[-16924.56,3471.94],[-16925.26,3476.98]])
  wall([[-16910.59,3495.11],[-16901.36,3505.94],[-16861.92,3489.06],[-16869.37,3470.74]])
  wall([[-16917.14,3475.53],[-16897.84,3472.32],[-16896.49,3476.13],[-16877.3,3470.78],[-16872.3,3481.61]])
  wall([[-16919.58,3449.57],[-16918,3442],[-16903.8,3443.11],[-16902.68,3448.98],[-16886.96,3450.22],[-16887.22,3447.21]])
  wall([[-16866.3,3441.95],[-16842.5,3435.31]])
  wall([[-16887.03,3450.21],[-16875.5,3467.74],[-16861.72,3459.5],[-16870.61,3443.3]])
  parcel([[-16916.41,3463.08],[-16897.12,3461.17],[-16893.36,3471.3],[-16916.86,3475.37]],clay)
  parcel([[-16913.4,3481.73],[-16876,3471],[-16864.92,3488.93],[-16901.83,3503.34]],lawn)
}

// AHG The Elms and The Square looking East. The ridge over the two
// short casements dies into the taller three-bay house at an angle.
// Carry that party line through ridge, back and collision.
function elms(){
  const shoulder=[-16934.56,3498.27],west=[-16944.86,3496.54]
  const main=range('green/elms-east',[-16923.43,3504.64],shoulder,6.817,5.417,1.983,
    cream,slate,'AHG The Square looking east, Aston Feast south c.1910. EA DSM.')
  const f=main.front
  for(const x of [-3.594,-.368,3.079]){
    light(f,'chamber'+x,x,4.141,1.142,1.618,3)
    if(x===-.368){
      const head=door(f,'front-door',x,1.084,2.084,pine,.354)
      f.box(x,head+.105,.13,1.585,.144,.366,ashlar)
    }else light(f,'sash'+x,x,1.659,1.148,1.721,3)
    light(main.rear,'back-room'+x,-x,4.073,1.086,1.48,3)
  }
  ivy(f,[[-2.016,1.709,.044,.386,1.382],[1.013,1.396,.065,.285,1.13]])
  casement(main.rear,'kitchen',-2.649,1.442,1.435,1.14)
  door(main.rear,'entry',1.524)
  for(const k of sides){
    quoin(f,k*f.w/2,-k,5.42)
    stack(f,(f.w/2-.348)*k,7.4,-3.408,0,.973)
  }
  for(const [a,b] of [[-f.w/2,-1.033],[.348,f.w/2]])rail(f.survey(a,1.075),f.survey(b,1.075))
  rail(f.survey(-f.w/2,1.075),f.survey(-f.w/2,0))
  const g=run(...shoulder,...west),a=g.w/2,d=6.23,h=4.67,r=2.464
  const skew=d*Math.tan(g.yaw-f.yaw),left=-a+skew
  const outline=[[-a,0],[a,0],[a,-d],[left,-d]]
  const m=building(g,{id:'aston/green/elms-west',period,wall:stone,width:g.w,depth:d,eaves:h,
    roof:{rise:r,cover:flags},source:plan+'; AHG The Elms, May 2025 Street View and EA DSM',
    inferred:'Rear lights and kitchen roof.',outline:outline.map(p=>g.survey(...p))})
  g.footprintPolygon(outline)
  const front=m.elevation('front',g,{skin:true,base:-1.18})
  const rear=m.elevation('rear',face(g,skew/2,-d,pi),{skin:true,base:-1.18,width:g.w-skew})
  const end=face(g,a,-d/2,pi/2)
  m.elevation('yard',end,{skin:true,base:-1.18,width:d})
  end.gable(0,h-.036,-.09,.18,r,d,stone,pi/2)
  const leftRidge=-a+skew/2,p=[leftRidge,h+r,-d/2],q=[a+.06,h+r,-d/2]
  const top=[[-a-.06,h,.08],[a+.06,h,.08],q,p]
  const back=[[left-.04,h,-d-.08],[a+.06,h,-d-.08],q,p]
  roofPlanes(g,{faces:[top,back],colour:flags,thickness:.141})
  for(let i=0;i<8;i++){
    const foot=-a+skew*(i+1)/8
    g.obstacle((a+foot)/2,-d*(i+.5)/8,a-foot,d/8)
  }
  for(const x of [-2.953,1.977]){
    casement(front,'upper'+x,x,3.798,1.413,1.055,4)
    casement(front,'lower'+x,x,1.337,1.35,1.12,4)
  }
  door(front,'entry',.31,.979,1.967,oak)
  fan(front,1.977,1.897,1.342)
  for(const x of [-2.37,1.72])casement(rear,'back'+x,x,3.62,1.334,.942)
  door(rear,'entry',-2.375,.882,1.923,oak,0,'boarded')
  stack(g,a-.374,h+r,-d/2,1,.917)
  stack(g,leftRidge+.418,h+r,-d/2,0,.881)
  rail(g.survey(.977,.886),g.survey(a,.886))
  ivy(front,[[-.932,2.56,.061,.584,1.985],[4.18,2.297,.037,.571,1.982]])
  const kitchen=barn('elms-ell',g.survey(-1.893,-d-8.82),g.survey(-1.893,-d),4.766,4.014,slate,1.91)
  door(kitchen.front,'back-door',-1.716)
  casement(kitchen.front,'kitchen',1.228,1.47,1.379)
  casement(kitchen.ends[-1],'service',.576,1.387)
  casement(kitchen.rear,'loft',1.027,3.106,1.132,.942)
  wall([[-16944.86,3496.54],[-16948.87,3495.58]])
  wall([[-16937.36,3510.87],[-16935.01,3527.9],[-16929.19,3527.85]])
}

// Two distinct "Smy." marks on the 25-inch. Keep a recess open to
// the yard, with the hearth against the back wall. Fittings and
// plank positions inferred. The wagon wheel and narrow shop lights
// follow AHG Men working at Long's Wheelwright Yard.
function wheel(f,x,z,r){
  const y=groundLevel(f,x,z)+r,band={ornament:coal},elm={ornament:'#946738'}
  f.cyl(x,y,z,.137,.137,.284,elm,9,0,pi/2)
  f.cyl(x,y,z+.156,.083,.083,.057,band,9,0,pi/2)
  const pt=i=>[x+r*Math.cos(pi*i/12),y+r*Math.sin(pi*i/12),z]
  for(let i=0;i<24;i++){
    f.beam(...pt(i),...pt(i+1),.075,band)
    if(i%2===0)f.beam(x,y,z,...pt(i),.046,elm)
  }
  f.obstacle(x,z,r*2,.242)
}
function forge(id,from,to,d){
  const p=run(...from,...to),w=p.w,a=w/2,h=2.893,r=2.23
  const m=building(p,{id:'aston/green/'+id,period,wall:stone,width:w,depth:d,eaves:h,
    roof:{rise:r,cover:slate},source:plan+'; Smy. AHG The Square looking east.',
    inferred:'Opening towards the yard, position of forge, chimney and anvil.'})
  p.footprint(0,-d/2,w,d)
  const front=m.elevation('front',p,{base:-1.131,skin:true})
  const back=m.elevation('rear',face(p,0,-d,pi),{base:-1.131,skin:true})
  const gap=2.331,centre=.579
  front.aperture({x:centre,width:gap,base:-1.131,top:2.477,part:'shoeing'})
  front.part('shoeing',{x:centre,width:gap,y:1.238,height:2.477,kind:'passage'})
  p.obstacle(0,-d+.086,w,.18)
  front.box(centre,2.57,0,gap+.471,.199,.339,oak)
  for(const k of sides){
    const x=centre+k*gap/2
    p.obstacle((k*a+x)/2,-.086,a-k*x,.178)
    front.box(x,1.21,-.057,.143,2.66,.297,oak)
    const g=face(p,k*a,-d/2,k*pi/2)
    m.elevation(k===1?'right':'left',g,{width:d,skin:true,base:-1.131})
    p.obstacle(k*(a-.092),-d/2,.19,d)
    g.gable(0,h-.023,-.102,.204,r,d,stone,pi/2)
    p.box(0,h+r/2,-d/2+k*d/4,w+.21,.15,Math.hypot(d/2,r)+.217,slate,0,0,k*Math.atan(2*r/d))
    p.box(0,h-.186,-d/2+k*(d/2-.193),w,.221,.185,oak)
  }
  p.cyl(0,h+r,-d/2,.108,.108,w+.25,slate,9,pi/2)
  for(const x of [-a+.42,.016,a-.42])p.box(x,h-.291,-d/2,.147,.184,d-.064,oak)
  light(front,'bench',(-a+centre-gap/2)/2,1.663,a+centre-gap/2-.548,1.27,4,4,'fixed')
  light(back,'glazing',1.171,1.718,1.936,1.232,5,4,'fixed')
  // The same opening seen from inside the recessed bay.
  const lining=face(p,-1.171,-d+.165)
  for(const x of [-.969,-.581,-.194,.194,.581,.969])
    lining.box(x,1.718,.013,.038,1.234,.067,{ornament:oak})
  for(const y of [1.103,1.411,1.718,2.026,2.334])
    lining.box(0,y,.013,1.945,.036,.063,{ornament:oak})
  clearPane(face(lining,0,.112),0,1.718,1.936,1.232)
  const x=.772,z=-d+.818
  p.box(x,.262,z,1.975,1.066,1.296,red)
  p.box(x,.79,z,2.095,.123,1.391,coal)
  p.obstacle(x,z,2.091,1.386)
  for(const k of sides)p.box(x+.844*k,1.348,z-.114,.231,1.151,1.038,red)
  p.box(x,1.382,z-.479,1.65,1.115,.149,coal)
  p.box(x,1.943,z,2.078,.153,1.393,coal)
  const hood=[2.014,2.94].map((y,i)=>{
    const a=i?.363:1.003,b=i?.296:.646
    return [[x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b]]
  })
  loft(p,new Color(coal),hood,{smooth:false})
  p.box(x,4.079,z,.734,2.493,.614,red)
  p.box(x,5.269,z,.86,.222,.73,red)
  p.flue(x,5.389,z)
  const shoe=face(p,-.834,-1.867)
  shoe.cyl(0,.269,0,.22,.284,.658,oak,9)
  shoe.box(0,.659,0,.384,.14,.201,coal)
  shoe.box(0,.805,0,.577,.172,.219,coal)
  shoe.cyl(.417,.829,0,.007,.099,.344,coal,7,-pi/2)
  shoe.obstacle(.096,0,.831,.476)
  parcel([p.survey(-a,.15),p.survey(a,.15),p.survey(a,-d),p.survey(-a,-d)],gravel)
  return p
}

function south(){
  const line=forge('turn-smithy',[-16910.5,3518],[-16916.431,3512.069],Math.sqrt(32))
  wheel(line,-3.003,.228,.603)
  const workshop=barn('smiths-ell',[-16929.71,3524.742],[-16920.44,3516.11],3.664,2.554,slate,1.565)
  door(workshop.front,'back',1.939,1.28,1.991,oak,0,'boarded')
  light(workshop.front,'glazing',-1.719,1.612,2.477,1.262,6,4,'fixed')
  const low=barn('smiths-store',[-16921.955,3505.83],[-16926.107,3511.867],2.184,2.473,flags,1.098)
  casement(low.front,'light',.27,1.61,1.185,.823)
  wall([[-16926,3511.39],[-16922.33,3514.581],[-16920.5,3516.24]])
  parcel([[-16922.53,3505.03],[-16910.5,3518],[-16920.307,3524.076],[-16930.25,3518.19]],clay)
}


// The court at the back of the Post Office extends almost 80 m.
// AHG Long's Post Office in the Square gives the first two gables,
// AHG Men working at Long's Wheelwright Yard and 4 Workers at Long's
// Yard the change in level, bucked timber and serried workshop lights.
function longYard(){
  const end=[-16980.06,3482.3],tail=[-16995.74,3554.41]
  const axis=run(...tail,...end),st=u=>axis.survey(axis.w/2-u,0)
  const h=range('green/wrights-entry',st(9.47),end,5.54,3.58,2.122,stone,flags,
    'AHG Long’s Post Office in the Square. Loft hatch above yard turn.',[1])
  loading(h.front,-.853)
  // A square, boarded loft shutter in its own high cut.
  const g=h.ends[1]
  g.door({id:'hay',x:.067,sill:3.448,width:1.146,height:1.364,kind:'boarded',paint:oak,trim:oak})
  const shed=barn('wrights-wood',st(24.73),st(9.47),5.674,3.859,flags,2.454)
  for(const x of [-4.873,3.87])door(shed.front,'pair'+x,x,3.28,3.178,oak,0,'boarded')
  light(shed.front,'bench',-.337,1.972,2.4,1.536,6,4,'fixed')
  const small=range('green/wrights-workshop',st(38.64),st(24.73),5.219,2.704,1.848,
    stone,slate,'AHG Long’s Wheelwright Yard. High continuous timber lintel above benches.')
  const f=small.front
  for(const x of [-5.213,-2.341,2.336,5.137])light(f,'bench'+x,x,1.715,2.477,1.426,7,5,'fixed')
  door(f,'shop',0,1.379,2.293,oak,0,'boarded')
  f.box(0,2.499,.026,f.w,.139,.161,oak)
  wheel(f,4.24,.279,.793)
  wheel(f,5.778,.268,.598)
  const bench=face(f,-2.564,2.174)
  for(const x of [-1.102,1.102]){
    for(const k of sides)bench.beam(x,-.082,k*.371,x,.722,0,.093,oak)
    bench.box(x,.685,0,.14,.181,.825,oak)
  }
  bench.box(0,.824,0,3.576,.147,.345,'#ad8959')
  bench.obstacle(0,0,3.576,.751)
  const lodge=range('green/wrights-barn',st(54.86),st(38.64),6.433,4.431,2.64,
    stone,flags,'OS 174. Length and division on plan, threshing doors inferred.')
  loading(lodge.front,1.99,3.524,3.887)
  loading(lodge.rear,-1.99,3.529,3.903)
  for(const x of [-6.788,-5.47,6.458])light(lodge.front,'vent'+x,x,3.499,.351,.776,1,1,'fixed')
  const byre=barn('wrights-byre',tail,st(54.86),6.204,3.239)
  loading(byre.front,-2.081)
  casement(byre.front,'vent',2.665,1.852,1.758,.869)
  const south=barn('yard-end',[-16991.31,3553.85],[-17000.37,3555.101],6.581,3.167,flags,2.833)
  loading(south.front,-2.325)
  door(south.ends[-1],'fold',-.32,1.43,2.242,oak,0,'boarded')
  const hut=barn('wrights-entry-shed',[-16975.39,3489.1],[-16978.36,3488.58],2.288,2.335,slate,1.334)
  loading(hut.front,0,2.69,2.009)
  const smith=forge('wrights-smithy',[-16975.326,3491.71],[-16976.74,3498.297],4.352)
  wheel(smith,-2.425,.242,.614)
  wall([[-16976.74,3498.297],[-16979.81,3518.66],[-16982.25,3527.73]])
  for(let i=0;i<7;i++){
    const n=i%3,l=Math.floor(i/3)
    const x= -16979.53-n*.372-l*.137,y=3509.316
    const g=run(x+.608,y-2.069,x-.686,y+2.624)
    g.cyl(0,.17+l*.275,0,.153,.185,g.w-(l*.381),oak,9,pi/2)
    if(i===0)g.obstacle(0,.386,g.w,1.208)
  }
  const fuel=barn('wood-store',[-16987.85,3529.74],[-16973.34,3529.88],4.415,2.797,slate,1.469)
  for(const x of [-5.211,-.215,4.415])door(fuel.rear,'pair'+x,x,2.516,2.352,oak,0,'boarded')
  wall([[-16982.25,3527.73],[-16985,3553.62],[-16991.31,3553.85]])
  wall([[-16973.34,3526.08],[-16972.524,3559.45],[-16991.592,3560.38]])
  parcel([end,[-16975.21,3480.32],[-16973.44,3493.18],[-16980.28,3525.05],[-16987.92,3525],tail],clay)
  path([[-16978.1,3476.9],[-16979.84,3487.16],[-16979.6,3495.4],[-16982.65,3506],[-16983.6,3515.22],[-16989.4,3527.95],[-16991.86,3551.34]],2.594)
}
function innYard(){
  const yard=range('lion/service',[-16954.19,3505.61],[-16953.74,3494.04],5.38,3.72,2.086,
    stone,slate,'OS inn rear wing. AHG Red Lion c.1910 shows lower roof and service doors.',[1])
  door(yard.front,'service',2.057,1.267,2.042,oak,0,'boarded')
  casement(yard.front,'kitchen',4.32,1.531,1.201,.87)
  casement(yard.front,'brewhouse',-.81,1.711,1.357,.874)
  door(yard.rear,'garden',-2.08)
  loading(yard.front,-3.58)
  stack(yard.front,-4.934,5.806,-2.69,1,.868)
  const stable=barn('inn-stable',[-16954.595,3516.22],[-16954.19,3505.61],5.057,2.91,flags,1.825)
  for(const x of [-3.706,.001,3.706])door(stable.front,'stall'+x,x,1.455,2.185,oak,0,'boarded')
  for(const x of [-1.942,1.943])casement(stable.front,'vent'+x,x,1.735,1.015,.639,2)
  const coalHole=barn('coal',[-16954.805,3521.8],[-16954.595,3516.22],3.974,2.257,slate,1.412)
  door(coalHole.front,'store',.126,2.264,1.996,oak,0,'boarded')
  wall([[-16959.49,3494.2],[-16960.19,3525.32],[-16945.36,3524.63],[-16945.17,3501.39]])
  wall([[-16959.92,3525.32],[-16959.76,3550.67]])
  parcel([[-16954.611,3495],[-16948.86,3493.78],[-16944.95,3496.66],[-16945.36,3524.63],[-16954.62,3524.62]],gravel)
  path([[-16945.71,3485.66],[-16947.24,3494.36],[-16949.63,3494.97],[-16950.27,3519.78]],2.584)
}

export function astonLion(s){
  redLion()
  postOffice()
  north()
  east()
  elms()
  south()
  longYard()
  innYard()
  // AHG The Elms, dense tree crown beyond the party stacks.
  broadleaf(s,-16950.42,3530.27,13.2,true)
  broadleaf(s,-16967.73,3516.86,10.8)
  broadleaf(s,-16882.26,3461.12,8.6)
  broadleaf(s,-16891.18,3490.55,7.4)
}
