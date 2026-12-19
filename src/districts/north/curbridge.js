import {run,face,shell,opening,door} from '../central/highSouthStone.js'
import {house,barn,boundary} from './ducklington.js'
import {parcel,path,gravel,lawn,pasture} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

const slab='#817866',slate='#535960',oak='#59432e',cream='#dfcfac',green='#29493e'

// OS 25-inch SP3308, plots 84–85. OHC NM2/11, Witney and Faringdon
// Methodist Circuit records p.54, gives 1901 for the rebuilding, Oxfordshire
// Villages (Curbridge) 1902. Use the chapel in service c.1910. Gable
// treatment, glazing and the smithy's open bays are interpretations.
function chapel(){
  const hall=run(-17618.4,-2028.1,-17611.05,-2025.36)
  const back=shell(hall,6.05,4.13,2.28,'#c9b99d',slate)
  for(const side of [hall,back]){
    for(const x of [-2.29,0,2.29])opening(side,x,2.3,1.03,2.12,2,3)
  }
  const end=face(hall,hall.w/2,-3.025,Math.PI/2)
  door(end,0,1.19,2.4,green)
  for(const s of [-1,1]){
    opening(end,s*1.84,2.1,.83,1.81,2,2)
    end.box(s*2.78,1.91,.08,.34,4.18,.31,cream)
    end.beam(0,6.37,.11,s*3.14,4.04,.11,.156,cream)
  }
  end.sign('PRIMITIVE METHODIST',0,3.54,.164,3.77,.42,green,cream)
  opening(end,0,4.69,.62,.81,2,1)
  path([[-17608.4,-2031],[-17604,-2029.4]],1.76)
  boundary([[-17618.6,-2035.5],[-17609,-2032.2]])
  parcel([[-17691,-2122],[-17660,-2106],[-17671,-2086],[-17694,-2100]],gravel)
  const forge=run(-17685,-2110,-17661.5,-2098.2)
  shell(forge,5.23,3.23,1.91,'#aa9579',slab)
  for(const x of [-9,-1.3,6.6]){
    door(forge,x,3.41,2.76,'#382f26')
    for(const k of [-1,1])forge.beam(x+k*1.56,.26,.22,x-k*1.56,2.5,.22,.133,oak)
  }
  for(const x of [-5.2,2.8,10.9])opening(forge,x,1.84,1.48,1.17)
  forge.box(-10.2,4.98,-2.67,1.28,3.14,1.34,'#836047')
  forge.box(-10.2,6.46,-2.67,1.54,.27,1.59,'#694d39')
  barn([-17694.1,-2111.4,-17688,-2107.4],4.11)
  house([-17626.1,-2097.6,-17642.8,-2105.6],5.26,4.68,2.28,'cdccdc','c-cc-c',slab,'lcr')
  house([-17604,-2088.5,-17608.7,-2090.7],4.1,4.29,1.69,'dc','-c',slate,'r')
  barn([-17648.7,-2082,-17633.7,-2076.2],4.16)
  barn([-17621.8,-2067.1,-17616.9,-2065.3],3.71)
}

// Plot 51, Herd of Swine Inn on the OS sheet. CAMRA Lord Kitchener
// (157216) records the former name, stone walls and central hearth.
// Sign lettering, casements, stacks and division into dwellings inferred.
function inn(g){
  const pub=house([-18018.2,-1711.67,-18027.1,-1691.37],7.68,4.94,3.02,
    'ccdcccdcc','c-c-c-c-c',slab,'lcr')
  pub.sign('HERD OF SWINE INN',0,2.81,.16,5.4,.54,green,cream)
  for(const x of [-4.94,4.94]){
    pub.box(x,2.42,.49,1.81,.144,1.06,slate)
    for(const s of [-1,1])pub.beam(x+s*.72,1.98,.12,x+s*.72,2.36,.86,.084,oak)
  }
  house([-18010,-1727.6,-18017.87,-1711.99],6.28,4.56,2.27,'cdccdc','c-cc-c',slate,'cr')
  house([-18027.31,-1690.9,-18033.11,-1675.5],5.72,4.28,2.58,'cdcc','c-cc',slab,'l')
  barn([-18014,-1679.9,-17995.8,-1673.3],4.11,2.62,1.71,slab)
  barn([-18007.6,-1700,-17998.1,-1696],3.67)
  parcel([[-18018,-1672],[-17996,-1667],[-17988,-1717],[-18002,-1727]],gravel)
  path([[-18029,-1709],[-18020,-1705],[-18017,-1700]],3.63)
  boundary([[-18023,-1671],[-18010,-1667],[-18006,-1680]])
  boundary([[-18001,-1730],[-17972,-1714],[-17956,-1708]])
  house([-18032,-1717.1,-18029.6,-1722.9],5.71,4.71,2.38,'dc','cc',slab,'l')
  house([-18042,-1689.1,-18038.6,-1697.8],5.88,4.38,2.37,'cdc','c-c')
  house([-18032.4,-1767,-18036,-1747.8],4.81,4.6,2.12,'cdccdc','c-cc-c')
  barn([-18047,-1765,-18040.6,-1763.7],4.86)
  boundary([[-18019.7,-1764],[-18022.7,-1740],[-18051,-1747]])
  parcel([[-18020,-1766],[-18024,-1741],[-18039,-1746],[-18034,-1769]],lawn)
  for(const [a,b,h] of [[-18045,-1746,6.6],[-17993,-1692,7.3],[-18018,-1660,6.12]])
    broadleaf(g,a,b,h)
}

