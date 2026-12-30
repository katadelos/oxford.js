import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides,gradedSill,groundLevel} from '../architecture/range.js'
import {mouldings} from '../architecture/nearby.js'
import {course} from '../architecture/geometry/moulding.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {archPath,section} from '../architecture/profiles.js'
import {pipeSocket,pipeShoe} from '../architecture/roofs/eavesIron.js'
import {cream,tile} from './norhamSite.js'
import {wall,rubbed,paint,lights,lip,cornice,apron,dutch} from './ladyMargaretNewMasonry.js'
import {oriel} from './ladyMargaretNewOriel.js'
import {newRoof,linkRoof,gardenEaves} from './ladyMargaretNewRoof.js'

// 1898. 'New Hall' here is Champneys's 1881–83 extension to the villa
// (NHLE 1046698). POX0110480, catalogued 1895, includes Wordsworth in
// the foreground. Use the *view*, not that date. Its end elevation
// agrees with Taunt POX0089595 and The Builder's 1897 Wordsworth plate.
const record={period:'1898',source:'NHLE 1046698, Thomas POX0316099 (c.1900), Taunt POX0089595 and POX0110480, The Builder (1897), Life and Letters of Maggie Benson facing p.47, LMH Brown Book 2019 p.46',
  inferred:'Bay widths, levels, mouldings and roof pitches estimated. Blind west parapet and stair abutments deduced from garden silhouette. Rainwater fittings and joinery sections chosen.'}
const base=-1.65,eaves=8.1,ridge=12.32,width=17.2,depth=12.3
const axes=[-6.45,-2.15,2.15,6.45]
const step=stockSection('lmh/garden-step',[
  [-.5,-.5],[.439,-.5],[.439,.026],[.459,.038],[.488,.038],[.5,.074],
  [.5,.351],[.486,.398],[-.329,.5],[-.5,.5]
])(material('ashlar','#bda88b'))

// Taunt's narrow white side lights stop well above the pavement.
// Keep the threshold below them. The slab beside the doorcase meets
// the stone tongue under the leaf, and a single riser takes the fall.
function gardenDoor(f){
  const sill=gradedSill(f,0,2.68,.102,.44),height=1.3-sill
  f.door({id:'garden-door',width:1.03,sill,height,paint:'#394033',trim:cream})
  for(const k of sides)lights(f,'side-light-'+k,k*.921,.61,1.38,.44,
    {count:1,columns:1,centre:0,use:'landing'})
  const bed=Math.min(...[-1.34,0,1.34].map(x=>groundLevel(f,x,.44)))-.085
  f.box(0,(sill+bed)/2-.003,.27,2.68,sill-bed-.006,.34,step)
  for(const k of sides)f.box(k*.98,(sill+bed)/2-.003,.02,.72,sill-bed-.006,.144,step)
  cornice(f,0,1.554,2.48)
}

function fanHood(entry){
  const spring=eaves+.45,r=.99
  entry.part('fan-hood',{kind:'hood',x:0,y:eaves+.75,width:2.6,height:1.5,projection:.14})
  const head=entry.elevation('fan',face(entry,0,0),{width:2.24,base:eaves,top:spring+r,skin:true,wall})
  head.opening({id:'radial',kind:'fan',x:0,y:eaves+.745,width:2*r,height:1.39,
    lights:3,rows:2,trim:paint,sill:false,chamber:{station:entry.survey(0,0),use:'landing'}})
  const draw=mouldings(entry,800)
  // The central stile continues above the spring to a pale key.
  entry.box(0,spring+.301,.018,.091,1.369,.096,paint)
  entry.box(0,spring+.953,.019,.188,.257,.218,paint)
  const arch=archPath(0,spring,r,r,false,28)
  const path=[[-r,eaves+.01],...arch,[r,eaves+.01]]
  section(path,[[-.016,-.052],[-.016,.022],[-.008,.034],[.014,.034],[.02,.028],
    [.027,.028],[.036,.035],[.039,.047],[.056,.047],[.062,.039],[.062,-.06]],
    (...points)=>draw(paint,...points))
  section(path,[[.062,-.825],[.062,.035],[.104,.035],[.108,.041],[.108,.064],
    [.145,.064],[.145,.072],[.162,.087],[.23,.087],[.23,-.825]],(...points)=>draw(rubbed,...points))
  entry.box(0,spring+1.162,.053,.232,.218,.235,rubbed)
  entry.box(0,spring+1.286,.047,.329,.072,.271,rubbed)
}

