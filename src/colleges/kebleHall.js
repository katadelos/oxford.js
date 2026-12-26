import {roundel} from '../architecture/gothic/tracery.js'
import {window,medallion,rim} from './kebleTracery.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {Color} from 'three'
import {brickPanel} from '../architecture/masonry/brickwork.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {mouldings,profiledSupport} from '../architecture/nearby.js'
import {archPath,section,quarterRoll} from '../architecture/profiles.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {facingDepth as skin} from '../core/facade.js'
import {face,red,buff,stone,blue,slate,pitch,stack,wall} from './kebleDetail.js'

const P=Math.PI,R=P/2,sides=[-1,1]
const brick=material('brick',red),dress=material('ashlar',stone),plinth=material('ashlar',buff)
const cream=new Color(stone),ochre=new Color(buff),clay=new Color(red),dark=new Color(blue)
const inner=material('brick','#5c3228'),tread=material('ashlar','#8b795f')
const gauge=.076,header=.114,palette={r:red,c:stone,b:blue,o:buff}
const base=-1.7,eaves=13.31,depth=12.66

function light(order,f,id,x,sill,width,height,lights,rise=0,bars=0){
  window(order,f,{id,x,sill,width,height,lights,rise:rise||.14,bars})
}

function arcade(f,id,x,w,spring,rise,top,d){
  const r=w/2,path=archPath(x,spring,r,rise,true)
  const draw=mouldings(f,500),trace=stoneTrace(draw)
  const hood=[[x-r,top],...path,[x+r,top]]
  trace.plane(clay,0,hood)
  trace.plane(clay,-d,hood)
  trace.bevel(ochre,hood,0,hood,-d)
  section([[x-r,.12],...path,[x+r,.12]],[[0,-.06],[0,.05],[.05,.11],[.12,.11],[.16,.06],[.2,.06],[.22,0]],
    (...q)=>draw(cream,...q))
  for(const k of sides){
    f.box(x+k*(r+.103),spring,-d/2,.26,.114,d+.273,stone)
    f.box(x+k*(r+.107),.17,-d/2,.286,.238,d+.293,buff)
  }
  f.part(id,{kind:'passage',x,y:(spring+rise)/2,z:-d/2,width:w,height:spring+rise,depth:d})
}

function oriel(order,model,b){
  // Three facets share the canted fillets and the spring of the roof.
  // Two low leaded tiers turn the corner directly beneath the
  // open pair in the middle and each single cheek.
  const a=.94,h=2.1,d=1.71
  const ring=(y,s)=>[[-h*s,y,0],[-a*s,y,d*s],[a*s,y,d*s],[h*s,y,0]]
  const sweep=profiledSupport(b,ring)
  sweep(ochre,[[4.04,.03],[4.16,.15],[4.35,.21],[4.53,.5],[4.75,.83],[4.89,.91]])
  sweep(cream,[...quarterRoll([4.89,.91],[5.04,1.065]),[5.12,1.065],[5.17,1]])
  for(const [y,s] of [[4.29,.23],[4.65,.75],[5.29,1.04],[7.12,1.04],[9.26,1.035],[13.31,1.06]]){
    sweep(cream,[[y-.095,s-.06],[y-.055,s],[y+.04,s],[y+.09,s-.06]])
  }
  const vertices=ring(0,1)
  for(let i=0;i<3;i++){
    const [x,,z]=vertices[i],[X,,Z]=vertices[i+1],w=Math.hypot(X-x,Z-z)
    const f=model.elevation(['oriel-east','oriel-front','oriel-west'][i],
      face(b,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x)),{width:w,base:5.17,top:13.35,skin:true,wall:plinth})
    const n=i===1?2:1,clear=i===1?1.58:1.28
    f.box(0,9.26,-.25,w,8.18,.18,plinth)
    light(order,f,'lower',0,5.43,clear,1.55,n,.4)
    light(order,f,'stair',0,7.25,clear,1.85,n,.39)
    light(order,f,'lantern',0,9.41,clear,3.53,n,1.02,1)
    for(const k of sides){
      const u=k*(w/2-.034)
      f.cyl(u,9.29,.035,.093,.093,8.05,stone,8)
      for(const y of [12.15,12.79,13.11])f.cyl(u,y,.035,.153,.103,.145,buff,8)
    }
  }
  sweep(dark,[[13.31,1.03],[13.46,1.1]])
  sweep(new Color(slate),[[13.46,1.1],[15.55,0]])
  for(const [x,,z] of ring(0,1.1))b.beam(x,13.46,z,0,15.55,0,.058,blue)
  b.cyl(0,15.66,0,.04,.09,.59,blue,8)
}

