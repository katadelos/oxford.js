import {both,row,arc,axis,pi,brass,gold,patina,steel,iron,tar,hide,oak} from './bullnoseMetal.js'
import {paint} from './motorGear.js'
import {twoSeater,wing,brace,board,vent,crank,lamps,filler,hood,seat,screen,dash,horn,levers,screw,tailLight} from './lightFittings.js'
import {humberBody,singerBody} from './lightCyclecars.js'
import {mph,kmh} from './transmission.js'

// Local agencies establish makes only. Numbers, paint schemes, trim
// and unrecorded fittings are choices for individual passing cars.
const scarlet='#ae2119',wine='#701e22',berry='#953533',black='#16171d',hornbeam='#e5d4b6'
const buff='#e1cd9b',green='#183e38'
paint(scarlet,wine,berry,black,buff,green)

// Hupmobile 20 runabout. 86 by 56 inches (Auta5P 23976). The profile,
// tipped front wings, double screen, external gas generator and colour
// follow Hagerty Marketplace 6kwGKtTS98kzDZQc3J5zFw photo 2 (1910).
export const hupmobile={
  // Auta5P 23976, two speeds and 70 km/h. Axle estimated.
  drive:{cylinders:4,top:70*kmh,gears:[10.8,4],reverse:14},
  make:'Hupmobile Model 20',
  wheelbase:2.184,track:1.422,radius:.356,width:1.68,length:3.13,frame:.53,
  colour:scarlet,spokes:12,tyre:hornbeam,number:'BW 398',driver:[.242,.842,.489],
  tube:.368,front:[.349,-1.483],rear:[.44,1.51],
  build(){return twoSeater(this,hupBody)}
}

// The Motor, 11 March 1913, pp.247–8 (side photograph, chassis details,
// 650 x 65 tyres). Axle dimensions Auta5P 27945. Buff inferred from tone.
export const humberette={
  // The Cyclecar, 27 Nov 1912, Humberette table. Speed Auta5P 27945.
  drive:{cylinders:2,top:60*kmh,gears:[13.5,8.1,4.5],reverse:18},
  make:'Humber Humberette',
  wheelbase:2.261,track:1.067,radius:.325,width:1.28,length:3.12,frame:.481,
  colour:iron,body:buff,wire:true,springs:false,number:'BW 712',driver:[.202,.718,.455],
  tube:.34,front:[.361,-1.275],rear:[.436,1.546],
  build(){return twoSeater(this,humberBody)}
}

// The Motor, same issue p.249. Sankey detachable wheels, 700 x 80,
// 7 ft 6 in by 3 ft 6 in, low seat, wells sunk forward of squab.
// The dark finish and screen follow the car pictured passing the trap.
export const singer={
  // The Motor p.249 gives the three overall reductions in the
  // back axle. Road speed estimated from the later 1096 cc Ten.
  drive:{cylinders:4,top:45*mph,gears:[10.5,6.46,4.65],reverse:14},
  make:'Singer Ten',
  wheelbase:2.286,track:1.067,radius:.35,width:1.29,length:3.24,frame:.495,
  colour:green,spokes:10,tyre:'#d4caba',number:'FC 583',driver:[.209,.715,.454],
  tube:.228,front:[.365,-1.524],rear:[.443,1.594],
  build(){return twoSeater(this,singerBody)}
}

// De Dion-Bouton 8 CV Type K1, 1902. Short 1.65 m chassis. Alligator
// bonnet and separate low cooling coil (Artcurial sale 1957 lot 206).
// Musée Photo Automobile, De Dion-Bouton type K1 de 1902 front oblique
// for lamps, ironwork, louvers, rails and tufting. Here a two-seater,
// omitting the museum car's rear tonneau. Track and rear deck estimated.
export const deDion={
  // Guide Automobiles Anciennes, K1 no.536. Take the preserved
  // car's 1903 Type S three-speed gear and approximate 30 km/h.
  drive:{cylinders:1,top:30*kmh,gears:[16,10.8,7.5],reverse:19},
  make:'De Dion-Bouton Type K1',
  wheelbase:1.65,track:1.19,radius:.366,width:1.44,length:2.54,frame:.603,
  colour:wine,spokes:12,tyre:'#cbb38a',number:'A 162',driver:[.227,.955,.617],
  tube:.451,front:[.53,-1.213],rear:[.53,1.244],
  build(){return twoSeater(this,dionBody)}
}

