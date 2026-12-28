// Great Quadrangle. OS 33.15.22 / 39.3.2, the 25-inch cross and circuit,
// and EA DTM 60.7 m lawn, 61.45 m terrace. The piers stop at the plinth.
// Dearmer (1899), pp. 44–47, and Jackson's Oxford Journal, 11 Oct 1890, 6a.
export const step=.18, walk=4*step+.065, edge=36.8, gate=2.75
export const tomAngle=.092
const c=Math.cos(tomAngle),t=Math.sin(tomAngle)

// Set the carriage entrance on the same centre as the two orders of
// the 5.30 m vault. Stop the setts on the gravel between the side steps.
const gatePoint=x=>[464+c*x+t*gate,508-t*x+c*gate]
export const tomPassage=[[gatePoint(-64.5),gatePoint(-38)],5.3,'passage']

// Measure the walk from the same edges as the masonry. Steps down at
// the west gate, at the lawn crossings and in the covered passages.
export function tomHeight(a,b){
  const x=c*(a-464)-t*(b-508),z=t*(a-464)+c*(b-508)
  if(x< -41.5||x>53.5||z< -52||z>42)return 0
  if(z< -41)return x>34?Math.max(0,walk-(-41-z)*.11):0
  // The east steps end beside the north mouth of Bodley Tower.
  // Ease off the last tread as the walk turns into the level vault.
  if(x>42.5)return Math.max(0,walk-(x-42.5)*.11)*Math.min(1,(42-z)/1.2)
  if(x< -edge+3*.41&&Math.abs(z-gate)<4.8)
    return .065+step*Math.max(0,Math.ceil((Math.abs(z-gate)-4.8)/.41+3))
  const r=Math.max(Math.abs(x),Math.abs(z))
  if(r>=edge)return walk
  return r<edge-3*.41?0:.065+Math.max(0,Math.ceil((r-edge)/.41+3))*step
}
