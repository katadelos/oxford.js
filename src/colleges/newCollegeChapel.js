import {Color} from 'three'
import {wykeham as at} from '../survey/eastSurvey.js'
import {world} from '../survey/southRoads.js'
import {bed} from '../landscape/cover.js'
import {tree} from '../landscape/trees.js'
import {site} from '../core/site.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides,pitch,surface,lead,slate,oak,iron} from '../architecture/range.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {cuspedHead,roundel} from '../architecture/gothic/tracery.js'
import {archPath,section} from '../architecture/profiles.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {mouldings} from '../architecture/nearby.js'
import {pendant} from './newCollegeIron.js'

// Early 1914. Local OS 25-inch plan and inherited EA DSM/DTM heights.
// Cornell A.D. White 1813.001/5t1k and New College, Front Quad
// crenellated shadow: five four-light choir bays, transom continued
// through the main lights only. The return has two groups of three,
// no intermediate stone rail. The link hides the west part of the end.
const source='OS 25-inch, Cornell 1813.001/5t1k, New College Front Quad and Cloisters, Victorian Web Oxford/new/4 and 5 c.1909'
const stone='#c7b291',trim='#dbc7a6',edge='#a28d72'
const wall=material('ashlar',stone),base=-1.24
const roof=17.85
function range(id,s,width,depth,eaves,inferred){
  return building(s,{id:'new-college/'+id,width,depth,eaves,wall,base,period:1914,source,inferred})
}
function parapet(f){
  f.box(0,roof-.2,.07,f.w,.22,.44,edge)
  f.box(0,roof-.04,.11,f.w,.15,.58,trim)
  f.box(0,roof+.55,0,f.w,1.08,.4,wall)
  f.box(0,roof+1.12,.01,f.w+.035,.14,.52,trim)
  for(let i=.8;i<f.w;i+=1.61)f.box(i-f.w/2,roof-.36,.13,.19,.28,.39,edge)
}
function piers(order,f,axes){
  order.buttresses(f,{axes,base,pinnacle:{z:.37,width:.77,shaft:2.42,height:2.3,crockets:6},
    stages:[{top:.51,width:1.31,depth:1.81},{top:4.39,width:1.15,depth:1.64,weather:.42},
      {top:8.64,width:1.04,depth:1.34,weather:.62},{top:12.98,width:.95,depth:1.12,weather:.46},
      {top:17.94,width:.89,depth:.91,weather:.27}]})
}
function light(order,f,id,x,width,lights,sill,head,rise,rail=false){
  const height=head-sill,spring=height-rise
  const design={lights:Array.from({length:lights},(_,i)=>({
    tiers:[
      ...(rail?[{head:8.48-sill,rise:.44,cusps:3,rail:.16}]:[]),
      {head:spring-.19,arch:.49,rise:.49,cusps:3},
      {lights:[i?{rise:.27,cusps:3}:{},i===lights-1?{}:{rise:.27,cusps:3}],mullion:.078}
    ]
  })),mullion:.155}
  // A heavier fork over each bank of three on the transept return.
  if(lights===6){
    const bank={tiers:[{head:spring+.37,arch:1.28,lights:Array.from({length:3},()=>({rise:.42,cusps:3}))},
      {lights:[{},{rise:.24,cusps:3},{rise:.24,cusps:3},{}],mullion:.072}]}
    design.lights=[bank,bank]
    design.mullion=.208
  }
  order.window(f,{id,x,width,height,sill,rise,design,bars:rail?1:0,lights,
    glass:material('glass',rail?'#434249':'#40464b'),pitch:.33})
  order.label(f,{x,spring:head-rise,width:width+.13,rise:rise+.062,stops:false})
  f.box(x,sill-.081,.07,width+.39,.151,.35,trim)
}
function chapel(atSite){
  const q=atSite(30.17,-41.7),w=31.68,d=12.04
  const choir=range('chapel/choir',q,w,d,roof,'North spacing reflected from court, colour of glass generalised')
  const order=gothicOrder(q,{stone,trim,edge})
  q.block(0,-d/2,w,d)
  pitch(q,-7.265,roof,-d/2,w+14.53,d,2.98,lead,wall)
  q.box(0,roof-.13,-d/2,w,.26,d,wall)
  for(const k of sides){
    const f=choir.elevation(k>0?'court':'slype',k>0?q:face(q,0,-d,pi),{skin:true})
    for(let j=-2;j<=2;j++)light(order,f,'choir-'+(j+3),j*w/5,4.55,4,4.48,16.24,2.69,true)
    piers(order,f,Array.from({length:5},(_,i)=>k*(i-1.5)*w/5))
    f.box(0,4.27,.114,w,.193,.38,trim)
    parapet(f)
  }
  // Hall closes the choir at the east. The central twelve metres of
  // the ante-chapel east wall remain entirely open into the choir.
  const a=atSite(7.065,-36.27)
  const cross=range('chapel/ante',a,14.53,27.63,roof,'West and north light dimensions and subdivision estimated')
  a.block(0,-13.815,14.53,27.63)
  for(const [z,length] of [[0,5.43],[-17.47,10.16]]){
    pitch(face(a,-7.265,z-length/2,-pi/2),0,roof,-7.265,length,14.53,1.31,lead,wall)
  }
  a.box(0,roof-.12,-13.815,14.53,.24,27.63,wall)
  const side=(id,x,z,turn,width)=>{
    const f=cross.elevation(id,face(a,x,z,turn),{width,skin:true})
    parapet(f)
    return f
  }
  const end=side('south',0,0,0,14.53)
  light(order,end,'over-link-return',3.69,4.32,3,4.39,16.6,2.06,true)
  // The west respond sits on the link wall above the cloister arch.
  // The eastern pier returns beside that arch. Keep its foot back
  // from the through line (1.50 m from the chapel face).
  order.buttresses(end,{axes:[.43],id:'link-respond',base:12.45,collision:false,
    stages:[{top:17.94,width:.89,depth:.91,weather:.27}],
    pinnacle:{z:.37,width:.77,shaft:2.42,height:2.3,crockets:6}})
  order.buttresses(end,{axes:[6.61],base,
    stages:[{top:.51,width:1.31,depth:.98},{top:4.39,width:1.15,depth:.9},
      {top:8.64,width:1.04,depth:.82},{top:12.98,width:.95,depth:.74},
      {top:17.94,width:.89,depth:.66}],
    pinnacle:{z:.29,width:.77,shaft:2.42,height:2.3,crockets:6}})
  const north=side('north',0,-27.63,pi,14.53)
  light(order,north,'north-window',0,7.73,6,3.14,16.5,3.31)
  piers(order,north,[-5.84,5.84])
  const court=side('court',7.265,-2.715,pi/2,5.43)
  light(order,court,'six-light',.38,4.2,6,4.42,16.3,2.34)
  piers(order,court,[-2.21])
  const slype=side('slype',7.265,-22.55,pi/2,10.16)
  light(order,slype,'north-arm',-1.52,4.09,4,3.24,16.36,2.51)
  light(order,slype,'north-end',2.43,2.56,2,3.24,16.36,1.84)
  piers(order,slype,[4.55])
  const west=side('cloister',-7.265,-13.815,-pi/2,27.63)
  light(order,west,'reynolds',2.365,8.66,7,7.32,16.8,3.07)
  for(const x of [-7.46,10.08])light(order,west,x<0?'north':'south',x,4.43,4,7.44,16.45,2.37)
  piers(order,west,[-13.16,-3.69,7.68,13.15])
  order.finish()
}

