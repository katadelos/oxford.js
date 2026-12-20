import {parcel,gravel} from '../../landscape/cover.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {masonry} from '../../architecture/materials.js'
import {run,face,door,opening,arch,stack,trim,pi,sides,slate,iron,pane} from '../../architecture/range.js'
import {shell,gable,outbuilding,boundary,brick,red,green} from '../east/oldHeadingtonFabric.js'
import {abBath,abBathViews} from './abBath.js'
import {abPark,abParkViews} from './abPark.js'
import {abOck,abOckViews} from './abOck.js'
import {abTerraces} from './abTerraces.js'
import {abSpring} from './abSpring.js'
import {abShippon,abShipponViews} from './abShippon.js'

export const abWestViews=[
  ...abOckViews,...abBathViews,...abParkViews,...abShipponViews,
  ['Spring Road Cemetery',-2227,9218,277,7],
  ['Spring Grove Works',-2325,9305,292,5],
  ['Ock Mill',-2431,9489,134,7],
  ['Abingdon Isolation Hospital',-2586,9535,348,5],
  ['Edward Street, Abingdon',-2132,9471,84,4],
  ['Spring Road',-2165,9443,7,5],
  ['Bostock Avenue',-1928,9425,80,3],
  ['Carswell Council School',-1845,9410,139,12],
  ['Conduit Road Infants',-1718,9412,300,7]
]

// Carswell School, History (Pevsner), and AAAHS, Carswell, The Council
// School. OS Berkshire 25-inch Abingdon c.1910. EA 1 m ridge groups.
// The 1902 Stevenson & Redfern school is behind the 1865 infants’ rooms.
// The lantern frame, fenestration and diaper patterns are interpretations.
function schools(){
  parcel([[-1875,9424],[-1790,9411],[-1760,9399],[-1730,9393],[-1717,9449],[-1868,9463]],gravel)
  boundary([[-1869,9457],[-1875,9424],[-1866,9423]],.58,true)
  boundary([[-1862,9422],[-1791,9411],[-1760,9398],[-1756,9397]],.58,true)
  boundary([[-1752,9396],[-1731,9393],[-1720,9417]],.58,true)
  boundary([[-1719,9421],[-1714,9448],[-1812,9460]],1.67)
  // South-facing classrooms, with a dark brick tree in each gable.
  for(const [a,b,A,B,n] of [[-1858,9437.7,-1839,9434.7,4],[-1825.5,9432.6,-1806.1,9429.6,4],
    [-1794.6,9430.9,-1772.9,9427.5,5]]){
    const f=run(a,b,A,B),d=n===5?13.4:11.15,h=n===5?4.39:5.02
    const rear=shell(f,d,h,n===5?3.31:4,brick,slate)
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*f.w/n
      opening(rear,x,2.63,2.65,2.69,4,3)
      if(j===n-1&&a!==-1858||j===0&&a===-1858)door(f,x,1.48,2.63,green)
      else opening(f,x,2.62,2.72,2.67,4,3)
    }
    const wing=face(f,a===-1858?-6.1:6,2.73)
    masonry(wing,0,h/2-.45,-1.37,6.43,h+.9,2.76,brick,0,'brick')
    wing.block(0,-1.37,6.43,2.74)
    gable(wing,0,6.5,h,3.28,brick,7.6)
    opening(wing,0,2.52,4.27,2.7,6,3)
    wing.box(0,h+.87,.159,.19,2.54,.13,'#53352e')
    for(const k of sides)for(let j=0;j<3;j++)
      wing.beam(0,h-.25+j*.52,.16,k*(1.4-.31*j),h+.46+j*.52,.16,.19,'#53352e')
    stack(f,-2.63,h+3.08,-d/2,3,red)
  }
  // Transverse hall with a Venetian window under the glazed roof lantern.
  const hall=run(-1839.1,9435,-1825.5,9432.9)
  masonry(hall,0,2.31,-6.05,13.76,6.66,16.5,red,0,'brick')
  hall.block(0,-6.05,13.76,16.5)
  gable(face(hall,0,2.2),0,13.76,5.64,4.17,red,16.55)
  for(const f of [face(hall,0,2.2),face(hall,0,-14.3,pi)]){
    opening(f,0,3.01,3.45,3.56,5,3)
    for(const k of sides)opening(f,k*3.06,3.01,1.78,3.56,3,3)
    for(let j=0;j<15;j++){
      const t=j/15
      f.box(0,4.82+t*1.7,.052,3.41*Math.sqrt(1-t*t),.13,.066,pane)
    }
    arch(f,0,4.81,1.76,1.78,.155,.21)
    for(let i=1;i<8;i++)f.beam(0,4.83,.128,1.72*Math.cos(i*pi/8),4.83+1.69*Math.sin(i*pi/8),.128,.08,trim)
  }
  hall.box(0,9.97,-6,2.58,1.91,5.3,iron)
  for(const k of sides)opening(face(hall,k*1.29,-6,k*pi/2),0,10.19,4.94,1.1,7,1)
  hall.box(0,10.99,-6,2.93,.16,5.64,slate)
  for(const k of sides)hall.box(k*.72,11.41,-6,1.75,.15,5.54,slate,0,-k*.51)
  // Dolby & Spencer’s Conduit Road range, pointed windows and cross wing.
  const infant=run(-1749,9410.5,-1738.49,9408.03)
  const front=shell(infant,6.28,4.17,3.17,brick,slate)
  for(const x of [-3.42,0,3.42])lancet(front,x,.99,2.42,3.08,3,.94)
  const wing=run(-1730,9413.2,-1733.2,9399.6)
  shell(wing,6.93,4.29,3.26,red,slate)
  door(wing,3.84,1.23,2.31,green)
  for(const x of [-4.65,-1.48,1.58])lancet(wing,x,1,1.93,3.1,2,.9)
  lancet(face(wing,-wing.w/2,-3.46,-pi/2),0,1.22,3.18,4.58,3,1.45)
  const annex=run(-1722.3,9436.7,-1725.4,9422)
  shell(annex,8.02,3.91,2.48,brick,slate)
  for(const x of [-5,-1.68,1.68,5])opening(annex,x,2.17,2.17,2.15,3,2)
  outbuilding(-1734,9447,-1754.5,9450,3.22,2.6,1,red)
  outbuilding(-1782,9455,-1793,9456.4,3.48,2.5,1.18,brick)
}

export function abWest(s){
  abOck(s)
  abBath(s)
  abPark(s)
  abTerraces(s)
  abSpring(s)
  abShippon(s)
  schools()
}
