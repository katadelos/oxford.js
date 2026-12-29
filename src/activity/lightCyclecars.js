import {both,row,arc,axis,pi,tau,brass,gold,patina,steel,silver,iron,tar,hide,welting,oak} from './bullnoseMetal.js'
import {wing,brace,board,vent,crank,lamps,filler,hood,seat,screen,dash,horn,levers,screw,tailLight} from './lightFittings.js'

const black='#16171d',piping='#f0dbae'

// Stage the changes of section explicitly. At the front the sheet
// folds over the header. Behind the scuttle the same rails carry
// the door cards and the elbow padding. No panel across the footwell.
function hull(b,stations,colour,line,base){
  for(const k of both){
    const ribs=stations.map(([z,w,h])=>{
      const foot=Math.min(w-.037,.388)
      return [[k*(foot-.021),base,z,.76],[k*foot,base+.007,z],[k*(w-.017),base+.64*(h-base),z],
        [k*w,h-.019,z],[k*w,h,z],[k*(w-.022),h,z],[k*(w-.032),h-.017,z],
        [k*(foot-.021),base+.029,z,.5]]
    })
    b.sheet(colour,ribs,true)
    b.pipe(ribs.map(r=>r[1]),.005,black)
    b.pipe(ribs.map(r=>r[4]),.006,line,9,60)
    b.pipe(ribs.slice(2).map(r=>r[5]),.009,hide)
    b.sheet(colour,ribs.map(r=>[r[0],[0,base,r[0][2]]]))
    for(const [z,w,h] of stations.slice(1,-1)){
      if(z<0||z>.43)screw(b,[k*(w-.009),h+.002,z],axis.y)
    }
    const [z,w,h]=stations.at(-1)
    b.sheet(colour,[[[0,h,z],[k*w,h,z]],[[0,base,z],[k*(w-.037),base,z]]])
    b.bar([0,h,z],[k*w,h,z],.005,line)
  }
  b.box(0,base+.098,.516,.702,.179,.458,colour)
  for(let i=-16;i<=16;i++)b.box(i*.019,base+.009,.037,.014,.009,.499,tar)
}

function door(b,k,a,c,colour,lining){
  function seam([z,w,y],u=0){
    return [[k*(w+.003),y,z+u],[k*(w-.015),y-.128,z+u],[k*(w-.023),.639,z+u],
      [k*(w-.036),.533,z+.022+u]]
  }
  for(const p of [a,c]){
    b.pipe(seam(p),.0039,black)
    b.pipe(seam(p,.011),.0019,lining)
  }
  const [z,w,y]=c
  for(const h of [.622,.815]){
    const x=k*(a[1]-(h<.7?.018:.004))
    b.turn([x,h,a[0]],axis.y,colour,[[-.026,.009],[.024,.009],[.026,0]],14)
    b.ring([x,h,a[0]],axis.y,.009,.001,patina,12,5)
  }
  const p=[k*w,y-.052,z-.033]
  b.turn(p,[k,0,0],brass,[[-.043,.007],[-.011,.008],[-.004,.018],[.004,.016],[.01,.007],[.028,.007],[.03,0]])
  b.bar([p[0]+.027*k,p[1],p[2]],[p[0]+.027*k,p[1]-.016,p[2]-.064],.005,brass)
  b.ball([p[0]+.027*k,p[1]-.016,p[2]-.064],.008,gold)
  b.bar([p[0]-.045*k,p[1],p[2]],[p[0]-.053*k,p[1]-.01,p[2]-.058],.006,steel)
  // Pocket cut open behind the turned lip.
  const fold=row(22,t=>{
    const x=k*(a[1]*(1-t)+w*t-.056),Z=a[0]+.019+t*(z-a[0]-.05)
    return [[x,.588,Z],[x-k*.019,.609,Z],[x-k*.035,.722-.03*Math.sin(pi*t),Z],
      [x-k*.041,.73-.03*Math.sin(pi*t),Z],[x-k*.035,.74-.03*Math.sin(pi*t),Z]]
  })
  b.sheet(hide,fold)
  b.pipe(fold.map(r=>r[4]),.0034,welting)
}

function hinge(b,from,to){
  const point=t=>from.map((u,i)=>u+(to[i]-u)*t)
  b.bar(from,to,.003,patina)
  for(let j=0;j<16;j++)b.bar(point(j/16),point((j+.89)/16),.0046,j%2?steel:brass)
}

