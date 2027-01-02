import {reliefColour} from '../materials.js'
import {samples,arcSteps,sweep,sweepSections,stations} from './surfaces.js'
import {line,fillet,sample} from './sketch.js'

// Tangent rounds on selected arrises of a closed section. Each radius
// belongs to a corner. Unspecified corners keep both their position and
// their split normals. Check both cuts on a shared edge before drawing it.
export function easedSection(points,radii,tolerance=.00012){
  const edges=points.map((p,i)=>line(p,points[(i+1)%points.length]))
  const outline=[]
  outline.creases=[]
  for(let i=0;i<points.length;i++){
    const r=radii[i]
    if(!r){
      outline.creases.push(outline.length)
      outline.push(points[i])
      continue
    }
    const [a,arc,b]=fillet(edges.at(i-1),edges[i],r)
    edges[(i+edges.length-1)%edges.length]=a
    edges[i]=b
    outline.push(...sample([arc],Math.min(tolerance,r*.005)))
  }
  return outline
}

// All offsets are relative to the previous end. A section reads from
// bottom to top in [projection, height] metres, facing local +z.
export function profile(d=0,h=0,tolerance=.0015,maxTurn=Math.PI){
  const points=[[d,h]]
  // Keep the exact end tangents of the drawing. Chords on either side
  // of a tangent join will generally meet at a small angle.
  const horizontal=x=>[x,0],vertical=y=>[0,y]
  let last
  const corners=[]
  // A return across the back of a closed section has its own shoulders.
  Object.defineProperty(points,'creases',{get:()=>[0,...corners,points.length-1]})
  function join([x,y],end){
    if(last&&(x*last[0]+y*last[1]<=0||Math.abs(x*last[1]-y*last[0])>1e-12))
      corners.push(points.length-1)
    last=end
  }
  function line(x,y){
    join([x,y],[x,y])
    d+=x;h+=y
    points.push([d,h])
    return shape
  }
  function curve(x,y,fn,incoming,outgoing,angle=Math.PI/2){
    join(incoming,outgoing)
    const n=arcSteps(Math.max(Math.abs(x),Math.abs(y)),angle,tolerance,maxTurn)
    for(const [u,v] of samples(n,fn).slice(1))points.push([d+x*u,h+y*v])
    d=points.at(-1)[0];h=points.at(-1)[1]
    return shape
  }
  const shape={points,line,
    fillet:y=>line(0,y),projection:x=>line(x,0),
    weather:(x,y)=>line(-x,y),
    drip:(w,r)=>line(w*.25,r).line(w*.5,0).line(w*.25,-r),
    beak:(w,r)=>line(w*.7,-r).line(w*.3,r),
    ovolo:(x,y)=>curve(x,y,t=>[Math.sin(t*Math.PI/2),1-Math.cos(t*Math.PI/2)],horizontal(x),vertical(y)),
    cavetto:(x,y)=>curve(x,y,t=>[1-Math.cos(t*Math.PI/2),Math.sin(t*Math.PI/2)],vertical(y),horizontal(x)),
    cymaRecta:(x,y)=>curve(x,y,t=>[t,t*t*(3-2*t)],horizontal(x),horizontal(x),Math.PI),
    cymaReversa:(x,y)=>curve(x,y,t=>[t*t*(3-2*t),t],vertical(y),vertical(y),Math.PI),
    torus:(x,y)=>curve(x,y,t=>[Math.sin(t*Math.PI),.5-.5*Math.cos(t*Math.PI)],horizontal(x),horizontal(-x),Math.PI),
    radial:()=>{
      const trace=points.map(([r,y])=>[y,r])
      trace.creases=corners.slice()
      return trace
    },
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
  const sectionCreases=section!==points&&points.creases?[...points.creases,points.length]:points.creases
  return sweep(f,colour,path,section,{closed:true,caps:true,sectionCreases,...options})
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
  const corners=new Set()
  const edges=outlines.map(points=>points.creases??points.map((_,i)=>i))
  if(!matched){
    const runs=outlines.map(s=>stations(s,true))
    const knots=[...new Set(runs.flatMap(r=>r.distances.map(d=>d/r.length)))].sort((a,b)=>a-b)
      .filter((u,i,a)=>u<1-1e-7&&(!i||u-a[i-1]>1e-7))
    rows=runs.map(r=>knots.map(t=>r.at(t*r.length).point))
    for(const [i,r] of runs.entries())for(const j of edges[i]){
      const u=r.distances[j]/r.length
      corners.add(u>=1-1e-7?0:knots.findLastIndex(t=>t<=u))
    }
  }else for(const edge of edges)for(const j of edge)corners.add(j)
  return sweep(f,reliefColour(colour),path,rows[0],{up,range,closed:true,caps:!loop,loop,
    sectionAt:i=>rows[i],sectionCreases:[...corners].sort((a,b)=>a-b)})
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
