import {tradeCart} from './cart.js'
import {consignments} from './wharfCart.js'
import {coachParts} from './coachwork.js'
import {cabTypes} from './cabSeats.js'

// One set of construction calls for the hosted worker and clip exporter.
export function* carriageModels(){
  const cart=(kind,empty)=>coachParts((s,joint)=>tradeCart(s,joint,kind,empty))
  yield ['freight',cart()]
  yield ['wagon',cart(undefined,true)]
  for(const [name,build] of Object.entries(consignments))yield [name,coachParts(build)]
  for(const name of Object.keys(cabTypes))yield [name,cart(name)]
}
