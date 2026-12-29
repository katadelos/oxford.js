import {face,passage,sides,slate,oak,gradedSill} from '../../architecture/range.js'
import {villageRange,cottage,store,light,stack} from '../north/duckRanges.js'
import {well} from '../north/curbridgeRanges.js'
import {boundary} from '../east/oldHeadingtonFabric.js'
import {parcel,path,lawn,gravel,clay} from '../../landscape/cover.js'
import {standard} from '../../landscape/trees.js'
import {stBritius} from './curbridgeValeNorthChurch.js'
import {northFields} from './curbridgeValeNorthFields.js'

// The County Series fixes the many separate holdings, not their uses
// or elevations. Use the local Ducklington cottage and byre construction
// for unrecorded facades, with the long sides towards the working courts.
const sheet='NLS OS 25-inch SP29–35/06–09, Brize Norton, Caswell and Ducklington'
const stone='#857968',thatch='#978565'
const record=(id,source=sheet)=>({id:'brize-norton/'+id,period:1910,source,
  inferred:'Heights, roof coverings, use and door and window positions where the OS shows only hatching'})
function home(id,line,d,h,r,down,up,roof=stone,stacks='lr'){
  return cottage(id,line,d,h,r,down,up,roof,stacks,record(id))
}
function barn(id,line,d,h=3.14,r=d*.4,roof=stone){
  return store(id,line,d,h,r,roof,record(id))
}

// SP3007 parcel 160, NHLE 1052445. Five openings including the ends
// of both cross wings. The broad hall stack has four flues. The porch
// faces away from the road, across the narrower southern garden.
function manor(){
  const source=sheet+', Manor House 160, NHLE 1052445'
  const h=5.76,d=8.46,r=3.85
  const hall=villageRange('hall',[-20971.28,-1254.69,-20957.13,-1260.24],d,h,r,stone,record('manor/hall',source))
  const f=hall.front
  f.door({id:'door',x:-4.27,width:1.28,height:2.21,fanlight:'square',fanHeight:.41,
    kind:'panelled',paint:'#435347',sill:gradedSill(f,-4.27,1.28)})
  for(const x of [-.16,4.75]){
    light(f,'pair-'+x,x,1.61,2.24,1.66,true,4)
    light(hall.back,'yard-'+x,-x,1.49,1.43,1.25)
  }
  for(const x of [-4.27,-.16,4.75])light(f,'chamber-'+x,x,4.57,1.38,1.32)
  const p=face(f,-4.27,2.19)
  p.w=2.73
  passage(p,2.19,3.29,.857,2.23,.36,'#c8b89b')
  p.box(0,2.67,.178,.244,.403,.231,'#d9c8a5')
  p.box(0,3.31,-1.095,2.95,.184,2.42,stone)
  f.box(1.94,9.34,-d/2,2.21,2.59,.95,'#c7b69a')
  for(const y of [10.47,10.67])f.box(1.94,y,-d/2,2.41,.136,1.19,'#d1c2a6')
  for(let i=0;i<4;i++){
    const x=1.16+i*.52
    f.box(x,11.24,-d/2,.436,1.04,.61,'#baa78d')
    f.box(x,11.73,-d/2,.51,.166,.72,'#d7c6a5')
    f.box(x,11.82,-d/2,.288,.033,.36,'#493d33')
  }
  for(const [name,x,w,depth] of [['west',-7.6,6.32,10.74],['east',7.6,6.41,12.93]]){
    const k=Math.sign(x),line=[...f.survey(x+k*w,1.37),...f.survey(x+k*w,1.37-depth)]
    if(k<0)line.push(...line.splice(0,2))
    const v=villageRange(name,line,w,5.83,3.52,stone,{...record('manor/'+name,source),gableEnds:sides})
    const end=v.gables[k<0?1:-1]
    for(const y of [1.56,4.51]){
      if(k<0)light(end,'west-'+y,0,y,1.37,1.28)
      else end.box(0,y,.026,1.37,1.28,.069,'#ab997b')
      end.box(0,y+.743,.032,1.78,.179,.153,oak)
      light(v.front,'side-'+y,1.71,y,1.16,1.19)
    }
    stack(v,k*2.46,9.35,-w/2,true)
  }
  path([[-21008,-1264],[-20989,-1259],[-20981,-1249],f.survey(-4.27,3.18),f.survey(-4.27,.09)],2.2)
  parcel([[-20998,-1260],[-20974,-1275],[-20946,-1262],[-20939,-1208],[-20979,-1190]],lawn)
  barn('manor/stable',[-20959,-1235,-20944,-1241],5.1)
  barn('manor/fold',[-20988,-1291,-20978,-1294],5.26)
  barn('manor/byre',[-20982,-1312,-20952,-1322],5.71,3.41)
  barn('manor/far',[-20982,-1340,-20926,-1359],5.47,3.64)
  barn('manor/barn',[-20966,-1295,-20933,-1306],8.6,4.03,3.89)
  boundary([[-20973,-1178],[-20925,-1193],[-20939,-1232]],1.35)
  boundary([[-21003,-1258],[-20983,-1207],[-20978,-1176]],1.23)
}

