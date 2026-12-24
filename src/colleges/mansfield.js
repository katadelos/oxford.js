import {lawn,parcel,path} from '../landscape/cover.js'
import {lamp} from '../architecture/craft/wrought.js'
import {at,frame} from './mansfieldSite.js'
import {mansfieldTower} from './mansfieldTower.js'
import {mansfieldNorth} from './mansfieldNorth.js'
import {mansfieldChapel} from './mansfieldChapel.js'
import {mansfieldLibrary} from './mansfieldLibrary.js'
import {mansfieldGrounds} from './mansfieldGrounds.js'

// 1911, after the erection of the detached lodge in 1910. OS 25-inch
// north sheet: the carriage drive enters north of the lodge and divides
// by the chapel. The south side of the quad remains open.
const road=[[745,-17],[745.1,-42],[744.9,-91],[744,-146],// Dotted kerbs sweep west past Savile House.
  [740.2,-184.8],[735.1,-216.4],[725.2,-263.2],[718.5,-294.2],[714.1,-309.1],[706,-332],[698.6,-368],[679.5,-405],[670.1,-423.4]]
const savile=[[744,-146],[704,-149.7],[675,-149.4]]
export const mansfieldRoads=[
  [road,9.4,true],[savile,9.2,true],
  [[[721.93,-280.46],[712.68,-278.38],[704,-276.72],[699,-278.2],[695,-286],[690.87,-301.11],
    [682,-307],[672,-307.8],[657.82,-307.76],[648,-302],[638.2,-292],[640.83,-283.43],
    [634.5,-276.2],[633.2,-269.4],[638,-259],[646,-253],[655,-251],[667,-253],[699,-278.2]],3.1,false],
  [[[648,-266],[646.5,-274],[648,-284],[653,-293],[660,-298],[669,-299],[678,-296],
    [684,-289],[687,-280],[686,-272],[682,-265],[675,-260],[665,-258],[655,-260],[648,-266]],1.6,false],
  [[at(0,10),at(0,6.05)],2.8,false],
  [[[634.5,-276.2],at(-37.95,33.2)],1.8,false],
  [[[705.4,-334],[695.54,-335.77],at(33,-2.88),at(29,-5.72),at(0,-6.1),at(-30,-5.92),at(-42,-4.65)],2.3,false]
]
export const mansfieldViews=[
  ['Mansfield Road',744,-129,355,1.7,5],
  ['Mansfield College',728,-281.8,282,1.7,7],
  ['Mansfield Main Quad',...at(0,39),337.5,1.7,11],
  ['Mansfield Chapel',...at(9,34),36,1.7,14],
  ['Mansfield from above',...at(0,92),337.5,79,-49]
]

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
