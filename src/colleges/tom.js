import {placed} from '../core/placement.js'
import {tomTerrace} from './tomTerrace.js'
import {tomAngle} from '../survey/tomSurvey.js'
import {tomFronts} from './tomStreet.js'
import {buildTomTower} from './tomTower.js'
import {buildChambers,buildKillcanon,buildPavilions,buildHall,buildBodley} from './tomQuad.js'

// EA 1 m DSM, 451350/206150 (260 × 300 m), Earth plan and three
// obliques at 464,508. Keep the street portals on the quadrangle axes.
export function tom(ground){
  const s=placed(ground.level(464,508),464,508,tomAngle,0)
  tomTerrace(s)
  buildChambers(s)
  buildKillcanon(s)
  for(let j=0;j<5;j++){
    const h=.785-.145*j
    s.box(37.9,h/2,-41.65-j*1.3,5.4,h,1.3,'#a18e73')
    for(const [z,d] of [[17.6,4.9],[37.75,5.5]])s.box(43.15+j*1.3,h/2,z,1.3,h,d,'#a18e73')
  }
  buildPavilions(s)
  tomFronts(s)
  buildTomTower(s)
  buildHall(s)
  buildBodley(s)
}