function latch(b,x,y,z){
  b.bar([x,y,z],[x,y+.135,z],.005,patina)
  for(const h of [y,y+.121]){
    b.bar([x,h,z-.017],[x,h,z+.017],.006,brass)
    for(const u of both)b.ball([x,h,z+u*.019],.005,gold)
  }
  b.turn([x,y+.029,z],axis.y,brass,[[0,.009],[.043,.009],[.047,.005]],10)
}

function grille(b,w,low,high,z){
  b.box(0,(low+high)/2,z+.019,w*2,high-low,.038,tar)
  const dy=.012
  for(const k of both){
    for(let i=0;i<(high-low+2*w)/dy;i++){
      const y=low+i*dy
      const a=Math.max(-w,y-high-w),c=Math.min(w,y-low-w)
      if(c-a<.0001)continue
      b.bar([a*k,y-w-a,z-.002],[c*k,y-w-c,z-.002],.00097,k===1?'#585149':'#3a3635',5)
    }
  }
}

// Transverse front leaf above the axle, quarter-elliptics behind.
// The radius rods, external brake bands and clamps follow the plate
// beside the road test. Their unseen inner pick-ups are inferred.
function humberAxles(b){
  const a=1.1305
  for(let j=0;j<7;j++){
    b.sheet(iron,row(24,t=>{
      const x=(2*t-1)*(.419-.041*j),h=.412-.449*x*x+.006*j
      return [[x,h,-a-.023],[x,h,-a+.023],[x,h+.005,-a+.023],[x,h+.005,-a-.023]]
    }),true)
  }
  for(const k of both){
    b.turn([k*.419,.333,-a],axis.z,steel,[[-.031,0],[-.031,.013],[.031,.013],[.031,0]],12)
    b.box(.086*k,.426,-a,.033,.059,.055,iron)
    const x=.339*k
    for(let j=0;j<7;j++){
      b.sheet(iron,row(22,t=>{
        const u=t*(1-.125*j),h=.42-.068*u*u-.0055*j,z=.577+.538*u
        return [[x-.021,h,z],[x+.021,h,z],[x+.021,h-.005,z],[x-.021,h-.005,z]]
      }),true)
    }
    b.bar([x,.36,1.117],[x,.322,a],.019,iron)
    b.turn([x,.36,1.117],axis.x,steel,[[-.032,0],[-.032,.007],[.032,.007],[.032,0]],6)
    for(const z of [.603,.666,.811]){
      b.box(x,.399,z,.047,.048,.012,iron)
      for(const side of both)b.turn([x+side*.021,.398,z],axis.y,steel,[[-.037,.005],[.037,.005],[.037,0]],6)
    }
    b.bar([x,.334,.496],[x,.306,1.12],.008,steel)
    b.bar([x,.349,.533],[x,.449,.548],.018,iron)
    b.pipe(row(100,t=>[x+.017*Math.cos(11*tau*t),.331+.017*Math.sin(11*tau*t),.494+.118*t]),.0035,iron,6,126)
    b.turn([.404*k,.325,a],axis.x,steel,[[-.025,.125],[-.025,.128],[.025,.128],[.025,.125]],48)
    b.bar([.391*k,.202,a],[.39*k,.228,.93],.006,patina)
    b.bar([.39*k,.228,.93],[.293*k,.315,.19],.005,steel)
    b.turn([.39*k,.228,.93],axis.x,brass,[[-.017,.008],[.017,.008],[.019,0]],10)
  }
}