// A brass script on the diagonal of the Hupmobile radiator. Thin
// joining strokes share the rake of the nameplate and its underline.
function hupScript(b){
  const contours=[
    [[-.067,.9],[.029,1.03],[.116,.962],[.089,.58],[0,0]],[[.015,.45],[.267,.542],[.484,.542]],
    [[.618,1.06],[.486,.647],[.393,.054],[.44,0],[.68,.14]],
    [[0,.55],[0,.09],[.08,0],[.21,.06],[.38,.52],[.34,0],[.46,.14]],
    [[0,.58],[-.04,-.26]],[[0,.34],[.15,.55],[.33,.47],[.29,.16],[.16,0],[0,.05]],
    [[0,0],[0,.51],[0,.02],[.23,.51],[.26,.46],[.24,0],[.46,.5],[.54,.51],[.55,.06],[.64,.08]],
    [[.32,.39],[.18,.54],[.025,.41],[0,.13],[.1,.01],[.26,.05],[.32,.39],[.46,.45]],
    [[.08,1],[0,.1],[.1,0],[.29,.11],[.35,.43],[.22,.53],[0,.38]],
    [[.04,.49],[0,.05],[.08,0],[.18,.09]],[[.04,.71],[.06,.71]],
    [[0,.43],[.19,.87],[.15,1.03],[.06,.93],[0,.32],[0,.05],[.14,0],[.23,.07]],
    [[0,.21],[.24,.39],[.21,.52],[.08,.47],[0,.21],[.025,.04],[.16,0],[.35,.14]]
  ]
  const starts=[0,0,0,.72,1.21,1.21,1.61,2.22,2.72,3.16,3.16,3.36,3.65]
  const at=(u,v)=>[(2-u-.17*v)*.073,.613+.035*u+.072*v,-1.281]
  contours.forEach((curve,i)=>b.pipe(curve.map(([u,v])=>at(u+starts[i],v)),.0031,gold,7))
  b.bar(at(-.08,-.13),at(4.06,-.13),.0026,brass)
  for(const x of [.06,1.94,3.72]){
    const [u,v]=at(x,-.13)
    b.bar([u,v,-1.267],[u,v,-1.281],.003,patina)
  }
}

function hupBonnet(b){
  const curve=(u,z,d=0)=>{
    const t=(z+1.23)/.948
    return [(.251+.055*t+d)*u,.844+.018*t+(.146+.024*t+d)*(1-u*u),z]
  }
  const crown=(z,d=0)=>row(44,t=>curve(t*2-1,z,d))
  b.sheet(scarlet,[-1.182,-1.163,-.946,-.425,-.299,-.28].map(z=>crown(z)))
  b.sheet(brass,[-1.274,-1.264,-1.201,-1.177].map(z=>crown(z,.006)))
  b.pipe(crown(-1.181,.007),.004,gold,8,56)
  b.pipe(crown(-.289,.003),.004,black,8,56)
  b.sheet(brass,[crown(-1.274,.006),row(44,t=>[.488*(t-.5),.82,-1.274])])
  b.box(0,.690,-1.224,.497,.32,.087,tar)
  for(let i=0;i<50;i++){
    const y=.548+i*.0065,w=Math.min(.236,.226+(i-40)*-.007)
    b.bar([-w,y,-1.269],[w,y,-1.269],.0014,i%5?'#383531':'#696356',5)
  }
  for(let j=-10;j<=10;j++)b.bar([j*.021,.541,-1.27],[j*.021,.851,-1.27],.0009,iron,5)
  for(const k of both){
    b.box(k*.247,.685,-1.221,.021,.319,.108,brass)
    const line=[[k*.208,.866,-1.276],[k*.236,.838,-1.276],[k*.237,.559,-1.276],
      [k*.211,.541,-1.276],[0,.541,-1.276]]
    for(let i=1;i<line.length;i++)b.bar(line[i-1],line[i],.0047,gold)
    b.sheet(scarlet,[-1.177,-.28].map(z=>{
      const [x,y]=curve(k,z)
      return [[x,y,z],[x,.535,z],[k*.36,.535,z],[k*.36,.517,z]]
    }))
    b.bar(curve(k,-1.177),curve(k,-.28),.005,black)
    b.bar([k*.354,.543,-1.177],[k*.354,.543,-.28],.003,black)
    for(const z of [-1.139,-.333]){
      const [x]=curve(k,z)
      b.bar([x,.547,z],[x,.716,z],.004,patina)
      b.bar([x,.568,z-.024],[x,.568,z+.024],.006,brass)
      for(const y of [.554,.706])b.ball([x,y,z],.008,gold)
    }
  }
  b.turn([0,.54,-1.255],axis.z,brass,[[-.027,.048],[.001,.049],[.058,.045]])
  b.box(0,.533,-1.231,.487,.037,.087,brass)
  b.bar([-.22,.867,-1.276],[.22,.867,-1.276],.004,gold)
  for(const k of both){
    b.bar([k*.218,.864,-1.275],[k*.254,.832,-1.275],.0035,gold)
    for(const y of [.553,.821])screw(b,[k*.247,y,-1.275],[0,0,-1])
  }
  for(let i=0;i<21;i++){
    const z=-1.163+.041*i
    b.bar(curve(0,z),curve(0,z+.036),.0045,i%2?black:scarlet)
  }
  filler(b,0,.998,-1.223)
  hupScript(b)
}

