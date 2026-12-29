import {building} from '../../architecture/building.js'
import {run,face,pi,sides,pitch,gradedSill,groundLevel} from '../../architecture/range.js'
import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {projection} from '../../architecture/masonry/facetedBay.js'
import {masonryFaces} from '../../architecture/mitredRange.js'
import {prism} from '../../architecture/geometry/solids.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {loft,samples,revolve,sweep} from '../../architecture/geometry/surfaces.js'
import {archBand} from '../../architecture/geometry/stock.js'
import {bracket,castLeaf,cresting,scroll} from '../../architecture/craft/wrought.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {plot,range,shoulders,coping,bullseye,bow} from './queenFabric.js'
import {bath,buff,metal,oak,slate,cream,brass,red,ink,pine,wine,band,drip,crown,shop,sash,doorstep,service} from './queenJoinery.js'

const lane=[253,363],dairy=[249.27,363.85],cinema=[244.45,364.95],boots=[240.7,365.8],west=[220.8,370.2]
const plate='OHC POX0137616, c.1911, Electra staff and adjoining shops.'
const plaster=material('render','#eadfc8'),stone=material('ashlar','#cdb999')
const enamel=material('paint','#303a34'),bronze=material('brass','#84683d')
// The strings are pin lights. Let the two pendants and one fitting
// per bank inside the vestibule carry the spill onto the stonework.
const bulb={pendant:'#ffebbd'},lamp={gas:'#ffebbd'}

// Both neighbouring shops are visible on the staff plate. The Maypole
// sash turns back above the splay. At right the shoe window starts
// nearly at floor level with the name repeated below the boots. Roof
// and unphotographed upper rooms inferred.
function maypole(){
  const spec=plot('maypole',lane,dairy,11.686,7.624,3.173,plaster,plate,
    {square:true,gableEnds:[-1],endIds:{'-1':'victoria'}})
  const {front:f,ends}=range(spec,{rooms:1,flues:2,dormers:[[.292,1.767]]})
  shop(f,{id:'dairy',entry:1,name:'MAYPOLE DAIRY CO. LTD.',trade:'dairy',tint:pine,style:'brass',
    top:3.207,depth:.628,splay:.371,door:1.012,stall:.379,lights:1,rows:2})
  cresting(placed(f,0,.162,0,3.188),{width:f.w-.115,height:.347,colour:metal})
  bow(f,'parlour',2.587,3.668,[[4.684,1.698]],{x:-.485,projection:.482,rows:4,
    trim:cream,frontWidth:1.815,lights:2,surround:plaster})
  band(f,5.911,bath,drip)
  // An enamelled price board at the splay, clear of the stock behind
  // the main plate. Price and the repeated trade name from the photo.
  f.box(-.532,1.967,-.012,1.332,.228,.008,enamel)
  f.box(-.532,1.669,-.012,.59,.367,.008,enamel)
  for(const k of sides){
    const u=-.532+k*.26
    f.cyl(u,2.015,-.014,.003,.003,.406,brass,6)
    for(const y of [1.834,2.062])f.cyl(u,y,-.008,.006,.006,.019,brass,8,0,pi/2)
  }
  f.sign('MAYPOLE TEA',-.532,1.967,-.005,1.326,.222,pine,cream,0,{font:'roman'})
  f.sign('1/4',-.532,1.669,-.005,.584,.361,pine,cream)
  // 25 June 1914, Victoria Place, OHC POX0106186–90. The broad
  // workshop lights and gridded upper casements are local analogues.
  // Their exact position on this side of the passage is uncertain.
  const g=ends[-1]
  service(g,-2.88,'delivery')
  sash(g,'workroom',-.631,1.543,2.493,1.422,5,3,{kind:'fixed'})
  sash(g,'side-light',1.602,1.546,1.637,1.416,3,3,{kind:'fixed'})
  sash(g,'stair',-3.466,4.037,.789,1.606,2,4,{kind:'casement'})
  sash(g,'lane-room',1.768,4.837,1.046,1.732,2,4,{kind:'casement'})
  for(const y of [.755,2.284])band(g,y,oak,drip,4.629,.28)
  sash(g,'loft',-.448,8.189,.825,1.354,2,3,{kind:'casement'})
  for(const z of [0,-spec.depth])gutter(face(f,0,z,z?pi:0),{path:[[-f.w/2,7.533,.04],[f.w/2,7.533,.04]]})
  const x=1.566
  downpipe(f,{head:false,radius:.047,path:[[x,7.493,.135],[x,7.154,.135],[x,7.027,.084],
    [x,3.642,.084],[x,3.501,.176]]})
}