// Keble Heritage, Forgotten Passages and Doorways, Butterfield/19, and
// Micklethwaite & Clarke no. 45. The proposed two screens were never built.
// Commons, Keble College Oxford University Panorama – May 2010, confirms
// the suspended oriel over BOTH arches. Moulding sections estimated.
function porch(order,model,p){
  const b=face(p,-47.5,3.35,P)
  const f=model.elevation('hall-porch',b,{width:6.5,base,top:13.45})
  pitch(face(b,0,-2.43,R),4.86,6.5,13.45,3.49)
  wall(b,0,8.975,-.67,6.5,8.95,1.34)
  for(const k of sides){
    arcade(f,k<0?'east-arch':'west-arch',k*1.625,2.67,2.13,1.67,4.5,1.34)
    b.beam(0,16.99,.04,k*3.34,13.41,.04,.24,stone)
    wall(b,k*3.105,1.4,-.67,.29,6.2,1.34)
    wall(b,k*3.105,6.59,-.56,.47,13.97,1.66)
    b.block(k*3.105,-.56,.47,1.66)
    for(const y of [.29,2.11,4.37,5.12,7.12,9.26,11.31,13.39])
      b.box(k*3.105,y,-.56,.55,.15,1.75,stone)
  }
  wall(b,0,1.4,-.67,.58,6.2,1.34)
  b.block(0,-.67,.58,1.34)
  for(const y of [.21,2.1])b.box(0,y,-.67,.72,.19,1.49,stone)
  for(const y of [5.12,7.12,9.26,11.31,13.31])b.box(0,y,-.56,6.58,.122,1.61,buff)
  // The Liddon gravel apron continues beneath both arches to z=5.2.
  b.box(0,.01,-4.25,6.5,.16,6.14,tread)
  b.box(0,4.448,-4.32,6.5,.104,5.96,inner)
  for(let i=0;i<11;i++)b.box(-1.19,.09+i*.092,-3.82-i*.302,3.07,.184*(i+1),.303,tread)
  const landing=model.elevation('stair-landing',face(b,0,-7.3),{width:6.5,base,top:4.5,skin:true,wall:inner})
  landing.door({id:'landing',x:-1.19,width:1.84,height:2.23,sill:2.03,paired:true})
  landing.door({id:'scr',x:1.69,width:1.23,height:2.47})
  for(const k of sides){
    b.box(k*3.125,2.22,-4.32,.25,4.58,5.96,inner)
    b.obstacle(k*3.125,-4.32,.25,5.96)
  }
  b.box(-1.19,1.948,-7.148,3.07,.15,.304,tread)
  b.obstacle(-1.19,-5.63,3.07,3.64)
  b.box(0,16.65,0,1.43,1.27,.39,buff)
  b.box(0,17.45,0,.92,.41,.39,stone)
  brickPanel(face(b,0,.195),{surface:true,pattern:['RC','RC','RC','CR','CR','CR'],palette,
    width:1.368,rows:15,positions:[{x:0,y:16.08}]})
  b.cyl(0,18.37,0,.032,.064,1.56,blue,8)
  b.box(0,18.61,0,1.08,.067,.09,blue)
  for(const k of sides)for(const t of sides)b.beam(k*.38,18.61,0,0,18.61+t*.38,0,.045,blue)
  oriel(order,model,b)
}

export function kebleHall(p){
  const order=gothicOrder(p,{stone,trim:buff,style:'decorated'})
  const b=face(p,-54.05,17.35)
  const model=building(b,{id:'keble/hall',width:74.1,depth,eaves,base,wall:brick,
    period:1908,source:'Keble Archive Butterfield/19, Victorian Web Butterfield 3e and 4d',
    inferred:'Rear service fabric, opening depths and stair flights'})
  shell(order,p,model)
  porch(order,model,p)
  bays(order,model,p,'library-north',-17,-44.25,4.69,P,5,1)
  bays(order,model,p,'hall-north',-50.75,-70,4.69,P,4)
  bays(order,model,p,'library-south',-36.38,-17,17.35,0,5)
  bays(order,model,p,'hall-south',-81.34,-51.24,17.35,0,6)
  for(const k of sides){
    const f=model.elevation(k>0?'library-east':'hall-west',face(p,k>0?-17:-91.1,11.02,k*R),
      {width:depth-2*skin,skin:true})
    end(order,f,depth,eaves,5.63,5)
  }
  flue(model,p)
  stair(order,p)
  kitchen(order,p)
  link(p)
  order.finish()
}

