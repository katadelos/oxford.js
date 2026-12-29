import {house,barn,boundary,stoneGate,windlass} from '../north/ducklington.js'
import {stoneRoof} from '../north/burfordStone.js'
import {parcel,gravel,lawn} from '../../landscape/cover.js'
import {standard} from '../../landscape/trees.js'
import {holyTrinity,lewSchool,yelfordChurch} from './curbridgeValeChurches.js'
import {lewHouse,yelfordManor} from './curbridgeValeHouses.js'

// OS 25-inch SP3105–3506, c.1910. Follow the separate yard outlines,
// particularly where a road clips the corner of a fold. Unidentified
// ranges use Ducklington sections. Bay divisions, stacks and uses are
// inferred. Orchard runs follow the marks, fruit varieties unknown.
const reed='#978565',tile='#88543a',slate='#666967'
const earth={...gravel,colour:'#ad997a'}
function orchard(g,a,b,cols,rows,angle){
  const c=Math.cos(angle),s=Math.sin(angle)
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)
    standard(g,a+i*8*c-j*9*s,b+i*8*s+j*9*c,4.7+(i+j*3)%5*.29,'orchard',{spread:.57})
}

export function lew(g){
  holyTrinity()
  lewHouse()
  lewSchool()
  // The two lines converge towards the house. Leave the bend in the
  // sweep clear of the last pair, for a view of the porch between them.
  for(const k of [-1,1])for(let i=0;i<9;i++){
    const r=k*(9-.17*i)
    standard(g,-18536+9.72*i-r*.49,46+5.64*i+r*.87,13+i%3,'lime',{spread:.47})
  }
  stoneGate(-18541.3,45.7,-18539.2,41.67)
  parcel([[-18456,103],[-18442,101],[-18429,116],[-18436,131],[-18452,125]],gravel)
  orchard(g,-18396,72,3,5,-.29)
  // Post Office, cross green and the three groups above the school.
  house([-18562,32,-18560,23],7.1,5.23,2.87,'sds','sss',stoneRoof)
  house([-18631,16,-18615,21],5.2,4.08,2.94,'wdwwdw','w-ww-w',reed,'lcr')
  barn([-18599,35,-18579,40],4.8,2.29,1.81,stoneRoof)
  boundary([[-18557,14],[-18559,34],[-18562,49],[-18597,43]],.69)
  orchard(g,-18619,28,3,3,.15)
  house([-18658,192,-18640,199],4.6,4.71,2.36,'wwddww','w-ww-w',stoneRoof,'lcr')
  house([-18726,273,-18705,259],6.2,4.49,3.33,'wdwwdwwdw','w-ww-ww-w',reed,'lcr')
  house([-18787,349,-18773,329],5.62,4.91,2.61,'wdwwddww','w-ww--ww',stoneRoof,'lcr')
  house([-18576,229,-18601,206],5.76,4.62,2.86,'wdwwdwwdwwdw','w-ww-ww-ww-w',stoneRoof,'lcr')
  barn([-18556,221,-18564,215],4.08,2.46,1.64,tile)
  // University Farm. The road-facing sheds step down the hill and
  // turn into a deeper barn on the far side of the school wall.
  house([-18909,543,-18924,553],7.71,5.28,3.24,'wsdsw','sssss',stoneRoof)
  barn([-18926,554,-18940,563],6.31,3.77,2.58,stoneRoof)
  house([-18942,564,-18966,579],5.5,4.58,2.55,'wdwwdwwdw','w-ww-ww-w',stoneRoof,'lcr')
  barn([-18974,582,-18998,598],5.28,2.91,2.04,reed)
  barn([-18936,586,-18965,594],5.8,3.13,2.29,tile)
  barn([-18915,561,-18932,572],6.33,2.68,2.34,stoneRoof)
  barn([-18904,584,-18912,563],4.45,2.56,1.84,slate)
  parcel([[-18963,589],[-18937,568],[-18913,555],[-18908,585],[-18952,590]],earth)
  orchard(g,-18929,606,5,4,-.4)
}

