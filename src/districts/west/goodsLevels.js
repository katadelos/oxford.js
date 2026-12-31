import {berth,canalLevel} from '../../water/valley.js'

// Measure the two landings across the covered arm and the stairs from
// the midpoint of the warehouse, positive along the cut and southward.
// The first storey lies above the boat, between the two lower walks.
// Reserve the eastern end of that floor for the flight to the top store.
export const goodsWidth=24.06,goodsDepth=11.65,goodsFloor=2.93
export const westFlight={x:-4.214,z:4.083,w:1.469,tread:.288,n:18,h:goodsFloor,y:0,sign:-1}
export const eastFlight={x:3.126,z:1.748,w:1.481,tread:.288,n:18,h:3,y:goodsFloor,sign:1}
const [a,b]=berth[2],[A,B]=berth[3],span=Math.hypot(A-a,B-b)
const c=(A-a)/span,t=(B-b)/span,quay=canalLevel+.54
export function goodsLevel(easting,southing){
  const x=(easting-a)*c+(southing-b)*t-goodsWidth/2,z=(southing-b)*c-(easting-a)*t
  if(x< -11.416||x>10.67||z< -3.191||z>4.924)return
  function stair(f){
    const run=(x-f.x)*f.sign
    return quay+f.y+f.h*Math.min(f.n,Math.floor(run/f.tread)+1)/f.n
  }
  if(z>3.191){
    if(x<=westFlight.x)return stair(westFlight)
    return
  }
  if(x<eastFlight.x)return quay+goodsFloor
  return z>eastFlight.z-eastFlight.w/2?stair(eastFlight):quay+goodsFloor+3
}