function eastEnd(model,s){
  const plane=face(s,width/2,0,pi/2)
  const f=model.elevation('east',plane,{width:depth,skin:true})
  for(const k of sides){
    lights(f,'ground-'+k,k*3.21,1.36,2.24,.87,{arch:true})
    oriel(f,k*3.21,k<0?'south-oriel':'north-oriel')
    dutch(f,'gable-'+k,k*depth/4,depth/2,eaves,4.72,2.99,9.68,true)
    corner(f,k)
    // Slender pale pipes beside the oriels in both Taunt photographs.
    const u=k*4.695,foot=groundLevel(f,u,.201)+.195
    f.cyl(u,(7.934+foot)/2,.106,.042,.042,7.934-foot,paint,18)
    for(let i=0;i<=5;i++)pipeSocket(f,u,foot+i*(7.874-foot)/5,.106,.042,paint)
    pipeShoe(f,u,foot,.106,.042,paint)
    f.cyl(u,7.973,.106,.077,.045,.112,paint,20)
  }
  const entry=model.elevation('east-entrance',face(plane,0,.82),{width:3.38,skin:true})
  entry.box(0,(eaves+base)/2,-.49,3.38,eaves-base,.66,wall)
  entry.block(0,-.41,3.38,.82)
  gardenDoor(entry)
  for(const [i,y] of [3.08,6.42].entries()){
    lights(entry,'stair-'+i,0,y,1.91,.7,{count:3,columns:2,use:'landing'})
    cornice(entry,0,y+1.17,2.66)
  }
  course(f,rubbed,[[-6.15,eaves,.132],[-5.72,eaves,.132],[-5.72,eaves,0],
    [-1.69,eaves,0],[-1.69,eaves,.82],[1.69,eaves,.82],[1.69,eaves,0],
    [5.72,eaves,0],[5.72,eaves,.132],[6.331,eaves,.132]],lip)
  fanHood(entry)
}

function garden(model,s){
  const f=model.elevation('garden',face(s,0,depth/2),{skin:true})
  for(const [i,x] of axes.entries()){
    lights(f,'ground-'+i,x,1.37,2.43,1.02,{arch:true})
    lights(f,'upper-'+i,x,5.58,2.49,1.02)
    cornice(f,x,7.02,2.45)
    apron(f,x,4.246)
    apron(f,x,7.765)
    const d=f.elevation('dormer-'+i,face(f,x,.018),{width:2.26,base:eaves,top:10.58,skin:true,wall:paint})
    d.box(0,9.34,-1.11,2.26,2.48,1.9,wall)
    lights(d,'attic',0,9.37,2.09,.875)
    course(d,paint,[[-1.13,10.56,-1.922],[-1.13,10.56,0],[1.13,10.56,0],[1.13,10.56,-1.922]],
      [[-.048,-.1],[.019,-.1],[.019,-.086],[.032,-.086],[.053,-.066],[.056,-.043],
        [.067,-.043],[.067,-.037],[.103,-.037],[.109,-.032],[.109,.016],[-.048,.016]])
  }
  gardenEaves(f,width,axes)
}

// The dark stop just round the corner from the first garden window
// in POX0316099. Carry the approach pilaster round the opposite turn.
function corner(f,k){
  const u=5.72,v=k>0?6.331:6.15,x=k*(u+v)/2
  f.box(x,6.276,.062,v-u,6.202,.14,rubbed)
  corbel(f,k*5.935)
  const cap=[[k*u,9.344,-.055],[k*u,9.344,.132],[k*v,9.344,.132],
    [k*v,9.344,k>0?-.45:-.042]]
  if(k>0)cap.push([6.087,9.344,-.45])
  else cap.reverse()
  course(f,rubbed,cap,lip)
}

