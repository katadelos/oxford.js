import {face,groundLevel,pi,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {placed,retain} from '../core/placement.js'
import {parcel,gravel,lawn,path,oval} from '../landscape/cover.js'
import {standard} from '../landscape/trees.js'
import {forecourtWall} from './parksBoundary.js'

const timber=material('wood','#534533'),strap=material('iron','#393832')
const socket=material('weatheredAshlar','#baaa8d')

// POX0066484 (May 1896) gives the crossed braces, two leaves and posts.
// Leave them turned into the court. Hinges, latch and sizes inferred.
function gate(p,x,z){
  const yaw=-pi/2+Math.atan(3.785/63.57)
  const wall=face(p,x,z,yaw)
  for(const k of sides){
    const u=k*1.796
    const post=retain(placed(wall,u,0,0,groundLevel(wall,u,0)),'forecourt-post')
    post.obstacle(0,0,.222,.222)
    post.box(0,.493,0,.178,1.318,.178,timber)
    post.box(0,1.114,0,.215,.061,.215,timber)
    post.cyl(0,1.178,0,.068,.141,.079,timber,4,0,0,pi/4)
    post.box(0,.066,0,.26,.15,.26,socket)
    const f=retain(face(post,-k*.112,-.123,pi/2),'forecourt-leaf')
    const width=1.67
    for(const y of [.183,.978]){
      f.box(width/2,y,0,width,.106,.07,timber)
      f.box(.266,y,k*.043,.548,.052,.011,strap)
      post.box(-k*.064,y,-.111,.126,.045,.092,strap)
      f.cyl(0,y,0,.029,.029,.092,strap,10)
      for(const a of [.079,.282,.502])f.cyl(a,y,k*.052,.011,.011,.015,strap,8,0,pi/2)
    }
    for(const u of [.055,width-.055])f.box(u,.579,0,.094,.964,.094,timber)
    for(const side of sides)f.beam(.103,.58+side*.348,.016*side,width-.103,.58-side*.348,.016*side,.074,timber)
    f.cyl(width/2,.58,.068,.013,.013,.023,strap,8,0,pi/2)
    f.obstacle(width/2,0,width,.128)
    if(k>0){
      f.box(width-.108,.959,.056,.33,.047,.028,strap)
      f.cyl(width-.221,.982,.089,.016,.016,.074,strap,8,0,pi/2)
    }
  }
}

// 1911. OS north inset, POX0119039 and POX0108679. The long low wall
// diverges from the range towards the north. Its ends stop short of the
// buildings, leaving a walk past the short posts visible in POX0064460.
// POX0594048 looks back along the gravel to the northern return. Infer
// the width of the turf under the trees and the positions behind the gate.
export function johnsForecourt(s,p){
  const edge=z=>-17.1+(z-29.67)*3.785/63.57
  const at=z=>[edge(z),z],point=v=>p.survey(...v)
  const court=[at(-33.9),at(29.67),[-8.98,29.67],[-9.61,-33.9]]
  parcel(court.map(point),{...gravel,colour:'#ad9e81'})
  for(const [a,b] of [[-33.9,2.09],[5.91,29.67]]){
    forecourtWall(p,at(a),at(b))
    const strip=z=>[edge(z)+3.94,z]
    parcel([at(a),at(b),strip(b),strip(a)].map(point),{...lawn,colour:'#747e43',priority:21})
  }
  path([point(at(4)),p.survey(-4.38,4)],3.44,{...gravel,priority:23})
  gate(p,...at(4))
  for(const [z,x] of [[-33.9,-9.61],[29.67,-8.98]]){
    forecourtWall(p,[edge(z)+.278,z],[x,z])
    for(const offset of [.431,1.114,3.024,3.708,4.265]){
      const u=x+offset,y=groundLevel(p,u,z)
      const f=retain(placed(p,u,z,0,y),'walk-bollard')
      f.obstacle(0,0,.118,.118)
      f.box(0,.071,0,.213,.118,.213,socket)
      f.box(0,.421,0,.099,.799,.099,timber)
      f.box(0,.775,0,.109,.048,.109,strap)
      f.cyl(0,.835,0,.045,.073,.043,timber,4,0,0,pi/4)
    }
  }
  for(const [z,h,u] of [[-30.81,15.4,1.77],[-24.34,17.8,1.88],[-17.9,15.8,1.68],
    [-10.47,15.3,2.03],[-3.14,16.5,1.87],[9.32,15.1,1.73],[15,17.7,2.14],
    [20.67,16.7,1.93],[26.48,15.5,1.79]]){
    const pos=p.survey(edge(z)+u,z)
    oval(...pos,.78,.69,.195,{...gravel,colour:'#766346',priority:22})
    standard(s,...pos,h,'lime',{spread:1.12,diameter:.044})
  }
}
