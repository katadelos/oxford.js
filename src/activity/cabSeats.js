import {Matrix4} from 'three'
import {seatHeight} from './people/rig.js'

// Cart coordinates run along +X. The character rig faces +Z. Each
// transform locates the character on the corresponding seat cushion.
function perch(x,top,z){
  return new Matrix4().makeRotationY(Math.PI/2).setPosition(x,top-seatHeight,z)
}
const carrierSeat=perch(.878,1.5255,0),boxSeat=perch(1.1,1.433,.25)
export const cabTypes={
  hansom:{driver:perch(-1.123,2.1055,0),seat:[0,1.94,-.27],name:'Hansom',look:0,covered:true},
  victoria:{driver:boxSeat,seat:[-.263,1.953,-.32],name:'Victoria',look:-.52,rear:-.51},
  brougham:{driver:boxSeat,seat:[-.263,1.953,-.32],name:'Brougham',look:-.52,covered:true,rear:-.61},
  landau:{driver:boxSeat,seat:[-.77,1.953,-.27],name:'Landau',look:-.52,pair:true,rear:-.68},
  wagonette:{driver:boxSeat,seat:[-.54,2.015,-.404],name:'Wagonette',look:1.21,pair:true,rear:-.48,facing:-Math.PI/2}
}

export const isPair=kind=>!!cabTypes[kind]?.pair
export const rearAxle=kind=>cabTypes[kind]?.rear??0

export function driverSeat(kind){
  return kind?cabTypes[kind].driver:carrierSeat
}

// A four-wheeler's front axle can be on a different crossfall from the
// rear pair. Both renderers sample exactly the same tyre contacts.
export function carriagePose(picture,elevation){
  const {rear,horse,u,v}=picture.body
  // The route datum stays put when a longer body puts its back wheels
  // further aft. Pitch through the tyre contacts and the team centre.
  const axle=rearAxle(picture.kind),a=rear.x+u*axle,b=rear.z+v*axle
  const l=elevation(a+v*.85,b-u*.85),r=elevation(a-v*.85,b+u*.85)
  picture.rearY=(l+r)/2
  picture.h=elevation(horse.x,horse.z)
  picture.y=picture.rearY-axle*(picture.h-picture.rearY)/(2.91-axle)
  picture.roll=Math.atan2(l-r,1.7)
  if(axle){
    const x=rear.x+1.38*u,z=rear.z+1.38*v
    const left=elevation(x+v*.85,z-u*.85),right=elevation(x-v*.85,z+u*.85)
    picture.frontY=(left+right)/2
    picture.frontRoll=Math.atan2(left-right,1.7)
  }
}
