// F.H. Benbow, Lion Brewery, 17 July 1956, 56/05436/A_H,
// drawing 844549, plan as existing. The nine treads run away
// from the off-sales entrance. The return beyond the plan cut
// is inferred. Riach 1864_002 A retains a flight on the same side
// upstairs. AccessAble photographs guide the strings and handrails.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,sweep} from '../../architecture/geometry/surfaces.js'
import {panel} from '../../architecture/craft/oak.js'
import {handrail} from '../../architecture/circulation/stairs.js'
import {gasLantern} from '../../architecture/lampStandards.js'
import {stair,upper} from '../../survey/wheatsheaf.js'

const oak=material('wood','#71432b'),edge=material('wood','#975e3b'),dark=material('wood','#45291e')
const brass=material('brass','#b89352'),lime=material('render','#d8c6a3')
const {foot,turn,front,back,spine,count,rise,going,end}=stair
const mid=count*rise,top=20*rise
const red=material('render','#8a4234'),skirt=material('paint','#e1cfaa')

// A closed string houses the ends of both the treads and risers.
// The outer bead follows the cut instead of stepping round each tread.
function string(f,a,b,h,y,d){
  const ring=(x,v)=>[[x,v-.231,-d-.039],[x,v+.087,-d-.039],[x,v+.087,-d+.039],[x,v-.231,-d+.039]]
  loft(f,reliefColour(skirt),[ring(a,h),ring(b,y)],{smooth:false,caps:true})
  for(const k of sides)for(const u of [-.147,.042])f.beam(a,h+u,-d+k*.04,b,y+u,-d+k*.04,.016,edge)
}
// Draw each run in its own frame, with x uphill. The top tread
// belongs to the landing. Closed housings hide the end grain.
function flight(f,n,base,width,rise,going){
  const span=(n-1)*going,z2=width/2-.064,z1=-z2
  for(let j=0;j<n;j++){
    const x=j*going,h=base+(j+1)*rise
    f.box(x+.011,h-rise/2,0,.022,rise,2*z2,oak)
    if(j<n-1)f.box(x+going/2,h-.018,0,going,.036,2*z2,edge)
    // The final nosing belongs to the landing board.
    sweep(f,reliefColour(edge),[[x,h,z1],[x,h,z2]],[[0,0],[.021,0],[.029,-.005],[.032,-.016],
      [.029,-.027],[.021,-.034],[.009,-.034],[.008,-.043],[.001,-.046],[0,-.046]],{caps:true,closed:true})
    for(const k of sides)f.cyl(x+.014,h+.001,k*(z2-.053),.005,.005,.002,brass,10)
  }
  // Close the stair soffit with a raking lath and plaster lining.
  const ring=(x,h)=>[[x,h-.162,z1],[x,h-.162,z2],[x,h-.201,z2],[x,h-.201,z1]]
  loft(f,reliefColour(lime),[ring(0,base+rise),ring(span,base+n*rise)],{smooth:false,caps:true})
  for(const k of sides){
    const u=k*z2,rail=k*(z2-.087)
    string(f,0,span,base+rise,base+n*rise,u)
    handrail(f,[[0,base+rise+.935,-rail],[span,base+n*rise+.935,-rail]],{colour:dark})
    for(let i=0;i<4;i++){
      const t=(i+.34)/3.68,x=span*t,y=base+rise+.935+(n-1)*rise*t
      f.box(x,y-.123,-u,.059,.177,.047,brass)
      f.beam(x,y-.147,-u,x,y-.032,-rail,.019,brass)
      for(const h of [-.18,-.064])f.ball(x,y+h,-u+k*.027,.007,.007,.006,dark)
    }
  }
}

