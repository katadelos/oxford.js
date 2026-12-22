import {samples,arcSteps,sweep} from './surfaces.js'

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
