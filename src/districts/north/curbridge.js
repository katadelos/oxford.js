import {curbridgeCottages} from './curbridgeCottages.js'
import {curbridgeFields} from './curbridgeFields.js'
import {curbridgeLanes} from './curbridgeLanes.js'
import {curbridgeWalls} from './curbridgeWalls.js'
import {curbridgeSchool} from './curbridgeSchool.js'
import {curbridgeChapel} from './curbridgeChapel.js'
import {curbridgeSmithy} from './curbridgeSmithy.js'
import {curbridgeInn} from './curbridgeInn.js'
import {curbridgeFarms} from './curbridgeFarms.js'

// Curbridge in 1910, following the opening of St John and the sale of
// the first chapel. towerFields retains St John, Manor and Charity farms.
// The Coursehill and Curbridge Down farmsteads retain their own builders.
export function curbridge(g){
  curbridgeFields(g)
  curbridgeLanes()
  curbridgeWalls()
  curbridgeCottages()
  curbridgeSchool()
  curbridgeChapel()
  curbridgeSmithy()
  curbridgeInn(g)
  curbridgeFarms(g)
}
