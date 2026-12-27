import {Color} from 'three'
import {placed,retain} from '../../core/placement.js'
import {facade,facingDepth} from '../../core/facade.js'
import {tree} from '../../landscape/trees.js'
import {brick,lights,returnBlock} from './grandpontRanges.js'
import {building} from '../../architecture/building.js'
import {crossGable} from '../../architecture/gable.js'
import {projection} from '../../architecture/masonry/facetedBay.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {bondRun} from '../../architecture/masonry/brickwork.js'
import {material} from '../../architecture/materials.js'
import {face,brickHead,pitch,groundLevel,gradedSill,trim,iron,slate,oak,pi,sides} from '../../architecture/range.js'

// OS 25-inch, Berkshire VI.3, Grandpont inset (1900), read with the
// 1879 estate plan in Woolley, Victorian Development in South Oxford.
// Plots run from left to right seen from the street. The displaced
// service floor on Marlborough follows Woolley, The coming of the railway.
const red='#ac5941',clay='#954c39',buff='#b39b70',ochre='#b28a62',stone='#bbab93'
const paint=['#31463b','#633931','#283e46','#564433']
const base=-1.42,porch=.66,depth=8.2
const dress=new Color(trim),spandrel=new Color(clay)
const pale=material('ashlar','#dccbaa'),blue=brick('#635b53'),stock=brick(buff)
function front(s,x,z,X,Z){
  const u=(x+X)/2,v=(z+Z)/2,t=Math.atan2(z-Z,X-x)
  const f=placed(s.level(u,v),u,v,t,0)
  f.site=placed(s,u,v,t,0)
  f.w=Math.hypot(X-x,Z-z)
  return f
}

function stackAt(f,x,h,z,colour){
  // Paired hearths run back from the frontage. Two ranks of pots sit
  // over the flues, above a stepped oversailing head and a slate apron.
  f.box(x,h-.11,z,.93,.16,1.32,slate)
  f.box(x,h+.14,z,.73,1.87,1.16,colour)
  f.box(x,h+.78,z,.84,.12,1.28,colour)
  f.box(x,h+1.05,z,.91,.15,1.34,colour)
  for(const k of sides)for(const j of sides){
    const a=x+.172*k,b=z+.237*j
    f.cyl(a,h+1.364,b,.108,.144,.506,'#a56747',8)
    f.cyl(a,h+1.602,b,.127,.127,.082,'#b77a55',8)
    f.cyl(a,h+1.642,b,.093,.093,.009,iron,8)
  }
  f.flue(x+.172,h+1.617,z+.237)
}
function rain(f,x,h){
  const y=groundLevel(f,x,.18)+.19
  f.cyl(x,(y+h-.42)/2,.098,.048,.048,h-.42-y,iron,8)
  for(const level of h>4?[y+.36,3.02,h-.53]:[y+.36,h-.53])
    f.cyl(x,level,.098,.064,.064,.081,iron,8)
  f.beam(x,h-.42,.098,x,h-.13,.188,.093,iron)
  f.cyl(x,h-.216,.186,.127,.058,.185,iron,8)
  f.beam(x,y,.098,x,y-.102,.259,.094,iron)
}
function eave(f,h,x,w){
  f.box(x,h-.106,.067,w,.171,.186,'#6d5948')
  f.cyl(x,h-.119,.192,.076,.076,w,iron,8,pi/2)
}

function lintel(f,x,y,w){
  f.box(x,y+.092,.018,w+.249,.184,.107,pale)
  f.box(x,y+.176,.035,w+.296,.041,.133,trim)
}
function sash(f,id,x,sill,width,height,columns=2){
  lights(f,id,x,sill+height/2,width,height,columns,2)
  lintel(f,x,sill+height,width)
}