function freeman(){
  const spec=plot('freeman',cinema,boots,10.978,9.375,2.117,plaster,plate,
    {leftBoundary:[247.3855,377.8127],rightBoundary:[243.4976,378.453]})
  const {front:f}=range(spec,{rooms:1,flues:3,hand:-1})
  shop(f,{id:'boots',trade:'boots',tint:ink,name:'FREEMAN HARDY & WILLIS',top:4.132,entry:1,door:1.152,
    depth:.613,style:'brass',lights:1,rows:3,stall:.32,splay:.253})
  f.sign('FREEMAN HARDY & WILLIS',-.729,.204,.041,1.939,.172,cream,ink)
  // Terminate the metal ventilator strip against the door jamb.
  f.box(-.59,3.31,.021,2.326,.025,.055,bronze)
  f.box(-.59,3.132,.021,2.326,.022,.055,bronze)
  for(let j=-9;j<=2;j++){
    const u=j*.176
    for(const k of sides)f.beam(u,3.132,.037,u+k*.088,3.26,.037,.012,bronze)
    f.box(u,3.282,.037,.008,.06,.013,bronze)
  }
  sash(f,'curtained',-.031,5.517,2.095,1.869,2,4)
  for(const k of sides)sash(f,'attic-'+k,k*.825,7.992,.97,1.498,2,4)
  band(f,6.622,bath,drip)
  band(f,9.138,bath,crown)
  coping(f,9.375,plaster,.625)
}

function notices(f,x){
  const g=retain(f,'programme')
  const foot=groundLevel(f,x,.421)+.012
  const h=foot+1.064
  g.box(x,foot+.532,.369,.646,1.064,.083,enamel)
  g.cyl(x,h,.369,.321,.321,.082,enamel,40,0,pi/2)
  archBand(g,x,h,.416,.288,.282,.031,bronze)
  g.sign('PROGRAMME',x,h+.083,.416,.483,.116,ink,cream)
  for(let i=0;i<8;i++){
    const y=foot+.102+i*.125
    g.box(x,y,.417,.552,.098,.012,i%2?cream:'#d3b892')
    for(const k of sides)g.cyl(x+.256*k,y,.424,.005,.005,.008,brass,6,0,pi/2)
  }
  for(const k of sides){
    const p=x+k*.302
    g.box(p,foot+.539,.418,.032,1.077,.028,bronze)
    g.beam(p,foot+.858,.345,p,foot,.12,.031,oak)
  }
  f.obstacle(x,.302,.669,.407)
}

function festoon(f,x,y,length,z){
  const n=Math.ceil(length/.126)
  f.box(x,y-length/2,z/2,.061,length,z,bath)
  for(let j=0;j<n;j++){
    const v=y-j*length/n,d=1-.58*j/n
    for(const k of sides)castLeaf(f,{x,y:v,z,length:d*.233,width:d*.122,
      angle:k*(2.422+j*.047),colour:bath})
    f.ball(x,v-.035,z+.009,d*.046,d*.061,d*.039,buff)
  }
  f.ball(x,y-length,z,.036,.068,.033,bath)
}
function pendant(f,x){
  const g=retain(f,'pendant')
  bracket(placed(f,x,.202,-pi/2,5.693),{height:.673,width:.742,colour:metal})
  const z=.864
  g.cyl(x,5.848,z,.018,.018,1.051,metal,12)
  for(const y of [5.429,5.748,6.208])g.cyl(x,y,z,.038,.038,.039,bronze,14)
  revolve(g,bronze,[[4.921,.082],[4.947,.116],[4.969,.114],[4.976,.094],[5.135,.075],[5.187,.149],
    [5.211,.154],[5.223,.13],[5.311,.041],[5.376,.035]],{x,z,steps:18,caps:true,creases:[1,3,4,6,7]})
  g.ball(x,4.84,z,.087,.111,.087,lamp)
  for(const k of sides)scroll(f,{x:x+k*.119,y:5.51,z,radius:.099,start:k>0?pi:0,hand:k,
    width:.016,depth:.02,to:[x,5.295,z],colour:bronze})
}

