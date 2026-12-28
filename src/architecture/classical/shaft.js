// The survey is [height fraction, radius / foot radius], or a trace
// in metres [y, radius]. Shape-preserving cubic tangents keep the swell
// at the measured maximum. A section ends at its 'to' fraction.
import {reliefColour} from '../materials.js'
import {profiles} from '../../core/inspection.js'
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
  const h=top-bottom,c=reliefColour(colour,'ashlar'),draw=patch(f)
  if(!(h>0&&r>0&&engaged>=0&&engaged<1&&ratio>0))throw Error('Invalid shaft dimensions')
  const data=trace?.map(([y,d])=>[(y-bottom)/h,d/r])??profile
  const radius=data?survey(data):t=>1+(ratio-1)*t+entasis*Math.sin(Math.PI*t)
  const knots=data?data.slice(1).flatMap(([u],i)=>samples(4,t=>data[i][0]+t*(u-data[i][0]),true)):
    samples(entasis?5:1,t=>t,true)
  if(!(Array.isArray(drums)||Number.isInteger(drums)&&drums>0))throw Error('Invalid shaft drums')
  const colours=drumColours.map(t=>reliefColour(t,'ashlar'))
  const joints=Array.isArray(drums)?drums:samples(drums,t=>t,true).slice(1)
  if(joint<0||joint>=r*Math.min(1,ratio)||
    joints.some((t,i)=>!(t>(joints[i-1]??0)+joint/h&&t<1-joint/h)))throw Error('Invalid shaft drum beds')
  if(sections.at(-1)?.to!==1)throw Error('Shaft sections must reach the neck')
  const arc=Math.PI*(1-engaged)
  const n=Math.min(mobile?24:40,Math.max(8,arcSteps(r,tau,mobile?.005:.002)))
  const unique=values=>values.sort((a,b)=>a-b).filter((t,i,a)=>!i||t-a[i-1]>1e-7)
  const plans=[]
  let start=0,square=Number((sections[0].shape??(pilaster?'square':'round'))==='square')
  for(const section of sections){
    const {to,shape=pilaster?'square':'round',flutes:count=flutes,cable:fill=cable,reeded:raised=reeded,
      stops=[.34,.68,1]}=section
    const end=Number(shape==='square'),round=!(square||end)
    // Steps span one hollow, or the visible arc when the stone is plain.
    const plain=round?n:square&&end?8:Math.ceil(n/8)*8
    const steps=section.steps??(count?(mobile?4:6):plain)
    if(!(to>start&&to<=1&&fill>=0&&fill<1&&Number.isInteger(count)&&(count===0||count>=3)&&
      Number.isInteger(steps)&&steps>=(count?2:3)&&fillet>=0&&fillet<1&&['square','round'].includes(shape)))
      throw Error('Invalid shaft section')
    if(!Array.isArray(stops)||stops.at(-1)!==1||stops.some((v,i)=>!(v>(stops[i-1]??0)))||
      section.levels!==undefined&&(!Array.isArray(section.levels)||
        section.levels.some((t,i)=>!(t>(section.levels[i-1]??start)&&t<to))))throw Error('Invalid shaft levels')
    // Explicit levels replace interpolation samples, never survey points.
    const span=to-start,levels=[...(section.levels??knots)]
    if(data&&section.levels)for(const [u] of data)levels.push(u)
    let stop
    if(count){
      // A measured tool cut can stay constant along a taper. Both
      // dimensions are in metres, with stops sampled up to full depth.
      const height=span*h
      stop=(section.stopLength??Math.min(.15*height,Math.PI*r*(1-fillet)/count))/height
      if(!(stop>0&&stop<=.5))throw Error('Invalid shaft flute stop')
      for(const v of stops){
        levels.push(start+span*stop*v,to-span*stop*v)
        if(fill)levels.push(start+span*(fill+stop*v))
      }
      if(fill)levels.push(start+span*fill)
    }
    for(const t of joints)levels.push(t-joint/h,t,t+joint/h)
    const inside=unique(levels.filter(t=>t>start+1e-7&&t<to-1e-7))
    const rows=[start,...inside,to].map(t=>{
      const v=(t-start)/span
      const d=r*radius(t)-(joints.includes(t)?joint:0),cut=section.cutDepth??d*fluteDepth
      if(count&&!(cut>=0&&cut<d))throw Error('Invalid shaft flute depth')
      return {t,y:bottom+t*h,d,v,cut,squareness:square+(end-square)*v}
    })
    const strips=[]
    profiles?.radial(f,0,0,rows.map(({y,d})=>[y,d]))
    function strip(a,b,steps,hollow){
      const lo=Math.max(-arc,a),hi=Math.min(arc,b)
      if(hi-lo<1e-12)return
      const angles=samples(steps,u=>u===1?hi:lo+(hi-lo)*u)
      if(round)strips.push({a,b,hollow,angles})
      else{
        for(let i=-3;i<=3;i+=2){
          const theta=i*tau/8
          if(theta>lo+1e-7&&theta<hi-1e-7)angles.push(theta)
        }
        const facets=unique(angles)
        for(let i=1;i<facets.length;i++)strips.push({a,b,hollow,angles:[facets[i-1],facets[i]]})
      }
    }
    if(count){
      const pitch=tau/count
      for(let i=-Math.ceil(count/2);i<Math.ceil(count/2);i++){
        const a=pitch*i,b=pitch*(i+1),edge=b-pitch*fillet
        strip(a,edge,steps,true)
        strip(edge,b,1,false)
      }
    }else strip(-arc,arc,steps,false)

    // A stopped flute dies on the plain bed. Preserve its two arrises
    // there, but let the plain plan set the curve between them. Only
    // this one ring must agree, even when two flute counts meet.
    const plan={strips,rows,stop,fill,raised,count,wrap:round&&!count&&!engaged}
    const previous=plans.at(-1)
    if(previous){
      const bed=[...previous.strips,...strips].flatMap(({angles,hollow})=>
        hollow&&!(previous.count&&count)?[angles[0],angles.at(-1)]:angles)
      previous.head=plan.foot=unique(bed)
    }
    plans.push(plan)
    square=end
    start=to
  }
  for(const {strips,rows,stop,fill,raised,foot,head,wrap} of plans){
    for(const {a,b,angles,hollow} of strips){
      function bed(points){
        const lo=angles[0],hi=angles.at(-1)
        return [lo,...points.filter(q=>q>lo+1e-7&&q<hi-1e-7),hi]
      }
      const stations=Array(rows.length).fill(angles)
      if(foot)stations[0]=bed(foot)
      if(head)stations[rows.length-1]=bed(head)
      const grid=rows.map(({y,d,v,cut,squareness},i)=>{
        const points=wrap?stations[i].slice(0,-1):stations[i]
        return points.map(angle=>{
          const s=Math.abs(angle)===Math.PI?0:Math.sin(angle),c=Math.cos(angle)
          const plan=1+squareness*(1/Math.max(Math.abs(s),Math.abs(c))-1)
          const relief=hollow?cut*flute(2*(angle-a)/(b-a)-1,v,stop,fill,raised):0
          const k=d*plan+relief
          return [k*s,y,k*c]
        })
      })
      // Split at the joint beds so the bevels catch a separate highlight.
      let low=0
      for(let j=1;j<rows.length;j++){
        if(j<rows.length-1&&!joints.includes(rows[j].t))continue
        const drum=joints.filter(t=>t<=rows[low].t).length
        draw(colours[drum]??c,grid.slice(low,j+1),{wrap,stations:foot||head?stations.slice(low,j+1):undefined})
        low=j
      }
    }
  }
  // Applied carving follows the uncut taper, before flutes and joints.
  return t=>r*radius(t)
}
