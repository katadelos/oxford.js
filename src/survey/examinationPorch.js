import {stairApproach} from '../architecture/circulation/approach.js'
import {levels} from '../university/schoolsLevels.js'
import {world} from './southRoads.js'
import {heightAt} from '../landscape/terrain.js'

// The collision mask, stair nosings and walk surface use the High range
// datum, including when the packaged city is loaded without its builders.
export const highFrom=[882.34,266.23],highTo=[845.89,259.94]
const a=(highFrom[0]+highTo[0])/2,b=(highFrom[1]+highTo[1])/2
const bearing=Math.atan2(highTo[1]-highFrom[1],highTo[0]-highFrom[0])
const c=Math.cos(bearing),s=Math.sin(bearing),origin=world(a,b)
export const approach=stairApproach({width:5.74,rise:levels.landing,count:3,tread:.252,front:2.476})
export function examinationDeck(A,B){
  if(Math.abs(A-a)>3.5||Math.abs(B-b)>3.1)return null
  const x=(A-a)*c+(B-b)*s,z=(B-b)*c-(A-a)*s
  const y=approach.floor(x,z)
  return y===null?null:heightAt(...origin)+y
}
