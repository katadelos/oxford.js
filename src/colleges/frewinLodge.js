import {placed,retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides,brickHead,groundLevel,gradedSill,stack} from '../architecture/range.js'
import {streetRange} from '../architecture/stoneRange.js'
import {courtWindow,doors} from './frewinJoinery.js'
import {interior,ledgerDesk} from './frewinRooms.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'
import {sill,entablature,pediment} from '../architecture/classical/portico.js'
import {flutedRespond} from '../architecture/classical/pilaster.js'
import {column} from '../architecture/classical/orders.js'
import {jointedArch,stoneBed} from '../architecture/masonry/jointedStone.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {scraper,scroll} from '../architecture/craft/wrought.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {streetDormer} from '../architecture/roofs/streetDormer.js'
import {halfCurtain,gasPendant,teaTable} from '../architecture/sittingRoom.js'
import {lodgeRoof,apollo} from './frewinApollo.js'
// Jackson's Oxford Journal, 14 October 1865, transcribed at Oxford History,
// Cornmarket, Frewin Court. Bruton’s chamber is 52 × 26 × 26 ft, with
// a central lantern. The paired Corinthian columns belong to the throne
// INSIDE. Keep the street order subordinate. Kelly's 1899 gives the
// lodge name, not the appearance of the sign. Elevations are lost.
const source='OS town plan, Kelly’s 1899 and Jackson’s Oxford Journal 14 October 1865 (Oxford History, Frewin Court).'
const inferred='Lost elevations. Heights, bay divisions, hotel windows, stair entrance, dressings and lettering are interpretations.'
const red=material('brick','#99523b'),pale=material('ashlar','#c4b091'),rust=material('brick','#8c3e2a')
const cream='#e6d6b4',buff='#ceb388',sand=material('ashlar',buff)
const iron=material('iron','#373d3c'),dark=material('wood','#4a3023')
const slate=material('slate','#58565b')
const fascia=profile(-.016).projection(.063).fillet(.054).astragal(.019).cymaRecta(.129,.081)
  .fillet(.052).weather(.157,.055).points

function rooms(s,id,[x,z],[X,Z],depth,eaves,rise,wall,{dormers=[],roof}={}){
  // Positive x goes west as seen from the Union. Keep the surveyed
  // breaks and the narrow light well beside the staircase.
  const a=(x+X)/2,b=(z+Z)/2
  const f=placed(s.level(a,b),a,b,Math.atan2(Z-z,x-X),0)
  f.w=Math.hypot(X-x,Z-z)
  const spec={id:'clarendon/'+id,period:1909,source,inferred,depth,eaves,wall,roof:{rise,cover:slate},
    gableEnds:sides,frontDepth:.321,rearDepth:.321,endDepth:{'-1':.344,1:.344},eavesTrim:!roof,
    workroom:{level:f.datum,ceiling:eaves,openRoof:true}}
  const peaks=dormers.map(u=>streetDormer(u,spec,{width:1.574,maxRise:.515}))
  if(peaks.length)spec.roof.crossings=peaks.map(p=>p.wing)
  if(roof)spec.roof.kind='hipped'
  const range=streetRange(spec,f,roof)
  for(const [i,p] of peaks.entries())p.build(range.model,range.front,i)
  interior(range,id,depth,eaves)
  return range
}

function line(f,y,section=fascia,colour=sand,from=-f.w/2,to=f.w/2){
  course(f,colour,[[from,y,0],[to,y,0]],section)
}

function sillVent(f,x,y,w){
  const g=retain(f,'vent'),r=w/2
  g.box(x,y,.063,w,.235,.157,iron)
  for(const k of sides)g.box(x+k*r,y,.162,.037,.291,.056,dark)
  for(let i=-1;i<=1;i++)g.box(x,y+i*.072,.165,w,.031,.073,iron,0,0,.464)
}

