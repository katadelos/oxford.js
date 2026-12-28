import * as T from 'three'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {panels,facingDepth} from '../../core/facade.js'
import {run,sides,gradedSill,groundLevel,stack,iron} from '../../architecture/range.js'
import {patch} from '../../architecture/nearby.js'
import {roofPatch,covering} from '../../architecture/roofs/cover.js'
import {path,oval,clay,parcel} from '../../landscape/cover.js'

export const rubble=material('rubble','#b7a78d'),dress=material('ashlar','#caba9f')
export const washed=material('render','#d7cfb8'),red=material('brick','#9c5f48')
export const stoneSlates='#807969',straw='#99825e',boards='#644a35',paint='#38463d'
const pale=material('paint','#e1d9bc')
const sheet='NLS OS 25-inch, Standlake inset SP3803–4003, plots and bearings'

// The skirt comes down between the lights at the Golden Balls.
// Lift only the outer thatch, fading into the unbroken plane above.
function thatch(eyes){
  return (f,{width,depth,eaves,rise})=>{
    const draw=roofPatch(f,straw),half=depth/2,top=eaves+rise
    const colour=new T.Color(straw),edge=new T.Color('#816b4b')
    for(const k of sides){
      const xs=[-width/2-.21,width/2+.21]
      // The bundled ends are beaten to a curve over each light. Keep
      // the cut line slightly proud of the compressed coat behind it.
      const sheaves=Math.ceil((width+.42)/.142)
      for(let j=1;j<sheaves;j++)xs.push((j/sheaves-.5)*(width+.42))
      if(k>0)for(const [x,w] of eyes)for(const j of sides)for(const r of [0,.08,.16,.28,.41,.5,.61])
        xs.push(x+j*(w/2+r))
      xs.sort((a,b)=>a-b)
      const ring=(t,h=0)=>xs.map(x=>{
        let lift=0
        if(k>0)for(const [u,w] of eyes)lift=Math.max(lift,Math.min(1,1-(Math.max(0,Math.abs(x-u)-w/2)/.59)**1.35))
        const tail=t/(half+.39),bundle=Math.sin(17*x)+.6*Math.sin(6.17*x)
        const swell=.042*Math.sin(Math.PI*tail)+.016*tail*bundle
        return [x,top+.17-rise*t/half+h+lift*.55*tail**3+swell,-half+k*(t+.018*tail**4*bundle)]
      })
      const skirt=half+.39
      draw(colour,[ring(0),ring(half*.41),ring(half*.69),ring(half*.93),ring(skirt)])
      draw(edge,[ring(skirt),ring(skirt+.036,-.081),ring(skirt+.041,-.176),
        ring(skirt+.018,-.304),ring(skirt-.051,-.385),ring(half-.12,-.41)])
      for(const x of [0,xs.length-1])draw(edge,[[ring(0)[x],ring(skirt)[x]],[ring(0,-.38)[x],ring(skirt,-.41)[x]]])
      for(const t of [.35,.63,.94])draw(edge,[ring(half*t,.038),ring(half*t+.036,.039)])
      f.box(0,top-.09,-half+k*.34,width+.49,.21,1.17,covering('#af9772'),0,0,k*Math.atan2(rise,half))
    }
  }
}

// Cut growth separately from the floor. Grade the bedding just above
// the walking surface without shifting the openings on the stone shell.
export function paving(f,x,z,w,d,colour){
  const n=Math.ceil(w/1.4),m=Math.ceil(d/1.4)
  const corners=[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]
  parcel(corners.map(p=>f.survey(...p)),{height:0,priority:24,colour})
  patch(f,185)(new T.Color(colour),Array.from({length:m+1},(_,j)=>
    Array.from({length:n+1},(_,i)=>{
      const u=x+w*i/n,v=z+d*(1-j/m)
      return [u,groundLevel(f,u,v)+.046,v]
    })))
}

