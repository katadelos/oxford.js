import {bridgeSurface} from '../../architecture/bridgeRoad.js'
import {bridgePaving} from '../../architecture/bridgePaving.js'
import {angle,world} from '../../survey/southRoads.js'
import {layFlag} from '../../survey/streetProfile.js'
import {camber} from './westCrossfall.js'

// Lay the rolled section, channels and two walks from the same rise.
// The pavement index adds the kerb to the registered flags itself.
export function westBridgeRoad(f,{stations,kerb,edge,rise,level,inset=0}){
  const first=stations[0],last=stations.at(-1),width=edge-inset-kerb-.19
  const line=[f.survey(first,0),f.survey(last,0)]
  const road=(u,v)=>level(u)+camber(kerb,v,Math.min(u-first,last-u))
  bridgeSurface(f,{stations,half:kerb,level:road,stone:true})
  bridgePaving(f,{joints:stations,kerb,edge:()=>edge,road,walk:u=>level(u)+rise})
  for(const k of [-1,1]){
    layFlag(...world(...f.survey((first+last)/2,k*(edge-inset-width/2))),f.yaw-angle,
      last-first,width,k,line,rise,rise,true)
  }
}
