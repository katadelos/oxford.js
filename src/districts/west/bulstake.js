import {profiledStreet} from '../../survey/streetProfile.js'
import {facade,facingDepth} from '../../core/facade.js'
import {framedSash} from '../../core/sash.js'
import {entrance} from '../../architecture/door.js'
import {Color} from 'three'
import {pairedTerrace} from '../../architecture/terrace.js'
import {flatArch} from '../../architecture/masonry/brickwork.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings,profiledSupport} from '../../architecture/nearby.js'
import {material,masonry} from '../../architecture/materials.js'
import {gradedSill,run,wall,brick,slate,sides,face,pitch,iron,stack,sash,door,pane} from '../../architecture/range.js'
import {terrace,works,range,worksLight,loading} from './thomasFabric.js'

// Botley OS 25-inch, plots 42, 44 and 240, c.1914. The side streets
// have solid building lines but no separate dotted kerbs. Infer narrow
// flags within those lines. The yard entrance stops at the weighbridge.
export const bulstakeRoads=[
  profiledStreet([[-1405,256,4.9,1.32,1.32],[-1402.5,267,4.9,1.32,1.32],
    [-1404.8,296,4.8,1.96,2.02],[-1412.5,378.5,4.8,2.06,2.11]],true),
  profiledStreet([[-1343,267,4.8,1.24,1.24],[-1338.3,277,4.8,1.24,1.24],
    [-1340.6,301,4.8,1.27,1.27],[-1348.4,385.3,4.7,1.27,1.27]],true),
  [[[-1337,267.7],[-1336.2,259],[-1333.6,253],[-1324,244],[-1320,235]],3.5,false]
]

// Oxfordshire Gardens Trust, Oatlands report p 4, 1876 and 1899 plans.
// Graham, Oxford housing study (1985), PDF p 134, Hester's 16 ft lots.
// Earth plan and south oblique (-1373,321) confirm paired rear wings
// and breaks in the ridges. Period paint colours inferred.
// Butler Sherborn, 24 Duke Street, brochure 496625 pp 1–2. East-facing
// end pair, side access, buff brick with red reveals, dark diaper courses,
// paired entrances, two upper sashes. The plan shows a 4.3 m clear front
// room and 2.3 m rear wing. Omit the later kitchen extension.
// Thomas Merrifield, 29 Earl Street, 6 Dec 2025 p 1. Single upper sash,
// segmental brick heads beside flat gauged heads. Omit modern painted
// bases. Applying the surviving details to adjacent runs is an inference.
const soot='#413735',rubber='#974e34',stock='#d2a977',white='#e1d6bb'
function head(f,x,y,w,duke,flat){
  for(let j=-4;j<=4;j++){
    const t=j/4.5,rise=flat?0:.07*(1-t*t)
    f.box(x+t*w/2,y+.12+rise,.022,w/9-.006,.235,.096,
      duke?(j%2?soot:stock):flat?white:rubber,0,-t*.25)
  }
}

function light(f,x,y,w,h,frame,duke,flat){
  const inset=f.cut(x,y,w,h)
  framedSash(f.box,x,y,0,w,h,pane,frame,frame,2,2,1,inset)
  if(duke)for(const k of sides)f.box(x+k*(w/2+.128),y,.012,.11,h+.19,.06,rubber)
  head(f,x,y+h/2+.086,w+.28,duke,flat)
}

function doorway(f,x,paint,duke,flat){
  f.cut(x,1.28,.94,2.36)
  entrance(f.box,x,-.018,.88,1.98,paint,paint)
  f.box(x,2.345,-.072,.88,.224,.04,{inset:pane})
  f.box(x,2.48,.014,1.04,.065,.11,paint)
  if(duke)for(const k of sides)f.box(x+k*.563,1.24,.023,.14,2.51,.1,rubber)
  head(f,x,2.51,1.22,duke,flat)
  f.box(x,.038,.152,1.12,.143,.42,'#a09280')
}

