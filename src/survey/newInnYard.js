// South range of Taylor's yard. u runs east along the thresholds,
// f north into the court. The middle box is the origin.
export const stallPitch=4.47
export const stableWidth=Math.hypot(31.96,5.86)
export const stableYaw=Math.atan2(-5.86,-31.96)
export const tieRing={u:.65,f:-3.39,y:1.04}
const east=31.96/stableWidth,north=5.86/stableWidth
export function yardPoint(u,f){
  return [320.65+east*u-north*f,413.81-north*u-east*f]
}

// Illustrative allocation of Taylor's seven boxes. Three horses draw
// the station hansoms, their reliefs and the spare stand at the rings.
export const stableRoster=[4,2,0,6,3,1,2].map((coat,id)=>{
  const u=(id-3)*stallPitch
  return {id,coat,phase:id*.173,u,point:yardPoint(u,-2.4),ring:yardPoint(u+tieRing.u,tieRing.f)}
})
export const stationMount=index=>stableRoster[index*2]
export const looseMounts=stableRoster.filter(({id})=>id%2||id===6)
