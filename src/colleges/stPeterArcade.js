import {Color} from 'three'
import {face,pi,sides} from '../architecture/range.js'
import {archPath,section} from '../architecture/profiles.js'
import {revolve,loft} from '../architecture/geometry/surfaces.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {carving,carvedLeaf} from '../architecture/ornament/relief.js'

const ash=new Color('#c3ae8b'),pale=new Color('#d7c29d'),bed=new Color('#968260')
const lime='#cebfa6'

// POX0079265 looking east, 1907 Taunt plan POX0096135. A double
// chamfer and a roll return on both faces of each open stone arch.
export function openArch(g,r,spring,rise,top,depth,round=false){
  const arc=archPath(0,spring,r,rise,!round,16)
  const draw=mouldings(g,760),trace=stoneTrace(draw)
  for(const z of [0,-depth]){
    trace.plane(ash,z,[...arc,[r,top],[-r,top]])
    const dir=z?-1:1
    section(arc,[[0,-.05],[0,.031],[.051,.08],[.091,.09],[.141,.052],[.168,.052],
      [.182,.117],[.237,.146],[.287,.119],[.337,.047],[.337,-.013]].map(([x,d])=>[x,z+d*dir]),
      (...p)=>draw(pale,...p))
  }
  loft(g,bed,[0,-depth].map(z=>arc.map(([x,y])=>[x,y,z])),{closed:false,smooth:false})
  for(const k of sides)g.box(k*(r+.078),spring-.066,-depth/2,.385,.144,depth+.288,pale)
}
function pier(g){
  revolve(g,ash,[[.325,.495],[.433,.489],[.525,.371],[4.486,.371],[4.732,.434],[4.848,.487]],{steps:8,caps:true})
  for(let i=0;i<4;i++){
    const u=face(g,0,0,i*pi/2)
    revolve(u,pale,[[.347,.199],[.397,.221],[.437,.22],[.498,.159],[.552,.18],[.607,.143],
      [4.329,.143],[4.352,.165],[4.402,.166],[4.422,.151],[4.669,.246],[4.753,.247],[4.774,.283],[4.844,.283]],
      {z:.274,steps:12,creases:[2,5,6,8,11],caps:true})
    for(const k of sides)carvedLeaf(carving(u,{x:k*.067,y:4.413,z:.419,size:.249,angle:-k*.316,range:72}),{veins:false})
  }
}
// The tower has a separate pair of arches and its own enclosing walls.
export function naveArcade(root){
  const f=face(root,0,-7.68)
  f.box(12.17,.02,3.5,24.34,.2,8.36,'#a99b87')
  for(let i=0;i<6;i++){
    const z=2.748+i*.282
    for(let j=0;j<27;j++)f.box(.935+j*.846,.12,z,.839,.008,.277,(i+j)%2?'#a09684':'#b8ab97')
  }
  repeatRelief(f,[6.38,12.08,17.78,23.48].map(x=>({x,z:-.34})),pier)
  for(const x of [6.38,12.08,17.78,23.48]){
    f.box(x,.238,-.34,1.018,.236,1.018,ash)
    f.obstacle(x,-.34,1.02,1.02)
    f.box(x,7.008,-.34,.716,4.332,.68,lime)
  }
  for(const x of [9.23,14.93,20.63])openArch(face(f,x,0),2.492,4.85,2.72,9.17,.68)
  f.box(23.988,4.632,-.34,.704,9.076,.68,lime)
  // Broad chancel arch, with attached shafts on the nave face.
  const east=face(root,23.818,-4.18,-pi/2)
  for(const k of sides){
    east.box(k*2.955,4.638,-.261,1.77,9.064,.522,lime)
    east.obstacle(k*2.955,-.261,1.77,.522)
    for(const j of [0,1]){
      revolve(east,pale,[[.12,.24],[.264,.24],[.355,.192],[.411,.166],[4.58,.166],[4.647,.19],
        [4.728,.184],[4.936,.267],[5.018,.267],[5.081,.291]],{x:k*(2.142+j*.35),z:.094-j*.096,steps:14,caps:true})
    }
  }
  openArch(east,2.07,5.081,2.645,9.17,.522)
  east.gable(0,9.17,-.261,.522,1.58,8.36,lime,pi/2)
  // The north-east and south-west jaws of the arch carry carved stops.
  for(const k of sides){
    const boss=carving(east,{x:k*2.338,y:4.847,z:.229,range:112})
    for(let j=-1;j<=1;j++)carvedLeaf(boss.child(j*.118,-.145,.035,.276,-j*.39))
  }
}
