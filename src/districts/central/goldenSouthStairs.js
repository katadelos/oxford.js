// Gill OXGOX19 §§2.2.3, 2.2.7, 3.3.5 and Arthurrell & Kirkland
// 1209/05 A and 06. The cupboard door under the return to the west
// stair closes the descent to the cellar. Number and turn of the steps
// beyond the plan cuts, newel caps and turnings are reconstructed.
import {boardColour,material,reliefColour} from '../../architecture/materials.js'
import {sides,pi,face} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {handrail} from '../../architecture/circulation/stairs.js'
import {loft,revolve,sweep,samples} from '../../architecture/geometry/surfaces.js'
import {floors,stairSection} from '../../survey/goldenSouth.js'

const timber=material('wood','#784b32'),edge=material('wood','#945d3c')
const brass=material('brass','#b5964b'),oak=material('wood','#513227'),lime=material('render','#e7d9bb')
const turn=Object.assign(reliefColour(timber),{finishId:25}),dark=Object.assign(reliefColour(oak),{finishId:25})
const treadWood=boardColour({role:'polishedWood',tint:edge.tint},([x,y,z])=>[x,z+y])
const rail=[[-.034,-.031],[.034,-.031],[.034,-.014],[.048,-.008],[.051,.007],
  [.042,.021],[.025,.029],[0,.031],[-.025,.029],[-.042,.021],[-.051,.007],[-.048,-.008],[-.034,-.014]]

function newel(f,x,z,y,h){
  f.box(x,y+h/2,z,.108,h,.108,oak)
  for(const v of [y+.124,y+h-.026]){
    f.box(x,v,z,.132,.028,.132,timber)
    f.box(x,v-.025,z,.121,.021,.121,timber)
  }
  f.box(x,y+h,z,.148,.027,.148,edge)
  revolve(f,turn,[[.012,.044],[.022,.049],[.039,.033],[.047,.033],[.068,.049],
    [.09,.054],[.113,.044],[.135,.021],[.139,.002]].map(([a,b])=>[a+y+h,b]),{x,z,steps:20})
}
function spindle(f,x,z,y,h){
  for(const v of [y+.06,y+h-.06])f.box(x,v,z,.047,.12,.047,timber)
  const turnings=[[0,.021],[.024,.026],[.05,.026],[.065,.018],[.089,.017],[.14,.028],[.182,.025],
    [.227,.018],[.264,.018],[.273,.023],[.29,.023],[.302,.017],[.47,.012],[.53,.018],[.55,.026],[.573,.022],[.58,.02]]
  revolve(f,turn,turnings.map(([a,b])=>[y+.117+a*(h-.234)/.58,b]),{x,z,steps:12})
}

function flight(f,s,h){
  const rise=h/18,r=s.r-.076,inner=.115
  const station=(t,d,y)=>{
    const [x,z]=stairSection(s,t,d)
    return [x,y,z]
  }
  const at=(t,d,offset)=>station(t,d,t*rise+offset)
  // The curved edge is scribed to the semicircular well. Keep each
  // riser plane radial even where the outside string turns a corner.
  for(let i=0;i<18;i++){
    const y=(i+1)*rise,n=i>=5&&i<13&&s.round?6:1
    const run=samples(n,t=>i+t)
    const tread=u=>[station(u,inner,y),station(u,r,y),station(u,r,y-.034),station(u,inner,y-.034)]
    loft(f,treadWood,run.map(tread),{smooth:false,caps:true})
    const a=station(i,inner,y),b=station(i,r,y)
    sweep(f,turn,[a,b],[[-.023,-rise-.003],[0,-rise-.003],[0,-.028],[-.023,-.028]],{closed:true,caps:true})
    sweep(f,treadWood,[a,b],[[0,0],[.015,0],[.025,-.004],[.031,-.013],[.031,-.021],
      [.024,-.031],[.01,-.034],[.007,-.041],[0,-.041]],{closed:true,caps:true})
    for(const d of [inner+.069,r-.077]){
      const [x,,z]=station(i+.089,d,y)
      f.cyl(x,y,z,.0045,.0045,.002,brass,10)
    }
    const soffit=t=>[at(t,inner,-.055),at(t,r,-.055),at(t,r,-.097),at(t,inner,-.097)]
    loft(f,reliefColour(lime),run.map(soffit),{smooth:false,caps:true})
  }
  // Closed strings take both housed ends. Keep their bead and the
  // return handrail continuous on the tangent through the winders.
  const knots=[0,...samples(48,t=>5+8*t),18]
  for(const [d,w] of [[inner,.034],[r,.033]]){
    const ring=t=>[at(t,d-w,-.142),at(t,d+w,-.142),at(t,d+w,rise+.053),at(t,d-w,rise+.053)]
    loft(f,dark,knots.map(ring),{smooth:false,caps:true})
    sweep(f,turn,knots.map(t=>at(t,d,rise+.045)),[[-.041,0],[.041,0],[.041,.013],[.031,.024],[-.031,.024],[-.041,.013]],
      {caps:true,closed:true})
  }
  const height=rise+.868
  if(!s.round){
    // A plain spine between the later flights instead of turned work.
    f.box(s.x,h/2,(s.turn+s.start)/2,inner*2,h,s.turn-s.start,lime)
    f.box(s.x,h/2,s.turn,.222,h,.222,oak)
    for(const k of sides){
      const path=[0,5].map(t=>at(k===1?t:18-t,r-.088,height))
      handrail(f,path,{colour:turn})
      for(const t of [1,4]){
        const [x,y,z]=at(k===1?t:18-t,r-.088,height)
        f.box(x+k*.06,y-.043,z,.132,.022,.031,brass)
        f.cyl(x+k*.103,y-.043,z,.034,.034,.018,brass,16,pi/2)
        for(const b of sides)f.cyl(x+k*.092,y-.043+b*.023,z,.004,.004,.011,brass,8,pi/2)
      }
    }
    return
  }
  for(const t of [0,5,13,18]){
    const [x,y,z]=at(t,inner,0)
    newel(f,x,z,y-.135,height+.254)
  }
  for(const i of [0,13]){
    for(let j=1;j<10;j++){
      const [x,y,z]=at(i+j/2,inner,rise+.059)
      spindle(f,x,z,y,height-rise-.08)
    }
    handrail(f,[at(i,inner,height),at(i+5,inner,height)],{colour:dark,section:rail})
  }
  // Short winding end against a central drum. A wall rail carries
  // the hand around the outside of all eight narrow inner ends.
  f.cyl(s.x,h*.52,s.turn,.11,.11,h*.58,oak,24)
  handrail(f,knots.map(t=>at(t,r-.103,height)),{colour:dark,section:rail})
  for(const i of [1,4,6,8,10,12,14,17]){
    const seatRadius=i>5&&i<13?.992:s.r-.067
    f.beam(...at(i,r-.103,height-.034),...at(i,seatRadius,height-.113),.024,brass)
    const [x,y,z]=at(i,seatRadius,height-.113)
    const t=Math.min(1,Math.max(0,(i-5)/8))*pi
    const seat=face(f,x,z,-pi/2-t)
    seat.cyl(0,y,0,.039,.039,.018,brass,16,0,pi/2)
    seat.cyl(0,y,.014,.022,.022,.014,brass,12,0,pi/2)
    for(const k of sides)seat.cyl(0,y+k*.029,.012,.004,.004,.007,brass,8,0,pi/2)
  }
}

