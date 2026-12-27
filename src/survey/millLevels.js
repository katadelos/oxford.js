import {world} from './southRoads.js'
import {millDeck,millRooms} from './witneyMill.js'
import {millHalls,millStorey} from './millLayout.js'
import {stairLevel} from './millStairs.js'
import {blanketStations,receivingBench,pressRollers} from './millStations.js'
import {clearSites} from '../world/obstacles.js'

const [centreX,centreZ]=world(-15565,-3850)
export const nearMill=(x,z)=>Math.abs(x-centreX)<145&&Math.abs(z-centreZ)<114
const halls=millHalls.map(({room,floors})=>{
  const workers=floors.map(({layout})=>layout.map(station=>station.position).filter(Boolean))
  const equipment=floors.map(({layout})=>layout.map(({id,x,z,yaw})=>{
    const {width,depth}=blanketStations[id]
    const cross=Math.abs(Math.sin(yaw))>.5
    return {x,z,w:(cross?depth:width)/2+.19,d:(cross?width:depth)/2+.19}
  }))
  // Wheel guard, fixed receiving bench and the press discharge rollers.
  if(room===millRooms.main)equipment[0].push({x:-12.75,z:-.595,w:.9,d:.785})
  const fixture=room===millRooms.south?receivingBench:room===millRooms['south-return']?pressRollers:null
  if(fixture){
    const {x,z,width,depth}=fixture
    equipment[0].push({x,z,w:width/2+.19,d:depth/2+.19})
  }
  return {room,workers,equipment}
})

// At a threshold hand back to the yard's normal terrain and traffic.
// Inside, choose the landing underfoot before checking the equipment
// on that particular storey. Only ground-floor apertures lead outside.
export function millLevel(a,b,feet,snap=false){
  for(const {room,equipment,workers} of halls){
    const [x,z]=room.local(a,b),{width,depth,floor,levels}=room
    if(Math.abs(x)>width/2||z>0||z< -depth)continue
    const n=Math.max(0,Math.min(levels-1,Math.round((feet-floor)/millStorey)))
    if(n&&(z>-.63||z<.63-depth))return null
    if(Math.abs(x)>width/2-.63||!clearSites(a,b))return null
    const stair=stairLevel(room,x,z,feet)
    if(stair!==undefined)return stair
    for(const p of equipment[n])if(Math.abs(x-p.x)<p.w&&Math.abs(z-p.z)<p.d)return null
    for(const [u,v] of workers[n])if((x-u)**2+(z-v)**2<.39**2)return null
    const y=floor+millStorey*n
    return snap||Math.abs(y-feet)<.32?y:null
  }
}
export function millClear(a,b){
  const deck=millDeck(a,b)
  if(deck===null)return
  return clearSites(a,b)&&millLevel(a,b,deck)!==null
}