function cottages(a,b,A,B,counts,depth,yard,duke=false){
  const n=counts.reduce((sum,v)=>sum+v,0)
  let done=0
  for(const [i,count] of counts.entries()){
    const start=done/n,end=(done+count)/n
    const f=run(a+(A-a)*start,b+(B-b)*start,a+(A-a)*end,b+(B-b)*end)
    const w=f.w/count,h=5.48+i%2*.18,rise=depth*.31
    const c=(duke?['#b99368','#ac805b','#be9b73']:['#99573b','#a26544','#915338'])[i]
    const back=face(f,0,-depth,Math.PI)
    masonry(f,0,h/2-.54,-(depth+facingDepth)/2,f.w,h+1.08,depth-facingDepth,c,0,'brick')
    f.cut=facade(f,f.w,h,-1.08,(...args)=>masonry(f,...args,c,0,'brick'))
    f.block(0,-depth/2,f.w,depth)
    pitch(f,0,h,-depth/2,f.w,depth,rise,slate,c)
    for(const g of [f,back])g.box(0,h-.03,.13,f.w,.122,.16,iron)
    if(duke){
      for(const y of [2.59,3.09,h-.32]){
        f.box(0,y,.013,f.w,.082,.053,rubber)
        for(let j=0;j<f.w/.46-1;j++)f.box(-f.w/2+.21+j*.46,y,.048,.216,.081,.035,soot)
      }
      for(let j=0;j<f.w/.33-1;j++)f.box(-f.w/2+.16+j*.33,h-.17,.087,.16,.14,.18,stock)
    }else f.box(0,2.62,.022,f.w,.085,.095,c)
    for(let j=0;j<count;j++){
      const x=(j+.5-count/2)*w,k=j%2?-1:1
      const u=x+k*(w/2-.74),v=x-k*.85,flat=!duke&&i===1
      const frame=duke&&j%3===0?'#543d34':white
      doorway(f,u,['#3a403a','#5e3028','#34373b','#394d50'][(done+j)%4],duke,flat)
      light(f,v,1.62,1.02,1.53,frame,duke,flat)
      light(f,v,h-1.23,.92,1.49,frame,duke,flat)
      if(duke)light(f,x+k*.99,h-1.23,.85,1.49,frame,true,false)
      if(j%2===0){
        f.cyl(x-w/2+.1,h/2,.164,.052,.052,h,iron,7)
        stack(face(f,x-w/2+.36,-depth/2,Math.PI/2),0,h+rise-.15,0,4,c)
      }
      sash(back,-v,1.53,1,1.4,2)
      sash(back,-v,h-1.31,.94,1.33,2)
      // Scullery pairs share a transverse roof behind the stair side.
      const width=2.42,length=duke?3.36:2.94
      const wing=face(back,-x-k*(w-width)/2,length)
      wing.w=width
      const tall=duke||i===1
      const top=tall?4.64:2.66
      masonry(wing,0,top/2-.47,-length/2,width,top+.94,length,c,0,'brick')
      wing.block(0,-length/2,width,length)
      if(j%2===0){
        const pair=j+1<count
        pitch(face(wing,pair?-width/2:0,-length/2,Math.PI/2),0,top,0,length,
          pair?2*width:width,pair?1.04:.6,slate,c)
      }
      door(wing,.48,.91,2.25,'#46483d')
      sash(wing,-.62,1.47,.61,.93,1)
      if(tall)sash(wing,0,3.64,.84,1.11,2)
      back.box(-x-w/2,.48,yard/2,.14,1.41,yard,'#80654e')
      back.block(-x-w/2,yard/2,.14,yard,false)
    }
    f.box(-f.w/2,.48,-depth-yard/2,.14,1.41,yard,'#80654e')
    f.block(-f.w/2,-depth-yard/2,.14,yard,false)
    f.box(0,.48,-depth-yard,f.w,1.41,.14,'#80654e')
    f.block(0,-depth-yard,f.w,.14,false)
    done+=count
  }
}