function railing(site,id,x,z,width){
  const rail=retain(site,id)
  rail.box(x,.207,z,width,.602,.196,stock)
  rail.box(x,.524,z,width,.081,.238,blue)
  for(const y of [.604,1.027])rail.box(x,y,z,width,.042,.054,iron)
  const bars=Math.ceil(width/.193)
  for(let i=0;i<bars;i++)rail.box(x+width*((i+.5)/bars-.5),.837,z,.026,.569,.026,iron)
  rail.obstacle(x,z,width,.196)
}
function path(frame,id,entry,setback,sill){
  const {x,width:w,hand:k}=entry,u=entry.door-x
  const g=face(frame.site,x,0),offset=k*(w/2-.847)
  // The rail stops two half-posts short of the opening. The open leaf
  // folds against the low party wall on the hall side, clear of the path.
  const hinge=offset+k*.651,latch=offset-k*.635
  const span=w/2+k*latch,mid=latch-k*span/2
  railing(g,id+'-rail',mid,setback,span)
  const posts=k>0||entry.index===0||entry.afterLane?[latch,k*w/2]:[latch]
  for(const a of posts){
    g.box(a,.487,setback,.218,1.318,.223,stock)
    g.box(a,1.18,setback,.301,.083,.30,pale)
    g.obstacle(a,setback,.218,.223)
  }
  const gate=retain(g,id+'-gate')
  for(const y of [.283,1.026]){
    gate.box(hinge,y,setback-.635,.052,.061,1.052,iron)
    gate.box(hinge+k*.081,y,setback-.113,.206,.053,.05,iron)
  }
  for(let j=0;j<=6;j++)gate.box(hinge,.679,setback-.115-j*.172,.036,.844,.026,iron)
  g.obstacle(hinge,setback-.635,.052,1.056)
  g.box(mid,.034,setback/2,span,.18,setback-.066,'#877454')
  const run=Math.hypot(setback,offset-u),yaw=Math.atan2(offset-u,setback)
  g.box((offset+u)/2,.043,setback/2,1.06,.19,run+.081,'#aa7e60',yaw)
  for(const side of sides)g.box((offset+u)/2+side*.485,.136,setback/2,.078,.025,run,blue,yaw)
  if(entry.firstBoundary||entry.afterLane)divider(g,-w/2,setback)
  divider(g,w/2,setback)
  const level=groundLevel(frame,entry.door,.36)+.138
  const steps=Math.max(1,Math.ceil((sill-level)/.168))
  for(let i=0;i<steps;i++){
    const h=sill-(sill-level)*i/steps
    const from=i?.255+(i-1)*.246:-porch,to=.255+i*.246
    frame.box(entry.door,h/2-.172,(from+to)/2,1.075,h+.344,to-from,stone)
    frame.box(entry.door,h-.035,to+.009,1.116,.069,.079,pale)
  }
}
function divider(g,x,d){
  g.box(x,.139,d/2,.116,.595,d,stock)
  g.box(x,.464,d/2,.15,.078,d,blue)
  g.obstacle(x,d/2,.116,d)
}
function entryDoor(f,p,sill,arched){
  const {door:x,index:i,id}=p,fanHeight=arched?.513:.36,height=2.102
  f.door({id:id+'-entry',x,width:1.067,z:-.503,sill,height,paint:paint[i%4],
    fanlight:arched?'round':'square',fanHeight})
  const top=sill+height+fanHeight
  if(!arched)return lintel(f,x,top,1.067)
  // The two white hoods on the crescent spring just above the fixed
  // fanlight transom. Run the soffit back to the arched glazing.
  const spring=sill+height+.073,arc=archPath(x,spring,.5335,.423,false,9)
  const draw=mouldings(f)
  for(let i=1;i<arc.length;i++){
    const [a,b]=arc[i-1],[c,d]=arc[i]
    draw(spandrel,[a,b,.002],[c,d,.002],[c,top,.002],[a,top,.002])
  }
  section(arc,[[0,-.476],[0,.067],[.033,.095],[.128,.095],[.177,.04],[.177,-.022]],
    (...points)=>draw(dress,...points))
  f.box(x,top+.111,.055,.173,.199,.15,pale)
  for(const k of sides)f.box(x+k*.61,spring-.044,.063,.248,.088,.186,pale)
}

