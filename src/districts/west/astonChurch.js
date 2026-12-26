import {Color,Vector3} from 'three'
import {site} from '../../core/site.js'
import {retain} from '../../core/placement.js'
import {facingDepth} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pi,sides,run,gradedSill,iron} from '../../architecture/range.js'
import {gableFace,wallInfill} from '../../architecture/gable.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {revolve,loft} from '../../architecture/geometry/surfaces.js'
import {cuspedHead,roundel} from '../../architecture/gothic/tracery.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {leadedLight} from '../../architecture/craft/leaded.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {ivy} from '../../landscape/shoots.js'

// July 1905. OS 25-inch 110, BM 232.0. Taunt HWT 9259 (POX0118163,
// 1900) from the road, Elford POX0163179 from behind the allotments.
// EA 1 m DSM, fitted to the two intersecting ridges: 10.31 / 10.28 m,
// bearing 60.3°. The church is appreciably skew to both road and school.
const church={
  period:1905,source:'NHLE 1052435; OS 25-inch 110; POX0118163; Aston History Group, St James exterior and interior; EA DSM.',
  inferred:'North details mirrored. Glass before the C20 memorials, tile colour and spire tip estimated.'
}
const stone='#bfb395',trim='#d7caab',edge='#a99a7d',tile='#74695c'
const wall=material('rubble',stone),dress=material('ashlar',trim),roof=material('tile',tile)
const base=-1.05,shade=new Color('#584936'),rim=new Color(trim),body=new Color(stone)

// Four cut walls enclose each range. Keep backing at the service doors
// and the deep belfry, without a second buried box in the main halls.
function range(f,record,id,width,depth,eaves,rise,{type='pitched',backing=false}={}){
  const finish=record===school?schoolWall:wall,gables=type==='pitched'
  const b=building(f,{...record,id:'aston/'+id,width,depth,eaves,base,wall:finish,
    roof:{type,rise,cover:type==='spire'?dress:roof}})
  f.block(0,-depth/2,width,depth)
  if(backing)f.box(0,(eaves+base)/2,-depth/2,width-2*facingDepth,eaves-base,depth-2*facingDepth,finish)
  const front=b.elevation('front',f,{skin:true})
  const rear=b.elevation('rear',face(f,0,-depth,pi),{skin:true})
  const [left,right]=sides.map(k=>{
    const plane=face(f,k*width/2,-depth/2,k*pi/2)
    if(gables)gableFace(plane,{width:depth,eaves,rise,base,wall:finish})
    return b.elevation(k<0?'left':'right',plane,{width:depth,top:gables?eaves+rise:eaves,skin:!gables})
  })
  return {b,front,rear,left,right}
}

// A double-chamfer into the boarded door. Each rib dies against the arch.
function entrance(f,id,x,width,height,rise,small=false){
  const sill=gradedSill(f,x,width,.075),spring=sill+height-rise,r=width/2
  f.aperture({x,width,base:sill,top:sill+height,part:id})
  const side=r+(small?.104:.255)
  f.part(id,{kind:'entrance',x,y:sill+height/2,width,height,sill,
    courseContour:[[-side,sill],[-side,spring],[side,spring],[side,sill]]})
  const g=face(f,x,0),draw=mouldings(g,640),trace=stoneTrace(draw)
  const head=archPath(0,spring,r,rise,true)
  for(const k of sides)trace.plane(body,0,[...head.filter(([a])=>a*k>=0),[k*r,sill+height]])
  const outline=[[-r,sill],...head,[r,sill]]
  const profile=small?[[0,-.155],[0,-.033],[.053,.006],[.104,.006],[.104,-.01]]:
    [[0,-.158],[0,-.093],[.05,-.044],[.052,-.008],[.123,-.008],[.197,.047],[.255,.047],[.255,-.012]]
  section(outline,profile,(...p)=>draw(rim,...p))
  trace.plane(shade,-.142,outline)
  const n=Math.round(width/.115),pitch=width/n
  for(let i=1;i<n;i++){
    const u=i*pitch-r,j=head.findIndex(([a])=>a>=u)
    const [a,b]=head[j-1],[c,d]=head[j]
    const h=b+(d-b)*(u-a)/(c-a)-sill
    g.box(u,sill+h/2,-.119,.028,h,.043,'#412e21')
  }
  for(const v of [sill+.37,spring-.21]){
    g.box(-.095,v,-.085,width-.3,.055,.031,iron)
    g.box(.82*r,v,-.079,.086,.096,.034,iron,0,pi/4)
  }
  g.cyl(r*.68,sill+1,-.056,.042,.045,.088,iron,8,0,pi/2)
  g.box(0,sill-.17,.133,width+.18,.34,.533,dress)
  return spring
}

function lancet(f,order,id,x,sill=1.47,width=.89,height=4.04,rise=.67){
  f.opening({id,x,y:sill+height/2,width,height,kind:'pointed',lights:1,bars:0,rows:1,rise,trim:dress})
  const spring=sill+height-rise
  order.label(retain(f,'lancet-hood'),{x,width:width+.173,spring,rise:rise+.12,drop:.085})
  // Plain lights. Saddle bars and the little roundel in the lead grid
  // are distinct from a masonry transom (Britain Express, Aston-3501).
  order.repeat(f,x,sill,0,['leads',width,height,rise],g=>{
    const r=width/2-.045
    leadedLight(g,[[-r,0],...archPath(0,height-rise,r,rise-.057,true),[r,0]],{z:-.125,pitch:.256})
  })
}