export function sash(f,id,x,y,width,height,style='brick'){
  const bottom=y-height/2,top=y+height/2
  courtWindow(f,{id,x,b:bottom,top,width})
  sill(f,{x,width:width+.426,y:bottom,style:style==='brick'?'plain':'victorian'})
  const p=retain(f,'sash-head')
  if(style==='brick'){
    brickHead(p,x,top,width,rust)
    return
  }
  const r=width/2
  sweep(f,sand,[[x-r,bottom,0],[x-r,top,0],[x+r,top,0],[x+r,bottom,0]],
    [[0,-.035],[-.003,.087],[-.038,.116],[-.093,.116],[-.11,.06],[-.174,.041],[-.174,-.011]],
    {up:[0,0,1],closed:true,caps:true,range:640})
  const bed=stoneBed(f,{joint:.01,arris:.009})
  bed.block([[x-.091,top+.025],[x+.091,top+.025],[x+.136,top+.274],[x-.136,top+.274]],.153,.172,cream)
  if(style==='hotel'){
    const z=.189
    p.box(x,bottom+.32,z,width+.234,.036,.051,iron)
    p.box(x,bottom+.037,z,width+.234,.035,.051,iron)
    for(const k of sides)p.box(x+k*(r+.092),bottom+.173,z/2,.056,.323,z+.068,iron)
    for(let i=-4;i<=4;i++){
      p.cyl(x+i*(width+.134)/9,bottom+.181,z,.012,.012,.287,iron,8)
      p.cyl(x+i*(width+.134)/9,bottom+.29,z,.023,.026,.043,iron,8)
    }
  }
}

function fan(f,x,b,spring,width,id){
  const r=width/2
  courtWindow(f,{id,x,b,top:spring+r,width,arched:true,rows:6})
  const g=face(f,x,.125)
  jointedArch(g,{base:b,spring,width:width+.067,band:.206,depth:.162,rows:9,count:15,
    arris:.014,joint:.011})
  const path=samples(24,t=>[x-(r+.242)*Math.cos(t*pi),spring+(r+.242)*Math.sin(t*pi),0])
  sweep(f,pale,path,[[-.034,.01],[-.034,.13],[-.015,.191],[.029,.191],[.073,.113],[.073,-.01]],
    {up:[0,0,1],closed:true,caps:true})
  sill(f,{x,y:b,width:width+.668,style:'georgian'})
  const p=retain(f,'fanlight')
  for(const k of sides){
    p.box(x+k*(r+.14),b+.09,.068,.278,.187,.21,sand)
    const u=x+k*(r+.16)
    line(f,spring-.161,profile(-.008).projection(.17).ovolo(.078,.066).fillet(.079).points,
      sand,u-.169,u+.169)
  }
}

// A double door well back under the lintel, with a curved fan over the
// meeting stiles. The iron scrape and the first stone stay inside the
// width of the order at the narrowest part of the bend.
function entrance(f,x,w,setback,publicDoor){
  const width=w+.432,sill=gradedSill(f,x,width,publicDoor?.187:.126)
  const height=publicDoor?2.467:2.293,fanHeight=publicDoor?.591:.432
  const top=sill+height+fanHeight+.083
  doors(f,{x,w,width,setback,top,height,sill,fanHeight,publicDoor,wall:sand})
  const p=retain(f,'entry')
  p.box(x,sill-.215,.289,width+.153,.242,.39,sand)
  scraper(placed(p,x-width/2+.19,.052,0,sill),{width:.336,height:.209})
  return top+.191
}

