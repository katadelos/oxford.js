// Taunt, Old Houses in Oxford, pl. IX. Following the street west the
// first length of eaves stops against a tall stone chimney gable. A
// second brick shaft and a smaller hood rise before the cart house.
// The receding view does not fix their depths or the far roof slope.
// Keep the fire in the public room on its own southern flue.
import {face,pitch,stack,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {pitchSection} from '../../architecture/roofs/cover.js'
import {streetDormer} from '../../architecture/roofs/streetDormer.js'
import {gutter,downpipe,flashing,saddle} from '../../architecture/roofs/rainwater.js'
import {stoneBed} from '../../architecture/masonry/jointedStone.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {sweep,samples,loft} from '../../architecture/geometry/surfaces.js'
import {depth} from '../../survey/plough.js'

const chalk=material('ashlar','#d1bea0'),lime=material('render','#e2d4b8')
const brick=material('brick','#89503d'),slate=material('slate','#625e59')
const oak=material('wood','#4c392e'),iron=material('iron','#3e3b35')
const lead=reliefColour('#706e6e','lead'),metal=reliefColour(iron)
const eaves=6.37,rise=2.96,span=1.72,axis=-.43,peak=2.608
const rect=(l,b,r,t)=>[[l,b],[r,b],[r,t],[l,t]]
const bevel=profile(0,0,.00055).projection(.01).ovolo(.009,.008).fillet(.006)
  .cavetto(.021,.023).fillet(.012).drip(.016,.006).fillet(.026).weather(.047,.016).points

function strap(p,x,y,z){
  p.box(x,y,z/2,.194,.038,z,iron)
  for(const k of sides){
    p.box(x+k*.078,y,.031,.052,.094,.022,iron)
    for(const v of [-.026,.026]){
      p.cyl(x+k*.078,y+v,.046,.007,.008,.013,iron,6,0,pi/2)
      p.ball(x+k*.078,y+v,.053,.004,.004,.003,'#79756c')
    }
  }
  for(const j of sides)p.cyl(x,y+j*.022,z,.057,.057,.007,iron,14)
}

// Follow the fall from the arris to a drop at the gable cheek.
// A short piece of the same iron bends under each half-round sole.
function water(p,a,b,x){
  const level=u=>6.248+.012*Math.abs(u-x)
  const path=[[a,level(a),.013],[x,level(x),.013],[b,level(b),.013]]
  gutter(p,{path,colour:metal})
  const n=Math.ceil((b-a)/.761)
  for(let j=0;j<=n;j++){
    const u=a+.08+(b-a-.16)*j/n,h=level(u)
    const hook=samples(14,t=>[u,h-.099*Math.sin(pi*t),.107-.1*Math.cos(pi*t)])
    sweep(p,metal,[[u,h+.066,.007],...hook,[u,h+.017,.207]],
      [[-.012,0],[.012,0],[.012,.006],[-.012,.006]],{up:[0,0,1],closed:true,caps:true,range:185})
    p.box(u,h-.086,.047,.033,.017,.125,iron)
  }
  for(const u of [a,b]){
    const arc=samples(14,t=>[level(u)-.092*Math.sin(pi*t),.107-.091*Math.cos(pi*t)])
    loft(p,metal,[-.004,.004].map(d=>arc.map(([h,z])=>[u+d,h,z])),{smooth:false,caps:true,range:185})
  }
  const z=.132
  downpipe(p,{radius:.043,head:false,path:[[x,6.217,.107],[x,6.098,.107],[x,5.93,z],
    [x,.868,z],[x,.734,.235],[x,.48,.235],[x,.381,.157],[x,.319,.157],[x,.251,.239]]})
  // Flared shoe points away from the foot of the stonework.
  p.cyl(x,.337,.157,.052,.05,.034,iron,14)
  const lip=samples(12,t=>[.053*Math.cos(t*2*pi),.053*Math.sin(t*2*pi)],true)
  sweep(p,metal,[[x,.271,.215],[x,.242,.25]],lip,
    {closed:true,up:[0,0,1],scale:t=>1+.11*t,smooth:true,range:185})
  p.cyl(x,.247,.243,.042,.042,.005,'#221f1b',14,0,-.879)
  p.cyl(x,6.144,.107,.092,.058,.099,iron,14)
  for(const y of [1.109,3.467,5.741]){
    strap(p,x,y,z)
    p.cyl(x,y+.052,z,.061,.047,.058,iron,14)
    p.cyl(x,y+.084,z,.064,.064,.012,iron,14)
  }
}

function chimney(p,x,w,y,top,count){
  const f=face(p,x,-.431),half=w/2
  f.box(0,(y+top)/2,0,w,top-y,.727,brick)
  // Three oversailing courses and a sloping flaunch into open bores.
  const trace=profile(-.008,-.194).projection(.033).fillet(.068).projection(.036)
    .fillet(.071).projection(.025).fillet(.067).weather(.103,.056).points
  const rim=[[-half,top,.364],[half,top,.364],[half,top,-.364],[-half,top,-.364]]
  course(f,reliefColour('#814e3b','brick'),rim,trace,{loop:true,caps:false})
  f.box(0,top+.027,0,w,.059,.723,material('render','#a9957f'))
  for(let i=0;i<count;i++){
    const u=w*((i+.5)/count-.5)
    f.box(u,top+.059,0,.226,.009,.308,'#362e28')
    for(const k of sides){
      f.box(u+k*.124,top+.066,0,.022,.023,.344,brick)
      f.box(u,top+.066,k*.163,.227,.023,.018,brick)
    }
  }
}

function chimneyGable(side){
  // Carry the stone just beyond the tails of the slates. The
  // outer bed bears on the slightly projecting course below it.
  const f=face(side,axis,.136),base=eaves+peak+.142
  const seat=face(f,0,.093)
  seat.box(0,eaves-.049,-.123,span*2,.163,.246,chalk)
  course(seat,reliefColour(chalk),[[-span,eaves-.201,-.044],[span,eaves-.201,-.044]],bevel)
  for(let i=-2;i<=2;i++)seat.box(i*span/3,eaves-.053,.001,.006,.159,.003,'#998971')
  f.gable(0,eaves,-1.293,2.607,peak,2*span,chalk,pi/2)
  const w=.934,neck=eaves+peak-w*.5*peak/span
  f.box(0,(neck+base)/2,-.428,w,base-neck+.044,.885,chalk)
  const bed=stoneBed(f,{joint:.008,arris:.005,range:380})
  for(const k of sides){
    // Stop the raking cap at the neck. The step joints are vertical.
    const head=x=>eaves+peak-Math.abs(x)*peak/span
    const n=6
    for(let j=0;j<n;j++){
      const x=i=>k*(span-(span-w/2)*i/n)
      const a=x(j),b=x(j+1),l=Math.min(a,b),r=Math.max(a,b)
      bed.stone([[l,head(l)-.147],[r,head(r)-.147],[r,head(r)+.131],[l,head(l)+.131]],.069,.228)
    }
    f.beam(k*span,eaves+.103,.068,k*w/2,neck+.105,.068,.021,'#9d886e')
    const bank=face(f,k*.469,-.554,k*pi/2)
    course(bank,lead,[[-.391,neck+.126,0],[.391,neck+.126,0]],
      [[-.009,.155],[.004,.156],[.004,.022],[.119,-.156],[.118,-.168],[-.008,.017]])
  }
  f.box(0,base-.003,-.429,w+.13,.129,1.006,chalk)
  course(f,reliefColour(chalk),[[-.527,base-.055,-.92],[-.527,base-.055,.067],
    [.527,base-.055,.067],[.527,base-.055,-.92]],bevel)
  chimney(f,0,.906,base+.054,10.72,2)
}

// Keep the rear face plain against the carthouse. Take the verges
// and end of the plate round it, including the exposed strip of gable.
function returns(f){
  const rear=f.rear,side=f.right,r=f.w/2
  for(const k of sides){
    const rake=[[k*r,6.338,.089],[0,9.302,.089]]
    sweep(rear,reliefColour(oak),rake,[[-.097,-.032],[.097,-.032],[.097,.017],
      [.081,.023],[.071,.023],[.056,.014],[-.097,.014]],{up:[0,0,1],closed:true,caps:true})
    rear.box(k*1.643,6.434,.017,.052,.778,.026,iron)
    rear.box(k*1.643,6.539,.036,.368,.042,.021,iron)
    for(const y of [6.139,6.539,6.746]){
      const z=y===6.539?.047:.03
      rear.cyl(k*1.643,y,z,.032,.032,.01,iron,12,0,pi/2)
      rear.cyl(k*1.643,y,z+.013,.016,.019,.018,iron,6,0,pi/2)
    }
  }
  rear.box(0,6.333,.028,f.w,.113,.071,oak)
  const bed=stoneBed(side,{joint:.009,arris:.006,range:380})
  for(const k of sides){
    const turn=stoneBed(k===1?rear:f,{joint:.009,arris:.006,range:380})
    for(let n=0;n<20;n++){
      const a=n%2?.491:.279,b=.77-a,y=.188+n*.309
      const u=k*depth/2,v=-k*r
      bed.stone(rect(Math.min(u,u-k*a),y,Math.max(u,u-k*a),y+.309),.023,.054)
      if(k===1||y>3.36)turn.stone(rect(Math.min(v,v+k*b),y,Math.max(v,v+k*b),y+.309),.022,.063)
    }
  }
}

export function ploughRoof(f){
  const side=f.right,roof=face(side,0,-f.w/2)
  const high=pitchSection(span*2,peak),end=f.w/2+.108
  const hood=streetDormer(4.431,{eaves,depth:f.w,roof:{rise}},{id:'west-dormer',
    width:1.55,lights:2,z:-.209,maxHeight:1.012,maxRise:.674})
  const cross={x:axis,z:end/2,width:end,depth:2*span,rise:peak,yaw:pi/2,y:eaves+high.thickness/2}
  pitch(roof,0,eaves,0,depth,f.w,rise,slate,lime,sides,sides,
    [cross,{...hood.wing,z:hood.wing.z+f.w/2}])
  hood.build(f.model,side)
  chimneyGable(side)
  // The second stack starts in the receding pitch, clear of the hood.
  const line=pitchSection(f.w,rise),seat=eaves+line.thickness/2+1.245*line.fall
  const lower=face(side,2.365,-.814)
  const top=seat+.431*line.fall+.192,foot=seat-.431*line.fall-.077
  lower.box(0,(top+foot)/2,-.43,1.185,top-foot,.866,chalk)
  lower.box(0,top,-.43,1.318,.114,.991,chalk)
  chimney(lower,0,1.131,top+.057,9.86,3)
  const apron=seat-.431*line.fall
  course(lower,lead,[[-.606,apron,.009],[.606,apron,.009]],
    [[-.009,.166],[.013,.166],[.013,.022],[.178,-.151],[.178,-.163],[-.009,.015]])
  saddle(face(lower,0,-.863),{width:1.192,y:seat+.431*line.fall,rise:.291,depth:.291/line.fall})
  for(const k of sides){
    const p=face(lower,k*.599,-.431,k*pi/2)
    flashing(p,{path:[[-.431,seat-k*.431*line.fall+.019,0],[.431,seat+k*.431*line.fall+.019,0]],
      width:.126,step:.141})
  }
  stack(roof,1.96,7.974,-1.34,3,brick)
  for(const [l,r,x] of [[-6.309,axis-span,-5.932],[axis+span,6.301,2.991]]){
    side.box((l+r)/2,6.294,-.003,r-l,.156,.115,oak)
    water(side,l,r,x)
  }
  returns(f)
}
