import {spatialIndex} from '../core/spatial.js'
import {world} from './southRoads.js'
import {mitres} from './streetProfile.js'

export const distance=([x,z],[a,b])=>Math.hypot(x-a,z-b)
export const mix=([x,z],[a,b],t)=>[x+(a-x)*t,z+(b-z)*t]
const cross=(x,z,a,b)=>x*b-z*a

// Set out the kerb independently. The second point gives the direction
// of the joint and the back of the flags on open ground.
export function banks([line,width,,sections]){
  const turns=mitres(line)
  const sides=[-1,1].map(k=>line.map(([a,b],i)=>{
    const section=sections?.[i],r=(section?.width??width)/2
    const side=k<0?'left':'right',span=section?section[side]:1.92
    const [x,z]=turns[i],at=d=>world(a+k*d*x,b+k*d*z)
    return {edge:at(r),front:at(r+span),span,boundary:section?section.boundary?.[side]:'inferred'}
  }))
  // Inside two close bends the mitres can meet before reaching the
  // frontage. Carry both adjoining runs to that point and fan the last
  // course to it. A reversed facing would fold back over the next stone.
  for(const side of sides)for(let i=1;i<side.length;i++){
    const p=side[i-1],q=side[i],[a,b]=p.edge,[x,z]=q.edge
    const u=p.front[0]-a,v=p.front[1]-b,m=q.front[0]-x,n=q.front[1]-z
    const det=cross(u,v,m,n)
    if(Math.abs(det)<1e-9)continue
    const t=cross(x-a,z-b,m,n)/det,h=cross(x-a,z-b,u,v)/det
    if(t>0&&t<=1&&h>0&&h<=1){
      p.front=q.front=[a+t*u,b+t*v]
      p.fixed=q.fixed=true
    }
  }
  return sides
}

function bounds(points,pad=0){
  let west=Infinity,east=-Infinity,north=Infinity,south=-Infinity
  for(const [x,z] of points){
    west=Math.min(west,x);east=Math.max(east,x)
    north=Math.min(north,z);south=Math.max(south,z)
  }
  return [west-pad,north-pad,east+pad,south+pad]
}

// Read the street-facing sides of whole plots before cutting around any
// fittings. Follow a skew wall to its jambs even where one end recedes
// beyond the usual width. A short entrance inherits the line between its
// reveals. A cross street, yard or detached return gets no such extension.
function buildingLine(plots,from,to,project,facing,search){
  const a=from.edge,b=to.edge,dx=b[0]-a[0],dz=b[1]-a[1],length=distance(a,b)
  const runs=[]
  for(const {edges,winding,boundary} of plots)if(winding)for(const wall of edges){
    const {x,z,u,v}=wall
    if(wall.length<(boundary?.6:1.2)||facing*winding*(u*dx+v*dz)<.82*length*wall.length)continue
    const p=[x,z],q=[x+u,z+v]
    const l=project(p),r=project(q)
    const start=Math.min(l,r),end=Math.max(l,r)
    if(end<=start)continue
    function gap(t){
      const edge=mix(a,b,t),front=mix(from.front,to.front,t)
      const X=front[0]-edge[0],Z=front[1]-edge[1],det=cross(X,Z,u,v)
      if(Math.abs(det)<1e-8)return Infinity
      const k=cross(x-edge[0],z-edge[1],u,v)/det
      return k<=0?Infinity:(k-1)*Math.hypot(X,Z)
    }
    // An unmarked frontage must come within roughly one course of
    // the survey. Only a recorded public apron can span a deep setback.
    const left=gap(start),right=gap(end)
    const depth=Math.max(left,right)
    if(depth>(boundary?Math.min(search,1.35):search)||from.boundary!=='frontage'&&Math.min(left,right)>1.35)continue
    runs.push({start,end,wall,depth,first:l<r?p:q,last:l<r?q:p})
  }
  runs.sort((p,q)=>p.start-q.start)
  let previous
  const fronts=[]
  for(const run of runs){
    if(previous&&run.start>previous.end&&(run.start-previous.end)*length<3){
      const [x,z]=previous.last,[X,Z]=run.first
      if(Math.hypot(X-x,Z-z)<3.2)fronts.push({start:previous.end,end:run.start,wall:{x,z,u:X-x,v:Z-z}})
    }
    if(!previous||run.end>previous.end)previous=run
    fronts.push(run)
  }
  return fronts
}

