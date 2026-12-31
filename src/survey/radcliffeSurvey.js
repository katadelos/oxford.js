import {profiledStreet,frontagePavement} from './streetProfile.js'
import {clarendonTurn,instituteTurn} from './castleSurvey.js'
import {cameraKerbs,churchCorner,collegeCorner,churchyard} from './radcliffeSquare.js'
export {cameraCentre,cameraYaw} from './radcliffeSquare.js'

// Old Schools south-west corner and the two perpendicular public ways.
// The internal stone floor is level above the gentle fall to Catte Street.
export const schoolsOrigin=[552.4,117.8],schoolsAngle=.246
const c=Math.cos(schoolsAngle),t=Math.sin(schoolsAngle)
export const schoolsPoint=(x,z)=>[schoolsOrigin[0]+x*c+z*t,schoolsOrigin[1]-x*t+z*c]
export function schoolsHeight(a,b,h){
  const x=(a-schoolsOrigin[0])*c-(b-schoolsOrigin[1])*t
  const z=(a-schoolsOrigin[0])*t+(b-schoolsOrigin[1])*c+25.25
  if(x< -32.1||x>2.8)return h
  if(x< -6.1&&Math.abs(z+10.68)<1.04)
    return Math.max(h,h+(.572-h)*Math.max(0,Math.min(1,x+7.1)))
  const depth=x< -6.1?5.9:13.42
  return Math.max(h,h+(.572-h)*Math.max(0,Math.min(1,depth-Math.abs(z),2.8-x)))
}
// OS north, dotted kerb at the foot of the Institute. The return at
// the Octagon is taken back to the street before the college extension.
// Keep the passage at Broad open on the west and the Catte Street
// walking line continuous south of the last shop.
const catte=profiledStreet([
  [557,-15,7.15,2.114,0],[564,1,7.15,2.114,0],[569.5,11,7.15,2.114,0],[576.4,24,7.15,0,0],
  [582.4,38.5,7.15,0,0],[586.7,55,7.15,0,0],[592.3,78.7,7.15,0,1.62],
  [600.34,112.2,8,0,1.64],[601.74,118.65,8.6,2.1,1.32],[607.65,134,7.86,2.18,1.26],
  [613.32,154.5,7.41,3.44,1.26],[619.21,177.42,7.64,2.22,1.26],[624.26,195.62,10.3,1.69,1.26]
],true)
frontagePavement(catte,'left',catte[0][0],catte[0][3],[
  instituteTurn,[[566.36,-9.26],[563.211,-9.412]],
  [[567.53,-6.326],[564.912,-5.37]],[[571.566,4.64],[569.197,5.332]],
  [[574.31,12.1],[572.294,12.909]],[[578.35,18.31],[576.051,19.263]],
  [[579.87,22.28],[577.992,22.148]],[[581.26,22.975],[579.136,24.532]]
])
frontagePavement(catte,'right',catte[0][2],catte[0][3],[
  clarendonTurn,[[566.207,16.437],[568.381,15.682]],[[567.176,20.387],[570.563,19.52]],
  [[568.103,24.108],[572.77,24.928]]
])
// Radcliffe Square c.1905. The solid line is the iron enclosure,
// not a road centre line. Cut the open corners back to its actual
// returns. Zero depth on the west and south takes the cobbles right
// up to the plinth (Taunt POX0116676, 1901). Keep the college kerb
// opposite, shown distinctly at the gate in POX0076360, c.1890–1900.
const rim=cameraKerbs(),nw=[559.43,123.41],ne=catte[0][7],sw=[578.46,201.43],se=catte[0].at(-1)
const west=profiledStreet([
  [...nw,10.9,0,0],[561.79,140.45,7.55,0,0],[567.65,162.3,7.62,0,1.54],
  [574.01,185.38,8,0,2.05],[576.04,193.12,9.5,0,1.88],[...sw,11.4,0,1.35]
],'cobbles')
const north=profiledStreet([
  [...nw,10.9,1.61,0],[571.57,117.58,6.38,1.55,1.1],
  [578.58,115.37,6.01,1.58,1.12],[586.82,114,7.25,1.63,1.3],[...ne,8,1.61,1.36]
],'cobbles')
const south=profiledStreet([
  [...sw,11.4,0,1.09],[589.2,199.9,8.89,0,1.09],[602.09,199.02,7.35,1.26,1.12],
  [614.07,196.07,9.86,1.29,1.13],[...se,10.3,1.32,1.12]
],'cobbles')
frontagePavement(west,'left',nw,sw,rim.west)
frontagePavement(north,'right',nw,ne,rim.north)
frontagePavement(catte,'right',ne,se,rim.east)
frontagePavement(south,'left',sw,se,rim.south)

