import {shiltonWoods} from '../../survey/valeWoods.js'
import {withSite} from '../../core/site.js'
import {run,sides,arch,stack,gradedSill,oak,slate} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {house,barn} from '../north/ducklington.js'
import {hovel} from '../north/fulbrookPlots.js'
import {dryWall} from '../north/duckWalls.js'
import {estatePlanting} from '../north/blenheimWoods.js'
import {path,parcel,gravel,pasture,lawn} from '../../landscape/cover.js'
import {roads} from '../../survey/burfordValeNorth.js'
import {lanes} from '../../survey/burfordValeLanes.js'
import {village} from './burfordValeNorthVillage.js'

// OS 25-inch SP2406–2909. 1913, before the airfield and the later
// housing along the Shilton and Brize roads. Rural walling, door
// schedules and pitches inferred from the Windrush farm ranges.
const stone='#b9a584',cover='#777168',dress=material('ashlar','#d5c6aa')
const wall=material('rubble',stone),source='OS SP2408, plot 110. NHLE 1266171, 1266172 and 1225802'
function range(id,ends,depth,eaves,rise){
  return streetRange({id:'woodside/'+id,period:1913,source,
    inferred:'Sills, floor levels, pitch, joinery dimensions and stair turn',
    wall,depth,eaves,roof:{cover,rise},gableEnds:sides},run(...ends))
}

function woodside(){
  // Three-storey house on the lower side of the fold. Exclude the
  // later western addition. The shallow pediment is open at the foot.
  const {front:f,rear}=range('farmhouse',[-26188,-1961.8,-26173,-1957.7],8.23,7.87,3.41)
  for(const x of [-5,0,5])for(const y of [1.62,4.38,6.79]){
    if(!x&&y<2)continue
    f.opening({id:'room-'+x+'-'+y,x,y,width:1.19,height:y>6?1.24:1.69,kind:'sash',lights:2,rows:4})
    rear.opening({id:'yard-'+x+'-'+y,x:-x,y,width:1.07,height:1.32,kind:'sash',lights:2,rows:4})
  }
  const sill=gradedSill(f,0,1.29)
  f.door({id:'hall',width:1.23,height:2.1,fanlight:'square',fanHeight:.391,sill,paint:'#3d5148'})
  f.course({y:2.98,height:.157,depth:.27,material:dress})
  for(const k of sides){
    stack(f,k*7.04,11.24,-4.12,3,stone)
    f.beam(k*.88,sill+2.24,.025,k*.88,sill+2.62,.504,.122,dress)
    f.beam(k*1.16,sill+2.67,.61,0,sill+3.18,.61,.141,dress)
    f.box(k*.57,sill+2.92,.28,1.3,.108,.82,cover,0,-k*.414)
  }
  house([-26172.5,-1957.8,-26167.8,-1956.5],7.33,5.36,2.99,'d','s',cover,'r')
  // Coach house and four-bay barn. The two segmental entries
  // open to the narrow yard above the house.
  const {front:c}=range('coach',[-26186,-1988,-26172.5,-1984.2],5.41,4.96,2.43)
  for(const x of [-3.33,3.33]){
    c.door({id:'coach-'+x,x,width:2.89,height:2.66,sill:gradedSill(c,x,2.89),kind:'boarded',paired:true,paint:oak})
    arch(c,x,2.68,1.53,.35,.2,.19,dress)
    c.opening({id:'loft-'+x,x,y:4.04,width:1.05,height:1.04,kind:'casement',lights:2,rows:2})
  }
  barn([-26171,-1983.6,-26146,-1976.6],5.21,3.94,2.83,cover)
  barn([-26164,-1975,-26167,-1964],4.88,3.09,2.15,cover)
  // Stable and granary. The stair climbs across the face, leaving
  // a clear door below its short landing. The open stalls return
  // along the east side of the second yard.
  const {front:g}=range('granary',[-26144,-1975.1,-26133,-1972],5.93,5.18,2.68)
  for(const y of [0,2.8])g.door({id:'stable-'+y,width:1.19,height:1.98,kind:'boarded',sill:y+.1})
  for(const k of sides){
    g.opening({id:'vent-'+k,x:k*3.85,y:3.96,width:1.16,height:1.13,lights:2,rows:2,kind:'casement'})
    for(let j=0;j<6;j++)g.box(k*3.85,3.53+j*.161,.045,1.1,.053,.161,oak,0,0,.39)
  }
  g.box(0,2.75,.79,1.7,.25,1.72,dress)
  for(const k of sides)g.box(k*.739,1.14,1.44,.23,2.97,.252,wall)
  for(let i=0;i<15;i++){
    const y=2.875*(i+1)/15
    g.box(-5.49+.32*i,y-.103,.98,.343,.205,1.21,dress)
    g.box(-5.49+.32*i,y/2-.47,.98,.324,y+.56,1.072,wall)
  }
  g.obstacle(-2.4,.83,6.67,1.66)
  hovel('woodside/stalls',[-26133,-1970,-26117,-1965],6.04,2.89,1.94,slate,source)
  hovel('woodside/return',[-26137,-1956,-26134,-1969],4.21,2.72,1.77,slate,source)
  dryWall([[-26164,-1956],[-26154,-1953],[-26150,-1969]],1.34)
  dryWall([[-26150,-1969],[-26138,-1966],[-26141,-1953],[-26147,-1954]],1.26)
  path([[-26178,-1953],
    [-26189,-1972],[-26181,-1979]],3.12)
  house([-26089,-1991,-26075,-1987.2],6.09,4.74,2.69,'wdwwd','www-w',cover)
  barn([-26058,-2002,-26037,-1997],6.88,3.64,2.42,cover)
  barn([-26053,-2001,-26055,-1992],4.41,2.63,1.68,cover)
  barn([-26041,-1994,-26043,-1985],3.82,2.68,1.61,cover)
}

