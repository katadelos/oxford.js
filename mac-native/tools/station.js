import * as T from 'three'
import {bit,halterRing} from '../../src/activity/harness.js'
import {stride,backStride} from '../../src/activity/horse.js'
import {stable} from '../../src/activity/coats.js'
import {stableBoxes} from '../../src/activity/stableYard.js'
import {stableHorses} from '../../src/activity/stableHorses.js'
import {stableHands} from '../../src/activity/stableHands.js'
import {tackBatch} from '../../src/activity/horseSkin.js'
import {figurePose,figurePoint} from './people.js'

const white=new T.MeshLambertMaterial({vertexColors:true})
const noop=()=>{}
function fixtures(){
  return [new T.BoxGeometry(),new T.CylinderGeometry(1,1,1,8),new T.CylinderGeometry(1,.747,1,12),
    new T.BoxGeometry()].map(geometry=>({geometry,mesh:new T.InstancedMesh(geometry,white,32)}))
}

// Sample the original crew, including the palms that carry the pail
// and brush. Walking and tending are independent of the carriage reel.
function staff(actors,anchors){
  const batches=fixtures()
  let group,palms
  const crowd={
    attachment:(joint,source)=>({joint,source,point:new T.Vector3()}),
    mounted(p,cab,station,grips=[]){
      const weight=p.weight>=.5,clip=weight?p.clip:p.rest,phase=weight?p.cycle:p.restCycle
      const root=new T.Matrix4().multiplyMatrices(cab,station)
      const figure=figurePose({...p,scale:1,build:1},clip,phase)
      figure.applyMatrix4(root)
      group.add(figure)
      for(const grip of grips)grip.point.copy(figurePoint(grip.joint,grip.source,clip,phase)).applyMatrix4(root)
      palms=grips.map(grip=>grip.point.toArray())
      p.distance=0
    }
  }
  const hands=stableHands(batches,crowd,()=>0)
  const cab=new T.Matrix4().makeRotationY(-Math.PI/2)
  for(const [index,id] of [40200,40201,40202,6,7,8,40207].entries()){
    const driver=index>=3&&index<6
    const worker={id,role:driver?'driver':'groom',x:0,z:0,heading:0}
    const actions=driver?['walk','tugs','traces','girth','reins','raise','inspect','step','climb']:
      ['walk','lead','hold','brush','feed']
    for(const action of actions){
      const frames=action==='climb'?48:16
      for(let i=0;i<frames;i++){
        for(const {mesh} of batches)mesh.count=0
        group=new T.Group()
        const t=i/(frames-Number(action==='climb'||action==='raise'))
        const leading=action==='lead',walking=action==='walk'||leading
        const frequency={brush:.89,hold:.159,feed:.125,inspect:.117}[action]??.49
        Object.assign(worker,{action,progress:t,lift:t*2-1,distance:t*(leading?1.164:1.36),
          pace:Number(walking),moving:Number(walking)})
        hands.groom(worker,null,t/frequency,noop,cab)
        for(const {mesh} of batches)if(mesh.count)group.add(mesh)
        const name='stable-'+index+'-'+action
        actors.pose(name,group)
        if(leading||action==='hold'){
          ;(anchors[name+'-right']??=[]).push(palms[0])
          ;(anchors[name+'-left']??=[]).push(palms[1])
        }
      }
    }
  }
  // The renderer interpolates a length between these stops. Its end
  // positions come from the animated cheek ring and both groom's palms.
  for(const length of [.001,2]){
    actors.pose('hemp',new T.Mesh(new T.CylinderGeometry(.009,.009,length,8),
      new T.MeshLambertMaterial({color:0xa48960})))
  }
  // Split at the transfer of the case and the porter's departure. Each
  // strip has constant topology, including luggage and both seated fares.
  const passenger={id:41000}
  for(const [name,side,a,b,n] of [['arrive',1,0,.483,48],['board',1,.484,.993,48],
    ['ride',1,1,1,12],['leave',-1,0,1,88]]){
    for(let i=0;i<n;i++){
      group=new T.Group()
      passenger.board=T.MathUtils.lerp(a,b,i/(n-1))
      passenger.side=side
      hands.fare(passenger,cab,13*passenger.board+(name==='ride'?i/n*7:0),noop)
      actors.pose('station-'+name,group)
    }
  }
}