function blindEye(f){
  // The apparently dark round window in Taunt is blind and stepped.
  const y=7.14,r=.896,draw=mouldings(f,800),trace=stoneTrace(draw)
  f.aperture({width:2*r,base:y-r,top:y+r,part:'eye'})
  f.part('eye',{kind:'roundel',x:0,y,width:2*r,height:2*r})
  const ring=d=>roundel(0,y,d)
  const outer=ring(r-.01)
  trace.plane(body,0,[[-r,y-r],[-r,y+r],[r,y+r],[r,y-r]],[outer])
  section([...outer,outer[0]],[[-.022,-.011],[-.022,.113],[.048,.14],[.116,.14],[.157,.086],
    [.157,-.036],[.218,-.036],[.286,-.117],[.286,-.15]],(...p)=>draw(rim,...p))
  trace.plane(new Color(edge),-.144,ring(r-.25))
}

function plinth(f,mitres=[1,1]){
  f.moulding({y:.38,mitres,colour:stone,profile:[[-.018,-.96],[.061,-.96],[.061,0],
    [.105,.013],[.105,.064],[.019,.118],[-.018,.118]]})
}

function transept(g,order){
  const arms=range(face(g,24.485,0,pi/2),church,'church/transept',20.62,7.87,6.16,4.08)
  for(const f of [arms.left,arms.right]){
    const spring=entrance(f,'porch',0,1.68,3.94,1.115)
    order.label(retain(f,'porch-hood'),{width:2.22,spring,rise:1.43,drop:.09})
    blindEye(f)
    plinth(f)
    for(const k of sides)f.beam(k*3.97,6.16,.018,0,10.31,.018,.163,dress)
  }
  for(const f of [arms.front,arms.rear]){
    plinth(f)
    for(const k of sides)for(const x of [5.55,8.54])lancet(f,order,'light-'+k+'-'+x,k*x)
  }
}

function churchRanges(g,order){
  transept(g,order)
  const nave=range(face(g,9.61,3.88),church,'church/nave',14.01,7.76,6.16,4.08)
  const choir=range(face(g,26.51,3.88),church,'church/chancel',4.05,7.76,6.16,4.08)
  const altar=range(face(g,30.25,2.14),church,'church/sanctuary',3.43,4.28,5.31,2.18)
  for(const f of [nave.front,nave.rear]){
    for(const [i,x] of [-5.19,-1.73,1.73,5.19].entries())lancet(f,order,'bay-'+(i+1),x)
    plinth(f,f===nave.front?[1,0]:[0,1])
  }
  plinth(nave.left)
  for(const f of [choir.front,choir.rear,altar.front,altar.rear]){
    const side=f===choir.front||f===altar.front
    if(f===choir.front||f===choir.rear)lancet(f,order,'choir',0)
    plinth(f,side?[0,1]:[1,0])
  }
  plinth(choir.right)
  plinth(altar.right)
  // The sanctuary is narrower again than the choir. Inside the arch
  // are three independent pointed lights stepped about the central one,
  // visible in the old interior plate and Aston-3496 (before/after reglazing).
  for(const k of [-1,0,1]){
    const height=k?3.65:4.29,x=k*.927
    altar.right.opening({id:'east-'+(k+2),kind:'pointed',x,y:1.31+height/2,
      width:.787,height,lights:1,bars:0,rise:.59,rows:14,trim:dress})
  }
  for(const k of sides){
    altar.right.beam(k*2.24,5.33,.025,0,7.61,.025,.164,dress)
    for(const [a,b,z] of [[2.61,16.615,3.93],[24.485,28.53,3.93],[28.53,31.95,2.19]]){
      const y=z>3?6.14:5.29
      g.box((a+b)/2,y-.117,k*z,b-a,.156,.12,dress)
      g.box((a+b)/2,y-.014,k*(z+.085),b-a,.098,.155,iron)
    }
    for(const j of sides)g.box(20.55+j*4.049,6.124,k*7.095,.155,.098,6.43,iron)
  }
  roofPlanes(g,{wings:[
    {x:15.57,y:6.065,width:26.04,depth:8.07,rise:4.251},
    {x:20.55,y:6.065,width:20.73,depth:8.18,rise:4.251,yaw:pi/2},
    {x:30.28,y:5.23,width:3.51,depth:4.55,rise:2.338}
  ],colour:tile,thickness:.107,flashing:'#877b6d'})
}

// Only one louvred opening in each ringing-room face. The dark gablets
// sit in front of the octagon. Clocks over them belong to a later view.
function louvres(f,hole,outer,count,z){
  const trace=stoneTrace(mouldings(f,950)),inner=insetContour(hole,.047)
  trace.plane(body,0,outer,[hole])
  trace.bevel(rim,hole,0,inner,-.073)
  trace.bevel(body,inner,-.073,inner,z)
  trace.plane(new Color('#302d29'),z,inner)
  const [u,v]=inner[0],pitch=(inner[1][1]-v)/count
  for(let j=0;j<count;j++)f.box(0,v+(j+.5)*pitch,z+.08,-2*u+.012,.043,pitch*.91,'#655b4d',0,0,.65)
}

function gablet(f){
  const outer=[[-.71,12.4],[-.71,14.27],[0,15.24],[.71,14.27],[.71,12.4]]
  const cut=[[-.458,12.61],...cuspedHead(0,13.96,.458,.662),[.458,12.61]]
  louvres(f,cut,outer,8,-.126)
  stoneTrace(mouldings(f,1250)).bevel(body,outer,0,outer,-.658)
  for(const k of sides)f.beam(k*.765,14.21,.036,0,15.274,.036,.134,dress)
}

