import {soilNoise} from './groundRegion.js'

// Long beds follow deposits of fine soil. Short gaps open in them where
// gravel reaches the surface. Both the mapped fringe and local shoots
// sample the same stretches, including across a survey station.
export function wetBed(a,b,bank){
  const bed=soilNoise(.092*a+.051*b,.11*b-.035*a)
  const patch=soilNoise(.41*a-.12*b,.39*b+.16*a)
  return {bed,patch,hold:.53+.68*bed+.36*patch+.18*bank.moisture-.66*bank.gravel}
}
