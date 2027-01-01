import {arcSteps} from './curves.js'
export {arcSteps}
// Local coordinates in metres. Wrapping rings omit the duplicate last
// point. Section samples and rail stations stay available for inspection.
import {Vector3,Vector2,ShapeUtils,Quaternion} from 'three'
import {costs,profiles} from '../../core/inspection.js'
import {mouldings,patch} from '../nearby.js'

const tau=2*Math.PI
const straight=()=>0,unit=()=>1,identity=r=>r
const vector=p=>new Vector3(...p)
const interpolate=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export const samples=(n,fn,closed=false)=>Array.from({length:n+(closed?0:1)},(_,i)=>fn(i/n,i))

export function stations(path,closed=false){
  const ends=closed?[...path,path[0]]:path
  const distances=[0]
  for(let i=1;i<ends.length;i++){
    const length=vector(ends[i]).distanceTo(vector(ends[i-1]))
    if(!length)throw Error('Repeated path station')
    distances.push(distances[i-1]+length)
  }
  const length=distances.at(-1)
  if(!length)throw Error('Expected a non-empty path')
  function at(d){
    if(!(d>=0&&d<=length+1e-7))throw Error('Station outside path')
    let i=1
    while(i<ends.length-1&&distances[i]<d)i++
    const a=ends[i-1],b=ends[i]
    return {point:interpolate(a,b,(d-distances[i-1])/(distances[i]-distances[i-1])),
      tangent:vector(b).sub(vector(a)).normalize().toArray(),distance:d}
  }
  return {length,at,distances}
}

export function distribute(path,{count,spacing,margin=0,closed=false},emit){
  const {length,at}=stations(path,closed),run=length-2*margin
  const n=count??Math.max(1,Math.round(run/spacing)+(closed?0:1))
  if(!(run>=0&&Number.isInteger(n)&&n>0))throw Error('Invalid path distribution')
  for(let i=0;i<n;i++)emit(at(margin+run*(closed?i/n:n===1?.5:i/(n-1))),i)
}

// Match surveyed corners by index. For dissimilar polygons, merge the
// perimeter stations of all sections so no corner is lost to sampling.
export function loft(f,colour,rings,{closed=true,smooth=true,range=640,caps=false}={}){
  if(rings.some(row=>row.length!==rings[0].length)){
    const paths=rings.map(row=>stations(row,closed))
    const offsets=paths.flatMap(p=>p.distances.map(d=>d/p.length)).sort((a,b)=>a-b)
    const u=offsets.filter((x,i)=>!(closed&&x>=1-1e-8)&&(!i||x-offsets[i-1]>1e-8))
    rings=paths.map(p=>u.map(t=>p.at(t*p.length).point))
  }
  profiles?.rings(f,rings,closed)
  if(costs&&closed)costs.joints.bed(f,rings)
  const surface=patch(f,range),n=rings[0].length
  if(smooth)surface(colour,rings,{wrap:closed})
  else for(let i=0;i<(closed?n:n-1);i++)surface(colour,rings.map(row=>[row[i],row[(i+1)%n]]))
  if(caps){
    const draw=mouldings(f,range)
    cap(draw,colour,rings[0].slice().reverse())
    cap(draw,colour,rings.at(-1))
  }
  return rings
}

// Project a planar end onto its dominant coordinate plane to triangulate
// re-entrant mouldings. Preserve original vertices and mitre positions.
export function cap(draw,colour,points){
  const normal=new Vector3()
  for(let i=1;i<points.length-1;i++)normal.add(vector(points[i]).sub(vector(points[0]))
    .cross(vector(points[i+1]).sub(vector(points[0]))))
  const sizes=normal.toArray().map(Math.abs),axis=sizes.indexOf(Math.max(...sizes))
  const contour=points.map(p=>new Vector2(p[(axis+1)%3],p[(axis+2)%3]))
  const reverse=normal.getComponent(axis)<0
  for(const [i,j,k] of ShapeUtils.triangulateShape(contour,[]))
    draw(colour,points[i],points[reverse?k:j],points[reverse?j:k])
}