function steeple(g){
  const draw=mouldings(g,3200),r=2.498,base=12.39,h=13.69
  const top=[0,base+h,0],flat=Math.tan(pi/8)*r
  const local=(a,x,z,y)=>[Math.cos(a)*x+Math.sin(a)*z,y,Math.cos(a)*z-Math.sin(a)*x]
  const scale=1-1.44/h
  for(let i=0;i<4;i++){
    const a=i*pi/2
    const left=local(a,-flat,r,base),right=local(a,flat,r,base)
    const next=local(a,r,flat,base),corner=local(a,r,r,base)
    const higher=p=>[p[0]*scale,base+1.44,p[2]*scale]
    draw(body,left,right,top)
    draw(body,higher(right),higher(next),top)
    draw(body,right,corner,higher(right))
    draw(body,corner,next,higher(next))
    draw(body,corner,higher(next),higher(right))
    const facet=face(g,0,0,a)
    for(const k of sides)facet.beam(k*flat,base,r,0,base+h,0,.083,dress)
    gablet(face(facet,0,r+.132))
  }
  // The vane above the open compass rose is a cock, seen end on from
  // the road. Tail and comb are silhouettes at this height.
  const crown=retain(g,'spire-vane',800)
  crown.cyl(0,26.92,0,.023,.043,1.86,iron,8)
  crown.ball(0,26.171,0,.32,.281,.32,iron)
  const compass=roundel(0,26.92,.237)
  section([...compass,compass[0]],[[-.017,.014],[.017,.014]],(...p)=>draw(shade,...p))
  crown.box(0,26.92,0,.928,.047,.052,iron)
  crown.box(0,26.92,0,.052,.047,.928,iron)
  const bird=[[-.412,.383],[-.25,.302],[-.074,.107],[.086,.19],[.121,.41],[.192,.42],
    [.241,.37],[.32,.29],[.41,.293],[.304,.233],[.27,.11],[.182,-.023],[.034,-.095],
    [-.14,-.051],[-.236,.047],[-.367,.032],[-.292,.146],[-.49,.21],[-.326,.232]]
  stoneTrace(draw).plane(new Color(iron),0,bird.map(([x,y])=>[x,y+27.69]))
}

function tower(g,order){
  const level=12.41
  const b=range(face(g,0,2.605),{...church,source:church.source+' Drinkwater alterations 1885–89.'},
    'church/tower',5.21,5.21,level,13.67,{type:'spire',backing:true})
  const west=b.left
  const spring=entrance(west,'west-door',0,1.533,3.47,1.04)
  order.label(retain(west,'west-door'),{width:2.07,spring,rise:1.366})
  for(const f of [b.front,b.left,b.rear,b.right]){
    const room=f===b.right
    if(f===b.front||f===b.rear)lancet(f,order,'tower-light',0,1.39,.795,3.192,.621)
    if(!room){
      const sill=6.54,head=11.75,r=.511
      f.aperture({width:r*2,base:sill,top:head,part:'belfry'})
      f.part('belfry',{kind:'louvre',x:0,y:(sill+head)/2,width:r*2,height:head-sill})
      const lip=[[-r,sill],...archPath(0,10.93,r,.82,true),[r,sill]]
      for(const k of sides)stoneTrace(mouldings(f,950)).plane(body,0,[...lip.slice(1,-1).filter(([x])=>k*x>=0),[k*r,head]])
      louvres(f,[[-.387,sill+.126],...archPath(0,10.93,.387,.615,true),[.387,sill+.126]],lip,17,-.148)
      order.label(f,{width:1.084,spring:10.93,rise:.891,stops:false})
      for(const y of [6.485,10.943,11.991])f.moulding({y,from:-1.885,to:1.885,colour:trim,
        profile:[[-.012,-.053],[.084,-.053],[.084,.022],[.004,.053]]})
    }
    for(const k of sides){
      f.box(k*2.23,1.751,.018,.758,5.29,.26,dress)
      f.box(k*2.23,4.387,.035,.779,.173,.274,dress)
      f.box(k*2.23,8.421,.013,.758,7.944,.164,wall)
    }
  }
  for(const [y,w,h] of [[12.27,5.48,.135],[12.358,5.59,.065]])g.box(0,y,0,w,h,w,dress)
  steeple(g)
}

export function astonChurch(s){
  const g=site(0,0,-16796.2,3447.25,-.517)
  const order=gothicOrder(g,{style:'earlyEnglish',stone,trim,edge})
  churchRanges(g,order)
  tower(g,order)
  order.finish()
  yard(s,g)
  schoolHouse(s)
}

// Elford 8 July 1905. Block POX0007641 and dimensioned plan POX0007642
// put the 43 ft room at the road, class room behind, infants at the far
// gable. The lobbies stand outside the teaching rooms. 1856 opening date:
// Aston History Group, Parish History. POX0163159–63, 3167 and 3172.
// Roof pitch from EA DSM, retaining the old hip, lobbies and dormers.
const school={
  period:1905,source:'Elford POX0007641/2, POX0163159–63, 3167, 3172, 3184; Aston History Group, Aston School House, Cote Road.',
  inferred:'Wall thickness, dormer cheeks, partly hidden openings of the house, colour of woodwork.'
}
const schoolWall=material('rubble','#b3a488'),schoolRoof='#726759'

function light(f,id,x,sill,width,height,lights,bars=1,rows=4){
  f.opening({id,kind:'square',x,y:sill+height/2,width,height,lights,bars,rows,trim:dress})
}

