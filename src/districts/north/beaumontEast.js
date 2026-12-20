import {terrace} from './beaumont.js'
import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'

// Historic England 1185150. The later OS Playhouse footprint replaces
// 8–10 in 1938 (Oxford Estates, 34–36 Beaumont Street). Redistribute its
// frontage among the three houses, using the adjoining two-bay widths.
const line=[[92.8,-4],[97.38,-4.49],[102.63,-4.95],[107.57,-5.45],
  [113.49,-6.02],[119.44,-6.63],[125.51,-7.32],[130.55,-8.03],
  [136.1,-8.95],[141.5,-10.09],[151.99,-12.42],[163.86,-15.16]]
const stone='#d2c09f',trim='#e5d7b9',iron='#343631',brick='#9d634a'
export function beaumontEast(s){
  terrace(s,line,[9.19,9.21,9.3,9.85,10.3,10.2,12.94,6.33,8.91,8.5,12.34],-1)
  // A return on Gloucester Street and the narrow rear wings either side
  // of the former garden plots. Individual openings are conjectural.
  function wing(a,b,A,B,d,h){
    const x=(a+A)/2,z=(b+B)/2,w=Math.hypot(A-a,B-b)
    const g=placed(s.level(x,z),x,z,Math.atan2(b-B,A-a),0)
    const {box}=g
    g.block(0,-d/2,w,d)
    masonry(g,0,(h-.8)/2,-d/2,w,h+.8,d,brick,0,'brick')
    g.gable(0,h,-d/2,w,d*.31,d,brick)
    for(const k of [-1,1])
      box(0,h+d*.155,-d/2+k*d*.25,w+.16,.16,d*.59+.18,'#575254',0,0,k*.555)
    box(0,h-.12,0,w+.13,.24,.36,stone)
    box(0,h+d*.31,-d/2,w+.21,.15,.19,'#82513f')
    const n=Math.max(1,Math.round(w/3.26))
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      for(let y=2;y<h-.85;y+=3.1){
        box(u,y,.041,1.28,1.81,.16,trim)
        box(u,y,.14,1.07,1.62,.072,'#394246')
        box(u,y,.19,1.14,.076,.088,trim)
        box(u,y,.18,.055,1.6,.075,trim)
        box(u,y-.93,.1,1.45,.17,.39,stone)
        box(u,y+.97,.07,1.39,.22,.19,stone)
      }
    }
  }
  wing(93.8,5.09,95.55,21.89,2.81,8.83)
  wing(97.55,13.94,98.29,21.45,2.2,5.98)
  wing(104.19,4.23,105.77,18.91,4.08,6.14)
  wing(134.13,-2.03,135,2.98,3.38,5.16)
  wing(143.08,1.33,142.57,-1.19,2.49,4.95)
  wing(153.76,-3.9,154.56,-.23,4.62,6.31)
  // Farmer's house had a courtyard with gates from Beaumont Street
  // (1828 advertisement, Osmond, Oxoniensia 49, p. 305 and discussion).
  // The open interval on the OS sheet ends at the original Randolph.
  const yaw=Math.atan2(3.74,13.94),width=Math.hypot(13.94,3.74)
  const g=placed(s.level(170.83,-17.03),170.83,-17.03,yaw,0)
  const {box,cyl}=g
  g.block(0,-.25,width,.48)
  for(const k of [-1,1]){
    const span=width/2-2.22,x=k*(2.22+span/2)
    masonry(g,x,.53,-.25,span,2.26,.44,stone,0,'ashlar')
    box(x,1.72,-.25,span,.17,.66,trim)
    for(const u of [k*2.22,k*(width/2-.31)]){
      box(u,.8,-.25,.68,3.02,.73,stone)
      box(u,2.39,-.25,.88,.17,.89,trim)
      g.ball(u,2.67,-.25,.23,.23,.23,stone)
    }
    for(const y of [.29,1.58,1.86])box(k*.95,y,-.25,1.88,.068,.076,iron)
    for(let j=0;j<12;j++){
      const u=k*(.05+j*.16)
      cyl(u,1.04,-.25,.021,.021,2,iron,6)
      cyl(u,2.09,-.25,.006,.068,.19,iron,6)
    }
  }
}
