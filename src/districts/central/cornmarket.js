// Common fittings for the measured Cornmarket frontages. Keep the plot,
// street returns and projecting windows on one sill datum.
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pi,oak,trim} from '../../architecture/range.js'
import {facade,facingDepth} from '../../core/facade.js'

// Shared origin at the party wall between the Star & Garter and Buol's.
export const buolCorner=[295.04,193.89]

export function elevation(model,id,plane,options){
  const f=model.elevation(id,plane,options)
  let n=0
  f.model=model
  f.key=kind=>kind+'-'+(++n)
  return f
}

// Dormers, turret facets and gables have a solid backing rather than
// a rectangular storey. Cut the opening through its applied surround.
export function cased(model,id,plane,options,lining=trim){
  const f=elevation(model,id,face(plane,0,facingDepth),options)
  f.cut=(x,y,w,h)=>{
    const frame=face(f,x,0)
    return facade(frame,w+.14,y+h/2+.07,y-h/2-.07,lining)(0,y,w,h)
  }
  return f
}

// Side returns have their own perforated wall, meeting the long faces at
// the arris. Carved gables above the cornice belong to the individual site.
export function range(s,{ends=[],rear=true,base=-1.04,...spec}){
  const {eaves:h,depth:d,wall}=spec,w=s.w
  const model=building(s,{...spec,width:w,base})
  const left=ends.includes(-1)?facingDepth:0,right=ends.includes(1)?facingDepth:0
  s.box((left-right)/2,(h+base)/2,-d/2,w-left-right,h-base,d-2*facingDepth,wall)
  s.block(0,-d/2,w,d)
  const f=elevation(model,'front',s,{skin:true})
  const back=elevation(model,'rear',face(s,0,-d,pi),{skin:true})
  if(rear){
    const n=Math.max(1,Math.floor(w/2.84))
    for(let i=0;i<n;i++)for(let y=h-1.68;y>1;y-=3.08)
      sash(back,w*((i+.5)/n-.5),y,1.06,1.53,2)
  }
  for(const k of ends){
    const name=k<0?'left':'right'
    f[name]=elevation(model,name,face(s,k*w/2,-d/2,k*pi/2),{width:d,skin:true})
  }
  return f
}

export function opening(f,x,y,width,height,lights=3,bars=1,tint=trim,kind='square'){
  f.opening({id:f.key('window'),x,y,width,height,kind,lights,bars,
    rows:Math.max(2,Math.round(height/.38)),trim:tint})
}
export function sash(f,x,y,width,height,lights=3,rows=4){
  f.opening({id:f.key('sash'),kind:'sash',x,y,width,height,lights,rows})
}
export function door(f,x,width=1.23,h=2.64,paint=oak){
  const fanHeight=h>2.55?Math.min(.54,h-2.25):0
  f.door({id:f.key('door'),x,width,height:h-.1-fanHeight,sill:.1,paint,trim,
    paired:width>1.35,kind:'panelled',fanlight:fanHeight?'square':null,fanHeight})
}

export function block(s,id,eaves,depth,tint,source,options={}){
  const {role='ashlar',...details}=options
  return range(s,{id,period:1911,eaves,depth,wall:material(role,tint),
    source:'Oxford History, Cornmarket '+source+'. OS 25-inch city plate.',
    inferred:'Paint, display stock and rear fenestration. Roof levels approximate where the fabric has changed.',
    ...details})
}