// SP3206–3305. Morgans and Manor Farms stand on opposite sides of
// the bend. NHLE 1053509, Lower Farm, a short earlier range with a
// projecting cross wing. Position of the 1675 work in plan inferred.
export function ridge(g){
  house([-18191,194,-18182,181],7.22,5.46,3.49,'wwdww','wwwww',stoneRoof)
  barn([-18244,147,-18219,136],6.2,3.72,3.25,stoneRoof)
  barn([-18217,136,-18196,145],4.56,2.56,1.97,tile)
  barn([-18230,184,-18244,151],4.91,2.41,1.93,slate)
  barn([-18200,198,-18221,189],5.32,3.11,2.36,stoneRoof)
  barn([-18236,157,-18221,164],5.88,2.5,2.05,reed)
  orchard(g,-18181,192,4,4,.46)
  barn([-18150,246,-18167,260],5.22,2.99,2.19,stoneRoof)
  barn([-18144,276,-18127,264],4.66,2.44,1.94,tile)
  house([-18121,252,-18106,267],7.31,5.42,3.26,'wsdsw','wsssw',stoneRoof)
  barn([-18117,247,-18133,229],5.26,3.67,2.75,stoneRoof)
  barn([-18147,272,-18164,271],4.14,2.8,1.77,slate)
  house([-17759,181,-17770,191],5.78,4.85,2.92,'wdww','wwww',stoneRoof)
  house([-17755.18,173.11,-17761.2,178.58],9.05,5.42,3.52,'ww','ww',stoneRoof,'r')
  barn([-17742,220,-17757,197],5.05,2.83,2.15,tile)
  barn([-17767,223,-17780,206],6.73,3.49,2.69,stoneRoof)
  barn([-17749,230,-17764,231],4.7,2.35,1.77,slate)
  // Lew Lodge, Mount Owen and Coalpit farms down towards Aston.
  house([-18364,1258,-18369,1280],7.06,5.28,3.33,'ssdss','sssss',stoneRoof)
  barn([-18343,1272,-18334,1246],5.22,3.27,2.55,tile)
  barn([-18357,1235,-18337,1241],5.43,2.78,2.21,slate)
  orchard(g,-18357,1283,3,4,.36)
  house([-18495,1574,-18486,1553],6.4,4.98,3.28,'wwdww','wwwww',stoneRoof)
  barn([-18505,1605,-18495,1576],5.9,3.73,2.46,stoneRoof)
  barn([-18532,1562,-18500,1550],4.94,2.51,2.08,tile)
  barn([-18519,1598,-18532,1568],5.63,2.76,2.23,reed)
  barn([-18585,1988,-18613,1977],6.22,3.87,2.87,stoneRoof)
  house([-18612,1990,-18621,2009],7.34,5.36,3.17,'wsdsw','wsssw',stoneRoof)
  barn([-18592,2027,-18610,2017],4.87,2.78,1.78,tile)
  orchard(g,-18643,2011,4,4,.45)
}

export function yelford(g){
  // Newhouse. A square of sheds set diagonally to the parish grid.
  barn([-16578,1253,-16546,1223],5.69,3.36,2.85,stoneRoof)
  barn([-16544,1224,-16521,1248],5.87,3.17,2.18,tile)
  barn([-16523,1251,-16543,1270],4.73,2.48,1.91,slate)
  barn([-16563,1271,-16576,1257],4.76,2.58,1.81,reed)
  house([-16524,1286,-16541,1302],7.43,5.48,3.22,'wsdsw','wsssw',stoneRoof)
  house([-16328,1542,-16314,1534],5.59,4.66,2.78,'wdwwd','w-ww-',stoneRoof)
  // Claywell, outside the wood.
  house([-15878,1235,-15862,1240],6.41,5.12,2.96,'sds','sss',stoneRoof)
  barn([-15890,1259,-15864,1277],5.87,3.77,2.78,stoneRoof)
  barn([-15856,1284,-15889,1300],5.05,2.75,2.11,tile)
  barn([-15897,1299,-15907,1270],4.6,2.69,1.95,reed)
  orchard(g,-15844,1268,3,5,.36)
  // Rectory garden south of the churchyard, then the manor and the
  // farm north of it. The west side of the forecourt stays open.
  yelfordChurch()
  yelfordManor()
  house([-15127,1832,-15126,1817],7.05,5.25,3.2,'sds','sss',stoneRoof)
  barn([-15146,1822,-15157,1824],4.79,2.3,1.92,tile)
  orchard(g,-15153,1841,5,3,-.08)
  parcel([[-15126,1811],[-15113,1811],[-15113,1844],[-15126,1844]],lawn)
  standard(g,-15147,1797,11.5,'yew')
  standard(g,-15142,1783,13.4,'lime')
  standard(g,-15073,1776,12.1,'ash')
  standard(g,-15086,1739,14,'elm')
  barn([-15055,1690,-15009,1695],6.1,3.13,2.66,stoneRoof)
  barn([-15054,1729,-15055,1694],5.34,3.47,2.35,reed)
  barn([-15010,1699,-15013,1727],4.46,2.53,1.95,tile)
  barn([-15036,1716,-15035,1696],5.92,2.69,2.36,stoneRoof)
  barn([-15019,1735,-15042,1732],4.84,3.03,2.04,stoneRoof)
  windlass(-15042,1724,.09)
}
