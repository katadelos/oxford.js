import {marketGrid,aisles} from '../../survey/marketSurvey.js'
import {world} from '../../survey/southRoads.js'
import {stairEntry,stairDoor} from './marketPlan.js'

export const threshold=world(...marketGrid(...stairEntry))
export const outside=world(...marketGrid(aisles[1],stairDoor))
export const floor=-1.4,run=.3,steps=11,depth=2.25
export const chairs=[[-1.57,.43,.86],[1.63,-.33,-.94]]

export function clearCellar(x,z){
  if(z>depth-.2)return x>.6&&x<1.86&&z<6.94
  return Math.abs(x)<2.42&&z>-2.03&&!(Math.abs(x)<1.22&&z<-.62)
    &&chairs.every(([u,v])=>Math.hypot(x-u,z-v)>.68)
}

export function cellarStair(top){
  const rise=(top-floor)/steps
  const level=z=>floor+rise*Math.max(0,Math.min(steps,(z-depth)/run))
  return {rise,level}
}
