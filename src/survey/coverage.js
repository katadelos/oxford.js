import {inSouth} from './southGround.js'
import {spatialIndex} from '../core/spatial.js'
import {streets} from './plan.js'
import {local as bamptonStation,deck as bamptonRail} from './curbridgeValeRail.js'
import {local as alvescotStation} from './burfordValeRail.js'

// The road paint omits field paths and woodland rides. Use the atlas
// lines for both, allowing an estimated 2 m verge outside village plots.
const west=-26700,north=-11500,edge=1e-8
const lanes=spatialIndex(64)
for(const [line,width,,sections] of streets)for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[u,v]=line[i]
  const margin=width/2+2
  if(Math.min(a,u)>-10500+margin||Math.min(b,v)>9500+margin||
    Math.min(b,v)>-6100+margin&&Math.max(b,v)<-3050-margin||
    Math.max(a,u)<west-margin||Math.max(b,v)<north-margin)continue
  const r=(sections?.[i-1].width??width)/2+2,s=(sections?.[i].width??width)/2+2
  lanes.add({a,b,dx:u-a,dz:v-b,r,s,margin},Math.min(a,u)-margin,Math.min(b,v)-margin,Math.max(a,u)+margin,Math.max(b,v)+margin)
}

// Plots within the village walls, including the gate mouths. Use
// the lanes between them so adjoining fields stay outside the walk.
const plots=spatialIndex(128)
for(const bounds of [
  [-26195,-1996,-26102,-1936], // Woodside Farm
  [-24347,-2057,-24293,-2017],[-24214,-1992,-24172,-1932], // Shilton and Manor Farm
  [-24336,-1893,-24268,-1812], // Shilton green and school
  [-24314,-1820,-24248,-1764], // Holy Rood, Shilton
  [-22771,-2225,-22698,-2193],[-22047,-2053,-22038,-1924], // Kilkenny and quarry cottages
  [-23851,-795,-23811,-750],[-24998,-53,-24911,-30], // Down and Field Farms
  [-23362,-410,-23298,-374], // Rock Farm
  [-22929,-302,-22876,-261],[-22942,-401,-22900,-365], // Carterton shops and mission
  [-21011,-1278,-20937,-1189],[-21077,-1098,-21009,-965], // Brize manor and Church Farm
  [-21034,-1117,-20980,-1072], // St Britius, Brize Norton
  [-20981,-978,-20907,-894], // Brize school and inn
  [-20799,-429,-20753,-349],[-20551,-2667,-20504,-2615], // Upper Haddon and Grove
  [-20433,-1641,-20342,-1573],[-18968,-1778,-18851,-1694], // Astrop and Caswell
  [-20736,56,-20630,167],[-20777,217,-20714,232], // Marsh Haddon
  [-20844,790,-20783,843],[-20905,937,-20819,984], // Lower Haddon
  [-20927,1298,-20878,1320],[-19936,1843,-19865,1911], // Mill Barn and the mile farm
  [-20654,2688,-20613,2741], // Plot 348
  [-18631,56,-18560,111], // Lew
  [-18610,141,-18554,200],[-18454,93,-18409,149],[-18921,528,-18878,571], // Green, house and school
  [-15162,1774,-15106,1812],[-15078,1748,-15039,1778], // Yelford church and manor
  [-25601,1750,-25543,1801],[-25544,1882,-25498,1926], // Kencot
  [-25805,2288,-25734,2362], // Broadwell
  [-25773,2373,-25692,2448],[-25342,3944,-25295,4016], // Broadwell Farm and mill
  [-26248,3740,-26179,3807], // Langford green
  [-26125,3939,-26026,4003], // Langford
  [-24069,1685,-23970,1788],[-23477,1610,-23415,1654], // Alvescot Manor and mill
  [-23656,2256,-23585,2354],[-24129,1868,-24097,2043], // Rectory and orchard
  [-23652,1880,-23591,1947], // Alvescot
  [-22415,1276,-22327,1356],[-21671,2298,-21615,2372], // Elmwood and Black Bourton mill
  [-22366,2248,-22300,2319], // Black Bourton
  [-22326,2390,-22274,2421], // Vicarage
  [-22678,4333,-22616,4395],[-22725,4291,-22621,4340], // Clanfield and Chestlion
  [-20197,4464,-20166,4492],[-20084,5415,-20043,5446], // Weald orchard and Giles Barn
  [-17966,4911,-17913,4934],[-17789,5261,-17663,5362], // Meadow Arch and Meadow Farm
  [-17573,6098,-17496,6164], // The Trout
  [-18729,6407,-18699,6456],[-13997,5494,-13974,5514], // Rushey and Shifford keepers
  [-14272,6542,-14214,6593],[-14150,6560,-14079,6600], // Duxford
  [-15177,5547,-15133,5586],[-15287,5584,-15123,5690],[-15153,5654,-15039,5757], // Chimney
  [-15270,5687,-15250,5716], // Path behind the folds
  [-19789,9324,-19719,9395],[-19729,9323,-19609,9405],[-19883,9398,-19863,9439], // Littleworth
  [-19198,7558,-19138,7613],[-15175,8484,-15113,8564], // Ragnell and Newton
  [-19060,8620,-18940,8696], // Barcote House and stable court
  [-16994,8263,-16872,8400],[-16768,8280,-16630,8368], // Buckland House and St Mary's
  [-16825,8407,-16794,8448],[-16671,8481,-16605,8564],[-16829,8504,-16778,8559], // St George's and south walks
  [-13514,7363,-13440,7433],[-13604,7314,-13471,7371],[-13455,7819,-13406,7867] // Hinton Waldrist
])plots.add(bounds,...bounds)

