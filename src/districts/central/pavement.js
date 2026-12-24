import {placed} from '../../core/placement.js'
import {layFlag} from '../../survey/streetProfile.js'
import {site} from '../../core/site.js'
import {world,angle} from '../../survey/southRoads.js'

const iron='#32322c',brass='#977c45'
export function flags(s,p,q,width){
  const d=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.round(d/.91)
  const yaw=-angle-Math.atan2(q[1]-p[1],q[0]-p[0])
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,[x,z]=world(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
    layFlag(x,z,yaw,d/n-.013,width,0,p)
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

// Jackson's Oxford Journal, 14 October 1893, reported sixteen 1200 cp
// arcs on the central streets. Oxford History, Victorian electric street
// lamps, records the heavy numbered base on the High at Turl Street.
// Infer the hanging head, height and ironwork on the existing kerb sites.
export function arcStandard(s,x,z,dx,dz){
  s.cyl(x,.58,z,.149,.185,1.16,iron)
  s.cyl(x,4.58,z,.058,.102,6.84,iron)
  for(const y of [.18,1.12,1.28,7.28,7.91])s.cyl(x,y,z,y<1.3?.184:.091,y<1.3?.184:.091,.091,iron)
  s.ball(x,8.088,z,.092,.138,.092,brass)
  const a=x+1.22*dx,b=z+1.22*dz
  s.beam(x,7.91,z,a,7.91,b,.061,iron)
  s.beam(x,7.28,z,x+.94*dx,7.91,z+.94*dz,.037,iron)
  s.cyl(a,7.66,b,.114,.134,.506,iron)
  s.cyl(a,7.352,b,.14,.348,.122,iron)
  s.ball(a,7.016,b,.254,.319,.254,{gas:'#e5e4dc',burner:2})
  s.cyl(a,6.71,b,.086,.052,.066,brass)
}
