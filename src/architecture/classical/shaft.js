// The survey is [height fraction, radius / foot radius], or a trace
// in metres [y, radius]. Shape-preserving cubic tangents keep the swell
// at the measured maximum. A section ends at its 'to' fraction.
import {Color} from 'three'
import {mobile} from '../../core/device.js'
import {samples,arcSteps} from '../geometry/surfaces.js'
import {patch} from '../nearby.js'

const tau=2*Math.PI
function survey(rows){
  if(rows.length<2||rows[0][0]!==0||rows.at(-1)[0]!==1||
    rows.some(([u,d],i)=>!(d>0)||i&&!(u>rows[i-1][0])))throw Error('Invalid shaft survey')
  const slope=rows.slice(1).map(([x,y],i)=>(y-rows[i][1])/(x-rows[i][0]))
  const tangent=rows.map((_,i)=>{
    if(!i||i===slope.length)return slope[i?i-1:0]
    const a=slope[i-1],b=slope[i]
    return a*b>0?2*a*b/(a+b):0
  })
  return u=>{
    const i=rows.findIndex(([x])=>x>=u)
    if(i<=0)return rows[i===0?0:rows.length-1][1]
    const [x,a]=rows[i-1],[y,b]=rows[i],t=(u-x)/(y-x)
    return a+(b-a)*t*t*(3-2*t)+(y-x)*t*(1-t)*((1-t)*tangent[i-1]-t*tangent[i])
  }
}

// At a rounded flute stop the available half-width is the chord of
// the spherical end. A cable rolls convexly out of the same hollow.
export function flute(u,t,stop,cable,reeded){
  const v=Math.max(0,1-Math.min(t,1-t)/stop)
  const hollow=Math.sqrt(Math.max(0,1-u*u-v*v))
  if(reeded)return hollow
  if(!cable||t>cable+stop)return -hollow
  const k=Math.max(0,(t-cable)/stop)
  return 1.82*Math.sqrt(Math.max(0,hollow*hollow-k*k))-hollow
}

