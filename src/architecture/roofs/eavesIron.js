import {retain} from '../../core/placement.js'
import {arcSteps} from '../geometry/curves.js'
import {stockSection,stockLoft} from '../geometry/stock.js'
import {material} from '../materials.js'

// POX0117058 (Witney, 1898), POX0027702 (James Street, 1908).
// A narrow dark edge below the slates, sockets proud of the fall pipe.
// Half round section, stop ends and spacing of the irons are inferred.
const iron=material('iron','#41413c')
const half=(r,h)=>Array.from({length:17},(_,i)=>{
  const a=i*Math.PI/16
  return [-r*Math.cos(a),.09-h*Math.sin(a)]
})
const pan=half(.5,.59)
const channel=stockSection('cast-gutter',[
  [-.5,.5],...pan,[.5,.397],[.517,.42],[.519,.471],[.5,.5],
  [.442,.5],[.428,.466],[.443,.392],...half(.443,.514).reverse(),[-.443,.5]
])(iron)
const end=stockSection('gutter-stop',[[-.5,.5],...pan,[.5,.5]])(iron)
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
  for(const k of [-1,1])rack.box(x+k*(width/2-.006),y-.054,z,.012,.106,.144,end)
}

// A tubular casting. Each station carries the angle of the pipe axis
// from vertical. Return up the inside of the bore so the cut end has a
// real lip and an open mouth even when viewed just above ground level.
const n=arcSteps(.052,2*Math.PI,.0006)
function casting(id,stations){
  const ring=([y,z,a,r],inset)=>Array.from({length:n},(_,i)=>{
    const t=2*Math.PI*i/n,d=(r-inset)*Math.sin(t)
    return [(r-inset)*Math.cos(t),y+d*Math.sin(a),z+d*Math.cos(a)]
  })
  const rows=[...stations.map(p=>ring(p,0)),...stations.slice().reverse().map(p=>ring(p,.006))]
  const cols=[0,1,2].map(i=>rows.flat().map(p=>p[i]))
  const size=cols.map(c=>Math.max(...c)-Math.min(...c))
  const centre=cols.map(c=>(Math.min(...c)+Math.max(...c))/2)
  const shape=stockLoft(id,rows.map(row=>row.map(p=>p.map((v,i)=>(v-centre[i])/size[i]))),true)
  return (f,x,y,z,s,c)=>f.box(x+centre[0]*s,y+centre[1]*s,z+centre[2]*s,
    size[0]*s,size[1]*s,size[2]*s,shape(c))
}
const shoe=casting('pipe-shoe',[
  [.029,0,0,.049],[0,0,0,.046],[-.032,.004,.281,.045],[-.061,.017,.56,.044],
  [-.085,.038,.846,.044],[-.102,.066,1.173,.044],[-.118,.112,1.23,.044],
  [-.12,.117,1.23,.048],[-.123,.126,1.23,.048]
])
const necks=new Map()
function neck(offset){
  if(!necks.has(offset)){
    const stations=Array.from({length:9},(_,i)=>{
      const t=i/8
      return [.208*(1-t),offset*t*t*(3-2*t),Math.atan(6*offset*t*(1-t)/.208),.042]
    })
    necks.set(offset,casting('swan-neck/'+offset,stations))
  }
  return necks.get(offset)
}

// The ears bear against the wall. Project a fixing through each ear and
// keep the rolled bead distinct from the barrel of the socket.
export function pipeSocket(f,x,y,z,r,paint){
  f.cyl(x,y,z,r*1.21,r*1.14,r*1.51,paint,20)
  for(const k of [-1,1]){
    f.cyl(x,y+k*r*.727,z,r*1.277,r*1.277,r*.215,paint,20)
    const u=x+k*r*1.49
    f.box(u,y,z*.44,r*1.31,r*.81,z*.97,paint)
    f.cyl(u+k*.157*r,y,z*.925,r*.2,r*.245,r*.29,paint,6,0,Math.PI/2)
  }
}
export function pipeShoe(f,x,y,z,r,paint){
  const s=r/.044
  shoe(f,x,y,z,s,paint)
}

// The swan neck meets the bottom of the channel. Use the local yard
// level for the lower end. The shoe clears the paving at its lip.
export function fallPipe(f,x,lip,ground,z=.162,wall=.104){
  const p=retain(f,'fall-pipe'),head=lip-.341,foot=ground+.183
  if(head<=foot)return
  p.cyl(x,lip-.111,z,.072,.051,.082,iron,20)
  neck(wall-z)(p,x,head,z,1,iron)
  p.cyl(x,(head+foot)/2,wall,.044,.044,head-foot,iron,20)
  const joints=Math.ceil((head-foot)/1.84)
  for(let i=0;i<=joints;i++)pipeSocket(p,x,foot+(head-foot)*i/joints,wall,.044,iron)
  pipeShoe(p,x,foot,wall,.044,iron)
}