export function countrySurvey(){
  return {plots:plots.values(),lanes:lanes.values()}
}

function countryLanes(a,b){
  // Keep sheet-edge junctions after the world/grid round trip.
  if(a<west-edge||a> -10500+edge||b<north-edge||b>9500+edge)return false
  if(b< -6100)return a<=-11100+edge&&(uplandPlots(a,b)||onLane(a,b))
  if(plots.at(a,b)?.some(([x,z,u,v])=>a>=x&&a<=u&&b>=z&&b<=v))return true
  // The station drive serves the steps, ramp and barrow crossing.
  if(a>=-20642&&a<=-20355&&b>=378&&b<=611){
    const [x,z]=bamptonStation(a,b)
    if(x>=-266&&x<=-78&&z>=8&&z<=25||bamptonRail(a,b)!=null)return true
  }
  if(a>=-23324&&a<=-23230&&b>=2294&&b<=2390){
    const [x,z]=alvescotStation(a,b)
    if(x>=-24&&x<=76&&z>=1.6&&z<=6.15||x>=-27&&x<=67&&z>=6.15&&z<=22)return true
  }
  return (b>=-3050-edge&&b<=4400+edge&&a<=-15000+edge||
    b>=4400-edge&&a>=-21400-edge)&&onLane(a,b)
}

function uplandPlots(a,b){
  // OS 25-inch village plots, greens and courts. Keep intervening fields closed.
  return a>=-25270&&a<=-24800&&b>=-11250&&b<=-10370|| // Upper Milton
    a>=-25160&&a<=-24970&&b>=-6890&&b<=-6750|| // Fulbrook upper lane
    a>=-24860&&a<=-24680&&b>=-7490&&b<=-7320|| // Waterloo Farm
    a>=-24760&&a<=-24100&&b<=-11170|| // Milton
    a>=-23760&&a<=-22830&&b<=-10370|| // Shipton and the Court
    a>=-22360&&a<=-22220&&b>=-8180&&b<=-7980|| // South Lawn
    a>=-21040&&a<=-20775&&b>=-8870&&b<=-8710|| // Langley
    a>=-20422&&a<=-20275&&b>=-9870&&b<=-9670|| // Fairspear
    a>=-20180&&a<=-20042&&b>=-7420&&b<=-7150|| // Fordwells
    a>=-19565&&a<=-19334&&b>=-7440&&b<=-7280|| // Field Assarts
    a>=-19292&&a<=-19148&&b>=-10645&&b<=-10498|| // Kingstanding Farm
    a>=-18876&&a<=-18817&&b>=-10806&&b<=-10752|| // High Lodge and causeway
    a>=-19640&&a<=-19080&&b>=-8950&&b<=-8610|| // Leafield Green and church
    a>=-19080&&a<=-18390&&b>=-9070&&b<=-8870|| // Lower End
    a>=-15950&&a<=-15140&&b>=-8990&&b<=-8580|| // Ramsden
    a>=-15250&&a<=-14650&&b>=-10340&&b<=-9500|| // Finstock
    a>=-14000&&a<=-13670&&b>=-10640&&b<=-10350|| // Fawler
    a>=-14000&&a<=-13475&&b>=-9310&&b<=-8670|| // Wilcote
    a>=-12570&&a<=-12380&&b>=-9220&&b<=-8960|| // Ashford
    a>=-12100&&a<=-11390&&b>=-11030&&b<=-10300|| // Stonesfield
    a>=-11490&&b>=-8570&&b<=-8500|| // East End above the Windrush inset
    a>=-11370&&a<=-11255&&b>=-8980&&b<=-8850 // Roman villa
}

