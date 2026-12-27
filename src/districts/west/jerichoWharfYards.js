// Construction shared by the two streets at the canal. Positions belong
// to the individual survey rows, including the irregular rear boundaries.
import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {placed} from '../../core/placement.js'
import {facingDepth} from '../../core/facade.js'
import {material} from '../../architecture/materials.js'
import {face,pi,sides,slate,iron,brickHead,gradedSill,groundLevel} from '../../architecture/range.js'

const body=material('brick','#a47856'),soot='#71503d',clay='#9c513a'
export function wharfFrame(s,[a,b],[A,B]){
  const x=(a+A)/2,z=(b+B)/2,yaw=Math.atan2(b-B,A-a)
  const p=placed(s.level(x,z),x,z,yaw,0)
  p.w=Math.hypot(A-a,B-b)
  p.ground=face(s,x,z,yaw)
  return p
}

// Flues run back along the party wall. The wider shared stacks carry
// two pots across the head as well as two along it.
export function partyStack(p,x,y,z,double=true){
  const w=double?.737:.471
  p.box(x,y+.188,z,w,1.79,1.25,body)
  for(const [dy,out,h,c] of [[.78,.075,.12,soot],[1.04,.133,.14,body],[1.14,.082,.075,soot]])
    p.box(x,y+dy,z,w+out,h,1.25+out,c)
  for(const a of double?[-.175,.175]:[0])for(const b of sides){
    const u=x+a,v=z+b*.308
    p.cyl(u,y+1.445,v,.119,.144,.545,clay,8)
    p.cyl(u,y+1.687,v,.139,.139,.084,clay,8)
    p.cyl(u,y+1.731,v,.09,.09,.012,iron,8)
  }
  p.flue(x+(double?.175:0),y+1.737,z+.308)
}

export function gutter(f,y,left,right,outlets){
  f.box((left+right)/2,y-.1,.06,right-left,.142,.157,'#514334')
  f.cyl((left+right)/2,y-.063,.161,.078,.078,right-left,iron,8,pi/2)
  for(const x of outlets){
    const foot=gradedSill(f,x,.18,.09)
    f.cyl(x,(y+foot)/2,.124,.049,.049,y-foot,iron,7)
    f.cyl(x,y-.153,.135,.072,.076,.207,iron,7)
    f.beam(x,foot+.09,.124,x,foot-.02,.249,.1,iron)
    for(const h of [foot+.57,y*.52,y-.7]){
      f.box(x,h,.062,.177,.042,.115,iron)
      f.cyl(x,h,.128,.064,.064,.075,iron,7)
    }
  }
}

export function yardWall(p,x,z,X,Z,h,wall=body){
  const span=Math.hypot(X-x,Z-z),f=face(p,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  f.box(0,h/2-.24,0,span,h+.48,.165,wall)
  f.box(0,h+.043,0,span,.091,.216,'#966449')
  f.obstacle(0,0,span,.165)
}

// Paired sculleries share a high back. The slate pitches fall towards
// the open courts. Turn the service door into the court so that a sash
// in the rear wall still has a clear line down the garden.
export function scullery(model,rear,id,x,hand,w,d,wall){
  const tall=3.31,low=2.61,slope=Math.atan((tall-low)/w)
  // At the canal the yard can be a metre higher than the pavement.
  // Seat this low roof and both side lights on the service threshold.
  const level=groundLevel(rear,x-hand*(w/2+.11),d-.82)
  const p=placed(rear,x,d/2,0,level),core=w-facingDepth
  p.box(hand*facingDepth/2,low/2-.5,-facingDepth/2,core,low+1,d-facingDepth,wall)
  p.block(0,0,w,d)
  const side=face(p,-hand*w/2,0,-hand*pi/2)
  const flank=model.elevation(id+'-court',side,{width:d,base:-1,top:low,wall,skin:true})
  const end=model.elevation(id+'-wash',face(p,0,d/2),{width:w,base:-1,top:low,wall,skin:true})
  const door=hand*(d/2-.82)
  flank.door({id:'entry',x:door,width:.844,height:1.96,sill:gradedSill(flank,door,.94,.116),
    kind:'boarded',paint:'#584332',trim:'#9d8666'})
  if(d>3.41)flank.opening({id:'work',kind:'casement',x:hand*(1.09-d/2),y:1.56,width:.91,height:1.01,lights:2,rows:2})
  end.opening({id:'yard',kind:'casement',x:0,y:1.58,width:.924,height:1.04,lights:2,rows:2})
  brickHead(end,0,2.1,.924)
  p.box(0,(tall+low)/2+.038,.073,Math.hypot(w,tall-low)+.142,.119,d+.146,slate,0,hand*slope)
  p.box(hand*(w/2-.082),(tall+low)/2,0,.164,tall-low,d,wall)
  mouldings(p,800)(new Color(wall.tint),[-hand*w/2,low,d/2],[hand*w/2,low,d/2],[hand*w/2,tall,d/2])
  gutter(flank,low,-d/2,d/2,[-hand*(d/2-.172)])
}
