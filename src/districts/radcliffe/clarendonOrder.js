import {muse} from './clarendonFigures.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {columnRow} from '../../architecture/classical/completeOrder.js'
import {coffers} from '../../architecture/classical/portico.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {sweep} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {roofFootprint,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {arch,ashlar,bed,wall,trim,stone,depth,half,bearing} from './clarendonWindows.js'
import {landing,going,split} from './broadLevels.js'

const lead=material('lead','#727571')
const spacing=1.72,outer=3*spacing,inner=1.19*spacing
const radius=.678,foot=1.43*radius
const centre=33.4
const portico=landing+split*going-centre-depth-foot
const back=.238,crown=14.615,flank=outer+.714
const architrave=profile(-.06,0).projection(.077).fillet(.179).projection(.041).fillet(.15)
  .projection(.036).fillet(.153).astragal(.018).fillet(.033).projection(.057).fillet(.061).points
const mould=profile(-.063,0).projection(.188).fillet(.051).ovolo(.086,.093)
  .fillet(.028).projection(.551).drip(.055,.022).projection(.057).fillet(.142)
  .line(-.024,.012).cymaRecta(.097,.118).fillet(.038).weather(.231,.037).points
const eave=crown-mould.at(-1)[1],band=bearing+architrave.at(-1)[1]

// The north order has six shafts. The rear two in the photograph
// of the steps are at the *wall* ends of the returns. The others read
// against square piers. Repeat the moulded sections, keeping their
// plinths and the outside riser at precisely the same station.
export function columns(f,north){
  const z=north?portico:back
  const places=sides.flatMap(k=>[{x:k*inner,z},{x:k*outer,z}])
  if(north)for(const k of sides){
    places.push({x:k*outer,z:.391})
    f.box(k*inner,bearing/2,.069,1.173,bearing,.167,wall)
    f.box(k*inner,.148,.109,1.306,.296,.226,trim)
  }
  columnRow(f,places,{base:0,bearing,radius,order:'doric',colour:wall.tint,trim:trim.tint,
    entasis:.035,ratio:.844,drums:21,joint:.005})
  for(const {x,z} of places){
    f.box(x,-.881,z,2*foot,1.566,2*foot,wall)
    f.box(x,-.049,z,2*foot+.036,.098,2*foot+.036,bed)
    f.obstacle(x,z,2*foot,2*foot)
  }
  if(north){
    const width=2*outer,d=z-.073,y=bearing-.012
    coffers(face(f,0,.073),{width,depth:d,rows:1,columns:3,y,colour:trim})
    const seat=y+.13*Math.min(width/3,d)
    f.box(0,seat+.101,z/2,width,.202,z,bed)
  }
}

// Three raised reeds with V channels cut between. The regula and its
// six hanging drops belong to the triglyph, not to the mutule above it.
function triglyph(f,x){
  const low=band-.012,top=eave-.029
  const points=[[-.339,.019],[-.302,.141],[-.185,.141],[-.118,.065],[-.067,.141],
    [.067,.141],[.118,.065],[.185,.141],[.302,.141],[.339,.019]]
  sweep(f,stone,[[x,low,0],[x,top,0]],points.map(([u,v])=>[-u,v]),
    {up:[0,0,1],closed:true,caps:true,range:640})
  f.box(x,low-.094,.103,.731,.051,.193,trim)
  f.box(x,top-.039,.098,.754,.108,.196,trim)
  for(let j=-2.5;j<=2.5;j++)f.cyl(x+.106*j,low-.154,.148,.027,.036,.072,trim,10)
}
function mutule(f,x,y,angle=0){
  f.box(x,y-.065,.446,.687,.131,.749,trim,0,angle)
  f.box(x+.131*Math.sin(angle),y-.137,.451,.641,.035,.719,bed,0,angle)
}

// A pair of small loft lights flanks the blank centre of each wing.
// Each light sits in a real metope opening between consecutive triglyphs.
function frieze(f,a,b,bays,lights){
  const inset=Math.min(.446,(b-a)*.14)
  const d=(b-a-inset*2)/bays,holes=[],trace=stoneTrace(mouldings(f,1200))
  for(let i=0;i<=bays;i++){
    const u=a+inset+i*d
    triglyph(f,u)
    mutule(f,u,eave+.166)
    if(i===bays)continue
    const x=u+d/2
    mutule(f,x,eave+.166)
    if(!lights.includes(i))continue
    const r=.323,y=band+.041,h=eave-.157
    const rim=[[x-r,y],[x+r,y],[x+r,h],[x-r,h]]
    holes.push(rim)
    trace.bevel(bed,rim,0,rim,-.199)
    f.box(x,(y+h)/2,-.208,r*2,h-y,.02,material('glass','#273238'))
    for(const k of [-1,0,1])f.box(x+k*.302,(y+h)/2,-.163,.043,h-y,.067,bed)
    for(const v of [y+.018,(y+h)/2,h-.018])f.box(x,v,-.156,.642,.042,.069,bed)
    f.box(x,h+.035,.032,.735,.088,.169,trim)
  }
  ashlar(f,[[a,bearing],[b,bearing],[b,eave+.134],[a,eave+.134]],holes)
}

