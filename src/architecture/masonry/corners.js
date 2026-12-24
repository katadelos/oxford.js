import {Color} from 'three'
import {loft,samples} from '../geometry/surfaces.js'
import {mouldings} from '../nearby.js'
import {stoneTrace} from '../stoneTrace.js'
import {compoundPier} from './compoundPier.js'

// A single quoin extends along both returns, between two pairs of
// parallel planes. A square corner can retain an instanced ashlar box.
export function cornerBlock({before,turn},{width,depth=width,projection=0,y,height,colour}){
  const {face,to}=before
  if(!(width>0&&depth>0&&height>0))throw Error('Invalid corner block')
  if(Math.abs(turn-Math.PI/2)<1e-7){
    face.box(to+projection-width/2,y,projection-depth/2,width,height,depth,colour)
    return
  }
  const c=Math.cos(turn),s=Math.sin(turn)
  const p=(u,v)=>[to+(u-c*v)/s,v]
  const a=projection,b=a-width,d=a-depth
  compoundPier(face,{colour,plan:[p(b,a),p(a,a),p(a,d),p(b,d)],
    stages:[{y:y-height/2},{y:y+height/2}]})
}

// A radial buttress is drawn in section along the shared bisector.
// The cheek moulding follows the same ramp on both exposed sides.
export function cornerConsole({frame},{ramp,base,back,toe,width,colour,edge,range=640}){
  if(!(width>0&&ramp.length>1&&back<ramp[0][0]&&toe[0]>ramp.at(-1)[0]&&toe[1]>base))
    throw Error('Invalid corner console')
  const trace=stoneTrace(mouldings(frame,range)),paint=new Color(colour)
  const path=[[back,base],[back,ramp[0][1]],...ramp,toe,[toe[0],base]],r=width/2
  trace.bevel(paint,path,r,path,-r)
  for(const k of [-1,1]){
    trace.plane(paint,k*r,path)
    if(!edge)continue
    const {inset:[dx,dy],projection}=edge,trim=new Color(edge.colour)
    const strip=[...ramp,...ramp.map(([x,y])=>[x-dx,y-dy]).reverse()]
    const z=k*(r+projection)
    trace.bevel(trim,strip,k*r,strip,z)
    trace.plane(trim,z,strip)
  }
}

// Carry a curved hood around adjoining faces. Height is evaluated on a
// common normalised span, while each projected station is independently
// trimmed to its actual mitres. No exposed end caps inside the valley.
export function intersectingHoods(belt,{height,base,depth,section,stone,trim,steps=24,range=450}){
  if(belt.corners.length!==belt.members.length||!(depth>0&&steps>=2&&section.length>=3))
    throw Error('Expected closed hood perimeter')
  const paint=new Color(stone),dress=new Color(trim)
  for(const member of belt.members){
    const {face}=member
    const draw=mouldings(face,640),trace=stoneTrace(draw)
    function station(t,d,z){
      const y=height(t,d,z)
      if(!Number.isFinite(y))throw Error('Invalid hood ordinate')
      return [member.at(t,z),y,z]
    }
    const outline=z=>[[member.at(0,z),base],...samples(steps,t=>station(t,0,z).slice(0,2)),[member.at(1,z),base]]
    const front=outline(0),back=outline(-depth)
    trace.plane(paint,0,front)
    // Only the bed and curved soffit span the wall thickness. The
    // two end planes are shared with the next hood and remain open.
    for(let i=1;i<=steps;i++)
      draw(paint,[...front[i],0],[...front[i+1],0],[...back[i+1],-depth],[...back[i],-depth])
    draw(paint,[...front.at(-1),0],[...front[0],0],[...back[0],-depth],[...back.at(-1),-depth])
    trace.plane(paint,-depth,back)
    loft(face,dress,samples(steps,t=>section.map(([d,z])=>station(t,d,z))),{smooth:false,range})
  }
}
