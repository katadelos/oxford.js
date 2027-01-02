// Bound both chord error in metres and change of tangent in radians.
// The latter matters on polished members even where the radius is tiny.
export function arcSteps(radius,angle=2*Math.PI,tolerance=.004,maxTurn=Math.PI){
  if(!(radius>0&&tolerance>0&&maxTurn>0))throw Error('Expected positive radius, chord tolerance and turn')
  const step=4*Math.asin(Math.sqrt(Math.min(.5,tolerance/(2*radius))))
  return Math.max(2,Math.ceil(Math.abs(angle)/Math.min(step,maxTurn)))
}

// Keep deliberate corners between cubic spans. Flatten the master outline
// once and reuse its stations on every return of a splay. Units of error
// are the units of the supplied control points.
export function cubicPath(start,spans,tolerance=.001){
  const path=[start],mid=(a,b)=>a.map((v,i)=>(v+b[i])/2)
  if(!(tolerance>0))throw Error('Expected positive curve tolerance')
  function span(a,b,c,d){
    // Distance from each control point to its corresponding point on
    // the chord bounds the error everywhere on the Bezier segment.
    const error=(p,u,v)=>Math.hypot(...p.map((x,i)=>x-(2*u[i]+v[i])/3))
    if(Math.max(error(b,a,d),error(c,d,a))<=tolerance){
      path.push(d)
      return
    }
    const ab=mid(a,b),bc=mid(b,c),cd=mid(c,d)
    const left=mid(ab,bc),right=mid(bc,cd),centre=mid(left,right)
    span(a,ab,left,centre)
    span(centre,right,cd,d)
  }
  for(const [b,c,d] of spans)span(path.at(-1),b,c,d)
  return path
}
