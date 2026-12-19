import {run,face,opening,pediment,door,stack,arch,trim,slate,sides,pane} from '../central/highSouthStone.js'
import {house,shell,sign,boundary,stone,lime,tile,brick,red,buff,sash,green,gable} from '../east/oldHeadingtonFabric.js'
import {ockCivic} from './abOckCivic.js'
import {ockYards} from './abOckYards.js'

// Abingdon c.1910, OS Berkshire X.6 and adjacent sheets, NLS 25-inch.
// See Abingdon Area Archaeological and Historical Society, Ock Street
// (and The Square) Listed Buildings, numbers as below. Public houses
// matched to mapped PHs using Pub History's Abingdon 1911 census
// extracts. Some former inns are houses by this date. Shop fittings,
// colours and party walls on the unlisted stretches are inferred.
export const abOckViews=[
  ['Ock Street',-1456,9448,261,3,1.65],
  ['The Clock House',-1489,9452,228,14,1.65],
  ['Abingdon Baptist Chapel',-1551,9436,352,8,1.65],
  ['Tomkins Almshouses',-1705,9510,339,5,1.65],
  ['United Brewery',-1527,9568,116,9,1.65],
  ['Tower Brewery',-1976,9608,105,6,1.65],
  ['The White Horse, Ock Street',-2140,9534,339,6,1.65]
]

const wine='#592e2a',blue='#414954',umber='#67412f'
function shop(f,x,w,colour){
  const p=face(f,x,0)
  p.box(0,1.47,.12,w,3,.26,colour)
  const width=w-1.86
  p.box(-.64,1.46,.28,width,1.97,.08,pane)
  for(let j=0;j<=4;j++)p.box(-.64+width*(j/4-.5),1.46,.35,.073,2.04,.11,trim)
  p.box(-.64,2.05,.36,width,.073,.09,trim)
  p.box(-.64,.44,.31,width+.17,.095,.25,colour)
  for(const y of [2.58,3.02])p.box(0,y,.34,w+.12,.093,.38,trim)
  p.box(0,2.79,.32,w,.39,.16,colour)
  door(face(p,0,.26),w/2-.8,.97,2.27,colour)
  for(const k of sides)p.box(k*(w/2-.07),1.31,.33,.18,2.68,.26,colour)
}

// Each end point marks a step, a passage mouth or a change of ridge.
// Roof dormers break the eaves of the low timber buildings.
function front(a,b,A,B,d,h,r,c,n=1,kind='',dormers=0,label=''){
  const f=run(a,b,A,B),u=f.w/n
  const rear=shell(f,d,h,r,c,h>7.2||kind==='slate'?slate:tile,kind==='hip')
  const cols=Math.max(2,Math.round(u/(kind==='slate'?4.66:3.04))),storeys=h>7.2?3:2
  const step=(h-2.68)/(storeys-1)
  for(let i=0;i<n;i++){
    const x=u*(i+.5-n/2),paint=[green,wine,blue,umber][(i+Math.round(-a))%4]
    const display=kind==='shop'||kind==='mixed'&&i%2===0
    if(display)shop(f,x,u-.19,paint)
    for(let j=0;j<cols;j++){
      const v=x+u*((j+.5)/cols-.5),entry=j===Math.floor(cols/2)
      if(!display){
        if(entry){
          door(f,v,1.07,2.29,paint)
          if(kind==='hip')pediment(f,v,2.68,1.74,.47)
        }else if(kind==='inn')opening(f,v,1.4,Math.min(1.68,u/cols-.51),1.44,3,2)
        else sash(f,v,1.48,1.13,1.49)
      }
      if(!entry)opening(rear,-v,1.38,1.07,1.24,2)
      for(let level=1;level<storeys;level++){
        const y=h-1.14-(storeys-1-level)*step
        sash(f,v,y,1.06,level===1?1.4:1.14)
        opening(rear,-v,y,.94,1.07,2)
      }
    }
    if(i%2===0)stack(f,x-.5*u+.81,h+r-.49,-d/2,h>7?4:2,brick)
  }
  if(f.w>9&&n===1)stack(f,f.w/2-.86,h+r-.61,-d/2,3,red)
  if(label)sign(f,label,Math.min(7.2,f.w-.78),2.89)
  if(c===brick||c===red)f.box(0,h-.28,.06,f.w,.17,.18,red)
  for(let i=0;i<dormers;i++){
    const x=f.w*((i+.5)/dormers-.5)
    f.box(x,h+.55,-.63,1.57,1.37,1.49,lime)
    gable(f,x,1.69,h+1.23,.74,lime)
    opening(face(f,0,.16),x,h+.61,1.15,.94,2)
  }
  return f
}

