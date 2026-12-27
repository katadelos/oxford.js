import {outbuilding,reed,belt} from './oldHeadingtonFabric.js'
import {cottages,gardenWall,clay,dark,wash} from './quarryCottages.js'

// OS 25-inch SP54/07 on the join. The stippled revision west of the
// rule includes later work. Retain the short runs which continue on
// the hatched sheet and leave the approach to the pit unbuilt.
// POX0112447 (Taunt, August 1906) gives the low lean-tos and the
// mixture of short eaves and taller brick roofs across the allotments.
// The precise plot in Savage's later POX0099746 is uncertain. Its
// white-edged one-storey bays inform only the deeper garden pair.
export function quarryHighStreet(s){
  cottages('high/workhouse-end',[4401.2,-840.7],[4403.2,-831.5],1,6.52,4.58,2.42,
    {central:true,garden:1.93,ends:[1],yard:9.4})
  cottages('high/well',[4404.1,-826.4],[4406.4,-818.2],2,5.71,4.6,2.43,
    {yard:4.98,hand:-1})
  cottages('high/footpath',[4407.1,-817.1],[4411.7,-801.9],3,6.24,4.94,2.52,
    {wings:[0,2.22,2.22],yard:8.21,ends:[1]})
  outbuilding(4485,-777.4,4504.8,-787.2,5.71)
  outbuilding(4445.7,-766.9,4451.4,-769.7,4.76)
  // Four lots, side passage and a single deeper house. Keep the
  // open opposing side and the long garden divisions beside the well.
  cottages('high/north-pair',[4427.64,-753.14],[4432.59,-742.64],2,6.29,5.43,2.76,
    {wall:clay,ends:[-1],upperPair:true,garden:2.33,wings:[4.44,3.98],yard:12.68})
  cottages('high/south-pair',[4432.59,-742.64],[4437.54,-732.14],2,6.29,5.43,2.76,
    {wall:clay,ends:[1],upperPair:true,garden:2.33,wings:[4.71,4.71],yard:12.68})
  cottages('high/detached',[4440.54,-728.14],[4444.66,-720.42],1,6.76,4.96,2.72,
    {wall:wash,central:true,garden:3.26,yard:6.26,ends:[-1]})
  // Four 4½ m plots between the detached house and works entrance.
  // The shell on the map is only five metres deep at the narrow end.
  cottages('high/works',[4447.45,-715.7],[4455.3,-699.23],4,5.153,5.368,2.249,
    {wall:clay,garden:3.29,yard:7.25,wings:[2.41,2.41,3.33,3.33],ends:[-1,1]})
  cottages('high/smithy',[4467.65,-675.2],[4477.3,-680.14],1,4.86,4.17,2.38,
    {central:true,ends:[-1]})
  outbuilding(4480.97,-680.54,4490.71,-685.02,4.82)
  gardenWall([[4424.6,-754.62],[4462.27,-772.48],[4504.35,-792.33],[4520.97,-758.29]],1.14)
  gardenWall([[4454.72,-741.35],[4515.44,-770.69]],.97)
  gardenWall([[4463.24,-720.6],[4526.4,-751.79]],.91)
  gardenWall([[4408,-742],[4415.11,-746.82],[4422.19,-731.72]],1.02)
  belt(s,[[4512,-762],[4516,-725],[4530,-698]],9,11)

  // Pits on both sides of the turn. Houses face down the slanting
  // footpath, not along the high street. Leave the cut faces bare.
  cottages('high/thatched',[4443.56,-629.04],[4455.63,-646.66],4,3.82,4.033,2.43,
    {cover:reed,hand:-1,ends:[1]})
  cottages('high/below-pit',[4430.6,-618.8],[4441.4,-622.2],2,3.61,4.31,1.95,
    {upperPair:true})
  cottages('high/pit-court',[4392.2,-584.5],[4413.8,-597.7],4,5.66,4.79,2.56,
    {yard:6.83,ends:[-1,1]})
  cottages('high/return',[4358.56,-562.7],[4375.6,-583.84],4,6.23,5.28,2.69,
    {wall:dark,ends:[1],hand:-1})
  // Survey lane 1512 runs north of the printed centre. Set the
  // bar of cottages behind that verge, leaving the fork open.
  cottages('high/front-pair',[4377.42,-558.89],[4393.5,-566.94],3,4.9,4.66,2.39,
    {wall:wash,hand:-1})
  // Short side lane. The south roof is in two lengths with a long
  // blank garden beyond it. Keep the taper at the west end.
  cottages('high/lane-end',[4297,-552.42],[4293.67,-563.62],2,5.67,4.56,2.4,
    {wall:wash,ends:[-1]})
  cottages('high/lane-west',[4326.75,-549.28],[4310,-549.2],3,5.18,4.62,2.46,
    {hand:-1,ends:[1]})
  cottages('high/lane-east',[4339.04,-549.34],[4326.75,-549.28],2,4.61,4.68,2.41,
    {upperPair:true,ends:[-1],wings:[0,2.18]})
  cottages('high/lane-north',[4323.7,-563.74],[4332.83,-563.79],1,6.3,5.23,2.51,
    {wall:clay,central:true,ends:[-1]})
  cottages('high/lane-well',[4336.78,-563.62],[4344.97,-563.41],1,5.83,4.71,2.62,
    {central:true})
  outbuilding(4338.6,-535.61,4344.35,-541.83,3.45,2.44)
  gardenWall([[4308.7,-547.81],[4330.81,-524.4],[4349.08,-505.94]],1.011)
  gardenWall([[4306.52,-564.48],[4313.94,-563.92],[4323.7,-563.74]],1.22)
  cottages('high/triangle',[4352.97,-526.72],[4365.6,-538.92],3,5.24,4.56,2.25,
    {ends:[-1],wings:[0,2.55]})
  // Stippled plots and the ends of the gardens are EAST of the road.
  // Two heads to each drive, with a gap for the cart at the bend.
  cottages('high/bend',[4378.91,-530.77],[4373.23,-522.45],2,6.89,5.19,2.64,
    {wall:clay,garden:2.23,yard:7.67,ends:[-1]})
  cottages('high/bend-lower',[4372.59,-521.58],[4367.39,-514.05],2,4.86,4.802,2.31,
    {wall:dark,garden:2.06,yard:6.84,hand:-1})
  cottages('high/chapel-pair',[4365.83,-508.35],[4358.82,-497.72],2,6.09,5.45,2.56,
    {wall:clay,bays:true,garden:3.14,wings:[3.47,3.47],yard:10.45,ends:[-1,1]})
  cottages('high/chapel-end',[4354.64,-488.31],[4349.39,-480.34],2,5.11,4.7,2.32,
    {wall:wash,yard:6.61})
}