// Transverse brass petrol drum behind the seat. The two saddles stand
// proud of the slatted platform. Straps pass right under the barrel.
function drum(b){
  const at=[0,.774,1.084]
  b.turn(at,axis.x,brass,[[-.414,0],[-.414,.143],[-.412,.156],[-.399,.166],
    [.399,.166],[.412,.156],[.414,.143],[.414,0]],52)
  for(const k of both){
    b.ring([k*.402,.774,1.084],axis.x,.163,.005,gold,52)
    b.ring([k*.414,.774,1.084],axis.x,.14,.003,patina,52)
    const x=k*.283
    b.box(x,.601,1.084,.058,.054,.36,black)
    for(const z of [.943,1.225]){
      b.bar([x,.584,z],[x,.686,z],.012,iron)
      b.turn([x,.574,z],axis.y,steel,[[0,.019],[.019,.019],[.02,0]],6)
    }
    b.turn([x,.774,1.084],axis.x,black,[[-.018,.165],[-.018,.17],[.018,.17],[.018,.165]],48)
    for(const s of both)b.ring([x+.016*s,.774,1.084],axis.x,.17,.002,patina,48)
  }
  filler(b,-.087,.941,1.084)
  b.pipe([[-.38,.639,1.11],[-.394,.571,1.04],[-.328,.462,.927],[-.31,.42,-.3]],.005,patina)
}

