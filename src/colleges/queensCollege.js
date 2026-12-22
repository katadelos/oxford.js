import {queensBack} from './queensBack.js'
import {queensNorth} from './queensNorth.js'
import {queensWilliamson} from './queensWilliamson.js'
import {queensLibrary} from './queensLibrary.js'
import {hall} from './queensHall.js'
import {wing} from './queensWings.js'
import {queensGate} from './queensGate.js'
import {bed,surround} from '../landscape/cover.js'
import {site} from '../core/site.js'
import {highRanges} from './queensHigh.js'

export const queensWalk=[[[791.94,239.06],[792.69,230.4],[793.19,219.62],[795.61,179.48],[796.37,167.33],[797.42,158.18],[797.7,149.11],
    [799.85,147.03],[800.51,144.19],[799.53,141.5],[796.41,139.84],[796.06,133.61]],2.17,false]

// 1910, after the Portland stone cupola rebuild of 1909 (HE 1183496).
// Front Quad is laid out on the centre of the High Street entrance. The
// 1791 Universal British Directory gives 140 by 130 feet between the ranges.
// Bearings are taken from the 25-inch plan, roof levels from the EA DSM.
export function queensCollege(ground){
  const s=site(0,0,792.81,225.12,.0612)
  queensGate(s)
  highRanges(s)
  wing(s,-1)
  wing(s,1)
  hall(s)
  queensBack(ground,s)
  queensLibrary()
  queensNorth()
  queensWilliamson()
  const flags={colour:'#a89a85',height:0,priority:21}
  for(const side of [-1,1])bed(s,side*21.46,-23.28,3.26,45.06,flags)
  bed(s,0,-2.94,40.16,4.24,flags)
  bed(s,0,-2.64,3.24,5.42,flags)
  bed(s,0,-50.97,2.88,11.29,flags)
  bed(s,0,-25.47,40.05,40.66,surround)
  for(const k of [-1,1])bed(s,k*9.61,-24.73,17.26,35.63)
}
