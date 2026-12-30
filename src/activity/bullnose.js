import * as T from 'three'
import {coachbuilder,both} from './bullnoseMetal.js'
import {base,track,radius,chassis,runningGear} from './bullnoseWheels.js'
import {mph} from './transmission.js'
import {frontEnd} from './bullnoseBonnet.js'
import {coachwork,registration} from './bullnoseBody.js'
import {cockpit} from './bullnoseCockpit.js'

// Morris Oxford two-seater, 1913. Standard 84 in wheelbase, 40 in
// track. British Motor Museum 1980-1-102 (EL 1001), front three-quarter
// and Commons "1913 Morris Oxford 10HP 'Bullnose' Rear", Gaydon. The
// paint, spare and screen follow the preserved example. Tyre sections,
// inaccessible underframe and fine fittings estimated from those views.
// Local origin on the road between the axles, +X right, −Z forward.
// EL 1001, British Motor Museum, 45 mph. Minute Man's list, PDF
// p.133, 1913 Oxford, three speeds with 4.2 to 1 worm drive.
export const morris={make:'Morris Oxford',width:1.3,length:3.18,track,radius,wheelbase:base,
  drive:{cylinders:4,top:45*mph,gears:[12.6,6.72,4.2],reverse:16.8},build:bullnose}

export function bullnose(){
  const group=new T.Group(),b=coachbuilder(group)
  const rolling=runningGear(group,b)
  chassis(b)
  frontEnd(b)
  coachwork(b)
  const controls=cockpit(group,b,rolling)
  b.finish()
  const plates=new T.Group(),letters=coachbuilder(plates)
  for(const k of both)registration(letters,k)
  letters.finish()
  plates.name='Registration'
  group.add(plates)
  return {...morris,group,...controls,driver:[.205,.674,.615],wheel:[.205,1.135,.171],wheelRadius:.178}
}
