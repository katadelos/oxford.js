// Worsham, 1908. OS 25-inch SP2910–3011, well, old gravel pit,
// B.M. 305.3 and the dogleg of the F.P. beyond the spring. The two
// arms fork on different banks. The thin track across 47 goes to the
// turnpike. It does not cross the Windrush at the tip of the meadow.
export const millWay=[
  [-21085,-4154],[-21079,-4152],[-21065,-4145],[-21051,-4165],
  [-21012,-4220],[-20987,-4255],[-20932,-4355],[-20881,-4435],
  [-20837,-4472],[-20756,-4555],[-20716,-4581],[-20678,-4621],[-20600,-4695]
]
export const millWalk=[
  [-21149,-3991],[-21142,-3993.5],[-21091,-3999],[-21025,-4007],
  [-20985,-4020],[-20951,-4016],[-20901,-4015],[-20823,-4023],
  [-20765,-4029],[-20747,-4041],[-20735.8,-4048.2],[-20730,-4053],[-20720,-4044.5]
]

// SP2911, 146. The dotted outline of the deciduous clump on the
// east of 119 narrows to barely ten metres at the southern end.
export const copse146=[[-21190,-5260],[-21169,-5277],[-21153,-5213],
  [-21158,-5194],[-21169,-5172],[-21179,-5170]]
export const highVerge=[[-21179,-5132],[-21185,-5171],[-21196,-5260],[-21201,-5290]]

// Compare both banks with the surveyed channel. Stop short of the
// live water where the map bend is tighter. Crop and timing inferred.
// E -20600 is the end of the sheet, never a boundary on the ground.
export const outfall=[
  // 147, between the copse and the long straight wall above 118.
  {use:'arable',edge:0,points:[[-21156,-5025],[-20796,-5222],[-20803,-5290],
    [-21167,-5290],[-21167,-5278],[-21151,-5213],[-21156,-5193],
    [-21168,-5171],[-21177,-5168]]},
  // Dry returns of 118 and 104 above the mill cottages.
  {use:'arable',edge:1,points:[[-21158,-5014],[-21144,-5020],[-20795,-5211],
    [-20758,-4918],[-21124,-4716],[-21140,-4845]]},
  {use:'arable',edge:0,points:[[-20788,-5215],[-20600,-5215],[-20600,-5076],[-20763,-5033]]},
  {use:'arable',edge:0,points:[[-20760,-5026],[-20600,-5067],[-20600,-4872],[-20740,-4856]]},
  {use:'hay',points:[[-20740,-4848],[-20600,-4865],[-20600,-4701],
    [-20683,-4625],[-20714,-4595]]},
  {use:'arable',edge:0,points:[[-21122,-4709],[-20756,-4912],[-20721,-4584],
    [-20760,-4558],[-20841,-4476],[-20883,-4441],[-21098,-4513]]},
  {use:'pasture',points:[[-21094,-4503],[-20888,-4434],[-20936,-4358],
    [-20994,-4260],[-21068,-4304],[-21090,-4465]]},
  // 82 has a small excavation beside the well. Beyond it the long
  // slope splits into 85, 84, 83 and 43, each ending on the river.
  {use:'pasture',points:[[-21062,-4291],[-20997,-4256],[-21019,-4224],
    [-21032,-4209],[-21065,-4225]]},
  {use:'pasture',points:[[-20926,-4355],[-20878,-4431],[-20832,-4468],
    [-20753,-4550],[-20712,-4577],[-20673,-4616],[-20600,-4686],
    [-20600,-4451],[-20684,-4388],[-20803,-4262]]},
  {use:'hay',edge:0,points:[[-20984,-4247],[-20928,-4346],[-20814,-4259],
    [-20865,-4174],[-20872,-4164]]},
  {use:'pasture',points:[[-21009,-4219],[-20989,-4241],[-20875,-4155],[-20907,-4109]]},
  {use:'hay',edge:0,points:[[-21060,-4143],[-21013,-4213],[-20915,-4101],
    [-20969,-4074],[-21044,-4059],[-21025,-4070],[-21046,-4099]]},
  {use:'pasture',points:[[-21082,-4137],[-21065,-4135],[-21050,-4097],
    [-21028,-4070],[-21057,-4054],[-21074,-4060],[-21071,-4096]]},
  // 54 is the thin wooded fringe in burfordFarms, east of the water.
  // Pasture and hay beyond, with a dry corner next to the turnpike.
  {use:'pasture',points:[[-21027,-4041],[-20962,-4057],[-20896,-4089],
    [-20862,-4145],[-20851,-4149],[-20804,-4114],[-20745,-4053],
    [-20751,-4042],[-20767,-4032],[-20831,-4028],
    [-20902,-4019],[-20986,-4025],[-21027,-4011]]},
  {use:'hay',edge:3,points:[[-20849,-4156],[-20813,-4202],[-20795,-4234],
    [-20749,-4279],[-20603,-4134],[-20726,-4060],[-20736,-4053],[-20799,-4119]]},
  {use:'arable',edge:0,points:[[-20738,-4288],[-20678,-4350],[-20600,-4426],[-20600,-4148]]},
  {use:'arable',edge:0,points:[[-21145,-3984],[-21090,-3993],[-21020,-4001],
    [-20984,-4014],[-20899,-4010],[-20823,-4018],[-20759,-4024],[-20733,-4029],
    [-20871,-3963],[-20961,-3911],[-21002,-3888],[-21039,-3850],
    [-21081,-3778],[-21116,-3684],[-21138,-3659],[-21132,-3893]]}
]

// Eight distinct marks down the west side. Keep the original stations,
// including the shorter spacing immediately below the bridge. Species
// are an interpretation. POX0069788 (undated drawing) supports a short
// sward with a much taller fringe at the outfall, not a tree count.
export const causeway=[
  ['ash',-21112.4,-4125.71,9.61],['pollard',-21119.14,-4109.36,8.12],
  ['willow',-21124.53,-4092.72,9.44],['pollard',-21129.56,-4078.45,8.59],
  ['pollard',-21135.77,-4060.92,8.81],['willow',-21143.54,-4041.73,8.74],
  ['pollard',-21148.64,-4022.92,7.77],['ash',-21151.66,-4004.25,9.2],
  ['willow',-21087.9,-4081.76,7.86]
]
