import {Box3,Frustum,Group,Matrix4} from 'three'
import {pendants,lightWorkroom} from '../lighting/pendants.js'
import {grid,angle,world} from '../survey/southRoads.js'
import {millDeck,millRooms} from '../survey/witneyMill.js'
import {millFloors,millStorey} from '../survey/millLayout.js'
import {stairLevel} from '../architecture/millStairs.js'
import {clearSites} from '../core/site.js'
import {blanketStations,blanketRoom} from './blanketWorks.js'
import {millHands,millWorker} from './millHands.js'
import {tenterHands} from './tenterHands.js'
import {witneyWheel} from './witneyWheel.js'
import {receivingBench,pressRollers} from './witneyPorters.js'

const [centreX,centreZ]=world(-15565,-3850)
export const nearMill=(x,z)=>Math.abs(x-centreX)<145&&Math.abs(z-centreZ)<114
const halls=Object.values(millRooms).map(room=>{
  const floors=millFloors.filter(storey=>storey.room===room).map(storey=>({
    ...storey,workers:storey.layout.map(millWorker).filter(Boolean)
  }))
  const equipment=floors.map(({layout})=>layout.map(({id,x,z,yaw})=>{
    const {width,depth}=blanketStations.find(station=>station.id===id)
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
  return {room,floors,equipment}
})

// At a threshold hand back to the yard's normal terrain and traffic.
// Inside, choose the landing underfoot before checking the equipment
// on that particular storey. Only ground-floor apertures lead outside.
export function millLevel(a,b,feet,snap=false){
  for(const {room,equipment,floors} of halls){
    const [x,z]=room.local(a,b),{width,depth,floor,levels}=room
    if(Math.abs(x)>width/2||z>0||z< -depth)continue
    const n=Math.max(0,Math.min(levels-1,Math.round((feet-floor)/millStorey)))
    if(n&&(z>-.63||z<.63-depth))return null
    if(Math.abs(x)>width/2-.63||!clearSites(a,b))return null
    const stair=stairLevel(room,x,z,feet)
    if(stair!==undefined)return stair
    for(const p of equipment[n])if(Math.abs(x-p.x)<p.w&&Math.abs(z-p.z)<p.d)return null
    for(const [u,v] of floors[n].workers)if((x-u)**2+(z-v)**2<.39**2)return null
    const y=floor+millStorey*n
    return snap||Math.abs(y-feet)<.32?y:null
  }
}
export function millClear(a,b){
  const deck=millDeck(a,b)
  if(deck===null)return
  return clearSites(a,b)&&millLevel(a,b,deck)!==null
}

// Only assemble moving instanced parts on approach. The floors above
// and below stay out of the render list except on stair landings.
export function millProduction(scene){
  const wheel=witneyWheel(scene),tend=tenterHands(),visible=[]
  const clip=new Matrix4(),local=new Matrix4(),view=new Frustum(),bounds=new Box3()
  let time,eye
  function update(seconds,camera,casting){
    eye=camera.position
    time=seconds
    wheel(seconds,eye)
    for(const storey of visible)storey.group.visible=false
    visible.length=0
    pendants.value[0].w=0
    if(!nearMill(eye.x,eye.z))return
    camera.updateMatrixWorld()
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    const [a,b]=grid(eye.x,eye.z)
    for(const {room,floors} of halls){
      const [x,z]=room.local(a,b)
      const dx=Math.max(0,Math.abs(x)-room.width/2),dz=Math.max(0,z,-room.depth-z)
      if(dx*dx+dz*dz>20*20)continue
      if(!dx&&!dz)lightWorkroom(room,eye)
      for(const storey of floors){
        const {layout,floor}=storey
        if(Math.abs(eye.y-floor-1.51)>2.08)continue
        if(!storey.frame){
          const [X,Z]=room.world(0,0)
          storey.frame=new Matrix4().makeRotationY(-angle-room.yaw).setPosition(X,floor,Z)
          storey.view=new Frustum()
        }
        // Reject a whole bank before assembling or animating any parts.
        // Test in floor coordinates to keep the ends of long rooms tight.
        storey.view.setFromProjectionMatrix(local.multiplyMatrices(clip,storey.frame))
        bounds.min.set(-room.width/2-.5,-.5,-room.depth-.5)
        bounds.max.set(room.width/2+.5,millStorey+.5,.5)
        storey.inView=storey.view.intersectsBox(bounds)
        if(!casting&&!storey.inView)continue
        if(!storey.group){
          const group=new Group()
          group.matrixAutoUpdate=false
          group.matrix.copy(storey.frame)
          storey.group=group
          storey.tick=blanketRoom(group,layout,room)
          storey.hands=millHands(room,floor,layout)
          scene.add(group)
          group.updateMatrixWorld(true)
        }
        if(casting)storey.tick(seconds,0,null,true)
        storey.group.visible=true
        visible.push(storey)
      }
    }
  }
  function draw(){
    if(!visible.length)return
    view.setFromProjectionMatrix(clip)
    for(const storey of visible){
      storey.group.visible=storey.inView
      if(storey.inView)storey.tick(time,time%120/120,storey.view)
    }
  }
  function renderHands(crowd,shade){
    if(!eye)return
    for(const storey of visible)if(storey.inView)storey.hands(crowd,time,eye,shade,view)
    tend(crowd,time,eye)
  }
  return {update,draw,renderHands}
}
