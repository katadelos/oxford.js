import {farmlandV2} from '../../landscape/v2/parcels.js'
import {parcel,path} from '../../landscape/cover.js'
import {current} from '../../landscape/v2/season.js'
import {meadowTow,manorWalk,binseyGreen,binseyThorn,lowerClose,lowerDrain} from '../../survey/wolvercotFields.js'

// Thames meadows c.1910. NLS OS 25-inch, Kidlington and wide insets.
// Retain the unbroken turf of 50 from Wolvercot to the field crossings.
// 'Liable to Floods' on the meadow and Binsey Green. The extent of
// soft ground, the hay closes and the cut of the hedge are conjectural.
const closes=[
  // Narrow orchard, meadow and croft against the back of Lower
  // Wolvercot. Leave the way between the closes and plot 154 open.
  {id:'169',use:'hay',points:lowerClose,edge:7},
  {id:'168',use:'pasture',points:[[-2199,-3027],lowerClose[9],lowerClose[8],
    [-2161,-2969],[-2189,-2968]]},
  {id:'154',use:'orchard',points:[[-2003,-3153],[-1987,-3157],[-1968,-3085],
    [-1987,-3078],[-1998,-3109]]},
  {id:'lower-west',use:'orchard',points:[[-2215,-2991],[-2202,-2996],
    [-2192,-2969],[-2214,-2968]]},
  {id:'54',use:'marsh',points:[[-1906,-2072],[-1864,-2042],[-1837,-1996],
    [-1833,-1943],[-1846,-1895],[-1858,-1878],[-1854,-1935],[-1898,-2026]]},
  // Binsey. The long side of 37 follows the north-west approach.
  {id:'37',use:'hay',edge:0,points:[[-2060,-1734],[-1920,-1830],[-1914,-1798],
    [-1874,-1716],[-1832,-1610],[-1799,-1494],[-1750,-1399],[-1724,-1366],
    [-1811,-1319],[-1939,-1520]]},
  {id:'46',use:'pasture',points:[[-2159,-1544],[-2026,-1642],[-1951,-1507],
    [-1821,-1318],[-1937,-1252],[-1994,-1218],[-2020,-1314],[-2090,-1344]]},
  {id:'45',use:'orchard',points:[binseyThorn[0],binseyThorn[1],binseyThorn[2],
    [-1899,-1256],[-1843,-1177],[-1903,-1142]]},
  {id:'43',use:'orchard',points:[binseyThorn[3],binseyThorn[4],binseyThorn[5],
    [-1772,-1244],[-1816,-1201]]},
  {id:'green',use:'pasture',points:binseyGreen},
  // Medley. The wood in 4 stops short of the track. The enclosure
  // immediately below it carries the grazingHerds group at -1530,-608.
  {id:'4',use:'wood',points:[[-1399,-790],[-1374,-828],[-1366,-878],
    [-1352,-851],[-1320,-758],[-1377,-730]]},
  {id:'64',use:'hay',edge:0,points:[[-1645,-814],[-1388,-897],[-1410,-831],
    [-1465,-764],[-1457,-708],[-1640,-651]]},
  {id:'medley',use:'pasture',points:[[-1640,-635],[-1460,-683],[-1451,-568],
    [-1406,-482],[-1545,-397],[-1643,-553]]}
]

export function portMeadow(g){
  farmlandV2(g,{parcels:closes,boundaries:[
    {id:'lower-drain',kind:'ditch',points:lowerDrain,gaps:[]},
    {id:'lower-fold',kind:'hedge',management:'laid',brush:-1,
      points:[lowerClose[0],lowerClose[9],[-2144,-2988]],gaps:[[72,4.1]]},
    {id:'manor-orchards',kind:'hedge',management:'laid',brush:1,
      points:binseyThorn,gaps:[[81,4.6]]}
  ],paths:[{points:meadowTow,width:1.53},{points:manorWalk,width:1.27}]})
  // A wet skirt in the recess of the bend, interrupted at the Perch
  // approach. Preserve the shingle and grass wear of the towing line.
  const wet={colour:'#74834a',height:.08+.26*current.growth,priority:4}
  parcel([[-1584,-1265],[-1461,-1256],[-1416,-1243],[-1364,-1204],
    [-1407,-1224],[-1468,-1243],[-1540,-1249]],wet)
  parcel([[-1929,-2083],[-1883,-2057],[-1894,-2028],[-1874,-1972],
    [-1860,-1910],[-1861,-1888],[-1884,-1935],[-1904,-2012]],wet)
  // Low rushes on the return above the old gravel pit, thinning out
  // into the open reach below the overflow.
  path([[-2452,-2215],[-2434,-2234],[-2423,-2254],[-2410,-2263]],5.1,wet)
}
