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

// Each boat has its own stroke clock. Sample it at absolute time so
// leaving a reach out of view never queues up strokes to replay.
export function puntRoutes(level){
  let total=0
  const routes=reaches.map(([count,speed,line])=>{
    const first=total
    total+=count
    const points=line.map(([a,b])=>{
      const [x,z]=world(a,b)
      return new T.Vector3(x,level,z)
    })
    // Leave a full chord around the control polygon for the spline at
    // tight turns. The closing chord counts just like any other.
    const chord=Math.max(...points.map((p,i)=>p.distanceTo(points.at(i-1))))
    const bounds=new T.Box3().setFromPoints(points).expandByScalar(chord)
    const path=new T.CatmullRomCurve3(points,true)
    path.arcLengthDivisions=line.length*48
    let length
    function sample(i,time,pose){
      length??=path.getLength()
      const id=first+i,period=3.8+.17*(id%5)
      const t=time+id*1.73,phase=t/period%1
      const travel=speed*period*(phase-.026*Math.sin(2*Math.PI*phase))
      const u=((i*length/count+speed*(t-phase*period)+travel)%length)/length
      path.getPointAt(u,pose.center)
      pose.id=id
      pose.t=t
      pose.phase=phase
      pose.travel=travel
      pose.u=u
    }
    const forward=new T.Vector3(),aft=new T.Vector3()
    function heading(u){
      // Steer along a chord of the track so the whole hull takes the turn.
      path.getPointAt((u+2.8/length)%1,forward)
      path.getPointAt((1+u-2.8/length)%1,aft)
      forward.sub(aft)
      return Math.atan2(forward.x,forward.z)
    }
    return {bounds,count,sample,heading,path,speed,first}
  })
  return {routes,total}
}
