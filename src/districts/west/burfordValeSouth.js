import {withSite} from '../../core/site.js'
import {door,face,opening,passage,pitch,run,slate,oak,pi,sides,stack} from '../../architecture/range.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {treeSeed} from '../../landscape/v2/random.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {house,shed,hovel} from '../north/fulbrookPlots.js'
import {stoneRoof,honey,wash,green} from '../north/burfordStone.js'
import {boundary,shell,sash,stone,brick} from '../east/oldHeadingtonFabric.js'
import {alvescotStation} from './burfordValeSouthStation.js'
import {carterton} from './burfordValeSouthCarterton.js'
import {stMary,stPeter,stStephen} from './burfordValeSouthChurches.js'

// 1913. NLS OS 25-inch, SP2606–2902. Keep the long empty intervals
// between the dispersed groups. The farmhouse and the cart shed can
// face one another across a route that looks like a field boundary.
const evidence='NLS OS 25-inch SP2606–2902, Alvescot and Black Bourton'
const estimate='Roof levels, openings, paint and division into dwellings inferred'
function home(id,line,d,h,r,lower,upper,options){
  return house(id,line,d,h,r,lower,upper,{evidence,estimate,...options})
}
function barn(id,line,depth,eaves=3.14,rise=2.06){
  shed(id,line,depth,eaves,rise,{evidence,estimate})
}
function carts(id,line,depth){
  hovel(id,line,depth,2.76,1.72,stoneRoof,evidence)
}

// SP2704 plot 74, NHLE 1367639. Keep the centre door before the
// bay replacement. The wheel is missing in the list entry. Pass the
// head through the 1845 barrel under the east elevation of the loft.
function mill(plant){
  const f=run(-23443.4,1613.86,-23447.15,1632.79)
  const d=8.23,h=5.96
  const bridge=face(f,-4.44,0)
  bridge.w=9.11
  passage(bridge,d,h,2.271,.584,2.271,stone)
  const end=face(f,4.671,0)
  end.w=9.348
  const back=shell(end,d,h,3.19)
  pitch(bridge,0,h,-d/2,bridge.w,d,3.19,stoneRoof,stone,[-1])
  door(end,2.91,1.37,2.263,oak)
  for(const [x,y] of [[-2.43,1.62],[-2.22,4.349],[1,4.39],[3.21,4.49]]){
    opening(end,x,y,.673,1.129,1,3)
    opening(back,-x,y,.824,1.137,2,2)
  }
  for(const k of sides){
    opening(bridge,k*2.216,4.26,.825,1.29,2,3)
    const g=face(f,k*9.39,-d/2,k*pi/2)
    opening(g,0,6.896,1.048,1.19,2,3)
  }
  const lean=face(f,1.178,2.86)
  lean.box(0,.961,-1.43,4.29,3.56,2.86,stone)
  lean.block(0,-1.43,4.29,2.86)
  lean.box(0,3.139,-1.43,4.51,.13,3.3,stoneRoof,0,0,.354)
  opening(lean,0,1.56,1.25,1.116,2)
  const houseFront=run(-23474,1639.74,-23462.23,1641.48)
  const rear=shell(houseFront,7.38,5.24,3.22)
  // The chimney divides each pair. Only the attic lights on the
  // exposed west gable remain open in the list description.
  const west=face(houseFront,-houseFront.w/2,-3.69,-pi/2)
  for(const k of sides){
    for(const y of [1.542,4.082])sash(houseFront,k*3.41,y,1.218,1.517,2)
    stack(houseFront,k*5.31,8.07,-3.69,2,brick)
    opening(rear,k*3.42,4.084,1.163,1.27,2)
    opening(west,k*1.34,6.13,.707,.925,1,2)
    for(const y of [1.535,4.078]){
      west.box(k*1.34,y,.019,.774,1.19,.057,'#a89a81')
      west.box(k*1.34,y+.668,.042,1.193,.146,.148,stone)
      west.box(k*1.34,y-.646,.056,.934,.101,.146,stone)
    }
  }
  door(houseFront,0,1.171,2.288,green)
  const dormer=face(houseFront,0,-.31)
  dormer.box(0,5.891,-.831,1.92,1.31,1.66,stone)
  opening(dormer,0,5.919,1.249,1.048,2,3)
  dormer.box(0,6.714,-.824,2.13,.121,2.02,stoneRoof,0,0,.201)
  barn('alvescot/mill-link',[-23462.23,1641.48,-23448.31,1642.52],7.32,4.86,2.83)
  barn('alvescot/mill-store',[-23434,1640,-23419,1637],5.14)
  carts('alvescot/mill-shed',[-23437,1649,-23431,1648],4.61)
  home('alvescot/mill-cottages',[-23563,1606,-23552,1599],6.37,4.47,2.48,'dccd','cccc')
  home('alvescot/mill-bank',[-23535,1635,-23556,1626],5.74,4.28,2.72,'ccdccd','cccc')
  path([[-23460,1645],[-23443,1647],[-23419,1641]],3.4)
  for(const [a,b] of [[-23540,1598],[-23526,1613],[-23494,1601],[-23516,1638]])plant(a,b,8.44,'willow')
}

