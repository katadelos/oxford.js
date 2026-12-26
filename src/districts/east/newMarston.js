import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {roadside} from './newMarstonEdges.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {newMarstonPlots} from './newMarstonPlots.js'
import {newMarstonLand} from './newMarstonLand.js'
import {casements} from '../../core/sash.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {mainRoad,postOffice,somerset,tilehurstHouses} from './newMarstonFronts.js'
import {scoutHall,mission} from './newMarstonMission.js'
import {lamp} from '../central/pavement.js'
import {house,hip} from './oldHeadingtonFabric.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {run,face,shell,pitch,sash,opening,door,stack,trim,slate,oak,sides,pi,gradedSill} from '../../architecture/range.js'

// New Marston, 1913. The 25-inch plates are later than the settlement
// described in Kelly's 1913 directory. Omit the council estate, the
// 1927–28 school, the memorial and the terraces along Hugh Allen Crescent.
export const newMarstonViews=[
  ['William Street, New Marston',1881,-514,85,6,1.7],
  ['New Marston Scout Hall',1855.8,-511,175,8,1.7],
  ['Ferry Road',1723,-552.8,299,5,1.7],
  ['St Nicholas Mission Chapel',1678.2,-578.42,85,18,1.7],
  ['Edgeway Road',1783,-594,258,6,1.7],
  ['Tilehurst Cottages',1862,-950,49,5,1.7],
  ['Wadham College cricket ground',1624,-1034,324,5,1.7],
  ["Jack Straw's Farm",2069,-914,58,6,1.7],
  ['Cowley House',2383,-943,206,9,1.7],
  ['New Marston from above',1674,-367,38,-34,146]
]

const red='#9d503b',rust='#824534',buff='#bf996d',lime='#cdc0a0'
const iron='#303631',tile='#834333'
function casement(f,x,y,w,h,color){
  casements(f.box,x,y,0,w,h,'#394349',trim,color,2,3,1,f.cut?.(x,y,w,h))
  f.box(x,y+h/2+.09,.035,w+.25,.156,.17,color)
  f.box(x,y+h/2+.11,.06,.157,.202,.184,trim)
}

// OS SP52 07. Small ancillary ranges are identified by their left
// jamb end of the surveyed face. Leave low timber sheds blind on the
// garden side. Paired doors and the number of stalls are inferred.
function yard(f,d,eave,colour,roof){
  const from=f.survey(-f.w/2,0),to=f.survey(f.w/2,0)
  const id='new-marston/yard-'+from.map(a=>Math.round(Math.abs(a)*10)).join('-')
  const wall=material(colour===oak?'wood':colour==='#788e83'?'glass':'brick',colour)
  const rise=Math.min(d,f.w)*.372
  const {front,ends}=streetRange({id,period:1913,from,to,depth:d,eaves:eave,wall,gableEnds:sides,
    source:'OS 25-inch SP52 07, Headington and Cherwell sheets.',
    inferred:'Use, joinery, bays, height, finishes and side lights.',roof:{kind:'gable',rise,cover:roof}},f)
  const count=Math.max(1,Math.floor(f.w/4.55))
  for(let i=0;i<count;i++){
    const x=f.w*((i+.5)/count-.5),w=Math.min(2.53,f.w/count-.59)
    const sill=gradedSill(f,x,w),height=Math.min(2.23,eave-sill-.251)
    front.door({id:'pair-'+i,x,sill,width:w,height,paired:true,kind:'boarded',paint:'#5d402e'})
    front.box(x,sill+height+.094,.026,w+.308,.167,.191,oak)
    for(const k of sides){
      front.beam(x+k*(w/2-.11),sill+.21,.036,x+.08*k,sill+height-.24,.036,.079,'#866040')
      for(const y of [.24,height-.26])front.box(x+k*(w/2-.256),sill+y,.079,.421,.054,.039,iron)
    }
  }
  if(d>4)for(const k of sides)ends[k].opening({id:'light',kind:'casement',x:0,y:eave*.589,
    width:1.929,height:1.26,lights:3,rows:3})
  return ends
}

