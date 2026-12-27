import {surveyed} from './coverage.js'
import {crossesWater} from './crossings.js'
import {walkingLevel} from './levels.js'
import {clearSouth} from './southGround.js'
import {nearMill,millClear} from './millLevels.js'
import {inValleyWater} from '../water/valley.js'
import {grid} from './southRoads.js'
import {freeYards} from '../world/obstacles.js'

export {walkingLevel}

// Route compilation and live footsteps must agree at thresholds and on decks.
export function walkingGround(s,{inPlot,pavement},sites){
  function streetClear(x,z){
    const [a,b]=grid(x,z)
    if(nearMill(x,z)){
      const hall=millClear(a,b)
      if(hall!==undefined)return hall
    }
    if(!surveyed(a,b,x,z))return false
    if(inValleyWater(a,b)&&!crossesWater(a,b))return false
    return !inPlot(a,b)&&freeYards(a,b)&&clearSouth(a,b)&&sites(a,b)&&s.free(x,z)
  }
  return {streetClear,elevation:walkingLevel(pavement),blocks:s.blocks}
}
