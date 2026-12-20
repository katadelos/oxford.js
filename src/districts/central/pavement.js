import {placed} from '../../core/placement.js'
import {recordFlag} from '../../survey/streetProfile.js'
import {site} from '../../core/site.js'
import {world,angle} from '../../survey/southRoads.js'

const iron='#32322c',brass='#977c45'
export function flags(s,p,q,width){
  const d=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.round(d/.91)
  const yaw=-angle-Math.atan2(q[1]-p[1],q[0]-p[0])
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,[x,z]=world(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
    recordFlag?.(x,z,yaw,d/n-.013,width,0,p)
    s.box(x,-.055,z,d/n-.013,.25,width,['#b6aa95','#cabda4','#b8ab91','#b9b09e','#c4b596'][i%5],yaw)
  }
}
export function lamp(p,lift=0,post=iron){
  const base=site(0,0,...p)
  const s=lift?placed(base,0,0,0,lift):base
  s.cyl(0,.16,0,.143,.21,1.06,post)
  s.cyl(0,1.95,0,.057,.092,2.82,post)
  for(const h of [.73,.86,2.81,3.28])s.cyl(0,h,0,.13,.13,.088,iron)
  s.cyl(0,3.62,0,.308,.19,.64,{gas:'#e3dabc'},4)
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2,c=Math.cos(a),t=Math.sin(a)
    s.beam(.19*c,3.3,.19*t,.32*c,3.94,.32*t,.031,iron)
  }
  s.cyl(0,4.03,0,.12,.39,.218,iron,4)
  s.cyl(0,4.17,0,.082,.12,.11,brass)
  s.obstacle(0,0,.36,.36)
}

// Suspended from a vault or a ceiling beam. Exact fittings are inferred.
export function pendant(s,x,y,z){
  s.beam(x,y,z,x,y-.39,z,.046,iron)
  s.cyl(x,y-.45,z,.059,.269,.135,iron,6)
  s.cyl(x,y-.67,z,.205,.146,.373,{gas:'#ffdf9b'},6)
  s.cyl(x,y-.88,z,.168,.103,.082,iron,6)
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,c=Math.cos(a),t=Math.sin(a)
    s.beam(x+.208*c,y-.489,z+.208*t,x+.149*c,y-.852,z+.149*t,.023,iron)
  }
}