// SP 528 074–075. Headington History, Jack Straw's Lane, sale of the
// brickworks and six Tilehurst Cottages in 1911. Kelly's 1913 still
// lists Carter as a brickmaker. The crossed roof ranges are treated
// as nursery glass. Their association with the Kelseys is uncertain.
function tilehurst(s){
  tilehurstHouses(s)
  yard(run(1931.12,-947.98,1931.8,-973.19),7.74,3.31,red,slate)
  yard(run(1920.43,-928.61,1931.89,-927.41),9.8,3.87,red,tile)
  yard(run(1940.9,-987.23,1940.86,-981.85),6.79,3.54,rust,slate)
  yard(run(1929.36,-886.13,1941.55,-887.12),3.08,2.77,oak,slate)
  for(const [a,b,w,d] of [[1950,-998.53,9.47,31.09],[1965.9,-998.61,11.47,31.84],[1985.6,-999.92,6.7,30.31],[1992.9,-1000.13,6.74,30.15]]){
    const f=run(a,b,a+w,b-.09)
    f.block(0,-d/2,w,d)
    f.box(0,.013,-d/2,w,.965,d,rust)
    f.box(0,1.281,-d/2,w,1.671,d,'#819393')
    pitch(face(f,0,-d/2,pi/2),0,2.11,0,d,w,w*.239,'#859493',trim)
    for(const k of sides){
      const x=k*w/2
      for(let i=0;i<=22;i++){
        const z=-i*d/22
        f.box(x,1.273,z,.083,1.7,.079,trim)
        f.beam(x*1.021,2.18,z,0,2.18+w*.244,z,.084,trim)
      }
      for(let i=1;i<=4;i++)f.box(x*i/5,1.28,.059,.083,1.751,.07,trim)
    }
    f.box(0,1.027,.069,1.12,2.08,.126,'#4c5f53')
  }
  path([[1866,-985],[1915,-984],[1923,-976],[1935,-975]],2.77)
  path([[1935,-984],[1942,-993],[2006,-994]],2.24)
  parcel([[1899,-972],[1921,-974],[1919,-919],[1890,-920]],gravel)
  // Airing stacks in the open yard. Their number and height are inferred.
  for(let i=0;i<3;i++)for(let j=0;j<5;j++){
    const x=1899+6*i,z=-965+j*8
    const f=run(x,z,x+3.24,z+.17)
    for(let q=0;q<7;q++){
      const w=3.1-q*.18
      f.box(0,.11+q*.167,-1.03,w,.151,2.17-q*.124,(q+i+j)%2?rust:red)
    }
    f.box(0,1.27,-1.03,2.54,.122,1.91,oak)
    f.obstacle(0,-1.03,3.1,2.17)
  }
  for(const [a,b,A,B] of [
    [1863,-934,1901,-933],[1860,-925,1857,-903],[1857,-903,1917,-910],
    [1875,-991,1926,-992],[1945,-991,1983,-992],[1987,-992,2065,-996],
    [1949,-973,2010,-981],[1941,-910,1982,-911],[1983,-911,2048,-919],
    [1872,-1006,1896,-1007],[1903,-1017,1931,-1018]
  ])hedges(s,[[[a,b],[A,B]]])
  for(const [x,z,h] of [[1897,-907,7],[1904,-911,6],[1872,-931,9],[1881,-931,7],[1884,-989,9],
    [1906,-987,8],[1933,-1007,8],[1942,-1021,10],[1984,-981,6],[1991,-981,9],[2008,-983,7],
    [1946,-972,6],[1949,-951,8],[1943,-920,8],[1878,-889,9],[1863,-904,8]])tree(s,x,z,h)
}

