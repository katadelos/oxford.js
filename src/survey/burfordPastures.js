// 1913. OS 25-inch SP2511–2612. Fulbrook's southern road edge and the
// Widford footpath are separate from the through road. Keep the drive
// mouths and the walk past the meanders clear of the county standards.
export const beechRoad=[
  [-24893,-6478.7],[-24866,-6479.3],[-24821,-6474.1],[-24771,-6467.5],
  [-24751,-6465.3],[-24710,-6455.6],[-24631,-6435.4],[-24537,-6406.2],
  [-24508,-6397.2],[-24484,-6390.1],[-24399,-6364.6],[-24315,-6337.7],
  [-24216,-6307.9],[-24173,-6292.6]
]
export const meadowPath=[
  [-25066,-5071.6],[-25054,-5078],[-25037,-5076],[-24999,-5062],[-24945,-5045],[-24901,-5032],
  [-24853,-5021],[-24760,-4974],[-24661,-4948],[-24620,-4934],[-24556,-4906],
  [-24549,-4906],[-24501,-4940],[-24482,-4959]
]
export const westMasks=[
  {points:beechRoad,width:6,targets:['standard','plantation']},
  {points:meadowPath,width:6},
  {points:[[-24312,-4797],[-24308,-4791],[-24302,-4778],[-24279,-4784]],width:7},
  {points:[[-25221,-5274],[-25139,-5160],[-25074,-5080],[-25045,-5051]],width:17}
]

// SP2612. Plot 90 has one short side square to the lane. Plot 199
// tapers back to the south. The fourth line ends at the lower corner
// without crossing the road at the bend.
export const fulbrookWalls=[
  [-24771,-6467,-24724,-6289,-24681,-5981,-24651,-5722],
  [-24533,-6405,-24530,-6231,-24505,-6158,-24453,-5986,-24423,-5883],
  [-24724,-6289,-24530,-6231],
  [-24328,-6342,-24414,-6114,-24505,-6158]
]

// The post-and-wire symbol along 24, and plantation 29, interrupt
// the longer stone lines. The breaks provide field access and are
// estimated. Extend the high parcels only to the edge of Widford.
export const fulbrookWire=[
  [-24414,-6114,-24254,-6032,-24216,-6010],
  [-24207,-6006,-24191,-5996]
]
export const burfordDivisions=[
  [-24423,-5883,-24413,-5737,-24464,-5720,-24469,-5632,-24358,-5410],
  ...fulbrookWire,
  // 207 and 208. Sloping field way north of the orchard.
  // Keep clear of the ground marked liable to floods.
  [-25147,-5740,-25141,-5527,-25131,-5351],
  [-25144,-5738,-25092,-5658,-25087,-5631,-24969,-5431],
  [-25023,-5656,-24930,-5503,-24900,-5454],
  // The four high closes above Lease Farm, outside the spring.
  [-25739,-5421,-25781,-5293],
  [-25507,-5383,-25532,-5266,-25568,-5081],
  [-25781,-5293,-25532,-5266,-25291,-5169],
  [-25285,-5172,-25223,-5240],
  [-25291,-5169,-25409,-4923],
  [-25002,-4991,-25046,-4909,-25128,-4944,-25158,-4883,-25190,-4809],
  [-25158,-4883,-25248,-4929,-25279,-4865],
  // Whitehill. The wet footpath takes its own alignment.
  [-24895,-4943,-24868,-4986],
  [-24698,-4844,-24688,-4868,-24659,-4941],
  [-24712,-4803,-24754,-4654,-24783,-4548],
  [-24399,-4706,-24447,-4527],
  [-24454,-4524,-24479,-4519,-24586,-4153,-24586,-4054]
]

// SP2511, Springfield, 50. Fruit signs at about eighteen metres,
// running across the bend, then pairs in the narrow upstream hook.
// The signs locate the orchard, not a census. Retain the breaks on
// the return and take the outer stocks off the surveyed water edge.
export const springfieldStocks=[
  [-25089,-5307,4.5],[-25091,-5295,5.7],[-25075,-5291,4.9],
  [-25092,-5278,5.1],[-25073,-5276,5.8],
  [-25147,-5260,4.4],[-25092,-5259,4.6],[-25074,-5260,5.4],
  [-25165,-5246,5.3],[-25146,-5243,5.8],[-25129,-5240,4.1],[-25110,-5244,4.7],
  [-25092,-5243,5.6],[-25074,-5243,5.1],
  [-25161,-5226,5.7],[-25146,-5225,4.8],[-25129,-5224,5.4],[-25110,-5224,5.8],
  [-25091,-5224,4.9],[-25075,-5225,4.6],
  [-25144,-5207,5.1],[-25129,-5207,5.7],[-25111,-5207,4.8],[-25092,-5207,4.4],[-25076,-5207,5.5],
  [-25128,-5190,5.3],[-25110,-5190,4.7],[-25092,-5190,5.8],[-25076,-5190,4.3],
  [-25094,-5172,4.8],[-25076,-5173,6.2],
  [-25106,-5154,4.6],[-25092,-5155,5.6],[-25074,-5155,4.5],[-25055,-5156,5.4],
  [-25089,-5136,5.1],[-25073,-5136,4.6],[-25054,-5136,5.8],[-25034,-5136,4.9],
  [-25068,-5117,4.4],[-25073,-5104,5.2]
]
