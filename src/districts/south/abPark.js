import {lancet,tip} from '../../colleges/collegeGothic.js'
import {masonry} from '../../architecture/materials.js'
import {site} from '../../core/site.js'
import {parkCircles} from '../../survey/abPark.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {parcel,path,oval,lawn} from '../../landscape/cover.js'
import {run,face,pitch,door,opening,stack,sides,pi,oak,iron,pane,slate,trim} from '../../architecture/range.js'
import {house,shell,outbuilding,boundary,belt,sash,bay,gable,stone,buff,lime,tile,brick,red,green} from '../east/oldHeadingtonFabric.js'
import {parkSchools} from './abParkSchools.js'

// Abingdon c.1910. OS Berkshire X.6 25-inch SU 49 97 and EA 1 m surface
// minus terrain. Dates below are postmarks in J Davis's Edwardian
// Postcards of Abingdon (postcards.fettle.org.uk). Plot divisions and
// roof types are interpretive where neither street view nor ridge survives.
export const abParkViews=[
  ['Albert Park',-1922,9118,353,13],
  ['Park Crescent',-1770,9155,345,1],
  ['Abingdon School',-1671,9197,340,5],
  ['St Michael and All Angels',-1865,9283,226,11],
  ['Trinity Wesleyan Church',-1754,9275,130,14],
  ["St Helen’s School",-2244,8821,338,5]
]

// Historic England 1001403, John Gibbs's 1865 Albert Memorial.
// Four steps, medallions, ornamented hexagonal shaft, standing figure.
// The reliefs, drapery and individual mouldings are schematic.
function memorial(){
  const f=site(0,0,...parkCircles[0].slice(0,2),-.135)
  const course=(y,h,r,R=r,c=buff)=>f.cyl(0,y+h/2,0,r,R,h,c,6)
  f.block(0,0,4.8,4.8)
  for(let i=0;i<4;i++)course(i*.17,.17,2.84-i*.27)
  course(.68,.38,1.49,1.91)
  course(1.06,2.84,1.38,1.38,stone)
  for(const y of [1.15,3.18,3.77,3.99])course(y,.16,1.59)
  course(4,.63,.91,1.43)
  course(4.63,6.67,.69,.88)
  for(const y of [4.52,4.88,8.07,10.92,11.27])course(y,.16,y<5?.99:.86)
  course(11.41,.74,1.26,.78)
  course(12.14,.27,1.37)
  course(12.41,.23,.81,.96)
  for(let i=0;i<6;i++){
    const a=face(f,0,0,(i+.5)*pi/3)
    a.box(0,2.12,1.2,.83,1.36,.09,'#8a7964')
    a.box(0,2.12,1.254,.7,1.24,.034,trim)
    a.cyl(0,3.53,1.23,.263,.263,.12,trim,16,0,pi/2)
    a.ball(0,3.54,1.34,.119,.177,.06,stone)
    for(const k of sides){
      a.cyl(.53*k,2.25,1.24,.088,.106,1.88,trim,8)
      a.beam(.46*k,4.61,.7,.34*k,11.34,.56,.074,trim)
      a.ball(.24*k,11.87,.945,.132,.31,.146,trim)
    }
  }
  for(const k of sides){
    f.beam(k*.17,12.62,k*.14,k*.13,13.53,0,.21,buff)
    f.beam(k*.34,14.19,0,k*.38,13.49,.18,.18,trim)
  }
  f.cyl(0,13.74,0,.36,.5,1.05,buff,10)
  f.ball(0,14.28,0,.422,.248,.277,trim)
  f.ball(0,14.71,.047,.224,.303,.23,buff)
  f.ball(0,14.81,.221,.089,.091,.099,buff)
}

// Town Council, Conduit House, Park Crescent. The door is on the
// east face, with a small gable and a cross on the swelling slate roof.
function conduit(){
  const f=site(0,0,-1780.2,9243.1,0)
  f.block(0,0,4.54,4.54)
  f.cyl(0,1.07,0,2.61,2.61,3.56,stone,6)
  f.cyl(0,2.76,0,2.69,2.69,.17,trim,6)
  f.cyl(0,3.36,0,1.82,2.86,1.08,tile,6)
  f.cyl(0,4.67,0,.16,1.82,1.54,tile,6)
  const b=face(f,2.27,0,pi/2)
  door(b,0,1.02,2.05,green)
  b.box(0,.065,.2,1.54,.13,.55,buff)
  pitch(face(b,0,-.51,pi/2),0,2.69,0,1.56,1.93,.76,tile,stone)
  f.ball(0,5.39,0,.25,.19,.25,trim)
  f.box(0,5.85,0,.15,.99,.15,buff)
  f.box(0,5.99,0,.16,.16,.69,buff)
}

