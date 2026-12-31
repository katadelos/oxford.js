import {surveyPoint} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'

// Left of the covered drive looking into the hotel from Cornmarket.
const half=Math.hypot(7.2,19.9)/2,c=3.6/half,s=9.95/half
const centre=world(318.4,252.55)
export const floor=.148,drive=4.83,span=3.05,edge=drive-span/2,door=3.47,back=5.758
const level=()=>surveyPoint(...centre)[2]+floor
export const receptionThreshold={kind:'cornmarket/8-10/reception/door',width:1.363,height:2.22,
  at:[318.4+c*edge+s*door,252.55+s*edge-c*door],normal:[c,s],level}

export function roebuckFloor(a,b){
  const e=a-318.4,n=b-252.55,x=c*e+s*n,d=s*e-c*n
  if(x>=-half&&x<=edge&&d>=0&&d<=back)return level()
}
