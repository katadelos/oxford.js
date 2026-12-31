import {cameraCentre,cameraYaw,circuit} from '../../survey/radcliffeSquare.js'
import {site} from '../../core/site.js'
import {placed,retain} from '../../core/placement.js'
import {groundLevel,sides} from '../../architecture/range.js'
import {collar,spear} from '../../architecture/craft/wrought.js'
import {loft,revolve,sweep} from '../../architecture/geometry/surfaces.js'
import {repeatRelief} from '../../architecture/nearby.js'
import {colour,stone,ash,iron} from './cameraExteriorStone.js'
import {reliefColour} from '../../architecture/materials.js'

// Taunt POX0116676, POX0110019 (1901), low tie, knee and head rails,
// heavier standards and alternating points on a stone sill. The collars
// and pier profiles follow the surviving north gateway (2017).
const metal=colour(iron),cap=reliefColour('#504b40','iron')
// The flat straps pass through the uprights. The leaded sockets,
// tenons, fastenings and latch are inferred. Allow the head rail to
// pass below the shoulder of the shorter spikes.
function finial(f,short){
  const h=short?1.252:1.296
  revolve(f,metal,[[-.016,.017],[h,.017]],{steps:4,start:Math.PI/4,faceted:true,range:185})
  revolve(f,cap,[[-.004,.032],[.006,.032],[.009,.024]],{steps:8,caps:true,range:48})
  collar(f,{y:h-.012,r:.025,colour:iron})
  spear(f,{y:h,height:short?.112:.143,colour:iron})
}
function standard(f){
  revolve(f,metal,[[-.021,.086],[.025,.086],[.033,.079],[.069,.079],[.087,.062],
    [.131,.053],[.185,.047],[1.18,.047],[1.224,.074],[1.26,.067],[1.29,.041]],
    {steps:8,range:185,creases:[1,3,6,7,8]})
  for(const y of [.408,.487,1.161,1.283])collar(f,{y,r:.058,colour:iron})
  revolve(f,cap,[[1.29,.042],[1.318,.039],[1.335,.062],[1.366,.073],
    [1.397,.068],[1.432,.05],[1.467,.008]],{steps:12,range:185,creases:[1,2],caps:true})
}

function pier(f){
  const section=[[0,.291],[.36,.291],[.385,.27],[.399,.26],[.427,.26],[.459,.222],
    [1.47,.222],[1.479,.238],[1.493,.238],[1.497,.222],[1.514,.222],[1.546,.232],
    [1.577,.268],[1.586,.268],[1.59,.277],[1.601,.29],[1.632,.29],[1.64,.282],[1.674,.068]]
  loft(f,colour(stone),section.map(([y,r])=>[[-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r]]),
    {smooth:false,caps:true,range:640})
  f.obstacle(0,0,.58,.58)
}
function leaf(f,hand){
  const w=1.211
  for(const x of [0,w]){
    f.box(x,.787,0,.061,1.438,.063,iron)
    for(const y of [.21,1.373])f.box(x,y,0,.073,.026,.074,iron)
    f.cyl(x,1.513,0,.031,.048,.024,iron,8)
  }
  for(const y of [.17,1.412])f.box(w/2,y,0,w+.042,.048,.059,iron)
  for(let j=1;j<10;j++){
    const x=w*j/10
    f.box(x,.798,0,.026,1.28,.026,iron)
    collar(f,{x,y:1.451,r:.023,colour:iron})
    spear(f,{x,y:1.463,height:j%2?.141:.096,colour:iron})
  }
  for(const y of [.269,1.282]){
    // A fixed cranked pintle enters the masonry. Two straps turn
    // with the leaf. Keep the knuckle proud of both faces.
    f.box(-.015,y-.073,-hand*.087,.052,.043,.208,iron)
    f.cyl(0,y,0,.023,.023,.221,iron,12)
    f.cyl(0,y,0,.052,.052,.11,iron,12)
    for(const k of sides){
      f.cyl(0,y+k*.054,0,.055,.055,.009,iron,12)
      f.box(.143,y,k*.032,.283,.051,.012,iron)
      for(const x of [.061,.121,.242])f.cyl(x,y,k*.04,.01,.012,.009,iron,8,0,Math.PI/2)
    }
  }
  const a=w-.038
  f.box(a,.943,0,.124,.212,.076,iron)
  for(const k of sides){
    f.box(a,.943,k*.04,.11,.198,.008,iron)
    for(const i of sides)for(const j of sides)
      f.cyl(a+i*.044,.943+j*.085,k*.046,.006,.006,.007,iron,8,0,Math.PI/2)
  }
  if(hand>0){
    f.cyl(a,.99,0,.013,.013,.166,iron,10,0,Math.PI/2)
    for(const k of sides)f.ball(a,.99,k*.083,.027,.027,.022,iron)
    f.box(a,.908,.046,.009,.027,.006,'#100f0b')
    f.cyl(a,.923,.046,.009,.009,.008,'#100f0b',10,0,Math.PI/2)
  }else{
    f.cyl(w,.408,.065,.012,.012,.643,iron,8)
    for(const y of [.144,.522,.696])f.box(w,y,.044,.065,.032,.089,iron)
    f.box(w-.052,.724,.065,.119,.019,.023,iron)
  }
  f.obstacle(w/2,0,w+.054,.12)
}

