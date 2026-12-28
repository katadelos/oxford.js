import {MathUtils} from 'three'
import {cherwellNorth,cherwellHead} from '../survey/botanicSurvey.js'
import {spatialIndex} from '../core/spatial.js'
import {turn} from './valley.js'

// Plan centreline and half widths, checked against breaks of slope on the DTM.
// Traced between the two printed banks. Preserve the valley join and
// the two deck crossings at Folly Bridge. Widths are normal to the reach.
const isis=[[190,835,14],[224,841,16],[246,853,17],[268,873,17],[284,901,18],
  [301,934,19],[320,952,19],[344,957,15],[364,954,14],[397,946,16],
  [423,943,18],[436,942,19],[465,943,18],[483,955,16],[504,972,15],
  [536,993,15],[559,1016,19],[580,1051,23],[600,1070,24.5],
  [645,1106,25],[720,1167,26],[780,1211,26],[851,1269,27],[902,1320,27],[949,1379,27],[986,1430,26.5],[1016,1490,23]]
const back=[[296,926,11],[315,957,15],[343,979,13],[363,990,13],
  [391,998,13],[416,992,9],[440,989,7],[479,990,9],[507,994,11],[534,1003,15],[557,1020,16]]
const cherwell=[[1182,-108,6],[1189,-82,6],[1191,-57,6],[1188,-21,6],[1187,4,5],[1189,23,5.6],[1191,36,5.6],[1189,47,5.4],[1187,58,5.3],[1185,68,5.1],...cherwellNorth,[949,617,7],[914,688,7],[920,714,6],[965,728,8],[973,757,8],[966,815,8],[979,863,8],[1022,953,10],[1063,1014,12],[1078,1087,12],[1067,1138,11],[1030,1170,9],[981,1194,10],[939,1170,9],[900,1188,10],[828,1170,10],[776,1151,10],[749,1168,12]]
const branch=[[1067,1138,9],[1094,1162,10],[1111,1206,10],[1129,1260,10]]
export const millStream=[[466,624,2],[474,636,2],[490,663,2],[510,690,2],[517,709,2],
  [516,723,2],[505,752,2],[490,796,2],[488,824,2.5],[495,858,2],
  [501,885,2],[499,898,2],[489,927,2.5],[490,941,3],[498,957,3]]
export const channels=[isis,back,cherwell,branch,millStream,...cherwellHead]
// The bank grades reach ten metres past the waterline, plus the
// irregular shoreline and the change of width between survey points.
const banks=spatialIndex(64)
for(const line of channels)for(let i=1;i<line.length;i++){
  const [a,b,r]=line[i-1],[c,d,R]=line[i],u=c-a,v=d-b
  const pad=Math.max(r,R)+12
  banks.add({a,b,r,u,v,dr:R-r,length2:u*u+v*v,start:turn(line,i-1),end:turn(line,i)},
    Math.min(a,c)-pad,Math.min(b,d)-pad,Math.max(a,c)+pad,Math.max(b,d)+pad)
}
export function signedDistance(x,z,shore){
  const nearby=banks.at(x,z)
  if(!nearby)return 100
  let best=100
  for(const {a,b,r,u,v,dr,length2,start,end} of nearby){
    const t=MathUtils.clamp(((x-a)*u+(z-b)*v)/length2,0,1)
    const d=Math.hypot(x-a-u*t,z-b-v*t)-r-t*dr
    if(d>=best)continue
    best=d
    if(shore){
      shore.side=Math.sign(u*(z-b)-v*(x-a))
      shore.bend=shore.side*(start+t*(end-start))
      shore.width=2*(r+t*dr)
    }
  }
  const ripple=.53*Math.sin(x*.29+z*.33)+.41*Math.cos(z*.57-x*.14)+.66*Math.sin(.13*x+.2*z)
  return best+ripple*(x>1100&&z<400 ? .46 : 1)
}
export function inChannel(x,z){
  return signedDistance(x,z)<.25
}
export const level=54.86-64