// The school bell is off-centre: its weight descends by a stepped
// buttress into the corner of the plinth, clear of the broad window.
function bellcote(f){
  const order=gothicOrder(f,{style:'earlyEnglish',stone,trim,edge})
  order.buttresses(f,{axes:[-2.84],base:-.57,stages:[
    {top:1.59,width:.922,depth:.59,weather:.263},{top:3.49,width:.807,depth:.374,weather:.246},
    {top:3.762,width:.728,depth:.267,weather:.14}]})
  order.finish()
  const g=face(f,-2.84,.016),trace=stoneTrace(mouldings(g,1250))
  g.box(0,4.438,-.313,.732,1.9,.636,dress)
  const outer=[[-.626,5.323],[-.626,6.707],[-.757,6.804],[0,8.097],[.757,6.804],[.626,6.707],[.626,5.323]]
  const cut=[[-.218,5.555],...archPath(0,6.35,.218,.301,true),[.218,5.555]]
  const inner=insetContour(cut,.028)
  trace.plane(body,0,outer,[cut])
  trace.bevel(rim,cut,0,inner,-.054)
  trace.bevel(body,inner,-.054,inner,-.686)
  trace.plane(body,-.686,outer,[inner])
  trace.bevel(body,outer,0,outer,-.686)
  for(const k of sides){
    g.box(k*.422,6.6,.024,.142,.106,.051,iron,0,pi/4)
    g.box(k*.389,7.475,-.358,.12,1.622,.923,dress,0,k*.531)
  }
  g.box(0,8.101,-.358,.202,.133,.976,dress)
  const bell=retain(g,'bell-and-hanger',380)
  bell.box(0,6.228,-.307,.549,.085,.092,'#4c3324')
  bell.cyl(0,6.076,-.31,.032,.034,.285,iron,8)
  g.sign('1856',0,7.112,.014,.619,.174,stone,'#89785e')
  revolve(g,new Color('#51472e'),[[5.824,.176],[5.851,.178],[5.884,.138],[5.967,.119],
    [6.055,.094],[6.097,.053],[6.112,.027]],{steps:16,z:-.312,range:380,creases:[1,3]})
  bell.ball(0,5.819,-.31,.078,.089,.078,iron)
  f.part('bellcote',{x:-2.84,y:6.736,width:1.52,height:2.889,kind:'bellcote'})
}

function mixedSchool(f){
  light(f,'main',-.161,1.752,3.072,1.848,5)
  const draw=mouldings(f,380)
  for(const k of sides){
    // Two upper ventilators between the glazed panes, Elford 3161.
    const blades=retain(f,'ventilating-shutters')
    for(let j=0;j<6;j++)blades.box(-.161+k*.6144,2.956+j*.096,-.046,.505,.056,.092,'#766a56',0,0,.51)
  }
  const curve=(t,d)=>[-.161+1.847*t,3.767+.762*(1-t*t)+d,.018]
  for(let i=-16;i<16;i++){
    const a=(i+.045)/16,b=(i+.965)/16
    draw(i%2?body:new Color('#ada082'),curve(a,0),curve(a,.184),curve(b,.184),curve(b,0))
  }
  f.box(0,.297,.005,6.36,2.204,.11,wall)
  f.moulding({y:1.392,colour:stone,profile:[[0,0],[.06,0],
    [.112,.036],[.112,.131],[0,.173]]})
  bellcote(f)
}

function infill(g,points){
  const {vertices,pose}=wallInfill(g,schoolWall)
  for(let i=2;i<points.length;i++)for(const p of [points[0],points[i-1],points[i]])
    new Vector3(...p).applyMatrix4(pose).toArray(vertices,vertices.length)
}

// The clipped front gable stops at the foot of the little hip, beside
// the bellcote. It is a full gable at the infants' end (POX0163163).
function schoolCover(g,wings,openings){
  const draw=mouldings(g,1600),trace=stoneTrace(draw)
  const r=3.327,h=3.926,ridge=7.766,half=2.097,y=ridge-half*(ridge-h)/r
  const outline=[[-3.182,4.034],[-half,y-.044],[half,y-.044],[3.182,4.034]]
  infill(g,outline.slice().reverse().map(([x,h])=>[x,h,0]))
  trace.bevel(body,outline,0,outline,-.17)
  g.gable(0,4.04,-28.33,.168,3.685,6.32,schoolWall,pi/2)
  const hip=-2.19,end=-28.516
  const faces=[[[0,ridge,hip],[-half,y,.091],[half,y,.091]]]
  for(const k of sides)faces.push([[k*r,h,.091],[k*half,y,.091],[0,ridge,hip],[0,ridge,end],[k*r,h,end]])
  roofPlanes(g,{faces,wings,openings,colour:schoolRoof,thickness:.104,flashing:'#99876e'})
}

function schoolHouse(s){
  const g=site(0,0,-16730.91,3437.67,-.445)
  const block=range(face(g,3.18,-14.21,pi/2),school,'school/rooms',28.42,6.36,4.04,3.68,{type:'half-hipped'})
  mixedSchool(block.left)
  light(block.right,'infants',0,1.53,2.9,2.201,4)
  const east=block.front,west=block.rear
  for(const [id,z,w,n] of [['boys',6.94,1.937,3],['mixed',10.9,1.97,3],
    ['middle',16.71,2.17,3],['infants',24.053,1.61,3]]){
    light(east,id,z-14.21,1.51,w,1.97,n,0)
  }
  light(west,'garden',14.21-2.42,1.78,2.464,1.748,3,0)
  light(west,'class',14.21-16.708,2.473,1.92,1.291,3)
  entrance(west,'class-door',14.21-19.92,.91,2.267,.26,true)
  const wings=[],openings=[]
  teachersHouse(g,wings,openings)
  for(const z of [-8.16,-17.36,-19.53])roofLight(g,block,z,openings)
  schoolCover(g,wings,openings)
  lobbies(g)
  schoolGrounds(s,g)
}

