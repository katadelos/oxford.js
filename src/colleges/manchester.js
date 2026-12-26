import {manchesterGarden} from './manchesterGarden.js'
import {manchesterWest} from './manchesterWest.js'
import {manchesterGate} from './manchesterGate.js'
import {manchesterLibrary} from './manchesterLibrary.js'
import {wall} from '../architecture/range.js'
import {manchesterFrame} from './manchesterFrame.js'
import {manchesterChapel} from './manchesterChapel.js'

// Manchester College, 1901. Worthington & Elgood's three sides (HE 1046676),
// after the 1900 chapel glass, before Arlosh Hall (1915). The opening
// account, Manchester College (1894), Appendix E pp.134–5, identifies
// the enclosed corridors and service buildings on the open western side.
export const manchesterViews=[
  ['Manchester College',748.9,-61.8,342,1.7,14],
  ['Manchester quadrangle',703.4,-94.3,91,1.7,14],
  ['Manchester Chapel',748.4,-81.2,279,1.7,17],
  ['Manchester from above',720,-83,0,79,-80]
]

export function manchester(s){
  manchesterGate(s)
  manchesterChapel(s)
  manchesterLibrary(s)
  manchesterWest(s)
  manchesterGrounds(s)
}

// The OS dotted path continues west of the kitchen. Harris-47 shows
// the narrow paving against the turf. The planting in that view is late.
export function manchesterGrounds(s){
  const p=manchesterFrame(s)
  const gravel='#bcac8e'
  s.box(710.17,.013,-95.46,21.1,.062,2.38,gravel,-.023)
  s.box(711.58,.012,-75.82,2.34,.057,37.5,gravel,-.023)
  s.box(725.15,.015,-56.31,26.56,.055,2.1,gravel,.033)
  s.box(714.12,.013,-71.02,5.18,.059,1.31,gravel,-.023)
  for(let i=0;i<15;i++)for(let j=-1;j<=1;j++)
    p.box(j*.74,.013,-9.31-i*1.2,.732,.074,1.191,'#c1b499')
  manchesterGarden()
  wall(709.1,-53.32,709.47,-72.77,2.22)
  wall(699.37,-140.76,699.67,-91.58,2.01)
  wall(699.37,-140.76,707.91,-140.52,2.04)
  wall(711.18,-140.42,727.34,-138.87,2.04)
  wall(727.34,-138.87,735.67,-137.01,2.04)
  wall(735.67,-137.01,735.86,-131.41,2.04)
  // Low wall in front of the recessed library gable, visible from the NE.
  const screen=wall(738.2,-115.21,737.88,-132.28,1.01)
  wall(738.2,-115.21,737.46,-115.21,1.01)
  screen.box(0,.31,0,screen.w,.56,.56,'#c2b092')
  wall(737.88,-132.28,735.86,-131.41,1.01)
}
