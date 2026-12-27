import {mansfieldAt as at,mansfieldRoads} from '../survey/centralStreetSurvey.js'
import {lawn,parcel,path} from '../landscape/cover.js'
import {lamp} from '../architecture/craft/wrought.js'
import {frame} from './mansfieldSite.js'
import {mansfieldTower} from './mansfieldTower.js'
import {mansfieldNorth} from './mansfieldNorth.js'
import {mansfieldChapel} from './mansfieldChapel.js'
import {mansfieldLibrary} from './mansfieldLibrary.js'
import {mansfieldGrounds} from './mansfieldGrounds.js'

export function mansfield(){
  mansfieldTower()
  mansfieldNorth()
  mansfieldChapel()
  mansfieldLibrary()
  mansfieldGrounds()
  // Override the generic gravel apron around the ranges. Retain a strip
  // at the walls and follow the surveyed drives through the turf.
  parcel([at(-26,7),at(24,7),at(27,29),[710,-276],[719,-232],[639,-236],
    at(-41,41),at(-38,27),at(-26,27)],lawn)
  for(const [points,width] of mansfieldRoads.slice(2))path(points,width)
  // Gas lamps recorded in MBA part 1 chronology, positions inferred.
  for(const x of [-4.86,4.86]){
    const post=frame(x,7.68)
    lamp(post,{height:3.76})
    post.obstacle(0,0,.34,.34)
  }
}