// Plots 128–160. At the chapel a shortcut bypasses both turns of the
// dogleg. Keep the front of Rookery Farm clear across the triangle.
function grange(){
  barn('grange/west',[-21385,-1704,-21397,-1707],6.1)
  barn('grange/long',[-21399,-1708,-21365,-1700],6.42,3.83)
  barn('grange/yard',[-21387,-1641,-21376,-1687],7.88,3.77)
  barn('grange/shed',[-21381,-1719,-21356,-1713],4.28,2.57)
  parcel([[-21399,-1703],[-21379,-1699],[-21393,-1636],[-21400,-1640]],clay)
  home('rookery/house',[-21213,-1507,-21193,-1526],7.1,5.04,3.11,'scdcs','ccccc')
  barn('rookery/road',[-21176,-1548,-21188,-1553],6.28)
  barn('rookery/fold',[-21158,-1545,-21151,-1564],5.8,3.58)
  barn('rookery/north',[-21150,-1561,-21121,-1554],5.28)
  barn('rookery/barn',[-21117,-1534,-21110,-1565],7.62,3.82,3.45)
  barn('rookery/cross',[-21123,-1535,-21140,-1541],5.5)
  path([[-21161,-1541],[-21145,-1554],[-21124,-1545]],3.67,clay)
  home('cross/triangle',[-21066,-1495,-21042,-1491],6.11,4.33,2.87,'cdccdc','cc-cc-',stone,'lmr')
  home('cross/north',[-21048,-1508,-21037,-1506],6.18,4.63,2.8,'dcs','cc-',slate)
  home('cross/east',[-21026,-1503,-21028,-1492],5.94,4.61,2.83,'cdc','ccc')
  home('cross/row',[-21027,-1458,-21024,-1442],6.5,4.52,3.12,'dccd','cccc',thatch,'m')
  const f=villageRange('chapel',[-21051,-1470,-21044,-1470],11.3,4.03,2.53,slate,
    {...record('primitive-methodist',sheet+', Primitive Methodist Chapel 153'),gableEnds:sides})
  f.front.door({id:'door',kind:'boarded',paired:true,width:1.37,height:2.37,paint:oak,sill:.08})
  for(const x of [-2.02,2.02])f.front.opening({id:'light-'+x,x,y:2.04,width:.87,height:2.12,
    lights:1,kind:'pointed',rise:.48,rows:4,bars:0})
  for(const k of sides)for(const x of [-3.42,0,3.42])
    f.gables[k].opening({id:'bay-'+x,x,y:2.23,width:1.27,height:2.32,lights:2,kind:'pointed',rise:.59,rows:5})
}

function school(){
  const f=villageRange('school',[-20969,-964,-20976,-981],8.41,4.45,3.64,slate,
    {...record('school',sheet+', School 170'),gableEnds:sides})
  for(const x of [-6.31,-2.35,1.64,5.9])for(const wall of [f.front,f.back])
    light(wall,'classroom-'+x,x,2.61,2.71,2.53,false,4)
  const end=f.gables[-1]
  end.door({id:'door',x:-1.83,width:1.25,height:2.3,sill:gradedSill(end,-1.83,1.25),kind:'boarded'})
  light(end,'south',1.12,2.51,2.39,2.49,false,4)
  end.opening({id:'upper',x:0,y:5.07,width:1.78,height:1.94,rise:.93,kind:'pointed',lights:2,rows:4})
  home('school/lodge',[-20979,-952,-20965,-957],5.08,3.58,2.59,'dccc','',slate,'r')
  path([[-20956,-951],[-20965,-954],[-20972,-960]],2.45,gravel)
  boundary([[-20961,-962],[-20977,-997],[-21010,-986]],.94)
  boundary([[-20957,-953],[-20948,-929],[-21001,-909]],.91)
}

