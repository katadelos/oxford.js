import {wolseley,rollsRoyce,daimler,renault} from './grandMotors.js'
import {ford,arrolJohnston,standard,belsize} from './familyMotors.js'
import {singer,humberette,hupmobile,deDion} from './lightMotors.js'
import {carrier,civilian,character} from './people/palette.js'
import {world} from '../survey/southRoads.js'
import {drivingLine} from './carriageways.js'
import {path} from './routes.js'

// A single car per journey, circa 1913. Routes and intervals are a
// reconstruction, not counts. FC 660 was photographed heading south on
// Abingdon Road (G E Davis postcard, posted 3 February 1911). Use the
// market streets at the far ends to turn, never spin round in the lane.
const high=[745,238],stAldates=[410,650],cornmarket=[299,226],
  queen=[240,358],george=[80,143],longwall=[940,120],
  woodstockRoad=[-202,-1260],banburyRoad=[77,-1250],
  abingdon=[-1320,9347],stert=[-1192,9370],woodstock=[-6610,-10363],
  cowley=[1580,915],headington=[3150,110],broad=[465,47]

// Distance from the first station, in metres, fixes the initial spread.
// Approach Witney from Botley and return through the Hanboroughs.
const west=[george,[-2920,520],[-8800,-3420],[-13440,-4560],[-6900,-7840],woodstockRoad]
const east=[high,cowley,[3070,1950],[4080,1330],headington,[1540,477]]
// Stable wardrobe choices keep the driver's reach and hat clearance
// independent of the number of cabs in the simulation. A chauffeur
// wears the fitted jacket and peaked cap of the carrier outfit.
export const journeys=[
  {spec:wolseley,name:'Folly Bridge to Abingdon',speed:5.3,start:1370,
    via:[stAldates,stert,abingdon,stAldates,queen,[-48,251],george,cornmarket],
    driver:514,role:carrier,passengers:[510,522]},
  {spec:rollsRoyce,name:'Oxford to Woodstock',speed:6.3,start:5470,
    via:[woodstockRoad,[-6381,-10208],woodstock,[-6450,-10418],[-6340,-10330],woodstockRoad,george,[-48,251],queen,cornmarket],
    driver:500,role:carrier,passengers:[523]},
  {spec:daimler,name:'St Giles to the High',speed:4.5,start:2498,
    via:[banburyRoad,[34,-1560],[-120,-1530],woodstockRoad,cornmarket,high,longwall,[693,-24],[431,-310]],
    driver:503,role:carrier,passengers:[511]},
  {spec:renault,name:'Queen Street to George Street',speed:4.1,start:98,
    via:[queen,[-334,240],[-310,200],george,cornmarket],
    driver:516,role:carrier,passengers:[502]},
  {spec:hupmobile,name:'Cowley to Headington',speed:5.6,start:3240,
    via:[...east,longwall,broad,cornmarket],
    driver:520,role:civilian,passengers:[]},
  {spec:humberette,name:'Broad Street to the High',speed:4.4,start:817,
    via:[broad,cornmarket,high,longwall],
    driver:512,role:civilian,passengers:[]},
  {spec:singer,name:'Headington to Cowley',speed:5.7,start:7200,
    via:[...east,longwall,[693,-24],[431,-310],banburyRoad,[34,-1560],[-120,-1530],woodstockRoad,cornmarket].reverse(),
    driver:524,role:civilian,passengers:[509]},
  {spec:deDion,name:'North Oxford',speed:3.9,start:870,
    via:[woodstockRoad,[-120,-1530],[34,-1560],banburyRoad,[30,-870]],
    driver:519,role:civilian,passengers:[515]},
  {spec:ford,name:'Botley to Witney',speed:6.2,start:7820,
    via:west,
    driver:501,role:civilian,passengers:[513]},
  {spec:belsize,name:'St Aldate’s to Stert Street',speed:5.8,start:14850,
    via:[stAldates,stert,abingdon,stAldates,cornmarket,george,[-48,251],queen],
    driver:505,role:civilian,passengers:[518]},
  {spec:arrolJohnston,name:'Witney to Woodstock Road',speed:6,start:27400,
    via:west,
    driver:508,role:civilian,passengers:[]},
  {spec:standard,name:'Magdalen Bridge to East Oxford',speed:5.1,start:1640,
    via:[high,cowley,[1687,890],[1460,490],longwall,broad,cornmarket],
    driver:504,role:civilian,passengers:[]}
]

export function motorRoute(roads,clear,via,seed){
  const stops=via.map(p=>roads.nearest(...world(...p)))
  const line=[]
  for(let i=0;i<stops.length;i++){
    const leg=roads.trip(stops[i],stops[(i+1)%stops.length])
    line.push(...leg.slice(0,-1))
  }
  line.push(line[0])
  const points=drivingLine(line,clear,null,null,seed)
  points[points.length-1]=points[0]
  return path(points)
}

// The world compiler bakes these vehicle bodies and routes. The viewer
// receives the resulting model index and axle pose on each street row.
function envelope({width,length}){
  const radius=width/2+.105,half=length/2-radius+.17
  return {motor:true,halfLength:length/2+.26,halfWidth:width/2+.24,
    offsets:[1.45-half,1.45-half/2,1.45,1.45+half/2,1.45+half],
    radii:Array(5).fill(radius)}
}

export const motorPlan={join(roads,clear,add){
  journeys.forEach(({spec,name,speed,start,via,driver,passengers,role},i)=>{
    const motor={spec,passengers,envelope:envelope(spec),wheelbase:spec.wheelbase}
    const route=motorRoute(roads,clear,via,i)
    add({motor,name,route,start,travel:0,speed,pace:speed,driver:character(driver,role)})
  })
}}
