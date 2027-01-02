import {face,pi,sides} from '../range.js'
import {retain} from '../../core/placement.js'
import {reliefColour} from '../materials.js'
import {arcSteps,cubicPath} from '../geometry/curves.js'
import {loft,revolve,samples,sweep} from '../geometry/surfaces.js'
import {easedSection,profile} from '../geometry/moulding.js'
import {stockSection} from '../geometry/stock.js'
import {boltPlate} from '../geometry/bearings.js'

// Right-hand landing on +X, wall behind at -Z. The top riser is the
// leading edge of the platform. All stations work backwards from there.
// One unit advances a tread, including its share of the pitch of the rail.
export function ironFlight({bottom,top,count,perTurn,radius,guard=.924}){
  const rise=(top-bottom)/count,turn=2*pi/perTurn,rail=radius-.031
  if(!(Number.isInteger(count)&&count>1&&rise>0&&turn>0&&turn<pi&&rail>.25))
    throw Error('Invalid iron flight')
  const point=(i,r,y)=>{
    const a=(count-i)*turn
    return [r*Math.cos(a),y,r*Math.sin(a)]
  }
  const level=i=>top-(count-i)*rise
  // Ease out the last half going so the return sits level on the landing.
  const grip=i=>{
    const d=count-i,t=Math.min(1,d*2)
    return point(i,rail,level(i)+guard+d*rise*(1-t)**2)
  }
  return {bottom,top,count,turn,radius,rail,guard,rise,level,point,grip}
}

const capOptions={closed:true,caps:true,range:185}
// Flat bed seats the forged saddles. The two shallow rebates below the
// crown are deliberately crisp, the grasping surface continuous.
const gripSection=easedSection([
  [-.014,-.013],[.014,-.013],[.014,-.008],[.022,-.008],
  [.022,.007],[.013,.015],[0,.017],[-.013,.015],[-.022,.007],[-.022,-.008],[-.014,-.008]
],{3:.002,4:.008,5:.01,6:.033,7:.01,8:.008,9:.002})
const lip=easedSection([[0,0],[.012,0],[.012,-.031],[.008,-.036],[0,-.036]],{1:.003,2:.002})
const flange=stockSection('iron-stair/landing',easedSection([
  [-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]
],{1:.11,2:.11}))
const cleat=[[-.004,0],[-.002,.0025],[.002,.0025],[.004,0]]

function spindle(f,c,{bottom,top,level,count,guard}){
  const head=top+guard,roll=(r,h)=>profile(r,h,.00012,pi/10)
  const turn=shape=>revolve(f,c,shape.radial(),{maxTurn:pi/18,tolerance:.00023,range:185,caps:true})
  // Anchor plate and the cast socket take the first sleeve.
  turn(roll(.157,bottom-.025).fillet(.047).weather(.006,.005).projection(-.039)
    .cavetto(-.018,.02).fillet(.014).projection(-.011))
  for(let i=0;i<6;i++){
    const a=(i+.5)*pi/3,x=.132*Math.cos(a),z=.132*Math.sin(a)
    f.cyl(x,bottom+.029,z,.017,.017,.004,c,20)
    f.cyl(x,bottom+.037,z,.012,.012,.012,c,6)
  }
  for(let i=1;i<=count;i++){
    const y=i===1?bottom+.061:level(i-1)
    turn(roll(.078,y).fillet(level(i)-y-.032).ovolo(.005,.006)
      .fillet(.019).line(-.004,.007))
  }
  turn(roll(.083,top).fillet(.017).weather(.019,.034).fillet(.012)
    .astragal(.005).line(-.006,guard-.115).astragal(.006).fillet(.023)
    .weather(.022,.021).fillet(.016))
  f.ball(0,head+.065,0,.068,.072,.068,c)
}