function stairFront(f){
  const head=entrance(f,0,1.853,.81,true)
  for(const k of sides){
    const u=k*1.37
    f.box(u,.111,.267,.521,1.108,.588,sand)
    f.block(u,.264,.514,.591,false)
    column(f,{x:u,y:.661,z:.275,height:head-.661,radius:.174,order:'doric',
      flutes:16,colour:buff,trim:cream})
    sash(f,'stair-foot-'+k,2.715*k,1.981,1.059,1.911)
    sillVent(f,k*2.715,.544,.565)
  }
  const g=retain(f,'entrance-order')
  entablature(g,{width:3.355,y:head,depth:.593,height:.621,dentils:.137,colour:cream})
  // Confine the lettering to the frieze between the capitals.
  g.box(0,head+.278,.65,3.134,.237,.041,dark)
  inscription(f,{text:'FREEMASONS’ HALL',height:.164,advance:1.018,glyphs:{'’':[[[3,8],[3,6],[1,5]]]},
    y:head+.195,z:.679,colour:'#edd89d',range:185})
  for(const j of [-1,0,1])fan(f,j*2.494,4.911,7.783,1.414,'landing-'+j)
  line(f,4.354,fascia)
  const low=profile(-.016).projection(.119).fillet(.084).weather(.102,.083).points
  for(const k of sides){
    const limits=k>0?[1.634,f.w/2]:[-f.w/2,-1.634]
    line(f,.706,low,sand,...limits)
    const p=placed(g,k*1.707,0,0,0)
    p.box(0,2.776,.061,.123,.53,.153,iron)
    p.box(0,2.919,.287,.044,.032,.476,iron)
    const l=placed(p,0,.061,-pi/2,2.69)
    scroll(l,{x:.204,y:.104,z:0,radius:.097,to:[.411,.226,0]})
    p.cyl(0,2.945,.483,.141,.074,.09,iron,6)
    p.cyl(0,3.108,.483,.157,.106,.247,{gas:'#fde2aa'},6)
    p.cyl(0,3.284,.483,.039,.184,.132,iron,6)
    for(let n=0;n<6;n++){
      const c=Math.cos(n*pi/3),s=Math.sin(n*pi/3)
      p.beam(s*.107,2.982,.483+c*.107,s*.157,3.232,.483+c*.157,.016,iron)
    }
    p.ball(0,3.375,.483,.036,.054,.036,iron)
  }
  entablature(g,{width:f.w,y:8.979,height:.532,depth:.141,colour:buff,modillions:.414})
  eavesGutter(f,f.w,9.57,.384)
  fallPipe(f,-f.w/2+.157,9.57,groundLevel(f,-3.844),.384,.142)
}

function serviceRooms(s){
  const robe=rooms(s,'robing',[222.65,233.64],[232.4,230.38],7.33,7.49,2.12,red,
    {dormers:[-2.418,2.418]})
  const f=robe.front
  for(const x of [-3.63,-1.21,1.24,3.57]){
    sash(f,'upper-'+x,x,5.31,1.23,1.93)
    if(x===1.24)continue
    sash(f,'lower-'+x,x,1.95,1.22,1.77)
    sillVent(f,x,.455,.591)
  }
  const lintel=entrance(f,1.24,1.317,.46,false)
  pediment(f,{x:1.24,y:lintel+.029,z:.252,width:2.047,rise:.319,depth:.273,colour:cream})
  line(f,3.847)
  const flank=robe.ends[1]
  for(const k of sides)for(const y of [1.951,5.308])sash(flank,'end-'+k+'-'+y,k*1.573,y,1.173,1.839)
  line(flank,3.847)
  stack(f,-3.897,9.61,-3.665,3,red)
  eavesGutter(f,f.w,7.41)
  fallPipe(f,4.781,7.41,groundLevel(f,4.781))
  const wait=rooms(s,'waiting',[232.4,230.38],[237.55,228.64],8.51,8.33,2.19,pale)
  for(const k of sides)for(const y of [2.111,5.94])
    sash(wait.front,'room-'+k+'-'+y,k*1.24,y,1.28,2.27,'stone')
  for(const k of sides){
    const u=k*2.462
    wait.front.box(u,3.843,.061,.309,7.785,.182,sand)
    line(wait.front,.182,fascia,sand,u-.22,u+.22)
  }
  line(wait.front,3.847)
  entablature(retain(wait.front,'cornice'),{width:wait.front.w,y:7.779,height:.463,depth:.114,
    dentils:.154,colour:buff})
  eavesGutter(wait.front,wait.front.w,8.287,.321)
  fallPipe(wait.front,-2.066,8.287,groundLevel(wait.front,-2.066),.321,.155)
  const stair=rooms(s,'stair',[237.55,228.64],[245.14,226.1],9.09,9.59,2.84,red)
  stairFront(stair.front)
  for(const x of [-2.484,1.576])sash(stair.ends[-1],'side-'+x,x,6.363,.949,2.039)
}

