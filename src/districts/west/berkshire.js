import {berkshireBanks,berkshireParcels,commonPaths} from '../../survey/berkshireFields.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {brookBridges} from './berkshireLevels.js'
import {bridge} from './valeBridge.js'

export function berkshire(s){
  farmlandV2(s,{parcels:berkshireParcels,paths:commonPaths,boundaries:berkshireBanks})
  for(const q of brookBridges)bridge(q)
}