// AAAHS Listed Buildings, Nos. 1 to 11, with the group at The Square.
// J Davis's two dated views of the Square (19071007, 19080426) face
// the other way. These bays use the list descriptions and OS divisions.
function square(){
  const p=front(-1429.2,9431,-1414,9427.5,10.1,6.61,2.56,red,1,'slate')
  for(const k of sides)p.cyl(.94*k,1.26,.48,.13,.16,2.52,trim,10)
  p.box(0,2.62,.31,2.39,.29,1.02,trim)
  // Roughcast No.5 has Gothic tracery and a diagonal stack.
  const five=front(-1435,9432.3,-1429.2,9431,8.2,5.42,2.95,lime,1,'',1)
  for(const k of sides){
    arch(five,-1.45+.28*k,1.76,.29,.34,.17,.05)
    five.box(.59*k,8.58,-4.1,.68,2.4,.68,brick,Math.PI/4)
  }
  front(-1444,9434.2,-1435,9432.3,8.1,6.53,2.91,brick,1,'hip')
  front(-1456,9436.6,-1444,9434.2,10.3,8.45,2.88,lime,2,'shop')
  front(-1469,9439,-1456,9436.6,10.3,8.45,2.88,lime,2,'shop')
  // South 2–8 run from the Square down to Winsmore.
  front(-1400,9442.5,-1411,9444.1,12,8.61,3.22,red,2,'shop')
  front(-1411.3,9444.3,-1419.1,9445.8,10,8.03,2.9,lime,1,'shop')
  front(-1419.1,9445.8,-1429.4,9447.7,8,6.12,3.02,brick,1,'',2)
  front(-1435.2,9449.9,-1443,9451.5,13.5,6.11,2.97,buff,1,'shop')
  front(-1443,9451.5,-1456.3,9454,8.5,5.64,2.86,red,2,'mixed')
  front(-1456.3,9454,-1467,9456.3,8,6.76,3,brick,2,'shop')
  front(-1467,9456.3,-1476,9458.4,10.4,6.14,2.64,lime,1,'',2)
}

function breweryEnd(){
  front(-1480,9441.9,-1469,9439.4,9,6.14,2.93,brick,2,'mixed')
  front(-1497,9445.3,-1481.9,9442.5,8.3,6.33,3.44,buff,3,'shop')
  front(-1516.5,9449.2,-1497,9445.3,11,7.99,3.25,red,3,'mixed')
  front(-1528,9450.8,-1519.8,9449.3,7,5.35,2.88,lime,1,'shop',1)
  front(-1533,9451.7,-1528,9450.8,10,5.72,3.12,brick)
  front(-1544.3,9453.3,-1533,9451.7,12.2,6.53,2.98,buff)
  // Baptist school and No 35. The Cock and Tree (37) and timber
  // framed 39–41 step down towards the bend.
  front(-1560,9455.6,-1548.8,9453.8,10.45,7.9,2.57,red,1,'slate')
  front(-1569.7,9457.3,-1560,9455.6,9.5,8.13,2.69,brick)
  front(-1578,9459,-1569.7,9457.3,10.1,5.52,3.07,red,1,'inn',0,'COCK AND TREE')
  front(-1592,9462.2,-1578,9459,7.8,5.34,2.78,lime,2,'mixed',3)
  front(-1604,9465.5,-1592,9462.2,8,5.76,2.45,brick,3)
  front(-1620,9472,-1605,9466.1,6,6.05,2.81,red,3,'mixed')
  front(-1640,9481.5,-1623.5,9473.6,8.5,6.54,3.37,lime,1,'hip')
  front(-1669,9491,-1640.8,9481.8,7.2,5.33,2.69,brick,6)
  front(-1680,9494,-1669,9491,9.2,6.4,3.42,red,2,'shop')
  front(-1689.5,9495.8,-1680.5,9494.1,9.3,5.68,3.17,lime,1,'shop',2)
  front(-1512,9464,-1524,9465.2,10,6.47,3.46,lime,2,'',2)
  front(-1525,9465.3,-1535,9466.3,10.5,6.09,2.89,red,2)
  front(-1535.3,9466.4,-1555.7,9469.8,8.7,6.66,3.25,brick,3,'mixed')
  front(-1561.3,9470.4,-1579,9474,9.02,5.67,3.38,lime,1,'inn',3,'BREWERY TAP')
  front(-1579.4,9474.1,-1592,9477.6,8.4,5.44,2.86,brick,2)
  front(-1593,9478,-1616,9487.9,9,5.61,2.59,buff,4,'mixed')
  front(-1620.3,9490.1,-1635.7,9496.8,10.84,6.38,3.1,red,2)
  front(-1635.7,9496.8,-1654,9504.2,7.8,5.35,2.64,brick,4)
  front(-1654,9504.2,-1684,9511,6.3,5.1,2.46,red,6)
  front(-1689,9512,-1710,9515.2,7.6,5.75,2.85,lime,4,'mixed')
}

