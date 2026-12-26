import {wellChamber} from './motte.js'
import {castleFort} from './castleFort.js'
import {castleCells} from './castleCells.js'
import {castleTowers} from './castleTowers.js'
import {castleGate} from './castleGate.js'
import {castleWorks} from './castleWorks.js'
import {castleYards} from './castleYards.js'

// H.M. Prison, c.1907. The later OS plate masks the prison. Register
// POX0582104 (1876, XXXIII.15.21, enlarged AHC/10019 fig.7) on St
// George's (-63.35,366.44) and Debtors' (-27.24,356.48), checked at
// the C drum (-2.48,419.79). Retain the contemporary street alignments.
export function castle(){
  wellChamber()
  castleFort()
  castleCells()
  castleTowers()
  castleGate()
  castleWorks()
  castleYards()
}
