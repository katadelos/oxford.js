import {millStorey,millTop} from '../survey/millLayout.js'
import {stairPlan,stairSide,stairCentre,front,flight,half} from '../survey/millStairs.js'
import {sides} from './range.js'
import {retain} from '../core/placement.js'
import {material} from './materials.js'

const timber='#70583e',floorboards=['#987e5e','#92785a','#997f61'].map(c=>material('wood',c))
const edge=material('wood','#b89a71'),rail='#423b33'

export function millStairs(f,room){
  const {width:w,depth:d,levels}=room,sign=stairSide(room),centre=stairCentre(room)
  const {steps,tread,turn,back}=stairPlan(room)
  const mid=centre-sign*flight/2,outer=centre+sign*flight/2
  const left=centre-flight,right=centre+flight
  const joists=retain(f,'mill-joists')
  function deck(a,b,z,Z,y){
    // Seat the ends halfway into the 400 mm wall. Running the boards
    // to the survey outline exposes their end grain on the outer face.
    a=Math.max(a,.2-w/2)
    b=Math.min(b,w/2-.2)
    z=Math.max(z,.2)
    Z=Math.min(Z,d-.2)
    // Inferred 9-inch boards on the existing bearers. Stop each run at
    // the trimmed stair opening with the bearing and deck level intact.
    const count=Math.ceil((b-a)/.229),pitch=(b-a)/count
    for(let i=0;i<count;i++){
      // Stagger the short ends, always sharing a joist underneath.
      let start=z,seat=z+.35+1.25*(2+i%3)
      for(let j=0;start<Z;j++,seat+=5){
        const end=seat<Z-1.25?seat:Z
        f.box(a+pitch*(i+.5),y-.079,-(start+end)/2,pitch-.002,.158,end-start-.003,
          floorboards[(i+Math.floor(i/5)+2*j)%floorboards.length])
        start=end
      }
    }
    for(let p=z+.35;p<Z-.08;p+=1.25)joists.box((a+b)/2,y-.234,-p,b-a,.157,.103,timber)
  }
  function guard(x,z,X,Z,y,Y){
    for(const h of [.53,.98])f.beam(x,y+h,-z,X,Y+h,-Z,.077,rail)
    const n=Math.ceil(Math.hypot(X-x,Z-z)/.94)
    for(let i=0;i<=n;i++){
      const t=i/n
      f.box(x+t*(X-x),y+t*(Y-y)+.48,-z-t*(Z-z),.078,1.08,.078,rail)
    }
  }
  for(let n=0;n<levels-1;n++){
    const base=n*millStorey,top=base+millStorey
    deck(-w/2,left,0,d,top)
    deck(right,w/2,0,d,top)
    deck(left,right,0,front,top)
    deck(left,right,back,d,top)
    deck(left,right,turn,back,base+half)
    guard(left,back,right,back,top,top)
    for(const x of [left,right]){
      guard(x,front,x,back,top,top)
      f.box(x,base+millStorey/2,-turn,.126,millStorey,.126,timber)
    }
    for(const k of sides){
      const x=k<0?outer:mid
      for(let j=0;j<steps;j++){
        const z=-front-(j+.5)*tread
        const h=base+half+k*half*(1-(j+(k<0?1:0))/steps)
        f.box(x,h-.041,z,flight,.082,tread+.015,edge)
        f.box(x,h-.102,z-k*tread*.41,flight,.19,.041,timber)
      }
      const y=k<0?base:top
      for(const u of sides)f.beam(x+u*.572,y-.16,-front,x+u*.572,base+half-.16,-turn,.145,timber)
      guard(centre+k*sign*-.04,front,centre+k*sign*-.04,turn,y,base+half)
    }
    if(n===0)guard(mid-flight/2,front,mid+flight/2,front,base,base)
    if(n===levels-2)guard(outer-flight/2,front,outer+flight/2,front,top,top)
  }
  // Top ceiling immediately below the eaves.
  deck(-w/2,w/2,0,d,millTop(room))
}