function hupBody(b,group,{driver}){
  hupBonnet(b)
  crank(b,.512,-1.418)
  b.box(0,.548,.589,.94,.052,1.745,scarlet)
  b.box(0,.653,.413,.952,.158,.496,scarlet)
  b.box(0,.795,.757,.974,.457,.091,scarlet)
  b.box(0,.779,-.278,.929,.46,.042,oak)
  b.box(0,1.065,-.279,.929,.119,.044,oak)
  for(let j=-8;j<=8;j++){
    b.box(.054*j,.576,-.065,.047,.006,.405,tar)
    b.box(.054*j,.579,1.133,.049,.009,.638,oak)
  }
  for(const k of both){
    const x=.707*k
    const front=wing(b,x,.121,[[-1.544,.895],[-1.422,.883],[-1.177,.908],[-.959,.889],
      [-.745,.772],[-.434,.565],[-.115,.389],[-.056,.372]],black,scarlet,.173)
    const rear=wing(b,x,.117,[[.284,.37],[.405,.497],[.637,.765],[.848,.866],[1.149,.875],[1.459,.859]],black,scarlet)
    brace(b,[k*.401,.508,-1.077],front[19])
    brace(b,[k*.41,.512,1.05],rear[38])
    board(b,x,.242,.36,-.064,.298,steel)
    b.box(k*.471,.551,.589,.011,.021,1.745,black)
    b.pipe([[k*.477,.77,.182],[k*.477,.604,.183],[k*.477,.596,.55],[k*.477,.708,.66]],.004,black)
    b.bar([k*.456,.724,.203],[k*.456,.724,.651],.006,brass)
    b.slab(scarlet,[[k*.47,.64,.333],[k*.47,.865,.344],[k*.47,1.018,.677],
      [k*.47,1.025,.759],[k*.47,.638,.748]],[k*.012,0,0])
    b.pipe([[k*.481,.865,.344],[k*.481,1.018,.677],[k*.481,1.025,.759]],.0054,black)
    b.pipe([[k*.474,.72,.408],[k*.485,.913,.408],[k*.484,1.006,.41]],.009,iron)
    b.pipe([[k*.461,.774,.65],[k*.469,.807,.483],[k*.469,.862,.38],[k*.468,.878,.278]],.009,iron)
    b.bar([k*.454,.776,.288],[k*.469,.876,.281],.007,iron)
    b.turn([k*.473,.879,.33],axis.z,hide,[[-.075,0],[-.074,.019],[-.062,.022],[.11,.021],[.12,0]])
    for(const x of [.187,.409])b.bar([k*x,1.008,-.296],[k*x,1.118,-.296],.005,brass)
    b.bar([k*.41,1.118,-.296],[0,1.118,-.296],.005,brass)
    b.bar([k*.44,.982,-.299],[k*.44,1.076,-.299],.005,brass)
    b.bar([k*.397,.445,1.398],[k*.463,.546,1.353],.012,iron)
    b.box(k*.415,.504,-1.285,.042,.059,.287,scarlet)
  }
  lamps(b,.369,.815,-1.364,1.024,[.392,.556,-1.227])
  lamps(b,.518,.896,-.31,.689,[.447,.799,-.264],false)
  // Carbide canister with water tap and copper feed line to the forks.
  const gen=[.51,.57,-.063]
  b.turn(gen,axis.y,brass,[[0,0],[0,.081],[.008,.086],[.021,.082],[.115,.082],
    [.128,.087],[.152,.087],[.163,.075],[.253,.075],[.255,.079],[.263,.079],[.267,0]],32)
  b.turn([.51,.836,-.063],axis.y,patina,[[0,.017],[.01,.017],[.014,.006],[.028,.006]],12)
  b.bar([.486,.862,-.063],[.534,.862,-.063],.004,gold)
  b.pipe([[.531,.83,-.071],[.537,.825,-.19],[.49,.532,-.352],[.383,.541,-1.335],[.369,.698,-1.34]],.005,patina)
  b.pipe([[.383,.541,-1.335],[0,.548,-1.343],[-.375,.541,-1.335],[-.369,.698,-1.34]],.005,patina)
  seat(b,driver,.302,'#10151b',7)
  hood(b,.51,1.046,.478,.539,.174)
  horn(b,[.518,.805,-.265],[[.578,.647,-.165],[.578,.574,.141],[.559,.636,.254],[.544,.866,.25]])
  screen(b,.455,1.132,-.276,.466,0,true)
  levers(b,-.019,.578,.007)
  drum(b)
  tailLight(b,-.42,.615,1.429)
  return dash(group,b,.463,1.128,-.245,driver,'#96431c')
}

