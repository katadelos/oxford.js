import {parade} from './north/parade.js'
import {woodstockVillas} from './north/woodstock.js'
import {grazingHerds} from '../activity/cattle.js'
import {hinkseyHill} from './west/hinkseyHill.js'
import {hinkseyVillage} from './west/hinkseyVillage.js'
import {stLaurence} from './west/stLaurence.js'
import {backbone} from './west/backbone.js'
import {headington} from './east/headington.js'
import {cowley} from './east/cowley.js'
import {headingtonHall} from './east/headingtonHall.js'
import {stClements} from './east/stClements.js'
import {isisFields} from './west/isisFields.js'
import {southWorks} from './west/southWorks.js'
import {hinksey} from './west/hinksey.js'
import {grandpont} from './west/grandpont.js'
import {abingdon} from './west/abingdon.js'
import {ebbes} from './west/ebbes.js'
import {friars} from './west/friars.js'
import {castleStreet} from './west/castleStreet.js'
import {jerichoPoint} from './west/jerichoCourts.js'
import {jerichoWharf} from './west/jerichoWharf.js'
import {jerichoWalton} from './west/jerichoWalton.js'
import {banburySouth} from './north/banburySouth.js'
import {bevington} from './north/bevington.js'
import {waltonManor} from './north/waltonManor.js'
import {infirmary} from './north/infirmary.js'
import {observatoryStreet} from './north/observatoryStreet.js'
import {radcliffeObservatory} from '../university/radcliffeObservatory.js'
import {norhamEast} from './north/norhamEast.js'
import {bradmoreVillas} from './north/bradmore.js'
import {norhamNorth} from './north/norhamNorth.js'
import {norhamSouth} from './north/norhamSouth.js'
import {magdalenLandscape} from './east/magdalenLandscape.js'
import {holywellDistrict} from './east/stCross.js'
import {mansfield} from '../colleges/mansfield.js'
import {manchester} from '../colleges/manchester.js'
import {somerville} from '../colleges/somerville.js'
import {norham} from './north/norham.js'
import {clemLink} from './east/clemLink.js'
import {clemChurch} from './east/clemChurch.js'
import {osney} from './west/osney.js'
import {railStation} from './west/railStation.js'
import {universityParks} from '../university/universityParks.js'
import {marstonFerry} from './east/marstonFerry.js'
import {marston} from './east/marston.js'
import {sepulchre} from './west/sepulchre.js'
import {hythe} from './west/hythe.js'
import {navigation} from '../water/navigation.js'
import {worcesterGrounds} from '../colleges/worcesterGrounds.js'
import {jericho} from './west/jericho.js'
import {barnabas} from './west/barnabas.js'
import {press} from '../university/press.js'
import {rewley} from './west/rewley.js'
import {stJohns} from '../colleges/stJohns.js'
import {wadham} from '../colleges/wadham.js'
import {alfred} from './north/alfred.js'
import {stJohnStreet} from './north/stJohnStreet.js'
import {wellington} from './north/wellington.js'
import {gilesWest} from './north/gilesWest.js'
import {gilesEast} from './north/gilesEast.js'
import {parksEnvirons} from '../university/parksEnvirons.js'
import {museumLabs} from '../university/museumLabs.js'
import {museumGrounds} from '../university/museumGrounds.js'
import {universityMuseum} from '../university/universityMuseum.js'
import {parksNorth} from '../university/parksNorth.js'
import {keble} from '../colleges/keble.js'
import {museumStreet} from './north/museumRoad.js'
import {balliol} from '../colleges/balliol.js'
import {trinity} from '../colleges/trinity.js'
import {broadNorth} from './broad/broadNorth.js'
import {broadSouth} from './broad/broadSouth.js'
import {northgate} from './central/northgate.js'
import {broadYards} from './broad/broadYards.js'
import {oldAsh} from '../university/oldAsh.js'
import {greenFront} from './central/greenFront.js'
import {cattleMarket} from './central/cattleMarket.js'
import {magdalen} from './north/magdalen.js'
import {exeter} from '../colleges/exeter.js'
import {lincoln} from '../colleges/lincoln.js'
import {jesus} from '../colleges/jesus.js'
import {redLion} from './north/redLion.js'
import {randolph} from './north/randolph.js'
import {beaumontEast} from './north/beaumontEast.js'
import {worcesterCollege} from '../colleges/worcesterCollege.js'
import {ashmolean} from '../university/ashmolean.js'
import {beaumont} from './north/beaumont.js'
import {worcester} from './west/worcester.js'
import {newRoad} from './west/newRoad.js'
import {tidmarsh} from './west/tidmarsh.js'
import {millStream} from '../water/stream.js'
import {motte} from './west/motte.js'
import {angle,world} from '../survey/southRoads.js'
import {union} from '../union/union.js'
import {finishSites} from '../core/site.js'
import {georgeNorth} from './george/georgeNorth.js'
import {georgeSE} from './george/georgeSE.js'
import {georgeSW} from './george/georgeSW.js'
import * as T from 'three'
import {workshop} from '../core/scene.js'
import {queen} from './central/queen.js'
import {castle} from './west/castle.js'
import {thomas} from './west/thomas.js'
import {wharf,millQuarter,fisherRow,parkEnd} from './west/mill.js'