// Shirley's rectangular bays have two distinct boxes separated by a
// brick pier. Even the narrow cheek is brick all the way to the soffit.
function squareBay(f,p,sill,wall){
  const x=p.window,id=p.id+'-bay',a=1.19,d=.828,top=3.016
  const bay=projection(face(f,x,0),[[-a,0],[-a,d],[a,d],[a,0]])
  const {front}=bay.storey(f,{id:id+'-front',base,top,wall,faces:[
    {id:id+'-left'},{},{id:id+'-right'}]})
  f.part(id,{kind:'bay',x,y:(top+base)/2,width:2*a,height:top-base,projection:d})
  for(const k of sides)sash(front,'tier-1-light-'+(k<0?1:2),k*.526,sill+.564,.796,1.675,1)
  bay.weather({y:.427,out:.059,rise:.063,thickness:.121,colour:'#74614e'})
  bay.weather({y:2.918,out:.056,rise:.06,thickness:.116,colour:'#846c53'})
  bay.roof({y:top+.088,bed:top,out:.122,colour:slate,lining:'#534b42',
    ridge:[[-.395,top+.616,0],[.395,top+.616,0]],hip:{width:.047,material:'#686564'}})
  f.obstacle(x,d/2,2*a,d)
}

function bay(f,p,{colour,sill,tall,hip}){
  const w=Math.min(2.62,p.width*.546)
  const outer=1.34,d=.879
  const first=sill+.675,top=tall?5.96:Math.max(3.005,first+1.927)
  const tiers=[{y:first+.833,height:1.666}]
  if(tall)tiers.push({y:4.697,height:1.508})
  const roof=hip?{y:top+.087,out:.11,colour:slate,lining:'#61554a',
    ridge:[[-.51,top+.582,0],[.51,top+.582,0]],hip:{width:.052,material:'#706c64'}}:undefined
  f.bay({id:p.id+'-bay',x:p.window,width:w,projection:d,frontWidth:outer,base,top,
    tiers,lights:1,columns:2,aperture:1.106,returnAperture:.637,surround:pale,plinth:colour,
    courses:[],weatherings:[{y:top-.048,out:.095,rise:.046,thickness:.092,colour:trim}],roof,
    compose(b){
      if(tall)b.weather({y:3.04,out:.076,rise:.042,thickness:.109,colour:trim})
      b.weather({y:.439,out:.038,rise:.051,thickness:.095,colour:'#776352'})
    }})
  f.obstacle(p.window,d/2,w-.35,d)
}

// The narrow arch between the two recessed doors at the White House
// end is separate from both houses (March 2026 panorama at 286.68,
// 1258.08). The rear exit and the open gate are inferred.
function passage(frame,f,back,x,w,wall){
  const top=2.986,cut=openingContour({width:w,sill:base,head:2.673,rise:w/2})
  const lining=new Color(wall.tint),width=w+.304
  for(const [g,a] of [[f,x],[back,-x]]){
    g.aperture({x:a,width,base,top,part:'service'})
    g.part('service',{kind:'passage',x:a,y:1.33,width:w,height:2.673,depth})
  }
  wallOpening(face(frame,x,0),{width,base,top,depth,layers:[{depth:0,cut},{depth,cut}],
    front:lining,back:lining,lining:new Color('#88674f')})
  for(const j of sides){
    const span=(frame.w-width)/2-j*x
    const centre=x+j*(width+span)/2
    frame.box(centre,(top+base)/2,-(depth+porch-facingDepth)/2,span,top-base,depth-porch-facingDepth,wall)
    frame.block(centre-j*.076,-depth/2,span+.152,depth)
  }
  frame.site.box(x,-.046,-depth/2,w,.197,depth+.041,'#9f8970')
  frame.site.box(x,.013,1.235,w,.185,2.47,'#9f8970')
  frame.site.box(x,-.044,-depth-2.646,w,.195,5.292,'#9f8970')
}

