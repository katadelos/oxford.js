import {Color} from 'three'
import {run,face,stack,gradedSill,groundLevel,pediment,pi,oak,iron,sides,trim,slate} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {rangeRoof} from '../../architecture/hipped.js'
import {crossGable} from '../../architecture/gable.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {mouldings} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {ashlar,rubble,stoneRoof,darkRoof,green,wash} from './burfordStone.js'

const dress=material('ashlar',trim),paint=material('paint','#e1dac7')
export const fabric=c=>material(c===ashlar?'ashlar':c===wash?'render':'rubble',c)
export function plot(id,ends,depth,eaves,rise,tint,options={}){
  const f=Array.isArray(ends)?run(...ends):ends
  const {hip=false,cover=stoneRoof,roofBuilder,...spec}=options
  const site={id:'burford/'+id,period:1913,source:'OS 25-inch SP2412, SP2512, SP2511',
    inferred:'Plot divisions, joinery, outbuildings and rear elevations',depth,eaves,
    wall:fabric(tint),roof:rangeRoof(rise,cover,hip,spec.cornice),...spec}
  return streetRange(site,f,roofBuilder)
}

// Level stone sill on the high jamb. Give the low jamb its own footing,
// including on the return into a yard, which can be well below the road.
export function entry(f,id,x,width=1,height=2.02,colour=oak,kind='boarded',rise=.098){
  const sill=gradedSill(f,x,width,rise,.19),paired=width>1.51
  f.door({id,x,width,height,sill,paint:colour,kind,paired})
  const base=Math.min(groundLevel(f,x-width/2),groundLevel(f,x+width/2))-.18
  f.box(x,(base+sill)/2,.109,width+.24,sill-base,.41,dress)
  return sill+height
}
export function light(f,id,x,y,width,height,lights=2,bars=0,kind='square',options={}){
  f.opening({id,x,y,width,height,lights,bars,kind,rows:kind==='sash'?4:kind==='casement'?3:Math.round(height/.31),
    trim:kind==='sash'||kind==='casement'?paint:dress,sill:dress,...options})
}
// A rebated stone head over a boarded leaf. The shoulders close the
// rectangular cut, leaving the actual bevel to cast the shadow.
export function archHead(f,x,top,w,rise,pointed=false){
  const draw=mouldings(f,380),line=archPath(x,top-rise,w/2,rise,pointed)
  const trace=stoneTrace(draw)
  const apex=(line.length-1)/2
  for(const k of sides){
    const half=k<0?line.slice(0,apex+1):line.slice(apex)
    const outline=[...half,[x+k*w/2,top]]
    trace.plane(edge,.032,outline)
    trace.bevel(shadow,outline,.032,outline,-.038)
  }
  section(line,[[0,.011],[0,.094],[.052,.114],[.071,.072],[.136,.071],[.136,-.018]],(...p)=>draw(edge,...p))
}
export function label(f,x,y,w){
  f.box(x,y,.076,w,.107,.27,dress)
  for(const k of sides)f.box(x+k*(w-.108)/2,y-.104,.076,.108,.202,.27,dress)
}

// The same stepped stone plate carries the gallery ellipses and the
// complex pierced orders in the chapel. All holes end behind the arris.
const edge=new Color(trim),shadow=new Color('#af997b'),glass=new Color('#718387')
export function pierced(f,id,x,y,w,h,holes,lights=1){
  f.opening({id,x,y,width:w,height:h,kind:'square',lights,bars:0,sill:false},()=>{
    const g=face(f,x,0),trace=stoneTrace(mouldings(g,800)),glaze=stoneTrace(glassFaces(g,800))
    const outer=[[-w/2,y-h/2],[-w/2,y+h/2],[w/2,y+h/2],[w/2,y-h/2]]
    trace.plane(edge,.026,outer,holes)
    trace.bevel(edge,outer,.026,outer,-.16)
    for(const hole of holes){
      const rebate=insetContour(hole,.028)
      trace.bevel(edge,hole,.026,rebate,-.026)
      trace.bevel(shadow,rebate,-.026,rebate,-.136)
      glaze.plane(glass,-.129,rebate)
    }
  })
}
export function oval(f,id,x,y,w,h,n=24){
  const hole=Array.from({length:n},(_,i)=>{
    const t=(2*i+1)*pi/n
    return [Math.cos(t)*(w/2-.12),y+Math.sin(t)*(h/2-.12)]
  })
  pierced(f,id,x,y,w,h,[hole])
  f.box(x,y,-.088,.032,h-.24,.032,iron)
  f.box(x,y,-.088,w-.24,.032,.032,iron)
}

