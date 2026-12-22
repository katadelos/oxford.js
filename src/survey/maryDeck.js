import {world} from './southRoads.js'
import {heightAt} from '../landscape/terrain.js'

export const marySite={a:607,b:220.5,bearing:-.218}
const {a,b,bearing}=marySite,c=Math.cos(bearing),s=Math.sin(bearing),origin=world(a,b)
export const porchFloor={centre:-19.7125,front:24.9,back:22.21,width:5.46,height:.227}
export const towerSteps={front:3.56,tread:.425,count:7,rise:.148,base:.028,width:8.41,lower:4.83}

export function maryDeck(A,B){
  const x=(A-a)*c+(B-b)*s,z=(B-b)*c-(A-a)*s,p=porchFloor,t=towerSteps
  if(z>=p.back&&z<=p.front&&Math.abs(x-p.centre)<=p.width/2)return heightAt(...origin)+p.height
  const d=-z-4.16
  if(d<0||d>t.front)return null
  const n=Math.min(t.count,1+Math.floor((t.front-d)/t.tread))
  if(Math.abs(x)>(n<=2?t.lower:t.width)/2)return null
  return heightAt(...origin)+t.base+t.rise*n
}
