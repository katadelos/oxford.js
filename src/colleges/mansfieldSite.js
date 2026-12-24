import {site} from '../core/site.js'

// College grid aligned with the long north range on the OS 25-inch plan.
const yaw=.392,c=Math.cos(yaw),t=Math.sin(yaw)
export const at=(x,z)=>[654+c*x+t*z,-317-t*x+c*z]
export const frame=(x,z,angle=0)=>site(0,0,...at(x,z),-yaw-angle)
