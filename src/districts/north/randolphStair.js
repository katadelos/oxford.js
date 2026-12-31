// Jackson's Oxford Journal, 17 Feb 1866, quoted in The Oslerian 14/3,
// p.7: broad Portland stone stairs. Iceni (Feb 2021) fig 4.2 shows the
// rectangular well. Compare the return over the desk in the Independent
// (11 Oct 2008) and McBains' reception photograph (2022). Set the third
// flight against the two narrow lights beside the tall traceried one.
// Counts, gallery levels, carpet, casting pattern and screen are inferred.
import {placed,retain} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {screen} from '../../architecture/craft/oak.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {stairs,handrail} from '../../architecture/circulation/stairs.js'
import {sweep,revolve,samples} from '../../architecture/geometry/surfaces.js'
import {carving} from '../../architecture/ornament/relief.js'
import {mouldings} from '../../architecture/nearby.js'
import {randolphStair,randolphFloor} from '../../survey/randolph.js'
import {second} from './randolphFabric.js'

const {foot,turn,north,south,width,going,rise,lobby}=randolphStair
const stone=reliefColour('#e5dac4','ashlar'),iron=material('iron','#262932')
const black=reliefColour(iron),mahogany=reliefColour('#582c21','wood')
const gold=reliefColour('#dbac58','polishedBrass'),brass=material('brass','#bc904f')
const runner='#8a2830',hem='#313641',edging='#d6a764'
const bands=[[0,1.34,runner],[.626,.086,hem],[.585,.014,edging],[.552,.008,edging],[.659,.012,edging]]

// Each upright lands on the flat behind the nosing. The paired scrolls
// are sheared to the rake between them but the collars stay horizontal.
function guard(f,run,rise,count,start=false){
  const pitch=run/count
  const point=(t,h)=>[run*t+(t?.043:start?0:-.043),h+rise*t,-.06]
  handrail(f,[point(0,.984),point(1,.984)],{colour:mahogany})
  for(const h of [.194,.892,.947])sweep(f,black,[point(0,h),point(1,h)],
    [[-.015,-.012],[.015,-.012],[.015,.012],[-.015,.012]],{closed:true,range:185})
  for(let i=0;i<=count;i++){
    const x=pitch*i,y=rise*i/count,post=i===0||i===count
    const leg=placed(f,x+(i===count?.046:0),-.06,0,y)
    if(!post){
      leg.box(0,.49,0,.021,.99,.023,iron)
      for(const h of [.239,.848]){
        leg.box(0,h,0,.048,.053,.049,iron)
        leg.box(0,h+.003,0,.052,.012,.053,brass)
      }
    }else if(i||start){
      revolve(leg,black,[[.012,.103],[.186,.083],[.217,.053],[.238,.062],[.261,.039],
        [.41,.03],[.512,.056],[.581,.053],[.65,.031],[.804,.043],[.886,.074],[.94,.081]],
        {steps:8,range:185,caps:true})
      revolve(leg,gold,[[.941,.075],[.958,.081],[.986,.061],[1.009,.053],[1.051,.021],
        [1.096,.048],[1.141,.006]],{steps:12,caps:true,range:185})
    }
    if(i===count)continue
    const centre=placed(f,x+pitch/2,-.06,0,y+rise/(2*count))
    const curl=carving(centre,{colour:black,transform:([u,v,d])=>[u,v+u*rise/run,d]})
    for(const k of sides){
      const path=[[0,.547,0],[k*pitch*.395,.366,0],[k*pitch*.333,.291,0],[k*.05,.252,0],
        [0,.281,0],[-k*.008,.325,0],[k*.027,.35,0],[k*.049,.332,0]]
      for(const j of sides)curl.tube(path.map(([u,v,d])=>[u,.547+j*(v-.547),d]),.009,
        {section:[[-1,-1],[1,-1],[1,1],[-1,1]]})
    }
    centre.ball(0,.547,0,.04,.045,.024,brass)
    centre.cyl(0,.547,0,.017,.017,.059,iron,8,0,pi/2)
  }
  if(start){
    handrail(f,[[-.041,.984,-.06],[.003,.984,-.06]],{colour:mahogany,scroll:true})
    for(let i=1;i<=5;i++){
      const a=i*pi/4
      f.cyl(-.041-.134*Math.sin(a),.549,-.25+.134*Math.cos(a),.018,.024,.82,iron,8)
    }
  }
}