// Earl Street, 1914. OS Botley 25-inch, immediately north of plot 44.
// The back line steps in behind the east arches. Longer returns occupy
// the stair side there. The west returns are much shorter and intermittent.
// Street View, March 2026, looking across the street at survey southings
// 303, 313, 323, 333, 343, 353, 363 and 373. Group names describe the
// surviving fabric. Neither original contractors nor paint are established.
const buff='#c09b68',blue='#514547',chalk='#d8c6a4'
const paints=['#3a403a','#5e3028','#34373b','#394d50']

function pointedEntry(f,x,id,sill,paint,tint){
  // Square door below a pointed fixed light. Close the shoulders of the
  // rectangular cut right up to the curved soffit, leaving the pane recessed.
  const spring=sill+2.02,r=.49,h=.55
  f.door({id,x,width:2*r,height:2.02,sill,paint,trim:white})
  f.cut(x,spring+h/2,2*r,h)
  f.box(x,spring+h/2,-.094,2*r,h,.03,{inset:pane})
  const path=archPath(x,spring,r,h,true,8),quad=mouldings(f)
  const dress=new Color(buff),field=new Color(tint)
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[u,v]=path[i]
    quad(field,[a,b,0],[u,v,0],[u,spring+h,0],[a,spring+h,0])
  }
  section([[x-r,sill],...path,[x+r,sill]],
    [[0,-.093],[0,.002],[.038,.046],[.086,.046],[.094,.023],[.164,.023],[.164,-.007]],
    (...points)=>quad(dress,...points))
  for(const k of sides)f.box(x+k*(r+.083),spring-.062,.024,.203,.084,.111,chalk)
}

function earlYard(model,rear,plot,length,yard,wall){
  const {id,x,width,hand,window}=plot
  const win={kind:'sash',x:-window,width:.95,lights:2,rows:2}
  rear.opening({...win,id:id+'-chamber',y:4.03,height:1.35})
  rear.opening({...win,id:id+'-kitchen',y:1.55,height:1.31})
  if(length){
    const w=2.19,h=2.62
    const g=face(rear,-x-hand*(width-w)/2,length)
    g.box(0,h/2-.5,-(length+facingDepth)/2,w,h+1,length-facingDepth,wall)
    g.block(0,-length/2,w,length)
    // Mono-pitches drain into the open strip on the kitchen side.
    const slope=.29
    g.box(0,h+.32,-length/2,Math.hypot(w,.64)+.16,.1,length+.19,slate,0,-hand*slope)
    const end=model.elevation(id+'-washhouse',g,{width:w,base:-1,top:h,wall,skin:true})
    const high=-hand*w/2,quad=mouldings(g,1600),clay=new Color(wall.tint)
    quad(clay,[high,h,0],[-high,h,0],[high,h+.64,0])
    quad(clay,[high,h,0],[high,h,-length],[high,h+.64,-length],[high,h+.64,0])
    end.door({id:'yard',x:hand*.49,width:.81,height:1.99,kind:'boarded',paint:'#46483d',trim:'#54473a'})
    end.opening({id:'light',x:-hand*.57,y:1.54,kind:'casement',width:.61,height:.93,lights:1,rows:2})
  }else rear.door({id:id+'-yard',x:-plot.door,width:.87,height:2.02,kind:'boarded',paint:'#524638'})
  const edge=-x-width/2
  rear.box(edge,.43,yard/2,.11,1.46,yard,'#80654e')
  rear.block(edge,yard/2,.11,yard,false)
}

