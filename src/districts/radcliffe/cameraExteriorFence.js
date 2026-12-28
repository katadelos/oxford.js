import {cameraCentre,cameraYaw,lawn} from '../../survey/radcliffeSurvey.js'
import {site} from '../../core/site.js'
import {placed,retain} from '../../core/placement.js'
import {groundLevel,sides} from '../../architecture/range.js'
import {course} from '../../architecture/geometry/moulding.js'
import {loft,revolve} from '../../architecture/geometry/surfaces.js'
import {repeatRelief} from '../../architecture/nearby.js'
import {colour,stone,ash,iron} from './cameraExteriorStone.js'
import {reliefColour} from '../../architecture/materials.js'

// OS 25-inch city sheet. The two straight runs converge slightly to
// the north. The SW turn is far tighter than the SE. Keep the walk
// on its own axis, offset from both the stair and the Schools gate.
const gateX=-.64,gateZ=-38.74
export const cameraWalk=[lawn(gateX,-39.66),lawn(-.03,-21.15),2.51]
function circuit(k){
  const path=[[gateX+k*1.54,gateZ]]
  function bend(b,c,d,n){
    const a=path.at(-1)
    for(let j=1;j<=n;j++){
      const t=j/n,u=1-t
      path.push(d.map((v,i)=>a[i]*u**3+3*b[i]*t*u*u+3*c[i]*t*t*u+v*t**3))
    }
  }
  if(k<0){
    bend([-12.47,-38.23],[-19.47,-30.08],[-19.17,-20.04],10)
    path.push([-17.99,24.98])
    bend([-17.89,29.63],[-15.87,32.93],[-12.62,34.88],4)
    bend([-9.25,37.28],[-4.38,39.13],[-.54,39.13],5)
  }else{
    bend([10.53,-38.17],[17.94,-29.32],[18.09,-19.93],10)
    path.push([19.15,22.54])
    bend([18.79,30.65],[8.14,39.13],[-.54,39.13],11)
  }
  return path
}

// Taunt POX0116676, POX0110019 (1901), low tie, knee and head rails,
// heavier standards and alternating points on a stone sill. The collars
// and pier profiles follow the surviving north gateway (2017).
const metal=colour(iron),cap=reliefColour('#504b40','iron')
function finial(f){
  revolve(f,metal,[[0,.017],[1.263,.017]],{steps:4,start:Math.PI/4,range:185})
  revolve(f,metal,[[1.237,.037],[1.282,.045],[1.302,.026],[1.405,.004]],
    {steps:4,range:90,creases:[1,2]})
}
function standard(f){
  revolve(f,metal,[[0,.086],[.064,.083],[.131,.053],[.185,.047],
    [1.18,.047],[1.224,.074],[1.26,.067],[1.29,.041]],{steps:8,range:185,creases:[1,3,4,5]})
  revolve(f,cap,[[1.29,.042],[1.328,.068],[1.397,.068],[1.467,.008]],{steps:8,range:185})
}

function pier(f){
  const section=[[0,.291],[.36,.291],[.385,.27],[.399,.26],[.427,.26],[.459,.222],
    [1.514,.222],[1.577,.268],[1.601,.29],[1.637,.29],[1.664,.232]]
  loft(f,colour(stone),section.map(([y,r])=>[[-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r]]),
    {smooth:false,caps:true,range:640})
  f.obstacle(0,0,.58,.58)
}
function leaf(f){
  const w=1.248
  for(const x of [0,w])f.box(x,.787,0,.061,1.438,.063,iron)
  for(const y of [.17,1.412])f.box(w/2,y,0,w+.042,.048,.059,iron)
  for(let j=1;j<10;j++){
    const x=w*j/10
    f.box(x,.798,0,.026,1.28,.026,iron)
    f.cyl(x,1.482,0,.005,j%2?.038:.027,j%2?.141:.096,iron,4)
  }
  for(const y of [.269,1.282]){
    f.cyl(0,y,0,.052,.052,.11,iron,8)
    f.box(.122,y,0,.294,.051,.074,iron)
  }
  f.box(w-.037,.943,0,.113,.212,.076,iron)
  f.obstacle(w/2,0,w+.054,.071)
}

export function cameraEnclosure(){
  const m=site(0,0,...cameraCentre,-cameraYaw)
  const points=[],posts=[]
  for(const k of sides){
    const path=circuit(k)
    const [x,z]=path[0],h=groundLevel(m,x,z)
    pier(placed(m,x,z,0,h-.043))
    leaf(retain(placed(m,x-k*.29,z+.032,-Math.PI/2-.044*k,h+.023),'Camera gate'))
    let panel=0
    for(let j=1;j<path.length;j++){
      const [a,b]=path[j-1],[A,B]=path[j],length=Math.hypot(A-a,B-b)
      const yaw=Math.atan2(b-B,A-a),count=Math.round(length/2.869),w=length/count
      for(let i=0;i<count;i++,panel++){
        const t=i/count,u=a+(A-a)*t,v=b+(B-b)*t
        const y=groundLevel(m,u+(A-a)/(2*count),v+(B-b)/(2*count))
        const f=placed(m,u,v,yaw,y)
        f.box(w/2,-.077,0,w+.025,.534,.347,'#a5957c')
        course(f,colour(ash),[[-.022,.171,0],[w+.022,.171,0]],
          [[-.187,0],[.187,0],[.187,.066],[.149,.082],[-.149,.082],[-.187,.066]])
        f.obstacle(w/2,0,w,.369)
        for(const h of [.287,.694,1.471])f.box(w/2,h,0,w+.033,.038,.057,iron)
        const bars=2*Math.round(w/.304)
        if(panel)posts.push({x:u,y:y+.249,z:v,yaw})
        for(let n=1;n<bars;n++){
          const offset=w*n/bars
          points.push({x:u+offset*Math.cos(yaw),y:y+(n%2?.191:.247),z:v-offset*Math.sin(yaw),yaw})
        }
      }
    }
  }
  posts.push({x:-.54,y:groundLevel(m,-.54,39.13)+.25,z:39.13})
  repeatRelief(m,posts,standard)
  repeatRelief(m,points,finial)
}