// Dotted kerbs on OS city, registered at the Schools corner, chapel
// gable and churchyard. Return the northern flags round the corner
// in Hall's view. The two passages into the Schools stay clear.
const corner=[schoolsPoint(44.5,0),[597.16,108.03]]
frontagePavement(catte,'right',catte[0][5],ne,[
  [schoolsPoint(44.5,-50.5),[584.85,57.62]],
  [schoolsPoint(44.5,-25.25),[591.13,82.03]],
  [schoolsPoint(44.5,-.67),[597.04,106.84]],corner
])
frontagePavement(north,'left',nw,ne,[
  [[552.84,117.71],[553.27,119.42]],[schoolsPoint(18.65,0),[570.88,114.84]],
  [schoolsPoint(43.78,0),[595.31,108.62]],[[595.43,107],[596.48,108.32]],corner
])
// At Exeter the metalling meets the garden wall directly. Carry it
// across the mouth of the lane as far as the first Brasenose flag.
frontagePavement(west,'right',nw,west[0][1],[
  [[553.27,119.42],[553.27,119.42]],[[557.72,136.32],[557.72,136.32]],
  [[558.79,144.16],[558.79,144.16]]
])
// The last oriel south of the gate descends almost to the ground.
// Allow for its .622 m projection before turning at the library.
frontagePavement(west,'right',west[0][1],sw,[
  [[557.1,144.54],[558.79,144.16]],[[561.67,161.14],[563.35,160.73]],
  [[566.66,179.28],[568.52,178.78]],[[568.4,185.6],[570.44,185.14]],
  [[569.51,190.98],[571.48,190.63]],[[573.13,208.54],[574.56,208.27]]
])
// All Souls. The screen stands back between the ends of the two
// ranges. Let the walk broaden there and keep the small return at
// the library gable. The mouth of the lane on its north stays open.
frontagePavement(catte,'left',ne,se,[
  [[606.8,117.24],[604.68,116.62]],[[613.75,137.95],[611.32,138.56]],
  [[614.77,137.62],[611.57,139.38]],[[620.06,157.08],[616.8,157.91]],
  [[625.68,177.72],[622.17,177.94]],[[624.48,177.55],[622.37,178.86]],
  [[629.18,198.98],[627.51,199.38]]
])
frontagePavement(south,'right',sw,se,[
  [[577.11,208.31],[576.88,207.18]],[churchyard.threshold[0],[600.61,202.92]],
  [churchyard.threshold[1],[604.55,202.21]],[[622.59,200.09],[623.19,198.83]]
])

// St Mary's and All Souls pinch Catte Street before the High.
// Interpolate the short returns across the buttresses. Keep the
// last few feet of the narrow walk on the church side of the lane.
const catteSouth=profiledStreet([
  [...se,5.52,0,0],[626.55,201.64,4.83,0,1.16],[630.92,211.81,4.13,0,1.28],
  [633.89,219.46,4.23,0,1.24],[635.9,223.53,3.17,0,1.14],[638.48,231.43,3.43,0,1.18],
  [640.57,238.19,3.75,0,0],[641.8,246.39,4.41,0,0]
],true)
frontagePavement(catteSouth,'right',se,catteSouth[0][6],[
  [[622.59,200.09],[623.19,198.83]],[[622.91,200.34],[623.96,199.84]],
  [[628.49,211.86],[629.68,211.58]],[[630.06,219.53],[632.34,218.98]],
  [[631.02,219.36],[632.56,219.58]],[[632,223.78],[633.7,222.59]],
  [[633.39,223.5],[635.34,222.97]],[[635.32,232.2],[637.26,231.71]],
  churchCorner
])
frontagePavement(catteSouth,'left',se,catteSouth[0][6],[
  [[629.18,198.98],[627.51,199.38]],[[633.56,210.62],[632.28,211.08]],
  [[638.29,223.87],[637.05,224.33]],[[640.07,228.67],[638.85,229.11]],
  collegeCorner
])