// Read from the 347 px cinema width on POX0137616. The outer piers
// carry long floral drops. The short impost returns inside the opening
// before the arch springs. Keep a flat soffit between the two quadrants.
function cinemaFront(f){
  const w=f.w,r=1.791,flat=1.209
  shoulders(f,0,2.604,r,.548,3.293,.145,.391,plaster,flat)
  const g=retain(f,'electra-order')
  const haunch=samples(24,t=>[flat+(r-flat)*Math.cos(t*pi/2),2.604+.548*Math.sin(t*pi/2),.145])
  sweep(f,bath,[...haunch.map(([x,y,z])=>[-x,y,z]),...haunch.reverse()],
    [[0,-.039],[0,.019],[-.013,.029],[-.032,.029],[-.039,.021],[-.049,.021],
      [-.055,.03],[-.068,.028],[-.074,.021],[-.074,-.039]],{up:[0,0,1],closed:true,caps:true})
  for(const k of sides){
    const p=k*(r+w/2)/2
    g.box(p,1.638,.043,w/2-r,3.399,.178,plaster)
    g.box(p,.301,.094,w/2-r,.789,.194,bath)
    band(f,.658,buff,drip,w/2-r,p,.132)
    band(f,2.498,bath,drip,.283,k*r,.143)
    festoon(f,k*2.209,3.227,1.418,.154)
    notices(f,k*1.991)
    for(const [y,h,d] of [[3.636,.561,.232],[3.953,.094,.317],[4.103,.206,.261]])g.box(p,y,.065,.55,h,d,bath)
    scroll(g,{x:p,y:3.666,z:.229,radius:.154,colour:buff,width:.034,depth:.041})
    for(const s of sides)castLeaf(g,{x:p,y:3.382,z:.204,length:.336,width:.127,angle:s*.502,colour:plaster})
    for(const a of [1.034,1.741]){
      const u=k*a
      g.box(u,3.656,.101,.151,.596,.267,bath)
      for(let j=-2;j<=2;j++)g.box(u+j*.027,3.644,.237,.014,.418,.018,plaster)
      band(f,3.864,bath,drip,.22,u,.16)
    }
    const axis=k*1.661
    for(const a of [1.321,2.035]){
      g.box(k*a,5.417,.039,.11,2.425,.127,bath)
      for(let j=0;j<10;j++)g.ball(k*a,4.361+j*.218,.114,.023,.023,.024,bulb)
    }
    g.box(axis,4.309,.067,.817,.141,.231,bath)
    band(f,4.365,bath,drip,.833,axis,.127)
    festoon(f,k*1.11,5.957,1.053,.064)
    scroll(f,{x:k*.809,y:4.428,z:.105,hand:k,radius:.154,start:.5*pi,width:.032,depth:.047,
      colour:bath,to:[0,4.367,.131]})
    for(let j=0;j<4;j++)castLeaf(f,{x:0,y:4.285,z:.119,length:.369+j*.098,width:.134,
      angle:k*(.432+.302*j),colour:bath})
    pendant(f,axis)
  }
  for(const [y,c] of [[3.274,drip],[3.886,crown],[4.104,drip]])band(f,y,bath,c)
  for(let i=-27;i<=27;i++)g.box(i*.088,3.969,.169,.051,.104,.093,bath)
  for(let i=-9;i<=9;i++){
    const x=i*.178
    const y=2.604+.548*Math.sqrt(1-(Math.max(0,Math.abs(x)-flat)/(r-flat))**2)
    g.cyl(x,y-.02,-.041,.031,.028,.072,bronze,8)
    g.ball(x,y-.089,-.041,.035,.052,.035,bulb)
  }
  f.box(0,3.641,.075,1.922,.459,.188,buff)
  f.sign('THE ELECTRA PALACE',0,3.641,.174,1.803,.309,wine,cream,0,{font:'grotesque'})
  bullseye(f,5.412,.455,bath)
  for(const [radius,d] of [[.646,.012],[.746,.022]]){
    const rim=samples(72,t=>[radius*Math.cos(t*2*pi),5.412+radius*Math.sin(t*2*pi),.012],true)
    sweep(f,bath,rim,[[-d,-.026],[-d,.018],[0,.037],[d,.026],[d,-.022]],{loop:true,closed:true,up:[0,0,1]})
  }
  for(let i=0;i<16;i++){
    const a=i*pi/8,x=.703*Math.cos(a),y=5.412+.703*Math.sin(a)
    g.cyl(x,y,.011,.017,.019,.041,bronze,10,0,pi/2)
    g.ball(x,y,.045,.022,.022,.024,bulb)
  }
  band(f,6.452,bath,crown)
  coping(f,6.794,plaster,.423)
}

