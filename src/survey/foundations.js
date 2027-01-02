// Register only floors which actually close the soil. Upper rooms,
// bridging ranges and unpaved parts of a yard are independent of it.
import {point,front,back} from './chequers.js'
import {storePlate,stairWell} from './chequersCellar.js'
import {crossPoint} from './goldenCross.js'
import {diningBays} from './goldenNorth.js'
import {foundation,floorPlate,rectangle} from './floorPlates.js'

// Set boards within the wall linings. The thicker brickwork at
// the club step returns under the last 230 mm of the lounge floor.
const lining=.23
export const publicRooms=floorPlate([
  rectangle(-7.7,-2.77,-lining,front(-4)-lining),
  rectangle(-15.8,-5.13,-lining,front(-10)-lining),
  rectangle(-15.8,back(-4)+lining,-lining,-5.13),
  rectangle(-15.8,back(-10)+lining,-7.7,back(-4)+lining),
  rectangle(-22.15+lining,back(-17)+lining,-15.8,front(-17)-lining)
],[stairWell])

// Pantin fig. 15. The joists of the upper rooms continue over the
// stable way. Only carry the ground cut as far as the service rooms.
export const diningFloor=floorPlate([
  rectangle(6.36,-10.96,19.4,-5.82),rectangle(6.36,-5.82,8.88,-5.36),
  rectangle(19.4,-10.96,25.7,-4.52),
  ...diningBays.flatMap(([a,b,z])=>[rectangle(a,-5.82,b,-5.6),rectangle(a+.22,-5.6,b-.22,z-.22)])
])

export const foundations=[
  foundation(point,publicRooms,storePlate),
  foundation(crossPoint,diningFloor)
]