export const radcliffeRoads=[
  // Catte Street, from the Broad to the pinch between the two chapels.
  catte,catteSouth,
  [[[582.4,38.5],[602.5,40.3],[610,40.1],[628,41.27],[644.9,42.98],[650.93,50.2],[649.96,65.02],[653.09,67.61],[672.44,70.65],[692.26,73.54],[691.53,78.88],[694.95,94.18],[697.46,106.92],[701.2,108.45]],4.21,'centre-setts'],
  // Building Conservation, Setts and the City, Radcliffe Square: river
  // cobbles bedded in hoggin, with areas of granite. The carriageway
  // along Catte Street retains setts. The transitions are inferred.
  // Oxford Central Conservation Area Appraisal, zone 4, street materials:
  // mixed cobbles and stone setts in New College Lane.
  // OS city. No separate footways in Brasenose Lane. Run the
  // setts from the Exeter kitchen and hall to Lincoln. The service
  // gate steps back half a metre as the garden wall changes bearing.
  profiledStreet([
    [435.5,165.3,6.49,0,0],[442.1,163.05,6.57,0,0],[459.3,158.01,6.52,0,0],
    [480.77,151.74,6.46,0,0],[488.13,150.13,7.48,0,0],[489.62,150.56,6.4,0,0],
    [498.32,149.25,6.57,0,0],[498.76,149.48,7.12,0,0],[504.39,148.61,7.19,0,0],
    [511.2,147.32,7.2,0,0],[540.6,143.15,7.48,0,0],[557.5,140.47,8.12,0,0],
    [...west[0][1],8.1,0,0]
  ],true),
  west,north,south,
  // St Mary's Passage has a paved bed between the walls. Spread the
  // cobbled throat between the last two kerbs of the square.
  profiledStreet([
    [...sw,4.96,0,0],[575.18,208.39,3.89,0,0],[577.23,222.5,2.31,0,0],
    [580.1,239.2,2.31,0,0],[582.67,253.24,2.31,0,0],[586,260.44,2.31,0,0]
  ],'passage'),
  // Broad Street to Radcliffe Square via Clarendon and Old Schools.
  [[[545.5,12.72],[558.19,64.28],[570.49,113.26],north[0][1]],2.69,false],
  [[schoolsPoint(1.51,-25.25),schoolsPoint(18.65,-25.25),schoolsPoint(44.5,-25.25),[594.1,81.32]],3.5,false],
  [[schoolsPoint(-19.1,-30.72),schoolsPoint(-19.1,-40.9),schoolsPoint(-18.76,-48.9)],2.09,false],
  [[[509,29],[512,34.5],[514.7,45.1]],4.8,false],
  [[[534.6,68.9],[537,61.5],[544,59.3],[558,55.4],[581.3,46.9]],3.1,false],
  [[[600,114],[611.9,114.55],[619.9,112.2],[633.2,105.4],[660,105.4]],2.2,true],
  // The two broken lines across Exeter mark the edges of one curving walk.
  [[[487.7,130],[497,124.8],...[
    [-47,-8.41],[-39,-8.55],[-33,-8.53],[-26,-9.58],[-21,-9.7],[-15,-9.1],
    [-11.7,-7.74],[-9.43,-5.8],[-7.2,-.21]
  ].map(([x,z])=>schoolsPoint(x,z))],2.97,false],
  [[[487.7,130],[492.3,142.1],[509.9,141.2],[528,138.3],[539,132],[549,130.4]],1.55,false],
  [[schoolsPoint(-6.1,-35.93),schoolsPoint(-10.3,-35.93),schoolsPoint(-10.3,-43.6),schoolsPoint(-5.36,-51.76)],1.89,false]
]