// Shallow, hipped ventilating lights above the tall side lights. The
// little paired roofs over the infants' lobby appear in POX0163162.
function roofLight(g,rooms,z,openings){
  const x=2.722,y=4.625,w=1.41,lift=.972,rise=.39
  const f=face(g,x,z,pi/2)
  const frame=rooms.b.elevation('roof-'+Math.abs(z),f,{width:w,base:y,top:y+lift,wall:schoolWall,skin:true})
  light(frame,'vent',0,y+.105,1.121,.739,2,0,2)
  const draw=mouldings(f,950),length=lift/1.154
  for(const k of sides){
    const a=w*k/2
    draw(body,[a,y,.006],[a,y+lift,.006],[a,y+lift,-length])
    frame.box(a-.036*k,y+lift/2,-.05,.076,lift,.115,'#9f8a6d')
  }
  const h=y+lift-.012,apex=h+rise
  const left=[-.785,h,.092],right=[.785,h,.092]
  const l=[-.785,h,-length],r=[.785,h,-length]
  const start=[0,apex,-.298],end=[0,apex,-length-rise/1.154]
  roofPlanes(f,{faces:[[left,right,start],[left,start,end,l],[right,start,end,r]],
    colour:schoolRoof,thickness:.063,flashing:'#99876e'})
  openings.push({plan:[[x,z-.669],[x,z+.669],[x-length,z+.669],[x-length-rise/1.154,z],[x-length,z-.669]]})
}

function chimney(g,x,z,w,d,low,top,pot=false){
  g.box(x,(low+top)/2,z,w,top-low,d,schoolWall)
  g.box(x,top-.173,z,w+.104,.113,d+.104,dress)
  g.box(x,top-.058,z,w+.16,.131,d+.16,wall)
  if(pot)g.cyl(x,top+.187,z,.139,.162,.407,'#926647',9)
  g.flue(x,top+(pot?.41:0),z)
}

function teachersHouse(g,wings,openings){
  const wing=range(face(g,-7.99,-11.19,pi/2),school,'school/house',9.94,4.62,5.173,2.717)
  const link=range(face(g,-5.585,-6.01),school,'school/link',4.81,5.94,5.116,2.063)
  const front=wing.left,west=wing.rear
  light(front,'parlour',0,.683,1.687,1.739,3)
  light(front,'chamber',0,3.554,1.29,1.416,2)
  for(const k of sides){
    light(west,'room-'+k,k*2.91,3.536,1.225,1.392,2)
    light(west,'downstairs-'+k,k*2.91,.73,1.249,1.664,2)
  }
  entrance(west,'house-door',-.312,1.015,2.318,.402,true)
  light(link.front,'study',-.639,1.031,1.772,1.808,3)
  light(link.rear,'back-room',-.04,3.223,1.254,1.446,2)
  // The ivy bends round the end of the master’s house but leaves the
  // two-light upper window and the entrance clear (AHG, Cote Road).
  ivy(front,[[-1.477,2.665,.027,.647,2.458],[-.614,5.71,.021,.859,.589],
    [-.101,6.528,.022,.386,.507],[-.264,2.978,.029,.689,.207]])
  ivy(west,[[4.371,2.721,.015,.525,2.121],[3.529,4.964,.028,.792,.215]])
  for(const f of [wing.left,wing.right]){
    for(const k of sides)f.beam(k*2.36,5.151,.024,0,7.953,.024,.129,dress)
  }
  // A little gable carried through the eaves above the three-light.
  const x=-5.897,width=1.596,sill=4.37
  link.front.aperture({x:-.312,width,base:sill,top:5.116})
  const gable=face(g,x,-5.866)
  gableFace(gable,{width,base:sill,eaves:5.884,rise:.884,wall:schoolWall})
  const head=link.b.elevation('attic',gable,{width,base:sill,top:6.768})
  light(head,'pair',0,sill+.09,1.046,1.308,2)
  for(const k of sides)head.beam(k*.863,5.852,.035,0,6.821,.035,.102,dress)
  wings.push({x:-10.3,z:-11.19,width:10.115,depth:4.897,y:5.079,rise:2.872,yaw:pi/2},
    {x:-5.446,z:-8.98,width:9.192,depth:5.94,y:5.172,rise:2.1},
    {x,z:-7.381,width:3.196,depth:1.708,y:5.859,rise:.962,yaw:pi/2})
  for(const k of sides){
    const u=x+k*width/2
    const cheek=[[u,sill,-5.866],[u,sill,-6.01],[u,5.116,-6.01],[u,5.889,-7.132],[u,5.889,-5.866]]
    infill(g,k<0?cheek:cheek.reverse())
    const z=-8.98+k*2.97
    const returnWall=[[-3.18,4.04,z],[-2.136,5.127,z],[-3.18,5.127,z]]
    infill(g,k>0?returnWall:returnWall.reverse())
  }
  for(const [x,z,w,d,low,top,pot] of [[-7.795,-8.98,.569,1.071,6.15,8.987,true],
    [-3.58,-6.56,.61,.566,3.927,9.15],[-11.04,-15.426,.683,.542,6.03,8.423,true],
    [-2.942,-23.41,.498,.544,3.21,8.36,true],[.098,-13.52,.732,.565,6.9,8.261,true]]){
    chimney(g,x,z,w,d,low,top,pot)
    openings.push({plan:roofFootprint({x,z,width:w,depth:d})})
  }
}

