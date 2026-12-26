import {marstonRoad,ferry,edgeway,william,millWalk,millLane,southernLanes} from './newMarston.js'
import {oxfordRoad,church,oldLanes} from './oldMarston.js'
import {profiledStreet} from './streetProfile.js'

// Stop the paved walking routes at the last raised flag on each side
// of the settlements. Keep the lengths beyond those points as lanes.
const lanes=[]
function village([line,width,stone,sections]){
  const walk=p=>p.left||p.right
  const start=Math.max(0,sections.findIndex(walk)-1)
  const end=Math.min(line.length,sections.findLastIndex(walk)+2)
  if(start)lanes.push([line.slice(0,start+1),width,stone,sections.slice(0,start+1)])
  if(end<line.length)lanes.push([line.slice(end-1),width,stone,sections.slice(end-1)])
  return [line.slice(start,end),width,stone,sections.slice(start,end)]
}
export const marstonWalks=[marstonRoad,oxfordRoad,church,ferry,edgeway,william].map(village)
export const marstonLink=[
  // NLS 25-inch east and Headington plates. Keep the northern kerb
  // past the brewery. Infer the older south edge at the later junction.
  profiledStreet([
    [1564.8,467.5,7.9,2.5,1.7],[1578.5,462.6,8,2.6,1.75],
    [1599,456,9.4,2.7,2.7],[1612,449.5,9.6,2.8,2.8],
    [1634,438,10.3,3,2.5],[1652.1,427.2,10.5,3.1,2.6],
    [1671,414.2,10.9,2.7,2.7],[1684.4,402,11.4,2.8,2.9],
    [1694,389,11.3,2.7,2.6],[1706.4,372,10.5,2.4,2.2],
    [1725,351,10,2.7,2.3],[1743,328,9.8,2.5,2.2],
    [1757,306,9,2.3,2.1],[1755,297,6.7,1.7,1.7]
  ],true),
  [[[1755,297],[1761,269],[1778,232],[1798,191],[1814,150]],6.7,false]
]
export {millWalk}
export const marstonRoads=[
  millLane,
  ...marstonWalks,...lanes,...oldLanes,
  ...southernLanes
]