// Stepped fence lines and outbuildings, SP 527–532 069–072. The
// densest line of mapped trees follows the cricket field south of
// Ferry Road. Keep the north side of the older lane in open pasture.
function plots(s){
  for(const [a,b,A,B,d] of [
    [1861.67,-515.87,1871.4,-516.85,4.13],
    [1963.53,-564.87,1972.72,-566.01,2.46],
    [1878.33,-464.4,1883.67,-464.84,4.36],
    [1893.44,-466.72,1899.84,-467.3,3.63],
    [1959.55,-471.1,1964.58,-471.71,6.4],
    [2119.11,-500.38,2123.2,-500.78,3.51],
    [1743.41,-571.31,1757.38,-564.77,5.17],
    [1757.41,-564.77,1767.16,-561.21,3.68],
    [1690.86,-518.17,1698.26,-513.29,3.03],
    [1756.31,-488.69,1759.32,-487.17,4.48],
    [1794.17,-484.71,1797.39,-484.44,2.21]
  ])yard(run(a,b,A,B),d,2.68,oak,slate)
  hedges(s,[
    [[1579,-665],[1574,-688],[1597,-671],[1615,-656]],
    [[1619,-653],[1634,-642],[1660,-623],[1685,-605]],
    [[1651,-607],[1660,-622],[1675,-642]],
    [[1709,-586],[1729,-572],[1743,-566]],
    [[1745,-562],[1771,-553],[1796,-548]],
    [[1668,-556],[1699,-531],[1726,-513],[1760,-494],[1791,-486]],
    [[1778,-539],[1788,-568],[1790,-572]],
    [[1791,-538],[1799,-546],[1802,-564]],
    [[1789,-482],[1817,-478],[1826,-475]],
    [[1865,-455],[1908,-462],[1968,-470],[2015,-474],[2072,-480],[2124,-486]],
    [[1865,-556],[1911,-561],[1959,-568],[2005,-574],[2061,-580],[2115,-588]],
    [[1925,-524],[1921,-561]],[[1992,-537],[1989,-569]],[[2059,-544],[2057,-577]],
    [[1990,-510],[1994,-481]],[[2062,-521],[2066,-481]],
    [[2127,-530],[2134,-482],[2138,-458],[2139,-410]],
    [[2124,-550],[2120,-585],[2116,-619],[2114,-650]],
    [[1790,-602],[1771,-615],[1742,-636],[1721,-651]],
    [[1861,-600],[1892,-604],[1907,-606],[1926,-609]],
    [[1863,-683],[1861,-715],[1858,-727]],[[1856.7,-731.6],[1853,-746],[1851,-770]],
    [[1853,-772],[1911,-783],[1921,-740],[1924,-688]],
    [[1804,-608],[1796.5,-699]],[[1795.55,-708],[1788,-761]],
    [[1801,-781],[1732,-793],[1681,-815]]
  ])
  for(const [x,y,h] of [
    [1578,-706,7],[1598,-699,6],[1615,-671,5],[1629,-652,6],[1656,-631,6],
    [1652,-587,7],[1673,-543,7],[1683,-533,8],[1703,-520,7],[1719,-509,8],
    [1730,-503,6],[1743,-497,7],[1751,-492,8],[1770,-483,10],[1784,-479,9],
    [1797,-473,7],[1810,-469,8],[1821,-466,7],[1827,-463,8],[1832,-458,9],
    [1725,-582,7],[1741,-574,8],[1763,-551,6],[1784,-546,10],[1801,-523,7],
    [1747,-587,6],[1754,-592,8],[1759,-581,9],[1793,-554,8],[1800,-561,7],
    [1810,-653,9],[1800,-694,8],[1798,-698,6],[1796,-716,8],[1805,-782,11],
    [1779,-787,8],[1744,-794,8],[1729,-801,9],[1784,-761,7],[1802,-615,7],
    [1862,-594,9],[1889,-607,8],[1904,-610,7],[1921,-610,10],[1932,-609,8],
    [1856,-760,8],[1864,-715,9],[1918,-734,11],[1926,-687,8],[1901,-782,9],
    [1854,-582,9],[1865,-566,8],[1875,-559,9],[1929,-554,8],[1931,-536,7],
    [1947,-568,7],[1973,-569,8],[1986,-566,9],[2019,-577,7],[2037,-577,9],
    [2061,-557,7],[2062,-546,8],[2078,-583,8],[2111,-585,7],[2119,-572,9],
    [2125,-552,7],[2132,-497,6],[2134,-476,9],[2129,-463,8],[2116,-483,7],
    [2075,-478,10],[2059,-485,9],[2030,-483,7],[1990,-475,8],[1986,-499,7],
    [1954,-489,5],[1930,-473,7],[1924,-496,6],[1901,-463,7],[1866,-460,9]
  ])broadleaf(s,x,y,h,h>8)
  // Sparse lighting at the crossroads and between the older pairs.
  // Lamp positions and hitching rail are inferred.
  for(const p of [[1829.2,-516.1],[1842.58,-502.91],[1876,-506.24],[1931,-510.93],
    [1988,-527.42],[2061,-537.5],[1773,-511.74],[1712,-553.98],[1772,-601.51]])
    lamp(p)
  const rail=run(1803.6,-518.85,1812.7,-517.61)
  for(let i=-2;i<=2;i++)rail.cyl(i*2,.396,0,.084,.14,1.62,iron,8)
  rail.box(0,.913,0,8.11,.083,.088,iron)
  rail.obstacle(0,0,8.11,.183)
}

