import {site} from '../../core/site.js'
import {run} from '../../architecture/range.js'
import {arcStandard,gasStandard} from '../../architecture/lampStandards.js'
import {morrisShowroom} from './morrisShowroom.js'
import {towerHouse,threeCups} from './queenCups.js'
import {northShops,newInnCorner} from './queenNorth.js'
import {hyde,wilberforce} from './queenHotel.js'
import {drapers} from './queenDrapers.js'
import {breweryShops} from './queenBrewery.js'
import {fork,ebbesShops} from './queenFork.js'

// Queen Street, late 1914. Kelly’s Oxfordshire, 1907, printed p.252,
// with the later cinema, showroom and Hall's design. The registered
// Carfax corner (Boffin, chemist and cellars) is emitted by High.
export function queenCarfax(){
  towerHouse()
  threeCups()
  northShops()
}

export function queenWest(){
  // Keep the car on the survey/morris.js bearing and floor datum.
  const s=run(248.4,347.93,259.4,345.46)
  morrisShowroom(s,s.w)
  wilberforce()
  hyde()
  newInnCorner()
}

export function queenShops(){
  drapers()
}

export function queenBrewery(){
  breweryShops()
}

export function queenFork(){
  fork()
}

export function queenEbbes(){
  ebbesShops()
}

export function queen(){
  queenCarfax()
  queenWest()
  queenShops()
  queenBrewery()
  queenFork()
  queenEbbes()
  for(const [a,b] of [[303,336.43],[282,353.55],[257,348.23],[236,365.17],[211,358.69],[182,374.64]]){
    const lamp=site(0,0,a,b)
    // Taunt 1907, POX0105684. On the south kerb the bracket faces
    // the carriageway. Intervals and positions beyond the view inferred.
    if(a===282||a===236||a===182)arcStandard(lamp,0,0,-.282,-.959)
    else gasStandard(lamp,{post:'#303936',y:3.91,h:.56,base:.17,tint:'#eadfc5'})
    lamp.block(0,0,.3,.3,false)
  }
}