export function shaft(f,{bottom,top,radius:r,ratio=.82,entasis=.028,flutes=0,
    fillet=.15,fluteDepth=.046,trace,profile,colour='#c8b491',engaged=0,pilaster=false,
    cable=0,reeded=false,sections=[{to:1}],drums=1,joint=.006,drumColours=[]}){
  const h=top-bottom,c=new Color(colour.tint??colour),draw=patch(f)
  if(!(h>0&&r>0&&engaged>=0&&engaged<1&&ratio>0))throw Error('Invalid shaft dimensions')
  const data=trace?.map(([y,d])=>[(y-bottom)/h,d/r])??profile
  const radius=data?survey(data):t=>1+(ratio-1)*t+entasis*Math.sin(Math.PI*t)
  const knots=data?data.slice(1).flatMap(([u],i)=>samples(4,t=>data[i][0]+t*(u-data[i][0]),true)):
    samples(entasis?5:1,t=>t,true)
  if(!(Array.isArray(drums)||Number.isInteger(drums)&&drums>0))throw Error('Invalid shaft drums')
  const colours=drumColours.map(t=>new Color(t.tint??t))
  const joints=Array.isArray(drums)?drums:samples(drums,t=>t,true).slice(1)
  if(joint<0||joint>=r*Math.min(1,ratio)||
    joints.some((t,i)=>!(t>(joints[i-1]??0)+joint/h&&t<1-joint/h)))throw Error('Invalid shaft drum beds')
  if(sections.at(-1)?.to!==1)throw Error('Shaft sections must reach the neck')
  const arc=Math.PI*(1-engaged)
  const n=Math.min(mobile?24:40,Math.max(8,arcSteps(r,tau,mobile?.005:.002)))
  // Every section shares the same plan knots, including the square
  // arrises and the ends of the lands, so no chord crosses an adjacent
  // ring where a plain drum changes to a fluted one.
  const shared=[]
  if(sections.length>1){
    shared.push(...samples(Math.ceil(n/8)*8,t=>(2*t-1)*arc))
    for(const section of sections){
      const count=section.flutes??flutes
      if(!Number.isInteger(count))throw Error('Invalid flute count')
      for(let i=-Math.ceil(count/2);i<Math.ceil(count/2);i++)
        shared.push(...samples(mobile?4:6,u=>tau*(i+(1-fillet)*u)/count))
    }
    for(let i=-3;i<=3;i+=2)shared.push(i*tau/8)
  }
  let start=0,square=Number((sections[0].shape??(pilaster?'square':'round'))==='square')
  for(const section of sections){
    const {to,shape=pilaster?'square':'round',flutes:count=flutes,cable:fill=cable,reeded:raised=reeded}=section
    if(!(to>start&&fill>=0&&fill<1&&Number.isInteger(count)&&(count===0||count>=3)&&
      fillet>=0&&fillet<1&&['square','round'].includes(shape)))throw Error('Invalid shaft section')
    const end=Number(shape==='square'),round=!(square||end)
    const span=to-start,stop=Math.min(.15,Math.PI*r*(1-fillet)/(count*h*span))
    const pitch=tau/count
    const levels=[...knots,start,to]
    if(count){
      for(const v of [.34,.68,1]){
        levels.push(start+span*stop*v,to-span*stop*v)
        if(fill)levels.push(start+span*(fill+stop*v))
      }
      if(fill)levels.push(start+span*fill)
    }
    for(const t of joints)levels.push(t-joint/h,t,t+joint/h)
    const rows=levels.filter(t=>t>=start&&t<=to).sort((a,b)=>a-b).filter((t,i,a)=>!i||t-a[i-1]>1e-7)
      .map(t=>({t,y:bottom+t*h,d:r*radius(t)-(joints.includes(t)?joint:0),v:(t-start)/span}))
    function strip(a,b,steps,hollow){
      const lo=Math.max(-arc,a),hi=Math.min(arc,b)
      if(!(hi>lo))return
      const angles=shared.length?[lo,hi]:samples(steps,u=>lo+(hi-lo)*u)
      for(const q of shared)if(q>lo+1e-7&&q<hi-1e-7&&!angles.some(t=>Math.abs(q-t)<1e-7))angles.push(q)
      if(!round)for(let i=-3;i<=3;i+=2){
        const theta=i*tau/8
        if(theta>lo+1e-6&&theta<hi-1e-6&&!angles.some(q=>Math.abs(theta-q)<1e-6))angles.push(theta)
      }
      angles.sort((x,y)=>x-y)
      const grid=rows.map(({y,d,v})=>angles.map(angle=>{
        const s=Math.sin(angle),c=Math.cos(angle)
        const plan=1+(square+(end-square)*v)*(1/Math.max(Math.abs(s),Math.abs(c))-1)
        const relief=hollow?fluteDepth*flute(2*(angle-a)/(b-a)-1,v,stop,fill,raised):0
        const k=d*(plan+relief)
        return [k*s,y,k*c]
      }))
      // Split at the joint beds so the bevels catch a separate highlight.
      const wrap=round&&!count&&!engaged
      let low=0
      for(let j=1;j<rows.length;j++){
        if(j<rows.length-1&&!joints.includes(rows[j].t))continue
        const drum=joints.filter(t=>t<=rows[low].t).length
        const colour=colours[drum]??c,stone=grid.slice(low,j+1)
        if(round)draw(colour,wrap?stone.map(row=>row.slice(0,-1)):stone,{wrap})
        else for(let i=1;i<angles.length;i++)draw(colour,stone.map(row=>[row[i-1],row[i]]))
        low=j
      }
    }
    if(count)for(let i=-Math.ceil(count/2);i<Math.ceil(count/2);i++){
      const a=pitch*i,b=pitch*(i+1),edge=b-pitch*fillet
      strip(a,edge,mobile?4:6,true)
      strip(edge,b,1,false)
    }
    else strip(-arc,arc,round?n:8,false)
    square=end
    start=to
  }
}