// Vicarage road and PO. The east edge of 173 ends at the churchyard,
// leaving a very short view through to the school and the inn.
function street(){
  home('manor-row',[-21041,-1199,-21001,-1214],5.6,4.05,3.11,'cdccdccdc','c-cc-cc-c',stone,'lmr')
  home('post-office',[-20975,-1175,-20973,-1161],7.3,5.11,2.86,'sds','sss')
  home('post-row',[-20973,-1159,-20972,-1145],5.46,4.63,2.81,'dcdc','cccc',stone,'m')
  barn('post-yard',[-20964,-1143,-20949,-1142],7.29)
  home('crossroads',[-21009,-1136,-20986,-1141],6,4.87,2.88,'cdccds','cc-cc-',stone,'lmr')
  home('corner',[-21015,-1118,-20998,-1127],5.2,4.11,3.25,'dccd','-cc-',thatch,'m')
  barn('fold',[-21037,-1146,-21033,-1131],7.38)
  home('west',[-21100,-1099,-21083,-1103],6.2,4.8,2.75,'sdcsc','ccccc')
  barn('west/fold',[-21095,-1129,-21089,-1110],6.69)
  barn('west/return',[-21116,-1125,-21101,-1131],5.1)
  home('vicarage',[-21103,-1040,-21107,-1059],8.39,5.66,3.24,'ssdss','sssss')
  barn('vicarage/shed',[-21099,-1058,-21098,-1076],4.11,2.84)
  home('church-farm/house',[-21044,-1089,-21034,-1066],7.1,5.12,3.02,'ssdscc','sssccc',stone,'lr')
  barn('church-farm/north',[-21016,-1069,-21004,-1072],5.38)
  barn('church-farm/long',[-21013,-1043,-21045,-1033],5.61,3.67)
  barn('church-farm/short',[-21059,-1041,-21064,-1066],6.27)
  barn('church-farm/byre',[-21066,-1034,-21075,-1031],4.35)
  barn('church-farm/fold',[-21068,-991,-21041,-995],4.52)
  barn('church-farm/return',[-21062,-969,-21068,-990],4.91)
  barn('church-farm/south',[-21035,-972,-21061,-969],5.05)
  parcel([[-21074,-991],[-21033,-998],[-21031,-967],[-21062,-964]],clay)
  home('south-row',[-20983,-1052,-20974,-1023],5.45,4.74,2.67,'cdccddcc','cc-cc-cc',stone,'lmr')
  school()
  barn('school/road',[-20944,-942,-20913,-951],5.63,3.01)
  home('chequers',[-20928,-907,-20923,-896],8.22,5.13,3.12,'sds','sss')
  home('chequers/yard',[-20930,-916,-20910,-921],6.15,4.3,2.77,'dccdc','cc-cc')
  barn('chequers/fold',[-20910,-927,-20912,-940],4.33)
  home('chequers/west',[-20963,-912,-20946,-918],6.21,4.39,2.74,'cddc','c--c',slate,'m')
  boundary([[-21017,-1149],[-21008,-1119],[-20990,-1129]],1.01)
  boundary([[-21011,-1075],[-20999,-1044],[-20993,-1030],[-20986,-1012]],1.12)
  path([[-21073,-1095],[-21064,-1066],[-21058,-1059],[-21048,-1053]],2.81)
}

