import {building} from '../architecture/building.js'
import {face,gradedSill,pi,pitch,run,stack} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {jointedPassage} from '../architecture/masonry/jointedPassage.js'
import {streetRange} from '../architecture/stoneRange.js'
import {hippedRange} from '../architecture/hipped.js'
import {westGarden} from './somervilleWest.js'

const red=material('brick','#9d5544'),stone=material('ashlar','#dac8a8'),slate='#504e54'
const source='Oxford Archaeology OXSCW17 §1.3.18, NHLE 1369711 and OS north plate'

// The crossed square is set back from Walton Street, immediately
// behind the end gable. The flank of the school fixes the other side
// of the little yard. The elevation and accommodation over the arch
// are inferred, using West's dressings and a lower roof line.
export function somervilleWaltonGate(){
  const line=run(...westGarden)
  const west=face(line,-line.w/2,0)
  const street=face(west,0,-11.96,-pi/2)
  street.w=4.92
  const depth=5.5,eaves=6.93,wall=red
  const spec={period:1900,source,depth,eaves,wall,roof:{rise:2.28,cover:slate}}
  const gate=building(street,{...spec,width:street.w,id:'somerville/walton-gate'})
  const faces=jointedPassage(gate,street,{...spec,width:3.28,spring:2.35,rise:1.02,
    ring:{band:.24,depth:.31,base:-.48,rows:8,arris:.013}})
  for(const f of faces){
    f.opening({id:'chamber',kind:'segmental',x:0,y:5.18,width:2.07,height:1.98,
      lights:3,rows:4,bars:1,rise:.19,trim:stone})
    f.box(0,3.79,.017,street.w,.147,.214,stone)
    f.box(0,eaves-.11,.03,street.w,.22,.23,'#674739')
  }
  pitch(street,0,eaves,-depth/2,street.w,depth,2.28,slate,wall,[])
  const lodge=face(street,-4.96,0)
  lodge.w=5
  const {front,rear,ends}=streetRange({...spec,id:'somerville/walton-lodge',joins:[{to:'somerville/walton-gate',straight:true}],gableEnds:[-1]},lodge)
  for(const f of [front,rear,ends[-1]]){
    const mitres=f===front?[1,0]:f===rear?[0,1]:[1,1]
    for(const y of [.51,3.79])f.moulding({mitres,y,colour:stone,
      profile:[[0,-.074],[.107,-.074],[.107,.028],[.034,.074],[0,.074]]})
  }
  for(const f of [front,rear]){
    f.opening({id:'upper',kind:'segmental',x:0,y:5.18,width:2.07,height:1.98,lights:3,rows:4,bars:1,rise:.19,trim:stone})
    const x=f===front?1.42:-1.42
    f.door({id:'door',x,width:1.02,sill:gradedSill(f,x,1.02),height:2.27,fanlight:'square',fanHeight:.41})
    f.opening({id:'watch',kind:'square',x:-x*.58,y:1.77,width:2.12,height:2.18,lights:3,rows:5,bars:1,trim:stone})
  }
  ends[-1].opening({id:'stair',kind:'square',x:0,y:3.1,width:1.23,height:2.17,lights:2,trim:stone})
  stack(lodge,-1.49,8.76,-depth/2,3,red)

  // Short spur on the OS west court. Keep the way behind it open.
  const spur=face(west,18.2,-12.82,pi)
  spur.w=5.2
  const room=hippedRange({id:'somerville/scullery',source,period:1900,depth:3.32,
    wall:red,eaves:3.21,roof:{rise:.75,cover:slate}},spur)
  room.front.door({id:'yard',x:-1.4,width:1.04,height:2.13,sill:gradedSill(room.front,-1.4,1.04),kind:'boarded'})
  room.front.opening({id:'sink',kind:'casement',x:.82,y:1.75,width:1.83,height:1.32,lights:3,rows:3})
}