// Rear gables sit on the party at the stair, opposite the chimney wall.
// A door beside the copper leads out onto flags, then into the long plot.
function yard(frame,back,p,length,wall,h,low){
  const {x,id,hand:k,width:w}=p
  const site=face(frame.site,x,-depth,pi)
  const kitchen=-x-k*.253*w,side=-x+k*w/2
  const width=Math.min(2.37,w*.49),u=side-k*width/2
  const run=Math.min(length-.97,low?3.65:4.29)
  const floor=gradedSill(back,u,.963,.099,run)
  const head=floor+(low?2.464:4.78)
  lights(back,id+'-landing',kitchen,4.023,1.042,1.355,2,2)
  lights(back,id+'-kitchen',kitchen,1.413+floor,1.127,1.48,2,2)
  if(h>8)lights(back,id+'-attic',kitchen,6.884,1.02,1.339,2,2)
  const g=face(back,u,run)
  const end=back.elevation(id+'-scullery',g,{width,base,top:head,wall,skin:true})
  const sideWall=face(g,-k*width/2,-run/2,-k*pi/2)
  const returnFace=end.elevation('side',sideWall,{width:run,base,top:head,wall,skin:true})
  g.box(k*facingDepth/2,(head+base)/2,-(run+facingDepth)/2,width-facingDepth,
    head-base,run-facingDepth,wall)
  g.block(0,-run/2,width,run)
  pitch(face(g,0,-run/2,pi/2),0,head,0,run,width,.764,slate,wall)
  end.door({id:'yard',width:.911,height:1.98,sill:floor,paint:oak,kind:'boarded'})
  brickHead(end,0,floor+1.98,.911,'#94523f')
  g.box(0,floor-.137,.165,1.097,.261,.403,stone)
  lights(returnFace,'sink',0,floor+1.432,1.092,.97,2,2,{kind:'casement'})
  if(!low)lights(end,'upper',0,head-1.19,.852,1.153,2,2)
  eave(returnFace,head,0,run)
  rain(returnFace,-k*(run/2-.24),head)
  site.box(0,-.095,length/2,w,.209,length,'#83815a')
  site.box(0,-.056,(run+.836)/2,w-.124,.18,run+.836,'#9b8a72')
  const boundary=(x,z,width,d,height)=>{
    site.box(x,height/2-.133,z,width,height+.266,d,wall)
    site.box(x,height+.031,z,width+.039,.089,d+.035,blue)
    site.obstacle(x,z,width,d)
  }
  const divide=(a,start)=>boundary(a,(length+start)/2,.138,length-start,1.43)
  if(p.firstBoundary||p.afterLane)divide(w/2,p.afterLane?run+.59:0)
  divide(-w/2,p.beforeLane?run+.59:0)
  boundary(0,length,w,.179,1.567)
}

// A ridge breaks at the builder's party. Where the front rises above
// the eaves use a second cut elevation to carry the attic and its return.
function attic(f,p,h,rise,wall,dormer){
  const x=p.window,width=dormer?1.676:3.037
  const base=dormer?h+.15:5.958,eaves=dormer?h+1.278:h-.116
  const g=crossGable(f,p.id+'-gable',{x,width,base,eaves,rise:dormer?.667:1.671,
    z:dormer?-.398:.17,depth:dormer?3.12:3.843,wall,cover:slate,coping:dormer?trim:buff})
  const sill=dormer?h+.292:6.835
  sash(g,'attic',0,sill,dormer?.865:.938,dormer?.905:1.401)
  if(!dormer){
    g.box(0,base+.053,-.085,width,.106,.193,wall)
    for(const k of sides){
      g.box(k*(width/2-.072),(base+eaves)/2,-.11,.144,eaves-base,.22,wall)
      g.beam(k*(width/2-.024),eaves-.04,.016,0,eaves+1.633,.016,.09,stock)
    }
  }else for(const k of sides){
    const d=(eaves-h)*depth/(2*rise)-.398
    g.box(k*(width/2-.08),h+.773,-d/2,.149,eaves-h-.125,d,slate)
  }
}

