import {placed,retain} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {face,pi,sides} from '../../architecture/range.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {loft,revolve,sweep} from '../../architecture/geometry/surfaces.js'
import {cubicPath} from '../../architecture/geometry/curves.js'
import {roofFootprint,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {saddle} from '../../architecture/roofs/rainwater.js'

const oxide=material('lead','#73938a'),corner=material('lead','#83a093')
const post=material('paint','#655846'),louvre=material('paint','#50483e')
const black=material('iron','#30322f'),stone=material('ashlar','#c3b49c')
const turn=pi/3
const radius=1.13
const blade=profile(-.16,.146).line(.337,-.228).fillet(-.04)
  .projection(-.022).fillet(.008).line(-.315,.216).points

// High Street oblique and vertical Google Earth view: a point, not a
// flat, faces the eaves. The skirts disappear on the ridge but have to
// run a further metre down the slope at the north and south corners.
// The louvre pitch, folded seams and copper profile are reconstructed.
function ventilator(f,fall){
  const hardware=retain(f,'ridge-ventilator',800)
  function hex(paint,trace){
    revolve(f,paint,trace,{steps:6,faceted:true,range:1600})
  }
  function hexRing(r,y){
    return Array.from({length:6},(_,i)=>{
      const x=r*Math.sin(turn*i),z=r*Math.cos(turn*i)
      return [x,y??-fall*Math.abs(z),z]
    })
  }
  loft(f,oxide,[hexRing(radius),hexRing(radius,.92)],{smooth:false,range:1600})
  hex(oxide,[[.92,radius],[.946,1.155],[.979,1.155],[1.019,1.076],
    [1.182,1.076],[1.236,1.148],[1.291,1.148],[1.291,.853]])
  hex(post,[[1.282,.92],[1.298,1.079],[1.359,1.079],[1.389,1.004]])
  // The three principal rails tie the uprights. Each slat has a
  // turned-down nose, the outer lip shading the blade below it.
  for(let i=0;i<6;i++){
    const a=i*turn,stile=face(hardware,0,0,a)
    const length=.9+Math.abs(radius*Math.cos(a))*fall
    stile.box(0,.922-length/2,radius,.026,length,.021,corner)
    stile.box(0,2.038,.987,.136,1.36,.15,post)
    for(const y of [1.426,2.043,2.622]){
      stile.box(0,y,1,.151,.079,.182,black)
      stile.ball(0,y,1.092,.011,.011,.013,oxide)
    }
    const frame=face(f,0,0,a+turn/2)
    const centre=.989*Math.cos(turn/2)
    frame.box(0,2.031,centre-.083,.05,1.332,.078,post)
    for(let j=0;j<6;j++){
      const y=1.484+j*.218
      course(frame,louvre,[[-.463,y,centre],[.463,y,centre]],blade,{range:800})
    }
  }
  hex(black,[[1.271,.75],[2.701,.75]])
  hex(post,[[2.644,.861],[2.644,1.056],[2.693,1.056],[2.72,1.088],
    [2.755,1.088],[2.793,1.155],[2.866,1.155]])
  hex(oxide,[[2.825,1.166],[2.88,1.166],[2.913,1.056],[3.023,.913],
    [3.141,.885],[3.21,.911],[3.386,1.038],[3.431,1.116],[3.52,1.116]])
  const cap=cubicPath([3.52,1.116],[
    [[3.682,.782],[4.238,.807],[4.474,.448]],[[4.63,.211],[4.69,.167],[4.797,.167]]
  ],.0018)
  hex(oxide,cap)
  for(let i=0;i<6;i++){
    const a=turn*i
    sweep(f,corner,cap.map(([y,r])=>[r*Math.sin(a),y,r*Math.cos(a)]),
      [[-.017,-.015],[-.017,.011],[-.006,.022],[.006,.022],[.017,.011],[.017,-.015]],
      {closed:true,caps:true,up:[Math.sin(a),0,Math.cos(a)],range:800})
  }
  revolve(f,oxide,[[4.785,.175],[4.835,.175],[4.858,.126],[4.975,.091],
    [5.616,.084],[5.72,.142],[5.886,.142],[5.968,.087],[6.105,.067],[6.931,.009]],
    {steps:12,creases:[1,2,4,5,6,7],caps:true,range:1600})
}

// One narrow shaft against the step in the south eaves, with two
// throats one behind the other. Its high bed is above the stair roof.
function serviceStack(f,brick,fall){
  const dx=.321,dz=.536
  f.box(0,1.48,0,2*dx,4.26,2*dz,brick)
  const path=y=>[[-dx,y,dz],[dx,y,dz],[dx,y,-dz],[-dx,y,-dz]]
  const courseBand=profile(-.019,0).projection(.064).fillet(.064).weather(.021,.017)
    .fillet(.027).projection(.041).fillet(.065).weather(.084,.032)
  for(const y of [1.24,2.134,3.152])course(f,stone,path(y),courseBand.points,
    {loop:true,caps:false,range:800})
  f.box(0,3.642,0,.798,.173,1.224,stone)
  for(const k of sides){
    const z=k*.248
    revolve(f,reliefColour('#97553a','brick'),[[3.725,.207],[3.782,.207],[3.803,.174],
      [4.02,.164],[4.052,.192],[4.134,.192],[4.134,.134],[3.811,.134]],
      {z,steps:20,creases:[1,2,3,4,5,6]})
    f.cyl(0,3.816,z,.135,.135,.015,black,20)
  }
  saddle(face(f,0,-dz),{y:dz*fall,width:2*dx,rise:.247,depth:.247/fall})
}

export function greatRoof(s,{run,bays,depth,step,ridge,fall,brick,lead,cover}){
  const x=-2.49,z=-depth/2
  const shaft=bays-run/2+.397,flues=-step-.455
  const opening=roofFootprint({x,z,radius:radius*Math.cos(turn/2),sides:6,yaw:turn/2})
  const stack=roofFootprint({x:shaft,z:flues,width:.642,depth:1.072})
  const wings=[[(bays-run)/2,bays,step],[bays/2,run-bays,0]].map(([centre,width,inset])=>{
    const half=depth/2-inset+.203,rise=fall*half
    return {x:centre,z,width,depth:2*half,y:ridge-rise,rise}
  })
  roofPlanes(s,{wings,thickness:.142,colour:cover,
    openings:[{plan:opening,apron:.198,upstand:.166},{plan:stack,upstand:.197}]})
  ventilator(placed(s,x,z,0,ridge),fall)
  serviceStack(placed(s,shaft,flues,0,ridge-fall*(flues-z)),brick,fall)
  // Roll the exposed verge where both lead walks stop against the
  // lower eaves. Keep the step, not a valley across the main slope.
  for(const k of sides){
    const edge=d=>[bays-run/2,ridge-fall*d+.008,z+k*d]
    sweep(s,lead,[edge(depth/2-step+.2),edge(depth/2+.2)],
      [[-.081,0],[-.021,.014],[.002,.043],[.033,.026],[.043,-.154],[.028,-.177]],
      {up:[0,1,0],range:800})
  }
}