// Shed and cottage schedules, read from the road. Gate leaves need the
// width left by the neighbouring jambs. Stable lofts have no crossbars.
function frontage(id,f,d,h,r,ground,c,style,upper,colour=green){
  const attic=style.includes('attic'),shed=!upper.length,stone=c===ashlar
  const cover=style.includes('slate')?slate:c===rubble?darkRoof:stoneRoof
  const roofBuilder=attic?()=>{
    const n=Math.max(1,Math.round(f.w/5.9)),openings=[],pitch=2*r/d
    for(let j=0;j<n;j++){
      const x=f.w*((j+.5)/n-.5),z=-.36
      openings.push(dormer(f,{x,z,y:h-z*pitch,pitch,opening:Math.min(f.w/n-.64,1.57),
        lift:1.08,rise:.68,colour:new Color(c),headRise:0}))
    }
    roofPlanes(f,{wings:[{width:f.w+.12,depth:d,z:-d/2,y:h,rise:r}],openings,colour:cover})
  }:undefined
  const {front,rear}=plot(id,f,d,h,r,c,{cover,roofBuilder,...(attic?{gableEnds:sides}:{})})
  for(const side of [front,rear]){
    side.course({y:.14,height:.31,depth:.12,material:fabric(c===wash?rubble:c)})
    side.box(0,h-.102,.158,f.w,.112,.108,iron)
  }
  const bay=f.w/ground.length,doors=[]
  for(const [i,k] of [...ground].entries()){
    const x=(i+.5)*bay-f.w/2,key='ground-'+(i+1)
    if(k==='g'){
      const w=Math.min(bay-.41,3.18),sill=gradedSill(front,x,w,.042,.19)
      const height=Math.min(h-(shed?.38:2.09)-sill,2.85)
      const head=entry(front,key,x,w,height,oak,'boarded',.042)
      for(const y of [head-.33,head-height+.31])front.box(x,y,.018,w,.071,.048,iron)
      front.box(x,head+.113,.04,w+.35,.188,.24,oak)
    }else if(k==='p'||k==='d'){
      const w=Math.min(bay-.53,k==='p'?1.31:1.03)
      const head=entry(front,key,x,w,k==='p'?2.37:2.06,colour,stone||k==='p'?'panelled':'boarded')
      if(k==='p')pediment(front,x,head+.18,2.11,.46)
      else front.box(x,head+.123,.04,w+.46,.174,.225,stone?dress:oak)
      doors.push(x)
    }else{
      const mullion=k==='m',sash=k==='s',width=Math.min(bay-.49,mullion?2.07:sash?1.27:1.36)
      const H=sash?1.69:mullion?1.28:1.14
      const Y=Math.min(h-H/2-(shed?.29:1.94),Math.max(sash?1.52:1.41,gradedSill(front,x,width,.438)+H/2))
      light(front,key,x,Y,width,H,mullion||sash?3:2,mullion?1:0,sash?'sash':mullion?'square':'casement')
      if(mullion)label(front,x,Y+H/2+.115,width+.39)
      else if(!sash)front.box(x,Y+H/2+.098,.025,width+.36,.14,.187,oak)
      if(!shed){
        const level=Math.max(1.36,gradedSill(rear,-x,width,.978))
        light(rear,'service-'+i,-x,Math.min(level,h-2.409),Math.min(width,1.21),1.05,2,0,'casement')
      }
    }
  }
  for(const [i,x] of doors.entries())entry(rear,'yard-'+i,-x,.94,1.96)
  for(const [i,k] of [...upper].entries()){
    const bay=f.w/upper.length,x=(i+.5)*bay-f.w/2,sash=k==='s',mullion=k==='m'
    const w=Math.min(bay-.45,mullion?1.89:sash?1.26:1.17),y=h-(sash?1.27:1.05)
    light(front,'upper-'+i,x,y,w,sash?1.61:1.17,sash||mullion?3:2,0,sash?'sash':mullion?'square':'casement')
    light(rear,'chamber-'+i,-x,h-1.03,Math.min(w,1.13),1.11,2,0,'casement')
    if(style.includes('gable')){
      const g=crossGable(front,'attic-'+i,{x,width:bay,eaves:h,rise:2.26,depth:d/2,wall:fabric(c),cover})
      light(g,'light',0,h+.64,.92,.76,2,0,'casement')
    }
  }
  if(style.includes('single')){
    const g=crossGable(front,'attic',{x:0,width:f.w,eaves:h,rise:Math.min(3.17,f.w*.57),depth:d/2,wall:fabric(c),cover})
    light(g,'light',0,h+.95,1.44,1.13)
  }
  if(style.includes('parapet'))f.box(0,h+.24,0,f.w,.57,.37,dress)
  if(!shed){
    stack(f,-f.w/2+.69,h+r-.32,-d/2,stone?3:2,c===wash?'#985c45':rubble)
    if(doors.length>1||f.w>12)stack(f,f.w/2-.67,h+r-.46,-d/2,2,rubble)
    f.cyl(-f.w/2+.17,h/2,.152,.056,.056,h,iron,7)
  }
}

// Plot breaks retain the surveyed northings even for the shallow bends
// in Lawrence Lane. A separate run places each house on its own level.
export function row(id,a,b,A,B,plots){
  const x=z=>a+(z-b)*(A-a)/(B-b)
  let u=b
  for(const [i,[v,...spec]] of plots.entries()){
    frontage(id+'/'+(i+1),run(-x(u),-u,-x(v),-v),...spec)
    u=v
  }
}