// Landow 3e. The red shaft above the first Pusey pier breaks
// through the parapet. Its two pale belts wrap all four faces.
function flue(model,p){
  const b=face(p,-36.38+19.38/5,16.9)
  b.box(0,13.09,0,2.11,.59,1.86,brick)
  b.box(0,13.47,0,2.24,.19,1.97,plinth)
  b.box(0,16.42,0,1.54-2*skin,5.74,1.54-2*skin,brick)
  for(let i=0;i<4;i++){
    const g=face(b,0,0,i*R)
    const f=model.elevation('flue-'+i,face(g,0,.77),
      {width:i%2?1.54-2*skin:1.54,skin:true,base:13.55,top:19.29})
    for(const y of [14.61,17.82,18.27,19.18]){
      const t=y===14.61?.18:.079
      f.moulding({y,colour:stone,from:-.77,to:.77,mitres:[1,1],
        profile:[[-.09,-t],[.043,-t],[.057,t-.046],[.02,t],[-.09,t]]})
    }
  }
  b.box(0,19.35,0,1.79,.14,1.79,blue)
  b.box(0,19.47,0,1.94,.12,1.94,buff)
}

// Landow, Victorian Web, Butterfield 3e. Each chequered field belongs
// to a wider relieving arch, not to the window head. Stop the little
// squares at both curves. Keep the transom below the fork of the lights.
function hood(f,x,w){
  const draw=mouldings(f,390),r=w/2-.12
  const path=archPath(x,9.29,r,2.83,true)
  section(path,[[0,.016],[.035,.125],[.145,.125],[.21,.04],[.23,0]],(...q)=>draw(ochre,...q))
  section(path,[[.146,.126],[.18,.16],[.235,.155],[.25,.031]],(...q)=>draw(dark,...q))
}

// One square is a stretcher wide and three courses tall. Keep the
// centre joint fixed while clipping the beds back towards the apex.
// Leave the window head clear. Each lift is instanced across all bays.
function checks(f,step,stations){
  const arc=archPath(0,9.29,step/2-.12,2.83,true,32)
  for(let j=0;j<12;j++){
    const y=9.29+j*3*gauge,edge=arc.find(([,v])=>v>=y+3*gauge)
    if(!edge)break
    const count=Math.floor(-edge[0]/header),skip=j<5?9:0
    if(count<=skip)continue
    const width=(count-skip)*header
    const pattern=['rrccrrcc'.slice((skip+2*j)%4,(skip+2*j)%4+4)]
    if(!skip){
      const start=(4-count%4+2*(j%2))%4
      brickPanel(f,{palette,width:2*width,rows:3,pattern:['rrccrrcc'.slice(start,start+4)],
        positions:stations.map(x=>({x,y}))})
    }else for(const k of sides)brickPanel(f,{palette,width,rows:3,pattern,mirror:k<0,
      positions:stations.map(x=>({x:x+k*(skip*header+width/2),y}))})
  }
}

const chevron=['crrrrrrr','rcrrrrrc','rrcrrrcr','rrrcrcrr','rrrrcrrr']

function offsetPier(f,x,library){
  // A deep foot throws the first drip clear. A second set-off carries
  // the springers of two arches and the quatrefoil panel between them.
  for(const [low,high,w,d] of [[base,5.18,.86,1.04],[5.18,8.12,.67,.66],[8.12,9.37,.54,.39]]){
    wall(f,x,(low+high)/2,d/2,w,high-low,d)
    for(const y of [.45,.91,3.26,3.93,5.14,5.96,6.71,7.58,8.93])
      if(y>low&&y<high)f.box(x,y,d/2,w+.038,.108,d+.052,buff)
    f.box(x,high-.087,d/2,w+.12,.15,d+.16,stone)
    f.box(x,high+.069,d/2,w+.08,.146,d+.124,blue,0,0,.29)
  }
  f.block(x,.52,.86,1.04)
  if(!library){
    wall(f,x,10.58,.107,.46,2.46,.23)
    for(const y of [9.66,10.08,10.67,11.32])f.box(x,y,.11,.5,.09,.28,buff)
    f.cyl(x,12.06,.12,.019,.353,.56,stone,4,0,0,P/4)
    return
  }
  medallion(f,x,11.71,.135,.391,P/4)
  f.box(x,13.34,.072,.24,1.31,.27,buff)
  f.cyl(x,14.15,.072,.018,.199,.43,stone,4,0,0,P/4)
}

