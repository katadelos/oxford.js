import {gothicOrder} from '../architecture/gothic/orders.js'
import {keblePusey} from './keblePusey.js'
import {kebleHouse} from './kebleLodgings.js'
import {kebleHall} from './kebleHall.js'
import {kebleParks} from './kebleParks.js'
import {kebleNorth,kebleWest} from './kebleLiddon.js'
import {bed,path,parcel,lawn} from '../landscape/cover.js'
import {ivy} from '../landscape/shoots.js'
import {standard} from '../landscape/trees.js'
import {kebleLawn} from './kebleLawn.js'
import {kebleChapel} from './kebleChapel.js'
import {red,stone,buff,face} from './kebleDetail.js'

const R=Math.PI/2

// 1908. OS XXXIII.15.7/12 (1876) for the early quadrangle, later
// north inset for the hall, Pusey and grounds. Keep the survey frame
// and EA ground levels independent of the rigid masonry datums.
export function keble(s){
  const ground=face(s,367,-455,.31)
  const datum=(x,z)=>face(s.level(...ground.point(x,z)),367,-455,.31)
  let p=datum(0,0)
  kebleParks(p)
  ivy(face(p,-5.1,-32.9,-R),[
    [-15.4,2.43,.06,.43,2.4],[-5.9,3.41,.07,.4,3.42],
    [1.8,3.92,.051,.33,3.88],[21.3,3.35,.06,.52,3.41]
  ])

  p=datum(-36,-61)
  kebleChapel(p)
  const order=gothicOrder(p,{stone,trim:buff,style:'decorated'})
  kebleNorth(p,order)
  p=datum(-57,11)
  kebleWest(p,order)
  ivy(face(p,-70,-21.445,R),[
    [-14.96,3.46,.058,.37,3.47],[-4.38,3.87,.04,.36,3.78],
    [7.25,3.82,.06,.45,3.81],[17.32,2.91,.06,.36,2.95]
  ])
  kebleHall(p)
  keblePusey(p,order)
  order.finish()
  kebleHouse(datum(-7,90))

  for(const points of [
    [[4,56.7],[4,86.25]],[[4,86.25],[-33,86.25],[-33,82]],
    [[-77,-75.4],[-131,-75],[-133,-28],[-107,6],[-80,-.4]],
    [[-107,6],[-92,29],[-59,22],[-59,17.35]], [[-47,29.7],[-47,22.94]]
  ]){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i],a=(x+X)/2,d=(z+Z)/2
      const l=Math.hypot(X-x,Z-z),r=Math.atan2(z-Z,X-x)
      ground.box(a,1.16,d,l+.12,3.07,.49,red,r)
      ground.box(a,2.64,d,l+.23,.26,.65,stone,r)
      ground.obstacle(a,d,l,.49,r)
    }
  }

  // Gardens and Grounds, Keble archives. The two surviving orchard
  // trees and pre-1920s climbers are attested, their stations inferred.
  const plan=points=>points.map(([x,z])=>ground.point(x,z))
  bed(ground,-21.47,51,29,57)
  standard(s,...ground.point(-21,31),5.3,'orchard')
  standard(s,...ground.point(-17,66),4.8,'orchard')
  path(plan([[6,0],[-10,0],[-10,47],[-30,58],[-33,47],[-33,30],[-27,24],[-10,24]]),3.75)
  path(plan([[-10,47],[-10,80],[-15,83],[-29,83],[-30,58]]),2.39)
  path(plan([[-33,26],[-45,26]]),2.36)
  path(plan([[-49,26],[-53,21],[-70,21]]),2.36)
  const garden=[[-84,-2],[-104,2],[-109,1],[-116,-7],[-126,-21],[-130,-30],[-130,-60],[-128,-62.445],[-84,-62.445]]
  parcel(plan(garden),lawn)
  path(plan([...garden,garden[0]]),2.38)
  path(plan([[-84,-62.445],[-64,-62.445]]),1.91)
  kebleLawn(s)
}