// The head of the long auditorium in pembrokeStreet meets this short
// entrance range on the skew. Set out the back wall on that line rather
// than allowing the OS Cinema lettering to suggest a second, square end.
// The photo stops above the oculus. The low pitch, vestibule doors,
// tiles, inner lighting, threshold and ticket window are interpretations.
function electra(){
  const s=run(...dairy,...cinema),w=s.w,r=1.791,soffit=3.293,lobby=2.372,h=6.794
  const corners=[dairy,cinema].map(([x,z])=>{
    const along=(dairy[0]-cinema[0])/w,across=(cinema[1]-dairy[1])/w
    const d=(378.25-z-(x-244.73)*4.99/30.3)/(along+across*4.99/30.3)
    return [x+across*d,z+along*d,d]
  })
  const [l,b]=corners.map(p=>p[2]),outline=[dairy,cinema,...corners.reverse().map(p=>p.slice(0,2))]
  const spec=plot('electra',dairy,cinema,l,h,1.82,plaster,plate+' Homer & Lucas, 1911.')
  const model=building(s,{...spec,width:w,outline})
  const f=model.elevation('front',s,{base:soffit,skin:true})
  f.part('vestibule',{kind:'passage',x:0,y:soffit/2,z:-lobby/2,width:2*r,height:soffit,depth:lobby,clearance:2.604})
  s.footprintPolygon([[-w/2,0],[w/2,0],[w/2,-b],[-w/2,-l]])
  const back=[[-w/2,-lobby-.16],[w/2,-lobby-.16],[w/2,-b],[-w/2,-l]]
  const fill=masonryFaces(s,red)
  for(const {row} of prism(back,-1.42,h))fill(...row.map(p=>p.toArray()))
  s.obstacle(0,-(b+lobby)/2,w,b-lobby)
  s.obstacle(0,-(b+l)/2,.001+Math.hypot(w,l-b),.04,-Math.atan2(l-b,w))
  s.box(0,(h+soffit)/2,-(lobby+.32)/2,w,h-soffit,lobby,plaster)
  pitch(s,0,h,-b/2,w,b,1.82,slate,red)
  const ground=gradedSill(s,0,2*r,.045,-lobby)
  const doors=model.elevation('ticket',face(s,0,-lobby),{top:soffit,skin:true,wall:oak})
  for(const k of sides){
    const p=k*(r+w/2)/2
    s.box(p,(soffit-1.42)/2,-(lobby+.16)/2,w/2-r,soffit+1.42,lobby+.16,plaster)
    s.obstacle(p,-lobby/2,w/2-r,lobby)
    s.box(k*(r-.028),.408,-lobby/2,.064,1.077,lobby,oak)
    for(const y of [.205,.936,2.502])s.box(k*(r-.043),y,-lobby/2,.095,.061,lobby,bronze)
    for(let i=0;i<4;i++)s.box(k*(r-.053),.57,-(i+.5)*lobby/4,.035,.632,.065,oak)
    const x=k*1.016
    doors.door({id:k<0?'admit':'leave',x,width:1.204,height:2.211,sill:ground,kind:'glazed',
      paired:true,fanlight:'square',fanHeight:.474,trim:oak,paint:wine})
    doorstep(doors,x,1.339,-.099,ground,.208)
    for(const t of sides){
      doors.cyl(x+t*.122,1.183,.122,.013,.013,.414,brass,12)
      for(const y of [.991,1.371])doors.cyl(x+t*.122,y,.046,.019,.019,.154,brass,8,0,pi/2)
    }
    for(let j=0;j<3;j++){
      s.cyl(k*1.147,3.251,-.493-j*.709,.103,.088,.081,bronze,12)
      s.ball(k*1.147,3.152,-.493-j*.709,.077,.101,.077,j===1?lamp:bulb)
    }
  }
  doors.opening({id:'cashier',kind:'fixed',x:0,y:1.546,width:.612,height:.875,lights:1,rows:1,trim:oak})
  for(let j=-3;j<=3;j++)doors.cyl(j*.074,1.556,-.028,.006,.006,.857,bronze,8)
  for(const y of [1.131,1.971])doors.box(0,y,-.028,.632,.032,.041,bronze)
  doors.box(0,1.084,.117,.694,.068,.331,oak)
  band(doors,1.028,brass,drip,.704,0,.179)
  band(doors,2.061,oak,drip,.716)
  s.box(0,ground-.195,-lobby/2,2*r,.29,lobby,stone)
  const tile=material('tile','#8c513e'),ivory=material('tile','#c9b998')
  const d=2*r/18
  for(let j=0;j<11;j++)for(let i=0;i<18;i++)
    s.box((i-8.5)*d,ground-.04,-lobby+(j+.5)*d,d-.003,.02,d-.003,(j+i)%2?ivory:tile)
  cinemaFront(f)
}