function bays(order,model,p,id,left,right,z,yaw,n,lobby=-1){
  const span=Math.abs(right-left),step=span/n
  const f=model.elevation(id,face(p,(left+right)/2,z,yaw),{width:span,skin:true})
  for(const y of [5.09,5.91,6.69,7.47,8.26,9.04,12.43,13.14])
    f.course({y,z:-.042,height:y===5.09?.184:.094,depth:y===5.09?.34:.133,material:dress})
  const library=id.startsWith('library')
  const stations=Array.from({length:n},(_,i)=>(i+.5)*step-span/2)
  if(library)checks(f,step,stations)
  else brickPanel(f,{width:step-.45,rows:5,pattern:chevron,palette,positions:stations.map(x=>({x,y:11.43}))})
  brickPanel(f,{width:step-.84,rows:5,pattern:chevron,palette,
    positions:stations.filter((x,i)=>i!==lobby).map(x=>({x,y:4.16}))})
  for(let i=0;i<=n;i++){
    const axis=-span/2+step*i
    if(i>0&&i<n)offsetPier(f,axis,library)
    if(i===n)break
    const x=axis+step/2
    light(order,f,'lights-'+i,x,5.29,1.84,5.12,2,1.23,1)
    if(library)hood(f,x,step)
    for(const k of sides){
      f.box(x+k*step/4,12.79,.024,.22,.6,.122,stone)
      medallion(f,x+k*step/4,12.79,.162,.193)
    }
    if(i===lobby){
      f.cut(x,2,2.85,5)
      arcade(f,'open-library-lobby',x,2.85,2.01,1.55,4.5,.64)
      for(const k of sides)wall(f,x+k*1.566,1.4,-.39,.28,6.2,.5)
      continue
    }
    const office=id==='hall-north'&&i===1,blank=id==='hall-north'&&i===3
    if(office)f.door({id:'offices',x:x-.56,width:1.46,height:2.81,paired:true})
    if(!blank)for(const k of sides){
      if(office&&k<0)continue
      light(order,f,'undercroft-'+i+'-'+k,x+k*(office?1.03:.814),.62,office?.77:Math.min(1.33,step-2.6),2.54,office?1:2,.29)
    }
    for(const y of [3.36,3.64,4.77])f.box(x,y,-.018,step,.119,.15,y===3.64?blue:buff)
    if(!office)f.box(x,.48,-.018,step,.119,.15,stone)
  }
}

// A recessed lobby between the lecture room and JCR, open until the
// Library alterations of 1981. Both vestibules stop below the upper floor.
function shell(order,p,model){
  const boxes=[[-91.1,-50.75,4.69,10.65],[-44.25,-26.6,4.69,10.65],
    [-23.75,-17,4.69,10.65],[-26.6,-23.75,7.46,10.65],[-91.1,-17,10.65,17.35]]
  for(const [l,r,n,s] of boxes){
    const a=l+(l===-91.1?skin:0),b=r-(r===-17?skin:0)
    const c=n+skin,d=s-(s===17.35?skin:0)
    wall(p,(a+b)/2,1.4,(c+d)/2,b-a,6.2,d-c)
    p.block((l+r)/2,(n+s)/2,r-l,s-n)
  }
  for(const [l,r] of [[-91.1,-50.75],[-44.25,-17]])wall(p,(l+r)/2,1.4,10.73,r-l,6.2,skin)
  wall(p,-54.05,(4.5+eaves)/2,11.02,74.1-2*skin,eaves-4.5,depth-2*skin)
  pitch(face(p,-54.05,11.02),74.1,depth,eaves,5.63)
  const lobby=model.elevation('library-lobby',face(p,-25.175,7.46,P),{width:2.85,base,top:4.5,skin:true,wall:inner})
  lobby.box(0,.014,1.385,2.85,.14,2.77,tread)
  lobby.box(0,4.448,1.385,2.85,.104,2.77,inner)
  for(const k of sides){
    const side=model.elevation('lobby-'+k,face(p,-25.175+k*(1.425-skin),6.075,-k*R),{width:2.77,base,top:4.5,skin:true,wall:inner})
    side.obstacle(0,-skin/2,2.77,skin)
    side.door({id:k>0?'jcr':'lecture-room',width:1.24,height:2.49})
  }
  // Dead ends against the west range, the stair and the kitchen.
  for(const [x,z,w] of [[-47.5,4.77,6.5],[-75,4.77,10],[-43.81,17.27,14.86],[-86.22,17.27,9.76]]){
    const low=x===-47.5?4.5:base
    wall(p,x,(eaves+low)/2,z,w,eaves-low,skin)
  }
  const west=model.elevation('garden',face(p,-85.55,4.69,P),{width:11.1,skin:true})
  for(const x of [-3.2,0,3.2])light(order,west,'stores-'+x,x,.82,1.53,1.99,2)
  for(const y of [.53,3.25,5.1,9.11,12.56])west.box(0,y,.015,11.1,.125,.16,buff)
}