function hedges(s,lines){
  for(const line of lines)laidHedge(s,line,1.18,{management:'trimmed',width:.72,
    species:{hawthorn:7,hazel:2,blackthorn:1}})
}

// SP 526 075. Oxford Journal Illustrated, 13 Oct 1909 issue 9132 p.6,
// photograph index, item 2, confirms Wadham's pavilion. Roof, boarding
// and verandah inferred from the stepped plan. The neighbouring Hertford
// field was not laid out until 1922 (Hertford College Magazine 1923 p.6).
function wadham(s,id){
  const from=[1600.2,-1052.36],to=[1610.4,-1060.98],f=run(...from,...to)
  const {front,ends,rear}=streetRange({id,period:1913,from,to,
    source:'SP526075. Oxford Journal Illustrated 13 October 1909, 9132 p.6 index item 2.',
    inferred:'Roof, glazing, verandah and boarding.',wall:material('wood','#9f7c56'),
    gableEnds:sides,depth:5.63,eaves:3.48,roof:{kind:'gable',rise:2.12,cover:tile}},f)
  front.door({id:'field',x:0,width:1.46,sill:.515,height:2.16,paired:true,kind:'glazed',paint:'#314e42'})
  for(const k of sides){
    for(const x of [2.67,5.1])front.opening({id:'field-'+x*k,kind:'casement',x:x*k,
      y:1.94,width:1.78,height:1.61,lights:3,rows:2})
    rear.opening({id:'vent-'+k,kind:'fixed',x:k*3.58,y:2.43,width:1.72,height:.73,lights:3,rows:2})
    const end=ends[k]
    end.opening({id:'return',kind:'casement',x:0,y:2.04,width:2.43,height:1.71,lights:4,rows:2})
    for(const j of sides)end.beam(j*2.92,3.44,.196,0,5.74,.196,.153,trim)
    end.box(0,4.17,.128,.66,.89,.11,oak)
    for(let j=-2;j<=2;j++)end.box(0,4.17+j*.158,.207,.71,.068,.062,trim)
  }
  f.box(0,-.048,1.14,f.w,.948,2.31,rust)
  f.block(0,1.147,f.w,2.294)
  f.box(0,.44,1.14,f.w+.29,.149,2.42,'#ab865d')
  f.box(0,3.21,1.251,f.w+.47,.16,2.87,slate,0,0,.241)
  f.box(0,2.84,2.59,f.w+.42,.204,.16,trim)
  for(let j=0;j<=5;j++){
    const x=(j-2.5)*2.52
    f.box(x,1.652,2.2,.128,2.463,.128,trim)
    for(const k of sides)f.beam(x,2.39,2.201,x+.417*k,2.834,2.201,.089,trim)
    if(j===2||j===5)continue
    for(const y of [.66,1.41])f.box(x+1.26,y,2.2,2.52,.094,.121,trim)
    for(let i=1;i<11;i++)f.box(x+i*.229,1.03,2.2,.064,.672,.062,trim)
  }
  for(let i=0;i<3;i++)f.box(0,.35-i*.147,2.49+i*.3,2.61,.183,.311,trim)
  yard(run(1610.83,-1061.26,1617.52,-1066.71),4.87,2.79,oak,tile)
  yard(run(1603.37,-1064.77,1607.49,-1068.47),2.31,2.38,oak,slate)
  const ground=[[1537,-947],[1599,-1070],[1767,-1001],[1718,-869]]
  parcel(ground,lawn)
  hedges(s,[[[1537,-947],[1718,-869],[1767,-1001]],[[1597,-1062],[1539,-951]],
    [[1623,-1062],[1655,-1048],[1715,-1023],[1762,-1004]]])
  path([[1590,-1068],[1595,-1065],[1597,-1058],[1601,-1049],[1608,-1053]],1.48)
  path([[1857,-953],[1827,-970],[1775,-999],[1725,-1024],[1620,-1068],[1616,-1069]],2.03)
  const wicket=run(1643,-954,1649,-952)
  parcel([wicket.point(-3,0),wicket.point(3,0),wicket.point(3,-23),wicket.point(-3,-23)],{colour:'#a19c5a',height:.02})
  for(const z of [-1.46,-21.58]){
    for(const x of [-.094,0,.094])wicket.cyl(x,.081,z,.022,.022,1.29,trim,6)
    wicket.box(0,.747,z,.226,.034,.034,trim)
    path([wicket.point(-1.9,z),wicket.point(1.9,z)],.14,{colour:trim,height:0,priority:13})
  }
  // The tennis court in the west corner appears on the revised sheet.
  // Date of the net and orientation of the playing lines approximate.
  const court=run(1549,-964,1570,-952)
  const line=(a,b,A,B)=>path([court.point(a,b),court.point(A,B)],.13,{colour:trim,height:0,priority:14})
  for(const x of [-11.89,-6.4,6.4,11.89])line(x,-5.7,x,-16.7)
  for(const z of [-5.7,-7.09,-15.31,-16.7])line(-11.89,z,11.89,z)
  line(-6.4,-11.2,6.4,-11.2)
  for(const z of [-4.81,-17.59])court.box(0,.379,z,.115,1.389,.113,oak)
  for(let j=0;j<=7;j++)court.box(0,.069+j*.124,-11.2,.027,.021,12.79,j===7?trim:iron)
  for(let j=0;j<87;j++)court.box(0,.47,-4.81-j*.148,.021,.876,.021,iron)
  court.obstacle(0,-11.2,.088,12.79)
  for(const [a,b,h] of [[1542,-948,7],[1564,-992,7],[1589,-1041,10],[1614,-1073,9],
    [1631,-1056,7],[1711,-1022,8],[1731,-1014,10],[1761,-1001,8],[1774,-997,9],
    [1792,-982,9],[1812,-976,8],[1827,-965,10],[1716,-876,9],[1687,-884,7]])broadleaf(s,a,b,h)
}