function humberNose(b,colour){
  // Air-cooled twin. Leave the dummy radiator cap off. The octagonal
  // surround and club-shaped badge are taken from restored examples.
  const nose=[[-.133,.502],[-.184,.554],[-.184,.848],[-.136,.937],
    [0,.964],[.136,.937],[.184,.848],[.184,.554],[.133,.502]]
  const face=-1.125
  const outline=(d,z)=>nose.map(([x,y])=>[x*d,.735+d*(y-.735),z])
  b.sheet(black,[outline(1,face),outline(1,face+.078)],true)
  b.sheet(black,[outline(1,face),nose.map(()=>[0,.735,face])],true)
  b.sheet(brass,[outline(1.02,face+.016),outline(1.02,face-.008),
    outline(.945,face-.01),outline(.925,face-.004)],true)
  grille(b,.163,.567,.838,face-.002)
  b.slab(brass,[[-.051,.888,face-.013],[0,.903,face-.013],[.051,.888,face-.013],
    [.041,.872,face-.013],[0,.849,face-.013],[-.041,.872,face-.013]],[0,0,.01])
  b.turn([0,.881,face-.016],axis.z,'#304462',[[0,.017],[.005,.016],[.005,0]],20)
  b.bar([-.017,.88,face-.018],[.017,.88,face-.018],.0021,gold)
  for(const k of both)b.bar([k*.009,.872,face-.018],[k*.009,.891,face-.018],.0023,gold)
  for(const k of both){
    const bows=[[-1.077,.185,.855,.956],[-.682,.218,.899,.996],[-.576,.229,.918,1.018],
      [-.548,.253,.927,1.025],[-.402,.322,.969,1.069],[-.252,.388,1.001,1.132]]
    const bow=([z,w,y,h])=>[[k*w,.49,z],[k*w,y,z],...row(20,t=>[k*w*(1-t),y+(h-y)*(1-(1-t)**6)**.84,z]).slice(1)]
    b.sheet(colour,bows.map(bow))
    b.pipe(bow(bows[2]),.006,black)
    b.pipe(bow(bows[3]),.004,colour)
    hinge(b,[k*.185,.855,-1.075],[k*.229,.918,-.577])
    latch(b,k*.199,.512,-.967)
    latch(b,k*.231,.512,-.609)
    for(let j=0;j<5;j++){
      const z=-.852+.039*j
      vent(b,(u,d,h)=>[k*(.185+.087*(z+1.078+d)+h),.554+.243*u,z+d],colour)
    }
    b.bar([k*.192,.491,-1.083],[k*.29,.491,-.479],.007,black)
    b.bar([k*.304,.488,-1.126],[k*.304,.488,-.561],.009,colour)
    for(const z of [-1.053,-.769,-.585])screw(b,[k*.277,.489,z],axis.y)
    b.sheet(colour,[[[k*.184,.485,-1.076],[k*.288,.485,-1.076]],[[k*.265,.485,-.511],[k*.329,.485,-.511]]])
  }
  hinge(b,[0,.956,-1.077],[0,1.018,-.576])
  b.box(0,.731,-.261,.664,.477,.042,colour)
  b.box(0,.488,-.788,.521,.024,.647,black)
  for(const k of both){
    b.sheet(colour,[[[k*.265,.49,-.552],[k*.258,.926,-.552]],[[k*.226,.49,-.58],[k*.227,.917,-.58]]])
  }
  b.sheet(colour,row(20,t=>{
    const u=t*2-1
    return [[u*.388,1.001+.131*(1-u**6)**.84,-.252],[u*.342,.605,-.252]]
  }))
}

