import {reliefColour} from '../materials.js'
import {samples,arcSteps,sweep,sweepSections,stations} from './surfaces.js'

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

function tileStations(distances,length,count,spacing){
  if(count===undefined&&spacing===undefined)return
  if(count!==undefined){
    if(spacing!==undefined)throw Error('Choose a repeat count or spacing')
    if(!Number.isSafeInteger(count)||count<1)throw Error('Expected a positive repeat count')
    spacing=length/count
  }
  if(!Number.isFinite(spacing)||spacing<=0||length/spacing>Number.MAX_SAFE_INTEGER)
    throw Error('Expected a positive repeat spacing in metres')
  // Snap exact station joins so roundoff never creates a hairline tile.
  return distances.map(d=>{
    const t=d/spacing,n=Math.round(t)
    return Math.abs(t-n)<1e-9?n:t
  })
}

// A band paints directed edges of the section, from the bottom of its
// atlas strip to the top. Split only that band's faces at tile boundaries.
// Interpolating the existing arrises keeps both mitres and plain neighbours.
export function atlasMoulding(f,{path,section,bands,...options}){
  const {rows,distances,length}=sweepSections(path,section,options)
  for(const {edges,paint,count,spacing} of bands){
    for(const [j,k] of edges){
      const step=Math.abs(j-k)
      if(!section[j]||!section[k]||!step||step!==1&&step!==section.length-1)
        throw Error('Atlas edges must join adjacent section points')
    }
    const u=tileStations(distances,length,count,spacing)
    for(let i=1;i<distances.length;i++){
      const a=rows[i-1],b=rows[i%rows.length]
      const start=u?u[i-1]:0,stop=u?u[i]:1
      let left=a
      for(let n=Math.floor(start);n<stop;n++){
        const end=Math.min(n+1,stop),t=(end-start)/(stop-start)
        const right=end===stop?b:a.map((p,j)=>p.map((v,k)=>v+t*(b[j][k]-v)))
        for(const [j,k] of edges)paint(f,[left[j],right[j],right[k],left[k]],Math.max(0,start-n),end-n)
        left=right
      }
    }
  }
  return rows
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
  return sweep(f,reliefColour(colour),path,rows[0],{up,range,closed:true,caps:!loop,loop,sectionAt:i=>rows[i]})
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
  return course(f,reliefColour(colour),rail,section,{up,loop,caps:!loop})
}