function tympanum(f,w){
  const r=1.097,b=crown+.004,rise=2.54
  const halfMoon=arch(0,b-.063,r,r)
  const trace=stoneTrace(mouldings(f,1600))
  const outline=[[-w,b-.063],[0,b+rise],[w,b-.063]]
  ashlar(f,[...halfMoon,...outline.reverse()])
  trace.bevel(bed,halfMoon,0,halfMoon,-.214)
  trace.plane(reliefColour('#373732'),-.214,halfMoon)
  for(let j=-5;j<=5;j++){
    const x=j*.183,h=Math.sqrt(r*r-x*x)
    f.box(x,b-.063+h/2,-.19,.023,h,.026,lead)
  }
  const k=(rise+.063)/w,toe=w+.717
  const left=[-toe,b+rise-toe*k,0],right=[toe,b+rise-toe*k,0],peak=[0,b+rise,0]
  // A smaller cyma under the raking bed returns into the horizontal
  // soffit. Mitre the two rakes above the half moon.
  const path=[left,peak,right]
  sweep(f,stone,path,[[.14,0],[.14,.064],[.096,.072],[.04,.148],[.024,.162],
    ...mould.map(([z,h])=>[-h,z])],{up:[0,0,1],closed:true,caps:true,range:1600})
  for(let j=-6;j<=6;j++){
    const x=w*j/7
    mutule(f,x,b+rise-k*Math.abs(x)+.153,-Math.sign(j)*Math.atan(k))
  }
}

// Carry the three sections round the eight changes of plane. The metopes
// and mutules on the short returns use the same faces as the cornice.
export function entablature(wing){
  const N=depth+portico+.712,S=depth+back+.712
  const plan=[[-half,depth],[-flank,depth],[-flank,S],[flank,S],[flank,depth],[half,depth],
    [half,-depth],[flank,-depth],[flank,-N],[-flank,-N],[-flank,-depth],[-half,-depth]]
  const run=(y,p)=>course(wing,stone,plan.map(([x,z])=>[x,y,z]),p,{loop:true,caps:false,range:1600})
  run(bearing,architrave)
  run(eave,mould)
  wing.box(0,crown-.033,0,2*half,.062,2*depth,bed)
  wing.box(0,crown-.044,(S-N)/2,2*flank,.07,N+S,bed)
  for(const k of sides){
    const north=k<0,b=north?portico:back,z=b+.712
    const end=face(wing,k*half,0,k*pi/2),main=face(wing,0,k*depth,north?pi:0)
    const front=face(main,0,z)
    for(const d of sides){
      const side=face(main,d*flank,z/2,d*pi/2)
      frieze(main,d<0?-half:flank,d<0?-flank:half,6,[1,2,4,5])
      if(north)frieze(side,-z/2,z/2,2,[])
      else{
        ashlar(side,[[-z/2,bearing],[z/2,bearing],[z/2,eave+.134],[-z/2,eave+.134]])
        triglyph(side,0)
        mutule(side,0,eave+.166)
      }
    }
    frieze(front,-flank,flank,7,north?[]:[3])
    frieze(end,-depth,depth,8,[1,2,5,6])
    tympanum(front,flank)
    tympanum(end,depth)
    for(const d of sides){
      const name=north?(d<0?'polyhymnia':'clio'):(d<0?'euterpe':'terpsichore')
      muse(front,d*5.559,-.197,crown,name)
      const corner=north?(d<0?'thalia':null):(d<0?'urania':'erato')
      muse(end,d*6.713,-.271,crown,corner)
    }
    // Solid wall above the bays and a separate floor under each portico.
    if(north){
      main.box(0,bearing+.089,z-.367,2*flank,.178,.734,bed)
      for(const d of sides)main.box(d*(flank+outer)/2,bearing+.089,b/2,flank-outer,.178,b,bed)
    }else main.box(0,bearing+.089,z/2,2*flank,.178,z,bed)
  }
  const y=crown+.035,rise=2.534
  // Two pairs of rectangular stacks behind the cornice, positions
  // estimated from the old massing. Keep lead dressed up each cheek.
  const stacks=sides.flatMap(k=>sides.map(j=>({x:k*7.35,z:j*3.94,width:1.162,depth:.984})))
  roofPlanes(wing,{openings:stacks.map(s=>({plan:roofFootprint(s),apron:.12,upstand:.16})),wings:[
    {y,width:half*2,depth:depth*2,rise},
    {y,width:N+S,depth:flank*2,z:(S-N)/2,yaw:pi/2,rise}
  ],thickness:.085,colour:lead,valleyWidth:.206})
  for(const {x,z,width,depth} of stacks){
    wing.box(x,15.922,z,width,2.716,depth,wall)
    wing.box(x,17.114,z,1.286,.094,1.075,trim)
    wing.box(x,17.27,z,1.342,.134,1.131,trim)
    for(const u of [-.269,.269])wing.box(x+u,17.34,z,.394,.014,.579,lead)
  }
}
