import {material} from '../../architecture/materials.js'
import {throughRange} from '../../architecture/passage.js'
import {streetRange,projection} from '../../architecture/stoneRange.js'
import {hip} from '../../architecture/hipped.js'
import {run,face,pitch,gradedSill,stack,pi,sides,oak,brick,trim} from '../../architecture/range.js'
import {caseMould,ledge} from './witneyDressings.js'
import {path} from '../../landscape/cover.js'

export const stone=material('rubble','#c1b092'),ash=material('ashlar','#cebd9f')
export const wash=material('render','#e0d7bf'),lime=material('render','#ece4cf')
export const ochre=material('render','#cbb48e'),tile='#827565',green='#28473c',wood='#50352a'

export function plot(id,ends,depth,eaves,rise,wall,cover,source){
  return {id:'witney-market/'+id,period:'March 1905',source:'OS SP3509N'+(source?', '+source:''),
    inferred:'EA SP35NE heights adjusted to the OS. Rear lights, paint and unsigned shops interpreted.',
    from:ends.slice(0,2),to:ends.slice(2),depth,eaves,wall,roof:{rise,cover}}
}
export function light(f,id,x,y,width=1.27,height=1.68,lights=2,rows=4,kind='sash'){
  f.opening({id,x,y,width,height,kind,lights,rows})
}
export function entry(f,id,x,width=1.09,height=2.19,paint=green,fanlight='square',kind='panelled'){
  const fanHeight=fanlight==='round'?width*.5:fanlight==='festoon'?.61:fanlight?.37:0
  f.door({id,x,width,height,sill:gradedSill(f,x,width,.106),paint,fanHeight,fanlight,kind,paired:width>1.41})
}
export function dormer(f,x,h,n=2,hipped=false,cover=tile){
  const w=.48*n+.657,d=2.36,top=h+1.72,p=face(f,x,-.54)
  const front=projection(f,'dormer-'+x,p,{base:h+.21,top,width:w,depth:d,wall:ash})
  light(front,'pair',0,h+.998,w-.28,1.172,n,3,'casement')
  if(hipped)hip(face(p,0,-d/2),w,d,top,.54,cover)
  else pitch(face(p,0,-d/2,pi/2),0,top,0,d+.18,w+.105,.57,cover,ash)
}
export function bay(f,x,w,tint=wood,square=false,columns=1,rows=2){
  const projection=square?.46:.65
  f.bay({id:'bay-'+x,x,width:w,frontWidth:square?w:w-.96,projection,
    base:-.31,top:2.89,y:1.725,height:1.981,lights:w>2.66?3:2,columns,rows,
    surround:tint,trim:'#dfd8c7',courses:[.63,2.89]})
  f.obstacle(x,projection/2,w-(square?0:.38),projection)
  ledge(f,2.914,square?w:w-.94,x,projection,false,tint)
}

// A lintelled crossing cuts both faces. Ground bays are set out on
// the same axis as the upper windows, including from the yard side.
export function crossing(spec,x,width,height=3.07){
  const s=run(...spec.from,...spec.to),{depth:d,eaves:h,wall,roof}=spec
  const {ends:[a,b]}=throughRange(s,spec,{id:'carriage',x,width,height,lintel:oak})
  pitch(s,0,h,-d/2,s.w,d,roof.rise,roof.cover,wall)
  for(let z=-.19;z>-d;z-=1.61)s.box(x,height-.067,z,width+.09,.151,.225,oak)
  for(const k of sides){
    s.box(x+k*(width/2+.047),height/2,.05,.176,height,.24,oak)
    s.box(x+k*width/2,.34,.124,.23,.74,.33,ash)
  }
  path([s.survey(x,2.7),s.survey(x,-d-1)],width-.29)
  function lower(u,rear=false){
    const k=u<x?-1:1,f=(rear?b:a).flanks[k]
    return [f,(u-k*(s.w-f.w)/2)*(rear?-1:1)]
  }
  return {front:a.upper,rear:b.upper,lower}
}

// High Street between the photographed plots. The survey gives the
// breaks and covered ways. Uses and fenestration beyond Taunt's
// field of view are provisional.
export function highPlot(id,ends,d,h,r,bays,wall,cover,attics=[],axes){
  const spec=plot(id,ends,d,h,r,wall,cover,'POX0118738 (1903), POX0560956 (c.1903)')
  const w=Math.hypot(ends[2]-ends[0],ends[3]-ends[1]),step=w/bays.length
  const centres=axes??Array.from(bays,(_,i)=>(i+.5)*step-w/2)
  const gate=bays.indexOf('g'),three=h>7.5
  const {front:f,rear,lower}=gate<0?streetRange(spec):crossing(spec,centres[gate],Math.min(3.55,step-.64),2.98)
  let yardDoor=true
  for(const [i,x] of centres.entries()){
    const c=bays[i],width=Math.min(1.39,step*.52)
    const a=i?(centres[i-1]+x)/2:-w/2,b=i+1<bays.length?(centres[i+1]+x)/2:w/2
    const y=three?4.71:h-1.23,H=h<5.67?1.42:1.63
    if(three){
      light(f,'attic-'+i,x,h-1.12,width,1.34,2,3)
      light(rear,'top-'+i,-x,h-1.12,1.08,1.22,2,2,'casement')
    }
    light(f,'sash-'+i,x,y,width,H,wall===stone?3:2)
    if(wall===ash)caseMould(f,x,y-H/2,width,y+H/2)
    else f.box(x,y+H/2+.091,.048,width+.284,.156,.174,wall===stone?oak:trim)
    light(rear,'room-'+i,-x,three?4.48:h-1.18,1.11,1.31,2,2,'casement')
    if(c==='g')continue
    const [floor,u]=lower?lower(x):[f,x],tint=wall===wash?wood:green
    if(c==='d')entry(floor,'entry-'+i,u,1.09,2.14,tint,wall===ash?'round':'square')
    if(c==='s')light(floor,'lower-'+i,u,1.64,width+.087,1.75,3)
    if(c==='b')bay(floor,u,Math.min(3.33,b-a-.49),tint)
    if(c==='w'){
      if(!lower&&h>5.87)floor.shop({id:'shop-'+i,x:(a+b)/2,width:b-a-.39,entry:i?-1:1,tint,return:'splay'})
      else light(floor,'display-'+i,u,1.588,Math.min(2.61,b-a-.7),1.93,3,2,'fixed')
    }
    const [yard,v]=lower?lower(x,true):[rear,-x]
    if(yardDoor)entry(yard,'yard-door',v,1,2.1,oak,null,'boarded')
    else light(yard,'kitchen-'+i,v,1.46,1.17,1.21,2,2,'casement')
    yardDoor=false
  }
  if(three)ledge(f,3.73)
  for(const u of attics)dormer(f,u*w,h,2,false,cover)
  stack(f,-w/2+.79,h+r-.427,-d/2,3,brick)
  if(w>13.2)stack(f,w/2-.79,h+r-.427,-d/2,2,stone)
}