// OS SP 530–534 073–075. Oxford City, Headington Hill Conservation
// Area Appraisal, Part 3, historical commentary and Jack Straw's Lane.
// Former farm and orchard, then the buildings labelled Hillside. The
// modern houses in the Earth oblique replace the long stock ranges.
// Reconstruct the changing spans and yard entrances from the old plate.
function hillside(s){
  house(2081.16,-922.28,2089.11,-922.4,9.77,5.11,2.88,buff,1)
  yard(run(2076.34,-922.24,2080.84,-922.34),14.13,2.69,red,slate)
  yard(run(2081.09,-932.41,2086.43,-932.51),4.24,2.64,rust,tile)
  for(const [a,b,A,B,d,h,c] of [
    [2098.12,-970.77,2107.21,-970.72,7.61,3.58,rust],
    [2107.25,-978.33,2107.42,-950.09,6.99,4.18,red],
    [2114.38,-974.56,2126.05,-974.34,3.74,3.11,oak],
    [2114.46,-959.84,2126.19,-959.76,4.34,3.18,red],
    [2103.13,-949.97,2103.35,-922.55,6.32,3.21,rust],
    [2109.77,-949.8,2109.94,-927.92,4.81,2.97,oak],
    [2110.02,-922.78,2117.07,-924.48,3.23,2.51,red]
  ])yard(run(a,b,A,B),d,h,c,c===red?tile:slate)
  path([[2096,-917],[2097,-945],[2096,-965],[2105,-965]],3.64)
  path([[2084,-916],[2084,-922]],1.4)
  parcel([[2090,-922],[2101,-922],[2101,-947],[2091,-945]],gravel)
  for(let i=0;i<5;i++)for(let j=0;j<7;j++){
    if((i===3||i===4)&&j>=5)continue
    const x=2049+i*9+Math.sin(i+2*j)*1.93,z=-989+8.55*j+Math.sin(5*i-j)*1.57
    broadleaf(s,x,z,4.66+(i*7+j)%4,(i+j)%2===1)
  }
  const villa=house(2277.2,-979.81,2289.74,-979.81,17.86,5.78,3.17,lime,1,'villa')
  for(const k of sides){
    const side=face(villa,k*6.27,-8.93,k*pi/2)
    for(const y of [1.47,4.56])for(const x of [-6.27,-2.13,2.13,6.27])sash(side,x,y,1.27,1.73,2)
  }
  house(2265.3,-979.86,2277.12,-979.86,8.36,4.69,2.71,buff)
  yard(run(2289.93,-983.48,2294.96,-983.49),5.92,3.27,rust,slate)
  yard(run(2295.17,-979.75,2309.61,-979.18),5.09,3.15,red,tile)
  path([[2308,-945],[2309,-955],[2309,-968],[2303,-972],[2294,-972],[2285,-975],[2284,-980]],2.65)
  path([[2256,-945],[2257,-975],[2258,-1007]],1.98)
  hedges(s,[[[2044,-995],[2087,-998],[2094,-1043]],[[2088,-990],[2091,-942],[2076,-941],[2076,-924]],
    [[2126,-978],[2127,-927],[2181,-937],[2232,-945],[2254,-948]],
    [[2233,-945],[2236,-1011],[2258,-1014],[2294,-1015]],
    [[2260,-948],[2271,-949],[2304,-949]],[[2313,-949],[2314,-979],[2306,-1000]],
    [[2314,-979],[2386,-975],[2385,-948]]])
  for(const [a,b,h] of [[2024,-986,7],[2033,-972,7],[2034,-935,9],[2070,-937,9],[2090,-958,8],
    [2112,-987,10],[2130,-957,9],[2129,-939,7],[2148,-936,8],[2184,-941,10],[2217,-947,9],
    [2239,-981,9],[2251,-976,7],[2251,-950,10],[2268,-954,8],[2281,-952,9],[2292,-956,9],
    [2300,-957,8],[2316,-966,11],[2320,-954,10],[2332,-954,9],[2354,-953,8],[2381,-951,11]])
    broadleaf(s,a,b,h,h>8)
}

