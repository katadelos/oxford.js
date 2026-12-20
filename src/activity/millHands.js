import {Sphere} from 'three'
import {angle} from '../survey/southRoads.js'
import {blanketStations,tablePhase} from './blanketWorks.js'
import {character,millHand} from './people/palette.js'
import {tend,feed,liftCloth,observe,hold,carry,walk,stepLength} from './people/rig.js'

// Early and Taunt, 1898: POX0117015 feeding the carder, POX0441110
// watching the spindle rail, POX0122128 loom attendants, POX0117036
// dipping and POX0117049 finishing. These are operating positions,
// not a census of workers. X/Z from the machine centre before yaw.
// Keep hands on the accessible cloth, outside the drive wheels.
const work={
  fleece:[0,.651,tend,.28],
  carding:[2.05,1.634,feed,.36],
  spinning:[.68,1.44,tend,1/6],
  winding:[-2.23,1.32,tend,.24],
  weaving:[1.98,1.521,feed,.5],
  fulling:[0,1.442,tend,.375],
  scouring:[0,1.44,tend,.31],
  dyeing:[0,1.464,liftCloth,.19],
  drying:[.55,.426,liftCloth,.229],
  raising:[-1.98,1.49,observe,.256],
  shearing:[2.29,1.49,tend,.26],
  inspection:[1.225,1.374,tend,.44],
  folding:[.122,1.541,liftCloth,.23],
  baling:[-.37,1.498,observe,.156],
  boiler:[-1.033,1.65,observe,.136],
  engine:[-1.38,1.517,observe,.152],
  office:[0,1.327,tend,.216],
  stock:[1.129,1.18,liftCloth,.24]
}

function worker(seed){
  const p=character(seed,millHand)
  // Contacts in the atlas are measured at full size. A small variation
  // is possible without lifting a wrist off the work.
  p.scale=.971+(p.seed%7)*.009
  p.passenger=true
  p.rest=observe
  return p
}

function near(p,eye){
  const dx=p.x-eye.x,dz=p.z-eye.z,dy=p.y+.93-eye.y
  const d=dx*dx+dy*dy+dz*dz
  if(Math.abs(dy)>2.02||d>44*44)return false
  p.distance=Math.sqrt(d)
  return true
}

export function millWorker({id,x,z,yaw=0,attended=true,worker}){
  if(!attended)return null
  const [a,b]=worker??work[id],c=Math.cos(yaw),s=Math.sin(yaw)
  return [x+c*a+s*b,z-s*a+c*b]
}

export function millHands(room,floor,layout){
  const workers=[],patches=[]
  for(const [i,station] of layout.entries()){
    const {id,x,z,yaw=0,floor:y=floor}=station
    const c=Math.cos(yaw),s=Math.sin(yaw),heading=yaw-room.yaw-angle
    const {width}=blanketStations.find(station=>station.id===id)
    // Paired machines cast separate pools beneath their two beds.
    const count=width>8?2:1
    for(let i=0;i<count;i++){
      const offset=width*((i+.5)/count-.5)
      const [X,Z]=room.world(x+c*offset,z-s*offset)
      patches.push({x:X,y,z:Z,w:width*.65/count,d:id==='drying'?.71:1.61,heading})
    }
    const position=millWorker(station)
    if(!position)continue
    const [,,clip,rate]=work[id]
    const [X,Z]=room.world(...position)
    const p=worker(Math.abs(Math.round(X*91+Z*337+y*183))%65521)
    p.x=X;p.y=y;p.z=Z;p.heading=heading+Math.PI
    p.clip=clip
    const coupled=id==='spinning'||id==='weaving'||id==='fulling'||id==='dyeing'
    workers.push({p,id,i,rate:coupled?rate:rate*(.93+.02*(p.id%8)),offset:coupled?0:p.id*.179%1})
  }
  const bounds=new Sphere()
  return (crowd,seconds,eye,shade,view)=>{
    for(const {x,y,z,w,d,heading} of patches){
      if((eye.x-x)**2+(eye.z-z)**2<44*44)shade(x,y,z,w,d,heading)
    }
    for(const {p,id,i,rate,offset} of workers){
      if(!near(p,eye))continue
      bounds.center.set(p.x,p.y+.94,p.z)
      bounds.radius=1.35
      if(!view.intersectsSphere(bounds))continue
      p.cycle=seconds*rate+offset
      p.restCycle=seconds*.112+p.phase
      // Wait behind the moving mule until its carriage approaches.
      // At the other stations ease back to inspect the work periodically.
      p.weight=id==='spinning'?Math.max(0,-Math.cos(p.cycle*2*Math.PI))**3:
        Math.min(1,Math.max(0,1.2+Math.cos(seconds*.736+p.phase)*1.57))
      if(id==='folding'||id==='inspection'){
        const u=tablePhase(seconds,i)
        p.cycle=id==='folding'?.79+u:4*u
        p.weight=1
      }
      shade(p.x,p.y,p.z,.49,.65,p.heading)
      crowd.pose(p)
    }
  }
}

// The caller supplies the travelled route, including turns, and keeps
// the bundle centred .386 m ahead of the porter, base 1.015 m high.
export function millPorter(id){
  const p=worker(id)
  p.scale=p.build=1
  return (crowd,seconds,eye,x,y,z,heading,distance,holding)=>{
    p.x=x;p.y=y;p.z=z;p.heading=heading
    if(!near(p,eye))return
    p.clip=holding?carry:walk
    p.rest=holding?hold:observe
    p.cycle=distance/(2*stepLength[p.clip])
    p.restCycle=seconds*.22
    p.weight=1
    crowd.pose(p)
  }
}
