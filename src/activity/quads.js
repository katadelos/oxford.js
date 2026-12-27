import {world} from '../survey/southRoads.js'
import {court,streetGate,swithun,swithunWalk} from '../survey/eastSurvey.js'
import {tomAngle} from '../survey/tomSurvey.js'
import {path} from './routes.js'

// Follow each college's own building axes from the pavement through the
// open lodge. Turns inside follow the gravel walks around the lawns.
function local(a,b,yaw,points){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  return points.map(([x,z])=>[a+c*x+s*z,b-s*x+c*z])
}

export function quads(){
  const circuit=Array.from({length:49},(_,i)=>{
    const t=i*Math.PI/24
    return [.93-32.55*Math.cos(t),2.75-32.55*Math.sin(t)]
  })
  return [
    // Christ Church, down from Tom Tower and round to the pool.
    local(464,508,tomAngle,[[-62,2.75],...circuit.slice(0,13),[.93,-7]]),
    local(464,508,tomAngle,[[10,2.75],...circuit.slice(24),[-8,2.75]]),
    local(464,508,tomAngle,[...circuit.slice(12,25)]),
    // Queen's and the two University College entrances opposite.
    local(792.81,225.12,-.0612,[[0,6.4],[0,-43.27],[14,-43.27]]),
    [[729.55,241.6],[729.66,249.58],[730.03,269.03],[730.5,282.6],[717,282.95]],
    [[766.8,242.7],[766.536,251.22],[766.9,268.6],[779.8,268.1]],
    // Balliol, Exeter, Lincoln and Jesus.
    local(364,46,.216,[[0,8.4],[0,-8.53],[-19,-24.3],[-38,-24.3],[-44,-29],[-43,-46]]),
    local(435.4,133.6,.283,[[-3.75,0],[5.8,0],[5.8,12.61],[33,12.61]]),
    local(442.15,166.33,.288,[[-.25,17.25],[8.75,17.25],[8.75,27.05],[18.61,27.05],[18.61,36],[27.1,36]]),
    local(385,161,Math.PI/10,[[44.25,-2],[35.1,-2],[35.1,2.1],[22.84,2.1],[22.84,11.83],[10.4,11.83]]),
    // Wadham, St John's and Keble.
    local(563.6,-110,.35,[[-40.4,1.14],[-18.4,1.14],[-18.4,18.7],[14,18.7]]),
    local(242,-137,.195,[[-8,4],[10,4],[33,8.8],[99,8.8],[99,-16],[113,-23]]),
    local(367,-455,.31,[[4.5,0],[-10,0],[-10,47],[-30,58],[-33,47],[-33,30],[-26,24]]),
    // Oriel and Pembroke, continuing through to the second court.
    [[593.4,387.47],[598.32,387.62],[605,387.3],[617.76,386.72],[629.9,386.48],[629.9,374.8],[626.42,374.8],[626.42,359.5]],
    [[328.6,518],[326.9,525],[325.9,531.45],[310.58,532.54],[305,532.2],[305,519]],
    // Magdalen, by the High and by St Swithun's.
    [streetGate(-56.85,5.2),streetGate(-56.85,3.15),streetGate(-56.85,-6),court(-17.3,-32.3),court(0,-32.3)],
    [swithun(-1,10.9),...swithunWalk]
  ].map(line=>line.map(([a,b])=>world(a,b)))
}

// Linger just inside the lodges, leaving the gate walk open. Resolve
// both shoulders against the full survey, even for a distant arrival.
export function porterPositions(clear){
  const gates=quads(),positions=[]
  for(const i of [3,4,5,6,7]){
    const at=path(gates[i]).at(7)
    for(const side of [-1.24,1.24]){
      const x=at.x+side*Math.cos(at.heading),z=at.z-side*Math.sin(at.heading)
      if(!clear(x,z)||!clear(x+.24,z)||!clear(x-.24,z))continue
      positions.push([x,z,at.heading+Math.PI+Math.sign(side)*.6])
      break
    }
  }
  return positions
}