function lobbies(g){
  // Door positions at the two front corners, and around the back of
  // the infants' lobby. The path to the boys' offices skirts the house.
  const girls=range(face(g,5.01,-1.893,pi/2),school,'school/girls',3.786,1.83,2.46,1.08,{type:'lean-to'})
  entrance(girls.left,'road',0,.951,2.142,.347,true)
  const boys=range(face(g,-3.18,-4.478,pi/2),school,'school/boys',3.064,1.998,2.397,1.138)
  entrance(boys.left,'garden',0,.897,2.091,.372,true)
  ivy(boys.rear,[[.147,1.32,.025,1.136,1.141]])
  const infants=range(face(g,4.955,-20.164,pi/2),school,'school/infants',3.56,1.775,2.424,1.38,{type:'lean-to'})
  entrance(infants.right,'playground',0,.929,2.022,.342,true)
  for(const [a,b,x,y,h] of [[0,-3.786,5.01,2.46,3.49],[-18.384,-21.944,4.955,2.424,3.798]]){
    infill(g,[[3.18,y-.01,a],[x,y-.01,a],[3.18,h,a]])
    infill(g,[[3.18,y-.01,b],[3.18,h,b],[x,y-.01,b]])
  }
  roofPlanes(g,{wings:[
    {x:-4.179,z:-4.469,y:2.341,width:3.257,depth:2.215,yaw:pi/2,rise:1.265}
  ],faces:[
    [[5.122,2.42,.089],[5.122,2.42,-3.874],[3.153,3.581,-3.874],[3.153,3.581,.089]],
    [[5.033,2.36,-18.31],[5.033,2.36,-22],[3.157,3.894,-22],[3.157,3.894,-18.31]]
  ],thickness:.112,colour:schoolRoof})
}

// Coped rubble with a slight fall from the two stone gate posts.
function wallRun(p,q,h=.898){
  const f=run(...p,...q)
  f.box(0,h/2-.316,0,f.w,h+.632,.374,wall)
  f.box(0,h+.051,0,f.w+.038,.138,.437,dress)
  f.obstacle(0,0,f.w,.374)
}

function rails(f,bars,height=.9){
  const width=f.w
  const r=retain(f,'rail-and-post')
  for(const h of [.14,.41,.681,height])r.box(0,h,0,width,.031,.043,iron)
  for(let i=0;i<=bars;i++){
    const x=width*(i/bars-.5)
    f.box(x,.577,0,.082,1.502,.086,wall)
    f.gable(x,1.328,0,.09,.083,.093,trim)
  }
  f.obstacle(0,0,width,.083)
}

function ironEnclosure(g){
  // Woodbridge, d.1838. NHLE 1368225, position by offsets from the
  // porch and nave. Scalloped panels and a full fleur-de-lys enclosure.
  const f=face(g,14.92,10.63)
  f.obstacle(0,0,2.882,1.796)
  f.box(0,.012,0,2.925,.268,1.81,wall)
  f.box(0,.197,0,2.13,.144,1.062,dress)
  f.box(0,.568,0,1.892,.618,.889,wall)
  const footprint=roofFootprint({width:2.167,depth:1.164})
  loft(f,rim,[[.845,.93],[.904,1],[.976,1],[1.074,.89]].map(([y,s])=>footprint.map(([x,z])=>[x*s,y,z*s])),
    {caps:true,smooth:false})
  for(const k of sides)for(const j of sides){
    revolve(f,rim,[[.246,.098],[.31,.09],[.35,.065],[.461,.088],[.739,.047],[.796,.09],[.863,.09]],
      {x:k*.939,z:j*.443,steps:8,creases:[2,4],range:185})
  }
  const lily=[[-.019,0],[-.021,.05],[-.062,.101],[-.042,.111],[-.016,.092],
    [-.024,.154],[0,.207],[.024,.154],[.016,.092],[.042,.111],[.062,.101],[.021,.05],[.019,0]]
  const metal=new Color(iron)
  for(let i=0;i<4;i++){
    const edge=face(f,0,0,i*pi/2),bar=face(edge,0,i%2?1.406:.846)
    const rail=retain(bar,'tomb-rail'),n=i%2?10:16,w=i%2?1.692:2.812
    for(const y of [.227,1.105])rail.box(0,y,0,w,.049,.037,iron)
    const draw=stoneTrace(mouldings(bar,185))
    for(let j=0;j<n;j++){
      const x=w*(j/n-.5)
      rail.box(x,.638,0,j?.026:.047,1.044,.037,iron)
      draw.plane(metal,.01,lily.map(([a,b])=>[a+x,b+1.133]))
    }
    const r=i%2?.329:.794
    const panel=[[-r,.42],[-r,.706],[-r+.062,.729],[-r+.093,.786],[r-.093,.786],[r-.062,.729],
      [r,.706],[r,.42],[r-.062,.397],[r-.093,.34],[-r+.093,.34],[-r+.062,.397]]
    const z=i%2?.947:.445,trace=stoneTrace(mouldings(edge,185))
    trace.plane(rim,z+.017,panel)
    trace.bevel(body,panel,z+.017,panel,z-.007)
  }
}

