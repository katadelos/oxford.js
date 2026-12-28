import {retain} from '../../core/placement.js'
import {stockSection} from '../geometry/stock.js'
import {material} from '../materials.js'

// POX0117058 (Witney, 1898), POX0027702 (James Street, 1908).
// A narrow dark edge below the slates, sockets proud of the fall pipe.
// Half round section, stop ends and spacing of the irons are inferred.
const iron=material('iron','#41413c')
const channel=stockSection('cast-gutter',[
  [-.5,.5],[-.5,.09],[-.434,-.18],[-.27,-.414],[0,-.5],[.27,-.414],
  [.434,-.18],[.5,.09],[.5,.5],[.414,.5],[.414,.09],[.35,-.136],
  [.219,-.316],[0,-.39],[-.219,-.316],[-.35,-.136],[-.414,.09],[-.414,.5]
])(iron)
const strap=stockSection('gutter-iron',[
  [-.5,.5],[-.5,.26],[-.25,.26],[-.17,-.21],[-.026,-.438],[.142,-.5],
  [.341,-.414],[.48,-.142],[.5,.28],[.403,.28],[.393,-.108],
  [.31,-.33],[.142,-.398],[.002,-.32],[-.112,-.124],[-.172,.5]
])(iron)

// y is the lip. Set the first and last irons in from the stop ends.
export function eavesGutter(f,width,y,z=.162,x=0){
  const rack=retain(f,'gutter')
  rack.box(x,y-.054,z,width,.108,.146,channel)
  const n=Math.max(1,Math.ceil((width-.26)/.93))
  for(let i=0;i<=n;i++){
    const u=x+Math.max(0,width-.26)*(i/n-.5)
    rack.box(u,y-.066,z-.035,.033,.114,.233,strap)
  }
  for(const k of [-1,1])rack.box(x+k*(width/2-.007),y-.047,z,.014,.097,.132,iron)
}

// The swan neck meets the bottom of the channel. The shoe discharges
// just above the paving. Use the local yard level for the lower end.
export function fallPipe(f,x,lip,ground,z=.162,wall=.104){
  const p=retain(f,'fall-pipe'),head=lip-.341,foot=ground+.173
  if(head<=foot)return
  p.cyl(x,lip-.111,z,.072,.051,.082,iron,10)
  p.beam(x,lip-.135,z,x,head-.015,wall,.083,iron)
  p.cyl(x,(head+foot)/2,wall,.044,.044,head-foot,iron,10)
  const n=Math.ceil((head-foot)/1.84)
  for(let i=0;i<=n;i++){
    const y=foot+(head-foot)*i/n
    p.cyl(x,y,wall,.056,.053,.072,iron,10)
    p.box(x,y,wall-.067,.131,.034,.134,iron)
  }
  p.beam(x,foot,wall,x,foot-.104,wall+.114,.089,iron)
}