const bed=colour('#988975'),joint=colour('#776c5e')
const coping=[[-.185,-.024],[.185,-.024],[.192,-.016],[.192,.038],
  [.183,.048],[.139,.058],[-.139,.058],[-.183,.048],[-.192,.038],[-.192,-.016]]
function railings(m,path,posts,high,low){
  const rail=[]
  for(let j=1;j<path.length;j++){
    const [a,b]=path[j-1],[A,B]=path[j],length=Math.hypot(A-a,B-b)
    const count=Math.round(length/2.869)
    for(let i=0;i<count;i++){
      const x=a+(A-a)*i/count,z=b+(B-b)*i/count
      rail.push([x,groundLevel(m,x,z),z])
    }
  }
  const [x,z]=path.at(-1)
  rail.push([x,groundLevel(m,x,z),z])
  // One mitred sweep through the changes of grade, split the face
  // into three ashlar beds per panel. Four small arrises frame the
  // dish under the bar and the fall on each side of the coping.
  // Take the mitres in plan, then add the grade at each station.
  // Transporting a tilted section round the bend tips the upper flat
  // off the standards by the time it reaches the long straight.
  const plan=rail.map(([x,,z])=>[x,0,z])
  const band=(c,section,range=640)=>sweep(m,c,plan,section,{range,closed:true,caps:true,
    sectionAt:i=>section.map(([d,h])=>[d,h+rail[i][1]])})
  band(bed,[[-.172,-.339],[.172,-.339],[.172,.177],[-.172,.177]])
  band(joint,[[-.174,.169],[.174,.169],[.174,.18],[-.174,.18]])
  band(colour(ash),coping.map(([d,h])=>[d,h+.195]))
  for(const h of [.3,.694,1.471])band(metal,
    [[-.03,h-.017],[.03,h-.017],[.03,h+.014],[.026,h+.019],[-.026,h+.019],[-.03,h+.014]],185)
  for(let i=1;i<rail.length;i++){
    const [x,y,z]=rail[i-1],[X,Y,Z]=rail[i],yaw=Math.atan2(z-Z,X-x)
    const w=Math.hypot(X-x,Z-z),f=placed(m,x,z,yaw,y)
    f.obstacle(w/2,0,w,.38)
    if(i>1)posts.push({x,y:y+.249,z,yaw})
    for(const t of [1/3,2/3]){
      const h=t*(Y-y)
      for(const k of sides)f.box(t*w,h+.082,k*.172,.008,.188,.002,'#796e5c')
      f.box(t*w,h+.253,0,.008,.003,.274,'#908064')
    }
    const n=2*Math.round(w/.304)
    for(let j=1;j<n;j++){
      const t=j/n
      if(i===1&&w*t<.295)continue
      const list=j%2?low:high
      list.push({x:x+(X-x)*t,y:y+.252+(Y-y)*t,z:z+(Z-z)*t,yaw})
    }
  }
}

export function cameraEnclosure(){
  const m=site(0,0,...cameraCentre,-cameraYaw)
  const high=[],low=[],posts=[]
  for(const k of sides){
    const path=circuit(k)
    const [x,z]=path[0],h=groundLevel(m,x,z)
    pier(placed(m,x,z,0,h-.043))
    leaf(retain(placed(m,x-k*.328,z+.032,-Math.PI/2-.044*k,h+.077),'Camera gate'),k)
    railings(m,path,posts,high,low)
  }
  posts.push({x:-.54,y:groundLevel(m,-.54,39.13)+.249,z:39.13})
  repeatRelief(m,posts,standard)
  repeatRelief(m,high,f=>finial(f,false))
  repeatRelief(m,low,f=>finial(f,true))
}
