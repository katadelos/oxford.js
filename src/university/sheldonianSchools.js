import {placed} from '../core/placement.js'
import {repeatColumn} from '../architecture/classical/orders.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {revolve,samples} from '../architecture/geometry/surfaces.js'
import {repeatRelief} from '../architecture/nearby.js'
import {carving,blade,ornamentBand} from '../architecture/ornament/relief.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {stoneVolute,ovalFrame} from '../architecture/ornament/scrollwork.js'
import {mitre,crown} from '../architecture/ornament/heraldry.js'
import {both,pi} from './sheldonianFabric.js'
import {plinth,box,field,pilaster,spandrel,upperLight,arch,horizontal,casing,
  stone,pale,honey,grey,lead} from './sheldonianStone.js'
import {lights,lunette,doors} from './sheldonianJoinery.js'
import {figure,arms,shell,tablet,festoon} from './sheldonianSculpture.js'

// South front to the Schools. RCHME, Oxford (1939), Sheldonian,
// Exterior; Kelly's Oxfordshire directory, Oxford. Street View May
// 2014, pYZP3NBKxVXB5WU3L1Gtfw. The four half-columns give way to
// flat responds at the ends, with another order over the three
// middle bays. The lower arches enclose four lights, two shell niches
// and the entrance. The high central roundel carries the Stuart cypher.
const rise=1.123,spring=5.083,top=6.904
const order=[[0,-.05],[0,.031],[.012,.053],[.028,.054],[.037,.048],[.078,.048],
  [.087,.062],[.087,.077],[.095,.08],[.127,.08],[.138,.098],[.159,.11],
  [.186,.11],[.19,.091],[.211,.091],[.235,.118],[.244,.146],[.278,.146],[.278,-.028]]
const rib=[[0,-.062],[0,.022],[.014,.036],[.032,.036],[.042,.049],[.054,.051],
  [.059,.062],[.082,.062],[.082,-.041]]

function niche(f,k){
  const r=.697,z=-.129,base=1.601,h=4.77,g=carving(f,{colour:stone,range:800})
  box(f,0,.255,base,-1.01,z,2*rise)
  field(f,1.931,.441,1.412,-.093)
  box(f,0,base,spring+rise,-1.031,-.784,2*rise)
  for(const s of both)box(f,s*(rise+r)/2,base,spring,-.829,z,rise-r)
  shell(f,h,z,r,base,.596)
  // Cut away the filling above the smaller vault, following both
  // concentric outlines to their own springing lines.
  const half=(r,y)=>samples(32,t=>[r*Math.cos(t*pi),y+r*Math.sin(t*pi)])
  g.slab([...half(rise,spring),[-r,spring],...half(r,h).reverse(),[r,spring]],-.849,.72)
  arch(f,pale,r,h,z,rib)
  horizontal(f,pale,-.891,.891,base-.138,z,profile(-.2,0).projection(.444).ovolo(.065,.061)
    .projection(.046).fillet(.063).points)
  for(const s of both)horizontal(f,pale,s<0?-rise:r,s<0?-r:rise,h-.172,z,
    profile(-.064,0).projection(.083).fillet(.068).ogee(.061,.061).fillet(.043).points)
  box(f,0,base-.074,base+.105,-.582,.237,1.011)
  figure(f,k<0?'sheldon':'ormonde',base+.105,-.151,3.027)
}

function key(f){
  const y=spring+rise-.077,g=carving(f,{y,z:.009,colour:honey,range:800})
  g.slab([[-.143,0],[-.247,.715],[.247,.715],[.143,0]],0,.153,.011)
  for(const k of both){
    const row=[[.132,.099],[.067,.138],[.056,.188],[.088,.239],[.164,.242],
      [.226,.186],[.359,.159],[.536,.214],[.618,.271],[.695,.28]]
    g.tube(row.map(([h,d])=>[k*(.121+.106*h),h,d]),.029)
    for(let i=0;i<2;i++)blade(g.child(k*.055,.304+i*.141,.181,.215,k*.471),
      {veins:false,width:.493,curl:.334,lobes:3})
  }
  blade(g.child(0,.502,.187,.385,pi),{width:.627,curl:.21,lobes:3})
  g.block(0,.686,.066,.518,.066,.24,.009)
}

