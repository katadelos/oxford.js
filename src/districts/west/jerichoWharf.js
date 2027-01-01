import {apronFlags} from '../../water/canalPaving.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {boatStocks,wharfCart,wharfCrane,chainFerry,weighTable,shipwrightBench} from '../../architecture/wharf.js'
import {coalHeap} from './canalWharfTrade.js'
import {craneHook,crate} from './wharfHoist.js'
import {gutter,partyStack} from './jerichoWharfYards.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {timber} from '../../architecture/craft/timber.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {tree,shrub,broadleaf,willow} from '../../landscape/trees.js'
import {windowLight} from './wharfRooms.js'
import {kilderkin,tackle} from '../../activity/beerDray.js'
import {ferryRoad,inkCottage,timberCottages} from './jerichoFerryRoad.js'
import {placed,retain} from '../../core/placement.js'
import {pitch,slate,iron,oak,sides,pi,groundLevel,gradedSill,brickHead} from '../../architecture/range.js'

// Oxford City Council, Jericho Study, appendix 1, OS 1876 & 1899, and
// the 25-inch wharf, ferry, timber yard and Ink Works plots. Hills &
// Saunders' c.1870 west end of St Barnabas shows the open ground behind.
// EA 1 m DSM/DTM and Earth at the canal give nearby terrace heights
// only. The lost workshops, boat under repair and yard gear are inferred.
const red='#9a5c46',deal='#bc905d',tar='#403c35',wood='#70523a'
function plot(s,x,z,a){return placed(s.level(x,z),x,z,a,0)}
function front(s,x,z,X,Z){
  const p=plot(s,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  p.w=Math.hypot(x-X,z-Z)
  return p
}
function fence(p,h=1.75){
  const bays=Math.ceil(p.w/2.6),span=p.w/bays,n=Math.ceil(span/.192)
  const f=retain(p,'wharf-paling')
  for(let j=0;j<=bays;j++){
    const x=j*span-p.w/2
    f.box(x,h/2-.23,-.094,.148,h+.68,.147,wood)
    f.box(x,h+.114,-.094,.152,.026,.168,tar,0,0,.19)
    if(j===bays)break
    for(let i=0;i<n;i++){
      const u=x+(i+.5)*span/n
      f.box(u,h/2-.317,0,span/n-.006,h+.634,.041,material('wood',i%4?wood:'#795c42'))
      for(const y of [.291,h-.219])f.cyl(u,y,.022,.006,.006,.008,iron,6,0,pi/2)
    }
    for(const y of [.291,h-.219])f.box(x+span/2,y,-.059,span-.145,.094,.073,oak)
    f.box(x+span/2,h+.012,0,span-.006,.034,.091,wood,0,0,.13)
  }
  p.obstacle(0,-.077,p.w,.183)
}
function works(p,id,d,h,c,slots,{loft=false,blank=0,lights=3}={}){
  // The OS plots fix the returns. Separate the doors into the yard
  // from the higher fixed lights over the hearths. No upper lights
  // in the small weighing office. Opening schedules reconstructed.
  const spec={id:'jericho-wharf/'+id,period:1905,depth:d,eaves:h,storeys:loft?2:1,
    source:'OS 25-inch SP5006, Jericho inset. Oxford City Council Jericho Study, appendix 1.',
    inferred:'Workshop heights, cart bays and iron lights, stacks, paint and roof pitches.',
    wall:material('brick',c),roof:{type:'pitched',rise:d*.31,cover:material('slate',slate)},gableEnds:sides}
  const {front,rear,ends}=streetRange(spec,p),office=id==='weigh-house'
  const light=(f,key,x,y,w,height,n=lights)=>{
    if(office){
      f.opening({id:key,kind:'sash',x,y,width:w,height,lights:n,rows:2})
      brickHead(f,x,y+height/2,w)
    }else windowLight(f,key,x,y,w,height,n,Math.ceil(height/.421),tar)
  }
  for(const [i,[x,kind,w]] of slots.entries()){
    const key='bay-'+(i+1)
    if(kind==='door'||kind==='cart'){
      const paired=kind==='cart',sill=gradedSill(front,x,w,.083),head=paired?2.694:2.203
      front.door({id:key,x,sill,width:w,paired,height:head-sill,
        kind:'boarded',paint:office?'#4e5141':wood,trim:office?'#c0af8e':tar})
      front.box(x,head+.106,0,w+.389,.212,.213,material('wood',oak))
      front.box(x,sill-.068,.076,w+.176,.131,.327,'#a88f6f')
    }else{
      const high=kind==='vent'
      light(front,key,x,high?h-.998:office?1.49:1.735,w,high?.957:office?1.295:1.558)
    }
    if(loft)light(front,'loft-'+i,x,h-1.199,1.411,1.422)
    if(kind==='vent'&&id==='tallow-boiler')
      light(rear,'boiling-'+i,-x,h-.987,1.729,.846,4)
    if(kind==='cart'||office||kind==='vent')continue
    light(rear,'yard-'+i,-x,loft?h-1.393:h*.602,1.312,1.238,3)
  }
  for(const k of sides)if(k!==blank)light(ends[k],'end',0,h*.535,office?.944:1.344,1.325,office?2:3)
  if(office){
    light(rear,'scale',.543,1.466,1.674,1.327)
    partyStack(p,-p.w/2+.444,h+spec.roof.rise,-d/2,false)
  }
  for(const f of [front,rear]){
    f.course({y:.227,height:.231,depth:.049,material:material('brick','#774333')})
    gutter(f,h,-p.w/2,p.w/2,[p.w/2-.198])
  }
}
function deals(p,x,z,n,l=6){
  for(let i=0;i<n;i++){
    for(const k of sides)p.box(x+k*l*.34,.071+i*.31,z,.156,.14,1.97,wood)
    for(let j=0;j<3;j++)p.box(x+.091*Math.sin(i+j),.214+i*.31,z+(j-1)*.61,l,.161,.59,(i+j)%2?deal:'#aa784a')
  }
  p.block(x,z,l,1.88)
}
function shelter(p,d){
  const w=p.w,h=3.81,n=Math.ceil(w/5.4)
  pitch(p,0,h,-d/2,w+.3,d+.36,1.21,'#625953',wood)
  for(const k of sides)p.box(0,h-.04,-d/2+k*(d/2-.1),w,.29,.21,oak)
  for(let j=0;j<=n;j++){
    const x=(j/n-.5)*w
    timber(p,[x,h-.113,-d],[x,h-.113,0],{width:.183,depth:.237,chamfer:.008})
    for(const k of sides){
      timber(p,[x,h-.041,-d/2+k*(d/2-.128)],[x,h+1.099,-d/2],{width:.158,depth:.153,chamfer:.007})
      p.box(x,h+.422,-d/2+k*d*.227,.197,.154,.144,oak)
      p.cyl(x+k*.103,h+.429,-d/2+k*d*.227,.018,.018,.022,iron,6,pi/2)
    }
    p.box(x,h+.466,-d/2,.119,1.246,.108,wood)
    for(const z of [-.1,-d+.1]){
      timber(p,[x,-.94,z],[x,h,z],{width:.201,depth:.201,chamfer:.009,colour:material('wood',wood)})
      p.box(x,.109,z,.348,.372,.335,'#ae9a77')
      p.box(x,.325,z,.225,.079,.225,iron)
      for(const k of sides)p.cyl(x,h-.16,z+k*.105,.022,.022,.024,iron,8,0,pi/2)
      p.block(x,z,.2,.2)
      for(const k of sides)if(j+k>=0&&j+k<=n)p.beam(x,h-1.13,z,x+k*.95,h-.1,z,.14,wood)
    }
    if(j<n&&j!==1)deals(p,x+w/n/2,-d/2,5+j%4,w/n-.68)
  }
  p.footprint(0,-d/2,w,d)
}
function chimney(p,x,z,h){
  const radius=y=>1.125-.51*y/h
  p.cyl(x,h/2-.3,z,.615,1.125,h+.6,material('brick','#934f39'),24)
  for(let i=0;i<8;i++){
    const y=h-.737+.091*i,r=radius(y)+[.037,.059,.096,.136,.104,.104,.127,.156][i]
    p.cyl(x,y,z,r,r,.088,i>5?'#533e33':'#854534',24)
  }
  revolve(p,reliefColour('#684739','brick'),[[h-.09,.77],[h+.022,.77],
    [h+.039,.753],[h+.039,.453],[h+.031,.437],[h-.093,.437]],{x,z,steps:24,creases:[1,2,3,4]})
  p.cyl(x,h+.002,z,.437,.437,.012,'#241f1c',24)
  for(const v of [h-.93,h-2.913,h-4.914]){
    const r=radius(v)+.046
    p.cyl(x,v,z,r,r,.064,iron,24)
    p.box(x,v,z+r,.151,.061,.026,'#433f38')
    for(const k of sides)p.cyl(x+k*.052,v,z+r+.021,.01,.01,.017,iron,6,0,pi/2)
  }
  p.flue(x,h+.041,z)
}
function casks(p,n){
  const rows=Math.ceil(n/4)
  for(let i=0;i<n;i++){
    const x=i%4*.821,z=Math.floor(i/4)*.657,f=placed(p,x,z,0,.382)
    kilderkin(f)
    tackle(f)
    for(const k of sides)f.box(k*.103,-.293,0,.096,.086,.648,wood)
  }
  p.obstacle(1.232,(rows-1)*.3285,3.173,rows*.657)
}
function industry(s){
  // Howkins, St Sepulchre's burial history, 1891 census, 35 Juxon
  // Street. Keep the ink boiling ground clear between perimeter ranges.
  inkCottage(s)
  works(front(s,-561,-549,-571,-561),'ink-store',4.15,3.16,red,
    [[-5.38,'cart',2.387],[-1.218,'light',1.751],[2.617,'light',1.751],[5.694,'door',.916]],{blank:1})
  works(front(s,-543,-586,-564,-571),'ink-east',5.3,4.68,red,
    [[-10.2,'vent',1.964],[-6.054,'vent',1.964],[-1.893,'cart',2.594],[2.203,'cart',2.594],
      [6.11,'light',1.786],[10.47,'door',.964]],{lights:5})
  works(front(s,-569,-621,-578,-621),'ink-back',4,3.12,red,
    [[-2.38,'cart',2.492],[1.973,'cart',2.492]],{blank:1})
  const ink=front(s,-568,-612,-556,-597)
  works(ink,'ink-boiler',4,4.49,'#86503c',
    [[-7.48,'door',.974],[-4.314,'light',1.728],[-.448,'light',1.728],[3.37,'light',1.728],[7.143,'cart',2.464]])
  chimney(ink,4,-2,11)
  ink.sign('UNIVERSITY   INK   WORKS',0,4.03,.31,8.3,.64,tar,'#eee0c0')
  fence(front(s,-575,-566,-576,-591))
  fence(front(s,-576,-596,-577,-617))
  fence(front(s,-553,-599,-544,-588))
  casks(plot(s,-567.7,-606,-.9),7)
  casks(plot(s,-569,-575,.5),8)
  // Harrison's tallow works at the head of Canal Street. See Jericho
  // Online, A slice of Jericho history, and the OS 1876 Tallow Factory.
  works(front(s,-573,-482,-551,-491),'tallow-store',7.5,5.52,red,
    [[-9.143,'cart',2.628],[-4.054,'light',1.744],[0,'light',1.744],[4.054,'light',1.744],[8.996,'door',.934]],
    {loft:true,lights:4,blank:-1})
  const tallow=front(s,-569,-463,-572,-482)
  works(tallow,'tallow-boiler',5.3,4.53,'#845441',
    [[-7.24,'vent',2.523],[-2.83,'vent',2.523],[1.58,'vent',2.523],[6.735,'cart',2.738]],{lights:5})
  chimney(tallow,4,-2.6,12.7)
  works(front(s,-564,-465,-552,-470),'tallow-yard',4.43,3.66,red,
    [[-4.198,'light',1.631],[-.782,'light',1.631],[2.093,'door',.962],[4.781,'light',1.34]])
  casks(plot(s,-561,-475,.4),12)
  casks(plot(s,-563,-482,.39),6)
  // Three shallow plots backing on the timber-yard palings.
  timberCottages(s)
  fence(front(s,-552,-470,-535,-432))
  fence(front(s,-535,-432,-530,-420))
  shelter(front(s,-566,-412,-569,-432),6.32)
  shelter(front(s,-531,-419,-562,-406),4.05)
  for(const [x,z,n,l] of [[-564,-453,7,8],[-563,-449,6,9],[-559,-441,4,10],[-554,-431,5,7],[-550,-422,4,10],[-543,-427,6,5]])
    deals(plot(s,x,z,.42),0,0,n,l)
  const logs=plot(s,-571,-445,-1.48)
  for(let j=0;j<3;j++)for(let i=0;i<5-j;i++){
    const x=.33*Math.sin(i+j),y=.3+.43*j,z=(i-2+j/2)*.51
    logs.cyl(x,y,z,.22,.25,9.9,i%2?wood:'#6b4833',10,pi/2)
    for(const k of sides)logs.cyl(x+k*4.95,y,z,.191,.191,.018,'#b49168',10,pi/2)
  }
  logs.block(0,0,10,2.5)
}
function ferry(s){
  // M. Davies, Jericho embraces the canal. Jericho Community Association,
  // Needs Assessment (2021), appendix 7: chain ferry on Ferry Road,
  // renamed Combe Road in 1959. Keep the channel free of a footbridge.
  ferryRoad(s)
  fence(front(s,-562,-350,-543,-355))
  fence(front(s,-543,-355,-532.7,-360.4),1.55)
  works(front(s,-529,-374.4,-524.87,-365.2),'ferry-store',4.58,3.28,'#a56c50',
    [[-3.008,'light',1.314],[-.688,'door',.841],[2.352,'cart',2.365]],{blank:1})
  const base=s.level(-573,-364),punt=placed(base,-573,-364,-1.46,-6.632-base.height)
  chainFerry(punt)
}
function wharf(s){
  // St Barnabas's Wharf, c.1905. OS 25-inch SP5006 W.M. and the
  // open stacking ground behind the coping. Jericho Wharf Trust,
  // Wharf History, Pigot 1842, Ward (boatbuilder & coal merchant).
  // POX0026519 (1870–80) shows the loose stone, tip cart and a
  // gabled shed, not a covered slip. Retain a view from the canal
  // towards the west rose. The 19.2 m lighter under repair, the
  // winding gear, coal stops and stock positions are conjectural.
  boatStocks(plot(s,-555,-333,-1.33),[
    [-9.46,.074,.774,.042],[-9.17,.387,.731,.173],[-8.79,.651,.679,.343],
    [-8.36,.823,.594,.541],[-7.55,.944,.523,.713],[-6.46,.989,.458,.857],
    [-5.18,.996,.426,.933],[0,1,.407,.962],[5.56,.998,.427,.939],
    [7.08,.983,.487,.836],[8.15,.923,.527,.692],[8.75,.776,.619,.465],
    [9.16,.541,.708,.279],[9.54,.313,.787,.126],[9.78,.065,.865,.039]
  ])
  shipwrightBench(plot(s,-552.6,-332.5,-1.33))
  const bins=plot(s,-546,-341,.25)
  for(const [x,h] of [[-4,1.58],[0,.87],[4,1.31]])
    coalHeap(...bins.survey(x,0),3.52,4.37,h,-.25,true)
  for(const x of [-6,-2,2,6]){
    for(let i=0;i<7;i++)bins.box(x,.153+i*.224,0,.113,.219,4.718,i%3?wood:oak)
    for(const z of [-2.19,0,2.19]){
      bins.box(x,.612,z,.164,2.041,.156,oak)
      bins.box(x,1.544,z,.177,.084,.161,iron)
      for(const j of sides)for(const y of [.287,1.359])
        bins.cyl(x+j*.087,y,z,.016,.016,.027,iron,6,pi/2)
    }
    bins.obstacle(x,0,.164,4.718)
  }
  wharfCrane(plot(s,-556,-323,.39),6.89,craneHook)
  wharfCart(plot(s,-541,-332,-.83))
  crate(plot(s,-550,-319,.19),0,0,0,2)
  casks(plot(s,-550,-307,.61),4)
  deals(plot(s,-546,-316,.43),0,0,4)
  deals(plot(s,-547,-311,.43),0,0,3)
  const office=front(s,-521,-299,-525,-296)
  works(office,'weigh-house',3.16,2.99,red,[[-1.379,'door',.948],[.816,'light',1.496]],{blank:-1})
  const scale=plot(s,-530,-302,.58)
  weighTable(scale,5,2.76)
  // Seat the two short wheel approaches on the level bed. The far
  // rows step back onto the pitched ash of the yard.
  for(const k of sides)apronFlags(scale,1.64,2.877,(u,v)=>{
    const x=k*(2.572+u),z=k*v
    return [x,.088+(groundLevel(scale,x,z)-.054)*u/1.64,z]
  })
  apronFlags(office,office.w,1.26,(u,v)=>{
    const x=u-office.w/2,z=.656+v
    return [x,groundLevel(office,x,z)+.051,z]
  })
  fence(front(s,-542,-292,-530,-299),1.33)
  // Keep the loading apron open. Dress the return by the ferry and
  // the strips between the two watercourses, leaving the horse line.
  for(const [x,z,h] of [[-585,-350,6.8],[-581,-333,6.2],[-569,-288,7.2],[-590,-394,8.2]])
    willow(s,x,z,h)
  for(const [x,z,h] of [[-583.8,-341,7.5],[-573.9,-306,8.6],[-566.4,-281,8.1]])
    broadleaf(s,x,z,h,true)
  for(const [x,z,h] of [[-545,-348,6],[-541,-361,5],[-549,-358,5],[-562,-395,8],[-547,-398,6],[-571,-518,9],[-554,-518,7],[-572,-583,6],[-573,-616,7]])tree(s,x,z,h)
  for(const [a,b,A,B,height] of [[-561,-349,-549,-352.3,1.17],[-541,-354,-534,-358,1.36],
    [-582.9,-337,-579.4,-324,.87],[-576.1,-311,-572.9,-299,1.32],[-568.9,-289,-563.1,-276,1.24],
    [-564.1,-397,-555.8,-399,1.32],[-542,-291,-533.4,-296,1.06]]){
    const n=Math.ceil(Math.hypot(A-a,B-b)/1.14)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      shrub(s,a+t*(A-a),b+t*(B-b),height*(.7+.39*Math.sin(t*pi)))
    }
  }
}
// Oxford Canal Heritage Trail (2014), p.7, Lucy's products. Stack
// pipe lengths on bearers above the steep bank, clear of the towpath.
function foundryQuay(s){
  for(const z of [-732,-719,-709]){
    const p=plot(s,-576.8,z,-pi/2)
    p.box(0,-.6,0,6,1.46,3.66,wood)
    for(let j=0;j<15;j++)p.box(.4*(j-7),.16,0,.39,.11,3.78,'#8c6848')
    for(const k of sides){
      p.box(k*2.11,.24,0,.28,.19,3.48,tar)
      for(const i of [-2.71,0,2.71])p.box(i,-.74,k*1.87,.22,2.17,.22,oak)
    }
    for(let j=0;j<3;j++)for(let i=0;i<5-j;i++){
      const v=(i-2+j*.5)*.58,y=.57+j*.52
      p.cyl(0,y,v,.246,.246,5.4,iron,12,pi/2)
      for(const k of sides){
        p.cyl(k*2.65,y,v,.29,.29,.18,'#57524b',12,pi/2)
        p.cyl(k*2.75,y,v,.193,.193,.03,'#1e1d1c',12,pi/2)
      }
    }
    p.block(0,0,6,3.78)
  }
  wharfCart(plot(s,-576,-699,-1.51))
}
export function jerichoWharf(s){
  // Ash and gravel under the loading ground and along the yard tracks.
  for(const [x,z,w,d,a] of [[-551,-327,13,43,.235],[-543,-334,13,22,.19],[-539,-314,19,13,-.68],
    [-561,-439,16,49,.095],[-550,-428,14,24,-.41],[-560,-477,23,14,.38],
    [-579,-721,8,67,.01]])s.box(x,-.043,z,w,.142,d,'#988972',a)
  for(let i=0;i<6;i++)for(let j=0;j<12;j++)
    s.box(-574.5+3*i,-.04,-611.5+3*j,3,.195,3,'#988972')
  industry(s)
  ferry(s)
  wharf(s)
  foundryQuay(s)
}
