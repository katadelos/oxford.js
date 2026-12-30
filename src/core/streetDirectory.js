import {profile} from '../engine/profile.js'

// The directory keeps independent buildings and doors addressable by
// the compiler. Streaming sees all three in a stable installation order.
export function* streetDirectory({street,unit,doors}){
  for(const layer of [street,unit,doors]){
    for(const tile of layer){
      const bytes=tile.bytes-(profile.compact?tile.compactSaving??0:0)
      yield {...tile,bytes}
    }
  }
}
