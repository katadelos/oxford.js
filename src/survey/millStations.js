import {millDoors} from './witneyMill.js'

// Early and Taunt, 1898: POX0117015 feeding the carder, POX0441110
// watching the spindle rail, POX0122128 loom attendants, POX0117036
// dipping and POX0117049 finishing. These are operating positions,
// not a census of workers. X/Z from the machine centre before yaw.
// Keep hands on the accessible cloth, outside the drive wheels.
const station=(width,x,z)=>({width,depth:2.56,worker:[x,z]})
export const blanketStations={
  fleece:station(3.12,0,.651),
  carding:station(8.44,2.05,1.634),
  spinning:station(9.84,.68,1.44),
  winding:station(9.84,-2.23,1.32),
  weaving:station(8.44,1.98,1.521),
  fulling:station(3.12,0,1.442),
  drying:station(3.12,.55,.426),
  raising:station(8.44,-1.98,1.49),
  shearing:station(9.84,2.29,1.49),
  inspection:station(9.84,1.225,1.374),
  folding:station(8.44,.122,1.541),
  baling:station(3.12,-.37,1.498),
  scouring:station(3.12,0,1.44),
  dyeing:station(3.12,0,1.464),
  boiler:station(5,-1.033,1.65),
  engine:station(5,-1.38,1.517),
  office:station(5,0,1.327),
  stock:station(5,1.129,1.18)
}

export function millWorker({id,x,z,yaw=0,attended=true,worker}){
  if(!attended)return null
  const [a,b]=worker??blanketStations[id].worker,c=Math.cos(yaw),s=Math.sin(yaw)
  return [x+c*a+s*b,z-s*a+c*b]
}

export const receivingBench={x:1.36,z:-2.75,width:1.19,depth:.87}
export const pressRollers={x:millDoors[2].x+1.49,z:-4.4,width:1.68,depth:1.01}