// The return skins stop behind the front leaf. Extend each bed to
// the true arris before mitring it into its neighbour.
function returnBand(f,y,k,projection=.046){
  f.moulding({y,colour:stone,from:-f.w/2-(k===1?skin:0),to:f.w/2+(k===-1?skin:0),
    mitres:[k<0?0:1,k>0?0:1],profile:[[-.096,-.067],[projection,-.067],[projection,.013],[projection-.027,.067],[-.096,.067]]})
}

// A five-light west window behind high table (Landow 4d). The east
// window is inferred from this and the foreshortened edge of plate 3e.
function end(order,f,width,top,rise,n){
  const w=n===5?7.43:4.79
  light(order,f,'great-window',0,5.43,w,top-5.81,n,n===5?3.37:2.19)
  for(const y of [.53,3.39,4.13,5.19,6.1,7.16,8.12,9.1,10.12,11.25,12.08]){
    if(y>top)break
    if(n===4)returnBand(f,y,0,y===5.19?.162:.046)
    else f.course({y,z:-.023,height:y===5.19?.21:.134,depth:y===5.19?.37:.134,material:dress})
  }
  for(const k of sides){
    f.beam(k*(width/2+.08),top-.07,.05,0,top+rise,.05,.25,stone)
    const x=k*(width/2-.38)
    wall(f,x,top/2-.67,.21,.68,top+1.34,.52)
    f.block(x,.235,.68,.47)
    for(const y of [.53,3.39,5.19,7.16,9.1,11.25,top-.05])
      f.box(x,y,.2,.775,.146,.663,stone)
    if(n===5)light(order,f,'lower-'+k,k*2.68,.69,2.79,2.39,3,.33)
  }
  const m=width/2
  for(const k of sides){
    for(let j=1;j<10;j++){
      const u=(j-5)*m/5
      // Clip both families of diagonal ribbons to the sloping verges.
      const start=(u-m)/2,end=u
      if(end>start)f.beam(k*start,top+rise*(u-start)/m,.024,k*end,top+rise*(u-end)/m,.024,.079,buff)
    }
  }
  if(n===5){
    const draw=mouldings(f,420),head=archPath(0,top-3.75,w/2,3.37,true)
    section(head,[[0,.014],[.15,.128],[.31,.128],[.39,0]],(...q)=>draw(cream,...q))
  }
  f.cyl(0,top+rise+.38,0,.11,.21,1.08,buff,8)
  f.ball(0,top+rise+.95,0,.165,.165,.165,{ornament:stone})
}

function stair(order,p){
  const b=face(p,-43.81,22.94)
  const model=building(b,{id:'keble/hall-stair',period:1908,width:14.86,depth:5.59,eaves:12.42,base,wall:brick,
    source:'G P Landow, Victorian Web, Butterfield 3e, projecting four-light gable',
    inferred:'Stair returns and roof intersection'})
  wall(b,0,5.36,-2.875,14.86-2*skin,14.12,5.59-skin)
  b.block(0,-2.795,14.86,5.59)
  pitch(face(b,0,-5.28,R),10.56,14.86,12.42,5.04)
  const f=model.elevation('pusey',b,{width:14.86,skin:true})
  end(order,f,14.86,12.42,5.04,4)
  for(const k of sides){
    const g=model.elevation(k===1?'east':'west',face(b,k*7.43,-2.875,k*R),{width:5.59-skin,skin:true})
    for(const y of [.53,3.39,4.13,5.19,6.1,7.16,8.12,9.1,10.12,11.25,12.08])
      returnBand(g,y,k,y===5.19?.162:.046)
    if(k<0){
      light(order,g,'landing',0,5.73,1.74,3.89,2,1.12)
      g.door({id:'service',width:1.55,height:2.63})
    }
  }
  light(order,f,'lower',-3.27,.75,2.48,2.32,3,.33)
  f.door({id:'yard',x:2.24,width:1.89,height:2.65,paired:true})
}

