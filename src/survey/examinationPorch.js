import {world} from './southRoads.js'
import {heightAt} from '../landscape/terrain.js'

// The collision mask, stair nosings and walk surface use the High range
// datum, including when the packaged city is loaded without its builders.
export const highFrom=[882.34,266.23],highTo=[845.89,259.94]
const a=(highFrom[0]+highTo[0])/2,b=(highFrom[1]+highTo[1])/2
const bearing=Math.atan2(highTo[1]-highFrom[1],highTo[0]-highFrom[0])
const c=Math.cos(bearing),s=Math.sin(bearing),origin=world(a,b)
export const approach={width:5.74,rise:.462,count:3,tread:.252,front:2.476}
export const landing=approach.front-approach.tread*approach.count
export function examinationDeck(A,B){
  if(Math.abs(A-a)>3.5||Math.abs(B-b)>3.1)return null
  const x=(A-a)*c+(B-b)*s,z=(B-b)*c-(A-a)*s
  const {width,rise,count,tread,front}=approach
  if(Math.abs(x)>width/2||z<0||z>front)return null
  const level=Math.min(count,1+Math.floor((front-z)/tread))
  return heightAt(...origin)+level*rise/count
}
