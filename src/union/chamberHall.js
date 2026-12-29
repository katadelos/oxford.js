import {placed,retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {loft,revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {brass,dark,elm,ivory,oak,pi,segment,sides} from './chamberFabric.js'

const lime=material('paint','#edd8b2'),plum=material('wood','#613222')
const bulb={gas:'#ffe4b4'},bead=profile(-.02).projection(.043).astragal(.018).fillet(.012).points
const mitre=Math.tan(pi/8)
const cross=[[-.097,-.095],[.097,-.095],[.121,-.064],[.121,.049],[.094,.08],
  [.088,.102],[-.088,.102],[-.094,.08],[-.121,.049],[-.121,-.064]]

function elbow(f,x){
  const p=retain(f,'gallery-braces')
  p.box(x,3.811,-.563,.188,1.597,.193,plum)
  p.box(x,4.598,-1.149,.21,.177,1.426,dark)
  const path=samples(14,t=>{
    const a=t*pi/2
    return [x,3.147+1.399*Math.sin(a),-.576-1.153*(1-Math.cos(a))]
  })
  sweep(f,oak,path,cross,{up:[1,0,0],closed:true,caps:true,range:380})
  for(const k of sides)sweep(f,dark,path.map(([x,y,z])=>[x+k*.099,y,z]),
    [[-.059,-.006],[.059,-.006],[.036,.014],[-.036,.014]],
    {up:[1,0,0],closed:true,range:185})
  course(f,ivory,[[x-.124,3,-.48],[x-.124,3,-.63],[x+.124,3,-.63],[x+.124,3,-.48]],
    profile(-.015,-.117).projection(.023).ovolo(.076,.092).fillet(.109).astragal(.017).points,{range:380})
}

// Cole shows groups of very shallow arches, with the vertical members
// running down across the recessed apron. The two lines of brackets
// beneath are carried on separate white corbels, not a single trunk.
export function gallery(f,i){
  const p=retain(f,'gallery-arcade'),r=f.w/2,z=-1.91,l=r+mitre*z
  const plan=[[-r+.46*mitre,-.46],[r-.46*mitre,-.46],[l,z],[-l,z]]
  loft(f,plum,[4.676,4.898].map(y=>plan.map(([u,v])=>[u,y,v])),{smooth:false,caps:true})
  mouldings(f)(lime,...plan.map(([u,v])=>[u,4.674,v]))
  const front=[[l,0,z],[-l,0,z]]
  course(f,oak,front,profile(-.036,4.579).projection(.133).astragal(.028).fillet(.048)
    .weather(.041,.024).fillet(.108).ovolo(.049,.039).fillet(.058).points)
  course(f,elm,[[l,4.729,z-.06],[-l,4.729,z-.06]],bead)
  const count=Math.max(4,Math.round(l*2/.379)),step=2*l/count
  const sheet=stoneTrace(mouldings(f,380))
  const outline=[[-l,4.862],[-l,5.573],[l,5.573],[l,4.862]],holes=[]
  for(let j=0;j<count;j++){
    const u=-l+(j+.5)*step,w=step-.084
    const cut=[[u-w/2,5.157],...segment(w,5.348,.108,8).map(([x,y])=>[x+u,y]),[u+w/2,5.157]]
    holes.push(cut)
    const inner=insetContour(cut,.019)
    sheet.bevel(elm,cut,z-.017,inner,z+.012)
    sheet.bevel(dark,inner,z+.012,cut,z+.079)
    p.box(u,4.996,z-.026,w-.054,.169,.042,oak)
    p.box(u-step/2,5.211,z-.034,.059,.69,.092,elm)
  }
  for(const v of [z-.017,z+.079])sheet.plane(plum,v,outline,holes)
  for(const y of [5.066,5.466])course(f,oak,[[l,y,z],[-l,y,z]],
    profile(-.095).projection(.134).ovolo(.046,.044).fillet(.038).points,{range:380})
  course(f,dark,front,profile(-.122,5.541).projection(.198).astragal(.041).fillet(.021).points)
  const end=i===2||i===6
  // Bracket stations sit on the piers beside the ground-floor lights.
  const supports=i%2?[-.979,.979]:end?[-3.47,-.165,.165,3.47]:
    [-8.022,-4.49,-4.16,-1.554,1.554,4.16,4.49,8.022]
  for(const x of supports)elbow(f,x)
  // Bench on the gallery landing, with a break against the entrance.
  if(i%2===0){
    const gap=i===4?2.762:.46
    for(const k of sides){
      const x=k*(r+gap-.61)/2,len=r-gap-.61
      p.box(x,5.283,-.904,len,.098,.452,oak)
      p.box(x,5.541,-.712,len,.427,.063,dark,0,0,-.09)
      for(let j=0;j<=3;j++)p.box(x+(j/3-.5)*(len-.149),5.068,-.903,.066,.37,.371,oak)
    }
  }
}

function lamp(m,x,z,y){
  const f=placed(m,x,z,0,y),p=retain(f,'pendant')
  p.cyl(0,(11.314-y)/2,0,.015,.015,11.314-y,brass)
  revolve(f,brass,[[-.026,.083],[.06,.049],[.124,.081],[.18,.023]],{steps:12})
  revolve(f,ivory,[[-.116,.351],[-.113,.381],[-.075,.364],[.045,.21],[.081,.112],[.082,.055]],
    {steps:20,creases:[1,2]})
  for(let j=0;j<4;j++){
    const x=.174*Math.cos(j*pi/2),z=.174*Math.sin(j*pi/2)
    p.beam(0,-.015,0,x,-.064,z,.036,brass)
    p.cyl(x,-.109,z,.047,.04,.118,brass)
    p.ball(x,-.192,z,.062,.088,.062,bulb)
  }
}

function rose(m,x){
  const f=placed(m,x,0,0,11.325)
  revolve(f,plum,[[.023,.974],[-.059,.951],[-.077,.887],[-.033,.827],[-.034,.172],[-.162,.141],[-.189,.022]],
    {steps:48,creases:[1,2,3,4]})
  for(const radius of [.297,.838,.929])revolve(f,brass,[[-.039,radius-.027],[-.089,radius],[-.036,radius+.021]],
    {steps:48})
  for(let j=0;j<16;j++){
    const p=placed(f,0,0,j*pi/8,0)
    const path=samples(12,t=>[.129*Math.sin(t*2*pi),-.057,.554+.259*Math.cos(t*2*pi)],true)
    sweep(p,elm,path,[[-.024,-.011],[.024,-.011],[.019,.022],[-.019,.022]],
      {up:[0,1,0],loop:true,closed:true,range:185})
  }
}

// The roof silhouette and the ceiling section are quite independent.
// Present Debating Hall (C. C. Cole, reproduced in Debaty Oksfordzkie,
// p.4) shows two crossing families of ribs curving down into the walls.
// At the clipped corners the entire cove turns through 45 degrees.
export function ceiling(m,plan){
  const rim=(d,y)=>plan.map(([x,z])=>[x-Math.sign(x)*d*(Math.abs(x)>10?1:mitre),y,
    z-Math.sign(z)*d*(Math.abs(z)>5?1:mitre)])
  const turn=t=>[.466+1.408*(1-Math.cos(t*pi/2)),9.916+1.414*Math.sin(t*pi/2)]
  const rows=samples(15,t=>rim(...turn(t)))
  loft(m,lime,rows,{smooth:false})
  const draw=mouldings(m,640),top=rows.at(-1)
  for(let i=0;i<8;i++)draw(lime,top[i],top[(i+1)%8],[0,11.33,0])
  course(m,dark,rim(.472,9.723),profile(-.172).projection(.217).fillet(.048).ovolo(.06,.086)
    .fillet(.087).points,{loop:true,caps:false})
  const p=retain(m,'rib-seats')
  function rib(major,k,u){
    const r=major?11.5:6.5
    const station=(d,y)=>major?[k*(r-d),y,u]:[u,y,k*(r-d)]
    const [x,y,z]=station(.555,9.668)
    p.box(x,y,z,.336,.183,.334,ivory)
    p.box(x,y+.103,z,.401,.061,.397,ivory)
    const path=samples(14,t=>station(...turn(t)))
    sweep(m,dark,path,cross,{up:major?[0,0,1]:[1,0,0],closed:true,range:640})
  }
  for(const u of [-7.668,-3.264,0,3.264,7.668]){
    for(const k of sides)rib(false,k,u)
    p.box(u,11.278,0,.217,.161,9.252,dark)
  }
  for(const u of [-3.53,-1.326,1.326,3.53]){
    for(const k of sides)rib(true,k,u)
    p.box(0,11.258,u,19.252,.185,.213,dark)
  }
  for(const k of sides){
    rose(m,k*1.62)
    for(const j of sides)lamp(m,k*5.57,j*2.48,8.33)
    lamp(m,k*7.668,0,8.029)
  }
  lamp(m,0,0,8.952)
}
