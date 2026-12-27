import {isisBoundaries} from './isisLandscape.js'
import {southGroves} from './oxfordSouthFields.js'
import {radleyPaths,radleyParcels} from './radleyLandscape.js'

// OS Berkshire and Oxfordshire 25-inch, c.1910. Reserve the whole
// opening, including the bearings of gates and the bare ends of rails.
// The dotted county line through the river meadows is not a hedge.
const open=['boundary','standard']
export const isisMasks=[
  ...isisBoundaries.map(({points})=>({points,width:17})),
  ...radleyPaths.map(({points,width})=>({points,width:width+5})),
  // No automatic hedges on the stippling within a wood.
  ...southGroves.map(points=>({targets:open,points})),
  // The ditch peters out here, where a pair of raster strokes turn
  // onto the bank. Leave the tips of the cuts open right to the water.
  {points:[[305,2458],[313,2461]],width:8,auto:true},
  {points:[[-123,1609],[-121,1619]],width:9,auto:true},
  // Both arms of the hooked belt at Iffley Farm.
  {points:[[1835,3444],[1989,3322]],width:26,targets:open},
  {points:[[1842,3449],[1897,3640],[1980,3610],[2112,3509]],width:36,targets:open},
  // Devil's Backbone, F.B.s and wet meadow 116. The southern arm is
  // planted along the village ditch, not on the raised path.
  {points:[[-214,2072],[-38,1878],[143,1742],[202,1790],[203,1969],[192,2031],
    [136,2071],[43,2164],[-81,2111]],targets:open},
  {points:[[51,2180],[90,2132],[140,2071],[179,2050],[193,2042],[201,1988],[279,1924]],width:23},
  // Foldyards, closes 107/108 and the footpath along the orchard.
  {points:[[-192,2376],[-70,2271],[27,2170],[66,2210],[79,2295],[154,2395],
    [145,2463],[127,2499],[19,2543],[-43,2569],[-108,2488],[-201,2419]]},
  {points:[[-873,2233],[-840,2208],[-742,2253],[-708,2312],[-780,2349]]},
  // Iffley water meads 42 and 36. Leave the old arm, hotel frontage,
  // weir and both ferry landings open right through to Mill Lane.
  {points:[[1224,2394],[1442,2322],[1481,2455],[1495,2605],[1552,2712],
    [1594,2784],[1599,2851],[1536,2894],[1525,3014],[1488,3131],
    [1208,3206],[1094,2919],[1114,2741],[1172,2536]]},
  {points:[[1592,2839],[1627,2857],[1677,2859]],width:16},
  {points:[[1400,1975],[1528,1942]],width:12},
  {points:[[1518,2680],[1575,2755],[1592,2810],[1590,2846],[1576,2872],
    [1552,2870],[1532,2897],[1521,2932],[1530,3038],[1493,3093]],width:22},
  // Kennington meadows 35 and 33. These are low cuts between fields.
  {points:[[1360,3695],[1380,3713],[1404,3730],[1419,3704]],width:22},
  // Wet ground between the GWR and the river, south of Iffley Halt.
  {points:[[1462,3776],[1663,3771],[1694,3856],[1758,3978],[1646,3991],
    [1522,3920]],targets:open},
  // Radley Lodge drive, crossed by the F.P. to Park Cottage. Retain
  // the groups on the park side, with neither hedge nor infill trees.
  {points:[[-320,6606],[270,6617],[433,6661],[606,6771],[739,6820]],width:92,targets:open},
  {points:[[-236,6230],[-100,6219],[54,6259],[273,6241],[420,6286],[600,6356],
    [464,6677],[291,6648],[84,6657],[-292,6616]],targets:open},
  // Exclude the false cross-line at -183,6797 inside field 251
  // and the dotted lines crossing the cricket ground.
  ...radleyParcels.filter(p=>['radley-251','radley-228','radley-229'].includes(p.id))
    .map(({points})=>({points,targets:open})),
  // The embankment has a real land span here. At Radley Station the
  // platform hedges and bounds of the cutting belong to the railway.
  {points:[[1684,5472],[1723,5447],[1790,5405]],width:16},
  {points:[[1574,7502],[1624,7504],[1685,7502]],width:24},
  {points:[[1580,7601],[1655,7550],[1641,7776],[1621,7820],[1580,7796]]}
]
