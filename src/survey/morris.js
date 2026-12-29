import {world,angle} from './southRoads.js'

// OS 25-inch east. The frontage runs from no. 20 to the Holywell
// return. Only the two-storey part is symmetrical about the drive.
export const southEnd=[945.715,40.638],northEnd=[922.617,16.141]
const dx=northEnd[0]-southEnd[0],dz=northEnd[1]-southEnd[1]
export const frontage=Math.hypot(dx,dz)-4.06
export const bearing=Math.atan2(dz,dx)
export function garagePoint(x,z){
  const a=Math.cos(bearing),b=Math.sin(bearing)
  return [southEnd[0]+a*(x+frontage/2)-b*z,southEnd[1]+b*(x+frontage/2)+a*z]
}
export const garageView=['Morris Garages',...garagePoint(3.59,6.38),360+bearing*180/Math.PI-34,1.65,3]

// Queen Street. The car stands diagonally behind the west plate.
const rake=Math.atan2(-2.47,11),origin=world(253.9,346.695)
export const showroom={
  origin,floor:.293,yaw:Math.PI*.63-rake-angle,
  x:origin[0]-2.617*Math.cos(rake+angle)+1.119*Math.sin(rake+angle),
  z:origin[1]-2.617*Math.sin(rake+angle)-1.119*Math.cos(rake+angle)
}