const baseCourse=profile(-.029).projection(.198).fillet(.163).weather(.055,.063).fillet(.101).points
const abacus=profile(-.01).projection(.097).fillet(.054).astragal(.019).ovolo(.086,.051)
  .cavetto(.035,.021).fillet(.083).points

function pilaster(f,x){
  const p=face(f,x,0),bed=stoneBed(p,{joint:.012,arris:.012}),g=retain(p,'pilaster')
  // Course the rusticated piers to the impost and keep their edges
  // exposed right round the return. Upper order is quite plain.
  g.box(0,.149,.106,.637,1.034,.228,pale)
  const edges=(y,w,d)=>[[-w,y,-.012],[-w,y,d],[w,y,d],[w,y,-.012]]
  course(p,sand,edges(.523,.316,.106),baseCourse)
  for(let j=0;j<7;j++){
    const y=.849+j*.39
    bed.block([[-.243,y],[.243,y],[.243,y+.39],[-.243,y+.39]],.186,.204,j%3?buff:cream)
  }
  course(p,sand,edges(3.525,.241,.169),abacus)
  g.box(0,4.706,.076,.541,.823,.181,sand)
  course(p,pale,edges(4.874,.257,.066),baseCourse)
  g.box(0,7.613,.046,.421,4.851,.155,pale)
  course(p,sand,edges(9.941,.214,.104),abacus)
  flutedRespond(placed(p,0,0,0,10.192),{width:.431,height:.61,depth:.233,flutes:7,cable:0,colour:buff,frontOnly:true})
  course(p,sand,edges(10.736,.248,.136),abacus)
}

function lodge(s){
  const {front:f,ends}=rooms(s,'lodge',[246.05,225.91],[261.53,219.36],8.84,12.05,3.14,red,
    {roof:lodgeRoof})
  const r=f.w/2
  for(let i=-2;i<=2;i++){
    const x=i*3.18
    sash(f,'hotel-'+i,x,2.028,1.49,2.11,'hotel')
    sillVent(f,x,.433,.691)
    fan(f,x,5.66,8.073,1.716,'hall-'+i)
  }
  for(let i=0;i<=5;i++)pilaster(f,(i-2.5)*3.18)
  for(const k of sides){
    const fl=ends[k]
    // Behind the apse the end is blind at chamber level. Break the
    // long brick expanse with a sunk field between returned piers.
    for(const j of sides){
      pilaster(fl,j*3.94)
      if(k<0){
        sash(fl,'hotel-side-'+j,j*1.991,2.028,1.49,2.11,'hotel')
        sillVent(fl,j*1.991,.433,.691)
      }
    }
    const arch=face(fl,0,.093)
    jointedArch(arch,{base:5.288,spring:7.949,width:4.127,band:.211,depth:.141,
      joint:.013,arris:.013,rows:9,count:23})
    line(fl,5.013,baseCourse,sand,-2.455,2.455)
    const stations=samples(36,t=>[-2.32*Math.cos(t*pi),7.949+2.32*Math.sin(t*pi),0])
    sweep(fl,sand,stations,[[-.049,0],[-.049,.114],[-.019,.164],[.06,.164],[.084,.048],[.084,0]],
      {up:[0,0,1],closed:true,caps:true})
  }
  const g=retain(f,'lodge-order')
  const path=y=>[[-r,y,-8.84],[-r,y,0],[r,y,0],[r,y,-8.84]]
  course(g,pale,path(.38),baseCourse,{range:640})
  entablature(g,{path:path(3.779),depth:.261,height:.774,colour:buff,dentils:.197})
  entablature(g,{path:path(10.959),depth:.264,height:.787,colour:cream,modillions:.421})
  g.box(0,4.138,.287,7.233,.262,.076,dark)
  inscription(f,{text:'APOLLO UNIVERSITY LODGE',height:.192,y:4.028,z:.344,advance:1.313,
    colour:'#efce89',range:285})
  eavesGutter(f,f.w,11.74,.498)
  for(const k of sides){
    eavesGutter(ends[k],8.84,11.74,.498)
    fallPipe(ends[k],-k*3.383,11.74,groundLevel(ends[k],-k*3.383),.498,.268)
  }
  apollo(f)
}