// Matthison, View from Cloisters and ESC, New College Cloisters,
// Artistic Colored Views of Oxford c.1909 (Victorian Web new/4,5).
// Three cusped lights on a low seat, open eyes flanking a divided
// centre. ESC shows a way out through the north arcade. Its station
// is estimated. ADS Vernacular Architecture Group dendrochronology
// record 4082 gives eight by twelve bays, deep buttresses and a
// pointed common-rafter wagon roof. Rib section and spacing inferred.
function screen(g,width,height,gate){
  const trace=stoneTrace(mouldings(g,1250)),r=width/2
  const block=[[-r,0],[-r,height],[r,height],[r,0]]
  const openings=[]
  if(gate)openings.push([[-r+.04,.02],...archPath(0,height-.98,r-.04,.93,true,16),[r-.04,.02]])
  else{
    const step=(width-.10)/3,half=step/2-.065
    for(let i=-1;i<=1;i++){
      const x=i*step,y=i?1.54:1.81
      openings.push([[x-half,.015],...cuspedHead(x,y,half,.46,3),[x+half,.015]])
      if(i)openings.push(roundel(x,2.34,Math.min(half-.036,.236),4))
    }
    for(const k of sides){
      const x=k*(half+.045)/2,h=half/2-.027
      openings.push([[x-h,2.38],...archPath(x,2.74,h,.253,true,8),[x+h,2.38]])
    }
  }
  const body=new Color(stone),lip=new Color(trim)
  for(const z of [0,-.16])trace.plane(body,z,block,openings)
  for(const path of openings){
    const throat=insetContour(path,.034)
    trace.bevel(lip,path,0,throat,-.042)
    trace.bevel(body,throat,-.042,throat,-.118)
    trace.bevel(lip,throat,-.118,path,-.16)
  }
}
function arcade(order,f,id,x,width,gate=false){
  const sill=gate?0:.847,height=gate?3.08:3.16,rise=gate?.98:1.29
  f.opening({id,x,width,height,kind:'tracery',lights:gate?1:3,y:sill+height/2,rise,bars:0},()=>{
    order.repeat(f,x,sill,0,['arcade',width,gate],g=>screen(g,width,height,gate))
  })
  order.label(f,{x,spring:sill+height-rise,width:width-.04,rise:rise-.033,drop:sill+height-rise-.24})
}
function gallery(order,g,f,id,w,n,{end=0,gate=-1,entry=false}={}){
  const d=4.95,length=w+2*end
  const model=range('cloister/'+id,f,length,d,4.55,'North door position and roof sections estimated, 8 by 12 bays after ADS VAG 4082')
  const front=model.elevation('green',f,{skin:true,width:w})
  // The street sides of the cloister and barn enclose the dark
  // turn into the gate (Oxford Heritage Walks III, p.35).
  const outside=id==='south'||id==='west'?material('rubble','#91816c'):wall
  const back=model.elevation('outer',face(f,0,-d,pi),{wall:outside,skin:true})
  f.footprint(0,-d/2,length,d)
  // Preserve the inherited passage centre 3.20 m from the south
  // corner. Reserve the full jamb and its return before spacing lights.
  const step=(w-(entry?4.72:0))/n
  function seat(x,width){
    f.obstacle(x,0,width,.59)
    f.box(x,.42,-.16,width,.79,.65,wall)
    f.box(x,.8,-.17,width,.103,.74,trim)
    f.box(x,.31,-.51,width,.57,.44,wall)
    f.box(x,.59,-.51,width,.106,.51,trim)
  }
  for(let i=0;i<=n;i++){
    const x=i*step-w/2
    f.box(x,2.18,.009,.426,4.31,.49,wall)
    for(const y of [.76,3.89])f.box(x,y,.019,.495,.145,.572,trim)
    if(i===n)break
    const centre=x+step/2
    arcade(order,front,'bay-'+(i+1),centre,step-.44,i===gate)
    if(i!==gate)seat(centre,step)
  }
  if(entry){
    const u=10.92
    arcade(order,front,'quad',u,2.52,true)
    arcade(order,back,'passage',-u,2.52,true)
    for(const z of [0,-d]){
      f.obstacle(-2.23,z,23.82,.43)
      f.obstacle(13.15,z,1.94,.43)
    }
  }else f.obstacle(0,-d+.12,length,.42)
  // At the four square corners the walk carries on past the first
  // light to the end gable, returning inside the blind outer wall.
  if(end)for(const k of sides){
    const cap=model.elevation(k<0?'left':'right',face(f,k*length/2,-d/2,k*pi/2),{width:d,skin:true})
    cap.obstacle(0,-.12,d,.38)
    cap.box(0,.54,0,d,.18,.39,trim)
    cap.box(0,4.17,0,d,.18,.39,trim)
  }
  for(const y of [.54,4.17])back.course({y,z:0,height:.18,depth:.39,material:trim})
  f.box(0,4.32,.046,w,.23,.52,trim)
  order.buttresses(front,{axes:Array.from({length:n-1},(_,i)=>(i+1)*step-w/2),
    base,stages:[{top:.81,width:.61,depth:.93},{top:3.61,width:.51,depth:.74,weather:.51},
      {top:4.23,width:.44,depth:.35,weather:.32}]})
  const rib=archPath(0,3.93,2.35,1.59,true,10)
  const count=Math.ceil(length/.52)
  for(let i=0;i<count;i++){
    const x=length*((i+.5)/count-.5)
    order.repeat(f,x,0,-d/2,'wagon',g=>{
      const draw=mouldings(g,320),colour=new Color(oak)
      section(rib,[[-.036,-.052],[-.058,-.03],[-.058,.03],[-.036,.052],[.08,.052],[.08,-.052],[-.036,-.052]],
        (...pts)=>draw(colour,...pts.map(([z,y,u])=>[u,y,z])))
    })
  }
  for(const z of [-.19,-d+.19])f.box(0,4.32,z,length,.21,.28,oak)
  f.box(0,5.53,-d/2,length,.15,.19,oak)
  pitch(f,0,4.55,-d/2,length,d,1.94,slate,wall)
  surface(g,...f.survey(0,-d/2),length,d,-f.yaw,.063,'#afa28d')
}