function earlRange(id,from,to,depth,eaves,firstHand,wings,tint,style){
  const f=run(...from,...to),wall=material(style==='stone'?'rubble':style==='double'?'render':'brick',tint)
  const rise=depth*.315,west=id.startsWith('west')
  const {building:model,front,rear,plots}=pairedTerrace(f,{
    id:'earl-street/'+id,period:1914,storeys:2,
    source:'OS 25-inch Botley, north of 44. Earl Street, Street View March 2026, 303–373 m south.',
    inferred:'Group breaks from surviving fabric. Ridge heights, rear uses, joinery colours and treatment of the east side gate.',
    width:f.w,depth,eaves,base:-1.08,wall,roof:{type:'pitched',rise,cover:slate},
    houses:wings.length,doorInset:.73,windowFraction:.167,firstHand
  })
  const yard=(west?27.75:26.15)-depth
  if(id==='west-diaper'||id==='east-stock'||id==='east-double'){
    rear.box(f.w/2,.43,yard/2,.11,1.46,yard,'#80654e')
    rear.block(f.w/2,yard/2,.11,yard,false)
  }
  rear.box(0,.46,yard,f.w,1.47,.12,'#80654e')
  rear.block(0,yard,f.w,.12,false)
  for(const g of [front,rear])g.box(0,eaves-.043,.111,f.w,.128,.168,iron)
  const band=(y,height,c)=>front.course({y,height,z:.004,depth:.024,material:material('brick',c)})
  const bracketed=style==='corbel',round=style==='round'||style==='round-double',pointed=style==='pointed'
  if(bracketed||round||pointed||style==='stock')band(2.94,.215,buff)
  if(style==='blue')band(2.91,.239,blue)
  if(style==='diaper')for(const y of [1.59,2.72,2.95,3.25,4.53])band(y,.073,blue)
  // Set the two courses of the eaves brackets and the smaller sill
  // supports back into the brick face, leaving their soffits visible.
  function bracket(x,y,colour,profile){
    const draw=profiledSupport(front,(dy,r,d)=>[
      [x-r,y+dy,0],[x-r,y+dy,d],[x+r,y+dy,d],[x+r,y+dy,0]
    ])
    draw(colour,profile)
  }
  const clay=new Color(buff),stone=new Color(chalk)
  if(bracketed||round){
    const spacing=bracketed?.435:.226
    for(let j=0;j<Math.floor(f.w/spacing);j++){
      const x=(j+.5)*spacing-f.w/2
      const base=bracketed?[[-.36,.054,0],[-.36,.054,.082],[-.24,.054,.082]]:[[-.24,.054,0]]
      bracket(x,eaves,clay,[...base,[-.24,.054,.14],[-.104,.054,.14]])
    }
  }
  const flat=style==='gauged',plain=style==='double'||style==='stone'||style==='blue'||style==='plain'
  function lintel(x,y,width){
    if(plain)front.box(x,y+.088,.009,width+.26,.176,.046,chalk)
    else flatArch(front,{width,positions:[{x,y}],field:tint,
      brick:flat?chalk:style==='red'?rubber:buff,camber:flat?0:.064})
  }
  for(const plot of plots){
    const {index:i,door:u,window:v,id,hand:k,x,width}=plot
    const sill=gradedSill(f,u,1.16,.151),paint=paints[i%paints.length]
    if(pointed)pointedEntry(front,u,id+'-entry',sill,paint,tint)
    else{
      const fanHeight=round?.545:.312
      front.door({id:id+'-entry',x:u,width:.96,height:2.02,sill,paint,trim:white,
        fanlight:round?'round':'square',fanHeight})
      if(round){
        const quad=mouldings(front),clay=new Color(buff)
        section(archPath(u,sill+2.095,.505,.443,false,9),
          [[0,-.02],[0,.033],[.157,.033],[.157,-.01]],(...points)=>quad(clay,...points))
      }else lintel(u,sill+2.02+fanHeight,.96)
    }
    front.box(u,sill-.177,.124,1.156,.176,.414,'#9f917a')
    function window(name,axis,y,w,h,lights=2){
      front.opening({id:id+'-'+name,x:axis,y,kind:'sash',width:w,height:h,lights,rows:flat?4:2})
      lintel(axis,y+h/2,w)
      if((bracketed||round)&&name!=='parlour')for(const sign of sides)
        bracket(axis+sign*(w/2-.081),y-h/2,stone,
          [[-.2,.052,0],[-.2,.052,.063],[-.125,.052,.113],[-.125,.064,.137],[-.042,.064,.137]])
    }
    const broad=bracketed&&i===plots.length-1
    window('parlour',v,1.614,broad?1.95:style==='pair'?1.38:1.073,1.602,broad?4:2)
    const upper=eaves-(bracketed?1.42:round?1.31:1.187)
    window('bedroom',v,upper,.969,1.474)
    if((bracketed&&i<2)||style==='double'||style==='round-double')
      window('landing',x+k*.971,upper,.837,1.474)
    if(i===0||k===1){
      const edge=x-width/2
      front.cyl(edge+.048,eaves/2,.118,.048,.048,eaves,iron,7)
      if(k===1)stack(face(f,edge+.345,-depth/2,Math.PI/2),0,eaves+rise-.37,0,4,tint)
    }
    if(i===plots.length-1&&k===-1&&(id==='east-pointed'||style==='gauged'))
      stack(face(f,f.w/2-.345,-depth/2,Math.PI/2),0,eaves+rise-.37,0,2,tint)
    earlYard(model,rear,plot,wings[i],yard,wall)
  }
}

