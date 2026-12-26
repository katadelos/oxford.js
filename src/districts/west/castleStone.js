import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {face,run,pi,sides,gradedSill} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {retain} from '../../core/placement.js'
import {facade} from '../../core/facade.js'
import {mouldings} from '../../architecture/nearby.js'
import {section} from '../../architecture/profiles.js'

export const stone=material('rubble','#a99e89'),dress=material('ashlar','#cabb9f'),
  pale=material('ashlar','#d9c9ad'),iron='#302e2b',lead='#555554',oak='#534331'
const shadow=material('render','#302d29'),glass=material('glass','#293336')
const surround=new Color(dress.tint)

// The plan has unusually deep plain reveals. Share the wall section between
// the police cells, the radial cells and the much taller workroom lights.
export function skin(model,id,plane,width,base,top,wall=stone,thickness=.36){
  plane.cut=facade(plane,width,top,base,wall,thickness)
  return model.elevation(id,plane,{width,base,top,wall})
}

export function range(id,from,to,depth,h,rise,source,inferred,{wall=stone,base=-2,hip,frame,pass=0}={}){
  const s=frame??run(...from,...to),w=s.w
  const model=building(s,{id:'oxford-castle/'+id,width:w,depth,eaves:h,base,wall,
    period:'c.1907',source,inferred,roof:{rise,cover:lead}})
  const front=skin(model,'front',s,w,base,h,wall)
  const rear=skin(model,'rear',face(s,0,-depth,pi),w,base,h,wall)
  const [left,right]=sides.map(k=>skin(model,k>0?'right':'left',face(s,k*w/2,-depth/2,k*pi/2),depth-.72,base,h,wall))
  // Leave the throat and the gate pockets free. The shadow plane at the
  // back of a light is a further 24 cm in from the inner arris.
  const wing=w/2-pass
  for(const k of sides){
    const x=k*(pass+wing/2)
    s.box(x-k*.265,(h+base)/2,-depth/2,wing-.67,h-base,depth-1.2,shadow)
    s.block(x,-depth/2,wing,depth)
  }
  s.box(0,h-.11,-depth/2,w-.58,.22,depth-.58,lead)
  if(rise){
    roofPlanes(s,{wings:[{width:w+.2,depth:depth+.26,y:h,z:-depth/2,rise,
      hip:hip??Math.min(depth*.42,w*.37)}],colour:'#53565b',thickness:.09})
    for(const f of [front,rear,left,right])
      f.box(0,h-.13,0,f.w+(f===front||f===rear?.23:.94),.19,.28,dress)
  }
  return {model,s,w,depth,h,front,rear,left,right}
}

// Two ranges meeting at the inside arris leave a triangular return.
// The existing end walls form its two party walls. Carry the face and
// the lead deck all the way across the wedge, with a shared bearing.
export function elbow(id,a,b,corner,h,source,inferred){
  const s=run(...a,...b),w=s.w
  const dx=corner[0]-(a[0]+b[0])/2,dz=corner[1]-(a[1]+b[1])/2
  const x=dx*Math.cos(s.yaw)-dz*Math.sin(s.yaw),depth=-dx*Math.sin(s.yaw)-dz*Math.cos(s.yaw)
  const model=building(s,{id:'oxford-castle/'+id,width:w,depth,base:-2,eaves:h,wall:stone,
    period:'c.1907',source,inferred,outline:[a,b,corner]})
  const f=skin(model,'return',s,w,-2,h)
  s.footprintPolygon([[-w/2,0],[w/2,0],[x,-depth]])
  s.obstacle(0,-.22,w,.44)
  mouldings(s,1600)(new Color(lead),[-w/2,h-.061,0],[w/2,h-.061,0],[x,h-.061,-depth])
  f.box(0,h-.022,-.061,w+.19,.237,.45,dress)
  return f
}

export function hood(f,x,y,w,drop=.28){
  const quad=mouldings(f),l=x-w/2,r=x+w/2
  section([[l,y-drop],[l,y],[r,y],[r,y-drop]],
    [[-.06,0],[-.06,.145],[-.036,.145],[-.009,.195],[.05,.195],[.095,0]],
    (...p)=>quad(surround,...p))
}

export function bars(f,x,y,w,h,n,rails=1,z=-.08){
  f=retain(f,'prison-bars',185)
  for(let i=1;i<=n;i++)f.box(x+w*(i/(n+1)-.5),y,z,.034,h+.05,.041,iron)
  for(let i=1;i<=rails;i++)f.box(x,y+h*(i/(rails+1)-.5),z+.011,w+.055,.047,.048,iron)
}

export function grille(f,id,x,y,w,h,n,rails=1,recess=.312){
  f.opening({id,x,y,kind:'square',width:w,height:h,lights:1,bars:n,rows:rails+1},()=>{
    f.box(x,y,-recess,w+.014,h+.014,.047,glass)
    for(const k of sides){
      f.box(x+k*(w/2+.071),y,-.11,.142,h,.29,dress)
      f.box(x,y+k*(h/2+.085),-.109,w+.34,.17,.32,dress)
    }
    bars(f,x,y,w,h,n,rails)
  })
}

export function sash(f,id,x,y,w=1.13,h=1.72,guard=false){
  f.opening({id,x,y,width:w,height:h,kind:'sash',lights:3,rows:4,trim:material('paint','#d1c9af')})
  f.box(x,y+h/2+.093,-.051,w+.36,.185,.18,dress)
  if(guard)bars(f,x,y,w,h,6,2,.048)
}

export function loop(f,id,x,y,h=1.02){
  const t=.116,w=.56
  f.part(id,{kind:'loop',x,y,width:w,height:h})
  f.aperture({x,width:t,base:y-h/2,top:y+h/2})
  for(const k of sides)f.aperture({x:x+k*(w+t)/4,width:(w-t)/2,base:y+.06,top:y+.06+t})
  f.box(x,y,-.41,w+.06,h+.05,.05,'#221f1b')
}

export function threshold(f,x,width,extra=.06){
  const start=gradedSill(f,x,width,.042,.45),sill=start+extra
  const steps=Math.max(1,Math.ceil(extra/.17))
  for(let i=0;i<steps;i++){
    const top=sill-i*extra/steps
    f.box(x,(top+start-.54)/2,.15+.316*i,width+.47,top-start+.54,.33,dress)
  }
  return sill
}

export function entry(f,id,x,width=1.17,height=2.17,kind='boarded',extra=.06){
  const sill=threshold(f,x,width,extra)
  f.door({id,x,width,height,kind,sill,paired:width>1.55,trim:dress,paint:oak})
  f.box(x,sill+height+.13,-.044,width+.42,.243,.23,pale)
}