// Taunt locates the clusters and railings; individual stones are types,
// with no conjectural names. Leave the west path and the nave view open.
function memorials(g){
  ironEnclosure(g)
  for(const [x,z,h,kind] of [
    [1,13.7,.84,1],[1,14.59,.91,0],[4,11.69,1.03,0],[4,12.54,1.19,2],[4,13.86,1.15,0],
    [6.68,9.09,1.19,1],[6.68,10.22,.92,0],[6.68,12.37,1.04,1],[6.68,13.18,1.12,1],
    [9.72,8.46,.84,2],[9.72,10.33,1.09,0],[9.72,11.28,.96,1],[9.72,13.2,1.37,2],
    [12.25,8.56,.79,0],[12.25,9.41,1.026,0],[12.25,13.86,1.21,1],[12.25,14.89,.94,0],
    [15.03,14.28,1.22,0],[15.03,15.21,1.116,2],[17.21,13.07,.85,1],
    [23.82,15.61,1.18,1],[23.82,16.92,.966,1],[26.65,12.56,1.27,2],[26.65,13.82,.97,0],
    [30.2,8.6,.99,1],[30.2,10.48,.81,0],[30.2,11.34,.93,2],[34.24,7.85,1.09,0],
    [2.92,-12.9,.843,1],[2.92,-13.98,.96,0],[2.92,-15.33,1.13,2],[6.12,-16.05,1.32,1],
    [8.48,-12.92,.81,0],[8.48,-13.93,.84,0],[17.38,-15.55,1.148,1],[17.38,-14.47,1.07,0]
  ]){
    const f=site(0,0,...g.survey(x,z),-g.yaw-pi/2)
    const w=.496+h*.114
    f.obstacle(0,0,w,.177)
    if(kind===2){
      f.box(0,h*.427,0,.149,h*1.135,.143,wall)
      f.box(0,h*.766,0,w*.87,.143,.151,wall)
      f.box(0,.078,0,w,.357,.381,dress)
    }else{
      const crown=kind?archPath(0,h-.218,w/2,.218,false,6):
        [[-w/2,h-.115],[-w*.31,h-.115],[0,h],[w*.31,h-.115],[w/2,h-.115]]
      const face=[[-w/2,-.351],...crown,[w/2,-.351]],cut=stoneTrace(mouldings(f,380))
      const c=kind?body:new Color('#a5987d')
      cut.plane(c,.071,face)
      cut.bevel(c,face,.071,face,-.071)
      cut.plane(c,-.071,face)
    }
  }
}

function yard(s,g){
  const nw=[-16813.5,3429.5],ne=[-16765.3,3407.3],se=[-16743,3444.6],sw=[-16793.2,3467.2]
  parcel([nw,ne,se,sw],lawn)
  wallRun(sw,nw)
  wallRun(nw,ne,.977)
  wallRun(ne,se,1.034)
  const front=run(...sw,...se)
  const gate=front.w*(23.59/50.2)-front.w/2
  wallRun(sw,front.survey(gate-1.204,0),.819)
  wallRun(front.survey(gate+1.204,0),se,.819)
  for(const k of sides){
    const x=gate+k*1.205
    front.box(x,.429,0,.494,1.56,.529,wall)
    front.box(x,1.186,0,.57,.116,.592,dress)
    front.gable(x,1.244,0,.591,.142,.57,dress,pi/2)
    front.obstacle(x,0,.494,.529)
    // The two gate leaves stand open against the inner cheeks.
    const leaf=face(front,x,-.701,k*pi/2),frame=retain(leaf,'church-gate')
    for(const y of [.199,.818,1.041])frame.box(0,y,0,.975,.038,.055,iron)
    for(let i=-4;i<=4;i++)frame.box(.113*i,.651,0,.024,.996,.032,iron)
    leaf.obstacle(0,0,.975,.051)
  }
  const way=points=>path(points.map(p=>g.survey(...p)),1.543)
  way([[17.4,24.7],[18.5,21.25],[18.7,18.8],[20.55,13.21],[20.55,10.31]])
  way([[18.7,18.8],[-4.95,16.77],[-5.02,0],[-2.605,0]])
  way([[-5.02,0],[-4.83,-21.64],[44.4,-17.22],[44.9,21.6],[18.7,18.8]])
  way([[20.55,-10.31],[20.55,-19.37]])
  memorials(g)
  for(const [x,z,h] of [[-1.52,-17.51,13],[10.16,-16.55,10.86],[28.49,-11.23,11.59],[38.5,-12.48,12.21],
    [39.93,10.6,9.18],[4.1,8.38,5.04]]){
    broadleaf(s,...g.survey(x,z),h)
  }
  tree(s,...g.survey(26.55,6.927),8.01,0,true)
  tree(s,...g.survey(33.7,14.56),12.38,0,true)
}

