import {gradeTerrain} from '../landscape/terrain.js'
import {grid} from '../survey/southRoads.js'

// Backfill behind the abutment. Give all corners of the last 4 m
// terrain triangle a seat, then feather the toe into the surveyed road.
// The channel or railway cutting inside 'clear' remains untouched.
export function bridgeBanks(a,b,bearing,half,clear,west,east,level){
  const c=Math.cos(bearing),s=Math.sin(bearing)
  const r=Math.max(west,east)+half+20
  gradeTerrain(a-r,b-r,a+r,b+r,(x,z,h)=>{
    const [A,B]=grid(x,z),u=(A-a)*c+(B-b)*s,v=Math.abs((B-b)*c-(A-a)*s)
    const end=u<0?west:east,d=Math.abs(u),over=d-end
    const weight=Math.min(1,(d-clear)/4,(half+8-v)/5,(14-over)/10)
    if(weight<=0)return h
    const top=level(Math.sign(u)*Math.min(end,d))
    const fill=top-.014-.30*Math.max(0,Math.min(1,(-over-4)/4))
    return h+(fill-h)*weight*weight*(3-2*weight)
  })
}
