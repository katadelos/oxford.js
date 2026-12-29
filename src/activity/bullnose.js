import * as T from 'three'
import {coachbuilder,both} from './bullnoseMetal.js'
import {base,track,chassis,runningGear} from './bullnoseWheels.js'
import {frontEnd} from './bullnoseBonnet.js'
import {coachwork,registration} from './bullnoseBody.js'
import {cockpit} from './bullnoseCockpit.js'

// Morris Oxford two-seater, 1913. Standard 84 in wheelbase, 40 in
// track. British Motor Museum 1980-1-102 (EL 1001), front three-quarter
// and Commons "1913 Morris Oxford 10HP 'Bullnose' Rear", Gaydon. The
// paint, spare and screen follow the preserved example. Tyre sections,
// inaccessible underframe and fine fittings estimated from those views.
// Local origin on the road between the axles, +X right, −Z forward.
export const morris={make:'Morris Oxford',width:1.3,length:3.18,track,wheelbase:base,build:bullnose}

export function bullnose(){
  const group=new T.Group(),b=coachbuilder(group)
  const rolling=runningGear(group,b)
  chassis(b)
  frontEnd(b)
  coachwork(b)
  const update=cockpit(group,b,rolling)
  b.finish()
  const plates=new T.Group(),letters=coachbuilder(plates)
  for(const k of both)registration(letters,k)
  letters.finish()
  plates.name='Registration'
  group.add(plates)
  return {...morris,group,update,driver:[.205,.674,.615],wheel:[.205,1.135,.171],wheelRadius:.178}
}