function row(s,street,x,z,X,Z,houses,colour,length,opt={}){
  const frame=front(s,x,z,X,Z),lane=opt.alley?1.162:0,w=(frame.w-lane)/houses
  const wall=brick(colour),h=opt.high?8.72:opt.eaves??6.163,rise=opt.high?2.39:2.354
  const model=building(frame,{id:'grandpont/'+street+'-'+x,width:frame.w,depth,eaves:h,base,wall,
    houses,roof:{rise,cover:slate},period:'1907',
    source:'OS Grandpont SP 512 054. Woolley, Victorian Development. Graham POX0203480. Street View July 2023 and March 2026. '+(opt.source??''),
    inferred:'Party breaks, hidden elevations, scullery heights, joinery and paint. Later replacements excluded.'})
  const core=depth-porch-facingDepth,bottom=lane?2.986:base
  frame.box(0,(bottom+h)/2,-porch-core/2,frame.w,h-bottom,core,wall)
  if(!lane)frame.block(0,-depth/2,frame.w,depth)
  frame.cut=facade(frame,frame.w,h,base,wall,porch)
  const f=model.elevation('front',frame),back=model.elevation('rear',face(frame,0,-depth,pi),{skin:true})
  if(lane)passage(frame,f,back,-frame.w/2+opt.alley*w+lane/2,lane,wall)
  pitch(frame,0,h,-depth/2,frame.w,depth,rise,slate,wall)
  eave(back,h,0,frame.w)
  if(opt.gable!==undefined){
    // Stop both gutter ends against the projecting gable.
    const centre=(opt.gable+.5)*w-frame.w/2-w*.171*(opt.gable%2?-1:1)
    for(const k of sides){
      const end=centre+k*1.52
      eave(f,h,(k*frame.w/2+end)/2,frame.w/2-k*end)
    }
  }else eave(f,h,0,frame.w)
  f.course({y:.238,z:.028,height:.374,depth:.098,material:blue})
  const bands=opt.bands
  if(bands){
    for(const y of (opt.high?[3.432,6.282]:[3.512,h-.617]))f.course({y,z:.012,height:.143,depth:.046,material:brick(bands)})
    bondRun([{f}],{palette:{r:bands,c:colour},pattern:['RR','crcr'],beds:[h-.376]})
  }
  for(let i=0;i<houses;i++){
    const a=(i+.5)*w-frame.w/2+(lane&&i>=opt.alley?lane:0)
    const k=(i%2?-1:1)*(opt.hand??1),id='house-'+(i+1)
    const u=a+k*(w/2-.864),window=a-k*.171*w,party=a+w/2
    const p={x:a,index:i,width:w,id,door:u,window,hand:k,afterLane:i===opt.alley,
      beforeLane:i+1===opt.alley,firstBoundary:i===0&&!opt.sharedLeft}
    model.part(id,{kind:'house',x:a,y:h/2,width:w,height:h,door:u,window,party:k>0&&i+1<houses?party:null})
    const sill=gradedSill(f,u,1.09,opt.sill??.305)
    entryDoor(f,p,sill,opt.round)
    const tall=opt.gable===i||opt.tall
    if(opt.flat){
      lights(f,id+'-parlour',window,1.733,1.344,1.633,2,2)
      brickHead(f,window,2.5495,1.344,clay)
    }else if(opt.square)squareBay(f,p,sill,wall)
    else bay(f,p,{colour,sill,tall,hip:opt.hip})
    if(!tall)sash(f,id+'-room',window,3.969,1.053,1.563,opt.square?1:2)
    sash(f,id+'-box-room',u,3.969,.923,1.563,opt.square?1:2)
    if(opt.high){
      if(opt.gable!==i)sash(f,id+'-attic',window,6.835,1.018,1.401)
      sash(f,id+'-attic-box',u,6.835,.924,1.401)
    }
    if(opt.gable===i||opt.dormers?.includes(i))attic(f,p,h,rise,wall,opt.gable!==i)
    if((k<0&&i+1<houses)||(i===houses-1&&k>0)){
      const stackX=i+1<houses?party:party-.455
      stackAt(frame,stackX,h+rise,-depth/2,wall)
      for(const plane of [f,back])rain(plane,plane===f?stackX:-stackX,h)
    }
    path(frame,id,p,opt.setback??2.475,sill)
    const garden=Array.isArray(length)?length[i]:length
    yard(frame,back,p,garden,wall,h,opt.low)
    if(i%3===1&&garden>13)tree(s,...frame.site.point(a+k,-depth-garden*.69),5.3)
  }
}