// SP2604. Manor Farm is a pair of separate yards flanking the house
// on the outward curve. The reading room is alone on the other verge.
function alvescotWest(plant){
  home('alvescot/lodge',[-24168,1646,-24155,1650],8.54,5.49,2.97,'sspss','sssss',{tint:honey})
  barn('alvescot/lodge-yard',[-24158,1625,-24161,1635],6.71)
  carts('alvescot/lodge-cart',[-24177,1614,-24155,1622],5.41)
  barn('alvescot/lodge-west',[-24176,1613,-24170,1592],5.9)
  path([[-24191,1666],[-24176,1622],[-24169,1617]],3.72)
  home('alvescot/vine',[-24122,1687,-24094,1701],5.22,4.42,2.43,'cdccdccd','cccccc')
  barn('alvescot/manor-fold',[-24036,1740,-24013,1708],6.49,4.17,2.99)
  carts('alvescot/manor-open',[-24014,1704,-24004,1708],5.42)
  barn('alvescot/manor-byre',[-24021,1745,-24009,1729],4.72)
  home('alvescot/manor-cottage',[-24034,1756,-24011,1768],6.22,4.65,2.79,'ccdccd','cccc')
  carts('alvescot/manor-carts',[-23997,1723,-23968,1736],4.71)
  home('alvescot/manor',[-23991,1780,-23970,1771],9.19,5.54,3.26,'mmpsm','mmmmm',
    {attic:[-6.81,5.14],tint:honey,lights:[[1,.72,3.92,1.22,1.11,'m']]})
  barn('alvescot/manor-wing',[-23986,1748,-23981,1764],6.71,4.43,2.41)
  barn('alvescot/manor-north',[-23984,1818,-23964,1817],6.61,3.54,2.36)
  barn('alvescot/manor-barn',[-23969,1821,-23966,1843],7.32,4.33,3.17)
  carts('alvescot/manor-east',[-23954,1834,-23954,1791],4.72)
  barn('alvescot/manor-stables',[-23946,1838,-23954,1839],5.11)
  carts('alvescot/manor-far',[-23926,1819,-23936,1819],5.34)
  parcel([[-24038,1742],[-24004,1701],[-23973,1726],[-24004,1759]],gravel)
  path([[-24066,1732],[-24056,1718],[-24034,1691],[-24012,1688],[-23980,1701]],3.27)
  path([[-24010,1784],[-24000,1776],[-23983,1776]],1.73)
  boundary([[-23973,1747],[-23950,1746],[-23904,1750],[-23903,1785],[-23977,1779]],1.31)
  for(const a of [-23942,-23929,-23915])for(const b of [1755,1767,1775])plant(a,b,5.38,'orchard')
  // The road west of the reading room runs between the barn and
  // the cottages, then turns south on the edge of the orchard.
  barn('alvescot/west-fold',[-24123,1869,-24085,1869],5.42,3.57,2.81)
  barn('alvescot/west-yard',[-24102,1878,-24103,1911],7.87,3.73,3.47)
  carts('alvescot/west-cart',[-24110,1893,-24122,1893],4.35)
  home('alvescot/west-close',[-24042,1887,-24039,1917],5.96,4.296,2.91,'ccdccdccd','cccccc')
  barn('alvescot/west-lodge',[-24072,1958,-24050,1956],6.65)
  path([[-24102,1872],[-24121,1879],[-24126,1907],[-24109,1921],[-24100,1953],[-24100,2040]],2.68)
  for(const a of [-24127,-24112,-24090,-24071,-24052,-24031,-24018]){
    for(const b of [1979,1997,2015,2033])plant(a,b,5.45,'orchard')
  }
  home('alvescot/upper',[-23940,1876,-23932,1882],5.33,4.53,2.49,'cdc','cc')
  home('alvescot/plough',[-23921,1899,-23897,1921],7.35,5.17,2.88,'sspcsdc','sscsccc',
    {tint:wash,cover:slate,chimneys:[-13.72,-2.07,12.22]})
  barn('alvescot/plough-yard',[-23922,1886,-23915,1875],5.15)
  carts('alvescot/plough-store',[-23914,1887,-23903,1891],4.77)
  const room=run(-23954,1908,-23962,1917)
  shell(room,6.13,3.52,2.33,stone,slate)
  door(room,3.61,1.176,2.337,green)
  for(const x of [-3.89,-.27])opening(room,x,1.98,1.726,2.03,3,2)
  for(const [a,b] of [[-23883,1920],[-23874,1932],[-23857,1937],[-23849,1950],[-23839,1960]])
    plant(a,b,11.79,'pine')
}

