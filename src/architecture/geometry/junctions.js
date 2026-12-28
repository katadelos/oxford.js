import {reliefColour} from '../materials.js'
import {costs} from '../../core/inspection.js'
import {mouldings} from '../nearby.js'
import {cap} from './surfaces.js'

const eps=1e-7
// The masonry behind a course and its applied profile use the same stops.
// An ordered portal can have a wider impost than jamb, or a narrower
// head. Clip the outside contour to the actual height of this course.
export function* courseStops(face,base,top){
  yield* face.openings
  for(const p of face.parts){
    if(p.courseContour){
      const xs=[],points=p.courseContour
      let low=Infinity,high=-Infinity
      for(let i=0;i<points.length;i++){
        const [x,y]=points[i],[u,v]=points[(i+1)%points.length]
        low=Math.min(low,y);high=Math.max(high,y)
        if(y>=base&&y<=top)xs.push(x)
        for(const h of [base,top])if(h>Math.min(y,v)&&h<Math.max(y,v))xs.push(x+(h-y)*(u-x)/(v-y))
      }
      if(!xs.length||low>=top||high<=base)continue
      const a=Math.min(...xs),b=Math.max(...xs)
      yield {x:p.x+(a+b)/2,width:b-a,y:(low+high)/2,height:high-low}
    }else if(p.leaf)yield {x:p.x,y:p.y,width:p.width+.184,height:p.height}
    else if(p.kind==='passage'&&Number.isFinite(p.x+p.y+p.width+p.height))yield p
  }
  // A profiled surround replaces the rectangular construction cut.
  for(const stop of face.abutments??[]){
    if(stop.part&&face.parts.some(p=>p.id===stop.part&&p.courseContour))continue
    yield stop
  }
}

// A course follows the outer envelope of the projections that cross its
// section. Stations are cut once for the whole section, so a drip and an
// ovolo turn together. Named parts can be declared after the course.
export function courseRuns(face,{y,z=0,profile,around=[],stopAt=[],clearance=0,
    from=-face.width/2,to=face.width/2,returns=[0,0],mitres=[0,0]}){
  const base=Math.min(...profile.map(p=>p[1]))+y,top=Math.max(...profile.map(p=>p[1]))+y
  if(!(from<to&&base<top&&profile.length>=3&&clearance>=0)||
    ![from,to,z,base,top,clearance,mitres[0],mitres[1],returns[0],returns[1]].every(Number.isFinite)||
    returns.some(d=>d<0)||profile.some(([d])=>!Number.isFinite(d)))
    throw Error('Invalid course on '+face.id)
  const cuts=[from,to],bands=[]
  function include(ref,stop){
    const p=typeof ref==='string'?face.parts.find(o=>o.id===ref):ref
    if(!p)throw Error('Unknown abutment '+face.id+'/'+ref)
    if(p.y!=null&&p.height!=null&&(p.y-p.height/2>=top-eps||p.y+p.height/2<=base+eps))return
    const half=p.width/2+(stop?clearance+(typeof p.leaf==='string'?.092:0):0)
    // A surveyed intersection may differ from a named end pier by
    // floating-point roundoff. Keep the mitre on that common station.
    const a=p.x-half<=from+eps?from:p.x-half,b=p.x+half>=to-eps?to:p.x+half
    if(b-a<=eps)return
    // Explicit projection is relative to the elevation. For measured
    // parts defined by a centre and depth, use their outer arris.
    const depth=stop?0:(p.projection??(p.z==null?p.depth:p.z+p.depth/2))
    if(!(a<b&&Number.isFinite(depth)))throw Error('Invalid abutment on '+face.id)
    cuts.push(a,b)
    bands.push({a,b,depth,stop})
  }
  for(const p of around)include(p,false)
  for(const p of stopAt)include(p,true)
  for(const p of courseStops(face,base,top))include(p,true)
  cuts.sort((a,b)=>a-b)
  const runs=[]
  let run
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i]
    if(b-a<=eps)continue
    const here=bands.filter(p=>p.a<b&&a<p.b)
    if(here.some(p=>p.stop)){run=null;continue}
    const depth=Math.max(z,...here.map(p=>p.depth))
    if(!run)runs.push(run=[])
    const last=run.at(-1)
    if(last&&last.depth===depth)last.b=b
    else run.push({a,b,depth})
  }
  // At an internal step the two faces meet on the same 45 degree
  // plane. At an outside corner use tan(turn/2) for the mitre ratio.
  const reach=Math.max(0,...profile.map(p=>p[0]))
  for(const spans of runs){
    for(const [i,s] of spans.entries()){
      const left=i?Math.sign(spans[i-1].depth-s.depth):0
      const right=i+1<spans.length?Math.sign(s.depth-spans[i+1].depth):0
      s.start=left||(s.a===from?-mitres[0]:0)
      s.end=right||(s.b===to?mitres[1]:0)
      if(!left&&returns[0]){
        s.a+=reach;s.start=-1;s.left=returns[0]
      }
      if(!right&&returns[1]){
        s.b-=reach;s.end=1;s.right=returns[1]
      }
      if(profile.some(([d])=>s.a+s.start*d>=s.b+s.end*d))
        throw Error('Moulding too deep for junction on '+face.id+' at '+s.a)
    }
  }
  return runs
}

export function joinedCourse(f,face,spec){
  function emit(runs){
    if(!runs.length)return
    const {colour=face.wall,range=380,y,profile}=spec
    const paint=reliefColour(colour),draw=mouldings(f,range)
    const points=profile[0][0]===profile.at(-1)[0]?profile:[...profile,[profile[0][0],profile.at(-1)[1]]]
    for(const spans of runs){
      const rings=[]
      function ring(x,z,slope,dz=1){
        rings.push(points.map(([d,h])=>[x+slope*d,y+h,z+dz*d]))
      }
      for(const {a,b,depth,start,end,left,right} of spans){
        if(left)ring(a,depth-left,-1,0)
        ring(a,depth,start)
        ring(b,depth,end)
        if(right)ring(b,depth-right,1,0)
      }
      for(let j=1;j<rings.length;j++){
        const a=rings[j-1],b=rings[j]
        for(let i=0;i<a.length;i++){
          const k=(i+1)%a.length
          draw(paint,a[i],b[i],b[k],a[k])
        }
      }
      const first=spans[0],last=spans.at(-1)
      costs?.joints.course(f,face,y,profile,first,last)
      if(first.left||!first.start&&!first.joinedStart)cap(draw,paint,rings[0].reverse())
      if(last.right||!last.end&&!last.joinedEnd)cap(draw,paint,rings.at(-1))
    }
  }
  // In a perimeter, all neighbouring opening cuts and abutment depths
  // must be known before any of the corner rings can be drawn.
  if(spec.join)spec.join(()=>({runs:courseRuns(face,spec),emit}))
  else f.beforeBatch(()=>emit(courseRuns(face,spec)))
}