function courts(){
  // 75–81 and the Crown. Further west 91–93 have a mansard and
  // three gabled dormers, represented with a steep tile pitch.
  front(-1729.3,9499.3,-1718.7,9497,8.5,5.81,3.05,brick,1,'inn',2,'THE CROWN')
  front(-1744,9502.5,-1731.6,9499.8,7.9,5.64,2.98,red,3,'shop')
  front(-1754,9504.4,-1744,9502.5,10.28,5.34,3.64,lime,1,'inn',3,'WARWICK ARMS')
  front(-1768,9507,-1754,9504.4,8,5.73,2.92,brick,3)
  front(-1792.8,9510.6,-1768,9507,8.03,5.25,2.88,buff,5)
  front(-1810,9513.3,-1795.7,9511,7.76,5.48,2.86,brick,3)
  // Three projecting gables among the stucco fronts at 121–129.
  const p=front(-1838.5,9517.5,-1822,9515,7.43,7.85,2.94,lime,3)
  for(const x of [-5.53,0,5.53])gable(p,x,5.45,7.81,2.94,lime,6.78)
  front(-1858,9520,-1845,9518,9.8,5.72,2.87,red,2)
  front(-1863.3,9521,-1858,9520,8.39,5.02,2.3,buff)
  front(-1879,9523,-1869.3,9521.6,6.8,5.46,2.72,brick,2)
  front(-1900,9526,-1879,9523,5.4,5.38,2.89,buff,5)
  front(-1927,9529,-1900,9526,6.63,5.54,2.76,red,5)
  front(-1936,9529.5,-1927,9529,8.65,5.44,3,brick,1,'inn',1,'HAPPY DICK')
  front(-1710,9515.2,-1726,9517.7,6.22,5.68,2.77,red,3)
  front(-1727,9518,-1741,9520.7,7.6,5.32,2.58,buff,3)
  front(-1743,9521.2,-1760,9525,7.9,5.25,3.04,brick,3)
  front(-1760,9525,-1779,9529,8,5.83,2.86,lime,4)
  front(-1779,9529,-1799,9532,8.22,5.39,2.81,red,4)
  front(-1799,9532,-1811.5,9534.1,6.9,5.31,2.7,brick,2)
  front(-1817.5,9535,-1835,9537.5,6.5,5.12,2.68,buff,3)
  front(-1837,9537.8,-1852,9540,6.62,5.54,2.81,red,3)
  front(-1852,9540,-1864,9541.8,9.2,5.64,3.2,lime,1,'inn',1,'CROSS KEYS')
  front(-1866,9542,-1885,9544,8.01,5.36,2.85,brick,4)
  front(-1889,9544.4,-1908,9545.6,6.74,5.1,2.86,buff,4)
  front(-1908,9545.6,-1925,9547.5,7.33,5.41,2.52,red,3)
  front(-1925,9547.5,-1934,9548,9.1,5.65,2.99,lime,1,'inn',0,'JOLLY PLOUGH BOYS')
}

function bridgeEnd(){
  front(-1948,9529.4,-1940,9529.8,6.3,5.63,2.84,red)
  house(-1976,9528.6,-1948,9529.4,7.15,5.18,2.74,brick,6)
  front(-1987,9529,-1976,9528.6,9.5,5.81,2.6,lime,1,'inn',0,'HOLLY BUSH')
  front(-2005,9531,-1995,9530,8.42,6,3,red,1,'inn',1,'OLD AIR BALLOON')
  front(-2036,9533,-2024,9531.9,7.44,5.28,2.35,brick,2)
  front(-2060,9536,-2050,9534.5,7.9,5.75,2.96,buff,1,'inn')
  front(-2070,9537.5,-2064,9536.7,12.5,5.12,2.42,red)
  front(-2100,9536,-2088,9535,8.49,5.39,2.66,lime,2)
  house(-2131,9540,-2104,9539.4,6.01,5.36,2.49,brick,6)
  // White Horse, 189, NHLE 1368301. Rusticated corners and lower
  // return on Spring Road. The stable closes the east of the yard.
  const f=front(-2147,9522.9,-2136,9521.3,11.5,5.95,3.5,red,1,'hip',0,'WHITE HORSE')
  for(const k of sides)for(let j=0;j<11;j++)f.box(k*5.21,.31+j*.51,.09,j%2?.57:.81,.43,.22,brick)
  boundary([[-2150,9536],[-2152,9521],[-2147,9521]],1.02)
  boundary([[-2150,9536],[-2143,9537]],1.02)
  front(-1937,9548.2,-1950,9548.8,9,5.8,2.84,brick,2)
  front(-1951,9548.8,-1972,9548.8,5.88,5.24,2.34,red,4)
  front(-1976.6,9549,-1990,9549.7,6.51,5.34,2.62,brick,3)
  front(-1990,9549.7,-2003,9550,7,5.32,2.56,buff,2)
  front(-2012,9550.5,-2028,9551.8,8.04,5.89,3.1,red,1,'inn',1,'THE HORNS')
  house(-2034,9552.6,-2064,9555.4,6.17,5.2,2.92,brick,6)
  house(-2064,9555.4,-2089,9557.8,6.54,5.52,2.71,red,5)
  front(-2090,9558,-2107,9559,8.51,5.29,2.77,buff,3)
  front(-2122,9559.8,-2130,9560,8.74,5.32,2.78,stone)
}

export function abOck(s){
  ockCivic()
  square()
  breweryEnd()
  courts()
  bridgeEnd()
  ockYards(s)
}