// Public rooms retain the footprint but only the piers obstruct passage.
// Copy each cut through the inner lime coat including the entry jambs.
export function range(id,ends,depth,eaves,rise,wall=rubble,cover=stoneSlates,options={}){
  const f=run(...ends),{source=sheet,inferred='Heights, joinery, partitions and covering',
    room,eyes=[],gables=sides}=options
  const {front,rear,ends:returns,model}=streetRange({id,period:1910,
    source,inferred,outline:options.outline?.map(p=>f.survey(...p)),depth,eaves,wall,roof:{rise,cover},gableEnds:gables,
    workroom:room&&{level:f.datum,ceiling:room.top}},f,cover===straw?thatch(eyes):options.roof)
  if(room){
    const {x=0,width=1.16,top}=room
    const base=gradedSill(f,x,width,.055)
    for(const plane of [front,rear,...Object.values(returns)]){
      const cut=plane.cut,holes=[]
      plane.cut=(u,y,w,h)=>{
        const low=y-h/2,high=y+h/2
        if(low<top)holes.push({left:u-w/2,right:u+w/2,bottom:low,head:Math.min(high,top)})
        return cut(u,y,w,h)
      }
      plane.beforeBatch(()=>panels(plane.w,-.65,top,holes,(u,y,w,h)=>
        plane.box(u,y,-facingDepth-.107,w,h,.214,'#d2c6ac')))
    }
    for(const k of sides){
      const w=f.w/2-width/2-k*x
      f.obstacle(k*(f.w-w)/2,-.18,w,.37)
      f.obstacle(k*(f.w/2-.18),-depth/2,.37,depth)
    }
    f.obstacle(0,.18-depth,f.w,.37)
    paving(f,.145-f.w/2,.145-depth,f.w-.29,depth-.145,room.open?'#a08461':'#8d806a')
    f.box(0,top,-depth/2,f.w-.31,.11,depth-.31,'#ccc1a4')
    const beams=Math.ceil(f.w/2.47)
    for(let i=1;i<beams;i++)f.box(f.w*(i/beams-.5),top-.13,-depth/2,.167,.21,depth-.58,boards)
    if(room.open){
      front.aperture({x,width,base,top:base+room.open,part:'cart-entry'})
      f.box(x,base+room.open+.11,.01,width+.64,.22,.4,boards)
    }else front.door({id:'entrance',x,width,height:room.height??2.11,sill:base,
      kind:'boarded',walkThrough:'left',paint:room.paint??paint})
    path([f.survey(x,.04),f.survey(x,room.apron??2.6)],width+.48)
  }
  if(cover!==straw)for(const side of [front,rear]){
    side.box(0,eaves-.186,.136,f.w+.14,.105,.127,iron)
    const x=f.w/2-.225
    side.cyl(x,(eaves-.25)/2,.084,.048,.048,eaves-.19,iron,7)
    side.cyl(x,eaves-.27,.108,.106,.054,.187,iron,8)
  }
  return Object.assign(f,{front,rear,ends:returns,model,depth,eaves})
}

export function light(f,id,x,y,width=1.22,height=1.08,lights=2,kind='casement',trim=pale){
  f.opening({id,x,y,width,height,lights,kind,rows:kind==='sash'?4:3,trim,sill:dress})
  f.box(x,y+height/2+.083,.017,width+.32,.153,.146,kind==='square'?dress:boards)
}

export function stool(f,x,z,w,d,h=.43){
  f.box(x,h,z,w,.082,d,boards)
  for(const k of sides)f.box(x+k*(w/2-.14),h/2,z,.1,h,d-.09,'#53412f')
  f.obstacle(x,z,w,d)
}

export function taproom(f,x){
  const d=f.depth,w=f.w
  f.box(0,.49,.48-d,w-.76,1,.16,boards)
  f.box(0,1.54,.53-d,w-.85,.09,.29,boards)
  f.box(0,.52,1.56-d,w-.98,1.1,.49,'#655039')
  f.box(0,1.11,1.56-d,w-.91,.109,.65,'#8a6442')
  f.obstacle(0,1.56-d,w-.91,.62)
  for(const k of sides){
    const u=k*(w/2-.68)
    stool(f,u,-d*.41,.49,d*.46)
    stool(f,u-k*1.02,-d*.42,.92,1.38,.76)
    for(let i=0;i<3;i++){
      const a=x+k*(1.34+i*.22)
      f.cyl(a,1.714,.62-d,.063,.063,.251,paint,8)
      f.cyl(a,1.89,.62-d,.026,.054,.113,paint,8)
    }
  }
}