// Yard outlines 76, 36–37 and Parsonage Barn (14); heights, door
// positions and roof coverings estimated. Tree symbols in plot 37.
function farms(g){
  house([-18003.5,-1783.1,-17984.8,-1780.4],6.14,4.72,2.73,'cdccsc','c-cc-c')
  barn([-17980,-1785,-17963,-1793.3],3.84)
  barn([-17964,-1779,-17978,-1773.7],3.38)
  barn([-17955,-1794,-17945.5,-1798.6],5.28)
  barn([-17941,-1783,-17942,-1794],3.03)
  parcel([[-18004,-1782],[-17944,-1801],[-17941,-1783],[-17975,-1770],[-18005,-1763]],gravel)
  barn([-17970,-1819,-17975.5,-1804.5],7.91,3.91,2.86,slab)
  barn([-17974.5,-1823,-17956,-1816],4.32)
  barn([-17950,-1836,-17936,-1831.4],4.33)
  barn([-17996,-1833,-17993,-1839],3.93)
  boundary([[-17998,-1830],[-18002,-1814],[-17984,-1810]])
  parcel([[-17992,-1838],[-17945,-1821],[-17950,-1806],[-17998,-1816]],gravel)
  parcel([[-18065,-1589],[-18037,-1578],[-18044,-1530],[-18086,-1545]],gravel)
  house([-18087,-1532,-18074.6,-1527.6],8.36,4.66,3.31,'cdc','c-c')
  barn([-18074.9,-1548,-18054.4,-1540.8],5.57,3.12,2.01,slab)
  barn([-18042,-1557,-18061.4,-1563.6],4.81)
  barn([-18066,-1564,-18069.6,-1554],4.42)
  barn([-18057,-1582,-18045.4,-1578.2],4.21)
  barn([-18060,-1578,-18064,-1567.5],4.53)
  barn([-18082,-1499,-18077.1,-1480.1],8.16,3.81,3.23,slab)
  barn([-18067.25,-1477.5,-18062.2,-1479.8],5.21)
  barn([-18067,-1497,-18064.3,-1486.4],4.83)
  barn([-18052,-1476,-18051,-1497],4.65)
  parcel([[-18026,-1543],[-18009,-1540],[-18018,-1495],[-18040,-1498]],pasture)
  boundary([[-18037,-1497],[-18017,-1494],[-18009,-1539]])
  for(const [a,b,h] of [[-18024,-1539,6.4],[-18017,-1532,5.73],[-18024,-1523,8.27],[-18020,-1512,5.3]])
    broadleaf(g,a,b,h,true)
  house([-18059,-1362,-18051,-1362.4],5.04,4.81,2.28,'cdc','c-c')
  barn([-18039,-1210.5,-18034.1,-1243],8.27,4.17,3.34,slab)
  barn([-18038,-1243.6,-18020,-1247.5],5.71,3.46,2.22,slab)
  barn([-18040,-1254,-18023,-1257.4],4.68)
  parcel([[-18039,-1254],[-18022,-1258],[-18020,-1248],[-18039,-1243]],gravel)
}

export function curbridge(g){
  chapel()
  inn(g)
  farms(g)
}
