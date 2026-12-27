import {spinney} from './spinney.js'
import {londonHedges,hillHedges} from '../../survey/eastHedges.js'
import {estatePlanting} from '../north/blenheimWoods.js'
import {southeastRoads} from '../../survey/southeast.js'
import {horspathRoads} from '../../survey/horspath.js'
import {forestHillRoads} from '../../survey/forestHill.js'
import {quarryRoads} from '../../survey/quarry.js'
import {parcel,pasture,gravel} from '../../landscape/cover.js'
import {house,outbuilding,stone,buff,brick,red} from './oldHeadingtonFabric.js'
import {shotoverPark} from './shotoverPark.js'
import {wheatleyApproach} from './wheatleyApproach.js'
import {wheatleyFields} from './wheatleyFields.js'
import {wheatley} from './wheatley.js'
import {garsingtonRoad} from './garsingtonRoad.js'
import {garsington} from './garsington.js'

// NLS OS 25-inch SP 56/06–57/06, c.1910. Monk's Farm sits back from
// the widened common, with Forest Farm across the crest and Valley
// Lodge behind the strip of trees beside the sluice. The main Shotover
// wood and Brasenose Wood are already planted in the Oxford survey.
// The farm buildings follow the plan. Elevations and roofs are inferred.
function oldRoad({wood,line,stand,hedge}){
  house(5431,82,5441,89,8.54,5.09,3.17,stone)
  outbuilding(5480,99,5483,82,5.29,3.41,2.22,brick)
  outbuilding(5364,87,5372,76,5.6,3.1,2.5)
  house(5840,196,5848,200,7.64,5.19,2.72,brick)
  outbuilding(5877,190,5901,198,6.04,3.32,1.89,red)
  outbuilding(5875,209,5880,192,8.72,4.36,2.35,stone)
  house(6335,318,6342,315,7.09,4.44,2.88,buff)
  outbuilding(6508,844,6522,846,6.27,3.07,1.83,brick)
  parcel([[5392,284],[5403,239],[5503,261],[5611,264],[5713,298],[5843,366],[5967,467],
    [6093,552],[6171,567],[6163,641],[6060,616],[5922,518],[5822,450],[5672,337],[5453,306]],pasture)
  for(const ring of [
    [[6450,427],[6552,419],[6598,397],[6597,487],[6514,492],[6508,541],[6442,508]],
    [[6582,538],[6622,516],[6641,533],[6612,573],[6577,557]],
    [[6472,799],[6523,813],[6501,951],[6409,947]],
    [[6650,682],[6722,691],[6741,739],[6692,726],[6643,754]],
    [[6104,133],[6133,104],[6195,121],[6161,166],[6133,147]]
  ])wood(ring,17,8,16,.22)
  line([[6254,338],[6299,356],[6417,369],[6474,369],[6554,325],[6589,321]],11,11,16)
  line([[6513,593],[6585,603],[6634,617]],13,13,20,.54)
  line([[6670,627],[6747,642],[6836,665],[6923,701],[6995,729]],14,15,22,.8)
  line([[6573,826],[6601,828],[6654,831],[6728,802],[6780,790]],14,9,14)
  line([[5347,308],[5502,327],[5626,325],[5775,394]],27,10,17)
  for(const p of [[5419,76,9],[5467,69,13],[5396,242,14],[5690,293,12],
    [5843,216,12],[5865,224,11],[5886,179,10],[6326,319,12],[6498,714,9]])stand(...p)
  for(const points of londonHedges)hedge(points,1.31)
}

// SP 57–59/03–04. The U-shaped Hill Farm court is south of the
// Cuddesdon road. City Farm faces a diagonal yard on the hill above
// Garsington. Fill the breaks in the field survey east of the brook.
// Short returns and individual hedge trees are interpretations.
function hillFarms({wood,line,stand,hedge}){
  parcel([[7443,2172],[7492,2185],[7481,2221],[7432,2207]],gravel)
  house(7452,2206,7440,2203,9.22,5.41,3.17,stone)
  outbuilding(7450,2184,7486,2194,6.01,4.23,2.24,stone)
  outbuilding(7477,2217,7485,2193,6.37,3.97,2.55,red)
  outbuilding(7447,2194,7450,2182,4.72,3.54,1.87)
  outbuilding(7670,2175,7692,2182,5.36,3.5,1.87,brick)
  outbuilding(7685,2199,7691,2182,4.72,3.26,2.13,stone)
  outbuilding(7667,2191,7672,2192,5.79,2.81,1.61)
  house(7256,3129,7264,3122,7.54,5.52,2.75,buff)
  outbuilding(7266,3123,7281,3112,5.76,3.62,2.84,red)
  outbuilding(7281,3112,7290,3123,5.24,3.16,1.71,brick)
  outbuilding(7269,3120,7280,3132,4.49,2.88,1.8)
  for(const [a,b] of [[7411,2210],[7428,2219],[7439,2227],[7453,2212],[7468,2228],[7442,2231],
    [7670,2195],[7225,3118],[7264,3142],[7241,3106]])stand(a,b,7.69+1.42*Math.sin(a))
  // Coombe Wood, the old sand pit and the narrow sides of the two
  // roads at the guide post. No later quarry workings on these plots.
  wood([[8335,1615],[8546,1665],[8643,1752],[8621,1941],[8525,2062],
    [8406,2070],[8301,1965],[8294,1887]],17.7,11,19,.32)
  wood([[8293,2003],[8371,2048],[8536,2109],[8621,2133],[8535,2317]],17.4,11,18,.24)
  wood([[7805,2223],[7836,2211],[7897,2226],[7882,2277],[7833,2250]],17,6,11)
  wood([[7739,1644],[7843,1637],[7900,1665],[7952,1726],[7903,1771],
    [7838,1750],[7821,1710],[7710,1693]],16,10,16)
  line([[8375,1736],[8323,1801],[8289,1942],[8306,2015],[8468,2251]],21,10,16)
  line([[7821,2893],[7921,2950],[7981,3018],[8048,3037],[8153,3060]],21,8,13)
  line([[7164,2184],[7134,2181],[7098,2179],[7028,2187],[6929,2191],[6824,2241],[6742,2274]],26,7,12)
  for(const points of hillHedges)hedge(points,1.32)
}

export function southeast(s){
  const planting=estatePlanting(s,[southeastRoads,horspathRoads,quarryRoads,forestHillRoads])
  shotoverPark(s,planting)
  spinney(planting)
  oldRoad(planting)
  hillFarms(planting)
  wheatleyApproach(s,planting)
  wheatleyFields(s,planting)
  wheatley(s)
  garsingtonRoad(planting)
  garsington(s)
  planting.finish()
}