function corbel(f,x){
  const u=.162
  course(f,rubbed,[[x-u,3.175,-.024],[x-u,3.175,.031],[x+u,3.175,.031],[x+u,3.175,-.024]],[
    [-.032,-.345],[.027,-.345],[.031,-.34],[.031,-.281],[.059,-.281],
    [.064,-.277],[.064,-.249],[.031,-.249],[.031,-.229],[.039,-.215],
    [.091,-.18],[.114,-.137],[.114,-.097],[.103,-.092],[.103,-.085],
    [.131,-.085],[.14,-.076],[.14,-.039],[.151,-.035],[.151,.009],[-.032,.009]])
}

function approach(model,s){
  const f=model.elevation('front',face(s,0,-depth/2,pi),{skin:true})
  const aprons=[]
  for(const [i,x] of axes.entries()){
    lights(f,'ground-'+i,x,1.37,2.43,1.02,{arch:true})
    lights(f,'upper-'+i,x,5.58,2.49,1.02)
    dutch(f,'attic-'+i,x,4.3,eaves,3.46,2.33,9.63)
    apron(f,x,4.246)
    aprons.push(apron(f,x,8.426))
    cornice(f,x,7.02,2.45)
  }
  const piers=[]
  for(const x of [-8.375,-4.3,0,4.3,8.375]){
    const east=x===-8.375,h=east?6.202:5.93,y=3.175+h/2
    piers.push(f.part('pier-'+x,{kind:'pilaster',x,y,width:.45,height:h,projection:.181}))
    f.box(x,y,.086,.45,h,.19,rubbed)
    if(!east)cornice(f,x,9.05,.552,.181)
    corbel(f,x)
  }
  f.moulding({y:3.39,profile:lip,colour:rubbed,around:piers})
  f.moulding({y:7.97,profile:lip,colour:rubbed,around:[...piers,...aprons]})
}

// LMH Brown Book 2019 p.46. Part roughcast, six small-paned windows
// above the exposed brick. The garden lights fall between the chamber
// floors. The single dormer is centred over the link in Benson.
function stair(p){
  const w=4.6,d=8.8,s=face(p,-8.6,.65),h=7.35
  const model=building(face(s,0,-d/2,pi),{...record,id:'lady-margaret/stair',width:w,depth:d,eaves:h,base,wall,
    joins:[{to:'lady-margaret/old-hall',straight:true,step:2.4}]})
  s.block(0,0,w,d)
  s.box(0,(h+base)/2,0,w,h-base,d-.32,wall)
  const front=model.elevation('front',face(s,0,-d/2,pi),{skin:true,wall:material('render','#baa68c')})
  front.box(0,.37,.016,w,4.04,.056,wall)
  front.moulding({y:2.39,colour:rubbed,profile:[[-.014,-.112],[.053,-.112],
    [.06,-.104],[.06,-.079],[.077,-.079],[.077,-.035],[-.014,.023]]})
  const landing={count:1,columns:4,centre:0,use:'landing'}
  for(const [i,x] of [-1.31,0,1.31].entries()){
    lights(front,'landing-'+i,x,3.52,1.65,1.04,landing)
    lights(front,'upper-'+i,x,6.25,1.41,1.04,landing)
  }
  const back=model.elevation('garden',face(s,0,d/2),{skin:true})
  lights(back,'low',-.27,.12,1.34,1.05,{count:1,use:'landing'})
  lights(back,'landing',-.27,3.85,1.76,.76,{use:'landing'})
  linkRoof(s,front,back,w,d,h)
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
  const west=model.elevation('west',face(s,-width/2,0,-pi/2),{width:depth})
  for(const k of sides)dutch(west,'gable-'+k,k*depth/4,depth/2,eaves,4.53,2.99,null,true)
  newRoof(s,width,depth,eaves,ridge,axes)
  garden(model,s)
  eastEnd(model,s)
}
