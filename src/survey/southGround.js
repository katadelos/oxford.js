import {follyFloor} from '../survey/folly.js'
import {cherwellDeck} from '../districts/east/magdalenLevels.js'
import {balliolFloor} from '../survey/balliolSteps.js'
import {orielFloor} from '../survey/orielPorch.js'
import {tomHeight} from './tomSurvey.js'
import {plainWestDeck} from '../districts/east/plainWestLevels.js'
import {onBridge} from '../survey/botanicSurvey.js'
import {inChannel} from '../water/channelLevels.js'
import {clearance,southBlocks} from '../world/obstacles.js'

const clear=clearance(southBlocks)
export function walkingHeight(a,b,h){
  if(a>316&&a<322&&b> -67&&b< -61)return balliolFloor(a,b)??h
  if(a>630&&a<636&&b>383&&b<390)return orielFloor(a,b)??h
  if(a>400&&a<528&&b>445&&b<559)return h+tomHeight(a,b)
  return follyFloor(a,b)??h
}
export function inSouth(a,b){
  return (a>=225&&a<255&&b>=495&&b<=565)||b>=340&&a>=255&&b<=1158&&a<=1085&&(b>=360||a<=684)&&(b<=1012||a>=465)
}
export function clearSouth(a,b){
  if(follyFloor(a,b)===null&&!onBridge(a,b)&&inChannel(a,b)&&cherwellDeck(a,b)===null&&plainWestDeck(a,b)===null)return false
  return clear(a,b)
}
