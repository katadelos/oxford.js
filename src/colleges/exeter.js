import {blackhall} from './exeterBlackhall.js'
import {exeterTurl} from './exeterTurl.js'
import {bed} from '../landscape/cover.js'
import {placed} from '../core/placement.js'
import {exeterChapel} from './exeterChapel.js'
import {exeterEast} from './exeterEast.js'

// 1913, after the Hall restoration (NHLE 1369639). The Broad gables
// already appear in Taunt POX0119375 (1880), the Lane end in POX0144718
// (c.1900). No general 1905 re-gabling inferred for the west court.
// Turl passage datum. x points through the arch towards the garden.
export function exeter(s){
  const origin=[435.4,133.6],yaw=.283,D=[-1,1],stone='#cdbb9a'
  const b=placed(s.level(...origin),...origin,yaw,0)
  exeterTurl(b)
  exeterChapel(s)
  exeterEast(b,s)
  // Keep the grass at ground level on the sloping courtyard.
  const lawn=placed(s,...origin,yaw,0)
  blackhall(b,lawn)
  bed(lawn,21.4,-3.31,27.9,30.48)
  for(let d of D){
    lawn.box(21.4,.084,-3.31+d*15.26,28.19,.149,.21,stone)
    lawn.box(21.4+d*14.02,.084,-3.31,.21,.149,30.73,stone)
    lawn.box(21.4,.019,-3.31+d*16.78,32.73,.105,2.85,'#b9a484')
    lawn.box(21.4+d*15.62,.018,-3.31,3.02,.107,30.57,'#b9a484')
  }
}