// Elford POX0163184: ridge towards the photographer, pots on a bench
// inside, boarded below the glass. Position estimated from the wall in 3182.
function glasshouse(g){
  const f=face(g,-10.66,-32.66,pi)
  const b=building(f,{...school,id:'aston/school/glasshouse',width:2.27,depth:3.56,eaves:1.72,
    wall:material('wood','#645541'),roof:{type:'pitched',rise:.958,cover:material('glass','#819291')}})
  f.footprint(0,-1.78,2.27,3.56)
  f.obstacle(0,-3.526,2.27,.068)
  const paint='#dfd5b9',wood='#675443',glass=material('glass','#687f73')
  for(const k of sides){
    const x=k*.786
    f.obstacle(x,-1.78,.697,3.56)
    f.box(x,.784,-1.731,.68,.079,3.248,wood)
    for(const z of [-.28,-.741,-1.362,-2.14]){
      f.cyl(x,.916,z,.117,.089,.192,'#9b5438',8)
      f.cyl(x,1.013,z,.099,.099,.018,'#493b29',8)
      f.ball(x,1.139,z,.198,.25,.214,'#5b702f')
    }
  }
  for(const [id,x,z,yaw,width,count] of [['door',0,0,0,2.27,4],['house',0,-3.56,pi,2.27,4],
    ['east',-1.135,-1.78,-pi/2,3.56,6],['garden',1.135,-1.78,pi/2,3.56,6]]){
    const h=b.elevation(id,face(f,x,z,yaw),{width})
    const front=id==='door'
    const panes=front?[[-.785,.7,2],[.785,.7,2]]:[[0,width,count]]
    for(const [mid,span,n] of panes){
      h.box(mid,.167,-.033,span,1.357,.067,wood)
      h.box(mid,1.267,-.027,span,.856,.055,glass)
      for(let i=0;i<=n;i++)h.box(mid+span*(i/n-.5),1.233,.003,.051,.942,.072,paint)
      for(const y of [.82,1.686])h.box(mid,y,.016,span,.056,.092,paint)
    }
    if(front){
      h.part('entrance',{kind:'entrance',x:0,y:.958,width:.813,height:1.916})
      for(const k of sides){
        h.box(k*.435,.911,0,.075,2.041,.112,paint)
        h.beam(k*1.183,1.676,.02,0,2.66,.02,.079,paint)
        h.gable(k*.783,1.708,-.044,.063,.31,.698,glass,pi/2)
      }
      h.box(0,1.948,.026,1.616,.07,.107,paint)
      h.gable(0,1.98,-.029,.065,.649,1.612,glass,pi/2)
    }else if(width===2.27){
      h.gable(0,1.67,-.027,.061,.951,width,glass,pi/2)
      for(const k of sides)h.beam(k*1.183,1.676,.02,0,2.66,.02,.079,paint)
    }
  }
  const leaf=face(f,-.411,0,-pi*.55)
  leaf.box(.398,.436,.036,.796,.824,.064,wood)
  leaf.box(.398,1.342,.035,.772,1.032,.056,glass)
  for(const x of [.018,.771])leaf.box(x,1.342,.035,.068,1.092,.081,paint)
  for(const y of [.826,1.852])leaf.box(.398,y,.035,.795,.078,.08,paint)
  leaf.obstacle(.398,.035,.796,.081)
  for(const k of sides){
    f.box(k*.598,2.164,-1.78,1.561,.051,3.771,glass,0,-k*.676)
    for(let i=0;i<=6;i++)f.beam(0,2.677,-i*.593,k*1.191,1.708,-i*.593,.055,paint)
  }
  f.box(0,2.662,-1.78,.099,.105,3.851,paint)
}

function schoolGrounds(s,g){
  const points=list=>list.map(p=>g.survey(...p))
  const garden=[[-16.9,-35.8],[-5.83,-35.8],[-5.83,-17.42],[-15.317,-17.42]]
  parcel(points([[-17.97,-42.22],[5.26,-41.44],[8.65,1.17],[-13.90,1.05]]),lawn)
  parcel(points([[0,-41],[5.3,-41],[6,-22.58],[1,-22.58],[1,-28.42],[-5,-28.42],[-5,-37],[0,-37]]),gravel)
  parcel(points(garden),{colour:'#947a52',height:.081})
  for(let i=0;i<5;i++)path(points([[-14.13+i*1.576,-31.5],[-14.13+i*1.576,-18.86]]),.971,
    {colour:'#697e42',height:.218})
  const west=[-16743,3444.6]
  rails(run(...west,...g.survey(-6.39,.442)),4)
  path(points([[-5.16,6.45],[-5.16,-1.868],[-4.215,-2.998]]),1.425)
  path(points([[4.11,5],[4.11,0]]),1.222)
  path(points([[-6.08,-1.68],[-13.55,-2.17],[-13.58,-10.971],[-12.456,-11.37]]),1.023)
  path(points([[-4.455,-12.05],[-4.31,-34.21],[-3.55,-38.005],[1.823,-38.33]]),1.242)
  path(points([[3.899,-21.86],[4.9,-26.754],[4.857,-34.29]]),1.127)
  wallRun(g.survey(5.014,-.21),g.survey(8.387,-.139),1.432)
  wallRun(g.survey(8.387,-.139),g.survey(6.371,-24.05),1.352)
  wallRun(g.survey(-5.759,-17.323),g.survey(-5.759,-36.042),1.026)
  wallRun(g.survey(-5.759,-17.323),g.survey(-13.33,-17.323),1.026)
  rails(run(...g.survey(6.371,-24.05),...g.survey(5.26,-41.44)),9)
  // The long low block at the edge of the playground has six separate
  // offices, back vents in Elford 3163. The tool shed stands to its west.
  const offices=range(face(g,1.353,-39.047),school,'school/offices',6.563,2.011,2.038,.634,{backing:true})
  const shed=range(face(g,-11.337,-38.997),school,'school/tool-shed',5.927,1.841,2.079,.583,{backing:true})
  for(let i=0;i<6;i++){
    const x=(i-2.5)*1.037
    offices.front.door({id:'door-'+(i+1),x,sill:gradedSill(offices.front,x,.678),width:.678,
      height:1.726,kind:'boarded',paint:'#685640',trim:stone})
    const vent=.412
    offices.rear.aperture({x:-x,width:vent,base:1.377,top:1.798})
    offices.rear.box(-x,1.579,-.089,vent,.437,.035,iron)
    for(let j=0;j<4;j++)offices.rear.box(-x,1.426+j*.105,-.045,vent,.041,.104,'#605143',0,0,.51)
  }
  shed.front.door({id:'shed',x:1.369,sill:gradedSill(shed.front,1.369,1.22),width:1.22,height:1.83,
    kind:'boarded',paired:true,paint:'#584536',trim:'#7e6a4d'})
  light(shed.front,'tools',-1.55,.894,.847,.788,2,0,2)
  roofPlanes(g,{wings:[{x:1.353,z:-40.052,width:6.776,depth:2.236,y:2.019,rise:.731},
    {x:-11.337,z:-39.917,width:6.13,depth:2.051,y:2.046,rise:.689}],colour:schoolRoof,thickness:.095})
  glasshouse(g)
  broadleaf(s,...g.survey(4.017,-31.96),8.285)
  broadleaf(s,...g.survey(-7.693,-36.29),6.67)
}
