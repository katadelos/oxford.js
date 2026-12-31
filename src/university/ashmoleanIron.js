// POX0594278, University Galleries. The lower gate spans the steps in
// two broad leaves. Diagonal stays descend towards the meet, unlike
// the short, close vertical bars screening the head of the flight.
// Take the gate open as in Taunt's street view POX0109909. The joints,
// exact pitch and the little fittings at the feet are reconstructed.
import {Color} from 'three'
import {placed,retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {sides,pi} from '../architecture/range.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {beaumontStair as stair,gate,head,terrace} from './ashmoleanLevels.js'

const iron=material('iron','#33342f'),worn=material('iron','#544d40')
const foot=terrace-stair.rise
const cap=new Color(worn.tint)

function finial(g,x,y,z,r){
  const profile=[[-.14,.57],[0,.57],[.11,.93],[.32,.93],[.38,.61],
    [.69,.61],[.94,.9],[1.23,.99],[1.6,.84],[1.91,.44],[2.09,.21],[2.14,0]]
  revolve(g,cap,profile.map(([v,d])=>[y+v*r,d*r]),{x,z,steps:12,creases:[1,2,3,4,5],range:185})
}

export function gateLeaf(f,k){
  const h=stair.width/2+.082,w=h-.009
  const g=retain(placed(f,k*h,gate+.094,0,foot),'beaumont-gates')
  for(const a of [0,k*w]){
    g.box(a,.831,0,.068,1.546,.072,iron)
    for(const y of [.072,.142,1.411,1.529,1.593])g.box(a,y,0,.087,.031,.085,worn)
    finial(g,a,1.604,0,.061)
  }
  for(const y of [.115,.258,.628,.994,1.353,1.497]){
    g.box(k*w/2,y,0,w,y<.3||y>1.3?.044:.029,.039,iron)
  }
  for(let i=1;i<8;i++){
    const x=k*i*w/8
    g.box(x,.809,0,i%2?.025:.035,1.377,.037,iron)
    for(const y of [.115,1.497]){
      g.box(x,y,.017,.061,.065,.018,worn)
      g.cyl(x,y,.029,.013,.015,.014,iron,8,0,pi/2)
    }
    if(i%2===0)finial(g,x,1.518,0,.034)
  }
  for(let i=0;i<2;i++){
    const x=k*i*w/2,u=x+k*w/2
    g.beam(x,1.469,.034,u,.114,.034,.031,iron)
    for(let j=0;j<=4;j++){
      const a=x+(u-x)*j/4,y=1.469-1.355*j/4
      g.box(a,y,.043,.049,.048,.013,worn)
      g.ball(a,y,.052,.013,.013,.009,iron)
    }
  }
  for(const y of [.176,1.441]){
    g.box(k*.21,y,-.143,.461,.068,.294,iron)
    g.cyl(0,y,0,.059,.059,.151,worn,12)
    g.cyl(0,y+.097,0,.029,.029,.051,iron,10)
    g.box(k*.273,y,.039,.561,.073,.024,iron)
    for(const x of [.128,.309,.507])g.ball(k*x,y,.052,.011,.011,.008,worn)
  }
  // The heel carries both eyes. The free edge has a sliding bolt on
  // one leaf, the matching receiver on the other.
  const x=k*(w-.084)
  g.box(x,.873,.038,.176,.197,.038,iron)
  for(const i of sides)for(const j of sides)g.ball(x+i*.068,.873+j*.078,.059,.01,.01,.007,worn)
  if(k>0){
    g.cyl(x,.354,.062,.017,.017,.564,worn,8)
    for(const y of [.127,.519])g.box(x,y,.074,.069,.052,.041,iron)
    g.box(x-.052,.636,.063,.137,.034,.034,worn)
    g.box(x-.048,.896,.074,.259,.028,.031,worn)
  }else g.box(x,.899,.078,.049,.081,.044,worn)
  g.obstacle(k*w/2,.006,w,.161)

  // Keep the top screen on the terrace, beyond the sunk stair.
  const y=terrace+.052,z=head+.168,a=stair.width/2+.355,b=a+.816
  for(const u of [a,b]){
    f.box(k*u,y+.463,z,.054,1.055,.053,iron)
    finial(f,k*u,y+.991,z,.038)
    f.box(k*u,y+.023,z,.097,.09,.089,worn)
  }
  for(const v of [.091,.749,.847])f.box(k*(a+b)/2,y+v,z,b-a,.032,.04,iron)
  for(let j=1;j<8;j++){
    const x=k*(a+j*(b-a)/8)
    f.box(x,y+.489,z,.023,.803,.023,iron)
    f.cyl(x,y+.931,z,.006,.027,.114,worn,7)
  }
  f.obstacle(k*(a+b)/2,z,b-a,.068)
}

// Bars set back inside the stone. The pair of horizontal straps
// catches the ends of the rods. A pale fillet remains on each jamb.
export function basementGrille(g,x,y,z,w,h,n){
  const f=retain(g,'basement-straps')
  g.box(x,y,z-.118,w,h,.045,{inset:'#292a27'})
  for(const k of sides){
    const a=x+k*(w/2-.026)
    f.box(a,y,z-.051,.051,h,.116,worn)
    f.box(x,y+k*(h/2-.023),z-.05,w,.045,.12,iron)
    f.box(x,y+k*(h/2-.098),z+.007,w-.082,.038,.029,worn)
  }
  for(let j=1;j<=n;j++){
    const u=x+(w-.074)*(j/(n+1)-.5)
    f.cyl(u,y,z-.014,.014,.014,h-.056,iron,8)
    for(const k of sides)f.ball(u,y+k*(h/2-.098),z+.022,.011,.011,.006,iron)
  }
}