function seat(x,z,t){
  const f=site(0,0,x,z,t)
  f.obstacle(0,0,2.41,.7)
  for(const a of [-1,0,1]){
    f.box(0,.47,a*.18,2.46,.073,.164,oak)
    f.box(0,.83+.15*a,-.31-a*.023,2.46,.132,.072,oak)
  }
  for(const k of sides){
    f.beam(k,.02,-.22,k,1,-.37,.079,iron)
    f.beam(k,.02,.24,k,.65,.19,.08,iron)
    f.box(k,.67,0,.073,.073,.61,iron)
  }
}

// HE 1001403 and the Albert Park views dated 19 Nov 1908, 4 Aug 1909.
// Paired paths cross on each side. Keep the vista open past the central
// lawn to St Michael's. The end panels each hold a single Wellingtonia.
function albert(s){
  parcel([[-2041,9305],[-2058,9164],[-2051,9131],[-2020,9100],[-1962,9082],[-1901,9072],
    [-1855,9069],[-1811,9081],[-1784,9119],[-1769,9168],[-1756,9263]],lawn)
  for(const [a,b,r] of parkCircles)oval(a,b,r-1.5,r-1.5,0,lawn)
  for(const [a,b] of parkCircles.slice(1,3))tree(s,a,b,26,0,true)
  memorial()
  conduit()
  outbuilding(-1909,9267,-1911,9257,5.1,2.57,1.45,red)
  for(const p of [[-1985,9264,.01],[-1957,9259,.02],[-1871,9250,.01],[-1833,9244,.05],
    [-1908,9088,pi],[-1951,9099,-.19],[-2039,9172,-1.57],[-1807,9182,1.52]])seat(...p)
  for(const points of [
    [[-2042,9250],[-2052,9178],[-2054,9148],[-2042,9124],[-2013,9106],[-1976,9090],[-1944,9082]],
    [[-1912,9079],[-1864,9075],[-1828,9080],[-1808,9089],[-1795,9103]],
    [[-1786,9135],[-1774,9188],[-1763,9234]],
    [[-2010,9297],[-1967,9290],[-1920,9283]],[[-1882,9276],[-1837,9268],[-1795,9262]],
    [[-2012,9150],[-2002,9126],[-1964,9108],[-1939,9107]],
    [[-1908,9100],[-1851,9102],[-1834,9115],[-1824,9134]],
    [[-1818,9180],[-1826,9205],[-1850,9218],[-1890,9223]],
    [[-1921,9231],[-1963,9242],[-1990,9237],[-2012,9204],[-2015,9175]]
  ])belt(s,points,11,13)
  for(const [a,b] of [[-2032,9160],[-1807,9124],[-2027,9227],[-1791,9205],[-1835,9265],[-1873,9266],
    [-1982,9279],[-1957,9276],[-1911,9077],[-1944,9082],[-2047,9203]])tree(s,a,b,16,0,true)
  for(const u of [-1,1]){
    for(let j=0;j<31;j++){
      const a=-2031+13*j,b=9314-.155*(a+2031)+u*7.96
      if(Math.min(...[-1899,-1744,-1636,-1576].map(x=>Math.abs(a-x)))>6)broadleaf(s,a,b,11.4+Math.sin(j))
    }
    for(let j=0;j<7;j++)broadleaf(s,-1941+1.4*j+u*4.9,8966+13*j,9.6)
  }
}

export function abPark(s){
  albert(s)
  parkSchools(s)
  parkChurches()
  villas(s)
}