function alvescotEast(plant){
  stPeter()
  // Alvescot House, separate lodge, school and rooms at the fork.
  home('alvescot/house',[-23771,1865,-23756,1869],11.89,6.27,3.316,'sspss','sssss',
    {tint:honey,cover:slate,lights:[[1,2.91,1.63],[1,2.91,4.88]],chimneys:[-6.281,6.281]})
  barn('alvescot/house-yard',[-23757,1849,-23741,1854],5.89)
  home('alvescot/house-lodge',[-23727,1845,-23711,1851],7.59,4.48,2.61,'cdc','ccc')
  path([[-23712,1888],[-23753,1881],[-23773,1885],[-23784,1874],[-23772,1848]],2.94)
  const school=run(-23824,1983,-23816,1993)
  shell(school,8.79,4.28,3.28)
  for(const x of [-4.13,.125,4.13])opening(school,x,2.094,2.014,2.493,3,2)
  const schoolEnd=face(school,school.w/2,-4.395,pi/2)
  door(schoolEnd,1.87,1.282,2.46,green)
  opening(schoolEnd,-1.57,2.32,2.41,2.67,4,2)
  stack(school,-3.64,7.21,-4.39,2,brick)
  barn('alvescot/school-store',[-23784,1972,-23773,1979],5.19)
  home('alvescot/lion',[-23816,2003,-23785,2031],6.72,5.014,2.92,'ccdcscdsdc','ccccsscccc',
    {chimneys:[-19.08,-9.2,1.74,11.85,19.86],tint:honey,lights:[[-1,.55,4.01,1.09,1.27],[-1,-1.29,1.529]]})
  home('alvescot/green',[-23817,2030,-23840,2009],4.76,4.52,2.49,'cdccdccd','cccccc')
  barn('alvescot/lion-yard',[-23783,2018,-23774,2025],5.09)
  home('alvescot/baptist-row',[-23980,1955,-23971,1974],4.99,4.61,2.29,'ccdccd','ccccc')
  const chapel=run(-23905,1970,-23896,1971)
  shell(chapel,11.7,4.51,2.19,brick,slate)
  for(const k of sides)opening(chapel,k*2.941,2.256,1.34,2.363,2,3)
  door(chapel,0,1.33,2.28,green)
  boundary([[-23895,1976],[-23879,1977],[-23878,1967],[-23895,1965]],.94)
  const smith=run(-23791,2054,-23783,2060)
  shell(smith,6.41,3.11,2.748)
  door(smith,.321,2.78,2.53,oak)
  stack(smith,3.81,5.37,-3.15,2,brick)
  home('alvescot/station-road',[-23742,2082,-23756,2074],6.39,4.48,2.59,'cdcc','ccc')
  barn('alvescot/end-shop',[-23720,2098,-23734,2093],4.27)
  home('alvescot/station-end',[-23715,2114,-23705,2110],8.39,4.39,2.56,'ccdc','ccc')
  // Plot 122. A long narrow fold opens to the lane from the east.
  barn('alvescot/long-barn',[-23836,2067,-23807,2067],6.79,3.87,3.06)
  carts('alvescot/long-cart',[-23834,2087,-23834,2067],4.27)
  barn('alvescot/long-return',[-23818,2087,-23835,2087],4.09)
  barn('alvescot/street-byre',[-23797,2089,-23768,2088],5.29)
  carts('alvescot/street-east',[-23776,2109,-23776,2089],4)
  home('alvescot/lower-row',[-23799,2123,-23799,2152],5.911,4.58,2.57,'dccdccdcc','cccccc')
  home('alvescot/lower-end',[-23795,2210,-23778,2209],5.59,4.23,2.36,'cdccdc','cccc')
  barn('alvescot/lower-end-barn',[-23788,2198,-23771,2198],4.97)
  home('alvescot/turn',[-23781,2268,-23763,2288],6.36,4.63,2.53,'cdccdc','ccccc')
  home('alvescot/turn-east',[-23745,2298,-23754,2279],5.69,4.541,2.73,'cdcdc','cccc')
  home('alvescot/turn-west',[-23868,2286,-23842,2281],8.42,5.423,3.37,'sspss','sssss',
    {lights:[[1,-.41,1.67],[1,-.535,4.046]]})
  barn('alvescot/turn-fold',[-23835,2280,-23840,2254],6.18,3.39,2.63)
  barn('alvescot/turn-dairy',[-23891,2259,-23874,2257],4.64)
  carts('alvescot/turn-cart',[-23872,2262,-23876,2281],4.26)
  home('alvescot/pump',[-23836,2351,-23835,2327],5.77,4.43,2.528,'ccdccdc','cccccc')
  home('alvescot/south',[-23894,2448,-23912,2449],5.41,4.12,2.96,'cdccdc','')
  home('alvescot/rectory',[-23598,2277,-23576,2275],11.33,6.03,3.36,'sspss','sssss',
    {tint:honey,attic:[-6.54,6.59],chimneys:[-9.59,-3.65,8.58]})
  home('alvescot/rectory-wing',[-23599,2262,-23590,2261],12.9,5.84,2.83,'scd','ssc')
  barn('alvescot/rectory-stable',[-23655,2265,-23652,2303],6.14,3.69,2.628)
  carts('alvescot/rectory-lodge',[-23632,2306,-23634,2283],4.46)
  home('alvescot/rectory-farm',[-23705,2419,-23718,2428],7.56,5.18,3.11,'msdm','mmcm')
  barn('alvescot/rectory-farm-yard',[-23711,2407,-23699,2399],5.33)
  path([[-23648,2351],[-23618,2345],[-23611,2313],[-23612,2285],[-23590,2281]],2.9)
  for(const [a,b] of [[-23585,2323],[-23567,2328],[-23600,2333],[-23580,2339],[-23598,2314],
    [-23659,1890],[-23685,1874],[-23607,1891],[-23582,1873],[-23559,1881],[-23532,1888],[-23503,1893]])plant(a,b,9.64,'lime')
  for(const a of [-23745,-23734,-23722])for(const b of [2372,2391,2406])plant(a,b,4.57,'orchard')
}

