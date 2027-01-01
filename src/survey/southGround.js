import {follyFloor} from '../survey/folly.js'
import {cherwellDeck} from '../districts/east/magdalenLevels.js'
import {plainWestDeck} from '../districts/east/plainWestLevels.js'
import {onBridge} from '../survey/botanicSurvey.js'
import {inChannel} from '../water/channelLevels.js'
import {clearance,southBlocks} from '../world/obstacles.js'

const clear=clearance(southBlocks)
export function inSouth(a,b){
  return (a>=225&&a<255&&b>=495&&b<=565)||b>=340&&a>=255&&b<=1158&&a<=1085&&(b>=360||a<=684)&&(b<=1012||a>=465)
}
export function southWater(a,b){
  return inChannel(a,b)&&follyFloor(a,b)===null&&!onBridge(a,b)&&cherwellDeck(a,b)===null&&plainWestDeck(a,b)===null
}
export function clearSouth(a,b){
  return !southWater(a,b)&&clear(a,b)
}
