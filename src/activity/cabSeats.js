import {Matrix4} from 'three'
import {seatHeight} from './people/rig.js'

// Cart coordinates run along +X. The character rig faces +Z. Each
// transform locates the character on the corresponding seat cushion.
function perch(x,top,z){
  return new Matrix4().makeRotationY(Math.PI/2).setPosition(x,top-seatHeight,z)
}
const carrierSeat=perch(.878,1.5255,0),boxSeat=perch(1.1,1.433,.25)
export const cabTypes={
  hansom:{driver:perch(-1.123,2.1055,0),seat:[0,1.94,-.27],name:'Hansom'},
  victoria:{driver:boxSeat,seat:[-.12,1.97,-.32],name:'Victoria'},
  brougham:{driver:boxSeat,seat:[-.12,1.92,-.32],name:'Brougham'}
}

export function driverSeat(kind){
  return kind?cabTypes[kind].driver:carrierSeat
}
