import {preview} from '../core/inspection.js'
import {allSoulsChapel} from './allSoulsChapel.js'
import {allSoulsScreen} from './allSoulsScreen.js'
import {allSoulsTowers} from './allSoulsTowers.js'
import {allSoulsFront} from './allSoulsFront.js'
import {highBrasenose} from '../districts/central/highBrasenose.js'
import {oldQuad} from './brasenoseOld.js'
import {chapelCourt} from './brasenoseChapel.js'
import {jacksonRanges} from './brasenoseNew.js'

function brasenose(ground){
  oldQuad(ground)
  chapelCourt(ground)
  jacksonRanges(ground)
  // The workshop registers the High Street shops independently.
  if(!preview)shopsOnHigh()
}

// Jackson's final wing replaces Nos. 24–26. Draw the surviving plots
// through their street owner, with the same workshop isolation point.
function shopsOnHigh(){
  for(const id of ['high-street/19-20','high-street/21','high-street/22','high-street/23'])highBrasenose(id)
}

export function radcliffeColleges(ground){
  brasenose(ground)
  allSoulsChapel()
  allSoulsScreen()
  allSoulsTowers(ground)
  allSoulsFront(ground)
}
