import {isis,wolvercot,along} from './lockSites.js'
import {northLocks} from './northCanal.js'

export const locks=[...northLocks,wolvercot,isis]
// Look obliquely along each chamber from the towpath side. At the
// railway stop lock look under the girders from the open river end.
export function lockView(lock){
  const [x,z]=lock.number==='44A'?[30,8]:[22,15]
  const heading=(lock.angle-Math.atan2(x,z))*180/Math.PI
  return [lock.name,...along(lock,x,z),heading,-23,13.3]
}
