import {grid,C,S} from '../src/survey/southRoads.js'

export function mm(value){
  if(!Number.isFinite(value))throw Error('Non-finite survey measurement')
  return Math.round(value*1000)
}
export function survey(x,z){
  const [a,b]=grid(x,z)
  return [mm(a),mm(b)]
}
export function axis(x,z){
  return [Math.round((C*x+S*z)*1e6),Math.round((C*z-S*x)*1e6)]
}
