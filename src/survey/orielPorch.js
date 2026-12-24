import {stairApproach} from '../architecture/circulation/approach.js'
import {world} from './southRoads.js'
import {heightAt} from '../landscape/terrain.js'

// Datum and centreline shared with the hall, even in the packaged viewer.
export const hallFrom=[635.37,361.7977],hallTo=[635.85,403.5377],porchX=3.57
export const orielApproach=stairApproach({width:5.74,rise:1.176,count:7,tread:.30,front:4.79})
const a=(hallFrom[0]+hallTo[0])/2,b=(hallFrom[1]+hallTo[1])/2,origin=world(a,b)
const bearing=Math.atan2(hallTo[1]-hallFrom[1],hallTo[0]-hallFrom[0])
const c=Math.cos(bearing),s=Math.sin(bearing)
export function orielFloor(A,B){
  const x=(A-a)*c+(B-b)*s-porchX,z=(B-b)*c-(A-a)*s
  const y=orielApproach.floor(x,z)
  return y===null?null:heightAt(...origin)+y
}
