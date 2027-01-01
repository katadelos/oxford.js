import {profiles} from '../core/inspection.js'
import {arcSteps} from './geometry/curves.js'

// Sweep a cross section along a path in the elevation plane. Both arrays
// use metres. The two profile coordinates are normal offset and depth.
// Limit acute mitres so cusp points cannot run beyond the head.
export function section(path,profile,quad,cap){
  let last
  const normal=([x,y],[u,v])=>{
    const l=Math.hypot(u-x,v-y)
    return [(y-v)/l,(u-x)/l]
  }
  function cut(p,j){
    const prev=path[j-1],next=path[j+1]
    const [a,c]=prev?normal(prev,p):normal(p,next)
    const [e,f]=next?normal(p,next):[a,c]
    const scale=1/Math.max(.5,1+a*e+c*f)
    return profile.map(([d,z])=>[p[0]+(a+e)*scale*d,p[1]+(c+f)*scale*d,z])
  }
  const cached=profiles&&path.length*profile.length>=32&&profiles.rows(section,
    [[path.length],...path,...profile],()=>({rows:path.map(cut)}))
  for(let j=0;j<path.length;j++){
    const section=cached?cached.rows[j]:cut(path[j],j)
    if(cap&&!j)cap(section.slice().reverse())
    if(last)for(let i=0;i<section.length-1;i++)quad(last[i],section[i],section[i+1],last[i+1])
    last=section
  }
  if(cap)cap(last)
}

// Each pointed half is a circular arc tangent to the jamb.
export function archPath(x,y,r,h,pointed,steps){
  const peak=pointed?Math.max(h,r*1.42):h
  const path=[],radius=(r*r+peak*peak)/(2*r),angle=Math.acos(1-r/radius)
  steps??=pointed?arcSteps(radius,angle,.0015):arcSteps(Math.max(r,Math.abs(h)),Math.PI/2,.0015)
  for(let i=-steps;i<=steps;i++){
    const u=1-Math.abs(i)/steps
    const dx=pointed?r-radius*(1-Math.cos(angle*u)):r*Math.cos(Math.PI*.5*u)
    const dy=pointed?h/peak*radius*Math.sin(angle*u):h*Math.sin(Math.PI*.5*u)
    path.push([x+Math.sign(i)*dx,y+dy])
  }
  return path
}

// Quarter ellipse between two section rows. Height comes first, then
// the independent horizontal dimensions (e.g. half-width and projection).
export function quarterRoll(from,to,steps=8){
  const rows=[from]
  for(let i=1;i<steps;i++){
    const a=i*Math.PI/(2*steps),rise=1-Math.cos(a),out=Math.sin(a)
    rows.push(from.map((v,j)=>v+(to[j]-v)*(j?out:rise)))
  }
  rows.push(to)
  return rows
}