// Work in the model's rigid world frame, the same frame as the footprints.
// A terminating road owns only the area between its two end cross-sections.
export function pavementPlan(outlines,roads,paved,worldBlocks,districts){
  const cell=12,features=spatialIndex(cell),area=spatialIndex(cell)
  for(const [line,w,,sections] of paved){
    const pad=w/2+(sections?Math.max(...sections.map(p=>Math.max(p.left,p.right))):1.92)+5
    for(let i=1;i<line.length;i++)
      area.add(true,...bounds([world(...line[i-1]),world(...line[i])],pad))
  }
  function shape(points,box,road,radius,widths,post){
    const edges=points.map(([x,z],i)=>{
      const [a,b]=points[(i+1)%points.length],u=a-x,v=b-z
      return {x,z,u,v,length:Math.hypot(u,v),width:widths?.[i],road}
    })
    return {points,box,edges,road,radius,post}
  }
  function nearby(w,n,e,s){
    for(let j=Math.floor(n/cell);j<=Math.floor(s/cell);j++)
      for(let i=Math.floor(w/cell);i<=Math.floor(e/cell);i++)
        if(area.at(i*cell,j*cell))return true
    return false
  }
  function insert(points,road,radius,widths,post){
    const box=bounds(points,widths?Math.max(...widths):0)
    if(!nearby(...box))return
    const f=shape(points,box,road,radius,widths,post)
    features.add(f,...box)
    return f
  }
  for(const points of outlines){
    const plot=insert(points)
    if(plot)plot.winding=Math.sign(plot.edges.reduce((a,{x,z,u,v})=>a+cross(x,z,u,v),0))
  }
  // Shop cases, railings and plinths often project beyond the plan. The
  // survey masks carry a 23 cm shoulder allowance, which is not masonry.
  function projections(rows,local){
    for(const [x,z,u,v,c=1,s=0] of rows){
      const w=u-.23,d=v-.23
      if(w<=0||d<=0||Math.min(w,d)>.58)continue
      function point(a,b){
        const X=x+c*a+s*b,Z=z-s*a+c*b
        return local?[X,Z]:world(X,Z)
      }
      const part=insert([point(-w,-d),point(w,-d),point(w,d),point(-w,d)],
        undefined,undefined,undefined,Math.max(w,d)<.42&&Math.min(w,d)>.04)
      // Garden walls are recorded as obstacles with gaps at the gates.
      // Even the short stretch between two neighbouring gates sets the
      // public edge. A square pier or lamp does not establish a wall.
      if(part&&Math.max(w,d)>=Math.max(.3,2*Math.min(w,d))){
        part.winding=1
        part.boundary=true
      }
    }
  }
  projections(worldBlocks,true)
  for(const rows of districts)projections(rows,false)
  // Keep the much larger measured fitting set as offsets. Resolve only
  // fittings in the band of the current street into actual cutting edges.
  const fitted=spatialIndex(cell),v=worldBlocks.fittings
  if(v)for(let i=0;i<v.length;i+=7){
    const x=v[i],z=v[i+1],c=Math.abs(v[i+2]),s=Math.abs(v[i+3]),w=v[i+4],d=v[i+5]
    const a=c*w+s*d,b=s*w+c*d
    if(nearby(x-a,z-b,x+a,z+b))fitted.add(i,x-a,z-b,x+a,z+b)
  }
  for(const road of roads){
    const [line,w,,sections]=road
    if(!w||line.length<2)continue
    const [left,right]=banks(road)
    for(let i=1;i<line.length;i++){
      const radius=sections?Math.max(sections[i-1].width,sections[i].width)/2:w/2
      const span=side=>(side[i-1].span+side[i].span)/2
      insert([left[i-1].edge,left[i].edge,right[i].edge,right[i-1].edge],line,radius,
        paved.has(road)?[span(left),0,span(right),0]:undefined)
    }
  }
  // Return one ordered panel per change of wall, road or kerb level.
  // Station lines may fan out on a bend. Project each jamb back to its
  // own station, instead of measuring the frontage at flag centres.
  return function between(line,from,to,ignore,onDeck){
    const {edge:a,front:c}=from,{edge:b,front:d}=to
    const traced=from.boundary==='trace'
    const pinned=traced||from.fixed||to.fixed||!from.span||!to.span||from.boundary==='profile'
    const trim=pinned?0:from.boundary==='inferred'?1.35:.7
    const search=pinned?0:from.boundary==='frontage'?5:2.5
    const length=distance(a,b)
    const bed=[],walk=[]
    if(length<.001||!from.span&&!to.span)return {bed,walk}
    const [w,n,e,s]=bounds([a,b,c,d],search+.2)
    const near=new Set(),cuts=[0,1],indices=new Set()
    if(onDeck){
      // The river bridges carry a separate stone deck. Find both
      // abutments even where a long survey leg spans the whole river.
      const n=Math.ceil(length/1.7)
      let before=onDeck(0)
      for(let j=1;j<=n;j++){
        const here=onDeck(j/n)
        if(before===here)continue
        let lo=(j-1)/n,hi=j/n
        while((hi-lo)*length>.002){
          const t=(lo+hi)/2
          if(onDeck(t)===before)lo=t
          else hi=t
        }
        cuts.push((lo+hi)/2);before=here
      }
    }
    for(let j=Math.floor(n/cell);j<=Math.floor(s/cell);j++)
      for(let i=Math.floor(w/cell);i<=Math.floor(e/cell);i++){
        for(const f of features.at(i*cell,j*cell)??[]){
          if(f.road&&(traced||f.road===line||f.road===ignore))continue
          const [x,z,X,Z]=f.box
          if(X>=w&&Z>=n&&x<=e&&z<=s)near.add(f)
        }
        for(const k of fitted.at(i*cell,j*cell)??[])indices.add(k)
      }
    const ax=b[0]-a[0],az=b[1]-a[1],bx=d[0]-c[0],bz=d[1]-c[1]
    const nx=c[0]-a[0],nz=c[1]-a[1],vx=bx-ax,vz=bz-az
    const nominal=(from.span+to.span)/2
    const facing=Math.sign(cross(ax,az,nx+vx/2,nz+vz/2))
    const fronts=search?buildingLine(near,from,to,project,facing,search):[]
    // Restrict the detailed fittings query to the selected wall line.
    const reach=fronts.reduce((limit,run)=>Math.max(limit,(run.depth??0)+.03),trim)
    const bound=Math.max(Math.hypot(nx,nz),Math.hypot(nx+vx,nz+vz))+reach
    for(const i of indices){
      const x=v[i],z=v[i+1],u=v[i+2],t=v[i+3],W=v[i+4],D=v[i+5]
      const r=Math.hypot(W,D),X=x-a[0],Z=z-a[1]
      const along=(ax*X+az*Z)/length,depth=facing*cross(ax,az,X,Z)/length
      if(along< -bound-r||along>length+bound+r||depth< -r||depth>bound+r)continue
      const point=(l,h)=>[x+u*l+t*h,z-t*l+u*h]
      const points=[point(-W,-D),point(W,-D),point(W,D),point(-W,D)]
      const fitting=shape(points,bounds(points),undefined,undefined,undefined,Math.max(W,D)<.42)
      fitting.raised=v[i+6]
      near.add(fitting)
    }
    function project([x,z]){
      const side=t=>cross(x-a[0]-ax*t,z-a[1]-az*t,nx+vx*t,nz+vz*t)
      const start=side(0)
      if(start*facing<=0)return 0
      if(side(1)*facing>=0)return 1
      let lo=0,hi=1
      for(let i=0;i<19;i++){
        const t=(lo+hi)/2
        if(start*side(t)>0)lo=t
        else hi=t
      }
      return (lo+hi)/2
    }
    function jamb(p){
      const t=project(p)
      if(t===0||t===1)return
      const [x,z]=p,dx=nx+vx*t,dz=nz+vz*t
      const depth=(x-a[0]-ax*t)*dx+(z-a[1]-az*t)*dz
      if(depth>=-.001&&depth<=dx*dx+dz*dz+reach*Math.hypot(dx,dz))cuts.push(t)
    }
    function crossing([a,b],dx,dz,{x,z,u,v}){
      const den=cross(dx,dz,u,v)
      if(Math.abs(den)<1e-9)return
      const t=cross(x-a,z-b,u,v)/den,k=cross(x-a,z-b,dx,dz)/den
      if(t>0&&t<1&&k>=0&&k<=1)cuts.push(t)
    }
    // Along a long shopping street a single survey leg can have hundreds
    // of jambs. Each cross-section need only consider its own short run.
    const bins=near.size>48?Array.from({length:Math.ceil(length/2)},()=>[]):null
    const skew=Math.max(Math.abs(ax*nx+az*nz),Math.abs(ax*(nx+vx)+az*(nz+vz)))/length+reach
    for(const f of near){
      if(bins){
        const [w,n,e,s]=f.box
        const X=(ax>0?w:e)-a[0],Z=(az>0?n:s)-a[1]
        const lo=(ax*X+az*Z)/length-skew
        const hi=lo+2*skew+(Math.abs(ax)*(e-w)+Math.abs(az)*(s-n))/length
        for(let i=Math.max(0,Math.floor(lo/2));i<bins.length&&i*2<=hi;i++)bins[i].push(f)
      }
      for(const p of f.points)jamb(p)
      for(const edge of f.edges){
        crossing(a,ax,az,edge)
        crossing(c,bx,bz,edge)
      }
    }
    // A return is divided on the bisector of the two walks. Each kerb
    // keeps its own stones up to the corner, with a single joint through
    // the turn instead of two sheets of paving overlaid on one another.
    function station(t){
      const edge=mix(a,b,t),[x,z]=edge
      const dx=nx+t*vx,dz=nz+t*vz,span=Math.hypot(dx,dz)
      if(span<1e-6)return {width:0,clear:0}
      const u=dx/span,v=dz/span
      // Compare perpendicular distances in the two fixed kerb frames.
      // Using the width at a moving station on just one street makes
      // the two cuts diverge on a taper, e.g. east of Turl Street.
      const scale=Math.abs(cross(ax,az,u,v))/(length*nominal)
      // A footprint locates the bed. A hanging sign or a post may cut
      // into it but cannot pull it out across a forecourt.
      let width=span+reach,hit,drop=false,posts,overhang,clear=Infinity
      for(const run of fronts){
        if(run.start>t)break
        if(run.end<t)continue
        const {x:X,z:Z,u:m,v:n}=run.wall
        const depth=cross(X-x,Z-z,m,n)/cross(u,v,m,n)
        if(depth>0&&depth<width){width=depth;hit=run.wall}
      }
      const anchored=!!hit
      if(!anchored)width=span+trim
      const endX=x+width*u,endZ=z+width*v
      const w=Math.min(x,endX),n=Math.min(z,endZ),e=Math.max(x,endX),s=Math.max(z,endZ)
      for(const f of bins?bins[Math.floor(t*length/2)]:near){
        if(e<f.box[0]||s<f.box[1]||w>f.box[2]||n>f.box[3])continue
        let inside=false,nearPost,nearDepth=Infinity,farDepth=0
        for(const wall of f.edges){
          const {u:m,v:n,length}=wall
          const X=wall.x-x,Z=wall.z-z,den=cross(u,v,m,n)
          const h=cross(X,Z,m,n)
          if(Math.abs(den)>1e-9){
            const at=cross(X,Z,u,v)/den
            if(at>=0&&at<1){
              const depth=h/den
              if(depth>=0){
                inside=!inside
                if(f.post){
                  if(depth<nearDepth){nearPost=wall;nearDepth=depth}
                  farDepth=Math.max(farDepth,depth)
                }else if(f.raised){
                  if(depth<clear){clear=depth;overhang=wall}
                }else if(depth<width&&!(f.radius<1.65)){
                  width=depth;hit=wall
                }
              }
            }
          }
          if(!wall.width||Math.abs(den)>.94*length||h>=0)continue
          const slope=length*wall.width*scale-den
          if(slope<1e-8||-h>=width*slope)continue
          const depth=-h/slope,at=(u*depth-X)*m+(v*depth-Z)*n
          if(at>0&&at<length*length){
            width=depth;hit=wall
          }
        }
        if(f.post){
          if(!inside&&nearPost&&nearDepth<width)
            (posts??=[]).push({hit:nearPost,near:nearDepth,far:farDepth,raised:f.raised})
        }else if(inside){
          if(f.raised){clear=0;overhang=f}
          else if(f.radius<1.65)drop=true
          else return {width:0,clear:0}
        }
      }
      // An attached pier interrupts the wall. A lamp standing free in
      // the flags has a collision mask but leaves paving behind it.
      if(!hit||!anchored&&width>span&&(hit.road||Math.abs(cross(u,v,hit.u,hit.v))<.6*hit.length)){
        width=span;hit=undefined
      }
      if(posts&&(hit||overhang))for(const post of posts.sort((a,b)=>b.near-a.near)){
        if(!post.raised&&post.far+.24>=width&&post.near<width){
          width=post.near;hit=post.hit
        }
        if(post.far+.24>=Math.min(width,clear)&&post.near<clear){
          clear=post.near;overhang=post.hit
        }
      }
      return {width,hit,drop,clear:Math.min(width,clear),cover:clear<width?overhang:hit}
    }
    // Both edges use the same cuts. Merge them independently. A row of
    // bars in a grille can narrow the standing room without sawing the
    // stone beneath it into a row of strips.
    function straight([x,z],[a,b],[X,Z]){
      const dx=X-x,dz=Z-z
      return (a-x)*(X-a)+(b-z)*(Z-b)>=0&&Math.abs(cross(a-x,b-z,dx,dz))<=.002*Math.hypot(dx,dz)
    }
    function panel(list,lo,hi,left,right,drop){
      const last=list.at(-1)
      if(last&&last.end===lo&&last.drop===drop&&distance(last.right.front,left.front)<.004&&
         straight(last.left.front,left.front,right.front)){
        last.right=right;last.end=hi
      }else list.push({left,right,start:lo,end:hi,drop})
    }
    function end(t,width){
      const edge=mix(a,b,t),dx=nx+t*vx,dz=nz+t*vz
      const k=width/Math.max(1e-7,Math.hypot(dx,dz))
      return {edge,width,front:[edge[0]+dx*k,edge[1]+dz*k]}
    }
    // A party line can carry two different threshold depths at one kerb.
    function interval(lo,hi){
      const span=(hi-lo)*length
      if(span<.001||onDeck?.((lo+hi)/2))return
      const eps=Math.min((hi-lo)*.02,.00005/length)
      const mid=station((lo+hi)/2)
      let p=station(lo+eps),q=station(hi-eps)
      const jump=Math.abs(p.width+q.width-2*mid.width)>.015||Math.abs(p.clear+q.clear-2*mid.clear)>.015
      if(jump||span>.028&&(p.hit!==mid.hit||q.hit!==mid.hit||p.cover!==mid.cover||q.cover!==mid.cover||
          p.drop!==mid.drop||q.drop!==mid.drop)){
        if(span>.002){
          interval(lo,(lo+hi)/2)
          interval((lo+hi)/2,hi)
          return
        }
        // At a jamb, keep the last millimetre on one side of the step.
        // A diagonal here would cut across the full depth of a case.
        p=q=mid
      }
      if(mid.width<.01)return
      const left=end(lo,p.width),right=end(hi,q.width)
      panel(bed,lo,hi,left,right,mid.drop)
      if(mid.clear>=.01)panel(walk,lo,hi,p.clear===p.width?left:end(lo,p.clear),
        q.clear===q.width?right:end(hi,q.clear),mid.drop)
    }
    cuts.sort((a,b)=>a-b)
    let start=0
    for(const t of cuts){
      if(t===1)break
      if((t-start)*length<.001||(1-t)*length<.001)continue
      interval(start,t)
      start=t
    }
    interval(start,1)
    return {bed,walk}
  }
}