// The raised brass shoulder sweeps from the capot down around the
// sloping nose. Each band is bent on the same section as the red side.
function alligator(b){
  const stations=[[-1.145,.666,.173],[-1.109,.699,.166],[-1.029,.942,.173],
    [-.995,1.008,.179],[-.946,1.042,.182],[-.864,1.069,.189],[-.214,1.095,.216]]
  for(const k of both){
    const sections=stations.map(([z,y,w])=>[
      [0,y+.015,z],[k*(w-.043),y+.011,z],[k*w,y,z],[k*(w+.019),y-.005,z],
      [k*(w+.045),y-.026,z],[k*(w+.055),y-.064,z],[k*(w+.062),.664,z],
      [k*(w+.067),.652,z],[k*(w+.089),.644,z],[k*(w+.089),.623,z]])
    b.sheet(wine,sections.map(r=>r.slice(0,3)))
    b.sheet(brass,sections.map(r=>r.slice(2,6)))
    b.sheet(wine,sections.map(r=>r.slice(5)))
    b.pipe(sections.map(r=>r[2]),.0032,gold)
    b.pipe(sections.map(r=>r[5]),.0027,gold)
    b.pipe(sections.map(r=>r[8]),.004,berry)
    for(let j=0;j<7;j++){
      const z=-.851+.089*j
      vent(b,(u,d,h)=>{
        const v=.687+.278*u
        return [k*(.25+.041*(z+.86)-.021*(v-.687)+h),v,z+d]
      },berry)
    }
    for(let j=0;j<6;j++){
      const z=-.881+.097*j
      vent(b,(u,d,h)=>{
        const x=.126*u
        return [k*x,1.084+.041*(z+.864)-.047*x+h,z+d]
      },berry)
    }
    b.bar([k*.286,.651,-.836],[k*.317,.651,-.249],.004,brass)
    for(const z of [-.858,-.234]){
      const x=.289+.035*(z+.858)
      b.turn([k*x,.642,z],axis.z,brass,[[-.023,0],[-.023,.009],[.022,.009],[.022,0]],10)
      b.bar([k*x,.643,z],[k*(x+.027),.602,z],.005,patina)
    }
  }
  b.box(0,.644,-1.129,.515,.044,.045,wine)
  const point=(x,y,d)=>[x,y,-1.099+.319*(y-.7)-d]
  const panel=[point(-.151,.695,.017),point(.151,.695,.017),point(.124,.953,.017),point(-.124,.953,.017)]
  b.slab(berry,panel,[0,0,.047])
  for(let j=0;j<5;j++)vent(b,(u,d,h)=>point((u-.5)*(.25-.011*j),.727+.047*j-d,.018+h),wine)
  for(const [x,y,z] of panel)screw(b,[x*.93,y+.005,z-.005],[0,0,-1])
  // Serpentine cooling tube and fins hang well below the engine tray.
  // Leave the crank and the port and starboard spring ends in the clear.
  b.box(0,.321,-1.081,.467,.191,.051,tar)
  for(let j=0;j<8;j++){
    const y=.237+.024*j,k=j%2?1:-1
    b.bar([-.215,y,-1.109],[.215,y,-1.109],.0078,patina)
    if(j<7)b.pipe(row(12,t=>[k*(.215+.012*Math.sin(t*pi)),y+.012*(1-Math.cos(t*pi)),-1.109]),.008,patina)
  }
  for(let j=-31;j<=31;j++)b.box(j*.0069,.322,-1.112,.0018,.194,.023,'#39312b')
  for(const k of both){
    b.box(k*.239,.328,-1.104,.021,.216,.062,iron)
    b.bar([k*.24,.422,-1.102],[k*.32,.561,-1.104],.013,iron)
    b.pipe([[k*.24,.323,-1.108],[k*.246,.32,-.943],[k*.21,.386,-.625],[k*.21,.61,-.575]],.016,patina)
  }
}

