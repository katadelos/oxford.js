import {placed} from '../../core/placement.js'
import {onRailway} from '../../rail/line.js'
import {tree} from '../../landscape/trees.js'
import {face,opening,stack,pitch,sides,pi,trim,oak,brick,iron,slate} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'

const tile='#854d38',board='#845b3d',blue='#25394a',pale='#dccba6'
// OUBC, 1884 reconstruction. Council 05/00893/FUL, §§13–14:
// Scott's brick lower storey, framed upper floors, tiled pitches and
// tall stacks. OS 25-inch footprint. Gallery and bay rhythm conjectural.
function university(s){
  const level=s.level(895,1401),f=face(level,905.5,1395,2.25)
  masonry(f,0,1.2,-13.6,20.8,5.74,27.2,brick,0,'brick')
  f.block(0,-13.6,20.8,27.2)
  f.box(0,5.96,-13.6,21.12,3.85,27.43,pale)
  for(const k of sides){
    const side=face(f,10.56*k,-13.6,k*pi/2)
    for(let i=-3;i<=3;i++){
      const x=i*3.8
      opening(side,x,6.07,2.39,1.72,4,1,oak)
      opening(face(side,0,-.16),x,2.43,1.51,1.49,3,2)
      for(const j of sides)side.box(x+j*1.78,6,.075,.18,3.91,.18,oak)
    }
    for(const h of [4.1,4.92,7.27,7.79])side.box(0,h,.097,27.67,.19,.22,oak)
    const roof=face(f,k*5.27,-13.6,pi/2)
    pitch(roof,0,7.88,0,28.2,10.54,4.65,tile,pale)
    for(const z of [-27.75,.55]){
      const g=face(f,k*5.27,z,z>0?0:pi)
      for(const j of sides){
        g.beam(5.43*j,7.73,.1,0,12.62,.1,.29,oak)
        g.beam(4.47*j,7.91,.115,1.53*j,10.21,.115,.17,oak)
        g.box(1.55*j,9.37,.1,.19,3.08,.2,oak)
      }
      g.box(0,7.9,0,10.67,.27,.38,oak)
      g.box(0,11.91,.06,.18,2.59,.2,oak)
      opening(g,0,9.42,2.48,1.82,4,1,oak)
    }
    for(const z of [-5.4,-21.17]){
      masonry(f,k*8.94,9.2,z,1.44,5.94,1.12,brick,0,'brick')
      stack(f,k*8.94,12.19,z,4,brick)
    }
  }
  for(const z of [0,-27.2]){
    const wall=face(f,0,z,z?pi:0)
    for(const x of [-7.8,-2.6,2.6,7.8]){
      wall.box(x,1.54,.053,4.57,4.12,.16,oak)
      for(const k of sides){
        wall.box(x+k*1.09,1.54,.16,2.13,4.08,.15,board)
        wall.beam(x+k*2.09,.25,.25,x+k*.09,2.99,.25,.134,oak)
        for(const y of [.43,2.94])wall.box(x+k*1.1,y,.254,2.12,.135,.104,oak)
      }
      opening(wall,x,3.35,4.06,.51,7,0,oak)
      opening(face(wall,0,.12),x,6.21,3.89,2.06,6,1,oak)
    }
    for(let i=-2;i<=2;i++)wall.box(i*5.18,6.02,.19,.28,3.92,.35,oak)
    for(const y of [4.05,5,7.58])wall.box(0,y,.18,21.16,.21,.39,oak)
  }
  f.box(0,4.05,1.07,21.28,.26,2.43,oak)
  for(let j=-4;j<=4;j++){
    const x=2.6*j
    f.box(x,5.96,2.15,.155,3.82,.16,trim)
    if(j%2===0)f.box(x,1.5,2.15,.21,5.29,.22,oak)
    for(const k of sides)f.beam(x,7.05,2.15,x+k*.76,7.81,2.15,.14,trim)
  }
  f.box(0,7.89,1.22,21.5,.17,2.61,tile)
  f.box(0,5.18,2.17,21.04,.12,.16,oak)
  for(let j=-51;j<=51;j++)f.box(j*.201,4.67,2.16,.064,.99,.06,trim)
  f.sign('O. U. B. C.',0,4.06,2.33,4.82,.52,blue,trim)
  f.cyl(0,9.14,2.16,.042,.09,10,trim,9)
  f.box(1.04,13.5,2.15,2.08,1.06,.048,blue)
  // River steps and the low floating landing, clear of the towpath.
  const landing=placed(f,0,-9.14-level.height,0,0)
  landing.box(0,.12,19.2,25,.39,3.5,board)
  for(let i=0;i<6;i++)landing.box(0,.33+i*.17,17.3-i*.51,17,.42,.53,oak)
  for(let j=-3;j<=3;j++)landing.cyl(j*4,.13,20.98,.12,.15,1.92,iron,7)
  for(const x of [-6,6]){
    for(const k of sides)landing.box(x,.51,19.1+k*.36,9.4,.26,.074,oak)
    for(let i=-4;i<=4;i++)landing.box(x+i,.56,19.1,.157,.08,.76,board)
  }
}

