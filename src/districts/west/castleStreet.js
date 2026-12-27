import {tree,standard} from '../../landscape/trees.js'
import {face,oak} from '../../architecture/range.js'
import {citadel} from './castleCitadel.js'
import {trade} from './castleTrade.js'
import {schools} from './castleSchool.js'
import {ditch} from './castleDitch.js'
import {queensHead} from './castleInn.js'

import {castleCourts} from './castleCourts.js'

export function castleStreet(s){
  citadel()
  queensHead()
  ditch()
  schools()
  trade()
  castleCourts()
  // The west bank was open recreation ground. Rail and pollard spacing
  // along its path are indicative, following the 25-inch stream bends.
  const bank=[[-87,500],[-103,541],[-119,577],[-122,600],[-117,622],[-108,638],[-93,646],[-66,648],[-56,655],[-56,666],[-68,680],[-97,691],[-103,705],[-101,726],[-111,766],[-113,789]]
  for(let i=1;i<bank.length;i++){
    const [a,b]=bank[i-1],[A,B]=bank[i],x=(a+A)/2,z=(b+B)/2
    const f=face(s.level(x,z),x,z,Math.atan2(b-B,A-a))
    f.w=Math.hypot(A-a,B-b)
    const n=Math.ceil(f.w/2.7)
    for(let j=0;j<n;j++)f.box(f.w*(j/n-.5),.25,0,.15,1.66,.15,oak)
    for(const y of [.43,.91])f.box(0,y,0,f.w,.13,.09,oak)
  }
  for(const [x,z,h] of [[-96,510,8],[-110,546,6],[-128,588,9],[-124,619,7],[-119,627,6],[-87,653,8],[-110,711,8],[-108,722,6],[-117,763,9]])
    standard(s,x,z,h,'pollard')
  tree(s,106,424,6)
  tree(s,115,428,5)
}