function kitchen(order,p){
  const b=face(p,-86.21,24.4)
  const model=building(b,{id:'keble/hall-kitchen',period:1908,width:9.74,depth:7.05,eaves:8.66,base,wall:brick,
    source:'OS north inset, projecting service block',inferred:'Fenestration, stack, roof and yard entrance'})
  wall(b,0,3.48,-3.605,9.74-2*skin,10.36,7.05-skin)
  b.block(0,-3.525,9.74,7.05)
  pitch(face(b,0,-3.525),9.74,7.05,8.66,3.78)
  const f=model.elevation('yard',b,{skin:true})
  for(const x of [-3,0,3]){
    light(order,f,'upper-'+x,x,4.8,1.68,2.32,2,0,1)
    if(x===3)f.door({id:'service',x,width:1.7,height:2.41,paired:true})
    else light(order,f,'lower-'+x,x,.86,1.68,1.99,2)
  }
  for(const k of [-1,0,1]){
    const g=k===0?f:model.elevation(k===1?'east':'west',face(b,k*4.87,-3.605,k*R),{width:7.05-skin,skin:true})
    if(g!==f){
      light(order,g,'gable',0,5.18,1.86,2.26,2)
      for(const k of sides)g.beam(k*3.61,8.6,.035,0,12.43,.035,.19,stone)
    }
    for(const y of [.57,3.32,4.18,7.99,8.48])returnBand(g,y,k)
  }
  stack(p,-87,20.87,12.38,R)
}

// Low link on Landow 3 and 3e. The covered way crosses the service
// walk. Two openings in the diamond band admit daylight from Pusey.
function link(p){
  const b=face(p,-36.1,26.32,R)
  const model=building(b,{id:'keble/pusey-link',period:1908,width:6.76,depth:2.4,eaves:4.29,base,wall:brick,
    source:'Victorian Web, Butterfield 3 and 3e',inferred:'Yard outlet and depth of covered passage'})
  b.box(0,3.97,-1.2,6.76,.64,2.4,brick)
  b.box(0,4.34,-1.2,6.92,.16,2.63,slate)
  for(const [x,w] of [[-2.13,2.5],[2.45,1.86]]){
    b.block(x,-1.2,w,2.4)
    if(x<0)wall(b,x,.975,-1.2,w,5.35,2.4)
    else wall(b,x,.08,-1.2,w,3.56,2.4)
    for(const y of [.36,1.64])b.box(x,y,-1.2,w,.165,2.58,buff)
  }
  for(const k of sides){
    const f=model.elevation(k===1?'pusey':'yard',face(b,0,k===1?0:-2.4,k===1?0:P))
    f.part('passage',{kind:'passage',x:k*.32,y:1.825,width:2.4,height:3.65,depth:2.4})
    f.box(.32*k,3.61,.013,2.75,.209,.214,stone)
    for(let i=0;i<9;i++)f.box((i-4)*.738,4.01,.024,.21,.48,.104,buff)
    const trace=stoneTrace(mouldings(f,410))
    const panel=[[1.52,1.86],[1.52,3.65],[3.38,3.65],[3.38,1.86]].map(([x,y])=>[x*k,y])
    const holes=[2.03,2.87].map(x=>roundel(x*k,2.83,.194))
    for(const mouth of holes)rim(trace,mouth,.89,0)
    trace.plane(clay,0,panel,holes)
    if(k===1){
      trace.bevel(clay,panel,0,panel,-2.4)
      for(const cut of holes)trace.bevel(ochre,cut,0,cut,-2.4)
    }
    for(const x of [2.03,2.87])for(const a of sides)for(const c of sides)
      f.beam(k*x+a*.42,2.83,.038,k*x,2.83+c*.47,.038,.098,stone)
  }
  b.box(.32,.009,-1.2,2.4,.136,2.4,buff)
}