function window(f){
  field(f,2.011,.355,1.438,-.051)
  horizontal(f,pale,-rise,rise,1.46,-.09,profile(-.3,0).projection(.323).fillet(.094)
    .ovolo(.021,.021).fillet(.028).weather(.174,.014).points)
  // Broad central panel flanked by two narrow lights. The round
  // head continues over the three jambs.
  const z=-.304,g=carving(f,{colour:grey,range:380})
  for(const k of both){
    lights(placed(f,k*.858,0,0,0),.529,1.617,spring,z,3,14,0)
    g.block(.594*k,3.341,z-.09,.075,3.486,.158,.007)
  }
  lights(f,1.189,1.617,spring,z,7,14,0)
  lunette(f,rise,spring,z,false)
  for(const [r,w] of [[.612,.055],[.468,.013],[.224,.009]])
    arch(f,grey,r,spring,z,[[0,-w],[0,w],[w,w],[w,-w]])
  for(let i=-4;i<=4;i++){
    const a=i*pi/10
    const point=r=>[Math.sin(a)*r,spring+Math.cos(a)*r,z+.018]
    g.tube([point(.23),point(.619)],.011,{steps:4})
  }
}

function portal(f){
  doors(f,rise*2,4.852,-.096,{open:true,south:true})
  const g=carving(f,{colour:grey,range:380})
  g.tint('#58402d').block(0,4.955,-.394,rise*2,.267,.338,.011)
  ornamentBand(f,{colour:honey,width:2.202,height:.087,depth:.038,
    z:-.055,y:4.963,count:30})
  lunette(f,rise,spring,-.212)
  for(const k of both)mitre(g.child(k*1.083,6.528,.152,.226,k*.124))
}

function lower(f,w,j){
  const n=Math.abs(j)
  const cut={l:-w/2,r:w/2,left:j===-3?1:0,right:j===3?1:0}
  plinth(f,cut,n===3?0:n?.573:rise,!j)
  for(const k of both)box(f,k*(w/2+rise)/2,.255,top,-.897,-.001,w/2-rise)
  spandrel(f,rise,spring,top,-.897,0)
  arch(f,stone,rise,spring,0,order)
  key(f)
  for(const k of both){
    const trace=profile(-.038,-.389).projection(.104).astragal(.013).fillet(.149)
      .projection(.022).fillet(.021).ovolo(.047,.071).projection(.019).fillet(.122)
    const u=rise+.047
    course(f,pale,[[k*u,spring,-.238],[k*u,spring,.022],[k*w/2,spring,.022]],
      trace.points.map(([d,h])=>[d*k,h]))
  }
  if(n===3){
    niche(f,j)
    f.part('niche',{kind:'statue',x:0,y:3.22,z:-.151,height:3.027,width:1.394})
  }else if(n){
    box(f,0,.255,1.617,-.897,-.096,2*rise)
    const h=spring+rise-1.617
    f.opening({id:'lower',x:0,y:1.617+h/2,width:rise*2,height:h,rise,kind:'segmental',
      lights:3,bars:0,rows:14},()=>window(f))
  }else{
    f.part('procession',{kind:'door',x:0,y:2.426,z:-.096,width:2*rise,height:4.852})
    f.opening({id:'fanlight',x:0,y:spring+(rise-.267)/2,width:rise*2,height:rise+.267,
      rise,kind:'fixed',lights:1,rows:6,bars:0},()=>portal(f))
  }
  box(f,0,top,8.534,-1.01,0,w)
}