// Abingdon Town Council history, St Michael and All Angels, and
// Valentine view from Park Road posted 23 June 1904. Scott's 1867
// church, quatrefoil clerestory and triple-open bellcote. The south
// porch leads onto the head of St Michael's Avenue.
function church(a,b,length,d,h,r,c,methodist){
  const f=site(0,0,a,b,-.15)
  const w=length/2
  masonry(f,0,h/2-.68,0,length,h+1.36,d,stone)
  f.block(0,0,length,d)
  pitch(f,0,h,0,length,d,r,c,stone)
  const west=face(f,-w,0,-pi/2),east=face(f,w,0,pi/2)
  for(const t of [west,east]){
    for(const k of sides){
      t.beam(k*(d/2+.1),h,.11,0,h+r+.16,.11,.23,trim)
      t.box(k*(d/2-.25),3.76,.37,.78,9.22,.88,buff)
      t.box(k*(d/2-.25),8.38,.39,.93,.23,1.11,trim,0,0,.44)
    }
    t.box(0,h+r+.63,.08,.16,1.47,.16,trim)
    t.box(0,h+r+.79,.08,.98,.17,.16,trim)
  }
  lancet(east,0,2.15,4.72,9.16,5,2.55)
  lancet(west,0,4.69,4.25,6.26,4,2.23)
  lancet(west,0,.07,3.11,4.05,1,1.47)
  door(face(west,0,.21),0,2.45,2.55,oak)
  for(const k of sides){
    const flank=face(f,0,k*d/2,k<0?pi:0)
    const wing=face(f,5.47,k*10.72,k<0?pi:0)
    wing.w=8.36
    // Only the roof continues into the nave.
    const depth=10.72-d/2
    masonry(wing,0,3.21,-depth/2,8.36,8.23,depth,stone)
    wing.block(0,-depth/2,8.36,depth)
    pitch(face(wing,0,-4.43,pi/2),0,7.32,0,8.86,8.43,5.21,c,stone)
    lancet(wing,0,1.36,4.06,8.47,3,2.1)
    for(const j of sides)wing.box(j*3.78,2.87,.32,.79,7.63,.9,buff)
    if(methodist){
      for(let i=0;i<4;i++){
        const u=k*(i*3.62-11.74)
        lancet(flank,u,1.91,2.19,6.85,3,1.36)
        flank.box(u+k*1.75,3.41,.38,.54,8.3,.84,buff)
      }
    }else{
      const aisle=face(flank,-7.4*k,4.07)
      masonry(aisle,0,1.74,-2.03,18.43,5.68,4.07,stone)
      aisle.block(0,-2.03,18.43,4.07)
      aisle.box(0,5.9,-2.08,18.77,.17,5.15,c,0,0,.558)
      for(let j=0;j<4;j++){
        const u=(j-1.5)*4.48
        lancet(aisle,u,1.25,1.49,2.59,2,.81)
        aisle.box(u+2.11,1.73,.29,.57,4.97,.76,buff)
        const x=u-7.4*k
        flank.cyl(x,8.36,.068,.76,.76,.196,trim,16,0,pi/2)
        for(const l of sides){
          flank.cyl(x+l*.31,8.36,.18,.262,.262,.071,pane,12,0,pi/2)
          flank.cyl(x,8.36+l*.31,.18,.262,.262,.071,pane,12,0,pi/2)
        }
      }
    }
  }
  return west
}

