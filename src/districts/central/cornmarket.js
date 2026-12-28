// Common fittings for the measured Cornmarket frontages. Keep the plot,
// street returns and projecting windows on one sill datum.
import {building} from '../../architecture/building.js'
import {returnWall} from '../../architecture/stoneRange.js'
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
export function range(s,{ends=[],rear=true,base=-1.04,frontDepth=facingDepth,endDepth,vestibule,...spec}){
  const {eaves:h,depth:d,wall}=spec,w=s.w
  const model=building(s,{...spec,width:w,base})
  // A display can run into the thickness of the wall. Give the corner
  // to the long street face and stop the side case at its inner cheek.
  const end=k=>ends.includes(k)?endDepth?.[k]??facingDepth:0
  const left=end(-1),right=end(1),span=d-frontDepth-facingDepth
  if(!(span>0&&w>left+right&&frontDepth>0))throw Error(spec.id+': check Cornmarket wall depths')
  if(vestibule){
    // Recess the lobby through the street leaf and the ground-floor
    // core. Above it the rooms still occupy the full depth of the house.
    const {x,width,depth,top}=vestibule,a=x-width/2,b=x+width/2
    if(!(width>0&&a>left-w/2&&b<w/2-right&&depth>frontDepth&&depth<d-facingDepth&&top>0&&top<h))
      throw Error(spec.id+': check vestibule bounds')
    s.footprint(0,-d/2,w,d)
    const solid=(l,r,from,to,low,high)=>s.box((l+r)/2,(low+high)/2,-(from+to)/2,r-l,high-low,to-from,wall)
    solid(left-w/2,w/2-right,depth,d-facingDepth,base,h)
    solid(a,b,frontDepth,depth,top,h)
    for(const [l,r,m,n] of [[left-w/2,a,-w/2,a],[b,w/2-right,b,w/2]]){
      solid(l,r,frontDepth,depth,base,h)
      s.obstacle((m+n)/2,-depth/2,n-m,depth)
    }
    s.obstacle(0,-(depth+d)/2,w,d-depth)
  }else{
    s.box((left-right)/2,(h+base)/2,-frontDepth-span/2,w-left-right,h-base,span,wall)
    s.block(0,-d/2,w,d)
  }
  const front={...s}
  front.cut=facade(front,w,h,base,wall,frontDepth)
  const f=elevation(model,'front',front)
  f.facing={depth:frontDepth,left:0,right:0}
  const back=elevation(model,'rear',face(s,0,-d,pi),{skin:true})
  f.rear=back
  if(rear){
    const n=Math.max(1,Math.floor(w/2.84))
    for(let i=0;i<n;i++)for(let y=h-1.68;y>1;y-=3.08)
      sash(back,w*((i+.5)/n-.5),y,1.06,1.53,2)
  }
  for(const k of ends){
    const name=k<0?'left':'right'
    const plane=face(s,k*w/2,-d/2,k*pi/2)
    const facing={depth:end(k),left:k>0?frontDepth:facingDepth,right:k>0?facingDepth:frontDepth}
    returnWall(plane,{width:d,base,eaves:h,wall},facing)
    f[name]=elevation(model,name,plane,{width:d})
    f[name].facing=facing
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
