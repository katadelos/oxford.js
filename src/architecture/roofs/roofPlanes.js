import {Color,Vector3} from 'three'
import {mouldings,patch} from '../nearby.js'
import {samples,sweep,loft} from '../geometry/surfaces.js'

const eps=1e-7
const stone=c=>c.isColor?c:new Color(c.tint??c)
const area=poly=>poly.reduce((s,[x,z],i)=>s+x*poly[(i+1)%poly.length][1]-z*poly[(i+1)%poly.length][0],0)

// Split a convex plan by a line, keeping the same crossing coordinates
// on either side. The plane difference is linear in x,z even at unequal pitch.
function split(poly,signed){
  const inside=[],outside=[]
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],u=signed(...a),v=signed(...b)
    if(u>=-eps)inside.push(a)
    if(u<=eps)outside.push(a)
    if(u*v<0&&Math.min(Math.abs(u),Math.abs(v))>eps){
      const p=a.map((value,k)=>value+(b[k]-value)*u/(u-v))
      inside.push(p);outside.push(p)
    }
  }
  return [inside,outside]
}

export function subtractPlan(poly,mask){
  const scraps=[],k=Math.sign(area(mask))
  if(!k)throw Error('Empty plan mask')
  for(let i=0;i<mask.length;i++){
    const [x,z]=mask[i],[u,v]=mask[(i+1)%mask.length]
    const [inside,outside]=split(poly,(a,b)=>k*((u-x)*(b-z)-(v-z)*(a-x)))
    if(Math.abs(area(inside))<eps)return {scraps:[...scraps,poly],overlap:[]}
    if(Math.abs(area(outside))>eps)scraps.push(outside)
    poly=inside
  }
  return {scraps,overlap:poly}
}

// A face is a convex list of surveyed [x,y,z] corners, including the
// actual ridge ends. For a rectangular wing the ridge can be off-centre.
export function roofWing({x=0,z=0,y=0,width,depth,rise,offset=0,hip=0,yaw=0}){
  const a=width/2,b=depth/2,s=Math.sin(yaw),c=Math.cos(yaw)
  if(!(a>0&&b>Math.abs(offset)&&hip>=0&&hip<=a))throw Error('Invalid roof wing')
  const point=(u,v,h=0)=>[x+c*u+s*v,y+h,z-s*u+c*v]
  const p=point(-a,-b),q=point(a,-b),r=point(a,b),t=point(-a,b)
  const l=point(-a+hip,offset,rise),h=point(a-hip,offset,rise)
  const ridge=hip===a?[l]:[l,h]
  return [[p,q,...ridge.slice().reverse()],[r,t,...ridge],...(hip?[[q,r,h],[t,p,l]]:[])]
}
function plane(points){
  const [a,b,c]=points.map(p=>new Vector3(...p))
  const n=b.sub(a).cross(c.sub(a)).normalize()
  if(Math.abs(n.y)<eps)throw Error('Vertical or collapsed roof face')
  const height=(x,z)=>a.y-((x-a.x)*n.x+(z-a.z)*n.z)/n.y
  if(points.some(([x,y,z])=>Math.abs(y-height(x,z))>.001))throw Error('Non-planar roof face')
  return {plan:points.map(([x,,z])=>[x,z]),height}
}

