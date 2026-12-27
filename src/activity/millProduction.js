import {Box3,Frustum,Group,Matrix4} from 'three'
import {pendants,lightWorkroom} from '../lighting/pendants.js'
import {grid,angle} from '../survey/southRoads.js'
import {millHalls,millStorey} from '../survey/millLayout.js'
import {nearMill} from '../survey/millLevels.js'
import {blanketRoom} from './blanketWorks.js'
import {millHands} from './millHands.js'
import {tenterHands} from './tenterHands.js'
import {witneyWheel} from './witneyWheel.js'

// Only assemble moving instanced parts on approach. The floors above
// and below stay out of the render list except on stair landings.
export function millProduction(scene){
  // Frames, groups and callbacks belong to this scene only.
  const halls=millHalls.map(({room,floors})=>({room,floors:floors.map(({floor,layout})=>({floor,layout}))}))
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