function undercroft(f,s){
  const w=s.r-.186,q=placed(f,s.x-s.r/2,s.start,pi,0)
  q.box(0,1.022,0,w,2.044,.053,oak)
  for(const k of sides){
    q.box(k*(w/2+.047),1.04,.021,.094,2.08,.123,timber)
    q.box(k*(w/2-.053),1.02,.036,.103,2.04,.035,timber)
    q.box(0,1.053+k*.934,.041,w-.197,.168,.031,timber)
    q.box(0,1.039+k*.451,.038,w-.203,.704,.026,edge)
    q.cyl(-w/2+.028,1+k*.721,.062,.013,.013,.143,brass,12)
  }
  q.box(0,1.028,.04,w,.151,.027,timber)
  q.box(0,2.087,.023,w+.216,.121,.149,oak)
  q.box(0,2.34,0,w+.146,.41,.096,lime)
  q.box(w/2-.087,1.019,.073,.061,.134,.022,brass)
  q.ball(w/2-.087,1.033,.119,.028,.029,.039,brass)
  q.obstacle(0,0,w,.133)
}

export function southStair(yard,s){
  const top=s.round?3:2
  for(let j=0;j<top;j++){
    const floor=placed(yard,0,0,0,floors[j])
    flight(floor,s,floors[j+1]-floors[j])
    if(!j)undercroft(floor,s)
  }
  const bottom=floors[0]
  const back=face(yard,s.x,s.turn)
  if(s.round){
    const wall=samples(56,t=>{
      const p=(r,y)=>[r*Math.cos(pi*t),y,r*Math.sin(pi*t)]
      const line=r=>{
        const x=s.x+r*Math.cos(pi*t)
        return x<18.338?11.94-(18.338-x)*1.042/2.218:11.94-(x-18.338)*3.242/1.622
      }
      return [p(.998,bottom),p(1.117,bottom),p(1.117,line(1.117)),p(.998,line(.998))]
    })
    loft(back,reliefColour(lime),wall,{smooth:false,caps:true})
  }else{
    const h=floors[top]-bottom+2.36
    back.box(0,h/2+bottom,.94,1.86,h,.138,lime)
  }
  // The last half of the attic rail meets the descending roof.
  // Fill the triangular cheek under the rake instead of continuing a
  // full-height newel out through the valley.
  const guard=placed(yard,s.x,s.start,0,floors[top])
  const l=s.round?-.115:.113,r=s.round?.441:s.r-.075
  if(s.round){
    const panel=x=>[[x,0,-.044],[x,.049+1.998*(s.r-x),-.044],[x,.049+1.998*(s.r-x),.044],[x,0,.044]]
    loft(guard,reliefColour(lime),[panel(r),panel(s.r)],{smooth:false,caps:true})
  }
  if(!s.round)newel(guard,l,0,-.057,1.093)
  newel(guard,r,0,-.057,1.093)
  guard.box((l+r)/2,.062,0,r-l,.122,.093,oak)
  handrail(guard,[[l,.974,0],[r,.974,0]],{colour:dark,section:rail})
  const count=s.round?5:6
  for(let i=1;i<count;i++)spindle(guard,l+(r-l)*i/count,0,.12,.847)
}