// Wilkins & Jeeves, CEDBP 2305 NS, 1 July 1914, reproduced alongside
// the finished building in Woolley, Oxoniensia 75 (2010), pp.83–84
// fig.14. Take the cinque-part bows, pierced parapets and roundel from
// the photograph instead of the deposited elevation. Google Street View
// Aug 2024 from (236.09,354.77) confirms the return of the rustication.
// The 9 July view POX0106157 still shows the houses replaced here.
const officeStone=material('ashlar','#d5bf9b'),frames=material('paint','#efdfbf')
const hood=profile(-.037,0,.0007).projection(.118).fillet(.023).astragal(.008)
  .projection(.009).cymaRecta(.051,.055).projection(.019).drip(.021,.009)
  .projection(.013).fillet(.034).weather(.22,.044).points

function bowOffice(f,model,x,id){
  // Lay five straight frames on the same circular segment as the curved
  // spandrels. The broad solids beside the outer lights close against the
  // pilasters. Continue the cornice and the parapet about the same centre.
  const r=5.952,angle=.443,span=r*Math.sin(angle)
  const point=a=>[x+r*Math.sin(a),r*(Math.cos(a)-Math.cos(angle))]
  const order=[point(-angle),...samples(5,t=>point((t-.5)*.655)),point(angle)]
  const path=(y,z=0)=>samples(36,t=>{
    const a=angle*(2*t-1),[x,v]=point(a)
    return [x+z*Math.sin(a),y,v+z*Math.cos(a)]
  })
  const bow=projection(f,order,3)
  bow.deck(4.124,stone,true)
  const {leaves}=bow.storey(model,{id,base:4.124,top:12.069,wall:officeStone})
  for(const [i,g] of leaves.entries()){
    if(!i||i===6)continue
    for(const [j,y,h] of [[1,6.113,2.224],[2,9.764,2.103]]){
      // The upper leaf occupies two fifths of the aperture. Keep the
      // masonry between the two frames at every turn of the bow.
      const rail=y+.096*h
      for(const [name,base,head] of [['leaf',y-h/2,rail-.049],['fan',rail+.049,y+h/2]]){
        g.opening({id:name+'-'+j,kind:'casement',x:0,y:(base+head)/2,width:g.w-.091,
          height:head-base,lights:1,rows:1,trim:frames,sill:false})
      }
      g.box(0,rail,.008,g.w-.051,.094,.051,stone)
      g.box(0,rail+.026,.032,g.w-.077,.012,.017,bath)
    }
  }
  for(const y of [4.852,8.565])course(f,stone,path(y),drip)
  course(f,officeStone,path(7.598),hood)
  course(f,stone,path(11.812),crown)
  bow.deck(12.069,slate)
  // The undercut rail and its sill are curved. A single string of
  // turned dies bears on the sill, each with a short square foot.
  const g=retain(f,id+'-parapet'),y=12.086
  const rail=path(y,-.106)
  course(f,bath,rail,[[-.17,0],[.156,0],[.156,.061],[.127,.071],[.12,.129],[-.17,.129]])
  course(f,bath,path(y+.621,-.106),[[-.146,0],[.151,0],[.152,.077],[.179,.092],
    [.179,.126],[.012,.17],[-.146,.134]])
  for(let i=-7;i<=7;i++){
    const a=i*.0548,[u,v]=point(a)
    const p=face(g,u-.106*Math.sin(a),v-.106*Math.cos(a),a)
    p.box(0,y+.164,0,.153,.079,.15,bath)
    p.box(0,y+.59,0,.131,.072,.136,bath)
    revolve(p,bath,[[y+.199,.076],[y+.217,.082],[y+.241,.061],[y+.297,.094],[y+.355,.076],
      [y+.403,.048],[y+.49,.041],[y+.531,.059],[y+.56,.063]],{steps:12,creases:[1,2,7]})
  }
  for(let i=-21;i<=21;i++){
    const a=i*.02,[u,v]=point(a)
    g.box(u+.079*Math.sin(a),11.779,v+.079*Math.cos(a),.061,.084,.103,buff,a)
  }
  for(const k of sides){
    const u=x+k*(span-.104)
    g.box(u,12.43,.021,.355,.815,.421,stone)
    g.box(u,12.839,.021,.39,.108,.453,bath)
  }
}