function parkChurches(){
  const t=church(-1889.9,9312.9,33.61,8.34,9.54,5.29,tile,false)
  t.box(0,15.74,.17,3.46,4.66,1.09,buff)
  for(const k of sides)lancet(face(t,0,.68),k*.74,14.39,.93,1.63,1,.42,true)
  lancet(face(t,0,.68),0,16.38,.87,1.48,1,.39,true)
  pitch(face(t,0,0,pi/2),0,18,0,2,3.59,1.85,tile,stone)
  t.box(0,20.06,0,.137,1.5,.14,trim)
  t.box(0,20.41,0,.88,.17,.14,trim)
  const porch=run(-1899.6,9325.3,-1896,9324.7)
  shell(porch,3.3,2.79,1.33,stone,tile)
  lancet(porch,0,.17,1.84,2.62,1,.78)
  door(face(porch,0,.21),0,1.47,1.9)
  path([[-1893,9345],[-1894,9330],[-1898,9325]],2)
  boundary([[-1910,9306],[-1873,9300]],.49,true)

  // Town Council, Trinity Church, Conduit Road. Woodman's Wesleyan
  // church of 1873–5 with Bath stone spire to 38 m. DSM captures
  // 34.6 m at its narrow head. Infer the Sunday School elevations.
  church(-1710,9316.9,25.28,12.14,9.77,6.45,slate,true)
  const spire=site(0,0,-1721.7,9311,-.15)
  spire.block(0,0,5.66,5.66)
  masonry(spire,0,8.56,0,5.66,18.84,5.66,stone)
  for(let i=0;i<4;i++){
    const v=face(face(spire,0,0,i*pi/2),0,2.83)
    for(const y of [1,6.52,11.23,16.81,17.79])v.box(0,y,.09,6.07,.21,.43,trim)
    for(const k of sides){
      v.box(k*2.46,6.13,.23,.66,14.61,.77,buff)
      lancet(v,k*.99,11.91,1.33,4.18,1,.94,true)
    }
    lancet(v,0,7.67,1.4,2.94,2,.86)
    if(i===2||i===3)lancet(v,0,1.76,2,3.59,2,1.04)
    tip(v,-2.52,17.4,.01,3.47,.58)
  }
  spire.cyl(0,27.53,0,.054,2.99,19.36,buff,8)
  for(const y of [18,19.33,22.31,27.1,32.26]){
    const r=(37.8-y)*.153
    spire.cyl(0,y,0,r,r+.08,.15,trim,8)
  }
  spire.cyl(0,37.51,0,.039,.12,1.06,iron,8)
  const hall=run(-1711.8,9366.3,-1689.4,9362.5)
  shell(hall,9.17,5.07,4.3,brick,slate)
  for(let i=-2;i<=2;i++)lancet(hall,i*4.19,1.04,2.23,3.5,3,.87)
  const entrance=face(hall,-hall.w/2,-4.58,-pi/2)
  lancet(entrance,0,3.54,3.13,3.69,3,1.14)
  door(entrance,0,1.81,2.72,green)
  outbuilding(-1698.7,9354.7,-1692.1,9353.8,12.9,4.3,2.3,brick)
  path([[-1733,9318],[-1723,9319]],2.5)
  path([[-1729,9361],[-1713,9361]],2)
}

// Individual paired and detached houses in the card dated 7 Oct
// 1907, with polychrome brick gables, hung bays, low walls and gates.
// Depths, asymmetrical rear returns and setbacks follow the OS. The
// precise pattern of each sash and private garden boundary is inferred.
function villa(a,b,A,B,d,h=6.31,style=0){
  const f=run(a,b,A,B)
  const w=f.w,u=w*.257,r=Math.min(d*.405,4.61),c=[red,brick,red,lime,brick][style]
  const back=shell(f,d,h,r,c,slate,style===1||style===3)
  for(const y of [.39,h*.5,h-.46])f.box(0,y,.051,w,.147,.14,style===3?buff:'#c49974')
  const side=style%2?-1:1
  const entry=style===3?0:-u*side
  door(f,entry,1.16,2.47,[green,'#50372a','#323945',oak,green][style])
  sash(f,entry,h-1.34,1.24,1.61)
  if(style===3){
    for(const k of sides){
      sash(f,k*w*.32,1.61,1.36,1.71)
      sash(f,k*w*.32,h-1.41,1.36,1.54)
    }
  }else{
    const x=u*side
    if(style!==2)gable(f,x,w*.47,h-.21,r+.31,c,d*.51)
    if(style===1||style===4)bay(f,x,h-.4,Math.min(w*.41,3.61))
    else{
      bay(f,x,h*.45,Math.min(w*.41,3.33))
      sash(f,x,h-1.34,1.58,1.59)
    }
    if(style!==2)opening(face(f,0,.24),x,h+.91,1.13,1.19,2)
    if(style===2)for(const k of sides){
      const g=face(f,k*u,0)
      g.box(0,h+.31,-.54,1.96,1.39,1.47,brick)
      gable(g,0,2,h+.91,1.14,brick)
      sash(face(g,0,.2),0,h+.24,1.31,1.19)
    }
  }
  for(const k of sides){
    const end=face(f,k*w/2,-d/2,k*pi/2)
    for(const y of [1.59,h-1.45]){
      sash(end,0,y,1.13,1.4)
      opening(back,u*k,y,1.24,1.39,2)
    }
    stack(f,k*(w/2-1.11),h+r-.31,-d/2,4,red)
  }
  return f
}

