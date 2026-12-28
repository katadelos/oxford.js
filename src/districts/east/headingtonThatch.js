import {face,pi,sides} from '../../architecture/range.js'
import {facade,facingDepth} from '../../core/facade.js'
import {casements} from '../../core/sash.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {ridgeCap,roofPatch} from '../../architecture/roofs/cover.js'
import {stackBearing} from '../../architecture/roofs/chimney.js'

const reed=material('slate','#8f795b'),butt=material('slate','#a08961')
const chalk=material('render','#ded4bd'),frame=material('wood','#796348')
const pane=material('glass','#394349')

// POX0058372, cottages by St Andrew's, 1937. Local construction
// analogy only. Turn the same coat over each light, with the last
// sheaf returning beneath it. Opening heights, coat and roll inferred.
export function thatchedRange(f,d,h,r,wall,brows,base){
  const w=f.w,half=d/2,fall=r/half,t=.312*Math.hypot(1,fall)
  const rear=face(f,0,-d,pi)
  f.box(0,(h+base)/2,-half,w,h-base,d-2*facingDepth,wall)
  for(const g of [f,rear])g.cut=facade(g,w,h,base,wall)
  f.block(0,-half,w,d)
  for(const k of sides)f.gable(k*(w/2-.086),h,-half,.182,r,d,wall)
  stackBearing(f,0,h+r+t,-half,w,d,fall)
  const cover=roofPatch(f,reed),edge=roofPatch(f,butt)
  const over=.318
  const xs=new Set([-w/2-.221,w/2+.221,-w/2,w/2])
  for(const x of brows)for(const k of sides)for(const u of [0,.264,.475,.588,.714,.846,.967,1.062,1.166,1.256]){
    if(Math.abs(x+k*u)<w/2)xs.add(x+k*u)
  }
  const lift=x=>{
    let height=0
    for(const u of brows){
      const dx=Math.abs(x-u)
      if(dx<1.256)height=Math.max(height,dx<=.475?.717+.088*(1-(dx/.475)**2):
        .3585*(1+Math.cos(pi*(dx-.475)/.781)))
    }
    return height
  }
  const stations=[...xs].sort((a,b)=>a-b)
  const arc=mouldings(f,1600)
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i],u=lift(a),v=lift(b)
    if(!u&&!v)continue
    const y=brows.some(x=>Math.abs((a+b)/2-x)<.475)?h+.526:h
    // Below the high point the same aperture crosses the wall plate.
    for(const z of [0,-.16])arc(chalk,[a,y,z],[b,y,z],[b,h+v,z],[a,h+u,z])
  }
  for(const x of brows){
    f.cut(x,h-.102,.95,.204)
    casements(f.box,x,h+.161,0,.95,.73,pane,frame,frame,2,2,1,-.116)
    f.box(x,h+.568,-.041,1.163,.097,.221,frame)
    for(const k of sides)f.box(x+k*.511,h+.264,-.061,.078,.528,.199,frame)
  }

  for(const k of sides){
    const row=k===1?stations:[-w/2-.221,w/2+.221]
    // Follow the lift back into the roof. The final two courses and
    // the ridge stay straight even on closely spaced cottage rows.
    const surface=(x,z)=>{
      const q=Math.min(1,Math.max(0,z/(half*.853)))
      return h+fall*z+(k===1?lift(x)*(1-3*q*q+2*q*q*q):0)
    }
    const runs=k===1&&brows.length?[-over,0,...[.12,.24,.36,.49,.62,.74,.853,1].map(t=>t*half)]:[-over,0,half]
    const line=(z,y)=>row.map(x=>[x,surface(x,z)+y,-half+k*(half-z)])
    cover(reed,runs.map(z=>line(z,t)))
    edge(butt,[line(-over,t),line(-over-.043,t*.39),line(-over+.017,.017),line(0,-.026)])
    for(const x of [row[0],row.at(-1)]){
      edge(butt,[0,t].map(y=>runs.map(z=>[x,surface(x,z)+y,-half+k*(half-z)])))
    }
  }
  ridgeCap(f,0,h+r+t,-half,w+.502,fall,reed)
  return rear
}