function westernFolds(){
  woodside()
  // Bradwell Grove Lodge, Upper Glissard's Plantation and the
  // field buildings on Akeman Street. No standing Roman pavement.
  house([-26564,-2101,-26575,-2104],7.15,3.95,2.72,'wdw','w-w',cover,'m')
  house([-26469,-2736,-26458,-2737],6.11,4.49,2.58,'dww','-ww',cover)
  barn([-26465,-2914,-26454,-2915],4.29,2.65,1.93,slate)
  path([[-26415,-2730],[-26456,-2727],[-26462,-2732]],2.51)
  barn([-26084,-2740,-26054,-2743],6.54,3.63,2.45,cover)
  barn([-26059,-2724,-26060,-2742],4.11,3.12,1.76,cover)
  path([[-26096,-2725],[-26074,-2731]],2.87)
  // Down Barn and the small pair on the angle of the Kencot road.
  barn([-25231,-2787,-25204,-2799],7.1,4.21,2.92,cover)
  barn([-25224,-2816,-25212,-2821],4.26,2.78,1.87,slate)
  barn([-25242,-2785,-25226,-2763],5.33,3.17,2.3,cover)
  house([-25262,-2805,-25248,-2811],6.2,4.79,2.64,'wdww','w-ww',cover)
  house([-25156,-1703,-25152,-1686],5.61,4.68,2.67,'wdwwdw','w-ww-w',cover)
  barn([-25169,-1696,-25156,-1699],3.46,2.82,1.58,cover)
  house([-25726,-1109,-25712,-1124],5.71,4.63,2.68,'dwwwd','-www-',cover)
  house([-25896,-807,-25889,-822],5.23,4.57,2.3,'wddw','w--w',cover)
  // Field Farm on the southern edge of the sheet.
  house([-24994,-51,-24975,-51],7.6,5.2,2.99,'ssdsw','sssss',cover)
  barn([-24963,-51,-24950,-51],8.02,3.91,2.78,cover)
  barn([-24963,-64,-24919,-65],6.29,3.57,2.42,cover)
  barn([-24912,-62,-24913,-51],5.51,2.84,1.67,slate)
  barn([-24985,-30,-24968,-30],5.06,2.94,2.33,slate)
  dryWall([[-24998,-52],[-24998,-27],[-24986,-27]],1.47)
  parcel([[-24996,-49],[-24917,-48],[-24918,-36],[-24994,-36]],gravel)
}

