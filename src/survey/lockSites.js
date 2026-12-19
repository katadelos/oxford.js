// Southern Oxford Canal, c.1905. Chainage runs downhill. OS 25-inch
// SP5006 (Jericho, BM 189.8) and SP4909 (Wolvercot, BM 192.9).
// Fix the pound datums to the adjoining water surfaces. The small
// difference from CanalPlan's modern lifts is spread between pounds.
export const canalLevel=-6.632,upperCanal=-5.49
export const isis={name:'Isis Lock',number:'46',a:-468.5,b:-121.05,angle:.896,high:canalLevel,low:-7.112}
export const wolvercot={name:'Wolvercot Lock',number:'45',a:-1650.45,b:-3368.85,angle:1.01,high:upperCanal,low:canalLevel}

// About 72 feet clear for a working boat, allowing for the projecting
// head sill and the sweep of the single tail gate. Recess depths inferred.
export const halfLength=12.9,halfWidth=1.12
export function along(lock,x,z=0){
  const c=Math.cos(lock.angle),s=Math.sin(lock.angle)
  return [lock.a+x*c-z*s,lock.b+x*s+z*c]
}
export const mouth=(lock,end)=>[...along(lock,end*halfLength),halfWidth*2]
