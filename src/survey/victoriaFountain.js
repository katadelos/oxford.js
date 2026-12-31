// SP 52257 05998. The open bay axes lie halfway between the troughs.
// Distances to the *flats*, shared by the step nosings and walking level.
export const fountain={east:1257.18,south:502.18,bearing:2.332,
  steps:[[2.605,.139],[2.302,.285]]}

export function fountainRise(a,b){
  const {east,south,bearing,steps}=fountain
  const c=Math.cos(bearing),s=Math.sin(bearing)
  const x=Math.abs(c*(a-east)+s*(b-south)),z=Math.abs(c*(b-south)-s*(a-east))
  const d=Math.max(x,z,(x+z)*Math.SQRT1_2)
  for(let i=steps.length-1;i>=0;i--)if(d<=steps[i][0])return steps[i][1]
}