function easternFolds(){
  // Alvescot Down. The road ends in the gap between the farmhouse
  // and the long way round three sides of the fold.
  house([-23849,-729,-23845,-754],7.66,5.31,3.23,'wsdswwd','wssss-w',cover)
  barn([-23843,-797,-23808,-791],6.57,4.13,2.43,cover)
  barn([-23847,-795,-23851,-777],5.36,3.48,1.97,cover)
  barn([-23816,-773,-23812,-789],4.32,2.91,1.82,cover)
  dryWall([[-23841,-756],[-23804,-750],[-23801,-769]],1.13)
  parcel([[-23847,-793],[-23813,-789],[-23817,-752],[-23848,-758]],gravel)
  // Kilkenny. The western line is almost all open sheds. A row
  // of standards accompanies the northern fork of the drive.
  house([-22704,-2198,-22685,-2196],8.74,5.61,3.36,'ssdsw','sssss',cover)
  barn([-22754,-2222,-22712,-2219],9.46,4.57,3.46,cover)
  barn([-22707,-2244,-22706,-2233],7.18,3.77,2.69,cover)
  const evidence='OS SP2808 Kilkenny Farm, plot 67'
  hovel('kilkenny/west',[-22774,-2211,-22770,-2269],3.89,2.72,1.89,cover,evidence)
  hovel('kilkenny/byre',[-22773,-2225,-22755,-2224],4.12,2.73,1.94,slate,evidence)
  barn([-22762,-2207,-22760,-2220],4.12,2.92,1.89,cover)
  barn([-22751,-2257,-22753,-2232],3.72,2.83,1.67,slate)
  barn([-22727,-2218,-22728,-2204],4.27,2.75,1.77,slate)
  barn([-22698,-2211,-22696,-2229],5.03,3.12,1.84,cover)
  barn([-22638,-2092,-22649,-2096],5.47,3.17,2.07,cover)
  path([[-22726,-2196],[-22743,-2203],[-22745,-2210],[-22767,-2216]],2.96)
  dryWall([[-22778,-2200],[-22755,-2198],[-22739,-2199]],1.17)
  parcel([[-22769,-2222],[-22700,-2216],[-22701,-2204],[-22767,-2209]],gravel)
  // Lodge, Lingermans, Macaroni Barn and Glebe Farm.
  house([-22498,-2452,-22487,-2454],6.13,4.61,2.58,'wdw','www',cover)
  path([[-22469,-2457],[-22489,-2448]],2.62)
  house([-22786,-2868,-22775,-2879],5.93,4.62,2.78,'wdw','www',cover)
  barn([-22798,-2934,-22771,-2924],5.16,3.13,2.23,cover)
  path([[-22798,-2869],[-22797,-2894],[-22782,-2925]],2.6)
  barn([-22320,-2891,-22312,-2906],6.52,3.91,2.59,cover)
  path([[-22287,-2892],[-22302,-2894],[-22314,-2897]],2.67)
  house([-22249,-2236,-22264,-2238],7.16,5.17,2.76,'ssdsw','sssss',cover)
  barn([-22263,-2248,-22260,-2270],4.18,3.28,2.12,cover)
  barn([-22258,-2266,-22248,-2264],4.59,3.01,2.11,slate)
  path([[-22240,-2267],[-22248,-2257],[-22258,-2256]],3)
  // Roadside yards and quarry cottages on the approach to Brize.
  house([-22074,-1982,-22063,-1993],7.43,5.16,3.33,'wdww','wwww',cover)
  house([-22037,-2071,-22020,-2069],6.33,5.18,2.63,'sdsws','s-sss',cover)
  barn([-22030,-2024,-22025,-2059],5.64,3.21,2.19,cover)
  barn([-22058,-2018,-22046,-2018],8.23,3.92,2.84,slate)
  barn([-22035,-2040,-22033,-2070],4.2,3.14,1.83,slate)
  path([[-22041,-1926],[-22042,-1974],[-22044,-2030],[-22044,-2050]],3.3)
  house([-21808,-1820,-21801,-1849],5.36,4.69,2.47,'wdwwdwwdwwdw','w-ww-ww-ww-w',cover,'lmr')
  barn([-21821,-1858,-21810,-1855],5.41,2.83,2.05,cover)
  house([-21686,-1756,-21681,-1771],5.18,4.77,2.26,'wdwdw','w-w-w',cover)
  house([-21650,-1733,-21636,-1727],6.02,4.77,2.41,'wwdw','w-ww',cover)
  house([-21605,-1721,-21601,-1738],5.27,4.6,2.31,'wdwwd','w-ww-',cover)
  house([-21557,-1698,-21546,-1695],6.75,4.65,2.68,'wdw','www',cover)
  house([-21516,-1671,-21512,-1694],5.23,4.66,2.52,'wdwwdw','wwwwww',cover)
  house([-21486,-1660,-21482,-1694],5.68,4.76,2.43,'wdwwdwwdw','ww-ww-www',cover,'lmr')
  barn([-21453,-1706,-21475,-1712],4.64,3.16,1.78,cover)
  // Grange Farm, west side of the fold at the Brize sheet join.
  barn([-21415,-1688,-21412,-1707],6.21,3.74,2.38,cover)
  barn([-21407,-1712,-21402,-1711],5.25,2.55,1.61,cover)
  dryWall([[-21415,-1688],[-21417,-1671],[-21420,-1644],[-21402,-1640]],1.14)
  path([[-21798,-1808],[-21796,-1822],[-21791,-1844],[-21790,-1857]],2.41)
  dryWall([[-21822,-1822],[-21815,-1820],[-21810,-1847]],1.14)
  dryWall([[-21677,-1757],[-21657,-1743],[-21634,-1738]],.91)
  path([[-21637,-1725],[-21618,-1727],[-21602,-1743]],2.47)
  barn([-22126,-1086,-22109,-1089],4.59,3.09,1.96,cover)
}