// One skin for all seven horses. The same tack batches fit every coat.
// In the manger the tether reel follows the lowering of the head so its
// weighted end always comes through the ring at the stall wall.
export function stationClips(actors,ground,paint,singles,coats,horseFrame){
  const boxes=stableBoxes(ground.elevation),anchors={}
  const batches=fixtures().slice(0,2)
  const loose=stableHorses(batches,()=>0,coat=>({batch:singles.get(coat)}))
  for(const batch of batches)batch.mesh??=new T.InstancedMesh(batch.geometry,white,8)
  const tack=['halter','collar','saddle','bridle','tugs','nearTrace','offTrace','nearHold','offHold',
    'nearLoop','offLoop','bellyband'].map(part=>[part,tackBatch(part)])
  const {x,z,yaw,ring}=boxes[0],c=Math.cos(yaw),s=Math.sin(yaw)
  const tie={x:(ring.x-x)*c-(ring.z-z)*s,y:ring.y-ground.elevation(x,z),z:(ring.x-x)*s+(ring.z-z)*c}
  function skin(batch,h){
    const mesh=horseFrame(batch,paint(batch.geometry.attributes))
    mesh.applyMatrix4(h.bones[0])
    return mesh
  }
  const colours=[...new Set(boxes.map(b=>b.coat))]
  for(const [action,n] of [['rest',24],['feed',12],['water',12],['turn',48],['back',16],['walk',16]]){
    const drinking=action==='water',eating=action==='feed',backing=action==='back'
    const tied=action==='rest'||eating
    const pace=action==='walk'?1.13:backing?.74:action==='turn'?.82:0
    const horse={x:0,z:0,yaw:0,phase:0,tie:tied?tie:null,harness:0,hitch:0,backing,pace,feed:0}
    for(let i=0;i<n;i++){
      const t=i/(n-Number(action==='turn'||eating||drinking))
      Object.assign(horse,{coat:colours[0],odometer:pace?t*(backing?-backStride:stride):0,
        turn:action==='turn'?Math.PI*t:0,drink:drinking?t:0,feed:eating?t:0})
      const time=t*(eating||drinking?2:8.4)
      function draw(coat){
        for(const {mesh} of batches)mesh.count=0
        horse.coat=coat
        loose.draw(horse,time,noop,0)
        return skin(batches.find(b=>b.horsePose&&b.mesh.count),horse)
      }
      const name='loose-'+action+'-'
      actors.pose(name+colours[0],draw(colours[0]))
      if(!i)for(const coat of colours.slice(1))actors.pose(name+coat,draw(coat),name+colours[0])
      for(const [slot,[u,v,w]] of [['bit',bit],['ring',halterRing]]){
        const point=new T.Vector3(u,v,-w).applyMatrix4(horse.bones[10]).applyMatrix4(horse.bones[0])
        ;(anchors[slot+'-'+action]??=[]).push(point.toArray())
      }
      for(const [part,batch] of tack){
        if((drinking||eating)&&part!=='halter')continue
        batch.pose(0,horse.bones)
        actors.pose(part+'-'+action,skin(batch,horse))
      }
      if(tied){
        const group=new T.Group()
        for(const b of batches.slice(0,2))group.add(b.mesh)
        actors.pose('tie-'+action,group)
      }
    }
  }
  staff(actors,anchors)
  const roster=boxes.map(({coat,phase})=>({coat,phase,road:'horse-'+coats.get(singles.get(stable[coat]))}))
  return {boxes:roster,anchors}
}