export function marlboroughCobden(s){
  const road=(...args)=>row(s,'marlborough',...args)
  // West, from the river south. The red gabled bay interrupts the
  // taller strip opposite the first yellow stocks (GSV 222.73 946.18).
  road(208,922,205.1,902,4,buff,22,{flat:true,low:true})
  road(211.1,939,209,925,3,red,23,{high:true})
  road(217,978,211.5,940,8,red,22,{sharedLeft:true,high:true,gable:6,setback:2.27})
  // The short plots stop at the .651 cut. The later arch to the flats
  // on the south side of the three-storey stock house is omitted.
  road(220,993,217,978,3,buff,[12,14,18],{high:true,setback:2.18})
  road(227,1038,221,999,8,red,24,{sharedLeft:true,low:true,eaves:5.921})
  road(231,1062,227,1038,5,buff,25,{sharedLeft:true,hip:true,bands:red})
  road(234.7,1083,231,1062,4,red,25,{dormers:[0,1],hip:true,bands:buff})
  road(241.8,1123,235.4,1087,8,ochre,24,{sharedLeft:true,round:true,eaves:6.046})
  road(249,1152,241.8,1123,6,buff,24,{sharedLeft:true,bands:red,hip:true,sill:.477,eaves:6.384})
  road(257.6,1191,249,1152,8,red,23,{sill:.417})
  road(268,1229,263,1209,4,buff,24,{hip:true})
  road(282,1278,274,1250,6,buff,[10,16,19,19,19,19],{hand:-1,alley:4,hip:true})
  // East. Charles Williams, plans by G Shirley, 31 Oct 1879, lots
  // 147–154 (A Short History of 53 Marlborough Road, building notice,
  // ground plan and section AB). Eight 16 ft frontages. The paired
  // door returns and twin single-light sashes survive at 238.59 1026.09.
  road(218.7,888,223.6,921,6,buff,16,{square:true,setback:2.255})
  road(224,922,231,966.5,9,buff,18,{bands:red,hip:true,dormers:[6,7],setback:2.21})
  road(240,1018,247.2,1057,8,buff,20,{square:true,setback:1.988,
    source:'G Shirley, deposited plans 31 October 1879, 43–57 Marlborough Road.'})
  road(251,1080,252.4,1089,2,ochre,16,{tall:true,high:true,setback:1.844})
  road(254,1095,256,1106,2,buff,4.214,{flat:true,low:true,setback:1.86})
  // The northern yards stop short of Western's fifth back boundary.
  road(262.5,1141,267,1161,4,red,[5.3,5.3,5.3,7],{flat:true,low:true,setback:1.382})
  // Cobden Crescent south, July 2023 at 247.30 973.94. Paired round
  // heads and low stone bay cornices, much longer forecourts.
  row(s,'cobden',270,981,239,990,6,red,11,{setback:5.55,round:true})
  mineralWorks(s)
  // North, POX0101729 (1967) + POX0562283 (2009). Count the six
  // upper sashes before the ridge drops to the double-fronted end.
  row(s,'cobden',261,955,279,955,3,buff,6,{high:true,setback:4.09,hip:true,bands:red,
    source:'OHC Crawley POX0101729, Graham POX0562283.'})
  crescentEnd(s)
}

// The third bay faces up the crescent. A single window in the gable
// above it, in contrast to the three across the front (POX0562283).
function crescentEnd(s){
  const frame=front(s,279,955,285.94,955),h=5.98,wall=brick(red)
  const {front:f,ends,rear}=returnBlock(frame,'cobden-279',frame.w,depth,h,wall,
    {rise:2.285,cover:slate},'OS Grandpont. POX0101729 and POX0562283, Cobden Crescent.',
    'Earlier glazing, garden fence and service return.')
  pitch(frame,0,h,-depth/2,frame.w,depth,2.285,slate,wall)
  stackAt(frame,-2.78,h+2.285,-depth/2,wall)
  eave(f,h,0,frame.w)
  eave(rear,h,0,frame.w)
  rain(f,frame.w/2-.082,h)
  const sill=gradedSill(f,0,1.351,.27)
  f.door({id:'front-door',width:1.35,height:2.084,paint:paint[1],sill,fanlight:'square',fanHeight:.438})
  f.box(0,sill-.167,.163,1.51,.332,.346,stone)
  lintel(f,0,sill+2.522,1.35)
  sash(f,'centre',0,3.763,.996,1.56,1)
  const g=frame.site
  g.box(0,.013,2.061,1.356,.168,4.122,'#b08a6c')
  for(const k of sides){
    const x=k*2.07
    sash(f,'room-'+k,x,3.763,.996,1.56,1)
    bay(f,{id:'parlour-'+k,window:x,width:4.16},{colour:red,sill})
    railing(g,'rail-'+k,k*2.167,4.09,2.602)
    for(const a of [.866,3.401]){
      g.box(k*a,.446,4.09,.254,1.257,.263,wall)
      g.box(k*a,1.114,4.09,.322,.091,.328,pale)
      g.obstacle(k*a,4.09,.254,.263)
    }
  }
  divider(g,frame.w/2,4.09)
  sash(ends[1],'chamber',2.08,3.763,.996,1.56,1)
  bay(ends[1],{id:'corner',window:2.08,width:4.16},{colour:red,sill})
  yard(frame,rear,{id:'house-1',x:0,hand:1,width:frame.w,index:0},6,wall,h,true)
}

