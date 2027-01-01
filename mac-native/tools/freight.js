import * as T from 'three'
import {drayModel,carter} from '../../src/activity/witneyDray.js'
import {kilderkin,skids,tackle} from '../../src/activity/beerDray.js'
import {part} from '../../src/rail/engine.js'
import {stride,backStride} from '../../src/activity/horse.js'

// Decompose the mill's real dray into the bed, pivoting forecarriage,
// blanket bales, shafts and team. Its model axes already face +X.
export function freight(actors,paint,horseFrame,driver){
  const model=drayModel(new T.Group(),()=>{})
  const {root,horse,bales}=model
  const [bed,pivot,rear]=root.children
  const [skin,shafts]=horse.children
  actors.pose('dray bed',bed)
  actors.pose('dray shafts',shafts)
  const bale=bales[0].clone()
  bale.position.setScalar(0)
  actors.pose('blanket',bale)
  actors.pose('kilderkin',part(new T.Group(),kilderkin))
  actors.pose('dray tackle',part(new T.Group(),tackle))
  actors.pose('dray skids',part(new T.Group(),skids))
  for(const length of [.01,7]){
    const line=new T.Mesh(new T.CylinderGeometry(.018,.018,length,6),new T.MeshLambertMaterial({color:'#4b3524'}))
    actors.pose('winch',line)
  }
  for(const [name,wheel] of [['rear',rear],['front',pivot.children[0]]]){
    const axle=wheel.clone()
    axle.position.setScalar(0)
    actors.pose('dray '+name,axle)
  }
  const d={visible:true,x:0,y:0,z:0,yaw:0,roll:0,slope:0,steer:0,foreRoll:0,
    motion:{heave:0,pitchSpring:0,rollSpring:0},
    gear:{rearRoll:0,frontRoll:0,shaftPitch:0,shaftX:-2.91,shaftY:0},
    horse:{x:4.17,z:0},front:{x:1.26,z:0},h:0,pitch:0,bales:0,driver:carter(0)}
  const {geometry,skeleton}=skin,colours=paint(geometry.attributes)
  const rows=new Float32Array(skeleton.bones.length*12)
  for(const standing of [false,true]){
    const suffix=standing?' rest':''
    d.pace=standing?0:2.45
    for(let i=0;i<=24;i++){
      d.motion.gaze=+(i===24)
      d.odometer=d.travel=standing?0:stride*i/6
      const time=standing?8.4*i/24:d.travel/2.45
      model.pose(d,time,()=>0)
      model.driver(d,driver.crowd,time)
      // Apply reins in bed space, with the seat transform on the man only.
      const assembly=new T.Group()
      assembly.add(driver.pose(),model.leathers.clone())
      actors.pose('carter'+suffix,assembly)
      // The brewery driver shares the bench with a second man. Draw
      // the reins across to the off seat, leaving both bodies to Swift.
      model.driver(d,driver.crowd,time,true)
      actors.pose('carter reins'+suffix,model.leathers)
    }
  }
  d.motion.gaze=0
  for(const [suffix,pace,frames] of [['',2.7,16],['-walk',1.4,16],['-back',.75,16],[' rest',0,32]]){
    if(suffix)actors.cycle('dray horse'+suffix,'dray horse')
    d.backing=suffix==='-back'
    d.pace=pace
    for(let i=0;i<frames;i++){
      d.odometer=d.travel=pace?(d.backing?-backStride:stride)*i/frames:0
      model.pose(d,pace?Math.abs(d.travel)/pace:8.4*i/frames,()=>0)
      for(const [index,bone] of skeleton.bones.entries()){
        const m=bone.matrix.elements
        for(let j=0;j<12;j++)rows[index*12+j]=m[(j>>2)+4*(j%4)]
      }
      actors.pose('dray horse'+suffix,horseFrame({geometry,horsePose:{rows}},colours))
    }
  }
}