// The paired flights fit between the stair door in Benbow and
// the flight above in Riach. Keep the full width at the turn.
export function staircase(f){
  const centre=(end+foot)/2,d=(turn+back)/2,w=spine-foot,l=back-turn
  const left=(foot+spine)/2,right=(spine+end)/2
  for(const x of [foot,end,spine]){
    const b=x===spine?turn:back
    f.box(x,top/2,-(b+front)/2,.116,top,b-front,red)
    f.obstacle(x,-(b+front)/2,.116,b-front)
    f.box(x,top-.137,-(b+front)/2,.143,.274,b-front,oak)
  }
  f.box(centre,(top+mid)/2,-back+.03,2*w,top-mid,.06,red)
  f.box(spine,top/2,-turn,.149,top,.149,oak)
  f.box(centre,mid-.134,-turn,2*w,.203,.123,dark)
  f.box(centre,mid+.093,-back+.08,2*w,.186,.062,skirt)
  for(const k of sides)f.box(centre+k*(w-.086),mid+.093,-d,.059,.186,l,skirt)
  for(let i=0;i<6;i++)f.box(foot+(i+.5)*w/3,mid-.117,-d,.081,.164,l,oak)
  for(let i=0;i<8;i++)f.box(centre,mid-.018,-turn-(i+.5)*l/8,2*w,.036,l/8-.002,edge)
  flight(face(f,left,-front,pi/2),count,0,w,rise,going)
  flight(face(f,right,-turn,-pi/2),count,mid,w,rise,going)
  f.box(centre,top-.125,-front,2*w,.25,.134,oak)
  f.box(right,1.73,-front,w,3.46,.125,lime)
  f.obstacle(right,-front,w,.125)
  for(const k of sides){
    f.box(left+k*(w/2-.042),1.163,-front,.108,2.326,.162,oak)
    f.box(left+k*(w/2-.043),1.143,-front+.09,.134,2.286,.039,edge)
    panel(face(f,right+k*.303,-front+.079),{width:.603,height:1.165,colour:oak})
  }
  f.box(left,2.794,-front,w,1.134,.119,lime)
  f.box(left,2.263,-front+.018,w+.135,.116,.178,oak)
  f.box(right,1.182,-front+.094,w,.066,.115,dark)
  const lamp=face(f,centre,-back+.061)
  lamp.box(0,mid+1.98,.132,.105,.081,.312,dark)
  gasLantern(face(lamp,0,.268,pi/4),{y:mid+2.202,h:.389,r:.163,base:.121,tint:'#ffe2ad'})
  // The newel dies under the attic return. Fill in the sides of
  // the well, stopping the partitions at the inclined soffit.
  const hall=placed(f,0,0,0,top)
  const u=upper,a=u.count*u.rise,x=(u.foot+u.end)/2,b=(u.turn+u.back)/2
  const width=u.end-u.foot
  for(const X of [foot,spine,end]){
    const limit=X===spine?turn:back
    const height=a+(u.foot-X)*u.rise/u.returnGoing-.045
    hall.box(X,height/2,-(limit+front)/2,.115,height,limit-front,red)
    for(const [j,v] of [[front,u.turn],[u.back,limit]]){
      if(v>j)hall.box(X,(4+height)/2,-(j+v)/2,.115,4-height,v-j,red)
    }
  }
  hall.box(left,2,-front,w,4,.121,lime)
  hall.box(centre,2,-back+.03,2*w,4,.06,red)
  hall.box(right,3.22,-front,w,1.56,.124,red)
  for(const k of sides)hall.box(right+k*.55,1.22,-front,.139,2.44,.162,oak)
  hall.box(right,2.44,-front,1.32,.135,.174,oak)
  hall.box(x,a-.098,-b,width,.133,width,oak)
  for(let j=0;j<8;j++)hall.box(x,a-.019,-u.turn-(j+.5)*width/8,width,.038,width/8-.002,edge)
  flight(face(hall,x,-u.front,pi/2),u.count,0,width,u.rise,u.going)
  flight(face(hall,u.foot,-b,pi),18,a,width,u.rise,u.returnGoing)
  hall.box(x,2,-4.465,width,4,.87,lime)
  hall.box((u.foot+u.head)/2,4.021,-u.turn,u.foot-u.head,.244,.119,oak)
  hall.box((u.foot+u.head)/2,4.021,-u.back,u.foot-u.head,.244,.119,oak)
  hall.box(u.head,4.021,-b,.119,.244,width,oak)
}