function villas(s){
  // St Michael's eastwards to Conduit Road and the smaller homes
  // at the eastern entrance, before the bend into Bath Street.
  for(const r of [
    [-1856,9303.3,-1866.7,9305,7.8,6.21,0],[-1839.6,9300.2,-1851.3,9302,8.74,6.44,3],
    [-1824.1,9298.1,-1834.8,9299.6,8.2,6.19,2],[-1808.8,9295.9,-1819.5,9297.4,8.51,6.31,1],
    [-1794.5,9292.7,-1804.5,9294.2,9.23,6.21,4],[-1779.4,9289.9,-1789.8,9291.3,10.18,6.51,0],
    [-1749.9,9284.8,-1766.6,9287.3,9.35,6.6,3],[-1712,9278.6,-1709.9,9292,8.53,5.94,1],
    [-1547.4,9259.1,-1539,9261,9.21,5.99,1],[-1536.3,9261.9,-1525.8,9262.6,8.17,6.12,0],
    [-1523,9262.4,-1512.4,9262.8,8.22,6.09,2],[-1508.2,9263.6,-1498,9263.8,8.5,6.01,1],
    [-1494.7,9263.3,-1484.9,9262,8.06,6.08,4],[-1479.3,9263,-1470,9263.2,8.53,6.34,2],
    [-2015,9332.4,-2030,9334.8,9.12,6.34,0],[-1985,9327.6,-2000,9330.1,8.62,6.68,2],
    [-1955,9324,-1972,9326,8.94,6.45,1],[-1747,9314,-1749,9301,9.24,5.85,0],
    [-1742,9344,-1743.4,9335,12.27,6.34,1],[-1738,9357,-1739,9346,8.42,6.22,3]
  ])villa(...r)
  for(const [a,b,d] of [[-1860,9312,11],[-1849,9311,8],[-1840,9311,8],[-1827,9309,8],[-1812,9308,7],[-1798,9305,8],[-1782,9302,7],[-2022,9343,7],[-1994,9339,7],[-1964,9336,6]])outbuilding(a+2,b,a-3.2,b+.77,d,4.71,1.83,brick)
  for(let i=0;i<6;i++)boundary([[-1867+15*i,9299.7-2.55*i],[-1857+15*i,9298.1-2.55*i]],.74,true)
  crescent(s)
  faringdon(s)
}

function crescent(s){
  // Northwest curve and the two sides of the Faringdon spur, including
  // the vicarage on its west. The small nursery sheds stand well back
  // behind the avenue, separated from its gardens by an access lane.
  for(const r of [
    [-2060,9074,-2048,9084,11.77,6.23,0],[-2017,9062,-2005,9057,16,7.08,1],
    [-1953,9034,-1955,9021,13.61,7.27,4],[-1914,9009,-1913,9027,12.91,6.97,0],
    [-1869.7,9035,-1858,9034.8,12.52,6.43,3],[-1829,9042,-1815,9047,12.9,6.68,2],
    [-1802,9057,-1790,9063,16.27,6.41,0],
    [-2068,9109,-2063,9099,13.4,6.6,3],[-2076,9133,-2072,9121,12,6.31,4],
    [-2083,9159,-2080,9151,8.9,6.11,0],[-2083.4,9168,-2083,9159.6,8.79,6.11,1],
    [-2083,9179.7,-2083,9170,9.67,6.87,2],[-2082.5,9190,-2083,9180,9.88,6.85,1],
    [-2082,9205,-2082.5,9193,11.4,6.25,3],[-2079.4,9233,-2081,9219,9.86,6.74,0],
    [-2076,9255,-2078,9242,12.2,6.43,4],[-2071,9279,-2072.9,9270,13.6,6.04,2],
    [-2066.4,9307,-2069,9292,10.31,6.94,1]
  ])villa(...r)
  for(const p of [
    [-1966,9019,-1968,8999,5.68],[-1957,9015,-1967,9016,4.44],
    [-1908,9009,-1896,9008,6.53],[-1869,9022,-1861,9021,9],
    [-1806,9036,-1801,9019,4],[-2030,9044,-2018,9039,5],
    [-2056,9070,-2042,9053,4],[-2085,9106,-2079,9092,5],
    [-2092,9154,-2090,9149,7],[-2092,9166,-2092,9163,6],[-2091,9229,-2092,9223,8.64],
    [-2089,9253,-2090,9246,9],[-2085,9274,-2086,9269,8.1],
    [-2025,9012,-2015,9009,3.7],[-1985,9001,-1975,8999,3],[-2045,9015,-2038,9013,4]
  ])outbuilding(...p,3.09,1.72,red)
  for(const [a,b,A,B] of [
    [-2086,9109,-2063,9117],[-2094,9135,-2073,9139],[-2117,9144,-2075,9150],
    [-2122,9167,-2075,9170],[-2128,9181,-2074,9180],[-2132,9211,-2070,9213],
    [-2136,9237,-2067,9234],[-2140,9263,-2060,9259],[-2145,9298,-2057,9284],
    [-2082,9086,-2059,9100],[-2030,9035,-2013,9085],[-2002,9032,-1991,9076],
    [-1948,8987,-1941,9056],[-1927,9058,-1931,8991],[-1884,9052,-1889,8992],
    [-1849,9051,-1843,9012],[-1812,9064,-1796,9012]
  ])boundary([[a,b],[A,B]],.91)
  path([[-2095,9022],[-2023,9009],[-1973,8996],[-1942,8993]],2.21)
  path([[-1935,9011],[-1923,9010],[-1923,9020],[-1914,9020]],2.54)
  path([[-1933,9037],[-1945,9038],[-1948,9023],[-1954,9024]],2.23)
  for(const [a,b] of [[-2098,9140],[-2109,9159],[-2110,9200],[-2101,9218],[-2097,9259],
    [-2092,9293],[-2108,9276],[-2079,9063],[-2021,9065],[-1990,9048],[-1974,9058],
    [-1954,9046],[-1923,9047],[-1906,9040],[-1872,9046],[-1839,9032],[-1809,9057],[-1789,9071]])tree(s,a,b,10.84)
}

