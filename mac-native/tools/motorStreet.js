import {path} from '../../src/activity/routes.js'

// One row per scheduled journey beside the mill drays.
export function passingCars(routes){
  function join(roads,clear,add){
    for(const [i,{name,motor,start,speed,points}] of routes.entries()){
      const line=Array.from({length:points.length/2},(_,j)=>[points[j*2],points[j*2+1]])
      add({motor,name,start,speed,pace:speed,travel:0,route:path(line),driver:{},row:i*12})
    }
  }
  return {join}
}