export function humberBody(b,group,{driver,body}){
  humberAxles(b)
  humberNose(b,body)
  crank(b,.498,-1.238)
  const side=[[-.55,.257,.922],[-.355,.343,.959],[-.251,.388,1.029],[-.222,.4,.948],
    [-.176,.409,.899],[.108,.433,.905],[.284,.448,.916],[.514,.451,.944],
    [.659,.443,.979],[.749,.406,1.006],[.818,.344,1.037],[.845,.267,1.037]]
  hull(b,side,body,black,.506)
  for(const k of both){
    const x=.529*k
    const front=wing(b,x,.092,[[-1.524,.583],[-1.311,.701],[-1.144,.746],[-.976,.715],
      [-.827,.609],[-.726,.444],[-.682,.33],[-.623,.306]],body)
    const rear=wing(b,x,.096,[[.644,.304],[.717,.444],[.826,.618],[.965,.716],
      [1.149,.762],[1.335,.727],[1.486,.625],[1.555,.477]],body)
    brace(b,[k*.275,.441,-1.051],front[17])
    brace(b,[k*.303,.444,1.053],rear[29])
    board(b,k*.504,.232,.294,-.647,.652,steel)
    // Full-length pale valance below the doubled sill. The long hand
    // brake lever is outboard of it on the driver's side only.
    b.sheet(body,[[[k*.396,.31,-.667],[k*.304,.506,-.667]],
      [[k*.396,.31,.658],[k*.361,.506,.658]]])
    b.bar([k*.304,.506,-.667],[k*.361,.506,.658],.008,black)
    b.pipe([[k*.269,.481,-.671],[k*.281,.481,-.557],[k*.33,.507,-.42]],.009,body)
    b.sheet(body,[[[k*.282,.492,.791],[k*.337,.915,.815]],
      [[k*.361,.492,1.018],[k*.361,.823,1.018]],[[k*.322,.492,1.451],[k*.322,.684,1.451]]])
    b.bar([k*.341,.789,1.09],[k*.308,.701,1.382],.0039,brass)
    for(const z of [1.113,1.372])screw(b,[k*(z<1.3?.334:.315),z<1.3?.793:.708,z],axis.y)
  }
  door(b,-1,side[4],side[6],body,body)
  b.box(0,.586,1.45,.639,.192,.036,body)
  b.box(0,.491,1.115,.64,.019,.659,black)
  b.slab(body,[[-.34,.91,.801],[.34,.91,.801],[.354,.822,1.019],[-.354,.822,1.019]],[0,-.023,0])
  b.slab(body,[[-.36,.826,1.014],[.36,.826,1.014],[.321,.687,1.459],[-.321,.687,1.459]],[0,-.011,0])
  b.bar([-.322,.688,1.46],[.322,.688,1.46],.005,black)
  b.turn([0,.661,1.472],axis.z,brass,[[0,.012],[.004,.015],[.008,.01],[.009,0]])
  b.box(.404,.388,.288,.153,.035,.042,iron)
  b.pipe([[.292,.341,.282],[.474,.362,.282],[.481,.413,.268],[.481,.842,.184]],.009,iron)
  b.turn([.481,.842,.184],[0,1,-.197],iron,[[-.024,.013],[.033,.013],[.053,.01],[.057,0]])
  b.bar([.466,.478,.145],[.466,.478,.353],.009,steel)
  lamps(b,.312,.895,-.587,.553,[.239,.841,-.477],false,black)
  tailLight(b,.293,.58,1.472)
  seat(b,driver,.362,'#463027',10,.024)
  screen(b,.39,1.129,-.233,.243,.027)
  hood(b,.449,.988,.414,.619,.041)
  levers(b,-.018,.521,-.019,1)
  horn(b,[.434,.989,-.387],[[.435,.991,-.268],[.421,1.02,-.188],[.423,1.042,-.134]])
  return dash(group,b,.38,1.125,-.218,driver,oak)
}