// Distances follow each independent OS frontage, left to right. Wing
// lengths read from the toe of each return, zero leaves an open yard.
export function earlStreet(){
  const west=run(-1417,378,-1409.2,295.4),east=run(-1400.5,296.3,-1408.1,379.1)
  const w=d=>west.survey(d-west.w/2,0),e=d=>east.survey(d-east.w/2,0)
  earlRange('west-diaper',w(0),w(9.06),6.1,5.39,-1,[2.79,2.22],'#a46749','diaper')
  earlRange('west-plain',w(9.06),w(23.8),6.38,5.46,-1,[2.25,2.28,2.17],'#a46447','plain')
  earlRange('west-stone',w(23.8),w(28.4),6.37,5.58,-1,[1.98],'#cdb693','stone')
  earlRange('west-double',w(28.4),w(33.38),6.47,5.52,1,[4.02],'#c5af92','double')
  earlRange('west-corbel',w(33.38),w(55.69),6.56,5.71,-1,[0,3.23,3.23,2.66],'#a75d40','corbel')
  earlRange('west-red',w(55.69),w(65.37),6.71,5.47,1,[2.6,2.6],'#a15c3c','red')
  earlRange('west-gauged',w(65.37),w(west.w),7.56,5.61,1,[2.96,2.96,3.02,3.02],'#a46246','gauged')
  earlRange('east-stock',e(0),e(10.5),7.78,5.63,-1,[2.42,2.42],'#a15f43','stock')
  earlRange('east-pair',e(10.5),e(20.01),7.92,5.48,1,[1.91,1.91],'#92704e','pair')
  earlRange('east-red',e(20.01),e(26.22),7.86,5.43,1,[2.02],'#96704e','red')
  earlRange('east-round',e(26.22),e(36.23),7.14,5.69,1,[3.14,3.14],'#a45c42','round')
  earlRange('east-single',e(36.23),e(40.88),6.48,5.57,-1,[4.65],'#9e593f','pointed')
  earlRange('east-pointed',e(40.88),e(49.42),6.47,5.58,1,[4.8,4.8],'#a1553e','pointed')
  // Timber gate visible at 343 looking east. OS fill does not resolve
  // whether open to the sky in 1914. Keep the private threshold closed.
  const gate=run(...e(49.42),...e(50.56))
  gate.box(0,.698,-.52,gate.w,1.74,.083,'#614d38')
  gate.block(0,-.52,gate.w,.083,false)
  gate.box(0,1.567,-.52,gate.w,.075,.136,'#705941')
  earlRange('east-double',e(50.56),e(60.11),6.62,5.65,1,[4.7,4.7],'#9b593d','round-double')
  earlRange('east-blue',e(60.11),e(east.w),6.71,5.44,1,[4.52,4.52,4.76,4.76,4.48],'#9b583b','blue')
}

function slip(a,b){
  // OS labels two six-metre slips. Timber ways and winch posts
  // are conjectural. Take the toe down below the modelled pool.
  const f=run(a-9,b-.85,a+2,b+.19)
  // EA 1 m DTM, head of each slip about 57.4 m OD.
  const head=-6.56-f.height,fall=1.52
  for(let i=0;i<24;i++){
    const t=(i+.5)/24
    f.box((t-.5)*f.w,head+.1-t*fall,0,f.w/24+.01,.24,5.76,'#846c52')
  }
  for(const k of sides){
    f.beam(-5.5,head+.29,k*1.42,5.5,head+.29-fall,k*1.42,.17,'#463e33')
    for(const x of [-5,-1,3])f.cyl(x,head-.44-(x+5.5)*fall/11,k*2.92,.15,.18,2.14,'#563e2d',8)
  }
}

