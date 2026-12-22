import {Color} from 'three'
import {samples,arcSteps,sweep,stations} from './surfaces.js'

// All offsets are relative to the previous end. A section reads from
// bottom to top in [projection, height] metres, facing local +z.
export function profile(d=0,h=0,tolerance=.0015){
  const points=[[d,h]]
  function line(x,y){
    d+=x;h+=y
    points.push([d,h])
    return shape
  }
  function curve(x,y,fn,angle=Math.PI/2){
    const n=arcSteps(Math.max(Math.abs(x),Math.abs(y)),angle,tolerance)
    for(const [u,v] of samples(n,fn).slice(1))points.push([d+x*u,h+y*v])
    d=points.at(-1)[0];h=points.at(-1)[1]
    return shape
  }
  const shape={points,line,
    fillet:y=>line(0,y),projection:x=>line(x,0),
    weather:(x,y)=>line(-x,y),
    drip:(w,r)=>line(w*.25,r).line(w*.5,0).line(w*.25,-r),
    beak:(w,r)=>line(w*.7,-r).line(w*.3,r),
    ovolo:(x,y)=>curve(x,y,t=>[Math.sin(t*Math.PI/2),1-Math.cos(t*Math.PI/2)]),
    cavetto:(x,y)=>curve(x,y,t=>[1-Math.cos(t*Math.PI/2),Math.sin(t*Math.PI/2)]),
    cymaRecta:(x,y)=>curve(x,y,t=>[t,t*t*(3-2*t)],Math.PI),
    cymaReversa:(x,y)=>curve(x,y,t=>[t*t*(3-2*t),t],Math.PI),
    torus:(x,y)=>curve(x,y,t=>[Math.sin(t*Math.PI),.5-.5*Math.cos(t*Math.PI)],Math.PI),
    scotia:(x,y)=>shape.torus(-x,y),
    astragal:r=>shape.torus(r,2*r),
    ogee:(x,y)=>shape.ovolo(x/2,y/2).cavetto(x/2,y/2)}
  return shape
}

// At a right-hand bend the positive offset is to the outside. End caps
// close the complete section including the bed and back against the wall.
export function course(f,colour,path,points,options={}){
  const a=points[0],b=points.at(-1)
  const section=b[0]===a[0]?points:[...points,[a[0],b[1]]]
  return sweep(f,colour,path,section,{closed:true,caps:true,...options})
}

// Sections are [projection,height] polygons, one per surveyed station.
// Merge section knots by distance so an ogee can die into a plain chamfer.
// Use matched indices when the designer supplied corresponding arrises.
export function changingCourse(f,{path,sections,colour='#d4bf9e',matched=false,up=[0,1,0],loop=false,range=640}){
  if(path.length!==sections.length||path.length<(loop?3:2))throw Error('Supply a section at every station')
  const outlines=sections.map(points=>{
    if(points.length<3)throw Error('A course needs a closed section')
    return points
  })
  let rows=outlines
  if(!matched){
    const runs=outlines.map(s=>stations(s,true))
    const knots=[...new Set(runs.flatMap(r=>r.distances.map(d=>d/r.length)))].sort((a,b)=>a-b)
      .filter((u,i,a)=>u<1-1e-7&&(!i||u-a[i-1]>1e-7))
    rows=runs.map(r=>knots.map(t=>r.at(t*r.length).point))
  }
  return sweep(f,new Color(colour),path,rows[0],{up,range,closed:true,caps:!loop,loop,sectionAt:i=>rows[i]})
}

// In elevation the rail follows the jamb, horizontal bed and rake in one
// pass. For a stopped end, turn into the host to bury the end cap.
export function runMoulding(f,{path,section,colour='#ddc99f',plane='plan',returns=[0,0],loop=false}){
  const up=plane==='plan'?[0,1,0]:[0,0,1]
  const rail=path.map(p=>p.slice())
  if(!loop)for(const [i,d] of returns.entries()){
    if(!d)continue
    const a=path.at(i?-1:0),b=path.at(i?-2:1)
    const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz)
    if(plane!=='plan'||!length)throw Error('Returns require a horizontal plan rail')
    const scale=(i?-d:d)/length
    const stop=[a[0]+dz*scale,a[1],a[2]-dx*scale]
    if(i)rail.push(stop)
    else rail.unshift(stop)
  }
  return course(f,new Color(colour),rail,section,{up,loop,caps:!loop})
}