// OS blocks often enclose a pair under one ridge. The two kitchen sides
// face their own yards. Bay divisions on unphotographed cottages are estimates.
export function cottage(id,ends,d,h,r,wall=rubble,n=1,cover=stoneSlates){
  const w=Math.hypot(ends[2]-ends[0],ends[3]-ends[1]),unit=w/n
  const sash=wall===red||wall===washed,low=cover===straw&&h<4.35
  const bays=unit>9.2?3:2,step=unit/bays,eyes=[]
  if(low)for(let i=0;i<n;i++)eyes.push([-w/2+i*unit+step*(i%2?bays-.5:.5),1.12])
  const f=range(id,ends,d,h,r,wall,cover,{eyes})
  for(let i=0;i<n;i++){
    const center=unit*(i+.5)-w/2,door=bays===3?1:1-i%2
    for(let j=0;j<bays;j++){
      const x=center+step*(j+.5-bays/2),name=i+'-'+j
      if(j===door){
        f.front.door({id:'door-'+i,x,width:.948,height:2.02,kind:sash?'panelled':'boarded',
          paint:sash?'#483326':paint,sill:gradedSill(f,x,.948)})
        f.rear.door({id:'yard-'+i,x:-x,width:.89,height:1.95,kind:'boarded',paint:boards,sill:gradedSill(f.rear,-x,.89)})
        path([f.survey(x,0),f.survey(x,2.72)],1.12)
        oval(...f.survey(x,-d-1.26),1.45,1.31,0,clay)
      }else{
        light(f.front,'ground-'+name,x,1.39,Math.min(step*.57,sash?1.23:1.48),sash?1.38:1.06,sash?2:3,sash?'sash':'casement')
        light(f.rear,'scullery-'+name,-x,1.41,1.05,.93)
      }
      if(!low&&h>4.06||low&&j===(i%2?bays-1:0))
        light(f.front,'chamber-'+name,x,h-(low?.65:1),low?1.12:1.14,low?.75:1.05,2,sash?'sash':'casement')
      if(h>4.26&&j!==door)light(f.rear,'loft-'+name,-x,h-1.11,1,.93)
    }
    if(n===1||i%2===0)stack(f,n===1?-w/2+.71:center+unit/2-.54,h+r-.52,-d/2,2,red)
  }
  if(n===1&&w>9)stack(f,w/2-.78,h+r-.57,-d/2,2,red)
  if(h<4.26&&w>6)light(f.ends[1],'gable',0,h+.33,1,.88)
  return f
}

export function shed(id,ends,d,h=3.21,r=d*.38,cover=stoneSlates){
  const f=range(id,ends,d,h,r,rubble,cover)
  const n=Math.ceil(f.w/8.9)
  for(let i=0;i<n;i++){
    const bay=f.w/n,x=(i+.5)*bay-f.w/2,w=Math.min(bay*.57,2.79)
    f.front.door({id:'cart-'+i,x,width:w,height:h-.42,sill:.045,kind:'boarded',paired:true,paint:boards})
    f.box(x,h-.238,.019,w+.4,.196,.23,boards)
    for(const k of sides)for(const y of [.42,h-.81])
      f.box(x+k*w*.33,y,.013,w*.31,.062,.069,iron)
    if(bay>5.7)light(f.rear,'vent-'+i,-x,h-.97,.42,.68,1,'fixed')
    path([f.survey(x,.14),f.survey(x,2.92)],w,clay)
  }
  return f
}

// Common principal rafters sit on the posts. The stone gables and
// rear wall take the ends of the purlins.
export function carts(id,ends,d,h){
  const w=Math.hypot(ends[2]-ends[0],ends[3]-ends[1])
  const f=range(id,ends,d,h,d*.41,rubble,stoneSlates,{room:{width:w-.9,open:h-.48,top:h-.13}})
  const bays=Math.ceil(w/4.28)
  for(let j=1;j<bays;j++){
    const x=w*(j/bays-.5)
    f.box(x,h*.5,-.15,.21,h,.21,boards)
    f.box(x,.11,-.15,.42,.53,.4,dress)
    f.obstacle(x,-.15,.42,.4)
    for(const k of sides)f.beam(x,h-1.22,-.15,x+k*.94,h-.36,-.15,.137,boards)
  }
  return f
}