function faringdon(s){
  for(const p of [
    [-2056,8858,-2030,8868,10.74,7.99,3],[-2009,8880,-1992.8,8883,11.91,7.26,0],
    [-1972,8887,-1952,8888.2,11.62,6.91,2],[-1933,8890,-1911,8893.5,13.14,7.41,1]
  ])villa(...p)
  for(const r of [[-2079.3,8847,-2068.8,8848.7,6],[-2019,8874,-2011,8876,8.88],
    [-1984,8876,-1974,8877,10.34],[-1980,8860,-1969,8860,5],[-1930,8873,-1924,8873,9.38],
    [-2089,8820,-2077,8823,3.13]])outbuilding(...r,4.11,1.93,red)
  path([[-2100,8916],[-2089,8906],[-2087,8864],[-2083,8837],[-2057,8843]],2.7)
  path([[-2047,8938],[-2066,8908],[-2068,8882],[-2060,8859]],2.31)
  path([[-2008,8949],[-2011,8902],[-2015,8889],[-2000,8881]],2.73)
  path([[-2011,8902],[-1991,8891],[-1968,8885]],2.54)
  belt(s,[[-2142,8814],[-2136,8862],[-2120,8893],[-2073,8915]],10.8,12)
  belt(s,[[-2091,8802],[-2017,8820],[-1942,8857]],9.31,13.41)
  belt(s,[[-2055,8905],[-2028,8915],[-1992,8931]],11.35,11)
  // Waste Court lies inside the fork of the north drives. Its eastern
  // frontage faces Bath Street.
  const w=villa(-1522.5,9057,-1530.3,9039.9,13.66,8.38,1)
  gable(w,-3.8,6.67,8.16,4.57,brick)
  house(-1530.5,9039.6,-1538.1,9027.5,6.94,7.49,3.61,red)
  for(const p of [[-1542.4,9018.8,-1546.4,9010.6,7.23],[-1549,9004,-1553.5,8993.8,5.35],
    [-1558,8991,-1561,8985,5.2],[-1583,9001,-1560,8990,4.1],
    [-1613,8954,-1603,8953,4.13]])outbuilding(...p,4.6,2.4,red)
  parcel([[-1745,8940],[-1619,8940],[-1548,9067],[-1718,9094]],lawn)
  belt(s,[[-1741,8956],[-1732,9027],[-1724,9082]],12,14)
  belt(s,[[-1683,8948],[-1624,8958],[-1584,9040]],12.8,14.9)
  belt(s,[[-1679,9064],[-1601,9075]],10.3,13)
}
