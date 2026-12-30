import {placed} from '../core/placement.js'
import {face,pi,sides} from '../architecture/range.js'
import {facingDepth} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {masonryAssembly} from '../architecture/geometry/assembly.js'
import {prism} from '../architecture/geometry/solids.js'
import {line,intersect} from '../architecture/geometry/settingOut.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {profile} from '../architecture/geometry/moulding.js'
import {material,reliefColour} from '../architecture/materials.js'
import {roofPlanes,roofField} from '../architecture/roofs/roofPlanes.js'
import {flashing,gutter,downpipe} from '../architecture/roofs/rainwater.js'
import {wall,ash,buff} from './pembrokeFabric.js'
import {gate} from './pembrokeGate.js'
import {rooms,crossing,chamber,string} from './pembrokeRooms.js'
import {hall,collegeChapel} from './pembrokeHall.js'
import {library} from './pembrokeLibrary.js'
import {grounds,landings,brewerWall} from './pembrokeGrounds.js'

// The OS control lines run down the ridges. Offset the cut elevation
// once, retaining the measured position of both through routes.
function axis(s,x,z,X,Z,level){
  const a=(x+X)/2,b=(z+Z)/2
  const p=placed(s.level(...(level??[a,b])),a,b,Math.atan2(z-Z,X-x),0)
  p.w=Math.hypot(X-x,Z-z)
  return p
}

// RCHME plan and POX0411151. The southern wall runs through to the
// chapel. The changing depth is taken up in the last bay, below a valley
// where the short roof over the passage meets the longer south slope.
function brewerReturn(builder,c,p,{front:street,roof}){
  const q=roof.p
  const east=z=>c.survey(c.w/2,z),end=z=>p.survey(p.w/2,z),south=z=>q.survey(-q.w/2,z)
  const abut=line(east(4.435),east(-4.435)),gable=line(end(2.77),end(-2.77))
  const outline=[east(4.435),south(3.505),south(-3.505),intersect(abut,gable)]
  const s=axis(builder,...outline[0],...outline[1],q.survey(0,0))
  const [e,b]=s.survey(0,0),l=Math.cos(s.yaw),t=Math.sin(s.yaw)
  const local=([x,z])=>[(x-e)*l-(z-b)*t,(x-e)*t+(z-b)*l]
  const plan=outline.map(local),base=-1.42,eaves=8.1
  const model=building(s,{id:'pembroke/brewer-return',period:1907,wall,outline,
    width:s.w,depth:-Math.min(...plan.map(v=>v[1])),base,eaves,roof:{kind:'pitched',rise:3.1,cover:'#867c6b'},
    source:'RCHME (1939) plan and description of south wall. POX0411151 (1987–89).',
    inferred:'Last pair of lights, roof meeting, skew and ironwork conjectural.'})
  // Continue the 1626 range on its own datum right up to the party
  // wall. Only the street needs a cut facing. The other sides abut.
  const front=model.elevation('front',s,{skin:true})
  s.footprintPolygon(plan)
  s.obstacle(0,-.16,s.w,.32)
  const core=plan.map(([x,z],i)=>[x,i<2?-facingDepth:z])
  masonryAssembly(s).add('return',s,prism(core,base,eaves),wall).finish()
  const point=(pt,y,frame)=>{
    const [x,z]=local(pt)
    return [x,y+frame.datum-s.datum,z]
  }
  const left=point(outline[0],8.19,q),right=point(outline[1],8.19,q)
  const hip=intersect(abut,line(south(0),q.survey(0,0)))
  const top=point(hip,11.29,q),ridge=point(south(0),11.29,q)
  const west=point(end(2.77),8.09,p),north=point(end(0),11.07,p),eastEnd=point(end(-2.77),8.09,p)
  roofPlanes(s,{faces:[...roofField([left,right,ridge,top]),...roofField([top,ridge,north,west]),
    [north,ridge,eastEnd]],colour:material('slate','#867c6b'),thickness:.098,valleyWidth:.215})
  const step=face(c,c.w/2,0,pi/2)
  const against=([x,z],y)=>[-(x-east(0)[0])*Math.sin(c.yaw)-(z-east(0)[1])*Math.cos(c.yaw),
    y+q.datum-c.datum,.006]
  flashing(step,{path:[against(outline[0],8.19),against(hip,11.29),against(outline[3],9.18)]})
  const a=front.w/2,u=-.123
  for(const [id,base,h,w] of [['lower',2.18,1.168,1.328],['upper',4.57,2.045,1.552]]){
    const cut=chamber(front,id,u,base,h,2,{kind:'lead',width:w,rows:Math.round(h/.219),columns:4})
    if(id==='lower')brewerWall(front,[cut])
    front.moulding({y:base+h+.16,from:u-w/2-.18,to:u+w/2+.18,colour:reliefColour(ash,'ashlar'),
      profile:profile(-.022,-.096).projection(.133).drip(.019,.008).projection(.024)
        .fillet(.064).cavetto(-.053,.042).weather(.123,.04).points})
  }
  // Mitre the string at the bend and swing the gutter onto the same
  // bearing. Its far end stops just short of the east range's gable.
  perimeter([front,street],{closed:false}).moulding({y:3.77,profile:string,colour:buff})
  const [uEnd,vEnd]=local(street.survey(street.w/2-roof.gable,0))
  gutter(front,{path:[[-a,8.028,0],[a,8.028,0],[uEnd,8.028,vEnd]]})
  const x=-a+.307
  downpipe(front,{path:[[x,7.712,.162],[x,7.44,.177],[x,.282,.177],[x,.132,.337]],radius:.048})
}

function square(s,chapel){
  const roof=[]
  const line=axis(s,314,523.12,352,528.65)
  const centre=13.06-line.w/2
  const tower=face(line,centre,0)
  gate(tower)
  for(const k of sides){
    const edge=centre+k*3.665
    const p=face(line,(edge+k*line.w/2)/2,0)
    p.w=line.w/2-k*edge
    rooms(p,k===1?'square-east':'square-west',7.25,8.03,3.04,roof)
  }
  rooms(axis(s,348.72,531.86,346.74,550.91),'old-east',6.64,8.12,3.09,roof)
  const south=rooms(axis(s,311.02,550.09,349.41,554.49),'old-south',7.01,8.1,3.1,roof)

  // Short west side. Keep the vault on the existing surveyed axis
  // rather than centring it under one of the room bays.
  const p=axis(s,311,527,309.47,547.08)
  const x=5.56-p.w/2
  crossing(p,x,roof)
  brewerReturn(s,chapel,p,south)
  library(s,p,line)
  landings(tower,face(p,x,0))
}

function halls(s,chapel){
  // Taunt POX0095680 (1899) looks west at the oriel and stair tower.
  // Keep the 'west' ID for the western stretch of the north range.
  hall(axis(s,252.4,540.42,252.13,511.1))
  rooms(axis(s,250,506.3,282.6,505.85),'west',9.8,11.57,3.94)
  rooms(axis(s,282.6,505.85,309.98,505.41),'broadgates',9.8,11.57,3.94)
  rooms(axis(s,315.15,501.98,314.37,519.81),'north-east',10.46,11.83,4.01)
  collegeChapel(chapel)
}

export function pembroke(s){
  const chapel=axis(s,289.3,546.47,307.46,549.05)
  square(s,chapel)
  halls(s,chapel)
  grounds(s,axis)
}
