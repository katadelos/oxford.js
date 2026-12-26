const {sin,cos,hypot,abs}=Math
export const track=z=>2.6*sin(.29*z)+.75*sin(.51*z+.6)
export const width=z=>.74+.09*sin(1.08*z)+.047*cos(3*z)
export const distance=(x,z)=>abs(x-track(z))/hypot(1,.754*cos(.29*z)+.3825*cos(.51*z+.6))
export function ground(x,z){
  const d=distance(x,z)
  const wear=Math.max(0,1-(d/width(z))**2)
  return .7+.32*sin(.26*x+.11*z)+.33*cos(.32*z)+.085*sin(x*.83+z)*cos(.79*z)
    +.024*sin(3*x-z)*cos(2*z)*(1-wear)-.068*wear**2
}
export function pathView(z,eye=1.62){
  const to=Math.max(-20,z-3.7)
  return [track(z),ground(track(z),z)+eye,z,track(to),ground(track(to),to)+eye*.83,to]
}
