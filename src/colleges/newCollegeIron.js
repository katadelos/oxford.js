import {iron} from '../architecture/range.js'

// Inferred gas lanterns under the vaults. Keep suspension, hood and
// finial with the glowing glass at the same level of detail.
export function pendant(s,x,head,z){
  const frame={ornament:iron}
  s.cyl(x,head-.18,z,.043,.043,.41,frame,8)
  s.cyl(x,head-.43,z,.082,.268,.143,frame,6)
  s.cyl(x,head-.67,z,.205,.146,.373,{gas:'#ffdf9b'},6)
  s.cyl(x,head-.88,z,.168,.103,.082,frame,6)
}