const blocks=[]
const centre=district()
export const freeYards=centre.lots.free
function view(name,a,b,heading,tilt=0,height=1.65){
  return [name,...world(a,b),heading+angle*180/Math.PI,height,tilt]
}
export const westPlaces=[
  view('Great Western Railway',-493,144,290,8),
  view('Steam goods train',-548.64,49.5,209,1),
  view('Botley Road bridge',-556,251,86,4),
  view('Botley Road underpass',-493,248,269,4),
  view('Botley Road foot tunnel',-503,254.05,272,2),
  view('Oxford stations',-467,295,338,-34,98),
  view('Hanley’s maltings',-432,368,161,20),
  view('Marston Ferry',927,-2469,91,2),
  view('Victoria Arms',988,-2484,116,8),
  view('Tumbling Bay',-736,-65.6,247,-8,2.2),
  view('Tumbling Bay from above',-754,14,337,-43,67),
  view('Seven Arches allotments',-1524,188,337,-12,5),
  view('New Botley',-1027,294,303,7),
  view('West Oxford School',-946,462,55,10),
  view('Ferry Hinksey Road',-931,342,318,6),
  view('Osney Arms',-988,293,222,8),
  view('Railway Mission Hall',-1050,294,330,9),
  view('Earl Street',-1405,298,185,6),
  view('Duke Street',-1341,304,185,6),
  view('Hill View Road',-995,383,354,6),
  view('Alexandra Road',-1051,386,3,6),
  view('Henry Road',-1007,206,156,6),
  view('Binsey Lane',-1185,97.6,143,4),
  view('Helen Road',-1069,204,153,6),
  view('Botley village',-1994,194,240,7),
  view('Old Botley',-2148,244,51,6),
  view('Oatlands Meadow',-1080,472,0,-47,191),
  view('Botley Mill',-1951,205,195,5),
  view('Botley from above',-2078,390,0,-55,229),
  view('Osney Bridge',-702,271.2,104,5),
  view('Bridge Street',-767,350,175,5),
  view('Holly Bush Inn',-771,299,226,10),
  view('North Street',-724,295.5,118,10),
  view('The Waterman',-691,523,301,8),
  view('West Street',-830.8,411,155,7),
  view('Swan Street',-826,463,282,9),
  view('South Street',-749,528,253,6),
  view('East Street',-688,410,355,4),
  view('Cripley Place',-639,152.3,85,6),
  view('Mill Street',-585,358,177,4),
  view('St Frideswide’s Church',-852,281,151,11),
  view('The Kite',-580,368,316,14),
  view('The Old Gatehouse',-606,271,337,8),
  view('Osney electric works',-688,394,120,10),
  view('Osney Cemetery',-532.94,476,169,6),
  view('Osney Chapel',-524,534,37,8),
  view('Osney Mill',-598,578,215,14),
  view('Osney mill race',-641,583,129,7,3.1),
  view('Osney Abbey',-601.2,602.25,176,9),
  view('Osney Lock',-649.6,631,12,-9,3.1),
  view('Osney Mill and lock',-649,695,14,-37,65),
  view('Osney Town',-696,609,340,-43,192),
  view('Cricket Pavilion',567,-768,147,7),
  view('University Parks from above',606,-535,355,-55,354),
  view('Parson’s Pleasure',1081,-582,88,3),
  view('Cherwell footbridge',1168,-649,232,4),
  view('Mesopotamia Walk',1216,-461,107,2),
  view('Addison’s Walk',1171.1,265,102,1),
  view('Magdalen Grove',1044,98,139,1),
  view('Deer Park',1353,158,239,-8,9),
  view('Water Walks',1272,33,96,0),
  view('St Clement’s recreation grounds',1614,78,75,1),
  view('Magdalen cricket ground',1791,-222,306,-7,6),
  view('King’s Mill wood',1668,30,24,2),
  view('Magdalen meadows from above',1374,352,356,-49,311),
  view('King’s Mill',1689,-166.4,284,5),
  view('St Clement’s Church',1728,194,311,6),
  view('Port Mahon',1564.8,468.7,155,21),
  view('Cherwell Street',1700,279,295,7),
  view('Headington Hill Hall',2211,-48,266,10),
  view('Morrell’s garden',2130,-18,53,9),
  view('Headington Hill estate',2008,181,32,-29,133),
  view('Headington Hill bridge',2235,43,59,10),
  view('Top Lodge',2363,-40,344,8),
  view('Lower Lodge',1892,211,21,7),
  view('Headington Hill dairy',2052,161,331,9),
  view('Headington Hill from above',2160,592,0,-49,548),
  view('Headington Hill plan',2150,5,0,-89.95,765),
  view('South Park',2410,355,265,-8,10),
  view('The Rise',2098,162,266,7),
  view('Warneford gardens',2719,464,46,7),
  view('Cheney Lane',2119,160,278,4),
  view('Raised footpath',2310,-16,237,-4),
  view('Headington Reservoir',2343,64,26,-22,41),
  view('Hill Top House',2393,-31,68,7),
  view('Training School',2535,-26,317,8),
  view('Warneford Asylum',2844,384,230,9),
  view('Warneford from above',2655,569,38,-42,172),
  view('Warneford Chapel',2732,386,237,14),
  view('Leopold Street depot',2092,1086,303,-34,57),
  view('Cowley Road nursery',1890,1040,10,-28,88),
  view('Cheney Farm',2650,228,130,5),
  view('Pullen’s Lane',2432,-384,250,8),
  view('The Pullens',2443,-350,56,8),
  view('The Croft',2494,-432,29,8),
  view('Cuckoo Lane',2412,-220,51,1),
  view('St Clement’s plan',1635,420,0,-89.95,526),
  view('London Place',1698,381,321,10),
  view('Cherwell Street',1745,286,285,7),
  view('St Clement’s Brewery',1674,237,211,-14,18),
  view('Bath Street',1558,365,332,8),
  view('Pembroke Street East',1645,543,346,6),
  view('Cross Street',1797,517,254,4),
  view('St Ignatius Chapel',1602,512,312,7),
  view('St Clement’s bathing place',1607,189,98,2),
  view('St Clement’s from above',1761,670,326,-38,298),
  view('Wesley Hall',1598,684,333,15),
  view('Elm Tree Tavern',1602,691,67,8),
  view('East Oxford Music Hall',1641,708,264,10),
  view('Cowley Road shops',1733,751,111,6),
  view('James Street',1752,760,206,6),
  view('Union Street, Cowley',1794,780,120,6),
  view('East Avenue',1959,866,31,7),
  view('Oxford Workhouse',2118,828,35,6),
  view('St Mary and St John',2149,987,144,15),
  view('Divinity Road',2204.7,898.9,36,5),
  view('Cowley from above',1650,1127,39,-38,312),
  view('Headington junction',1634,435.7,57,6),
  view('Riverside Walk',778,-1007,158,2),
  view('Marston cornfield',2451,-1775,43,-9,2),
  view('Marston pasture',1531,-1915,52,-6,3),
  view('Old Marston',1686,-2210,335,4),
  view('St Nicholas Church',1737,-2353,325,8),
  view('Old Marston from above',1825,-2077,338,-41,209),
  view('New Marston',1846,-510,78,5),
  view('Somerset House',1836,-514,312,7),
  view('George Street',146,130,285,6),
  view('George Street looking east',34,153.7,81,5),
  view('New Theatre',195,119,294,15),
  view('City High School',55,146,130,14),
  view('Gloucester Green',9,113,157,11),
  view('Cattle market',36.4,79.9,36,-4),
  view('Market from above',22,164,4,-50,95),
  view('Corn Exchange',-1,158,61,16),
  view('George Street from above',114,243,355,-52,138),
  view('Red Lion Square',109.7,93.3,71,7),
  view('Magdalen Street',245.3,64.3,324,9),
  view('St Mary Magdalen',232.6,46.5,46,21,2.1),
  view('Magdalen east windows',279.3,39,313,13),
  view('Magdalen north churchyard',235,-6,147,10),
  view('Magdalen south churchyard',246,61,27,12),
  view('Martyrs’ Memorial',220,-44,132,16),
  view('Worcester Street',-64,119,61,8),
  view('Worcester College',-38,-5,275,14),
  view('Beaumont Street',70,-10,266,8),
  view('Randolph Hotel',168,-31,112,14),
  view('Ashmolean Museum',175,-30,346,14),
  view('Taylor Institution',242,-57,280,13),
  view('Ashmolean galleries',109,-142,144,-35,57),
  view('Ashmolean to Somerville',172,128,343,-49,382),
  view('St Giles yards from above',89,-205,337,-89.95,270),
  view('Radcliffe quarter',-15,-342,339,-51,394),
  view('Radcliffe Infirmary',47,-600,247,11),
  view('St Luke’s Chapel',36,-604,328,15),
  view('Radcliffe Infirmary from above',45,-478,320,-45,126),
  view('Radcliffe Observatory',-95.4,-619,0,21),
  view('Tower of the Winds',-132,-627,45,0,25),
  view('Observatory from above',-166,-565,32,-36,83),
  view('Oxford Eye Hospital',-155,-462,40,8),
  view('St Paul’s School',-138,-431,51,12),
  view('Park Villas',163,-572,263,13),
  view('Oxford High School',157,-625,264,16),
  view('Felstead House',157,-646,276,17),
  view('Acland Home',98,-669,342,17),
  view('The Victoria',-399,-768,120,8),
  view('Holy Trinity Convent',-64,-847,26,14),
  view('Bevington Road',18,-870,190,17),
  view('Walton Street shops',-333,-662,139,7),
  view('Walton Street chapel',-383.3,-717,66,24),
  view('Observatory Street',-225,-686,55,6),
  view('Adelaide Street',-245,-724,235,7),
  view('St John’s Road',-328,-779,77,6),
  view('South Parade shops',-34,-822,283,10),
  view('Plume of Feathers',-89,-781,310,12),
  view('Horse and Jockey',-51,-844,284,7),
  view('St John’s Terrace',-21,-783,254,11),
  view('Royal Oak',43.8,-630,64,10),
  view('Woodstock Road',57,-587,340,7),
  view('Observatory Street from above',-298,-556,35,-48,178),
  view('Walton Manor',-229,-711,337,-89.9,244),
  view('St John Street',74,-45,344,8),
  view('Clarendon Press Institute',-61,-190,75,17),
  view('Alfred Street',43,-174,69,6),
  view('Alfred Lane',110,-131,23,-37,58),
  view('St Giles shops',172,-236,299,12),
  view('Wellington Place',130,-258.92,248,6),
  view('Eagle and Child Yard',119,-241.8,249,6),
  view('Wellington Square',12,-270,318,7),
  view('Wellington Square from above',61,-221,333,-47,94),
  view('Little Clarendon Street',22,-388.6,57,8),
  view('Merton College from above',738,441,0,-89.95,198),
  view('Oxford from above',373,972,355,-58,1000),
  view('Thames valley',300,3000,0,-45,2900),
  view('Queen Street',204,366,76),
  view('Wilberforce Hotel',247,361,346,24),
  view('New Road',12,282,297,5),
  view('Prison gate',27,337,205,11),
  view('County Hall',68,319,212,12),
  view('County Hall from New Road',85,321,274,10),
  view('Castle mound',-29,304,151,-8,19.65),
  view('St George’s Tower',-72,334,170,17),
  view('Castle Mill',-119,351,119,9),
  view('Tidmarsh Lane',-112,237,117,9),
  view('Coal Wharf',-93,221,105),
  view('Park End Street',-271,241,292,7),
  view('Victoria Works',-360,242,187,16),
  view('Victoria Buildings',-402,247,204,14),
  view('Eagle Brewery',-281,239,184,10),
  view('St Thomas Street',-283,346,94,6),
  view('St Thomas from above',-285,443,0,-68,309),
  view('Woodbine Place',-276,384,161,7),
  view('The Hamel',-222.7,414,8,7),
  view('Osney Lane School',-263,429,122,10),
  view('Lion Brewery',-154.7,356.6,175,10),
  view('Lion Brewery from above',-176,475,0,-47,88),
  view('Christ Church Old Buildings',-267,404,85,10),
  view('Lion Brewery yard',-154,371,176,9),
  view('Lion Brewery chimney',-160,397,244,2,18),
  view('Lion Brewery to Jericho',-168,450,336,-41,335),
  view('Rewley Road Station',-363,239,328,6),
  view('Rewley goods yard',-412,215,276,9),
  view('Becket Street sidings',-445,370,337,0,6),
  view('Rewley coal wharf',-348,155,342,-17,22),
  view('Station and St Thomas',-312,289,0,-89.95,488),
  view('Hythe Bridge',-179,157,277,8),
  view('Upper Fisher Row',-226,118,308,6),
  view('Oxford Canal',-220,54,304,3),
  view('Worcester College lake',-166,8,254,4),
  view('Rewley swing bridge',-533.6,-49.2,335,5),
  view('Isis Lock',-477,-137,139,2),
  view('Walton Street',-74,-330,340,9),
  view('Oxford University Press',-139.44,-450.74,228,13),
  view('Clarendon Press court',-175.82,-417.92,48,12),
  view('Albert Street',...jerichoPoint(99.1,-73),278,11),
  view('Cranham Street',...jerichoPoint(43,-100),66,10),
  view('Juxon Street School',...jerichoPoint(245,-195),111,10),
  view('Allam Street',...jerichoPoint(104,-150),205,11),
  view('Northern Jericho',...jerichoPoint(117,3),334,-49,153),
  view('Great Clarendon Street',...jerichoPoint(114,71.4),50,6),
  view('Union Street',...jerichoPoint(180,72),307,9),
  view('Cardigan Street',...jerichoPoint(67,-3),232,10),
  view('Jericho Gardens',...jerichoPoint(216.25,-59),142,7),
  view('Cranham Terrace',...jerichoPoint(174,-134),186,8),
  view('Harcourt Arms',...jerichoPoint(176,-101),5,14),
  view('Juxon Street',...jerichoPoint(128,-194),184,10),
  view('Victor Street',...jerichoPoint(32,-52.5),52,6),
  view('Bookbinders Arms',...jerichoPoint(.8,-54),93,10),
  view('Jericho House',-261.5,-590.9,278,10),
  view('Walton traders',-208.15,-517.42,261,9),
  view('King Street',-233.33,-548.51,231,6),
  view('University Ink Works',-577,-594,65,7),
  view('Tallow Factory',-549,-482,279,8),
  view('Mount Street timber yard',-576,-448,136,5),
  view('Ferry House',-583,-367,99,4),
  view('Jericho Wharf from above',-601,-276,42,-38,70),
  view('Jericho',-275,-228,324,8),
  view('Jericho terraces',-338,-460,50,7),
  view('St Barnabas Church',-537,-314,52,19),
  view('Jericho Wharf',-556,-305,346,6),
  view('St Sepulchre’s Cemetery',-411,-695.6,239,12),
  view('Eagle Ironworks',-601,-716,89,12),
  view('Jericho from above',-392,-133,345,-49,292),
  view('Swan Bridge',-59,422,299,4),
  view('St Thomas’s',-353,351,264,7),
  view('St George’s Tower',-72,334,170,17),
  view('Castle yards',-12,421,22,-24,21),
  view('Castle from above',-113,502,40,-40,140),
  view('Castle Street',122,388,250,10),
  view('Castle Ditch',16,457,279,7),
  view('Queen Street courts',143,511,3,-52,107),
  view('St Ebbe’s plan',128,589,0,-89.95,387),
  view('Salvation Army Citadel',95,410,294,17),
  view('Church Street',164,467,267,9),
  view('St Ebbe’s Street',211,433,340,8),
  view('Castle to the Friars',90,882,359,-48,427),
  view('Paradise Square',-27,561,28,7),
  view('Penson’s Gardens',84.8,541.45,16,9),
  view('Technical School',94.4,464.32,77,13),
  view('St Ebbe’s rectory',-16.5,497,151,11.5),
  view('Paradise House',54,451.9,218,9),
  view('Castle Ditch cottages',-33,439.42,103,7),
  view('St Ebbe’s Church',220,492,317,17),
  view('Paradise Street',-13.1,472,14,8),
  view('Jolly Farmers',-12.8,453.86,126,10),
  view('Blackfriars Road',-33,791,65,6),
  view('Holy Trinity Church',9,768,95,14),
  view('Trinity Street',15,769,159,6),
  view('St Ebbe’s from above',-93,812,43,-43,190),
  view('Gas Street',141,758,248,8),
  view('Littlegate Street',211,618,2,7),
  view('Commercial Road',185,645,138,12),
  view('Friars Wharf',195,733,147,7),
  view('Speedwell Street',251,721,85,7),
  view('Cambridge Terrace',253,654,83,7),
  view('Cromwell Street',337,710,172,7),
  view('Thames Street',390,864,274,7),
  view('Friars district',195,843,32,-46,177),
  view('Grandpont from above',360,1347,344,-40,206),
  view('Grandpont and New Hinksey',403,2070,355,-44,619),
  view('Folly Bridge from Grandpont',487,1085,336,-24,62),
  view('Folly Bridge punt office',437,978,327,5),
  view('Grandpont House',518,1065,305,12),
  view('Salter’s boatyard',437,1040,66,7,3.8),
  view('Marlborough Road',238.3,1059,351,6),
  view('Buckingham Street',327.5,1088,351,6),
  view('Cobden Crescent',234.5,980,68,5),
  view('Western Road',362,1105,261,6),
  view('St Matthew’s, Grandpont',264,1195,66,14),
  view('St Matthew’s Infants School',287,1279,131,9),
  view('Whitehouse Ground',306,1258,57,-13,11),
  view('White House Inn',475,1209,232,5),
  view('Grandpont Villas',502,1360,38,8),
  view('Abingdon Road',528,1438,310,8),
  view('Eastwyke Farm',634,1567,89,9),
  view('Berkshire House',670,1756,295,12),
  view('New Hinksey',710,1847,314,8),
  view('Marlborough Road South',335,1509,350,5),
  view('Edith Road',406,1524,58,5),
  view('Kineton Road',377,1352,70,5),
  view('Lake Street',597,1635,231,5),
  view('St John the Evangelist',462,1905,111,14),
  view('Lake Street pumping station',405.6,1785.2,32,10),
  view('Waterworks',365,1581,154,-28,76),
  view('Gordon Street',501,1740,142,5),
  view('New Hinksey from above',378,2032,39,-34,189),
  view('Hinksey Lake',283,2010,355,-25,118),
  view('Devil’s Backbone',390,1860.35,240,4),
  view('South Hinksey',-63,2350,22,5),
  view('South Hinksey village',-154,2201,147,-34,158),
  view('South Hinksey plan',-48,2363,0,-89.95,585),
  view('General Eliott',27.5,2268,307,10),
  view('Manor Road cottages',-23,2295,115,6),
  view('Manor Road farmhouse',-45.5,2331,297,8),
  view('Cross Keys',-60,2377,210,7),
  view('Church Lane farms',-7,2512,91,3),
  view('St Laurence, South Hinksey',-32,2556,356,12),
  view('South Hinksey churchyard',-57,2544,72,10),
  view('St Laurence from the lane',-10,2535,261,12),
  view('St Laurence porch',-35.5,2515,179,7),
  view('Hinksey Stream footbridge',169.1,2055.3,65,2),
  view('Devil’s Backbone from above',277,2070,266,-27,75),
  view('South Hinksey causeway',98,2122.5,222,2),
  view('Hinksey Hill farmhouse',-926,2252,27,8),
  view('Hinksey Hill Farm',-897,2198,13,8),
  view('Hinksey Hill Farm from above',-826,2305,323,-35,94),
  view('Vale from above',-920,1630,245,-36,430),
  view('North Hinksey fields',-1210,1902,343,-13,10),
  view('Hinksey meadows',-444,2555,66,-8,12),
  view('Hinksey Halt',365,1992,325,-13,17),
  view('Dale Street',-54,935,64,6),
  view('Gasworks railway bridge',-24,1000,290,-7,9),
  view('Grandpont gasworks',102,1133,317,-30,109),
  view('University Boat House',942,1371,236,-6,11),
  view('Longbridges',1166,1778,252,-11,13),
  view('Isis towpath',812,1284,134,-11,24),
  view('South Oxford survey',400,1410,0,-89.95,1020)
]
function district(){
  const yards=new T.Group(),lots=workshop(yards,false,{blocks})
  const [x,z]=world(0,0)
  yards.position.set(x,0,z)
  yards.rotation.y=-angle
  yards.userData.surveyed=true
  yards.userData.footprints=lots.footprints
  return {lots,finish(s){
    finishSites(yards,lots.footprints)
    lots.finish()
    s.add(yards)
  }}
}

