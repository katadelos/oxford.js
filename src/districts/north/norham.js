import {norhamPoint as point,norhamYaw as yaw} from '../../survey/centralStreetSurvey.js'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {gardenHedge} from '../../landscape/v2/hedges.js'
import {brick,stone} from '../../colleges/norhamSite.js'
import {stHughs} from '../../colleges/stHughs.js'
import {ladyMargaret} from '../../colleges/ladyMargaret.js'

export function norham(s){
  stHughs(s)
  ladyMargaret(s)
  const garden=placed(s,578.82,-1085.29,yaw,0)
  function hedge(x,z,w,d){
    const u=w>d?w/2:0,v=w>d?0:d/2
    gardenHedge([garden.point(x-u,z-v),garden.point(x+u,z+v)],1.105,.9*Math.min(w,d))
    garden.obstacle(x,z,w,d)
  }
  for(const x of [-141,-91,-46])hedge(x,13.5,.71,45)
  for(const [x,X] of [[-141,-126],[-122,-91],[-39,-18],[-14,33],[39,45],[49,70]])hedge((x+X)/2,-9,X-x,.58)
  for(const x of [-126,-122,-18,-14,45,49]){
    garden.box(x,.75,-9,.59,2.04,.59,brick)
    garden.box(x,1.81,-9,.77,.19,.77,stone)
    garden.ball(x,2.08,-9,.23,.23,.23,stone)
  }
  for(const [x,z,h] of [[-138,-7,12],[-129,-7,7],[-95,2,11],[-137,19,13],[-96,29,9],[-39,17,9],[-11,30,12],[19,21,8],[68,27,13],[36,-9,8]])tree(s,...point(x,z),h)
}
