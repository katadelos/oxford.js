import {stationMount} from '../survey/newInnYard.js'
import {world} from '../survey/southRoads.js'

export const cabRanks=[
  ['Oxford station',-503,187],['Magdalen Bridge',1133,411],['St Giles',178,-280],
  ['Folly Bridge',414,890],['Carfax',333,323]
].map(([name,a,b])=>{const [x,z]=world(a,b);return {name,x,z}})

export const broadCabs=['hansom','victoria','brougham']
export const gilesCabs=['brougham','hansom','landau']
export const stationCabs=['hansom','hansom','hansom']

export function stationHorse(model){
  const i=model-broadCabs.length-gilesCabs.length
  if(i>=0&&i<stationCabs.length)return stationMount(i)
}