function haddon(){
  // Plots 227–254 on the long curve below the Chequers.
  home('haddon/north',[-20929,-743,-20891,-754],5.24,4.26,2.99,'cdcdccdc','c-c-cc-c',stone,'lmr')
  home('haddon/west',[-20878,-700,-20861,-659],6.65,4.39,2.94,'cddccdccdc','cccccc-ccc',stone,'lmr')
  home('haddon/well',[-20876,-756,-20868,-740],6.1,4.13,3.07,'cdcc','cc-c')
  barn('haddon/north-stable',[-20849,-739,-20853,-765],5.46)
  home('haddon/long',[-20866,-737,-20851,-702],6.94,4.79,2.81,'cdccdccdc','cc-cc-ccc',stone,'lmr')
  home('haddon/well-row',[-20837,-653,-20830,-635],6.22,4.32,2.78,'cdcd','c-c-',stone,'m')
  home('haddon/court',[-20883,-649,-20861,-639],6.32,4.62,2.65,'cdccdc','ccc-cc')
  barn('haddon/fold',[-20887,-629,-20867,-631],4.94)
  home('haddon/bend',[-20845,-617,-20829,-583],5.6,4.46,2.74,'cdcdccdc','cccc-ccc',thatch,'lmr')
  home('haddon/garden',[-20812,-615,-20800,-582],6.38,4.54,2.63,'dccdcdcc','cccccccc',slate,'lmr')
  barn('haddon/yard',[-20818,-558,-20852,-553],6.08)
  home('carpenters',[-20784,-514,-20781,-499],7.08,5.26,3.03,'sdss','sscs')
  barn('carpenters/byre',[-20799,-497,-20826,-495],5.16)
  home('upper-haddon/house',[-20781,-428,-20778,-409],6.6,5.01,2.92,'ssdcs','ccccc')
  barn('upper-haddon/long',[-20796,-408,-20793,-363],7.06,3.87,3.34)
  barn('upper-haddon/north',[-20816,-402,-20800,-409],5.7)
  barn('upper-haddon/cart',[-20786,-395,-20771,-398],5.67,3.49)
  barn('upper-haddon/stable',[-20833,-365,-20819,-368],6.34)
  home('upper-haddon/east',[-20743,-364,-20718,-372],5.71,4.44,2.56,'cdccdc','cc-ccc')
  home('upper-haddon/east-cottage',[-20726,-328,-20713,-333],6.51,4.56,2.62,'dcc','-cc')
  path([[-20756,-367],[-20774,-372],[-20790,-385]],4.22,clay)
  path([[-20765,-394],[-20774,-403],[-20784,-412]],2.79,gravel)
  parcel([[-20790,-394],[-20772,-397],[-20760,-365],[-20785,-352]],clay)
  boundary([[-20817,-501],[-20791,-503],[-20789,-495]],.81)
  boundary([[-20788,-489],[-20784,-474]],.81)
  boundary([[-20817,-416],[-20809,-383],[-20816,-373]],1.15)
}

// The yard entrances are both at the corner of two ranges. Grove
// keeps its long northern arm. Astrop's east barn cuts across the
// field boundaries on the south side of the turn (OS 20–22, 139–141).
function uplands(){
  home('grove/house',[-20532,-2620,-20543,-2619],7.03,5.23,3.24,'sds','sss')
  barn('grove/north',[-20553,-2661,-20503,-2666],7.06,3.92,3.33)
  barn('grove/east',[-20508,-2665,-20505,-2639],4.66,2.72)
  barn('grove/shed',[-20507,-2679,-20509,-2698],6.72)
  barn('grove/yard',[-20549,-2655,-20547,-2630],4.09)
  home('grove/cottages',[-20382,-2655,-20370,-2651],6.87,4.45,2.73,'cddc','cccc',stone,'m')
  parcel([[-20549,-2660],[-20508,-2665],[-20506,-2636],[-20544,-2630]],clay)
  path([[-20508,-2630],[-20525,-2637],[-20534,-2649]],3.51,gravel)
  well(-20555,-2663,-.1)
  home('astrop/cottage',[-20290,-1732,-20296,-1743],5.64,4.44,2.68,'cdc','ccc')
  home('astrop/house',[-20348,-1636,-20331,-1641],7.57,5.18,3.26,'ssdss','sssss')
  barn('astrop/threshing',[-20358,-1640,-20344,-1603],6.91,4.17,3.29)
  barn('astrop/fold',[-20387,-1626,-20360,-1637],5.43)
  barn('astrop/cart',[-20354,-1622,-20366,-1617],5.49)
  barn('astrop/yard',[-20378,-1594,-20359,-1600],7.76)
  barn('astrop/byre',[-20416,-1610,-20393,-1621],4.73)
  barn('astrop/end',[-20431,-1580,-20417,-1585],7.16,3.61)
  barn('astrop/return',[-20419,-1594,-20423,-1601],4.72)
  barn('astrop/low',[-20379,-1584,-20360,-1590],4.6)
  parcel([[-20432,-1602],[-20359,-1639],[-20344,-1603],[-20423,-1575]],clay)
  path([[-20395,-1627],[-20389,-1619],[-20383,-1604],[-20369,-1608]],3.65,clay)
  boundary([[-20433,-1607],[-20458,-1598],[-20448,-1566],[-20422,-1576]],1.28)
  home('quarry/house',[-18873,-2720,-18842,-2708],6,4.55,2.71,'dccdccdc','cc-cc-cc',stone,'lmr')
  barn('quarry/fold',[-18852,-2720,-18841,-2749],5.08)
  home('caswell/well',[-19203,-2214,-19221,-2209],5.81,4.67,2.77,'cdccdc','cc-cc-')
}