function onLane(a,b){
  const runs=lanes.at(a,b)
  if(runs)for(const p of runs){
    const u=a-p.a,v=b-p.b
    const t=Math.max(0,Math.min(1,(u*p.dx+v*p.dz)/(p.dx*p.dx+p.dz*p.dz)))
    if((u-t*p.dx)**2+(v-t*p.dz)**2<=(p.r+t*(p.s-p.r))**2)return true
  }
  return false
}

// Water, bridges and obstacles are tested separately.
export function surveyed(a,b,x,z){
  const central=(a>=-800&&a<=0&&b>=-950&&b<=350)||a>=-425&&a<=750&&b>=-640&&b<=(a<255?495:355)
  const east=a>750&&a<=1400&&b>=-120&&b<=588
  const ebbes=a>=-210&&a<255&&b>=495&&b<=960
  const westBank=a>=-1300&&a<=-210&&b>=-780&&b<=900||a>=-3250&&a< -1300&&b>=-200&&b<=1000||
    a>=-2200&&a<=-650&&b>=-1400&&b<=-200 // Port Meadow and the towpath through Binsey
  const manor=a>=-650&&a<110&&b>=-1800&&b<=-640
  const parks=a>=110&&a<=1430&&b>=-1650&&b<=-120
  const marston=a>=0&&a<=2520&&b>=-2795&&b<=(a<1050?-1490:150)
  const plain=a>=1083&&a<=1586&&b>=356&&b<=824&&(a<1445||b<835-(a-1445)*.69)
  const villages=a>=1500&&a<=3700&&b>=-4700&&b<=-1900||
    a>=1000&&a<=1950&&b>=-5580&&b<=-5390|| // Sparsey drove to Woodeaton Home Farm
    a>=1950&&a<=3050&&b>=-5950&&b<=-4650||
    a>=2400&&a<=4800&&b>=-1900&&b<=-100||
    a>=2950&&a<=5500&&b>=-1500&&b<=600
  const southEast=a>=300&&a<=4300&&b>=2000&&b<=4250||
    a>=950&&a<=2300&&b>=4200&&b<=9460||
    a>=-1340&&a<=950&&b>=8710&&b<=9530||
    a>=5350&&a<=8350&&b>=-2100&&b<=200||
    a>=5350&&a<=8560&&b>=-810&&b<=1810|| // Shotover Common and Littleworth Lane
    a>=8560&&a<=9280&&b>=400&&b<=1810|| // Wheatley, south of the terrain cut
    a>=1200&&a<=4750&&b>=600&&b<=3900||
    a>=3950&&a<=6850&&b>=850&&b<=2850||
    // The Horspath–City Farm road crosses the Shotover and Garsington
    // inset join at 2650. Keep both approaches to the manor walkable.
    a>=6850&&a<=8550&&b>=1810&&b<=2650||
    a>=4300&&a<=8550&&b>=2650&&b<=5750
  const approach=a>=1400&&a<=3000&&b>=-600&&b<=1400
  const southHinksey=b>=1500&&b<=3300&&a>=-1700&&a<=300
  const grandpont=b>=800&&b<=2200&&a>=-600&&a<=1400
  const northRoad=z> -13370&&(b>=-11500&&b<=-1400&&a>=-8100&&a<=1000&&x> -6190||
    b>=-12200&&b<=-8450&&a>=-11100&&a<=-5200)
  const vale=a>=-20600&&a<=-9800&&b>=2000&&b<=4400||
    a>=-15000&&a<=-9900&&b>=-700&&b<2000||
    a>=-12700&&a<=-9100&&b>=4400&&b<=9500||
    a>=-14000&&a<=-12700&&b>=4400&&b<=4860|| // Old Shifford meadow paths
    a>=-9900&&a<=-1300&&b>=350&&b<=3050|| // Stanton Harcourt, the ferry and Cumnor
    a>=-9900&&a<=-2150&&b>=3050&&b<=4400|| // Northmoor and Eaton
    a>=-9100&&a<=-2150&&b>=4400&&b<=10500 // Appleton Common to Marcham and Shippon
  const windrush=b>=-8500&&b<=350&&(a>=-16500||a>=-18100&&b>=-6100&&b<=-550)&&a<=-2200||
    a>=-26700&&a< -18100&&b>=-6750&&b<=-3050||
    countryLanes(a,b)
  const abingdon=b>=3050&&b<7900&&a>=-2150&&a<=1050||
    b>=7900&&b<=10500&&a>=-3300&&a<=300
  const wallingford=a>=9000&&a<=10500&&b>=16500&&b<=18000
  return wallingford||abingdon||southEast||villages||vale||windrush||northRoad||
    southHinksey||grandpont||ebbes||approach||central||plain||east||westBank||parks||
    manor||marston||inSouth(a,b)
}
