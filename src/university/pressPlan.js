// OS Jericho inset, gate and pool on one axis. The lawn is offset.
export const pressGate=[-158,-434],pressTurn=.734
const c=Math.cos(pressTurn),s=Math.sin(pressTurn)
export const pressPoint=(x,z)=>[pressGate[0]+c*x+s*z,pressGate[1]-s*x+c*z]

// EA DTM in the pool is at most -2.9375 m. Leave a hand's breadth
// between water and coping all the way round, including the lower west.
const x=-39,r=6.577
export const pressPool={x,r,level:-2.756,bank:Array.from({length:144},(_,i)=>{
  const a=i*Math.PI/72
  return pressPoint(x+(r+.009)*Math.sin(a),(r+.009)*Math.cos(a))
})}