// The OS fixes the short north range of the factory ground at the
// turn towards Buckingham Street. The three door positions are estimates.
// Views and Reviews: Oxford (Pike, 1897), quoted in South Oxford History,
// gives two floors. Kelly 1911 p.232 lists 1–9 together. No label inferred.
function mineralWorks(s){
  const frame=front(s,296,980,282,981),w=frame.w/3,h=6.802,wall=brick(clay)
  const {front:f,ends,rear}=returnBlock(frame,'cobden-296',frame.w,depth,h,wall,
    {rise:2.275,cover:slate},'OS Grandpont. South Oxford History, Industries, citing Pike 1897. Kelly 1911 p.232.',
    'Loading doors, engineering brick, window divisions and yard enclosure inferred.')
  pitch(frame,0,h,-depth/2,frame.w,depth,2.275,slate,wall)
  for(const g of [f,rear,...Object.values(ends)]){
    g.moulding({y:3.618,colour:buff,mitres:[1,1],profile:[[0,-.089],[.1,-.089],[.1,.065],[0,.089]]})
    g.moulding({y:.312,colour:blue.tint,mitres:[1,1],profile:[[0,-.62],[.067,-.62],[.067,.28],[0,.312]]})
  }
  for(const g of [f,rear]){
    eave(g,h,0,frame.w)
    for(const k of sides)rain(g,k*(frame.w/2-.203),h)
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*w,id='house-'+(i+1),width=i===1?2.704:1.164
    const sill=gradedSill(f,x,width,.086)
    f.door({id:id+'-entry',x,width,height:2.886,sill,paint:paint[0],kind:'boarded',paired:i===1})
    lintel(f,x,sill+2.886,width)
    for(const k of sides){
      const u=x+k*1.031
      lights(f,id+(k===1?'-room':'-box-room'),u,5.196,1.493,1.9,3,4,{kind:'fixed'})
      brickHead(f,u,6.146,1.493,ochre)
      if(i!==1)lights(f,id+'-bench-'+k,x+k*1.456,1.946,1.032,1.726,2,4,{kind:'fixed'})
    }
    lights(rear,id+'-landing',-x,5.123,2.542,1.73,5,3,{kind:'fixed'})
    if(i===1)rear.door({id:id+'-yard',width:2.704,height:2.786,paired:true,kind:'boarded',paint:oak})
    else lights(rear,id+'-kitchen',-x,1.703,2.674,1.874,5,4,{kind:'fixed'})
  }
  for(const g of Object.values(ends))for(const k of sides){
    lights(g,'bench-'+k,k*1.721,1.881,1.765,1.784,3,4,{kind:'fixed'})
    lights(g,'upper-'+k,k*1.721,5.125,1.765,1.784,3,4,{kind:'fixed'})
  }
  const g=frame.site
  g.box(0,-.106,1.72,frame.w,.274,3.44,'#9b896d')
  g.box(0,-.094,-depth-5,frame.w,.261,10,'#9b896d')
  for(const k of sides){
    g.box(k*frame.w/2,.596,-depth-5,.232,1.842,10,wall)
    g.obstacle(k*frame.w/2,-depth-5,.232,10)
  }
  g.box(0,.596,-depth-10,frame.w,1.842,.232,wall)
  g.obstacle(0,-depth-10,frame.w,.232)
}