// Longbridges, Oxford sheet, south of East Wick Farm. Timber boat sheds
// and field gates are reconstructed from the plan, without a named tenant.
function sheds(s){
  const level=s.level(1148,1790)
  const bridge=placed(level,1148,1790,-.524,-8.07-level.height)
  bridge.box(0,-.18,0,24,.34,2.97,board)
  for(const k of sides){
    bridge.box(0,1.1,k*1.39,24,.12,.12,oak)
    bridge.box(0,.51,k*1.39,24,.1,.08,oak)
    for(let j=-4;j<=4;j++)bridge.box(j*2.92,-.49,k*1.39,.17,3.47,.18,oak)
  }
  for(const [x,z,a,w,d] of [[1098,1749,2.14,11,13],[1121,1788,1.92,9.3,17],[1124.5,1797,1.92,9,17]]){
    const p=face(s.level(x,z),x,z,a)
    p.box(0,1.37,-d/2,w,4.79,d,board)
    p.block(0,-d/2,w,d)
    pitch(face(p,0,-d/2,pi/2),0,3.76,0,d+.46,w+.18,2.67,slate,board)
    for(const k of sides){
      p.box(k*w*.233,1.59,.1,w*.44,3.58,.23,green)
      p.beam(k*.25,.26,.27,k*w*.43,3.04,.27,.129,oak)
      p.beam(0,6.49,.18,k*w*.53,3.58,.18,.2,trim)
      const side=face(p,k*w/2,-d/2,k*pi/2)
      for(const j of [-1,0,1])opening(side,j*4.04,2.51,2.16,1.07,4,1,oak)
    }
    opening(p,0,4.46,1.56,.8,3,0)
  }
}
const green='#485443'
// Uneven field divisions and clipped willows, rather than a continuous
// avenue. OS plots 28, 36 and 42. Planting density is interpretive.
export function boundary(s,points,kind){
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[x,z]=points[j],w=Math.hypot(x-a,z-b)
    const f=face(s,(a+x)/2,(b+z)/2,Math.atan2(b-z,x-a))
    const n=Math.ceil(w/(kind==='willows'?9.7:4.6)),step=w/n
    for(let i=0;i<n;i++){
      const u=(i+.5)*step-w/2,r=Math.sin(a*7+z*.4+i*19.83)
      if(onRailway(...f.point(u,0)))continue
      if(kind==='rail'){
        for(const h of [.51,1.04])f.box(u,h,0,step,.1,.1,oak)
        f.box(u-step/2,.49,0,.153,1.41,.15,oak)
        continue
      }
      if(kind==='willows'){
        if(r>-.25)tree(s,...f.point(u,1.12*r),6.7+4.32*r)
        if(r<.22)continue
      }
      f.ball(u,.61,.34*r,step*.79,.98+.24*r,1.31+r*.36,r>.23?'#606039':'#505736')
      if(kind==='hedge'&&r>.977)tree(s,...f.point(u,-1),6.21+r*3)
    }
  }
}
export function isisFields(s){
  university(s)
  sheds(s)
  for(const line of [
    [[561,1282],[709,1210]],[[580,1490],[644,1462],[718,1444],[742,1449],[789,1431],[873,1362]],
    [[778,1461],[804,1533],[969,1696],[1032,1764],[1090,1735]],
    [[694,1759],[893,1685],[970,1696]],[[886,1691],[942,1924],[1008,1906]],
    [[779,1973],[977,1914]],[[1032,1764],[1077,1985],[1090,2088]],
    [[-511,1289],[-438,1195],[-370,1102]], [[-148,1260],[-31,1212],[106,1178],[195,1287]],
    [[-140,1337],[-49,1412],[33,1455]],[[54,1449],[111,1469],[191,1483],[184,1518],[143,1569]],
    [[57,1435],[77,1379],[146,1361],[206,1327],[267,1297]],
    [[-38,1872],[42,1799],[146,1736]],[[134,2084.3],[205,2103],[312,2110],[377,2071]]
  ])boundary(s,line,'hedge')
  for(const line of [
    // The pavilion path opens onto the towpath by the sluice.
    [[548,1096],[651,1171],[706.75,1211.79]],[[709.71,1213.96],[733,1231],[847,1322],[894,1371]],
    [[919,1410],[969,1489],[1002,1566],[1061,1665],[1103,1733]],
    [[860,1409],[899,1456],[935,1427]],
    // Leave the gap between the terrace ends at the head of the cut.
    [[219,984],[220.31,993.9]],[[220.86,998.2],[230,1067],[244,1155],[260,1248]],
    [[-210,914],[-221,978]],[[-194,1024],[-162,1099],[-116,1102],[-23,1094],[24.1,1077.06]],[[28.6,1075.44],[91,1053],[169,1027]],
    [[-177,1154],[-109,1269],[-19,1423],[78,1584],[152,1706],[256,1881]],
    [[114,1569],[197,1603],[256,1623],[288,1644]],[[324,1686],[364,1739],[393,1840]]
  ])boundary(s,line,'rail')
  for(const line of [
    [[126,1571],[190,1598],[240,1618],[277,1652],[306,1675]],
    [[350,1705],[381,1748],[392,1787],[404,1836]],[[414,1861],[425,1912],[422,1945],[399,1959],[374,1954]],
    [[231,1851],[259,1904]],[[309,1934],[354,2011],[424,2131]],
    [[-315,917],[-233,894],[-165,881]], [[-143,951],[-97,987]],[[19,1012],[58,968],[83,937],[103,919],[170,892]],
    [[-307,1284],[-252,1238],[-206,1211]],[[-119,1141],[-54,1130],[3,1179],[75,1174]],
    [[-325,1457],[-204,1513],[-142,1581]],[[56,1463],[184,1507]],
    [[584,1118],[648,1165]],[[753,1243],[844,1319]],[[853,1410],[889,1454]],
    [[983,1521],[1028,1618],[1081,1705]],[[1120,1824],[1132,1860]],
    [[994,1333],[1034,1392],[1067,1498],[1130,1586],[1191,1689]]
  ])boundary(s,line,'willows')
}
