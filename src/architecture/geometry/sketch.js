// Directed edges in a local architectural plane, in metres. Keep circular
// arcs analytic through trimming and region construction. Only sample when
// passing the finished sketch to a sweep, reveal or triangulation.
const tau=2*Math.PI,eps=1e-8
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0]
const length=a=>Math.hypot(a[0],a[1])
const left=a=>[-a[1],a[0]]
const move=(a,b,s)=>[a[0]+s*b[0],a[1]+s*b[1]]
// Most edge pairs are unrelated. Keep the circular tolerance at joins
// without allocating a vector or measuring a length for distant pairs.
function same(a,b){
  const x=a[0]-b[0]
  if(Math.abs(x)>eps)return false
  const y=a[1]-b[1]
  return Math.abs(y)<=eps&&Math.hypot(x,y)<=eps
}
const angle=a=>Math.atan2(a[1],a[0])
const positive=t=>(t%tau+tau)%tau
// Cardinal tangencies must share the exact coordinate with their jamb.
const snap=x=>Math.abs(x)<1e-14?0:x
const radial=t=>[snap(Math.cos(t)),snap(Math.sin(t))]

export function line(a,b){
  const d=sub(b,a)
  if(!(length(d)>eps))throw Error('Empty sketch line')
  return {a,b,d}
}

export function arc(centre,radius,start,sweep=tau){
  if(!(radius>eps&&Math.abs(sweep)*radius>eps&&Math.abs(sweep)<=tau+eps))
    throw Error('Invalid sketch arc')
  const a=move(centre,radial(start),radius),b=move(centre,radial(start+sweep),radius)
  return {centre,radius,start,sweep,a,b}
}

// Circle through three picked points, travelling from a through b to c.
export function through(a,b,c){
  const v=sub(b,a),w=sub(c,a),det=2*cross(v,w)
  if(Math.abs(det)<=eps*length(v)*length(w))throw Error('Collinear arc points')
  const centre=move(move(a,left(v),dot(w,w)/det),left(w),-dot(v,v)/det)
  const start=angle(sub(a,centre)),end=angle(sub(c,centre))
  return arc(centre,length(sub(a,centre)),start,positive(end-start)-(det<0?tau:0))
}

export function point(e,t){
  return e.d?move(e.a,e.d,t):move(e.centre,radial(e.start+t*e.sweep),e.radius)
}

function parameter(e,p){
  if(same(p,e.a))return 0
  if(same(p,e.b))return 1
  if(e.d)return ((p[0]-e.a[0])*e.d[0]+(p[1]-e.a[1])*e.d[1])/dot(e.d,e.d)
  const turn=Math.atan2(p[1]-e.centre[1],p[0]-e.centre[0])-e.start
  return positive(turn*Math.sign(e.sweep))/Math.abs(e.sweep)
}

function on(e,p){
  const t=parameter(e,p)
  return t>=0&&t<=1&&same(point(e,t),p)
}

export function trim(e,from,to){
  return e.d?line(point(e,from),point(e,to)):
    arc(e.centre,e.radius,e.start+from*e.sweep,(to-from)*e.sweep)
}

// Positive distance is to the left of travel, including clockwise arcs.
export function offset(e,distance){
  if(!e.d)return arc(e.centre,e.radius-distance*Math.sign(e.sweep),e.start,e.sweep)
  const n=left(e.d),scale=distance/length(n)
  return line(move(e.a,n,scale),move(e.b,n,scale))
}

// For coincident supports return the endpoints of their shared intervals.
// This makes adjacent regions split on exactly the same boundaries.
export function intersections(a,b){
  const hits=[]
  function add(p){
    if(on(a,p)&&on(b,p)&&!hits.some(q=>same(q,p)))hits.push(p)
  }
  function ends(){for(const p of [a.a,a.b,b.a,b.b])add(p)}
  function chord(centre,normal,radius,distance){
    if(distance>radius+eps)return
    const h=radius-distance<=eps?0:Math.sqrt((radius-distance)*(radius+distance))
    add(move(centre,normal,h))
    if(h>eps)add(move(centre,normal,-h))
  }
  if(a.d&&b.d){
    const den=cross(a.d,b.d)
    if(Math.abs(den)<Number.EPSILON*length(a.d)*length(b.d))ends()
    else add(point(a,cross(sub(b.a,a.a),b.d)/den))
  }else if(a.d||b.d){
    const l=a.d?a:b,c=a.d?b:a
    const p=point(l,parameter(l,c.centre))
    chord(p,move([0,0],l.d,1/length(l.d)),c.radius,length(sub(p,c.centre)))
  }else{
    const v=sub(b.centre,a.centre),d=length(v)
    if(d<=eps)ends()
    else{
      const x=(a.radius**2-b.radius**2+d*d)/(2*d)
      chord(move(a.centre,v,x/d),move([0,0],left(v),1/d),a.radius,Math.abs(x))
    }
  }
  return hits.sort((p,q)=>parameter(a,p)-parameter(a,q))
}

export function tangencies(p,circle){
  if(circle.d)throw Error('Tangencies require a circular arc')
  const v=sub(p,circle.centre),d=length(v)
  if(d<circle.radius-eps)return []
  if(on(circle,p))return [p]
  return intersections(circle,arc(move(circle.centre,v,.5),d/2,0))
}