// Work along +x. The open edge is at z=0, the full tread behind it.
// The rods sit in the angle between carpeted riser and tread.
function flight(f,run,rise,count,start=false){
  const step=rise/count,pitch=run/count
  const rows=samples(count,t=>[[run*t,0],[run*t,-width]])
  stairs(f,{sections:rows,guards:[],rise,colour:stone,nosing:.028,thickness:.168})
  const draw=mouldings(f,185)
  for(let i=0;i<count;i++){
    const x=i*pitch,y=i*step
    for(const [offset,w,colour] of bands)for(const k of offset?sides:[1]){
      const z=-width/2+k*offset,h=offset===.626?.014:offset?.017:.01
      const l=z-w/2,r=z+w/2,c=reliefColour(colour)
      const path=[[x-h,y],[x-h,y+step-.065],[x-.026-h,y+step-.027],
        [x-.016-h,y+step+h],[x+pitch-h,y+step+h]]
      for(let j=1;j<path.length;j++){
        const [u,b]=path[j-1],[v,t]=path[j]
        draw(c,[u,b,l],[u,b,r],[v,t,r],[v,t,l])
      }
    }
    if(!i)continue
    f.cyl(x-.029,y+.027,-width/2,.009,.009,1.478,brass,10,0,pi/2)
    for(const k of sides){
      const z=k*.704-width/2
      f.box(x-.033,y+.011,z,.06,.022,.026,brass)
      f.ball(x-.029,y+.027,z,.019,.019,.021,brass)
    }
  }
  guard(f,run,rise,count,start)
}

function landing(f,x,z,w,d,y){
  f.box(x,y-.113,z,w,.226,d,'#eee2ca')
  f.box(x,y+.005,z,w-.031,.01,d-.031,runner)
  for(const k of sides){
    f.box(x,y+.012,z+k*(d/2-.119),w-.169,.005,.063,hem)
    f.box(x+k*(w/2-.119),y+.012,z,.063,.005,d-.299,hem)
  }
}

export function grandStair(frame){
  const f=retain(frame,'randolph/well'),span=turn-foot,run=north-south
  const end=turn-7*going,low=35*rise,high=second-randolphFloor
  // Three flights to the first floor. The next storey is lower.
  // A level gallery joins the last step back to the next start.
  for(const [y,top,n,m] of [[0,low,14,7],[low,high,9,7]]){
    const dy=(top-y)/(2*n+m)
    flight(placed(f,foot,south,0,y),span,dy*n,n,!y)
    landing(f,turn+width/2,south-width/2,width,width,y+n*dy)
    flight(placed(f,turn,south,-pi/2,y+dy*n),run,dy*n,n)
    landing(f,turn+width/2,north+width/2,width,width,y+2*n*dy)
    flight(placed(f,turn,north,pi,top-dy*m),turn-end,dy*m,m)
    landing(f,(end+foot-width)/2,north+width/2,end-foot+width,width,top)
    guard(placed(f,end,north,pi,top),end-foot,0,7)
    landing(f,foot-width/2,(north+south-width)/2,width,run+width,top)
    guard(placed(f,foot,north,pi/2,top),run,0,14)
  }
  landing(f,(turn+foot+width)/2,south-width/2,span+width,width,high)
  guard(placed(f,foot,south,0,high),span,0,14)
  landing(f,turn+width/2,(north+south)/2,width,run,high)
  guard(placed(f,turn,south,-pi/2,high),run,0,14)

  // The single walking surface returns as far as the first-floor lobby.
  // The remaining galleries cross the public rooms below.
  f.obstacle((foot+turn)/2,south-.052,span,.109)
  f.obstacle(turn+.054,(north+south)/2,.11,run)
  f.obstacle((lobby+turn)/2,north+.054,turn-lobby,.11)
  f.obstacle(lobby,north+width/2,.136,width)
  const doors=placed(frame,lobby,north+width/2,pi/2,low)
  const oak=material('wood','#624231'),head=high-low-.226
  for(const k of sides){
    doors.box(k*.877,head/2,0,.276,head,.159,oak)
    doors.box(k*.855,1.341,.087,.112,2.682,.074,brass)
    const leaf=face(doors,k*.729,-.367,-k*pi/2)
    screen(leaf,{width:.736,height:2.328,count:2,colour:oak})
    clearPane(face(leaf,0,.13),0,1.60,.73,1.44)
    leaf.box(-k*.301,1.085,.051,.089,.286,.026,brass)
    leaf.ball(-k*.301,1.146,.108,.048,.048,.059,brass)
  }
  doors.box(0,2.45,0,width,.24,.17,oak)
  doors.box(0,2.568,.012,width,.062,.22,oak)
  doors.box(0,head-.061,0,width,.122,.162,oak)
  for(const i of [-1,0,1])doors.box(i*.369,(head+2.52)/2,0,.043,head-2.52,.085,oak)
  clearPane(face(doors,0,.081),0,(head+2.57)/2,1.49,head-2.57)
}