function dionBody(b,group,{driver}){
  alligator(b)
  // The horizontal wood dash sits just above the bonnet and carries a
  // small brass manifold with two screened drip feeds instead of a dial.
  b.box(0,.646,-.697,.782,.056,1.013,black)
  b.box(0,.86,-.193,.883,.503,.059,oak)
  b.box(0,1.096,-.193,.906,.107,.071,wine)
  b.bar([-.466,1.151,-.192],[.466,1.151,-.192],.008,brass)
  b.box(0,.643,.429,.894,.078,1.238,wine)
  for(let j=-9;j<=9;j++)b.box(.045*j,.685,.047,.039,.009,.452,'#4e3323')
  b.box(0,.747,.664,.904,.155,.773,black)
  b.box(0,.799,.625,.912,.131,.649,wine)
  b.box(0,.775,1.026,.814,.258,.067,wine)
  // Coach lock and brass-edged hinges on the little under-seat locker.
  b.box(0,.779,1.061,.792,.217,.014,black)
  b.box(0,.779,1.069,.775,.202,.008,wine)
  b.turn([0,.821,1.075],axis.z,patina,[[0,.019],[.003,.019],[.004,.015],[.005,0]])
  b.box(0,.818,1.081,.004,.012,.003,tar)
  b.ball([0,.823,1.081],.004,tar)
  for(const k of both){
    b.bar([k*.27,.676,1.073],[k*.36,.676,1.073],.006,brass)
    for(const x of [.285,.345])screw(b,[k*x,.69,1.073])
    b.bar([k*.37,.697,1.073],[k*.37,.86,1.073],.0018,patina)
    for(const y of [.697,.86])b.bar([0,y,1.073],[k*.37,y,1.073],.0018,patina)
  }
  b.box(0,.636,1.129,.866,.058,.186,black)
  for(const k of both){
    const x=k*.6
    // The straight table ahead of the wheel turns down behind it in
    // one tight arc. The front tip is held on a single bent-iron stalk.
    const front=wing(b,x,.115,[[-1.235,.856],[-1.06,.861],[-.788,.866],
      [-.615,.836],[-.468,.709],[-.392,.552],[-.365,.389]],black)
    const rear=wing(b,x,.115,[[.387,.456],[.479,.617],[.632,.755],[.813,.817],
      [.955,.809],[1.121,.741],[1.249,.564]],black)
    brace(b,[k*.333,.582,-1.072],front[10])
    brace(b,[k*.388,.636,-.487],front[31])
    brace(b,[k*.378,.657,.603],rear[19])
    brace(b,[k*.379,.635,1.118],rear[43])
    const step=k*.564
    board(b,step,.211,.392,-.211,.219,brass)
    b.bar([k*.34,.609,.111],[step,.374,.072],.015,iron)
    b.slab(wine,[[k*.438,.637,.219],[k*.454,.794,.279],[k*.461,.804,.971],
      [k*.421,.624,1.031]],[k*.018,0,0])
    b.pipe([[k*.465,.65,.262],[k*.474,.784,.288],[k*.48,.792,.914],[k*.464,.659,.93],
      [k*.465,.65,.262]],.003,patina)
    // Brass-bound upholstered scroll arms and coach lights.
    const arm=[[k*.489,.922,.29],[k*.492,1.02,.343],[k*.496,1.086,.396],
      [k*.497,1.114,.478],[k*.497,1.12,.624],[k*.481,1.17,.792],
      [k*.41,1.221,.887],[k*.307,1.24,.912],[0,1.244,.912]]
    b.sheet(wine,arm.map(([x,y,z])=>[[x,y,z],[x*.987,.931,z],[x*.962,.869,z],[x*.943,.827,z]]))
    b.pipe(arm,.011,brass,10,38)
    b.pipe(arm.map(([x,y,z])=>[x*.962,y+.017,z]),.019,hide,10,44)
    b.pipe(arm.map(([x,y,z])=>[x*.965,.874,z]),.006,black,8,34)
    b.bar([k*.449,.998,-.212],[k*.449,1.17,-.212],.007,brass)
    b.ball([k*.449,1.179,-.212],.011,brass)
    b.turn([k*.337,1.079,-.226],[0,0,-1],brass,[[0,.044],[.009,.044],[.019,.037],[.023,.021],[.023,0]])
    b.pipe([[k*.401,.99,-.193],[k*.425,.992,-.26],[k*.449,1.008,-.35],[k*.449,1.023,-.38]],.008,brass)
    b.bar([k*.35,.822,.901],[k*.35,.647,1.159],.008,steel)
    b.turn([k*.028,1.086,-.126],axis.y,brass,[[-.064,.018],[-.048,.018],[-.043,.013],
      [.032,.013],[.034,.018],[.04,.018],[.04,.007],[.054,.007],[.055,0]],16)
    b.pipe([[k*.028,1.041,-.125],[k*.034,.97,-.124],[k*.095,.912,-.131],[k*.099,.883,-.181]],.0046,patina)
  }
  crank(b,.438,-1.136)
  lamps(b,.449,1.073,-.383,.787,[.41,.981,-.209],false)
  seat(b,driver,.312,'#492721',9,.022)
  // The top roll is pinched into the line of small brass buttons.
  b.sheet('#46231b',row(108,t=>arc(18,a=>{
    const u=t*2-1,r=.062-.009*Math.cos(44*pi*t)
    return [.429*u,1.243+r*Math.sin(a)-.047*u**6,.844+r*Math.cos(a)-.031*u**6]
  })),true)
  for(let i=-10;i<=10;i++)b.ball([i*.039,1.241-.047*(i/11)**6,.791-.031*(i/11)**6],.005,patina,9)
  b.bar([.419,.644,.158],[.514,.668,.165],.014,steel)
  levers(b,.508,.672,.164,1)
  tailLight(b,-.348,.723,1.188)
  // The column passes over the timber dash on a brass bearing.
  b.box(.227,1.155,-.186,.112,.037,.044,wine)
  b.turn([.227,1.148,-.167],[0,.62,.785],brass,[[-.024,.039],[.016,.039],[.024,.035],[.025,.023]])
  dash(group,b,.432,1.144,-.16,driver,oak,false)
}
