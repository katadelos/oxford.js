import {Color} from 'three'
import {roundel} from '../architecture/gothic/tracery.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {mouldings} from '../architecture/nearby.js'
import {building} from '../architecture/building.js'
import {face,stone,blue,buff,slate} from './kebleDetail.js'
import {brick,light} from './kebleRooms.js'
import {clockBond} from './kebleBond.js'

// Landow, Butterfield 3 and 3d. Door off centre under two lights with
// two transoms. A second pair above the diaper. The dial sits BELOW the
// open roundel, between colonnettes, in a canted stone lantern.
export function clock(p,order){
  const R=Math.PI/2,width=4.17,depth=4.17,eaves=13.94
  const f=face(p,-34.52,36.11,R)
  const model=building(f,{id:'keble/clock',width,depth,eaves,wall:brick,period:1908,
    source:'Victorian Web, Butterfield 3, 3d',inferred:'Depth behind eaves, west dial, hands and internal bell'})
  f.box(0,6.26,-depth/2,width-.32,15.36,depth-.32,brick)
  f.block(0,-.79,width,1.58)
  const front=model.elevation('quad',f,{base:-1.42,skin:true})
  front.door({id:'foot',x:.71,width:1.08,height:2.25,kind:'boarded',trim:stone})
  light(order,front,'landings',0,5.17,2,4.54,'square',2,1.86)
  light(order,front,'upper',0,9.89,2,2.57,'square',0,1.72)
  const left=model.elevation('south',face(f,-width/2,-depth/2,-R),{width:depth,base:-1.42,skin:true})
  const right=model.elevation('north',face(f,width/2,-depth/2,R),{width:depth,base:-1.42,skin:true})
  const rear=model.elevation('west',face(f,0,-depth,Math.PI),{base:-1.42,skin:true})
  const sides=[left,front,right,rear]
  clockBond(sides)
  for(const b of sides){
    for(const y of [.51,1.33,2.82,7.6,8.41,11.31,12.1,13.05,13.85]){
      const step=[.51,2.82,7.6,8.41,13.85].includes(y)
      const d=step?.101:.012,h=step?.085:.038
      b.moulding({y,mitres:[1,1],colour:step?stone:buff,
        profile:[[-.12,-h],[d,-h],[d,h*.46],[0,h],[-.12,h]]})
    }
  }

  const b=face(f,0,-depth/2)
  const gold={ornament:'#d8b767'},iron={ornament:'#343138'}
  b.box(0,13.99,0,4.42,.19,4.42,stone)
  // Suspend the bell from a yoke carried on the inner cross beam.
  b.box(0,17.78,0,4.02,.23,.28,iron)
  b.box(0,17.28,0,.16,.99,.16,iron)
  b.cyl(0,15.88,0,.36,.86,1.96,iron,12)
  for(let i=0;i<4;i++){
    const side=face(b,0,0,i*R)
    const g=model.elevation('bell-'+i,face(side,0,2),{width:2.3,base:14,top:17.98})
    g.part('sound-hole',{kind:'roundel',x:0,y:16.61,width:1.39,height:1.39})
    const pier=face(side,1.57,1.57,R/2)
    pier.box(0,15.97,0,1.23,4,.51,brick)
    for(let j=0;j<7;j++)pier.box(0,14.25+j*.56,0,1.25,.139,.55,stone)
    for(const k of [-1,1]){
      g.cyl(k*1.01,15.39,0,.116,.146,2.74,stone,10)
      for(const y of [14.21,16.64])g.box(k*1.01,y,0,.36,.21,.37,buff)
    }
    order.label(g,{spring:16.65,width:2.02,rise:1.16,stops:false})
    // Open to the bell. Carry the splay right through to the inner roll.
    order.repeat(g,0,16.61,0,['bell-eye'],p=>{
      const trace=stoneTrace(mouldings(p,700)),edge=new Color(buff),light=new Color(stone)
      const circle=roundel(0,0,1),ring=r=>circle.map(([x,y])=>[x*r,y*r])
      const profile=[[.695,-.12],[.695,.085],[.723,.124],[.752,.124],[.786,.063],
        [.829,.063],[.862,.031],[.862,-.115],[.695,-.12]]
      for(let i=1;i<profile.length;i++){
        const [r,z]=profile[i-1],[R,Z]=profile[i]
        trace.bevel(i<5?light:edge,ring(r),z,ring(R),Z)
      }
    })
    g.box(0,15.8,0,2.12,.156,.28,stone)
    g.box(0,14.28,0,2.12,.17,.29,stone)
    if(i%2)continue
    g.part('dial',{kind:'clock',x:0,y:15.04,width:1.78,height:1.43})
    g.box(0,15.04,0,1.79,1.42,.18,iron)
    g.cyl(0,15.04,.107,.691,.691,.055,gold,32,0,R)
    g.cyl(0,15.04,.142,.642,.642,.039,blue,32,0,R)
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6
      g.box(.536*Math.sin(a),15.04+.536*Math.cos(a),.18,.045,.175,.042,gold,0,-a)
    }
    g.beam(0,15.04,.21,-.21,15.32,.21,.055,gold)
    g.beam(0,15.04,.24,.29,15.58,.24,.038,gold)
    g.cyl(0,15.04,.191,.072,.072,.21,gold,12,0,R)
  }
  b.cyl(0,17.94,0,2.51,2.51,.25,stone,8,0,0,R/4)
  b.cyl(0,19.31,0,.055,2.57,2.64,slate,8,0,0,R/4)
  b.cyl(0,21.06,0,.037,.061,1.56,iron,8)
  b.ball(0,20.71,0,.166,.166,.166,gold)
  b.beam(-.53,21.28,0,.53,21.28,0,.058,gold)
}