function hallPier(f,x,w){
  const g=retain(f,'rusticated-order')
  const plinth=profile(-.065,0).projection(.447).fillet(.136).weather(.061,.083)
    .fillet(.254).projection(-.017).ovolo(.024,.043).weather(.119,.063).points
  band(f,.011,buff,plinth,w+.036,x)
  for(const [base,top,n,z] of [[.59,3.89,9,.168],[4.093,11.681,20,.119]]){
    for(let j=0;j<n;j++){
      const pitch=(top-base)/n,y=base+j*pitch
      const sections=[[-.076,0],[z-.057,0],[z-.047,.012],[z,.044],[z,pitch-.038],
        [z-.043,pitch-.012],[z-.056,pitch-.009],[-.076,pitch-.009]]
      band(f,y,j===n-1?buff:officeStone,sections,w,x)
      for(const k of sides)g.box(x+k*(w/2-.043),y+pitch/2,z+.003,.009,pitch-.126,.01,stone)
    }
  }
  band(f,11.409,bath,drip,w+.073,x,.121)
  band(f,11.619,bath,crown,w+.156,x,.112)
  g.box(x,11.98,.078,w+.205,.237,.453,stone)
  g.box(x,12.384,-.062,w,.765,.426,stone)
  g.box(x,12.799,-.049,w+.153,.102,.526,bath)
  for(const k of sides)scroll(g,{x:x+.15*k,y:11.213,z:.148,radius:.109,start:-pi/2,
    hand:k,width:.048,depth:.079,colour:buff,to:[x+.058*k,10.743,.161]})
}

