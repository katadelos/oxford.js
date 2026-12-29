import * as T from 'three'
import {coachbuilder,both} from './bullnoseMetal.js'
import {chassis,runningGear} from './bullnoseWheels.js'
import {frontEnd} from './bullnoseBonnet.js'
import {coachwork,registration} from './bullnoseBody.js'
import {cockpit} from './bullnoseCockpit.js'

// Morris Oxford two-seater, 1913. Standard 84 in wheelbase, 40 in
// track. British Motor Museum 1980-1-102 (EL 1001), front three-quarter
// and Commons "1913 Morris Oxford 10HP 'Bullnose' Rear", Gaydon. The
// paint, spare and screen follow the preserved example. Tyre sections,
// inaccessible underframe and fine fittings estimated from those views.
// Local origin on the road between the axles, +X right, −Z forward.
export function bullnose(){
  const group=new T.Group(),b=coachbuilder(group)
  const rolling=runningGear(group,b)
  chassis(b)
  frontEnd(b)
  coachwork(b)
  const drive=cockpit(group,b)
  b.finish()
  const plates=new T.Group(),letters=coachbuilder(plates)
  for(const k of both)registration(letters,k)
  letters.finish()
  plates.name='Registration'
  group.add(plates)
  function update(distance,steer,speed){
    rolling(distance,steer)
    drive(steer,speed)
  }
  update(0,0,0)
  return {group,update}
}