function bourton(plant){
  stMary()
  // SP2804, Black Bourton. There is a substantial break between
  // plot 106 and the Horse and Groom. Preserve that bare approach.
  home('black-bourton/north',[-22270,1835,-22283,1838],6.86,4.84,2.6,'ccdc','ccc')
  home('black-bourton/fold',[-22299,1932,-22300,1913],7.61,5.48,2.94,'mmpmm','mmmmm')
  barn('black-bourton/byre',[-22280,1936,-22281,1959],5.57)
  carts('black-bourton/carts',[-22267,1947,-22275,1946],4.17)
  home('black-bourton/turn',[-22283,1992,-22273,1989],5.61,4.58,2.5,'cdc','cc')
  home('black-bourton/road',[-22243,2019,-22248,2003],5.92,4.61,2.57,'cdcdc','cccc')
  barn('black-bourton/road-shed',[-22248,2054,-22251,2046],4.06)
  home('black-bourton/upper-cottages',[-22433,2017,-22423,2016],5.43,4.28,2.84,'cdc','cc')
  barn('black-bourton/upper-end',[-22407,2011,-22397,2010],3.97)
  home('black-bourton/well',[-22529,2043,-22537,2044],7.84,4.52,2.72,'dcc','cc')
  home('black-bourton/groom',[-22301,2284,-22289,2288],7.52,4.96,2.85,'csds','cssc',
    {tint:honey,lights:[[-1,.95,1.43],[-1,.75,3.94]]})
  barn('black-bourton/groom-stable',[-22299,2273,-22296,2258],5.41)
  home('black-bourton/inn-opposite',[-22271,2285,-22257,2290],7.64,4.56,2.74,'cdcdc','cccc')
  home('black-bourton/pair',[-22288,2363,-22300,2354],6.71,4.78,2.64,'dccd','cccc')
  barn('black-bourton/pair-yard',[-22306,2369,-22312,2382],4.62)
  home('black-bourton/vicarage',[-22296,2413,-22277,2415],11.4,6.27,3.87,'sspss','sssss',
    {cover:slate,chimneys:[-8.56,8.15],lights:[[-1,1.75,4.84]]})
  path([[-22323,2394],[-22309,2396],[-22302,2416],[-22287,2417]],2.92)
  boundary([[-22272,2427],[-22183,2421],[-22191,2364],[-22224,2373]],1.47)
  for(const [a,b] of [[-22268,2421],[-22242,2417],[-22208,2413],[-22194,2398],
    [-22230,2381],[-22218,2411],[-22202,2379],[-22242,2411]])plant(a,b,10.31,'lime')
  for(const a of [-22317,-22296,-22279])for(const b of [1857,1871,1884])plant(a,b,5.13,'orchard')
  const school=run(-22341,2413,-22360,2409)
  const schoolBack=shell(school,9.04,4.19,3.07,stone,slate)
  for(const x of [-6.38,-2.41,1.56,5.53]){
    opening(school,x,2.143,2.02,2.371,4,3)
    opening(schoolBack,-x,2.24,1.55,1.98,3,2)
  }
  door(face(school,-9.7,-4.52,-pi/2),0,1.19,2.393,green)
  stack(school,8.52,6.98,-4.52,2,brick)
  // Moat House, the chapel garden and the little group facing south
  // across the Bampton lane. Keep the mill stream clear of the fold.
  home('black-bourton/moat',[-22585,2464,-22567,2468],9.54,5.79,3.42,'mmpmm','ccmcc',
    {chimneys:[-8.18,6.09],attic:[-3.81,3.87]})
  barn('black-bourton/moat-barn',[-22604,2426,-22604,2408],5.06)
  carts('black-bourton/moat-shed',[-22585,2424,-22604,2424],4.43)
  const chapel=run(-22561,2533,-22551,2533)
  shell(chapel,7.04,4.03,2.18,brick,slate)
  door(chapel,0,1.243,2.261,green)
  for(const k of sides)opening(chapel,k*3.061,2.011,1.327,2.129,2,2)
  home('black-bourton/high',[-22564,2577,-22553,2566],8.54,5.52,3.39,'sspss','sssss')
  barn('black-bourton/high-yard',[-22545,2598,-22557,2581],4.58)
  home('black-bourton/south-west',[-22533,2520,-22524,2522],8.32,4.939,2.84,'cdc','ccc')
  home('black-bourton/south',[-22506,2526,-22496,2526],6.53,4.39,2.32,'cdc','cc')
  home('black-bourton/post',[-22464,2523,-22454,2522],10.91,4.77,2.89,'sdc','ccc')
  home('black-bourton/south-east',[-22433,2521,-22419,2518],5.89,4.57,2.54,'cdcd','cccc')
  home('black-bourton/fork',[-22393,2516,-22382,2513],8.36,4.41,2.77,'cdc','ccc')
  // NHLE 1199270. Stone mullioned hall, the roof stepped up to the
  // later tiled wing. A low weatherboard gable above the porch.
  const hall=home('black-bourton/manor',[-22180,2581,-22163,2589],8.054,5.47,3.361,'mdm','mm',
    {evidence:evidence+', NHLE 1199270',axes:[-5.78,-1.02,4.55],upAxes:[-5.78,4.55],
      chimneys:[-8.28,.11],tint:honey})
  const porch=face(hall,-1.02,1.81)
  porch.w=2.39
  passage(porch,.418,2.49,.774,1.724,.52,stone)
  pitch(face(porch,0,-.92,pi/2),0,2.487,0,1.836,2.39,1.19,'#865844',oak)
  for(const k of sides)porch.box(k*1.042,.938,-1.11,.31,3.086,1.36,honey)
  home('black-bourton/manor-wing',[-22191,2576,-22180,2581],11.27,6.19,3.77,'pmm','mmm',
    {cover:'#935b45',evidence:evidence+', NHLE 1199270'})
  barn('black-bourton/manor-barn',[-22213,2519,-22223,2566],6.79,4.28,3.02)
  carts('black-bourton/manor-lodge',[-22206,2524,-22186,2529],6.74)
  barn('black-bourton/manor-stack',[-22180,2557,-22175,2536],7.43)
  carts('black-bourton/manor-fold',[-22227,2541,-22207,2547],5.39)
  path([[-22211,2586],[-22206,2569],[-22200,2532]],3.74)
  for(const a of [-22121,-22107,-22091])for(const b of [2551,2570,2587])plant(a,b,4.94,'orchard')
  // Two sharply returned shelter belts, Garson's Copse on the plan.
  for(let j=0;j<16;j++){
    plant(-22053+j*3.04,2058+j*11.44,9.41,'oak')
    plant(-21943+j*4.62,2021+j*13.59,10.81,'elm')
  }
  for(let j=0;j<10;j++)plant(-21991+j*11,2266-j*3.25,11.34,'beech')
}

