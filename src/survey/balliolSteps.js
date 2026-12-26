import {stairApproach} from '../architecture/circulation/approach.js'
import {world} from './southRoads.js'
import {heightAt} from '../landscape/terrain.js'

export const hallStair=stairApproach({width:3.78,rise:1.416,count:8,tread:.312,front:3.71})
export const doorX=-20.555,hallFront=-119.31
export const hallFoot=[doorX,hallFront+hallStair.front]
const c=Math.cos(.216),s=Math.sin(.216)
const [x,z]=hallFoot,origin=world(364+x*c+z*s,46-x*s+z*c)
export function balliolFloor(a,b){
  const x=(a-364)*c-(b-46)*s-doorX,z=(b-46)*c+(a-364)*s-hallFront
  const y=hallStair.floor(x,z)
  return y===null?null:heightAt(...origin)+y
}
