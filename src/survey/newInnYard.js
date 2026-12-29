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
