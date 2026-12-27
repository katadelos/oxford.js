// NLS OS County Series 25-inch, SP4312–4510 (hanboroughvale,
// cassingtonvale, cassbridges, cassington and worton), read as c.1910.
// Field numbers and channels are the controls. Use, crop, wet fringes,
// ditch section and ages of the pollards are interpretations.
import {springEdges,pinsleyEdges,foldEdges,northFieldEdges,millEdges,wharfEdges} from './evenlodeEdges.js'
import {hanboroughFarmRoads} from './hanboroughFarms.js'
import {pinsley,pinsleyRoutes,goodsWood,lodgeBelt,follyGrove} from './pinsleyWood.js'
import {millTail,millMeadows,eastDrain,tailDrain,millBywash,cassingtonValeRoads} from './cassingtonVale.js'
import {evenlodeMeanders,evenlodeFord} from './evenlodeFarms.js'

// Double rule with tree symbols down 48, along 43, and into 37.
// Above the ford the field road bends off to the east across 31.
// Stop on the west lip. Neither a surfaced crossing of the river nor
// a marked track on the big island to the east appears on this sheet.
const fork=[-7159,-6385],pen=[-7208,-6287],elbow=[-7080,-6181],corner=[-7218,-6251]
export const longBank=[[-7106,-7051],[-7091,-6891],[-7070,-6699],[-7056,-6606],
  [-7062,-6564],[-7084,-6515],[-7129,-6446],fork,[-7198,-6312],pen,corner]
export const fordWay=[[-7340,-5999],[-7249,-5989],[-7221,-5990],[-7170,-6023],
  [-7128,-6048],[-7116,-6056],[-7102,-6086],[-7066,-6140],[-7035,-6149],[-7018,-6153]]
export const fordLane=[fork,[-7142,-6355],[-7124,-6301],[-7087,-6207],elbow,[-7078,-6159],[-7071,-6144]]
export const lowerFold=[pen,elbow,[-7055,-6168]]
// Field 32. The pecks cross the east return at a slant. The north
// bank continues across 39 to the narrow approach to the ford.
const bend=[-7249,-6138],east=[-7134,-6115]
export const fordEdges=[
  [corner,[-7221,-6223],[-7229,-6190],bend,[-7250,-5993]],
  [bend,east,[-7071,-6144],[-7048,-6153]],
  [east,[-7130,-6073],[-7130,-6049]],
  [[-7131,-6042],[-7139,-6006],[-7163,-5959]]
]
export const floodIsland=[
  [-6971,-6304],[-6958,-6324],[-6904,-6311],[-6893,-6367],[-6779,-6383],
  [-6734,-6430],[-6654,-6421],[-6613,-6461],[-6577,-6426],[-6529,-6393],
  [-6477,-6368],[-6458,-6324],[-6487,-6305],[-6491,-6220],[-6533,-6224],
  [-6577,-6188],[-6574,-6146],[-6548,-6091],[-6646,-6112],[-6777,-6104],
  [-6823,-6057],[-6895,-6061],[-6945,-6071],[-6994,-6038],[-7004,-6086],
  [-7040,-6087],[-6980,-6108],[-6972,-6157],[-6968,-6208]
]

// Long narrow cuts on the wet side of 16. Keep the interruptions in
// the double line at the islet and immediately south of it.
export const millCuts=[
  [[-7220,-5549],[-7223,-5371],[-7219,-5263],[-7212,-5163],[-7195,-5006]],
  [[-7193,-4998],[-7187,-4945]],
  [[-7185,-4938],[-7167,-4817],[-7139,-4650],[-7128,-4580]]
]
// The turn of 369 against 370. An opening for stock beside the FP
// is inferred. The line itself returns to the surveyed corner.
export const meadowGate=[[-7093,-3945],[-7074,-3961],[-7057,-3976]]

// The double rule by 55 diverges from the paired pecks across 56.
// It has a flared mouth at the turnpike. The meandering line on the
// other side of the F.P. is already modelled in westWaters.
export const wharfCut=[[-6688,-3970],[-6652,-3924],[-6584,-3842],[-6540,-3781],
  [-6492,-3724],[-6436,-3654],[-6393,-3608],[-6385,-3601]]
export const wharfMead=[[-6801,-3955],[-6691,-3972],[-6401,-3609],[-6429,-3586],
  [-6572,-3511],[-6607,-3567],[-6736,-3664],[-6745,-3813],[-6810,-3901]]

// Cassington 150 to Worton 112. The ditch changes bearing just beyond
// the F.P. The second break is the existing plank at the West Mead path.
export const bellCut=[
  [[-5279,-4916],[-5251,-4839],[-5202,-4698],[-5178,-4626],[-5160,-4568.2]],
  [[-5158.9,-4564.8],[-5114,-4449],[-5058,-4336],[-5024.46,-4263.96]],
  [[-5023.54,-4262.04],[-4986,-4188],[-4927,-4064]]
]
export const orchardBelt=[[-5461,-3570],[-5406,-3622],[-5384,-3647],[-5354,-3677],
  [-5326,-3659],[-5258,-3740],[-5224,-3663],[-5433,-3548],[-5448,-3544]]

// Keep hedge extraction off the authored lines and water. The automatic
// outline otherwise follows the inside of the F.P. bend and closes the
// wharf field. Keep the whole flood island clear, including its toes.
const banks=[...millEdges,...wharfEdges,...foldEdges,...springEdges,...pinsleyEdges,
  ...northFieldEdges,...millCuts,...bellCut,...fordEdges,meadowGate,longBank,fordLane,lowerFold,wharfCut,
  [[-7911,-7796],[-7944,-7799],[-7980,-7803]],
  [[-7917,-7786],[-7941,-7786],[-7978,-7791]]]
export const evenlodeMasks=[
  ...banks.map(points=>({points,width:10})),
  ...[millMeadows,millTail,millBywash,eastDrain,tailDrain,evenlodeFord,evenlodeMeanders]
    .map(points=>({points,width:27})),
  ...pinsleyRoutes.map(([points])=>({points,width:8})),
  {points:fordWay,width:6},{points:cassingtonValeRoads[1][0],width:8},
  ...hanboroughFarmRoads.map(([points,width])=>({points,width:width+4})),
  // A ruled sheet edge cuts West Mead across the line of the railway.
  // Continue the exclusion on the Yarnton side in yarntonApproach.
  {points:[[-4623,-4268],[-4500,-4269]],width:20,targets:['boundary','standard'],auto:true},
  {points:pinsley},{points:goodsWood},{points:lodgeBelt},{points:follyGrove},
  {points:floodIsland},{points:orchardBelt},{points:wharfMead},
  {points:[[-6810,-3974],[-6812,-3958],[-6818,-3896],[-6752,-3810],[-6744,-3660],
    [-6614,-3560],[-6578,-3493]],width:22},
  {points:[[-7249,-4252],[-7259,-4544],[-7178,-4513],[-7097,-4572],
    [-7098,-4444],[-7131,-4323],[-7194,-4273]]},
  {points:[[-8124,-4587],[-8056,-4618],[-8063,-4554],[-8126,-4547]]},
  {points:[[-8260,-6150],[-8170,-6163],[-8164,-6103],[-8252,-6087]]},
  {points:[[-8469,-6110],[-8354,-6182],[-8338,-6160],[-8461,-6090]]},
  {points:[[-8502,-5698],[-8383,-5728],[-8370,-5714],[-8496,-5678]]}
]
