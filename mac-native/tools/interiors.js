import {angle,world} from '../../src/survey/southRoads.js'
import {marketAngle,marketGrid} from '../../src/survey/marketSurvey.js'
import {flight,upperShops,shopDepth} from '../../src/districts/central/marketPlan.js'
import {cameraCentre,cameraYaw,schoolsPoint,schoolsAngle} from '../../src/survey/radcliffeSurvey.js'
import {storeBlocks,galleryBlocks,readingBlocks} from '../../src/districts/radcliffe/cameraRoomPlan.js'
import {stairs,spiral,consoleShelf} from '../../src/districts/radcliffe/cameraFloor.js'
import {treads} from '../../src/districts/radcliffe/cameraExteriorStair.js'
import {churchOrigin,bearing as churchYaw} from '../../src/colleges/stPeterPlan.js'
import {centre,bearing} from '../../src/university/sheldonianPlan.js'
import {millRooms} from '../../src/survey/witneyMill.js'
import {millHalls,millStorey} from '../../src/survey/millLayout.js'
import {stairCentre,stairPlan,stairSide} from '../../src/survey/millStairs.js'
import {blanketStations,receivingBench,pressRollers} from '../../src/survey/millStations.js'

// Derive occupied areas from the same room layouts as the renderer. The
// Sheldonian polygons and Bodleian treads already travel with walk.json.
function frame(origin,yaw){
  const [x,z]=world(...origin)
  return {x,z,c:Math.cos(yaw-angle),s:Math.sin(yaw-angle)}
}
function camera(){
  function level(){
    const walls=[]
    return {walls,obstacle(x,z,w,d,a=0){walls.push([x,z,w/2+.23,d/2+.23,Math.cos(a),Math.sin(a)])}}
  }
  const main=level(),upper=level(),lower=level(),landing=level()
  storeBlocks(lower)
  landing.obstacle(...consoleShelf)
  landing.obstacle(1.32,-8.024,.718,.14,.365)
  galleryBlocks(main,upper)
  readingBlocks(main,upper)
  return {frame:frame(cameraCentre,cameraYaw),main:main.walls,upper:upper.walls,lower:lower.walls,
    landing:landing.walls,stairs,spiral,treads}
}
function market(){
  const rooms=upperShops.map(({x,z,d,len})=>{
    const [X,Z]=world(...marketGrid(x+2.5*d,z))
    return {x:X,z:Z,d,half:len/2,back:shopDepth(x,d)}
  })
  return {origin:world(...marketGrid(upperShops[0].x,12)),c:Math.cos(angle+marketAngle),
    s:Math.sin(angle+marketAngle),rooms,...flight}
}
function mill({room,floors}){
  const {from:[a,b],to:[A,B],width,depth,floor}=room
  const levels=floors.map(({layout})=>({
    workers:layout.map(station=>station.position).filter(Boolean),
    equipment:layout.map(({id,x,z,yaw})=>{
      const {width,depth}=blanketStations[id],cross=Math.abs(Math.sin(yaw))>.5
      return [x,z,(cross?depth:width)/2+.19,(cross?width:depth)/2+.19]
    })
  }))
  const fixture=room===millRooms.south?receivingBench:room===millRooms['south-return']?pressRollers:null
  if(room===millRooms.main)levels[0].equipment.push([-12.75,-.595,.9,.785])
  if(fixture)levels[0].equipment.push([fixture.x,fixture.z,fixture.width/2+.19,fixture.depth/2+.19])
  return {frame:{x:(a+A)/2,z:(b+B)/2,c:(A-a)/width,s:(b-B)/width},width,depth,floor,levels,
    stair:{...stairPlan(room),centre:stairCentre(room),side:stairSide(room)}}
}
export function interiors(){
  return {market:market(),camera:camera(),church:frame(churchOrigin,churchYaw),theatre:frame(centre,bearing),
    library:frame(schoolsPoint(0,-25.25),schoolsAngle),halls:millHalls.map(mill),millStorey}
}
