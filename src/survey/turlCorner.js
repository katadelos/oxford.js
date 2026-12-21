// OS city plate, from Walker's to Ship Street. The April 2026 Street
// View along the west pavement shows one wall line across both joins.
// Intersect it with the back of Walker's, parallel to the Broad frontage.
export const broadCorner=[404.47,76.46],shipCorner=[413.4,103.3]
export const walkersDepth=9.42
const dx=shipCorner[0]-broadCorner[0],dz=shipCorner[1]-broadCorner[1]
const length=Math.hypot(dx,dz)
function along(distance){
  return [broadCorner[0]+dx*distance/length,broadCorner[1]+dz*distance/length]
}
export const giles=[392.6,77.86]
const angle=Math.atan2(giles[1]-broadCorner[1],broadCorner[0]-giles[0])
export const walkersEnd=along(walkersDepth*length/(dx*Math.sin(angle)+dz*Math.cos(angle)))
export const sixteenEnd=along(length-7.98)