// Singer's peaked header. Keep the sharp turn down to the hinge
// line just above the centre bar of the core on the period photograph.
function singerBonnet(b,colour){
  const front=-1.241,back=-.371
  const bow=(z,d=0)=>{
    const t=(z-front)/(back-front)
    return row(48,u=>{
      const a=2*u-1,r=Math.abs(a),w=.202+.091*t
      return [a*(w+d),.886+.07*t+(.131+.037*t)*(1-r**1.36)+d,z]
    })
  }
  b.sheet(brass,[bow(front,.005),bow(front+.013,.008),bow(front+.106,.004)])
  b.sheet(brass,[bow(front,.005),row(48,t=>[(2*t-1)*.207,.869,front])])
  grille(b,.189,.528,.879,front)
  b.sheet(colour,[bow(front+.103),bow(-1.084),bow(-.421),bow(back)])
  b.pipe(bow(front,.005),.004,gold,8,58)
  b.pipe(bow(front+.106,.004),.0031,gold,8,56)
  b.pipe(bow(-.382,.002),.004,black,8,56)
  hinge(b,[0,1.031,-1.132],[0,1.124,back])
  b.box(0,.506,-1.19,.413,.05,.104,brass)
  b.bar([-.19,.881,front-.004],[.19,.881,front-.004],.004,gold)
  b.bar([-.19,.529,front-.004],[.19,.529,front-.004],.003,gold)
  b.bar([-.19,.727,front-.008],[.19,.727,front-.008],.0045,steel)
  filler(b,0,1.022,-1.187)
  b.turn([0,.946,front],axis.z,patina,[[-.009,0],[-.009,.023],[-.005,.029],[0,.03]])
  b.ring([0,.946,front-.008],axis.z,.024,.0019,gold,24)
  b.pipe([[-.013,.957,front-.011],[0,.962,front-.011],[.012,.955,front-.011],[.009,.947,front-.011],
    [-.011,.941,front-.011],[-.007,.932,front-.011],[.013,.935,front-.011]],.0019,gold)
  for(const k of both){
    const panel=(z,y,d=0)=>[k*(.202+.091*(z-front)/(back-front)+d),y,z]
    b.sheet(brass,[[[k*.189,.527,front],[k*.189,.882,front]],[[k*.208,.52,front],[k*.208,.889,front]],
      [[k*.219,.519,-1.138],[k*.219,.893,-1.138]]])
    b.sheet(colour,[-1.139,back].map(z=>[bow(z)[k>0?48:0],panel(z,.514),[k*.313,.514,z],[k*.313,.498,z]]))
    b.bar(panel(-1.138,.515),panel(back,.515),.005,brass)
    hinge(b,panel(-1.138,.894),panel(back,.956))
    for(let j=0;j<9;j++){
      const z=-1.023+.052*j
      vent(b,(u,d,h)=>panel(z+d,.603+.235*u,h),colour)
    }
    latch(b,k*.226,.529,-1.068)
    latch(b,k*.29,.529,-.428)
  }
  const bows=[[-.371,.293,.956,1.124],[-.346,.317,.975,1.133],
    [-.266,.367,1.008,1.147],[-.169,.407,1.048,1.156]]
  b.sheet(colour,bows.map(([z,w,y,h])=>row(44,t=>{
    const u=2*t-1
    return [w*u,y+(h-y)*(1-u**6)**.52,z]
  })))
  b.sheet(colour,[bow(back),row(48,t=>{
    const u=2*t-1
    return [.293*u,.956+.168*(1-u**6)**.52,back]
  })])
  b.sheet(colour,row(36,t=>{
    const u=t*2-1
    return [[u*.407,1.048+.108*(1-u**6)**.52,-.169],[u*.36,.507,-.169]]
  }))
  b.box(0,.761,-.189,.681,.513,.044,colour)
  b.box(0,.497,-.747,.59,.029,.769,black)
  filler(b,-.173,1.143,-.264)
}

// The rear axle doubles as the gearbox. A brace on the passenger's
// side takes the torque and the curved rod underneath ties both ends.
function transaxle(b){
  const at=[0,.35,1.143]
  b.turn(at,axis.x,iron,[[-.208,.034],[-.199,.088],[-.143,.104],[-.137,.121],
    [.072,.121],[.104,.113],[.135,.08],[.212,.034]],42)
  b.turn([-.076,.35,1.143],axis.x,steel,[[-.006,.12],[-.006,.129],[.006,.129],[.006,.12]],40)
  for(const a of arc(12,u=>u))b.turn([-.076,.35+.124*Math.sin(a),1.143+.124*Math.cos(a)],axis.x,
    iron,[[-.012,0],[-.012,.005],[.012,.005],[.012,0]],6)
  b.pipe([[-.349,.322,1.15],[-.211,.209,1.15],[0,.199,1.15],[.211,.209,1.15],[.349,.322,1.15]],.007,iron)
  for(const k of both){
    b.bar([k*.173,.236,1.149],[k*.173,.331,1.149],.007,steel)
    b.bar([-.301,.332,.271],[-.262,.349+k*.069,1.143],.012,iron)
    b.bar([-.262,.349+k*.069,1.143],[-.262,.349,1.143],.014,iron)
    const x=k*.303
    b.pipe(row(92,t=>[x+.029*Math.sin(t*10*pi),.369+.128*t,1.494+.029*Math.cos(t*10*pi)]),.0047,steel,7,96)
    b.bar([x,.369,1.494],[x,.489,1.494],.009,iron)
    for(const y of [.369,.489])b.turn([x,y,1.494],axis.y,iron,[[-.008,.035],[.008,.035],[.008,0]],16)
  }
  b.pipe(row(68,t=>[-.301+.017*Math.cos(t*8*pi),.332+.017*Math.sin(t*8*pi),.27+.12*t]),.004,steel,6,72)
}

