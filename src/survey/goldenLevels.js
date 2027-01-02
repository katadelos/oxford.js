// Golden Cross Hotel. Only the gallery crosses the stable passage.
// Leave its full width at grade to the yard, including the wheel tracks.
import {crossPoint,crossLocal,eastLevel,westFace,gardenFace,eastFoot} from './goldenCross.js'
import {inNorth,northLevel,hotelFloor} from './goldenNorth.js'
import {inSouth,southLevel} from './goldenSouth.js'

export {crossPoint,hotelFloor}
function overDrive(x,z){
  return x>=31.5&&x<35&&z>=-11.25&&z<=-5.14
}
export function hotelInside(a,b,upper=false){
  const [x,z]=crossLocal(a,b)
  return inNorth(x,z)||inSouth(x,z)||upper&&overDrive(x,z)||
    x<=gardenFace(z)&&z>=-11.25&&z<=eastFoot&&x>=westFace(z)
}
export function hotelLevel(a,b,y){
  const [x,z]=crossLocal(a,b)
  if(overDrive(x,z)&&y<.49)return
  const level=x>=31.5?eastLevel(x,z,y):z<0?northLevel(x,z,y):southLevel(x,z,y)
  return level===undefined?hotelFloor:level
}

export const hotelCourts=[
  [[0,-1.55],[9.1,-1.55],[9.1,-5.6],[19.598,-5.6],[19.598,-4.3],[31.5,-4.3],
    [31.5,-11.25],[35,-11.25],[35,-5.14],[35.64,3.43],[31.5,3.43],[31.5,2.51],
    [14.1,2.51],[14.1,1.55],[0,1.55]],
  [[21.05,-15.84],[51.5,-15.84],[52.2,-10.12],[44.34,-10.12],[44.45,-11.25],[21.05,-11.25]],
  [[14.1,6.8],[31.5,6.8],[31.5,6.67],[35.64,6.67],[35.64,3.91],[42.98,3.91],[41.65,10.568],[33.15,10.55],[33.15,13.14],[32.36,13.14],[32.36,10.18],[14.1,10.19]]
].map(outline=>outline.map(([x,z])=>crossPoint(x,z)))