function centreHead(f,j){
  arch(f,pale,1.122,12.699,.076,order)
  const g=carving(f,{z:.024,colour:honey,range:640})
  horizontal(f,stone,-1.37,1.37,12.032,.028,
    profile(-.063,0).projection(.163).fillet(.117).projection(.042)
      .ovolo(.053,.119).fillet(.071).ogee(.052,.205).fillet(.111).points)
  g.slab(samples(32,t=>[1.119*Math.cos(t*pi),12.675+1.119*Math.sin(t*pi)]),-.037,.113)
  ovalFrame(g.child(0,13.026,.068),.482,.497,.136)
  // The central shield is gilt. The adjacent pair are left in stone.
  if(j===0){
    g.tint('#628274').oval(0,13.026,.098,.322,.337,.064,24)
    for(const [i,text] of ['C','R'].entries())
      inscription(f,{text,x:(i-.5)*.106,y:12.884+i*.033,z:.213,height:.253,colour:'#bd984e'})
    crown(g.child(0,13.156,.176,.177).tint('#c49a47'),{arches:true})
  }
  else arms(f,12.862,.142,.449,false)
  tablet(f,j===0?'CR':'pall')
  const key=g.child(0,13.958,.143,.377)
  blade(key.child(0,.153,.178,1.012,pi),{width:.756,lobes:3})
  for(const k of both){
    key.tube([[k*.372,.339,0],[k*.327,.052,.231],[k*.203,-.18,.342]],.084)
    festoon(g,k*.713,14.583,1.218,.287,12,.12)
  }
}
function upper(f,w,j){
  const n=Math.abs(j)
  if(n===3){
    box(f,0,8.534,11.943,-1.046,-.184,w)
    for(const k of both)box(f,k*(w+2.161)/4,8.534,11.943,-.23,-.002,(w-2.161)/2)
    field(f,1.631,8.866,11.598,-.1)
    casing(f,stone,1.064,8.534,11.943,-.057,rib,true)
  }else{
    const width=n<2?2.393:2.141
    for(const k of both)box(f,k*(w+width)/4,8.534,11.943,-1.046,0,(w-width)/2)
    f.opening({id:'gallery',kind:'square',width,x:0,y:(8.534+11.943)/2,
      height:11.943-8.534,lights:2,bars:1,rows:12},()=>upperLight(f,width,8.534,11.943))
  }
  box(f,0,11.943,n<2?15.447:13.19,-1.046,0,w)
  if(n<2)centreHead(f,j)
  else{
    horizontal(f,stone,-w/2,w/2,12.028,0,profile(-.076,0).projection(.237)
      .fillet(.101).ovolo(.063,.13).fillet(.062).points)
    horizontal(f,pale,-w/2,w/2,12.732,0,profile(-.075,0).projection(.232)
      .cavetto(.093,.117).projection(.184).drip(.036,.015)
      .projection(.03).fillet(.163).ovolo(.062,.093).fillet(.075).points)
    tablet(f,n===2?'GS':'book')
  }
}

function dedication(f,R,pitch){
  const half=1.5*pitch+.346
  // Carry the two courses independently so their mitres can break
  // over the half-columns. The joint between the two inscription panels
  // is directly over the outer shafts of the projecting order.
  const base=profile(-.031,0).projection(.364).fillet(.081).projection(.029)
    .fillet(.074).ovolo(.044,.078).fillet(.031).projection(-.082)
    .fillet(.329).projection(.091).fillet(.031).ovolo(.052,.093)
    .projection(.035).fillet(.028).projection(.189).drip(.032,.009)
    .projection(.045).fillet(.136).cymaRecta(.071,.104).fillet(.032).points
  const path=[[-R-.01,top,-.11],[-half,top,-.11],[-half,top,.237],[half,top,.237],
    [half,top,-.11],[R+.01,top,-.11]]
  course(f,pale,path,base)
  course(f,lead,path.map(([x,y,z])=>[x,y+base.at(-1)[1],z]),
    [[-.143,0],[.803,0],[.809,.021],[-.137,.066]])
  const phrases=['ACADEMIÆ OXONIENSI BONISQVE LITERIS S.','GILBERTVS SHELDON',
    'ARCHIEP. CANTVARIENSIS','CANCELLAR. VNIVERS. FECIT A.D. MDCLXVIII']
  const glyphs={'Æ':[[[0,0],[3,8],[3,0],[6,0]],[[3,8],[6,8]],[[1.5,4],[6,4]]],'.':[[[2.8,0],[3.4,0]]]}
  for(let i=0;i<4;i++){
    const central=i===1||i===2,text=phrases[i]
    inscription(f,{x:(i<2?-1:1)*(central?2.981:(R+half)/2),
      y:7.219,z:central?.561:.214,text,height:.214,glyphs,colour:'#806446',
      advance:(central?4.637:R-half-.381)/(.214*text.length)})
  }
  arms(f,7.408,.846,1.031,false)
  for(const k of both)horizontal(f,pale,k<0?-R:0,k<0?0:R,8.411,0,
    profile(-.054,0).projection(.174).fillet(.117).points)
}