// Replace a corner in a directed polyline with a tangent arc.
export function fillet(a,b,r){
  if(!(a.d&&b.d&&same(a.b,b.a)&&r>0))throw Error('Fillet needs two joined lines')
  const turn=Math.atan2(cross(a.d,b.d),dot(a.d,b.d))
  const run=r*Math.tan(Math.abs(turn)/2)
  if(!(run>eps&&run<Math.min(length(a.d),length(b.d))-eps))throw Error('Fillet does not fit')
  const first=trim(a,0,1-run/length(a.d)),last=trim(b,run/length(b.d),1)
  const centre=offset(first,r*Math.sign(turn)).b
  return [first,arc(centre,r,angle(sub(first.b,centre)),turn),last]
}

// Bound the sagitta. Closed contours omit the repeated endpoint.
export function sample(path,tolerance=.003){
  if(!(tolerance>0))throw Error('Invalid sketch tolerance')
  const out=[]
  for(const e of path){
    if(out.length&&!same(out.at(-1),e.a))throw Error('Disconnected sketch')
    if(!out.length)out.push(e.a)
    const step=e.d?1:Math.min(Math.PI/2,4*Math.asin(Math.sqrt(Math.min(1,tolerance/(2*e.radius)))))
    const n=e.d?1:Math.ceil(Math.abs(e.sweep)/step)
    for(let i=1;i<=n;i++)out.push(point(e,i/n))
  }
  if(out.length&&same(out[0],out.at(-1)))out.pop()
  return out
}

// Even-odd fill. Split arcs at their vertical extrema to apply the same
// half-open crossing test as a straight line, even at a shared vertex.
export function contains(loops,[x,y]){
  let inside=false
  for(const path of loops)for(const e of path){
    if(e.d){
      if((e.a[1]>y)!==(e.b[1]>y)&&e.a[0]+(y-e.a[1])*e.d[0]/e.d[1]>x)inside=!inside
      continue
    }
    const [u,v]=e.centre,r=e.radius
    if(Math.abs(y-v)>r)continue
    const cuts=[0,1]
    for(const h of [v-r,v+r]){
      const t=parameter(e,[u,h])
      if(t>0&&t<1)cuts.push(t)
    }
    cuts.sort((a,b)=>a-b)
    for(let i=1;i<cuts.length;i++){
      const a=cuts[i-1],b=cuts[i]
      if((point(e,a)[1]>y)===(point(e,b)[1]>y))continue
      const sign=point(e,(a+b)/2)[0]>u?1:-1
      if(u+sign*Math.sqrt(Math.max(0,r*r-(y-v)**2))>x)inside=!inside
    }
  }
  return inside
}

function side(e,distance){
  const p=point(e,.5)
  if(e.d)return move(p,left(e.d),distance/length(e.d))
  return move(p,sub(p,e.centre),-Math.sign(e.sweep)*distance/e.radius)
}

// Inputs are sets of closed, simple paths. Split at all operand crossings,
// then retain only edges separating filled and empty space, fill on left.
export function combine(a,b,operation='union'){
  if(!['union','difference','intersection'].includes(operation))throw Error('Unknown sketch operation')
  for(const path of [...a,...b])if(!path.length||!path.every((e,i)=>same(e.a,path.at(i-1).b)))
    throw Error('Region needs closed paths')
  function fill(p){
    const l=contains(a,p)
    if(operation==='union')return l||contains(b,p)
    return l&&(operation==='difference'?!contains(b,p):contains(b,p))
  }
  const edges=[]
  function split(paths,tools){
    for(const path of paths)for(const e of path){
      const ts=[0,1]
      for(const cutter of tools)for(const p of intersections(e,cutter))ts.push(parameter(e,p))
      ts.sort((a,b)=>a-b)
      const size=e.d?length(e.d):Math.abs(e.sweep)*e.radius
      for(let i=1;i<ts.length;i++){
        if((ts[i]-ts[i-1])*size<=eps)continue
        const part=trim(e,ts[i-1],ts[i])
        const l=fill(side(part,eps*4)),r=fill(side(part,-eps*4))
        if(l===r)continue
        const edge=l?part:trim(part,1,0)
        if(!edges.some(q=>same(q.a,edge.a)&&same(q.b,edge.b)&&same(point(q,.5),point(edge,.5))))edges.push(edge)
      }
    }
  }
  split(a,b.flat())
  split(b,a.flat())
  const loops=[]
  while(edges.length){
    const path=[edges.pop()]
    while(path.length){
      // A tangent contact can appear twice in one walk. Close the
      // subloop immediately so each spandrel is a simple contour even
      // if the arc seam is partway along one cheek.
      const end=path.at(-1).b
      const start=path.findIndex(e=>same(e.a,end))
      if(start>=0){
        loops.push(path.splice(start))
        continue
      }
      // Keep the face on the left. Of the departing edges pick the first
      // clockwise from the reverse incoming ray. Tiny secants distinguish
      // the two sides of a cusp where the tangents themselves coincide.
      const prev=path.at(-1),back=angle(sub(point(prev,.99999),prev.b))
      let i=-1,turn=Infinity
      edges.forEach((e,j)=>{
        if(!same(e.a,end))return
        const d=positive(back-angle(sub(point(e,.00001),e.a)))
        if(d<turn){i=j;turn=d}
      })
      if(i<0)throw Error('Unclosed sketch boundary')
      path.push(edges.splice(i,1)[0])
    }
  }
  return loops
}

// Group even-odd contours, including islands inside holes. Keep the
// original curves so multiple rendering distances can share one sketch.
export function regions(loops){
  const nested=loops.map(path=>loops.filter(q=>q!==path&&contains([q],point(path[0],.5))))
  const result=[]
  loops.forEach((outline,i)=>{
    const depth=nested[i].length
    if(depth%2===0)result.push({outline,holes:loops.filter((_,j)=>nested[j].length===depth+1&&nested[j].includes(outline))})
  })
  return result
}