function clanfield(plant){
  stStephen()
  home('clanfield/north',[-22542,4165,-22525,4163],8.81,5.427,2.71,'ccpcc','cccc')
  barn('clanfield/north-fold',[-22543,4168,-22543,4185],5.23)
  carts('clanfield/north-cart',[-22531,4180,-22537,4181],4.7)
  home('clanfield/vicarage',[-22571,4222,-22550,4226],10.91,5.98,3.74,'sspss','sssss',
    {attic:[-6.85,6.72],tint:honey})
  barn('clanfield/vicarage-stable',[-22557,4244,-22557,4232],5.87)
  home('clanfield/corner-row',[-22570,4286,-22545,4271],6.2,4.58,2.64,'cdccdccdc','cccccc')
  home('clanfield/eastern-lane',[-22501,4396,-22505,4385],6.57,4.98,2.77,'cdc','ccc')
  // Chestlion Farm has a second group north of the church walk.
  home('clanfield/chestlion',[-22722,4337,-22721,4321],10.21,5.59,3.26,'mmpmm','ccmcc')
  barn('clanfield/chestlion-barn',[-22677,4323,-22673,4290],6.86,4.086,2.79)
  carts('clanfield/chestlion-yard',[-22716,4296,-22681,4296],5.44)
  barn('clanfield/chestlion-long',[-22609,4300,-22635,4299],5.43)
  barn('clanfield/chestlion-west',[-22721,4369,-22696,4366],4.68)
  path([[-22674,4336],[-22714,4336],[-22716,4304]],3.49)
  // The two branches either side of the fork east of the church.
  home('clanfield/pound',[-22383,4348,-22358,4341],7.26,4.78,2.84,'ccdccd','cccccc')
  barn('clanfield/pound-close',[-22383,4348,-22381,4370],3.97)
  home('clanfield/turn',[-22356,4393,-22380,4400],6.54,4.89,2.784,'cdccdc','ccccc')
  barn('clanfield/lane-yard',[-22332,4397,-22338,4371],5.06)
  home('clanfield/east',[-22281,4396,-22266,4388],7.44,4.83,2.98,'ccdc','cccc')
  home('clanfield/east-row',[-22235,4378,-22204,4364],6.93,4.77,2.87,'cdccdccdc','ccccccc')
  barn('clanfield/fork-barn',[-22239,4320,-22229,4305],6.64)
  carts('clanfield/fork-shed',[-22263,4324,-22254,4306],4.03)
  home('clanfield/far',[-22265,4251,-22256,4247],6.44,4.61,2.03,'cdc','cc')
  for(const [a,b] of [[-22747,4303],[-22728,4302],[-22697,4300],[-22689,4315],
    [-22652,4156],[-22640,4156],[-22624,4158],[-22607,4159],[-22599,4160]])plant(a,b,5.21,'orchard')
}

