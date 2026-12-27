import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

const throat=[9149,17039],fork=[9164,17019],stop=[9224,16933]
function rail(point){
  const [a,b]=point
  return heightAt(...world(a,b))+.14
}
const length=Math.hypot(stop[0]-fork[0],stop[1]-fork[1])
const c=(stop[0]-fork[0])/length,s=(stop[1]-fork[1])/length
const platformHeight=()=>rail(stop)+1.02
export function stationDeck(a,b){
  if(a<9170||a>9230||b<16933||b>17010)return null
  const x=(a-stop[0])*c+(b-stop[1])*s+5,z=(b-stop[1])*c-(a-stop[0])*s
  if(x< -70||x>0||z<1.68||z>7.33)return null
  const h=platformHeight()
  return x< -59?h+(h-rail(ramp)+.14)*(x+59)/11:h
}
const ramp=[stop[0]-75*c-4.5*s,stop[1]-75*s+4.5*c]

export {throat,fork,stop,rail,platformHeight,ramp}