export function roofPlanes(f,{wings=[],faces=[],openings=[],colour='#686565',flashing='#858585',seams=true}){
  const planes=[...faces,...wings.flatMap(roofWing)].map(plane)
  const draw=mouldings(f,1600),c=stone(colour),joints=[]
  const panels=[]
  for(const [i,p] of planes.entries()){
    let parts=[p.plan]
    for(const mask of openings)parts=parts.flatMap(poly=>subtractPlan(poly,mask).scraps)
    for(const [j,q] of planes.entries()){
      if(i===j)continue
      const difference=(x,z)=>p.height(x,z)-q.height(x,z)
      parts=parts.flatMap(poly=>{
        const {scraps,overlap}=subtractPlan(poly,q.plan)
        if(!overlap.length)return [poly]
        const deltas=overlap.map(v=>difference(...v))
        if(Math.min(...deltas)>=-eps&&(i<j||Math.max(...deltas)>eps))return [poly]
        if(Math.max(...deltas)<=eps)return scraps
        const [upper]=split(overlap,difference)
        return [...scraps,upper]
      })
    }
    for(const poly of parts){
      if(Math.abs(area(poly))<eps)continue
      const points=poly.map(([x,z])=>[x,p.height(x,z),z])
      panels.push(points)
      for(let k=2;k<points.length;k++)draw(c,points[0],points[k-1],points[k])
      if(!seams)continue
      // Walk only the exposed edges. An edge shared by two slope planes
      // is a ridge, hip or valley. A clipped shadow edge is none of these.
      for(let k=0;k<points.length;k++){
        const a=points[k],b=points[(k+1)%points.length]
        const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2
        for(let j=i+1;j<planes.length;j++){
          const q=planes[j]
          if([a,b].some(([x,y,z])=>Math.abs(q.height(x,z)-y)>eps))continue
          const sign=Math.sign(area(q.plan))
          if(q.plan.some(([u,v],l)=>{
            const [U,V]=q.plan[(l+1)%q.plan.length]
            return sign*((U-u)*(z-v)-(V-v)*(x-u)) < -eps
          }))continue
          if(Math.hypot(a[0]-b[0],a[2]-b[2])<eps)continue
          const centre=poly.reduce(([u,v],[x,z])=>[u+x/poly.length,v+z/poly.length],[0,0])
          const valley=q.height(...centre)<p.height(...centre)
          const rail=[a,b].map(([x,y,z])=>[x,y+.026,z])
          sweep(f,stone(flashing),rail,valley?[[-.148,.151],[-.027,.002],[.027,.002],[.148,.151]]:
            [[-.11,-.065],[-.067,.031],[0,.067],[.067,.031],[.11,-.065]],{range:380})
          joints.push({a,b,valley})
          break
        }
      }
    }
  }
  return {panels,joints}
}

// Cross-section from ridge to eave, expressed as fractions of run and rise.
const slopes={
  mansard:[[0,1],[.76,.72],[1,0]],
  gambrel:[[0,1],[.64,.69],[1,0]],
  sprocket:[[0,1],[.79,.11],[1,0]],
  swept:samples(10,t=>[t,(1-t)**1.62]),
  bell:samples(12,t=>[t,1-Math.sqrt(1-(t-1)**2)]),
  ogee:samples(14,t=>[t,1-3*t*t+2*t**3])
}
export function shapedRoof(f,{style='mansard',width=8,depth=5,y=0,rise=3,
    section=slopes[style],colour='#69686b',hip=style==='mansard'?1.7:0}={}){
  const a=width/2,b=depth/2,c=stone(colour)
  const rows=section.map(([u,v])=>{
    const d=a-hip*(1-u)
    return [[-d,y+v*rise,b*u],[d,y+v*rise,b*u],[d,y+v*rise,-b*u],[-d,y+v*rise,-b*u]]
  })
  const sides=hip?[0,1,2,3]:[0,2]
  for(const j of sides){
    const strip=rows.map(row=>[row[j],row[(j+1)%4]])
    if(section.length>3)loft(f,c,strip,{closed:false,range:1600})
    else for(let i=1;i<strip.length;i++)loft(f,c,strip.slice(i-1,i+1),{closed:false,range:1600})
  }
}

// Gradually lift the same roof courses over the eyebrow, with a real
// daylight opening at the front edge and a flush join at the upper course.
export function eyebrow(f,{width=5,depth=3,rise=2.1,y=0,opening=1.9,lift=.86,colour='#68656a'}={}){
  const grid=patch(f),cover=stone(colour)
  const wave=x=>Math.abs(x)>=opening/2?0:lift*.5*(1+Math.cos(2*Math.PI*x/opening))
  const xs=samples(32,t=>(t-.5)*width)
  grid(cover,samples(9,t=>xs.map(x=>[x,y+rise*t+wave(x)*(1-t)**2,-depth*t])))
  const arc=xs.map(x=>[x,y+wave(x),0])
  sweep(f,stone('#ac9270'),arc,[[-.08,0],[.029,0],[.029,-.054],[-.08,-.054]],{closed:true})
  const lights=xs.filter(x=>Math.abs(x)<opening/2)
  lights.unshift(-opening/2)
  lights.push(opening/2)
  grid(stone('#384b54'),[lights.map(x=>[x,y,-.08]),lights.map(x=>[x,y+wave(x),-.08])])
}