export function singerBody(b,group,{driver,colour},wheel){
  singerBonnet(b,colour)
  transaxle(b)
  crank(b,.497,-1.49)
  const side=[[-.371,.295,.956],[-.263,.363,1.008],[-.169,.407,1.048],
    [-.114,.419,1.014],[-.049,.428,.97],[.078,.437,.94],[.351,.45,.938],
    [.476,.453,.945],[.632,.448,.973],[.744,.417,1.009],[.809,.351,1.029],[.831,.244,1.031]]
  hull(b,side,colour,piping,.516)
  for(const k of both){
    const x=.534*k
    const front=wing(b,x,.099,[[-1.527,.786],[-1.394,.771],[-1.119,.819],[-.969,.788],
      [-.824,.699],[-.739,.571],[-.667,.382],[-.616,.324],[-.541,.322]],colour,piping)
    const rear=wing(b,x,.102,[[.538,.322],[.607,.341],[.692,.495],[.809,.666],[.945,.751],
      [1.11,.808],[1.245,.797],[1.417,.728],[1.556,.562]],colour,piping)
    brace(b,[k*.302,.454,-1.101],front[14])
    brace(b,[k*.302,.487,.965],rear[30])
    board(b,k*.528,.215,.313,-.56,.556,silver)
    b.sheet(colour,[[[k*.378,.312,-.606],[k*.304,.515,-.606]],[[k*.398,.312,.565],[k*.374,.515,.565]]])
    b.bar([k*.379,.339,-.604],[k*.399,.339,.565],.003,piping)
    b.pipe([[k*.303,.483,-1.514],[k*.317,.491,-1.039],[k*.338,.507,-.638],
      [k*.379,.525,-.289],[k*.389,.517,.398],[k*.384,.51,.726]],.009,colour)
    b.bar([k*.31,.444,-1.472],[k*.118,.453,-1.465],.012,iron)
    b.bar([k*.168,.445,1.513],[k*.288,.479,1.461],.013,iron)
    b.sheet(colour,[[[k*.357,.518,.793],[k*.361,.866,.796]],
      [[k*.356,.522,1.459],[k*.365,.742,1.46]]])
    const lid=[[k*.365,.872,.805],[k*.373,.841,.866],[k*.372,.744,1.464],[k*.358,.736,1.482]]
    b.pipe(lid,.005,piping)
    b.sheet(colour,lid.map(([x,y,z])=>[[x,y-.018,z],[x,y,z],[0,y+.007,z]]))
    for(const z of [.921,1.357]){
      const h=.838-(z-.87)*.169
      b.turn([k*.364,h,z],axis.z,brass,[[-.025,0],[-.025,.007],[.022,.007],[.023,0]],16)
      for(const j of both)screw(b,[k*.358,h+.002,z+.033*j],axis.y)
    }
  }
  b.box(0,.63,1.462,.721,.228,.034,colour)
  b.bar([-.36,.747,1.479],[.36,.747,1.479],.0045,piping)
  b.box(0,.511,1.123,.717,.032,.69,black)
  b.turn([0,.705,1.486],axis.z,brass,[[0,.019],[.006,.019],[.007,.016],[.007,0]])
  b.box(0,.705,1.495,.003,.015,.004,tar)
  door(b,-1,side[4],side[6],colour,piping)
  // Fifth Sankey wheel clamped to the off-side rail, leaving the
  // passenger's door and the lid over the rear deck unobstructed.
  const spare=wheel.clone()
  spare.position.set(.532,.684,.218)
  spare.rotation.x=.21
  group.add(spare)
  b.turn([.419,.684,.218],axis.x,iron,[[0,.054],[.012,.054],[.012,.036],[.112,.036]])
  for(const k of both)b.bar([.371,.52,.218+k*.165],[.492,.684,.218],.012,iron)
  lamps(b,.319,.672,-1.28,.896,[.299,.485,-1.18])
  tailLight(b,-.309,.622,1.496)
  seat(b,driver,.358,'#532c22',8,.028)
  hood(b,.455,1.004,.395,.649,.025)
  screen(b,.414,1.166,-.15,.224,.213)
  levers(b,-.017,.53,-.046)
  horn(b,[.424,1.045,-.253],[[.426,1.047,-.164],[.438,1.066,-.084],[.451,1.066,-.04]])
  return dash(group,b,.405,1.155,-.136,driver)
}
