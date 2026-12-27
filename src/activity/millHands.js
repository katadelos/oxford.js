import {Sphere} from 'three'
import {angle} from '../survey/southRoads.js'
import {blanketStations} from '../survey/millStations.js'
import {tablePhase} from './blanketWorks.js'
import {character,millHand} from './people/palette.js'
import {tend,feed,liftCloth,observe,hold,carry,walk,stepLength} from './people/rig.js'

const work={
  fleece:[tend,.28],
  carding:[feed,.36],
  spinning:[tend,1/6],
  winding:[tend,.24],
  weaving:[feed,.5],
  fulling:[tend,.375],
  scouring:[tend,.31],
  dyeing:[liftCloth,.19],
  drying:[liftCloth,.229],
  raising:[observe,.256],
  shearing:[tend,.26],
  inspection:[tend,.44],
  folding:[liftCloth,.23],
  baling:[observe,.156],
  boiler:[observe,.136],
  engine:[observe,.152],
  office:[tend,.216],
  stock:[liftCloth,.24]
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

export function millHands(room,floor,layout){
  const workers=[],patches=[]
  for(const [i,station] of layout.entries()){
    const {id,x,z,yaw=0,floor:y=floor,position}=station
    const c=Math.cos(yaw),s=Math.sin(yaw),heading=yaw-room.yaw-angle
    const {width}=blanketStations[id]
    // Paired machines cast separate pools beneath their two beds.
    const count=width>8?2:1
    for(let i=0;i<count;i++){
      const offset=width*((i+.5)/count-.5)
      const [X,Z]=room.world(x+c*offset,z-s*offset)
      patches.push({x:X,y,z:Z,w:width*.65/count,d:id==='drying'?.71:1.61,heading})
    }
    if(!position)continue
    const [clip,rate]=work[id]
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