// HE 1200452 (Headington with Taynton and Barrington dressings).
// ESC new/5 and W. G. Blackall, The Charm of Oxford pl. XXIII:
// paired square belfry mouths, single slits below and a taller
// embattled vice at the SW corner. Repeat on the hidden faces.
function tower(s){
  const w=9.47,d=9.88
  const model=range('bell-tower',s,w,d,27.04,'North and east openings, louvres and stair slits inferred')
  const order=gothicOrder(s,{stone,trim,edge})
  s.block(0,-d/2,w,d)
  s.box(0,27,-d/2,w,.17,d,lead)
  for(let i=0;i<4;i++){
    const a=i*pi/2,width=i%2?d:w
    const f=model.elevation(['south','east','north','west'][i],
      face(s,w/2*Math.sin(a),-d/2+d/2*Math.cos(a),a),{skin:true,width})
    for(const y of [7.77,14.41,20.18,26.71])f.box(0,y,.08,width+.26,.171,.38,trim)
    for(const y of [9.27,15.81])f.opening({id:'slit-'+y,x:0,y,width:.62,height:2.04,
      kind:'square',lights:1,bars:0,glass:material('glass','#342f2b')})
    for(const k of sides){
      const x=k*.9
      f.opening({id:'belfry-'+k,x,y:22.91,width:1.44,height:4.79,kind:'square',lights:1,bars:0},()=>{
        f.box(x,22.91,-.22,1.47,4.81,.08,iron)
        for(let j=0;j<18;j++)f.box(x,20.64+.267*j,-.072,1.44,.098,.19,'#5c5147',0,0,.42)
        for(const j of sides)f.box(x+j*.78,22.91,-.014,.15,4.92,.38,trim)
      })
      f.box(x,20.49,.045,1.69,.144,.45,trim)
    }
    order.label(f,{width:3.62,spring:25.49,drop:.51})
    for(let j=-3;j<=3;j++)f.beam(j*1.31,26.44,.04,j*1.31,26.9,.39,.233,edge)
    order.battlement(f,{from:[-width/2,27.04],to:[width/2,27.04],count:5,high:1.49})
  }
  model.part('vice',{kind:'turret',x:-3.94,y:15.45,z:-.62,width:2.74,height:31.65})
  const t=face(s,-3.94,-.62)
  t.cyl(0,15,0,1.37,1.37,31.72,stone,8,0,0,pi/8)
  t.obstacle(0,0,2.44,2.44)
  for(const y of [7.77,14.41,20.18,26.71,30.49])t.cyl(0,y,0,1.49,1.51,.199,trim,8,0,0,pi/8)
  for(let j=0;j<8;j++){
    const f=face(t,0,0,j*pi/4)
    f.box(0,31.14,1.11,.56,.75,.34,trim)
    if(j%2===0)f.box(0,29.39,1.27,.21,.81,.067,iron)
  }
  order.finish()
}
export function buildChapel(g){
  const origin=site(0,0,...at(7.065,-36.27),at.bearing)
  const atSite=(x,z,a=0)=>face(origin,x-7.065,z+36.27,a)
  chapel(atSite)
  const order=gothicOrder(origin,{stone,trim,edge})
  gallery(order,g,atSite(-30.955,-59.81),'north',41.65,12,{end:4.95,gate:4})
  gallery(order,g,atSite(-30.955,-31.57,pi),'south',41.65,12,{end:4.95})
  gallery(order,g,atSite(-51.78,-45.69,pi/2),'west',28.24,8)
  gallery(order,g,atSite(-10.13,-45.69,-pi/2),'east',28.24,7,{entry:true})
  order.finish()
  const link=atSite(-5.18,-34.77,-pi/2)
  link.box(0,4.38,-2.49,3,.24,4.98,wall)
  link.box(0,4.55,-2.49,3.04,.13,5.03,lead)
  for(const k of sides){
    link.box(k*1.42,2.13,-2.49,.23,4.38,4.98,wall)
    link.block(k*1.42,-2.49,.23,4.98)
  }
  pendant(link,0,4.26,-2.49)
  surface(g,...at(-2.69,-34.77),4.98,3,at.bearing,.063,'#afa28d')
  bed(site(0,0,...at(-30.955,-45.69),at.bearing),0,0,41.65,28.24)
  tree(g,...world(...at(-42.62,-54.39)),14.24)
  tower(atSite(-19.67,-64.76))
}