export function farms(){
  westernFolds()
  easternFolds()
}

// Upper and Lower Glissard's, Bradwell Grove Wood, Hen and Chickens,
// and the plantations about Kilkenny. OS symbols distinguish mixed
// timber, conifer belts and fruit. Density and species are inferred.
function woods(s){
  const p=estatePlanting(s,[lanes,roads])
  p.line([[-26478,-2310],[-26530,-2115]],10,13,21,.34)
  p.line([[-25730,-2117],[-25724,-2356]],12,13,22,.27)
  p.line([[-25282,-2796],[-25184,-2698]],13,9,16,.18)
  p.line([[-24648,-1947],[-24536,-1991]],15,9,16)
  p.line([[-22704,-2263],[-22598,-2250]],11,12,17)
  p.line([[-22951,-1666],[-22789,-1653]],11,12,18,.64)
  p.line([[-22451,-1616],[-22425,-1832]],13,13,21,.51)
  p.line([[-24521,-1917],[-24544,-1953]],12,8,14)
  for(const plot of shiltonWoods)p.wood(...plot)
  for(const [a,b,h] of [[-24270,-1788,12],[-24309,-1788,11],[-24340,-1821,13],
    [-24319,-1906,8],[-24278,-2061,11],[-24213,-2082,9],[-24163,-1975,13],
    [-24247,-2298,9],[-24242,-2363,13],[-24417,-1964,11],[-24449,-1960,9]]){
    p.stand(a,b,h)
  }
  parcel([[-24358,-1835],[-24346,-1851],[-24326,-1851],[-24303,-1826],[-24338,-1795]],lawn)
  parcel([[-23802,-749],[-23757,-737],[-23785,-690],[-23823,-720]],pasture)
  p.finish()
}

export function build(){
  village()
  farms()
  withSite(null,(_,s)=>woods(s))
}