// Build the outer streets separately from the continuous central ranges.
// Each yield leaves a complete street in the staging group.
export function* outskirts(s){
  const {lots,finish}=district()
  for(const build of [
    isisFields,southWorks,grandpont,hinksey,backbone,stLaurence,hinkseyVillage,hinkseyHill,abingdon,
    jericho,jerichoWharf,jerichoWalton,sepulchre,barnabas,press,rewley,railStation,osney,
    universityParks,marston,stClements,cowley,headingtonHall,headington,clemLink,clemChurch,marstonFerry,
    grazingHerds,waltonManor,bradmoreVillas,parade,woodstockVillas,norham,norhamEast,norhamNorth,norhamSouth
  ]){
    build(lots)
    yield
  }
  finish(s)
}

export function west(s){
  const {lots,finish}=centre
  millStream(lots)
  motte(lots)
  wharf(lots)
  tidmarsh(lots)
  newRoad(lots)
  parkEnd(lots)
  hythe(lots)
  navigation(lots)
  worcesterGrounds(lots)
  friars(lots)
  ebbes(lots)
  castleStreet(lots)
  thomas(lots)
  georgeNorth(lots)
  georgeSE(lots)
  georgeSW(lots)
  worcester(lots)
  magdalen(lots)
  greenFront(lots)
  cattleMarket(lots)
  redLion(lots)
  randolph(lots)
  beaumontEast(lots)
  worcesterCollege(lots)
  ashmolean(lots)
  beaumont(lots)
  queen(s)
  castle(s)
  millQuarter()
  fisherRow()
  union(lots)
  balliol(lots)
  stJohns(lots)
  wadham(lots)
  stJohnStreet(lots)
  wellington(lots)
  alfred(lots)
  gilesWest(lots)
  gilesEast(lots)
  universityMuseum(lots)
  parksEnvirons(lots)
  museumLabs()
  museumGrounds(lots)
  parksNorth(lots)
  keble(lots)
  holywellDistrict(lots)
  magdalenLandscape(lots)
  mansfield()
  manchester(lots)
  somerville(lots)
  banburySouth(lots)
  bevington(lots)
  infirmary(lots)
  observatoryStreet(lots)
  radcliffeObservatory(lots)
  museumStreet(lots)

  trinity(lots)
  broadNorth(lots)
  broadSouth(lots)
  broadYards(lots)
  northgate(lots)
  oldAsh(lots)
  exeter(lots)
  lincoln(lots)
  jesus(lots)
  finish(s)
}
