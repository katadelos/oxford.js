import {belt} from './ladyMargaretWordsworth.js'
import {streetRange} from '../architecture/stoneRange.js'
import {material} from '../architecture/materials.js'
import {face,pi,groundLevel} from '../architecture/range.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {brick,red,tile,stone,cream,oak} from './norhamSite.js'
import {Color} from 'three'

const wall=material('brick',brick),dress=material('ashlar',stone),paint=material('paint',cream)

// The projection towards the road on the 1898 inset, behind the hip in
// The Builder's garden photograph. Take the lower gable at the right
// edge of that plate for this wing. Its use and the three exposed
// window schedules are inferred. Leave the fourth face against the hall.
export function wordsworthCourt(p){
  const f=face(p,-2,-12.4,-pi/2)
  f.w=12.2
  const {front,rear,ends}=streetRange({
    id:'lady-margaret/service',period:1898,wall,depth:10,eaves:7.18,
    roof:{rise:2.82,cover:tile},gableEnds:[-1],
    source:'Wright & Wright 17 Norham Gardens p.12, 1898 inset. The Builder, Wordsworth Building, 1897.',
    inferred:'Service use, height and opening positions. The small return at the head of the wing is unresolved.'
  },f)
  function sash(g,id,x,y,w,h){
    g.opening({kind:'sash',id,x,y,width:w,height:h,lights:w<1?2:3,rows:h>1.5?4:3,trim:paint,sill:dress})
    g.box(x,y+h/2+.117,0,w+.25,.234,.105,red)
  }
  for(const g of [front,rear,ends[-1]]){
    const mitres=[g===rear?0:1,g===front?0:1]
    belt(g,{mitres:[g===rear?-1:1,g===front?-1:1]})
    g.moulding({y:.42,colour:wall,mitres,
      profile:[[-.012,-.078],[.059,-.078],[.059,.031],[.012,.078],[-.012,.078]]})
  }
  const door=-.75
  front.door({id:'service-door',x:door,sill:1.11,width:1.22,height:2.29,
    paint:oak,trim:cream,fanlight:'rectangular',fanHeight:.41})
  for(const [i,x] of [-4.3,door,1.85,4.59].entries()){
    if(x!==door)sash(front,'yard-'+i,x,2.78,1.08,1.83)
    sash(front,'upper-'+i,x,5.99,1.08,1.47)
  }
  for(const [i,x] of [-4.09,-1.51,1.63,4.09].entries()){
    const stair=i===2
    sash(rear,'lower-'+i,x,stair?3.45:2.81,stair?.81:1.15,stair?1.27:1.86)
    sash(rear,'upper-'+i,x,6,stair?.81:1.15,1.43)
  }
  const g=ends[-1]
  for(const [i,x] of [-3.1,0,3.1].entries()){
    sash(g,'ground-'+i,x,2.77,1.14,1.89)
    sash(g,'chamber-'+i,x,5.96,1.14,1.49)
  }
  sash(g,'loft',0,8.17,.89,1.22)
  for(const k of [-1,1]){
    g.beam(0,10,.122,k*5.13,7.105,.122,.152,cream)
    f.cyl(-5.81,3.12,k>0?.131:-10.131,.054,.054,7.82,'#494441',8)
  }
  courtStair(face(f,door,0))
}

// Taunt POX0110480 (catalogued 1895, but showing Wordsworth). Six
// risers, ball finials at both ends of the cheeks and a low brick base
// carrying turned balusters. The town-side return and stair position
// within the yard are conjectural. Set the coping from the top nosing.
function courtStair(f){
  const top=1.11,landing=1.32,going=.305,foot=landing+5*going
  const low=groundLevel(f,0,foot),rise=(top-low)/6
  const bed=top-.11
  f.box(0,(bed-1)/2,landing/2,2.02,bed+1,landing,wall)
  f.box(0,top-.055,landing/2,2.03,.11,landing+.025,dress)
  for(let i=0;i<5;i++){
    const y=top-rise*(i+1),z=landing+going*(i+.5)
    const bed=y-.08
    f.box(0,(bed-1)/2,z,2.02,bed+1,going,wall)
    f.box(0,y-.04,z+.013,2.04,.08,going+.026,dress)
  }
  f.obstacle(0,foot/2,2.6,foot)
  const limestone=new Color(stone)
  function pier(x,z,y){
    f.box(x,(y-1)/2,z,.456,y+1,.456,wall)
    f.box(x,y+.059,z,.548,.118,.548,dress)
    // Turn the neck and ball together. The narrow neck silhouettes
    // against the pale gravel even in the reduced geometry.
    revolve(f,limestone,[[y+.118,.175],[y+.15,.175],[y+.189,.103],
      [y+.221,.105],[y+.272,.16],[y+.365,.185],[y+.458,.16],
      [y+.525,.092],[y+.55,0]],{x,z,steps:12,range:220})
  }
  for(const k of [-1,1]){
    const x=k*1.165
    pier(x,landing,top+.51)
    pier(x,foot,low+.54)
    f.box(x,top/2,landing/2,.312,top+.94,landing,wall)
    f.box(x,top+.48,landing/2,.385,.103,landing,dress)
    for(let i=0;i<5;i++){
      const y=top+.47-rise*1.2*(i+.5)
      f.box(x,(y-1)/2,landing+(i+.5)*going,.312,y+1,going,wall)
    }
    f.box(x,(top+low)/2+.5,(foot+landing)/2,.385,.116,
      Math.hypot(foot-landing,top-low),dress,0,0,Math.atan2(top-low,foot-landing))
  }
  function rail(a,b,n){
    const w=b-a,x=(a+b)/2,z=landing
    f.box(x,(top-1)/2,z,w,top+1,.34,wall)
    f.box(x,top,z,w,.108,.406,dress)
    f.box(x,top+.531,z,w,.114,.376,dress)
    f.obstacle(x,z,w,.375)
    for(let i=0;i<n;i++)revolve(f,limestone,[
      [top+.05,.083],[top+.098,.083],[top+.12,.052],[top+.16,.042],
      [top+.24,.069],[top+.29,.082],[top+.33,.077],[top+.4,.043],
      [top+.431,.081],[top+.48,.081]
    ],{x:a+(i+.5)*w/n,z,steps:8,range:155})
  }
  rail(-4.36,-1.393,10)
  pier(-4.588,landing,top+.51)
  rail(1.393,2.56,4)
  pier(2.788,landing,top+.51)
}