// Caswell House, NHLE 1048993, the eastern barns and the wall, NHLE
// 1368253. The moat encloses the orchard rather than the whole holding.
// The bridge over its south arm is outside the working court.
function caswell(){
  home('caswell/house',[-18937,-1753,-18923,-1722],8.38,5.88,3.53,'ssdssss','sssssss',slate,'lmr')
  home('caswell/wing',[-18944,-1726,-18965,-1719],6.56,4.92,3.11,'cdccs','ccccc')
  barn('caswell/outbuilding',[-18956,-1773,-18949,-1759],5.97)
  barn('caswell/barn',[-18919,-1733,-18883,-1722],7.42,4.21,3.63)
  barn('caswell/east',[-18882,-1721,-18890,-1701],6.17)
  barn('caswell/south',[-18887,-1694,-18870,-1689],4.68)
  barn('caswell/stables',[-18883,-1747,-18875,-1767],5.75)
  barn('caswell/fold',[-18874,-1767,-18853,-1761],6.19)
  barn('caswell/return',[-18853,-1761,-18860,-1740],4.79)
  barn('caswell/close',[-18845,-1714,-18851,-1672],5.19)
  barn('lower-caswell/long',[-19010,-1397,-18987,-1397],6.1)
  home('lower-caswell/cottage',[-18997,-1443,-19014,-1430],5.91,4.58,2.57,'cdcc','cccc')
  parcel([[-18914,-1749],[-18872,-1761],[-18853,-1742],[-18868,-1711],[-18917,-1729]],clay)
  parcel([[-19031,-1721],[-18957,-1760],[-18927,-1669],[-19018,-1662]],lawn)
  boundary([[-18951,-1756],[-18943,-1740]],1.74)
  boundary([[-18941,-1736],[-18933,-1714],[-18947,-1708]],1.74)
  path([[-18947,-1775],[-18933,-1757],[-18942,-1753],[-18939,-1746]],3.57,gravel)
  path([[-18910,-1738],[-18889,-1731],[-18866,-1732]],3.4,clay)
}

function barleypark(){
  // SP3406 plot 121, the long orchard running away down the slope
  // from the angle in the barn. The diagonal track divides the holding.
  home('barleypark/house',[-16112,-373,-16081,-398],7.58,5.3,3.06,'ssdsccdcc','ccssccccc',stone,'lmr')
  barn('barleypark/north',[-16095,-431,-16072,-407],7,4.04)
  barn('barleypark/long',[-16099,-428,-16117,-409],7.61,4.28,3.28)
  barn('barleypark/yard',[-16131,-379,-16110,-401],4.47,2.85)
  home('barleypark/lodge',[-16210,-319,-16200,-327],5.26,4.29,2.56,'dc','cc')
  barn('barleypark/lower',[-16583,-276,-16566,-289],8.6,3.27)
  barn('barleypark/fold',[-16597,-272,-16587,-279],5.58)
  path([[-16573,-233],[-16582,-252],[-16586,-270]],2.45)
  path([[-16136,-399],[-16116,-389],[-16101,-413]],3.68,clay)
  well(-16140,-372,-.73)
  parcel([[-16134,-393],[-16095,-429],[-16073,-403],[-16102,-376]],clay)
}

export function build(g){
  stBritius()
  manor()
  grange()
  street()
  haddon()
  uplands()
  caswell()
  barleypark()
  northFields(g)
  // The double file beside the manor is separate from the brook.
  for(let i=0;i<11;i++)for(const k of sides)
    standard(g,-21248+20.2*i,-1189-8.1*i+7*k,12.4+(i%4)*.62,'lime')
}
