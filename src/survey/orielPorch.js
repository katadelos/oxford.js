import {stairApproach} from '../architecture/circulation/approach.js'
import {world} from './southRoads.js'
import {heightAt} from '../landscape/terrain.js'

// Datum and centreline shared with the hall, even in the packaged viewer.
export const hallFrom=[635.37,361.7977],hallTo=[635.85,403.5377],porchX=3.57
export const orielApproach=stairApproach({width:5.74,rise:1.176,count:7,tread:.30,front:4.79})
// The passage crosses the Hall at porch level. Its outside flight
// descends north along the east wall (OS XXXIII.15.23, 1876).
export const hallDepth=10.04
export const orielYardStair=stairApproach({width:1.45,rise:orielApproach.rise,count:9,tread:.296,front:4.372})
const a=(hallFrom[0]+hallTo[0])/2,b=(hallFrom[1]+hallTo[1])/2,origin=world(a,b)
const bearing=Math.atan2(hallTo[1]-hallFrom[1],hallTo[0]-hallFrom[0])
const c=Math.cos(bearing),s=Math.sin(bearing)
const u=porchX+orielYardStair.landing/2-orielYardStair.front,v=hallDepth+orielYardStair.width/2
const foot=world(a+u*c+v*s,b+u*s-v*c)
export const yardBase=()=>heightAt(...foot)-heightAt(...origin)
export function orielFloor(A,B){
  const x=(A-a)*c+(B-b)*s-porchX,z=(B-b)*c-(A-a)*s
  const y=orielApproach.floor(x,z)
  return y===null?null:heightAt(...origin)+y
}
export function orielYardFloor(A,B){
  const north=porchX-(A-a)*c-(B-b)*s
  const out=(A-a)*s-(B-b)*c-hallDepth
  const y=orielYardStair.floor(orielYardStair.width/2-out,north+orielYardStair.landing/2)
  return y===null?null:heightAt(...origin)+y+yardBase()*(1-y/orielYardStair.rise)
}
