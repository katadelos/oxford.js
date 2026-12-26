import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {downpipe,gutter} from '../architecture/roofs/rainwater.js'
import {mouldings,profiledSupport} from '../architecture/nearby.js'
import {cap,loft,revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {brick,red,tile,cream} from './norhamSite.js'

// 1898. Taunt POX0089595 and POX0110480 (both catalogued 1895) identify
// Champneys and show the two Dutch heads end-on, with a door between
// the oriels. NHLE 1046698 distinguishes the four paired sashes per floor
// on each long face, hipped garden dormers and pilastered approach.
const record={period:'1898',source:'NHLE 1046698, Thomas POX0316099 (c.1900), Taunt POX0089595 and POX0110480, Life and Letters of Maggie Benson facing p.47',
  inferred:'Bay widths, section, Dutch curves, flues and concealed west wall. Stair width and setback estimated from villa junction.'}
const wall=material('brick',brick),rubbed=material('brick',red),joinery=material('paint',cream)
const base=-1.65,eaves=8.1,ridge=12.32,width=17.2,depth=12.3
const axes=[-6.45,-2.15,2.15,6.45]
const lip=profile(-.02,-.12,.007).projection(.1).ovolo(.06,.08).fillet(.075).weather(.16,.05).points

function sash(f,id,x,y,width,height,lights=3){
  f.opening({kind:'sash',id,x,y,width,height,lights,rows:4,trim:joinery})
}
function pair(f,id,x,y,h,w=1.02){
  for(const k of sides)sash(f,id+(k<0?'-left':'-right'),x+k*(w+.11)/2,y,w,h)
  f.box(x,y,-.038,.114,h,.12,joinery)
}
function cornice(f,x,y,w,z=0){
  // Both tails die in the brickwork behind the projecting stops.
  course(f,new Color(red),[[x-w/2,y,-.17],[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y,-.17]],lip,{caps:false})
}
function pediment(f,x,y,w,z,colour){
  const r=w/2
  for(const k of sides){
    const path=samples(5,t=>[x+k*r*(1-.87*t),y+.42*r*t*(2-t),z])
    sweep(f,new Color(colour),path,[[-.07,-.22],[.075,-.22],[.075,.025],[.03,.025],[0,.105],[-.07,.105]],
      {closed:true,caps:true,up:[0,0,1]})
  }
}

// Each half of the end wall rises from the same bed. The reverse curves
// leave sky between the gables. A narrow cut face receives the sash, the
// solid cheeks run back to the tiles on either side of it.
function dutch(f,id,x,span,h,w,y){
  const a=span/2,b=w/2
  const g=f.elevation(id,face(f,x,0),{base:eaves,top:eaves+h,width:w,skin:true,wall})
  g.box(0,eaves+h/2,-.25,w,h,.18,wall)
  pair(g,'attic',0,y,2.23,.845)
  cornice(g,0,y+1.32,1.94)
  for(const k of sides){
    const curve=samples(8,t=>[k*(a-(a-b)*t),eaves+h*(.24+.59*t*t*(3-2*t))])
    const edge=[[k*a,eaves],...curve,[k*b,eaves]]
    loft(g,new Color(brick),[-.34,0].map(z=>edge.map(([u,v])=>[u,v,z])),{smooth:false,caps:true})
    sweep(g,new Color(red),curve.map(([u,v])=>[u,v,0]),[[-.055,-.37],[.055,-.37],[.055,.055],[-.055,.055]],
      {up:[0,0,1],closed:true,caps:true})
  }
  cornice(g,0,eaves+h,w+.2)
  pediment(g,0,eaves+h+.12,w+.4,0,red)
  // Broken pediment with a short turned terminal in the gap.
  const crest=eaves+h
  g.box(0,crest+.26,-.13,.34,.45,.39,rubbed)
  revolve(g,new Color(red),[[.45,.22],[.56,.22],[.61,.136],[.76,.19],[.83,.18],[.99,.018]]
    .map(([v,r])=>[crest+v,r]),{z:-.11,steps:8,caps:true})
}

function oriel(f,k){
  const x=k*3.1
  f.bay({id:k<0?'south-oriel':'north-oriel',x,width:2.78,frontWidth:2.61,projection:.84,
    lights:3,columns:2,returnColumns:1,rows:4,y:5.53,height:2.19,base:4.05,top:6.89,
    surround:joinery,trim:joinery,courses:[4.17,6.89]})
  // The three-sided white apron draws back towards the brickwork,
  // retaining a broad bed immediately below the sash sill.
  const ring=(y,d)=>[[x-1.39,y,0],[x-1.305,y,d],[x+1.305,y,d],[x+1.39,y,0]]
  profiledSupport(f,ring)(new Color(cream),[[3.49,.045],[3.6,.34],[3.72,.56],[3.85,.71],[3.96,.79],[4.05,.84]])
  pediment(f,x,7.01,2.58,.82,cream)
  const crown=samples(10,t=>[x-1.23*Math.cos(pi*t),6.94+.55*Math.sin(pi*t)])
  loft(f,new Color(cream),[.6,.79].map(z=>crown.map(([u,v])=>[u,v,z])),{smooth:false,caps:true})
}

function eastEnd(model,s){
  const plane=face(s,width/2,0,pi/2)
  const f=model.elevation('east',plane,{width:depth,skin:true})
  for(const k of sides){
    pair(f,'ground-'+k,k*3.1,1.36,2.24,.87)
    oriel(f,k)
    dutch(f,'gable-'+k,k*depth/4,depth/2,4.72,2.99,9.68)
    cornice(f,k*3.88,eaves,4.3)
  }
  const entry=model.elevation('east-entrance',face(plane,0,.82),{width:3.38,skin:true})
  entry.box(0,(eaves+base)/2,-.49,3.38,eaves-base,.66,wall)
  entry.block(0,-.41,3.38,.82)
  entry.door({id:'garden-door',x:0,width:1.03,sill:-1.06,height:2.36,paint:'#394033',trim:cream})
  for(const k of sides)sash(entry,'side-light-'+k,k*.845,.61,.46,1.38,1)
  entry.box(0,-1.15,.18,2.68,.18,.52,'#bda88b')
  for(const [i,y] of [3.08,6.42].entries()){
    for(const k of [-1,0,1])sash(entry,'stair-'+i+'-'+k,k*.81,y,.735,1.91,2)
    cornice(entry,0,y+1.17,2.66)
  }
  entry.part('fan-hood',{kind:'hood',x:0,y:eaves+.75,width:2.6,height:1.5,projection:.14})
  const head=entry.elevation('fan',face(entry,0,0),{width:2.24,base:eaves,top:eaves+1.48,skin:true,wall})
  head.opening({id:'radial',kind:'fan',x:0,y:eaves+.745,width:1.98,height:1.39,lights:3,rows:2,trim:joinery})
  entry.box(0,eaves-.06,-.45,3.56,.15,1.15,rubbed)
  for(const k of sides)entry.box(k*1.15,eaves+.22,-.41,.21,.47,.82,wall)
  const hood=samples(14,t=>[-1.16*Math.cos(pi*t),eaves+.45+1.16*Math.sin(pi*t),0])
  sweep(entry,new Color(red),hood,[[-.14,-.83],[.065,-.83],[.065,.065],[.03,.145],[-.14,.145]],
    {up:[0,0,1],closed:true,caps:true})
  entry.box(0,eaves+1.61,.09,.19,.37,.23,rubbed)
}

// Thomas POX0316099, c.1900. Below the paired sashes the apron dips at
// the ends and arches back up to the centre. POX0025205 shows the two
// little feet and the shadow beneath the lowest row of headers.
function apron(f,x,y){
  const edge=[[-1.08,0],[-1.08,-.33],...samples(5,t=>[-.48+.96*t,-.33+.16*Math.sin(t*pi)]),[1.08,-.33],[1.08,0]]
  const draw=mouldings(f,640),tint=new Color('#924834')
  const front=edge.map(([u,v])=>[x+u,y+v,.106])
  cap(draw,tint,front)
  for(const [i,a] of front.entries()){
    const b=front[(i+1)%front.length]
    draw(tint,a,b,[b[0],b[1],0],[a[0],a[1],0])
  }
  const foot={ornament:red}
  for(const k of sides){
    f.box(x+k*.96,y-.38,.06,.24,.16,.151,foot)
    f.box(x+k*.96,y-.505,.061,.189,.114,.183,foot)
  }
}

function garden(model,s){
  const f=model.elevation('garden',face(s,0,depth/2),{skin:true})
  for(const [i,x] of axes.entries()){
    pair(f,'ground-'+i,x,1.37,2.43)
    pair(f,'upper-'+i,x,5.58,2.49)
    cornice(f,x,7.02,2.45)
    apron(f,x,4.24)
    apron(f,x,7.99)
    const d=f.elevation('dormer-'+i,face(f,x,.018),{width:2.26,base:eaves,top:10.58,skin:true,wall:joinery})
    d.box(0,9.34,-1.11,2.26,2.48,1.9,wall)
    pair(d,'attic',0,9.37,2.09,.875)
    d.box(0,10.52,.009,2.39,.124,.212,joinery)
  }
  for(const x of [-8.34,-4.3,0,4.3,8.34])
    downpipe(f,{path:[[x,7.74,.104],[x,-.86,.104],[x,-.99,.25]],radius:.052,head:false})
  for(let i=0;i<40;i++)f.box((i-19.5)*.43,7.866,.123,.122,.152,.285,{ornament:cream})
  gutter(f,{path:[[-width/2,8.05,0],[width/2,8.05,0]]})
  f.box(0,7.91,.017,width,.16,.14,'#554038')
}

function approach(model,s){
  const f=model.elevation('front',face(s,0,-depth/2,pi),{skin:true})
  for(const [i,x] of axes.entries()){
    pair(f,'ground-'+i,x,1.37,2.43)
    pair(f,'upper-'+i,x,5.58,2.49)
    dutch(f,'attic-'+i,x,4.3,3.46,2.33,9.63)
    apron(f,x,4.24)
    apron(f,x,8.38)
    cornice(f,x,7.02,2.45)
  }
  const piers=[]
  for(const x of [-8.375,-4.3,0,4.3,8.375]){
    piers.push(f.part('pier-'+x,{kind:'pilaster',x,y:6.14,width:.45,height:5.93,projection:.181}))
    f.box(x,6.14,.086,.45,5.93,.19,rubbed)
    cornice(f,x,9.05,.58,.15)
    f.box(x,3.04,.072,.29,.33,.16,rubbed)
  }
  for(const y of [3.39,7.87])f.moulding({y,profile:lip,colour:rubbed,around:piers})
}

function stair(p){
  // Two tiers of close-set small-pane windows above a brick plinth on
  // the approach (LMH Brown Book 2019 p.46). Garden stair lights sit
  // between chamber levels, under a single dormer in the Benson plate.
  const w=4.6,d=8.8,s=face(p,-8.6,.65),h=7.35
  const model=building(face(s,0,-d/2,pi),{...record,id:'lady-margaret/stair',width:w,depth:d,eaves:h,base,wall,
    joins:[{to:'lady-margaret/old-hall',straight:true,step:2.4}]})
  s.block(0,0,w,d)
  s.box(0,(h+base)/2,0,w,h-base,d-.32,wall)
  const front=model.elevation('front',face(s,0,-d/2,pi),{skin:true,wall:material('render','#baa68c')})
  front.box(0,.37,.016,w,4.04,.056,wall)
  for(const [i,x] of [-1.31,0,1.31].entries()){
    sash(front,'landing-'+i,x,3.52,1.04,1.65)
    sash(front,'upper-'+i,x,6.25,1.04,1.41)
  }
  const back=model.elevation('garden',face(s,0,d/2),{skin:true})
  sash(back,'low',-.27,.12,1.05,1.34)
  pair(back,'landing',-.27,3.85,1.76,.76)
  const dormer=back.elevation('head',face(back,0,0),{width:2.12,base:h,top:9.03,skin:true,wall})
  dormer.box(0,8.19,-1.43,2.12,1.68,2.54,wall)
  pair(dormer,'high',0,8.19,1.36,.74)
  dormer.gable(0,9.03,-1.29,2.65,1.2,2.12,brick,pi/2)
  for(const k of sides){
    dormer.box(k*.53,9.63,-1.28,1.75,.12,2.92,tile,0,-k*Math.atan2(1.2,1.06))
    s.box(0,h+1.74,k*d/4,w,.14,Math.hypot(d/2,3.48)+.22,tile,0,0,k*Math.atan2(3.48,d/2))
  }
}

export function newHall(p){
  stair(p)
  const s=face(p,2.3,0)
  const model=building(face(s,0,-depth/2,pi),{...record,id:'lady-margaret/new-hall',width,depth,eaves,base,wall,
    outline:[[-8.6,-6.15],[8.6,-6.15],[8.6,-1.69],[9.42,-1.69],
      [9.42,1.69],[8.6,1.69],[8.6,6.15],[-8.6,6.15]].map(q=>s.survey(...q)),
    joins:[{to:'lady-margaret/stair',straight:true,step:-2.4}],roof:{rise:ridge-eaves,cover:tile}})
  s.block(0,0,width,depth)
  s.box(-.08,(base+eaves)/2,0,width-.16,eaves-base,depth-.32,wall)
  approach(model,s)
  model.elevation('west',face(s,-width/2,0,-pi/2),{width:depth})
  // Two ridges with a lead valley. The eastern parapet masks the tile
  // ends while the blind western gables meet the lower stair roof.
  const wings=[],openings=[]
  for(const k of sides){
    const z=k*depth/4,rise=ridge-eaves
    s.gable(-width/2+.09,eaves,z,.18,rise,depth/2,brick)
    wings.push({x:-.17,y:eaves,z,width:width-.34,depth:depth/2,rise})
  }
  // The little roofs must go right back to meet the main slope.
  // The turned-up edge of each opening flashes the chimney breast.
  for(const x of axes){
    wings.push({x,z:4.84,y:10.58,width:2.96,depth:2.42,hip:[1.17,0],rise:.84,yaw:pi/2})
    wings.push({x,z:-4.58,y:10.86,width:2.88,depth:2.33,rise:.88,yaw:pi/2})
    s.box(x,9.48,-4.78,2.33,2.76,2.06,wall)
    s.gable(x,10.86,-4.52,2.58,.88,2.33,brick,pi/2)
  }
  for(const [x,z] of [[-6.4,2.81],[.02,2.81],[6.45,2.81],[6.45,-2.81],[-6.4,-2.81]]){
    openings.push({plan:roofFootprint({x,z,width:1.64,depth:.77})})
    s.box(x,11.63,z,1.64,5.54,.77,wall)
    for(const y of [13.94,14.32])s.box(x,y,z,1.87,.17,.95,rubbed)
    for(const u of [-.59,-.2,.2,.59]){
      s.cyl(x+u,14.6,z,.135,.159,.47,tile,10)
      s.cyl(x+u,14.82,z,.152,.152,.068,red,10)
    }
  }
  roofPlanes(s,{wings,openings,colour:tile,thickness:.092})
  garden(model,s)
  eastEnd(model,s)
}