// The socket lands on the plate. Cut the top of the saddle to the
// actual local tangent of the rail, even on the roll onto the level.
function baluster(f,c,[x,y,z],bed,along=[1,0,0],stout=false){
  const [u,v,w]=along,m=v/Math.hypot(u,w),cos=1/Math.hypot(1,m)
  const dx=m*u/Math.hypot(u,w),dz=m*w/Math.hypot(u,w)
  const high=y-.013/cos,r=stout?.014:.009
  const shaft=profile(r+.012,bed,.00012,pi/10)
    .fillet(.008).weather(.006,.006).fillet(.019).weather(.006,.007)
    .fillet(.339).astragal(.003).ovolo(.007,.024).cavetto(-.007,.024)
    .astragal(.003).fillet(high-bed-.479)
  revolve(f,c,shaft.radial(),{x,z,steps:16,caps:true,range:185})
  const ring=(radius,h,k)=>samples(16,t=>{
    const a=radius*Math.sin(2*pi*t),b=radius*Math.cos(2*pi*t)
    return [x+a,high+h+k*(a*dx+b*dz),z+b]
  },true)
  loft(f,c,[ring(r,-.04,0),ring(.012,-.019,.45),ring(.013,-.012,1),ring(.013,0,1)],
    {pathCreases:[2],caps:true,range:185})
}

function castTread(f,c,wear,{radius,level,point,turn,count},i,n){
  const h=level(i)
  const arc=(from,to,section)=>loft(f,c,samples(n,t=>
    section.map(([r,y])=>point(i+from+t*(to-from),r,h+y))),
    {caps:true,sectionCreases:section.creases,smooth:false,range:185})
  arc(0,1,[[.077,0],[radius-.012,0],[radius-.012,-.012],[.077,-.012]])
  const edge=lip.map(([w,h])=>[radius-.012+w,h])
  edge.creases=lip.creases
  arc(0,1,edge)
  // The cast-in rib of the wedge dies into its outer band. A beaded foot
  // on the web runs back to the sleeve, above the next step's nosing.
  const web=cubicPath([.077,h-.126],[[[.276,h-.096],[.342,h-.045],[radius-.012,h-.032]]],.00035)
  const outline=[[.077,h-.012],...web,[radius-.012,h-.012]]
  const p=face(f,0,0,-(count-i-.5)*turn)
  loft(p,c,sides.map(k=>outline.map(([x,y])=>[x,y,k*.006])),{smooth:false,caps:true,range:185})
  sweep(p,c,web.map(([x,y])=>[x,y,0]),[[-.011,0],[.011,0],[.011,.006],[-.011,.006]],
    {...capOptions,pathCreases:[]})
  for(const t of [.006,.994]){
    const r=face(f,0,0,-(count-i-t)*turn)
    r.box((radius+.065)/2,h-.02,0,radius-.089,.016,.007,c)
  }
  for(const r of [.29,.354,.418,.482,.546,.61,.674]){
    const path=samples(n,t=>point(i+.055+t*.89,r,h))
    sweep(f,wear,path,cleat,capOptions)
  }
}