export function bulstake(){
  earlStreet()
  cottages(-1352.5,384.4,-1344.8,300.8,[5,6,6],7.4,19.2,true)
  cottages(-1334.2,280.4,-1344.3,386.1,[4,6,6,6],7.9,16.5,true)
  // Botley Road has two staggered pairs west of Earl Street and a
  // longer terrace between the junctions. Leave the corner yards open.
  terrace(-1423.3,270.1,-1431.7,269.3,2,9.65,5.9,brick,{yard:12})
  terrace(-1406.9,272.6,-1423.3,271,3,8.54,5.75,'#ae8057',{yard:12})
  terrace(-1342.8,278.15,-1398.1,272.9,10,8.33,5.9,'#ac704b',{yard:12})
  terrace(-1415.6,254.6,-1404.8,255.6,2,10.6,5.81,brick)
  works(-1269.6,302.6,-1268.4,290.7,5.62,4.62,3)
  works(-1260.7,305.8,-1259.5,291.3,5.32,3.48,3)

  // Corporation Wharf. Gate, weighing platform (W.M.), square store,
  // riverside office and narrow sheds on the upstream boundary.
  wall(-1351.4,261.4,-1337,141,1.35)
  wall(-1347.5,229.6,-1329,231.5,1.22)
  wall(-1316.4,233,-1296.6,235.2,1.22)
  // OS plot 42 shows stepped footprints on both sides of W.M.
  // The small wings, T plan and open yard are mapped. Uses, roof
  // pitches and opening arrangements are inferred from access.
  const lodge=run(-1337.6,240.1,-1331.3,241)
  range(lodge,5.64,3.16,1.62,brick,slate)
  door(lodge,1.73,1,2.28,'#324236')
  sash(lodge,-1.04,1.66,1.39,1.56,2)
  sash(face(lodge,lodge.w/2,-2.81,Math.PI/2),0,1.63,1.45,1.42,2)
  stack(lodge,-2.45,4.66,-2.82,2,brick)
  works(-1342.8,239.1,-1337.8,239.8,4.04,2.57,1)
  const store=run(-1314.4,232.2,-1306.4,233.1)
  range(store,8.06,4.21,2.11,brick,slate,1)
  loading(store,0,0,3.24,3.17)
  for(const k of sides)worksLight(store,2.95*k,2.28,1.08,1.57)
  worksLight(store,0,4.73,1.29,.75)
  works(-1316.1,236.3,-1306.9,237.4,2.45,2.74,3)
  works(-1316.6,239.5,-1315,239.7,3.19,2.4,1)
  works(-1310.1,242,-1307.6,242.3,4.85,2.47,1)
  const cross=run(-1317.3,248.1,-1308,249.2)
  range(cross,4.94,3.6,1.5,brick,slate)
  for(const k of sides)sash(cross,k*3.53,1.73,1.13,1.56,2)
  const porch=run(-1315.2,252.1,-1310.8,252.62)
  range(porch,3.68,3.11,1.45,brick,slate,1)
  door(porch,-1.01,1.01,2.29,'#344642')
  sash(porch,.93,1.61,1.05,1.4,2)
  works(-1322.8,148.7,-1332.6,142.4,5.38,3.18,3)
  works(-1335.5,172,-1333.1,153,4.1,3.24,6)
  const hut=run(-1328.9,229,-1326.3,230.1)
  range(hut,4.4,2.65,.78,brick,slate)
  door(hut,0,.94,2.24,'#4f4132')
  sash(face(hut,hut.w/2,-2.2,Math.PI/2),0,1.52,1.68,1.07,3)
  const scale=run(-1322.3,235.8,-1319.5,230.2)
  scale.box(0,.075,0,scale.w,.14,2.58,'#514c44')
  slip(-1291.2,187.2)
  slip(-1295,225.6)
}
