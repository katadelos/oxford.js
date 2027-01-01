// Round the change of grade at both bearings. Unlike a full cubic
// ease, the constant gradient between the two vertical curves still
// occupies most of the run, even on a short approach.
export function rampFraction(t,blend=.16){
  if(t<=0)return 0
  if(t>=1)return 1
  const bend=2*blend*(1-blend)
  if(t<blend)return t*t/bend
  if(t>1-blend)return 1-(1-t)*(1-t)/bend
  return (t-blend/2)/(1-blend)
}
