import {gradeVale} from './districts/west/vale.js'
import {gradeRail as gradeBamptonRail} from './districts/west/curbridgeValeRail.js'
import {gradeRail as gradeAlvescotRail} from './districts/west/burfordValeRail.js'
import {gradeCanalBridges} from './water/navigation.js'
import {gradeLocks} from './water/canalLocks.js'
import {gradeLittlemore} from './rail/littlemore.js'
import {gradeExtensions} from './rail/earthworks.js'
import {gradeTowpath} from './rail/halts.js'
import {gradeWestStations} from './rail/westStations.js'
import {gradeNorthStations} from './rail/northStations.js'
import {gradeRadleyStation} from './rail/radleyStation.js'
import {gradeAbingdonQuay} from './districts/south/abBridges.js'
import {gradeAbingdonStation} from './districts/south/abStation.js'
import {gradeKidlington} from './districts/north/kidlingtonStation.js'
import {gradeVillageStations} from './districts/north/villageStations.js'
import {gradeMillYard} from './districts/north/evenlodeMills.js'
import {gradePaperMill} from './districts/north/lowerWolvercot.js'
import {gradeBridges} from './districts/north/hanborough.js'
import {gradeThruppRail} from './districts/north/thruppRail.js'
import {northOxfordSteps} from './districts/north/northOxford.js'
import {gradeBackbone} from './districts/west/backbone.js'
import {gradeForestHill} from './districts/east/forestHill.js'
import {gradeShotover} from './districts/east/shotoverPark.js'
import {gradeCowleyVillage} from './districts/east/cowleyVillage.js'
import {gradeHorspathRail} from './districts/east/horspathRail.js'
import {gradeQuarries} from './districts/east/quarry.js'
import {gradeHeadington} from './districts/east/headington.js'
import {gradeFerry} from './districts/east/marstonFerry.js'
import {gradeThomas} from './districts/west/thomasGround.js'
import {gradeRail} from './districts/west/railStation.js'
import {gradeOsney} from './districts/west/osney.js'
import {plainNorth} from './districts/east/plainNorth.js'
import {plainBacks} from './districts/east/plainBacks.js'
import {plainSouth} from './districts/east/plainSouth.js'
import {plainEast} from './districts/east/plainEast.js'
import {plainWest} from './districts/east/plainWest.js'
import {botanic} from './university/botanic.js'
import {highSouth} from './districts/central/highSouth.js'
import {highNorth} from './districts/central/highNorth.js'
import {rosePlots} from './districts/central/rosePlots.js'
import {holywell} from './districts/central/holywell.js'
import {longwallStreet} from './districts/central/longwall.js'
import {newCollege} from './colleges/newCollege.js'
import {magdalenCollege} from './colleges/magdalenCollege.js'
import {gradeSouth} from './water/waterways.js'
import {radcliffe} from './districts/radcliffe/radcliffe.js'
import {southSteps} from './districts/south.js'
import {westSteps,outskirts} from './districts/west.js'
import {gradeRetained} from './water/retainedBanks.js'
import {gradeTerrain,gradeNorthPlots} from './landscape/terrain.js'
import {hall} from './districts/central/hall.js'
import {marketEast} from './districts/central/marketEast.js'
import {high} from './districts/central/high.js'
import {streets} from './districts/central/streets.js'
import {streetLamps} from './survey/streetLamps.js'

export function* gradeOxford(){
  gradeNorthPlots()
  gradeVale()
  gradeBamptonRail()
  gradeAlvescotRail()
  yield* gradeSouth()
  gradeThomas()
  gradeOsney()
  yield
  gradeRail()
  gradeExtensions()
  gradeTowpath()
  gradeLittlemore()
  gradeWestStations()
  yield
  gradeBridges()
  gradeVillageStations()
  gradeMillYard()
  gradePaperMill()
  gradeThruppRail()
  gradeKidlington()
  gradeAbingdonStation()
  gradeAbingdonQuay()
  gradeNorthStations()
  gradeRadleyStation()
  yield
  gradeFerry()
  yield
  gradeHeadington()
  gradeQuarries()
  gradeForestHill()
  gradeShotover()
  gradeCowleyVillage()
  gradeHorspathRail()
  gradeBackbone()
  gradeLocks()
  gradeCanalBridges()
  gradeRetained(gradeTerrain)
}
export function* centre(builder){
  hall();yield
  yield* streets()
  yield
  high();yield
  marketEast();yield
  streetLamps();yield
  yield* radcliffe(builder)
  highSouth(builder);yield
  highNorth(builder);yield
  newCollege(builder);yield
  holywell(builder);yield
  longwallStreet(builder);yield
  magdalenCollege(builder);yield
  rosePlots(builder);yield
  botanic(builder);yield
  plainWest(builder);yield
  plainSouth(builder);yield
  plainEast(builder);yield
  plainNorth(builder);yield
  plainBacks(builder)
}

// The hosted city compiler and the live viewer build the same districts
// in the same order. The compiler has already built the western streets.
export function* architecture(builder,group,westernBuilt){
  if(westernBuilt){
    yield* centre(builder)
    yield* westSteps(builder)
    yield
    yield* southSteps(group)
    yield
  }
  yield* northOxfordSteps(builder)
  yield
  yield* outskirts(builder,!westernBuilt)
  yield* builder.finishSteps()
}
