import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {point,yaw,brick,stone} from '../../colleges/norhamSite.js'
import {stHughs} from '../../colleges/stHughs.js'
import {ladyMargaret} from '../../colleges/ladyMargaret.js'

export const norhamViews=[
  ['St Hugh’s Hall',...point(-120,-22),143,1.7,15],
  ['St Hugh’s garden',...point(-112,30),332,1.7,10],
  ['Lady Margaret Hall',...point(-22,-30),145,1.7,15],
  ['Old Hall',...point(54,-27),144,1.7,12],
  ['Wordsworth from the garden',...point(-11,32),312,1.7,10],
  ['Norham Gardens from above',...point(-38,164),323,135,-39]
]
export const norhamRoads=[
  [[point(-43,-20),[566,-1026]],1.9,false],
  [[point(-2,-1.18),point(40,-1.4)],3,false],
  [[point(-123.8,-20),point(-123.8,-4)],2.2,false],
  [[point(-15.86,-20),point(-15.86,-7)],2.5,false],
  [[point(32,-23),point(47.26,-15),point(47.26,-6)],2.4,false]
]

export function norham(s){
  stHughs(s)
  ladyMargaret(s)
  const garden=placed(s,578.82,-1085.29,yaw,0)
  function hedge(x,z,w,d){
    garden.box(x,.42,z,w,1.37,d,'#505732')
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
