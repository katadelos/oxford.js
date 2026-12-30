import * as T from 'three'
import {world} from '../survey/southRoads.js'

// Separate outward and homeward tracks, turning clear of the arches,
// the Magdalen landing and the moored college barges on the north bank.
const reaches=[
  [2,1.04,[[1133,372],[1141,355],[1154,337],[1164,316],[1163,311],[1159,312],
    [1149,334],[1135,354],[1128,370],[1128,376],[1131,376]]],
  [3,.98,[[1117,418],[1110,447],[1108,468],[1108,491],[1094,505],[1072,516],
    [1050,527],[1038,533],[1035,532],[1036,529],[1046,524],[1070,512],
    [1090,502],[1104,491],[1104,466],[1106,446],[1113,417],[1116,412],[1119,413]]],
  [2,1.1,[[969,799],[975,763],[974,757],[971,756],[969,758],[963,815],
    [976,865],[999,911],[1004,912],[1005,907],[982,861],[969,814]]],
  [4,1.19,[[453,940],[470,945],[504,970],[539,990],[563,1015],[585,1048],
    [610,1073],[654,1107],[720,1160],[741,1179],[741,1187],[733,1188],
    [710,1170],[640,1114],[595,1078],[575,1055],[553,1022],[530,997],
    [499,977],[464,949],[451,946],[449,943]]]
]

// Stable boat IDs follow the order of the surveyed reaches.
export function puntRoutes(level){
  let total=0
  const routes=reaches.map(([count,speed,line])=>{
    const first=total
    total+=count
    const points=line.map(([a,b])=>{
      const [x,z]=world(a,b)
      return new T.Vector3(x,level,z)
    })
    const path=new T.CatmullRomCurve3(points,true)
    path.arcLengthDivisions=line.length*48
    return {count,path,speed,first}
  })
  return {routes,total}
}