function scattered(plant){
  // SP2706, the farm beside the former church path. Then Shield
  // Farm and the little habitable range at the edge of the quarry.
  home('alvescot/church-path',[-24004,57,-24008,46],7.316,4.68,2.98,'ccdc','ccc')
  barn('alvescot/church-path-yard',[-23992,36,-23977,31],5.839)
  barn('alvescot/church-path-fold',[-23972,23,-23969,38],4.58)
  carts('alvescot/church-path-cart',[-23973,44,-23986,48],5.21)
  home('alvescot/quarry',[-24544,1097,-24526,1097],6.84,4.88,2.24,'cdccdc','cccc')
  home('alvescot/royal-george',[-24404,1375,-24398,1390],6.51,4.88,2.68,'ccdc','ccc')
  home('alvescot/shield',[-24037,1229,-24021,1229],10.93,5.88,3.139,'sspss','sssss',{tint:honey})
  barn('alvescot/shield-barn',[-23995,1225,-23987,1248],8.16,4.58,3.27)
  barn('alvescot/shield-east',[-23956,1288,-23979,1251],6.13,3.51,2.28)
  carts('alvescot/shield-fold',[-23987,1261,-23994,1260],4.31)
  path([[-24002,1241],[-24035,1238],[-24063,1227]],3.23)
  for(const a of [-24049,-24063,-24077])for(const b of [1207,1219,1232])plant(a,b,5.372,'orchard')
  home('alvescot/rushill',[-24271,2485,-24256,2481],8.87,5.14,3.21,'sspss','ccccc')
  barn('alvescot/rushill-south',[-24250,2459,-24246,2481],5.291)
  carts('alvescot/rushill-west',[-24269,2460,-24257,2457],5.13)
  barn('alvescot/field-185',[-24129,3005,-24103,3008],7.118)
  carts('alvescot/field-186',[-24421,3084,-24403,3054],5.71)
  // Elmwood House and sheepwash. The broad closed rectangle on
  // SP2805 is divided by five unbroken lines. Preserve the five
  // joined sheds separately from the long cross range at its head.
  home('black-bourton/elmwood',[-22384,1281,-22335,1267],8.47,5.67,2.83,'csccpsscssdc','sccsscsssccs',
    {chimneys:[-21.32,-9.58,3.6,18.42]})
  for(let i=0;i<5;i++)barn('black-bourton/elmwood-'+i,
    [-22381+i*2.66,1298+i*9.43,-22356+i*2.66,1291+i*9.43],9.47,3.44,2.68)
  carts('black-bourton/elmwood-east',[-22347,1279,-22329,1342],6.61)
  home('black-bourton/elmwood-end',[-22375,1352,-22351,1345],6.769,4.78,2.53,'ccdccd','ccccc')
  path([[-22412,1284],[-22392,1280],[-22385,1326],[-22373,1351]],3.55)
  barn('black-bourton/field-barn',[-21798,314,-21772,311],6.22,3.58,2.517)
  carts('black-bourton/field-east',[-21778,312,-21776,332],5.12)
  carts('black-bourton/field-west',[-21797,331,-21798,315],5.01)
  path([[-21787,341],[-21786,317]],3.1)
  // Lower Farm and the corn mill straddle the winding ditch.
  home('black-bourton/lower',[-21588,2318,-21571,2321],8.52,5.139,2.918,'ccpcc','ccccc')
  barn('black-bourton/lower-barn',[-21606,2321,-21606,2354],7.18,4.32,3.141)
  carts('black-bourton/lower-yard',[-21608,2320,-21589,2321],4.37)
  barn('black-bourton/lower-barn-east',[-21539,2363,-21543,2338],5.62)
  home('black-bourton/corn-mill',[-21668,2369,-21652,2367],8.374,5.719,3.14,'ccdc','cccc',
    {attic:[-3.64],chimneys:[6.81]})
  carts('black-bourton/corn-store',[-21618,2370,-21641,2365],4.11)
  path([[-21647,2301],[-21644,2344],[-21651,2359]],3.04)
  for(let j=0;j<11;j++)plant(-21586+j*13.4,2381+j*.68,4.83,'orchard')
  // Calcroft Lane, isolated farms at the two long approaches.
  home('clanfield/butts',[-24041,3752,-24030,3752],8.34,5.32,2.83,'cdc','ccc')
  barn('clanfield/butts-north',[-24065,3737,-24035,3737],6.244,3.85,2.64)
  carts('clanfield/butts-west',[-24059,3752,-24059,3738],5.86)
  for(const a of [-23993,-23975,-23957,-23942])for(const b of [3751,3766,3781,3796])plant(a,b,5.476,'orchard')
  home('clanfield/edgerly',[-24451,4254,-24437,4254],8.156,5.39,2.91,'sps','sss')
  barn('clanfield/edgerly-north',[-24466,4226,-24439,4225],6.321,4.17,3.23)
  carts('clanfield/edgerly-west',[-24471,4248,-24471,4236],5.34)
  barn('clanfield/edgerly-east',[-24446,4230,-24445,4245],4.71)
  for(const a of [-24455,-24436])for(const b of [4278,4303,4324])plant(a,b,5.303,'orchard')
}

export function build(){
  withSite(null,(_,s)=>{
    const stems=[]
    function plant(a,b,height,species){
      const width=height*(species==='orchard'?.948:.792)
      stems.push({a,b,width,height,species,seed:treeSeed(a,b)})
      s.block(a,b,.31,.31,false)
    }
    carterton(plant)
    mill(plant)
    alvescotWest(plant)
    alvescotEast(plant)
    alvescotStation(s)
    bourton(plant)
    clanfield(plant)
    scattered(plant)
    fieldTrees(s,stems,[],{worldSpace:false})
  })
}