// The three vases stand on a level bed cut into the sloping rake.
function urn(f){
  const profile=[[0,.178],[.059,.178],[.079,.116],[.177,.113],[.21,.165],[.242,.197],
    [.324,.218],[.501,.224],[.548,.232],[.594,.228],[.655,.201],[.726,.146],
    [.842,.126],[.914,.15],[.984,.194],[1.04,.198],[1.061,.217],[1.092,.208]]
  revolve(f,grey,profile,{creases:[1,3,5,8,9,13,15,16],caps:true,steps:26,range:1600})
  for(let i=0;i<16;i++){
    const a=i*pi/8
    const curve=profile.slice(5,10).map(([y,r])=>[r*Math.sin(a),y,r*Math.cos(a)])
    carving(f,{colour:stone,range:380}).tube(curve,.016)
  }
}
function pediment(f,R){
  const base=15.573,r=1.186,crown=18.138
  // Open through to the attic. The leading continues over the arch,
  // with neither a black backplane nor a rectangular panel at the crown.
  const g=carving(f,{colour:stone,range:1600})
  const arc=samples(48,t=>[r*Math.cos(t*pi),base+r*Math.sin(t*pi)])
  g.slab([[-5.912,base],[0,crown],[5.912,base],...arc],-.498,.626)
  lunette(f,r,base,-.082,false)
  arch(f,honey,r,base,.128,rib)
  const lip=profile(-.127,0).projection(.37).fillet(.055).cavetto(.067,.077)
    .projection(.099).fillet(.064).ogee(.084,.153).fillet(.039).points
  const beam=profile(-.173,0).projection(.597).fillet(.076).astragal(.014).projection(.034)
    .fillet(.084).ovolo(.052,.095).fillet(.036).projection(.177)
    .drip(.026,.014).projection(.026).fillet(.148).ovolo(.044,.078).fillet(.027)
  horizontal(f,pale,-5.907,5.907,base-.58,0,beam.points)
  const rake=(x,y,u,v)=>course(f,pale,[[x,y,.133],[u,v,.133]],lip)
  course(f,pale,[[-6.134,base,.214],[0,crown,.214],[6.134,base,.214]],lip)
  for(const k of both){
    const slope=(crown-base)/6.134
    rake(k<0?-R:5.39,k<0?13.002:crown-slope*5.39,k<0?-5.39:R,k<0?crown-slope*5.39:13.002)
    const scroll=g.child(k*5.937,13.439,.127)
    stoneVolute(scroll.child(0,0,0,.291),k)
    scroll.slab([[0,.227],[-k*.401,.272],[-k*.401,1.606],[k*.244,1.301],[k*.095,.481]],0,.114)
    blade(scroll.child(-k*.286,.379,.138,.739,-k*.291),{width:.527,lobes:3})
    g.block(k*5.548,16.313,-.398,.86,.213,.873,.019)
  }
  g.block(0,18.548,-.328,.894,.218,.827,.019)
  repeatRelief(f,[{y:18.657,z:.066},...both.map(k=>({x:k*5.548,y:16.42,z:.021}))],urn)
  const spacing=.163
  const places=[]
  for(let i=-34;i<=34;i++)places.push({x:i*spacing,y:15.313,z:.492})
  repeatRelief(f,places,p=>ornamentBand(p,{count:1,width:spacing,height:.13,depth:.056,colour:stone}))
}
export function schools(t,R,front,model){
  const f=placed(t,0,front,0,0),pitch=2*R/7
  for(let j=-3;j<=3;j++){
    const g=model.elevation('schools-'+(j+4),placed(f,j*pitch,Math.abs(j)<2?.139:0,0,0),
      {width:pitch,top:Math.abs(j)<2?15.45:13.19})
    lower(g,pitch,j)
    upper(g,pitch,j)
  }
  const order=[-1.5,-.5,.5,1.5].map(i=>({x:i*pitch,z:.154}))
  const responds=both.flatMap(k=>[{x:k*2.5*pitch,z:-.132},{x:k*(R-.292),z:-.132}])
  for(const {x,z} of [...order,...responds]){
    box(f,x,-1.312,.255,z-.527,z+.525,1.036)
  }
  const foot={order:'corinthian',y:.255,height:top-.255,radius:.346,ratio:.836,
    drums:9,joint:.005,colour:'#d8bf94',trim:'#ddc69d'}
  repeatColumn(f,order,foot)
  repeatColumn(f,responds,{...foot,pilaster:true})
  for(const {x} of responds)pilaster(placed(f,x,0,0,0),.742)
  for(const {x} of order)box(f,x,7.795,8.526,-.328,.638,.981)
  repeatColumn(f,order,{order:'composite',pilaster:true,y:8.526,height:6.467,radius:.323,
    drums:8,joint:.005,ratio:.841,capitalOptions:{volutes:'diagonal'}})
  dedication(f,R,pitch)
  pediment(f,R)
}
