import {MathUtils} from 'three'
import {services,platformPoint} from './network.js'

// Keep the first platform encountered for each station in service order.
const stations=new Map()
for(const {outTrip,backTrip} of services)for(const trip of [outTrip,backTrip]){
  for(const stop of trip.calls.slice(0,-1))if(!stations.has(stop.name))stations.set(stop.name,stop)
}
function platformName(name){
  if(name==='Horsepath Halt')return 'Horspath Halt'
  return name.endsWith('Halt')||name.endsWith('Platform')?name:name+' Station'
}
export const stationViews=Array.from(stations,([name,p])=>[
  name==='Oxford'?'Oxford station':platformName(name),...platformPoint(p,p.side*2.63,-9),
  MathUtils.radToDeg(p.side>0?-2.67-p.angle:2.67-p.angle),1.65,0
])
export const stationView=stationViews[0]