function hallEntrance(f){
  // One central showroom adjoins the office doors. Both outer shops
  // have an end entrance and a hot-bent plate beneath the same string.
  // The later 1918 tenants are not taken as evidence for the opening.
  const half=1.823,r=1.523
  for(const k of sides){
    const x=k*half
    shoulders(f,x,3.029,r,.512,4.019,.14,.416,officeStone)
    archBand(f,x,3.029,.135,r+.073,.573,.122,bath)
    for(let j=-4;j<=4;j++){
      const u=j*.323,v=3.029+.579*Math.sqrt(1-(u/(r+.07))**2)
      f.beam(x+u,v,.153,x+1.148*u,3.924,.153,.014,buff)
    }
    const key=[[3.502,.109,.194],[3.633,.136,.215],[3.921,.18,.217],[3.968,.162,.254]]
    loft(f,bath,key.map(([y,b,z])=>[[x-b,y,z],[x+b,y,z],[x+b,y,.078],[x-b,y,.078]]),{smooth:false,caps:true})
    const side=k*f.w*.333
    shop(f,{id:k<0?'east':'west',x:side,width:5.221,tint:k<0?ink:pine,return:'bow',
      style:k<0?'iron':'oak',entry:k,lights:k<0?2:3})
    sash(f,'transom-'+k,side,3.861,5.192,.274,15,1,{kind:'fixed',trim:bronze,sill:false})
  }
  shop(f,{id:'middle',x:-half,width:2*r,tint:'#593f2e',style:'oak',entry:-1,return:'bow',depth:1.235,lights:1})
  const doorSide=half,depth=.592
  f.aperture({x:doorSide,width:2*r,top:3.733,part:'office'})
  const door=f.elevation('office',face(f,doorSide,-depth),{width:2*r,skin:true,base:-1.42,top:3.733,wall:oak})
  f.box(doorSide,1.49,-1.074,2*r,4.481,.652,oak)
  const sill=gradedSill(f,doorSide,2.592,.117)
  for(const k of sides)door.door({id:k<0?'left':'right',x:k*.717,sill,width:1.272,height:2.398,kind:'glazed',
    paint:'#473328',trim:oak,paired:true,fanlight:'square',fanHeight:.459})
  doorstep(door,0,2.952,-.057,sill,depth+.124)
  door.sign('HALL’S OXFORD BREWERY',0,3.17,.019,2.29,.238,ink,cream,0,{font:'roman'})
  f.box(0,1.932,.051,.598,4.068,.363,officeStone)
  for(const y of [.522,2.928])band(f,y,bath,drip,.624,0,.206)
  for(const k of sides){
    f.box(k*.222,1.783,.241,.049,2.379,.029,stone)
    for(const t of sides)f.box(k*(.222+t*.028),1.784,.255,.007,2.38,.012,stone)
  }
  f.obstacle(0,.13,.594,.258)
}

function hall(){
  const spec=plot('hall',boots,west,12.408,12.099,3.814,officeStone,
    'Woolley, Oxoniensia 75 (2010), fig.14, CEDBP 2305 NS 1 July 1914. Street View Aug 2024.',
    {frontDepth:1.446})
  const {front:f,attic,model}=range(spec,{flues:4,rooms:6,serviceDoor:3,
    gable:{id:'pediment',width:5.291,rise:2.622,x:0,z:.076}})
  hallEntrance(f)
  band(f,3.862,stone,crown)
  for(const k of sides){
    bowOffice(f,model,k*6.724,k<0?'east-bow':'west-bow')
    for(const x of [3.733,9.785])hallPier(f,k*x,.768)
  }
  for(const x of [-1.846,0,1.846])for(const [i,y,height] of [[1,6.131,2.271],[2,9.722,2.127]]){
    f.opening({id:'office-'+i+'-'+x,kind:'square',x,y,width:1.208,height,lights:2,rows:2,bars:1,trim:bath})
    if(x===0)band(f,y+height/2+.117,bath,hood,1.855,0,.013)
  }
  for(const k of sides){
    f.box(k*2.719,12.187,-.093,1.211,.192,.254,bath)
    for(const x of [3.733,9.785])f.obstacle(k*x,.155,.804,.444)
  }
  bullseye(attic,12.987,.349,buff)
  const rake=[[-2.695,12.164,.151],[0,14.831,.151],[2.695,12.164,.151]]
  course(attic,bath,rake,drip)
}

export function breweryShops(){
  maypole()
  electra()
  freeman()
  hall()
}
