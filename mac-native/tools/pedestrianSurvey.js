import {stalls,shopDepth} from '../../src/districts/central/marketPlan.js'
import {marketAngle,marketGrid,aisles} from '../../src/survey/marketSurvey.js'
import {stationDrive} from '../../src/survey/canalSurvey.js'
import {world,angle} from '../../src/survey/southRoads.js'
import {crossingRoad,lane,roundPoints} from '../../src/activity/routes.js'
import {crossings,crossingLocal} from '../../src/rail/crossings.js'
import {timetable} from '../../src/rail/timetable.js'
import {uses} from '../../src/activity/walks.js'

// These anchors belong to the authored works. Preserve insertion order
// since it fixes the identity and costume of every subsequent pedestrian.
function market(){
  const bays=[...stalls()],rows=[]
  function counter(x,z,heading,vendor=false){
    rows.push([...world(...marketGrid(x,z)),heading-marketAngle-angle,Number(vendor),1,1])
  }
  for(const [row,x] of aisles.entries())for(const d of [-1,1]){
    const bank=bays.filter(b=>b.x===x&&b.d===d)
    for(const z of [-39,-25,-18,4,15,23]){
      const bay=bank.reduce((a,b)=>Math.abs(z-b.z)<Math.abs(z-a.z)?b:a)
      const reach=shopDepth(x,d)<1.8?.87:1.37
      counter(x+(2.5+reach)*d,bay.z,-d*Math.PI/2,true)
      if((row+z)%3===0)counter(x+1.31*d,z,d*Math.PI/2)
    }
  }
  for(const [a,b,h] of [[321.5,308,1.02],[350.6,310.7,.88],[396.6,74.6,1.8],[304.24,220,.6]]){
    const [x,z]=world(a,b)
    rows.push([x,z,h,0,0,0],[x+1.28*Math.sin(h),z+1.28*Math.cos(h),h+Math.PI,0,0,0])
  }
  for(const [a,b,heading] of [[-8.3,72,1.4],[-9.2,71.3,.32],[5,81,3.02],[43,82,.12],[55,83,.12],[54,82.7,1.65]])
    rows.push([...world(...marketGrid(a,b)),heading-angle,0,1,0])
  return rows
}

function gatePath(gate){
  const verge=gate.width/2-(gate.foot?.4:.48),reach=gate.reach+1.2
  const points=roundPoints(crossingRoad(gate),verge,gate.foot?verge:Math.max(3.55,verge))
  const stops=[]
  let distance=0
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i],d=Math.hypot(X-x,Z-z)
    const [a,b]=crossingLocal(gate,x,z),[u,v]=crossingLocal(gate,X,Z)
    if(a*u<0&&Math.abs(b)<gate.width&&Math.abs(v)<gate.width)
      stops.push(distance+d*a/(a-u)-reach)
    distance+=d
  }
  return {id:gate.id,points,stops,span:2*reach}
}

export async function pedestrianSurvey(write,{porters}){
  const forecourt=[-1,1].map(side=>[...lane(stationDrive,side*3.9)[8],
    ...(side<0?world(-320,239.5):world(-454,247.1))])
  const arrivals=timetable.filter(t=>t.origin==='Oxford').map(t=>[t.phase,t.period])
  await write('pedestrians.json',JSON.stringify({uses,fixed:market(),porters,
    forecourt,arrivals,gates:crossings.map(gatePath)}))
}