export function frewinLodge(s){
  serviceRooms(s)
  lodge(s)
}

// The postcard is a control for the Cornmarket side. The court is
// inferred. Keep the existing schedule, especially the last door,
// the almost-even rear pairs, and the two different upper levels.
const silk=material('paint','#94a08b'),elm=material('wood','#91613e')
function floors(f,d,levels){
  for(const y of levels)f.box(0,y-.096,-d/2,f.w-.35,.192,d-.336,elm)
}
export function courtReturn(f,d){
  const stations=[-7.411,-4.435,-1.478,1.478,4.435,7.411]
  floors(f,d,[.118,3.866,7.119,10.701])
  for(const x of stations){
    for(const y of [1.959,5.583,8.81]){
      if(x===7.411&&y<3)continue
      sash(f,'room-'+x+'-'+y,x,y,1.29,1.814,'stone')
      if(y<3||x===-1.478||x===4.435)halfCurtain(face(f,0,-.341),x,y-.892,1.271,.731)
    }
    const first=x===7.411
    if(!first){
      const a=x+1.478
      f.box(a,5.343,-3.319,.12,10.789,6.02,silk)
      sillVent(f,x,.481,.612)
    }
    for(const [i,y] of [.118,3.866,7.119].entries()){
      const room=retain(placed(f,x,0,0,y),'guest-room')
      gasPendant(room,0,-2.399,i?3.062:3.552,2.247)
      if(first||i===2)continue
      if(x<0&&i===1)ledgerDesk(room,0,-2.366,-.095)
      else teaTable(room,0,-1.98,.141,i+1)
    }
  }
  const top=entrance(f,7.411,1.296,.647,false)
  const door=face(f,7.411,0)
  for(const k of sides){
    const p=placed(door,k*.909,.077,0,.377)
    flutedRespond(p,{width:.186,height:top-.377,depth:.149,flutes:5,cable:0,
      colour:buff,frontOnly:true})
    p.box(0,-.371,-.008,.237,.851,.256,sand)
    line(door,top-.219,abacus,sand,k*.909-.129,k*.909+.129)
  }
  entablature(retain(door,'door-head'),{y:top,width:2.251,depth:.312,height:.301,colour:cream,dentils:.097})
  pediment(door,{y:top+.295,z:.294,width:2.287,rise:.362,depth:.271,colour:buff})
  for(const y of [3.854,7.033])line(f,y-.125)
  line(f,.48,baseCourse,sand,-f.w/2,6.432)
  entablature(retain(f,'court-order'),{width:f.w,y:10.153,height:.498,depth:.127,
    colour:cream,modillions:.425})
  for(const k of sides){
    const x=k*4.5
    eavesGutter(f,8.966,10.66,.297,x)
    fallPipe(f,x+k*1.39,10.66,groundLevel(f,x+k*1.39),.297,.148)
    const g=retain(f,'verge')
    for(const j of sides){
      g.beam(x,12.737,.026,x+j*4.479,10.799,.026,.128,sand)
      g.beam(x,12.809,.026,x+j*4.493,10.863,.026,.071,pale)
    }
  }
}

