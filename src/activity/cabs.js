import {stationMount} from '../survey/newInnYard.js'

export const broadCabs=['hansom','victoria','brougham']
export const gilesCabs=['brougham','hansom','landau']
export const stationCabs=['hansom','hansom','hansom']

export function stationHorse(model){
  const i=model-broadCabs.length-gilesCabs.length
  if(i>=0&&i<stationCabs.length)return stationMount(i)
}