// Cowley House on the 1898 revision. Earth SP 53369 07420 shows
// the twin hipped ridges and cross-wing. EA DSM–DTM ridge 9.0–9.6 m.
// The Italianate detail and carriage entrance are interpreted from
// the city appraisal. Omit the later flat-roof additions to the west.
function cowley(s){
  const f=run(2360.1,-904.45,2375.88,-904.09),w=f.w,d=15.31,h=7.46
  const range=(p,u,v,y,r)=>{
    p.box(0,y/2-.93,-v/2,u,y+1.86,v,red)
    p.block(0,-v/2,u,v)
    p.box(0,y-.04,-v/2,u+.36,.173,v+.35,trim)
    hip(p,u,v,y,r,slate)
  }
  for(const k of sides){
    range(face(f,k*w/4,0),w/2,d,h,2.1)
    const end=face(f,k*w/2,-d/2,k*pi/2)
    for(const x of [-5.31,-1.78,1.78,5.31])
      for(const y of [1.98,5.58])casement(end,x,y,1.37,2.13,buff)
    for(let j=0;j<15;j++)f.box(k*(w/2-.17),.32+j*.477,.062,j%2?.45:.71,.419,.18,trim)
    for(const x of [2.98,5.61])for(const y of [1.94,5.49])casement(f,x*k,y,1.41,2.12,buff)
    stack(f,k*4.14,9.04,-12.62,4,rust)
    f.cyl(k*1.57,1.73,1.46,.153,.198,3.43,trim,12)
    for(const y of [.15,3.3])f.box(k*1.57,y,1.46,.49,.246,.49,trim)
  }
  door(f,0,1.59,2.95,'#345042')
  casement(f,0,5.49,1.66,2.17,buff)
  f.box(0,3.56,.891,4.13,.29,1.96,trim)
  f.box(0,3.79,.891,4.32,.191,2.16,slate)
  f.obstacle(0,.789,3.45,1.69)
  const back=run(2375.84,-934.15,2363.14,-934.45)
  for(const k of sides){
    range(face(back,k*3.18,0),6.36,14.69,7.08,1.97)
    const side=face(back,k*6.36,-7.34,k*pi/2)
    for(const x of [-5.27,-1.83,1.83,5.27])for(const y of [1.87,5.33])sash(side,x,y,1.36,1.92,2)
    for(const x of [1.53,4.49])for(const y of [1.87,5.33])sash(back,k*x,y,1.36,1.92,2)
  }
  yard(run(2375.8,-937.36,2363.17,-937.66),3.21,3.54,rust,slate)
  const coach=run(2436.1,-913.25,2450.32,-912.05)
  const gables=yard(coach,10.57,4.58,red,tile)
  for(const k of sides){
    const end=gables[k]
    end.opening({id:'loft',x:0,y:5.63,width:1.39,height:1.61,kind:'casement',lights:2,rows:3})
    for(const j of sides)end.beam(5.41*j,4.54,.145,0,8.62,.145,.173,trim)
  }
  yard(run(2445.31,-923.16,2450.32,-922.69),8.21,3.2,red,slate)
  yard(run(2415.63,-927.64,2437.48,-926.43),6.61,2.47,'#788e83','#79898b')
  path([[2388,-942],[2386,-934],[2387,-910],[2384,-904],[2375,-899],[2368,-900],[2368,-903]],2.98)
  path([[2386,-910],[2417,-907],[2440,-908],[2445,-912]],2.12)
  for(const [x,z,X,Z] of [[2317,-939.49,2361,-939.24],[2361,-939.24,2385,-938.39],
    [2391,-937.98,2439,-935.39],[2444,-935.12,2451,-934.61]]){
    const base=run(x,z,X,Z),n=Math.ceil(base.w/6)
    for(let i=0;i<n;i++){
      const p=run(...base.point(base.w*(i/n-.5),0),...base.point(base.w*((i+1)/n-.5),0))
      p.box(0,.51,0,p.w,3.06,.348,red)
      p.box(0,2.068,0,p.w+.04,.147,.45,rust)
      p.box(-p.w/2,.635,0,.51,3.263,.513,red)
      p.box(-p.w/2,2.28,0,.6,.148,.59,trim)
      p.obstacle(0,0,p.w,.42)
    }
  }
  hedges(s,[[[2334,-938],[2331,-880]],[[2379,-939],[2377,-909]],[[2393,-902],[2426,-901],[2437,-899]]])
  for(const [x,z,h] of [[2321,-936,12],[2332,-932,9],[2344,-934,11],[2354,-934,14],[2357,-926,9],
    [2354,-912,9],[2347,-893,12],[2354,-886,11],[2365,-894,8],[2378,-895,9],[2381,-931,11],
    [2399,-934,9],[2406,-931,14],[2411,-919,8],[2419,-917,9],[2425,-886,10],[2438,-897,12]])
    broadleaf(s,x,z,h,h>10)
}

