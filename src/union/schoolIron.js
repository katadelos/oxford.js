import {placed,retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {ironBar,gate,vane} from '../architecture/craft/wrought.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {samples,sweep,revolve,loft} from '../architecture/geometry/surfaces.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'

const iron=material('iron','#2f3533'),lead=material('lead','#797971')
const bronze=material('brass','#987348'),ash=material('ashlar','#b4a083')
const white=material('paint','#e3dac1'),dark=material('wood','#45372a')
const ring=(r,n=12)=>samples(n,u=>[r*Math.cos(2*pi*u),r*Math.sin(2*pi*u)],true)

// The wall turns through a splay on the way into the court. Turn
// the balusters with it, keeping a clear 2.38 m between the shoes.
function screen(g,a,b){
  const [x,z]=a,[u,v]=b,w=Math.hypot(x-u,z-v),n=Math.round(w/.166)
  const f=retain(placed(g,(x+u)/2,(v+z)/2,Math.atan2(z-v,u-x),0),'rail')
  f.block(0,0,w,.447)
  f.box(0,-.119,0,w,.942,.442,ash)
  for(const y of [.477,1.799])f.box(0,y,0,w,.044,.073,iron)
  for(let i=0;i<n;i++){
    const x=w*(i/n-.5)
    f.cyl(x,1.132,0,.016,.016,1.361,iron,9)
    revolve(f,iron,[[.464,.031],[.49,.034],[.531,.021],[.784,.024],[.803,.033],
      [.827,.021],[.864,.036],[.891,.033],[.931,.017]],{x,steps:8,caps:true,range:380})
    for(const y of [1.477,1.737])f.cyl(x,y,0,.03,.031,.027,iron,8)
    if(i)continue
    f.box(x,1.123,0,.042,1.378,.048,iron)
    revolve(f,iron,[[1.801,.051],[1.852,.034],[1.883,.049],[1.928,.048],[1.97,.025],
      [1.991,.034],[2.043,.008]],{x,steps:10,caps:true,range:380})
  }
}

export function schoolGate(model,p){
  model.part('cast-iron-gateway',{kind:'passage',x:0,y:1.28,z:1.131,width:2.38,height:2.56})
  for(const k of sides){
    const plan=[[8.173*k,.102],[5.791*k,.102],[3.566*k,.102],[2.152*k,.102],[1.415*k,.872],[1.415*k,1.116]]
    for(let j=1;j<plan.length;j++)screen(p,plan[j-1],plan[j])
    course(p,ash,plan.map(([x,z])=>[x,.312,z]),[
      [-.246,0],[.246,0],[.246,.056],[.213,.112],[.117,.143],[-.117,.143],[-.213,.112],[-.246,.056]])
    const post=retain(placed(p,k*1.313,1.139,0,0),'gate-post')
    for(const i of sides)for(const j of sides){
      post.cyl(.081*i,1.033,.081*j,.027,.026,1.69,iron,10)
      post.ball(.081*i,1.954,.081*j,.046,.081,.046,iron)
    }
    for(const y of [.214,1.739,1.862])post.box(0,y,0,.274,.068,.263,iron)
    post.box(0,.084,0,.254,.33,.237,ash)
    post.block(0,0,.236,.235,false)
    post.box(0,1.892,.027,.147,.048,.174,iron)
  }
  const arch=samples(40,t=>[1.239*Math.cos(t*pi),1.873+.887*Math.sin(t*pi),1.139])
  ironBar(p,arch,{width:.067,depth:.082,colour:iron})
  // The leaves swing into the forecourt, leaving the arch and its
  // pair of cast uprights on the survey line.
  gate(retain(placed(p,0,1.219,0,.048),'open-pair'),{width:2.383,height:2.138,open:pi/2,
    spacing:.141,colour:iron})
}

function clock(f){
  const g=retain(f,'dial')
  g.cyl(0,.345,.834,.288,.298,.119,dark,36,0,pi/2)
  g.cyl(0,.345,.908,.254,.261,.064,white,36,0,pi/2)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    g.box(.203*Math.sin(a),.345+.203*Math.cos(a),.953,.021,.062,.028,iron,0,-a)
  }
  g.beam(0,.345,.963,.153,.428,.963,.017,iron)
  g.beam(0,.345,.965,-.067,.449,.965,.024,iron)
  g.cyl(0,.345,.984,.027,.027,.041,bronze,12,0,pi/2)
}