// Heel of the ledger is fixed between the window heads. Braces must
// sit on sound masonry. The author supplies actual seats in the wall.
function platform(f,c,wear,{top,guard,rail},{width,depth,seats,opening,knees,returns,ledger}){
  const end=width-.03,wall=-depth,bed=top-.022,head=top+guard
  // The doorcase's 342 mm sill projects 102 mm past the wall. House it
  // between the two short ends of the last board, seated on the ledger.
  const left=opening.x-opening.width/2-.098,right=opening.x+opening.width/2+.098
  if(left<=.065||right>=end)throw Error('Landing misses gallery sill')
  boltPlate(f,ledger,{id:'landing ledger',x:width/2,y:top-.148,back:wall,width,height:.118,
    thickness:.117,reach:.265,radius:.008,bolts:[[.24-width/2,0],[0,0],[width/2-.24,0]]},c)
  f.box(width/2,bed-.046,-.028,width,.092,.056,c)
  for(const x of [.035,width/2,end])f.box(x,bed-.0335,(-depth+.102-.056)/2,.048,.067,depth-.158,c)
  for(const [x,y] of seats){
    boltPlate(f,knees,{id:'stair knee '+x,x,y:y+.031,back:wall,width:.117,height:.183,
      thickness:.026,bolts:[[0,-.065],[0,.065]],radius:.007,reach:.172},c)
    const path=[[x,y+.019,wall+.023],[x,bed-.07,-.047]]
    sweep(f,c,path,[[-.028,-.024],[.028,-.024],[.028,.024],[-.028,.024]],capOptions)
    f.box(x,bed-.064,-.069,.091,.073,.038,c)
  }
  const boards=Math.ceil((depth-.102)/.105),step=(depth-.102)/boards,paint=flange(wear)
  for(const [a,b] of [[0,left],[right,width]]){
    f.box((a+b)/2,top-.011,wall+.051,b-a,.022,.102,paint)
    f.box((a+b)/2,top-.0555,wall+.051,b-a,.067,.102,c)
  }
  for(let i=0;i<boards;i++){
    const z=-step*(i+.5)
    f.box(width/2,top-.011,z,width,.022,step-.0015,paint)
    for(const x of [.036,end]){
      if(i===0&&x<.06)continue
      f.cyl(x,top+.001,z,.007,.007,.002,c,14)
    }
  }
  const bend=.064,z=-.026
  const path=[[rail,head,z+bend],...samples(9,t=>[rail+bend-bend*Math.cos(t*pi/2),head,z+bend-bend*Math.sin(t*pi/2)]).slice(1),
    ...samples(9,t=>[end-bend+bend*Math.sin(t*pi/2),head,z-bend+bend*Math.cos(t*pi/2)]),
    [end,head,wall+.016]]
  sweep(f,c,[[.027,head,-.048],[.027,head,wall+.016]],gripSection,capOptions)
  for(const x of [.027,end]){
    for(let i=0;i<=5;i++)baluster(f,c,[x,head,-.108-(depth-.197)*i/5],top,undefined,i===0)
    boltPlate(f,returns,{id:'guard rose '+x,x,y:head,back:wall,width:.068,height:.068,
      thickness:.018,bolts:[[0,-.025],[0,.025]],radius:.0037,reach:.106,inset:.1},c,true)
  }
  for(let i=0;i<3;i++)baluster(f,c,[rail+.104+(end-rail-.208)*i/2,head,z],top)
  return path
}

export function ironStair(frame,flight,landing,{colour,wear}){
  const f=retain(frame,'cast stair',185),c=reliefColour(colour),bright=reliefColour(wear)
  const {rail,radius,turn,count,level,grip}=flight
  const n=arcSteps(radius,turn,.00016)
  spindle(f,c,flight)
  const exit=platform(f,c,bright,flight,landing)
  const stop=count-Math.asin(exit[0][2]/rail)/turn
  const path=samples((count-1)*n,t=>grip(1+t*(stop-1)))
  path.splice(-1,1,...exit)
  const [x,y,z]=path[0],a=turn*(count-1),u=Math.sin(a),v=-Math.cos(a)
  const start=(d,h)=>[x-d*u,y-h,z-d*v]
  const nose=cubicPath(start(.047,.092),[[start(.047,.037),start(.023,.023*flight.rise/(rail*turn)),path[0]]],.00016)
  sweep(f,c,[...nose.slice(0,-1),...path],gripSection,{...capOptions,mitre:false,upright:true})
  f.ball(...nose[0],.027,.026,.027,c)
  for(let i=1;i<count;i++){
    castTread(f,c,bright,flight,i,n)
    for(const j of [.128,.628]){
      const a=i+j,p=grip(a),before=grip(a-.001)
      baluster(f,c,p,level(i),p.map((v,k)=>v-before[k]),i===1&&j<.5)
    }
  }
}