// Harberton House and its gate lodge by 1909 (Oxford City, Headington
// Hill Conservation Area Appraisal, Part 3). East and south planting
// follows SP 532–533 071–072. Jean Cottage served High Wall by the
// 1911 census (Headington History, Pullens Lane). The modern Earth
// view shows the old cottage plan and canopies, but Rolfe Place has
// replaced Harberton itself. Its bay heights and materials are inferred.
function harberton(s){
  const lodge=run(2313.37,-781.96,2316.01,-772.67)
  const rear=shell(lodge,5.67,3.78,2.84,red,tile)
  for(const p of [lodge,rear]){
    p.box(0,3.048,.04,lodge.w,1.42,.088,rust)
    door(p,0,1.13,2.19,oak)
    for(const k of sides)opening(p,k*2.67,1.544,1.81,1.53,3,3)
  }
  for(const k of sides){
    const g=face(lodge,k*lodge.w/2,-2.835,k*pi/2)
    g.box(0,3.201,.071,5.67,1.188,.162,rust)
    for(const j of sides)g.beam(2.98*j,3.61,.22,0,6.76,.22,.16,trim)
    opening(g,0,4.43,1.52,1.36,2,3)
    opening(g,0,1.54,1.83,1.51,3,3)
  }
  stack(lodge,2.18,6.13,-2.83,3,rust)
  const main=house(2323.1,-704.83,2339.5,-709.11,9.29,6.62,3.61,red,1,'bay')
  for(const k of sides){
    const end=face(main,k*main.w/2,-4.65,k*pi/2)
    opening(end,0,7.55,1.56,1.62,2,3)
    for(const j of sides){
      end.beam(4.82*j,6.48,.173,0,10.38,.173,.173,trim)
      if(k>0)for(const y of [1.67,4.92])opening(end,j*2.34,y,1.74,1.7,3,3)
    }
  }
  house(2319.44,-722.47,2321.71,-713.92,10.97,6.38,3.47,rust,1,'bay')
  house(2339.71,-709.22,2349.22,-711.7,6.87,4.17,2.23,red)
  const cottage=house(2265.81,-649.42,2247.39,-650.18,6.98,5.18,2.74,red,1)
  house(2247.19,-628.62,2266.04,-627.84,7.17,5.3,2.7,rust,1)
  const link=run(2254.14,-642.72,2253.82,-635.63)
  yard(link,10.96,4.26,rust,tile)
  stack(cottage,3,7.47,-3.49,2,rust)
  yard(run(2210.14,-652.21,2225.72,-651.52),5.32,2.83,rust,slate)
  yard(run(2200.94,-654.16,2205.06,-653.92),4.18,2.42,oak,slate)
  path([[2294,-781],[2304,-776],[2313,-757],[2323,-744],[2326,-733],[2317,-729],[2322,-724]],2.78)
  path([[2316,-754],[2335,-743],[2353,-729],[2351,-716],[2347,-712]],2.08)
  path([[2117,-546],[2159,-559],[2205,-563],[2242,-562],[2243,-620],[2244,-639],[2254,-639]],1.74)
  path([[2243,-621],[2258,-622],[2267,-622],[2267,-648],[2336,-645],[2389,-642]],1.59)
  path([[2267,-622],[2267,-565],[2280,-555],[2365,-546]],1.52)
  hedges(s,[[[2109,-669],[2104,-729],[2101,-785]],[[2113,-649],[2162,-657],[2200,-660],[2262,-656],[2359,-653]],
    [[2210,-649],[2210,-623],[2239,-622]],[[2210,-623],[2211,-564],[2238,-564]],
    [[2245,-563],[2263,-562],[2266,-621]],[[2237,-765],[2253,-734],[2258,-658]],
    [[2323,-772],[2338,-748],[2349,-740]],[[2369,-777],[2379,-750],[2371,-695],[2361,-653]],
    [[2274,-638],[2273,-604],[2359,-597],[2361,-638]]])
  for(const [x,z,h] of [[2114,-751,8],[2108,-732,11],[2118,-719,9],[2114,-707,9],[2119,-695,10],
    [2115,-686,10],[2117,-676,8],[2230,-755,9],[2238,-757,8],[2240,-746,9],[2266,-724,11],
    [2261,-711,10],[2270,-699,9],[2261,-685,11],[2270,-673,12],[2263,-661,10],[2281,-792,10],
    [2303,-788,9],[2325,-784,10],[2335,-762,8],[2349,-723,9],[2358,-714,11],[2361,-707,9],
    [2331,-700,10],[2337,-698,8],[2357,-688,10],[2269,-615,8],[2269,-613,10],[2241,-566,9],
    [2221,-570,7],[2189,-572,10],[2163,-565,8],[2137,-555,9],[2143,-580,11],[2132,-588,7]])
    broadleaf(s,x,z,h,h>9)
  for(let i=0;i<9;i++)for(let j=0;j<5;j++){
    if((j===0&&i<2)||(j===3&&i%3===1))continue
    const x=2278+i*9.44+Math.cos(i+j)*2.4,z=[-669,-659,-639,-627,-610][j]+Math.sin(i+j*4)*2.67
    const h=6+(3*i+j*2)%7
    if((i+j)%3)tree(s,x,z,h)
    else broadleaf(s,x,z,h,true)
  }
}

export function newMarston(s){
  newMarstonPlots(s,{
    william:'new-marston-william/',ferry:'new-marston-ferry/',edgeway:'new-marston-edgeway/'
  })
  mainRoad(s)
  postOffice('new-marston/post-office')
  somerset(s,'new-marston/somerset')
  scoutHall('new-marston/scout-hall')
  mission('new-marston/mission')
  tilehurst(s)
  newMarstonLand(s)
  roadside(s)
  wadham(s,'new-marston/wadham')
  hillside(s)
  cowley(s)
  harberton(s)
  plots(s)
}
