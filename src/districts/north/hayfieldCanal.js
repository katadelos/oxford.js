import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {tree} from '../../landscape/trees.js'
import {run,shell,door,slate,oak} from '../central/highSouthStone.js'

// OS 25-inch, Swing Bridge at the end of the Hayfield gardens. Compare
// Oxford Inciter, A bridge too big on the Oxford Canal, 6 Aug 2007:
// bridge 239 was south of today's Frenchay crossing. Timber, pivot side,
// framing and approach levels are inferred. Modelled closed to boats.
const a=-555,b=-1683,turn=-.036,c=Math.cos(turn),s=Math.sin(turn)
const iron='#333537',timber='#8b704e',brick='#935441',top=-5.43
const ends=[]
function profile(x){
  const u=Math.max(0,(Math.abs(x)-6)/6)
  return top+(ends[Number(x>0)]-top)*u
}
export function hayfieldDeck(A,B){
  if(Math.abs(A-a)>13||Math.abs(B-b)>3)return null
  const x=c*(A-a)+s*(B-b),z=c*(B-b)-s*(A-a)
  if(Math.abs(x)>12||Math.abs(z)>1.67)return null
  return Math.max(profile(x),heightAt(...world(A,B)))
}

export function hayfieldCanal(g){
  const f=site(0,0,a,b,turn)
  for(const k of [-1,1])ends[Number(k>0)]=heightAt(...world(...f.point(k*12,0)))+.035
  const y=top-f.height
  for(const k of [-1,1]){
    f.box(k*5.95,y-1.21,0,2.16,1.46,4.07,brick)
    f.box(k*5.95,y-.48,0,2.25,.14,4.18,'#ac9579')
    for(let j=6;j<12;j++){
      const rise=profile(j*k+k)-profile(j*k)
      f.box((j+.5)*k,profile(j*k)-f.height+rise/2-.119,0,Math.hypot(1,rise)+.02,.239,3.36,'#a79881',0,Math.atan(rise*k))
    }
    f.box(0,y-.278,k*1.24,12.08,.325,.234,oak)
    f.box(0,y-.063,k*1.63,12.06,.267,.14,iron)
    for(let j=-3;j<=3;j++){
      f.box(j*1.94,y+.535,k*1.578,.112,1.15,.126,iron)
      if(j<3)f.beam(j*1.94,y+.16,k*1.577,(j+1)*1.94,y+1,k*1.577,.064,iron)
    }
    f.box(0,y+1.088,k*1.578,11.92,.116,.144,timber)
    f.obstacle(0,k*1.578,11.92,.146)
    f.cyl(-5.56,y-.273,k*1.003,.33,.33,.152,iron,12)
  }
  f.cyl(-5.54,y-.279,0,.81,.81,.258,iron,20)
  f.box(-7.47,y-.179,-1.56,4.18,.238,.2,oak)
  for(let j=0;j<49;j++)f.box((j-24)*12/49,y-.066,0,12/49-.008,.132,3.12,j%3?timber:'#82664d')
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
  for(const [u,v,h] of [[-533,-1390,14],[-512,-1389,13],[-547,-1405,11],
    [-540,-1421,10],[-513,-1376,10],[-571,-1689,14],[-566,-1675,9],
    [-548,-1672,11],[-545,-1665,8],[-558,-1648,13],[-549,-1607,14],
    [-544,-1559,9],[-536,-1526,11],[-540,-1490,13],[-540,-1448,8],
    [-529,-1363,12],[-536,-1332,15],[-543,-1294,12],[-557,-1246,14],
    [-568,-1209,11],[-571,-1180,13],[-580,-1133,12],[-604,-1073,14]]){
    tree(g,...world(u,v),h)
    for(let j=-2;j<=2;j++){
      const [x,z]=world(u+Math.sin(j*2+u)*1.24,v+j*1.6)
      g.ball(x,.461,z,1.57,1.14+.28*Math.cos(j+u),1.57,j%2?'#5c703c':'#516136')
    }
  }
  for(const [u,v] of [[-567,-1663],[-559,-1638],[-552,-1621],[-542,-1520],[-541,-1507],
    [-536,-1467],[-538,-1432],[-546,-1417],[-553,-1409],[-554,-1389],[-567,-1385],
    [-542,-1384],[-535,-1373],[-538,-1360],[-540,-1326],[-545,-1294],[-560,-1226],[-573,-1177],
    [-589,-1108],[-607,-1064],[-610,-1040],[-611,-973]])tree(g,...world(u,v),5.87+Math.abs(v%5))
}