// Revolve a [height,radius] trace. Split at measured fillets. A radius
// function may cut flutes or vary the section round the circumference.
export function revolve(f,colour,profile,{x=0,z=0,start=0,angle=tau,steps,tolerance,
    radius=identity,creases=[],range=640,faceted=false,caps=false}={}){
  profiles?.radial(f,x,z,profile)
  const wrap=Math.abs(angle-tau)<1e-7
  const n=steps??arcSteps(Math.max(...profile.map(p=>p[1])),angle,tolerance)
  const turn=()=>profile.map(([y,r])=>samples(n,t=>{
    const a=start+angle*t,d=radius(r,a,y)
    return [x+d*Math.sin(a),y,z+d*Math.cos(a)]
  },wrap))
  const rings=profiles&&radius===identity&&n*profile.length>=32?
    profiles.rows(revolve,[[x,z,start,angle,n],...profile],()=>({rows:turn()})).rows:turn()
  // Record the full bearing before creases split it into separate strips.
  if(costs&&wrap)costs.joints.bed(f,rings,creases)
  let first=0
  for(const last of [...creases,profile.length-1]){
    loft(f,colour,rings.slice(first,last+1),{closed:wrap,smooth:!faceted,range})
    first=last
  }
  if(caps){
    const draw=mouldings(f,range)
    cap(draw,colour,rings[0].slice().reverse())
    cap(draw,colour,rings.at(-1))
  }
  return rings
}

// Transport a section around a spatial rail. Keep the supplied up axis
// perpendicular to the initial tangent, then carry it through each turn.
// For plan mitres the vertical axis stays fixed and depth follows the bisector.
export function sweepSections(path,section,{up=[0,1,0],twist=()=>0,scale=()=>1,
    loop=false,mitre=true,sectionAt}={}){
  const {length,distances}=stations(path,loop)
  const tangents=path.map((p,i)=>vector(path[(i+1)%path.length]).sub(vector(p)).normalize())
  let last,axis=vector(up).normalize()
  const rows=path.map((p,i)=>{
    const a=i||loop?tangents.at(i-1):tangents[0]
    const b=i<path.length-1||loop?tangents[i]:a
    const tangent=a.clone().add(b).normalize()
    if(tangent.lengthSq()<.5)throw Error('Reversing sweep path')
    if(last)axis.applyQuaternion(new Quaternion().setFromUnitVectors(last,tangent))
    axis.addScaledVector(tangent,-axis.dot(tangent))
    if(axis.lengthSq()<1e-9)throw Error('Sweep up vector parallel to path')
    axis.normalize()
    last=tangent
    const t=distances[i]/length,k=scale(t),v=axis.clone().applyAxisAngle(tangent,twist(t))
    const u=tangent.clone().cross(v),bend=b.clone().sub(a).normalize()
    const factor=mitre?Math.min(4,1/tangent.dot(a))-1:0
    const cut=sectionAt?sectionAt(i,t):section
    if(cut.length!==section.length)throw Error('Section station count changed at '+i)
    return cut.map(([d,h])=>{
      const offset=u.clone().multiplyScalar(d*k).addScaledVector(v,h*k)
      return offset.addScaledVector(bend,offset.dot(bend)*factor).add(vector(p)).toArray()
    })
  })
  return {rows,tangents,distances,length}
}

export function sweep(f,colour,path,section,{up=[0,1,0],twist=straight,scale=unit,
    closed=false,loop=false,caps=false,mitre=true,range=640,smooth=false,crease=Math.PI/6,sectionAt}={}){
  profiles?.curve(f,'rail',path,loop)
  function transport(){
    const {rows,tangents}=sweepSections(path,section,{up,twist,scale,loop,mitre,sectionAt})
    const breaks=[]
    for(let i=loop?0:1;i<(loop?rows.length:rows.length-1);i++)
      if(tangents.at(i-1).dot(tangents[i])<Math.cos(crease))breaks.push(i)
    return {rows,breaks}
  }
  const {rows,breaks}=profiles&&twist===straight&&scale===unit&&!sectionAt&&path.length*section.length>=32?
    profiles.rows(sweep,[[path.length,loop?1:0,mitre?1:0,crease],up,...path,...section],transport):transport()
  // Share normals along each smooth arc. At a mitre, keep the position
  // common but give both adjoining runs their own lighting normals.
  if(costs&&closed&&!loop)costs.joints.bed(f,rows)
  const surface=patch(f,range)
  function strip(run,join){
    if(smooth)surface(colour,run,{wrap:closed,loop:join})
    else for(let i=0;i<(closed?section.length:section.length-1);i++)
      surface(colour,run.map(row=>[row[i],row[(i+1)%section.length]]),{loop:join})
  }
  if(!breaks.length)strip(rows,loop)
  else{
    if(loop)breaks.push(rows.length+breaks[0])
    else{breaks.unshift(0);breaks.push(rows.length-1)}
    for(let i=1;i<breaks.length;i++){
      const run=[]
      for(let j=breaks[i-1];j<=breaks[i];j++)run.push(rows[j%rows.length])
      strip(run,false)
    }
  }
  if(caps&&!loop){
    const draw=mouldings(f,range)
    cap(draw,colour,rows[0].slice().reverse())
    cap(draw,colour,rows.at(-1))
  }
  return rows
}
