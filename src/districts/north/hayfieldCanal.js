import {world} from '../../survey/southRoads.js'
import {tree,shrub} from '../../landscape/trees.js'
import {shoreAt,towDistance} from '../../water/bankSurface.js'
import {random,treeSeed} from '../../landscape/v2/random.js'
import {run,shell,door,slate} from '../../architecture/range.js'

export function hayfieldCanal(g){
  const brick='#935441'
  // Small structures on the two landings, as on the OS. Uses unknown.
  for(const [x,z,X,Z,d] of [[-534.6,-1685.8,-526.3,-1686.5,5.19],
    [-540,-1405,-533,-1406.5,4.94],[-575.7,-1690.9,-579.7,-1702.9,4.15]]){
    const hut=run(x,z,X,Z)
    shell(hut,d,2.94,1.21,brick,slate)
    door(hut,0,1.12,2.19)
  }
  // Street View from Aristotle bridge (Apr 2026 X3Yjl73SF56DBfBWSYwdcw)
  // and the Frenchay crossing (oVdb7HZokHwGWSlUt2WerA). Use the wooded
  // banks as a guide to species and scale, keeping the working wharf clear.
  for(const [u,v,h] of [[-537,-1387,14],[-509,-1389,13],[-550,-1405,11],
    [-540,-1421,10],[-509,-1376,10],[-574,-1689,14],[-571,-1675,9],
    [-548,-1672,11],[-545,-1665,8],[-562,-1648,13],[-555,-1607,14],
    [-544,-1559,9],[-541,-1526,11],[-540,-1490,13],[-540,-1448,8],
    [-534,-1363,12],[-536,-1332,15],[-543,-1294,12],[-557,-1246,14],
    [-568,-1209,11],[-571,-1180,13],[-580,-1133,12],[-604,-1073,14]]){
    tree(g,...world(u,v),h)
    // Coppice spreads away from the bole, stopping short of the
    // towing line and the sloping face of the cut.
    const rand=random(treeSeed(u,v))
    for(let j=0;j<8;j++){
      const along=(rand()-.5)*7.8,across=(rand()-.5)*3.2
      if(Math.hypot(along,across)<.63)continue
      const a=u+across,b=v+along
      const room=Math.min(towDistance(a,b)-1.28,(shoreAt(a,b)?.distance??6)-.42)
      const size=Math.min(room*1.26,(.84+rand()*1.13)*(1-.024*along*along))
      if(size>.38)shrub(g,...world(a,b),size)
    }
  }
  for(const [u,v] of [[-567,-1663],[-563,-1638],[-556,-1621],[-542,-1520],[-541,-1507],
    [-536,-1467],[-538,-1432],[-546,-1417],[-553,-1409],[-554,-1389],[-567,-1385],
    [-542,-1384],[-535,-1373],[-538,-1360],[-540,-1326],[-545,-1294],[-560,-1226],[-573,-1177],
    [-589,-1108],[-607,-1064],[-610,-1040],[-611,-973]])tree(g,...world(u,v),5.87+Math.abs(v%5))
}