function louvre(f){
  const trace=stoneTrace(mouldings(f,640))
  const arch=samples(22,u=>[-.451*Math.cos(u*pi),1.551+.412*Math.sin(u*pi)])
  const board=[[-.686,1.541],...arch,[.686,1.541],[.686,2.079],[-.686,2.079]]
  trace.plane(white,.716,board)
  trace.bevel(white,board,.716,board,.561)
  trace.plane(white,.561,board)
  sweep(f,white,arch.map(p=>[...p,.722]),[[-.041,-.087],[-.041,.026],[-.029,.051],
    [.043,.068],[.073,.044],[.092,-.069]],{up:[0,0,1],caps:true,closed:true,range:640})
  f.cyl(0,2.454,.588,.122,.114,.074,iron,24,0,pi/2)
  const path=samples(40,t=>[.146*Math.cos(2*pi*t),2.454+.146*Math.sin(2*pi*t),.617],true)
  sweep(f,white,path,ring(.034),{up:[0,0,1],loop:true,smooth:true,closed:true,range:640})
}

export function cupola(f){
  const g=retain(f,'bell-turret',380)
  g.box(0,.007,0,1.617,1.444,1.617,white)
  g.box(0,-.219,0,1.686,.862,1.686,lead)
  const plan=(a,y)=>[[-a,y,-a],[-a,y,a],[a,y,a],[a,y,-a]]
  for(const [r,y] of [[.808,.631],[.725,2.001],[.551,2.624]])
    course(f,white,plan(r,y),profile(-.056).projection(.108).fillet(.044).astragal(.018)
      .ovolo(.064,.056).fillet(.064).weather(.124,.027).points,{loop:true,caps:false,range:1600})
  for(const i of sides)for(const j of sides){
    const x=i*.587,z=j*.587
    g.box(x,1.326,z,.246,1.009,.241,white)
    g.box(x,1.59,z,.319,.091,.315,white)
    g.box(x,1.014,z,.312,.307,.302,white)
    revolve(f,white,[[.883,.088],[.931,.111],[.978,.072],[1.414,.065],[1.489,.097],[1.558,.108]],
      {x:x+i*.122,z:z+j*.122,steps:12,caps:true,range:1200})
  }
  g.box(0,2.443,0,1.134,.554,1.134,white)
  for(let i=0;i<4;i++)louvre(face(g,0,0,i*pi/2))
  clock(g)
  // Cast bell. The return of the lip leaves room for its clapper.
  revolve(f,bronze,[[1.189,.347],[1.246,.348],[1.289,.284],[1.334,.263],[1.404,.224],
    [1.581,.181],[1.614,.14],[1.655,.051],[1.693,.049],[1.693,.011],
    [1.596,.017],[1.569,.133],[1.397,.184],[1.223,.258],[1.189,.301],[1.189,.347]],
    {steps:32,creases:[1,2,3,6,7,9,10,14],range:640})
  g.cyl(0,1.354,0,.022,.023,.467,iron,10)
  g.ball(0,1.128,0,.063,.077,.064,iron)
  g.box(0,1.739,0,1.28,.141,.147,dark)
  const courses=[[2.816,.689],[2.912,.683],[3.059,.501],[3.146,.321],[3.188,.129]]
  const dome=courses.map(([y,a])=>samples(32,t=>[a*Math.sin(t*2*pi),y,a*Math.cos(t*2*pi)],true))
  loft(f,lead,dome,{caps:true,range:1600})
  for(let i=0;i<32;i+=4)sweep(f,lead,dome.map(row=>row[i]),ring(.021,6),
    {closed:true,caps:true,smooth:true,range:1600})
  g.ball(0,3.211,0,.135,.171,.135,bronze)
  vane(placed(g,0,0,0,3.212),{yaw:-.386})
}