export function courtWing(f,tint){
  const d=4.65,top=8.91
  const {front,ends,rear}=streetRange({id:'cornmarket/52-wing',period:1911,
    source:'Oxford History, 52 Cornmarket. OS city plate.',inferred:'Rear joinery and courtyard rooms.',
    depth:d,eaves:top,wall:material('ashlar',tint),roof:{rise:1.77,cover:slate},
    workroom:{openRoof:true,ceiling:top,level:f.datum},gableEnds:sides,
    endDepth:{'-1':.34,1:.34}},f)
  f.obstacle(0,-d/2,f.w,d)
  floors(front,d,[.124,3.269,6.023,top])
  // The rear is against the assembly wall. The east gable is
  // visible across the narrow court at the back of the hotel.
  for(const k of sides){
    const side=ends[k]
    for(const j of sides)for(const y of [1.78,4.716,7.438]){
      sash(side,'end-'+j+'-'+y,j*1.07,y,1.184,1.635,'stone')
      if(y<5)halfCurtain(face(side,0,-.344),j*1.07,y-.8,1.152,.69)
    }
    for(const y of [3.096,5.924])line(side,y,fascia)
    for(const y of [.124,3.269,6.023]){
      const t=retain(placed(side,0,0,0,y),'wing-room')
      t.box(0,1.471,-4.387,4.356,2.943,.134,silk)
      gasPendant(t,0,-1.597,2.587,1.993)
      if(y===.124)ledgerDesk(t,-.707,-1.467,.114)
    }
  }
  for(const g of [front,rear])eavesGutter(g,f.w,8.862)
}

// Frewin Hall side of the pair behind the robing rooms. The blank
// lower wall and the upper seven lights belong together. Retain
// that distinction even on the more sheltered western return.
export function gardenService(s){
  for(const [x,z,X,Z,h,d,name] of [[208.23,257.53,228.06,250.63,6.14,7.25,'garden'],
    [209.95,264.61,230.44,257.47,7.51,6.46,'garden-rear']]){
    const a=(x+X)/2,b=(z+Z)/2
    const f=placed(s.level(a,b),a,b,Math.atan2(Z-z,x-X),0)
    f.w=Math.hypot(X-x,Z-z)
    const {front,ends}=streetRange({id:'clarendon/'+name,period:1911,
      source:'OS city plate, Oxford History, 52 Cornmarket.',inferred:'Garden lights, returns and service uses.',
      depth:d,eaves:h,wall:red,roof:{rise:1.89,cover:slate},gableEnds:sides,
      frontDepth:.321,endDepth:{'-1':.321,1:.321},
      workroom:{openRoof:true,ceiling:h,level:f.datum}},f)
    f.obstacle(0,-d/2,f.w,d)
    floors(front,d,[.117,3.047,h])
    const flank=ends[1]
    for(const j of sides)for(const y of [1.83,4.47])sash(flank,'end-'+j+'-'+y,j*1.61,y,1.16,1.63)
    line(flank,2.866)
    line(flank,.512,baseCourse)
    if(h<7){
      for(let j=-3;j<=3;j++){
        const x=j*2.91
        sash(front,'upper-'+j,x,h-1.64,1.59,1.87)
        sillVent(front,x,.362,.64)
        gasPendant(front,x,-2.381,h-.19,5.062)
        if(j%2===0)halfCurtain(face(front,0,-.34),x,h-2.56,1.553,.838)
      }
      line(front,2.866)
      line(front,.512,baseCourse)
    }
    for(const end of h<7?[front,flank]:[flank]){
      for(const k of sides){
        const q=k*(end.w/2-.153)
        for(let j=0;j<Math.floor(h/.49);j++)end.box(q,.258+.49*j,.019,
          j%2?.325:.445,.463,.107,pale)
      }
    }
    // Timber bed under the ridge tiles.
    f.box(0,h+1.874,-d/2,f.w,.152,.167,elm)
    stack(f,-7.68,h+1.89,-d/2,2,red)
    eavesGutter(front,f.w,h-.089)
    for(const k of sides)fallPipe(front,k*(f.w/2-.603),h-.089,groundLevel(front,k*(f.w/2-.603)))
  }
}
