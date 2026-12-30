import {profiledStreet,frontagePavement} from './streetProfile.js'
import {clarendonTurn,instituteTurn} from './castleSurvey.js'

// OS 25-inch sheet, British National Grid relative to E451000 N206500.
// The axis of Gibbs's stair is distinct from that of the Schools passage.
export const cameraCentre=[589.5,156.9],cameraYaw=.245
export function lawn(x,z){
  const c=Math.cos(cameraYaw),t=Math.sin(cameraYaw)
  return [cameraCentre[0]+x*c+z*t,cameraCentre[1]-x*t+z*c]
}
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
const ring=Array.from({length:49},(_,i)=>{
  const a=(i/24-.5)*Math.PI
  const bend=5.37*Math.max(0,1-3*(1+Math.sin(a)))
  return lawn(16.32*Math.cos(a),16.32*Math.sin(a)-bend)
})
// The hand-laid walk beside the Camera, clear of the enclosure return.
export const catteWalk=[[601.9,118.13],[615.1,159.47],[625.41,198.37]]
// OS north, dotted kerb at the foot of the Institute. The return at
// the Octagon is taken back to the street before the college extension.
// Keep the passage at Broad open on the west and the Catte Street
// walking line continuous south of the last shop.
const catte=profiledStreet([
  [557,-15],[564,1],[569.5,11],[576.4,24],[582.4,38.5],[586.7,55],[592.3,78.7],
  [598.9,107.7],[599.7,117.6],[606,134],[611.9,154.5],[618.7,179.5],[622.8,198.9]
].map(([x,z],i)=>[x,z,7.15,i<3?2.114:0,0]),true)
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
export const radcliffeRoads=[
  // Catte Street, from the Broad to the pinch between the two chapels.
  catte,
  [[[622.8,198.9],[630.2,210.6],[638.2,231.1],[640.6,238.1],[641.8,246.39]],3.42,true],
  [[[582.4,38.5],[602.5,40.3],[610,40.1],[628,41.27],[644.9,42.98],[650.93,50.2],[649.96,65.02],[653.09,67.61],[672.44,70.65],[692.26,73.54],[691.53,78.88],[694.95,94.18],[697.46,106.92],[701.2,108.45]],4.21,'centre-setts'],
  // Building Conservation, Setts and the City, Radcliffe Square: river
  // cobbles bedded in hoggin, with areas of granite. The carriageway
  // along Catte Street retains setts. The transitions are inferred.
  // Oxford Central Conservation Area Appraisal, zone 4, street materials:
  // mixed cobbles and stone setts in New College Lane.
  // Brasenose Lane, St Mary's Passage, the two ends of the square.
  [[[435.5,165.3],[459.3,158.4],[475.7,153.2],[490.4,150],[511.2,147.4],[540.6,143.2],[562.2,140.4]],3.67,true],
  [[[556.4,121.4],[562.2,140.4],[568.3,162.3],[574.2,185],[577.1,205.3]],6.73,'cobbles'],
  [[[577.1,205.3],[575.2,208.8],[577.1,222.5],[580.1,239.2],[582.7,253.2],[586,264.2]],2.31,true],
  [[[556.4,121.4],[570.49,117.93],[586.6,113.8],[598.9,107.7]],7.64,'cobbles'],
  [[[577.1,205.3],[589.2,201.5],[602.9,198.9],[615.7,196.3],[622.8,198.9]],7.54,'cobbles'],
  // The two lawns are separated by a gravel circuit and stair apron.
  [ring,2.37,false],[[lawn(0,-21.69),lawn(0,-23.4)],8.2,false],
  [[lawn(0,-23.4),lawn(0,-43.1)],2.86,false],
  [[[602.9,198.9],[605.1,213.4]],4.08,false],
  // Broad Street to Radcliffe Square via Clarendon and Old Schools.
  [[[545.5,12.72],[558.19,64.28],[570.49,113.26],[571.57,117.9]],2.69,false],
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
