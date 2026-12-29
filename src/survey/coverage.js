import {inSouth} from './southGround.js'

// Survey extents are independent of road, bridge and obstacle tests.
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
    a>=-26700&&a< -18100&&b>=-6750&&b<=-3050
  const abingdon=b>=3050&&b<7900&&a>=-2150&&a<=1050||
    b>=7900&&b<=10500&&a>=-3300&&a<=300
  const wallingford=a>=9000&&a<=10500&&b>=16500&&b<=18000
  return wallingford||abingdon||southEast||villages||vale||windrush||northRoad||
    southHinksey||grandpont||ebbes||approach||central||plain||east||westBank||parks||
    manor||marston||inSouth(a,b)
}
