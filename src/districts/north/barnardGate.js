import {site} from '../../core/site.js'
import {barnardGround,southLeighGround} from './turnpikeLandscape.js'

// NLS OS 25-inch, SP 37–41 09/10. Distances from the M.S. labels.
// Rounded heads and lettering inferred from the Burford road treatment.
function milestone(a,b,bearing,miles){
  const f=site(0,0,a,b,bearing),stone='#c4b79e',ink='#403a32'
  f.box(0,.38,0,.81,1.36,.34,stone)
  f.cyl(0,1.06,0,.405,.405,.34,stone,16,0,Math.PI/2)
  f.sign('OXFORD '+(11-miles),0,.95,.175,.74,.15,stone,ink)
  f.sign('WITNEY '+miles,0,.69,.175,.71,.15,stone,ink)
  f.obstacle(0,0,.81,.34)
}

export function barnardGate(g){
  milestone(-13886,-3232,.36,1)
  milestone(-10838,-4038,Math.PI-.25,3)
  milestone(-9313,-3660,.41,4)

  barnardGround(g)
  southLeighGround(g)
}
