import {queries} from '../core/inspection.js'
import {profile} from '../engine/profile.js'
import {spatialIndex,streetIndex} from '../core/spatial.js'
import {angle,world,grid} from '../survey/southRoads.js'
import {roads,roadSurfaces} from '../survey/plan.js'
import {mitres} from '../survey/streetProfile.js'
import {siteBlocks,yardBlocks,southBlocks} from '../world/obstacles.js'

// Every tile is cut at the actual kerb, wall and collision edges. A* only
// has to cross triangles near a join or a blockage. Whole journeys use
// the precomputed connections between districts in walks.js.
const size=12,eps=.00001
const side=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x)
const dist=([x,z],[a,b])=>Math.hypot(x-a,z-b)
function bounds(poly){
  let l=Infinity,t=l,r=-l,b=r
  for(const [x,z] of poly){l=Math.min(l,x);t=Math.min(t,z);r=Math.max(r,x);b=Math.max(b,z)}
  return [l,t,r,b]
}
function split(poly,a,b){
  const inside=[],outside=[]
  let p=poly.at(-1),u=side(a,b,p)
  for(const q of poly){
    const v=side(a,b,q)
    if(u*v<0){
      const t=u/(u-v),cut=[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]
      inside.push(cut);outside.push(cut)
    }
    if(v>=0)inside.push(q)
    if(v<=0)outside.push(q)
    p=q;u=v
  }
  return [inside,outside]
}
function cut(shape,mask,rest){
  let p=shape
  for(let i=0;i<mask.length;i++){
    const a=mask[i],b=mask[(i+1)%mask.length]
    if(dist(a,b)<eps)continue
    const [inside,outside]=split(p,a,b)
    if(inside.length<3){rest.push(shape);return}
    if(outside.length>2)rest.push(outside)
    p=inside
  }
  return p
}

// A join can end midway along a longer edge. Use the shared interval,
// never just a common vertex, as the opening between the triangles.
function portals(faces){
  const edges=new Map()
  for(const f of faces){
    for(let i=0;i<3;i++){
      const [x,z]=f.poly[i],[u,v]=f.poly[(i+1)%3]
      const length=Math.hypot(x-u,z-v)
      let c=(u-x)/length,s=(v-z)/length
      if(c< -eps||Math.abs(c)<=eps&&s<0){c=-c;s=-s}
      const h=c*z-s*x
      const key=Math.round(c*1e6)+','+Math.round(s*1e6)+','+Math.round(h*1e4)
      let row=edges.get(key)
      if(!row)edges.set(key,row=[])
      const a=c*x+s*z,b=c*u+s*v,lo=Math.min(a,b),hi=Math.max(a,b)
      for(const q of row){
        const left=Math.max(lo,q.lo),right=Math.min(hi,q.hi)
        if(right-left<.012)continue
        const m=(left+right)/2,p=[m*c-h*s,m*s+h*c]
        q.f.links.push({p,to:f})
        f.links.push({p,to:q.f})
      }
      row.push({lo,hi,f})
    }
  }
}

export function footmesh(clear,paved,elevation,index,blocks){
  let masks,lines,revision
  // The physical survey retains visited streets. Index local walls and
  // pavement offsets, then expand just the polygons crossed by a tile.
  const reach=import.meta.prebuilt&&profile.compact?2*profile.crowdRadius:Infinity
  let centreX,centreZ
  const tiles=new Map(),strips=new Map()
  function polygons(x,z){
    const pieces=[],v=index.surfaces
    for(const k of masks.at(x,z)??[]){
      const paving=typeof k==='number'
      const poly=paving?[[v[k],v[k+1]],[v[k+2],v[k+3]],[v[k+4],v[k+5]],[v[k+6],v[k+7]]]:
        wallShape(k.x,k.z,k.c,k.s,k.w,k.d)
      const area=side(poly[0],poly[1],poly[2])||side(poly[0],poly[2],poly[3])
      if(area<0)poly.reverse()
      if(area)pieces.push({poly,kind:paving?'pavement':'blocked'})
    }
    return pieces
  }
  function wallShape(x,z,c,s,w,d){
    return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[x+c*a+s*b,z-s*a+c*b])
  }
  function fittings(x,z){
    const pieces=[],v=index.fittings,visited=new Set()
    for(let i=x;i<x+size;i+=4)for(let j=z;j<z+size;j+=4)
      for(const k of index.space.at(i,j)??[]){
        if(visited.has(k))continue
        visited.add(k)
        pieces.push({poly:wallShape(v[k],v[k+1],v[k+2],v[k+3],v[k+4],v[k+5]),kind:'blocked'})
      }
    return pieces
  }
  function walls(rows,local){
    const [a,b]=local?[centreX,centreZ]:grid(centreX,centreZ)
    const radius=local?reach:Math.SQRT2*reach
    function wall(x,z,w,d,c=1,s=0){
      if(Math.abs(x-a)>radius+w+d||Math.abs(z-b)>radius+w+d)return
      if(!local){
        ;[x,z]=world(x,z)
        const yaw=Math.atan2(s,c)-angle
        c=Math.cos(yaw);s=Math.sin(yaw)
      }
      const u=Math.abs(c*w),v=Math.abs(s*d),p=Math.abs(s*w),q=Math.abs(c*d)
      masks.add({x,z,c,s,w,d},x-u-v,z-p-q,x+u+v,z+p+q)
    }
    for(const row of rows)wall(...row)
    function rectangles(v){
      for(let i=0;i<v.length;i+=6)wall(v[i],v[i+1],v[i+4],v[i+5],v[i+2],v[i+3])
    }
    for(const {values} of rows.survey??[])rectangles(values)
  }
  // Index whole survey lines. The limited mitre is shorter than two
  // half-widths, including on an acute return. Cut strips in line order.
  function streets(x,z){
    const i=Math.floor(x/size),j=Math.floor(z/size),key=i+65536*j
    if(strips.has(key))return strips.get(key)
    if(!lines){
      lines=streetIndex(4*size)
      for(const [id,[line,width,,sections]] of roads.entries()){
        if(!width||line.length<2)continue
        let pad=width
        if(sections)for(const section of sections)pad=Math.max(pad,section?.width??width)
        const [l,t,r,b]=bounds(line)
        lines.add(id,l-pad,t-pad,r+pad,b+pad)
      }
    }
    const pieces=[]
    for(const id of lines.at(x,z)??[]){
      const [line,width,,sections]=roads[id]
      const normals=mitres(line)
      let last
      for(let k=0;k<line.length;k++){
        const [x,z]=line[k],[dx,dz]=normals[k],half=(sections?.[k]?.width??width)/2
        const pair=[[x-dx*half,z-dz*half],[x+dx*half,z+dz*half]]
        if(last){
          const poly=[last[0],pair[0],pair[1],last[1]]
          const [l,t,r,b]=bounds(poly)
          if(l<(i+1)*size&&r>=i*size&&t<(j+1)*size&&b>=j*size)
            pieces.push({poly,kind:id<roadSurfaces.length&&width>=3?'road':'walk'})
        }
        last=pair
      }
    }
    // A turn can ask for every strip across the 72 m interaction
    // radius. Keep a 16 x 16 neighbourhood, including the next step.
    if(strips.size>=256)strips.delete(strips.keys().next().value)
    strips.set(key,pieces)
    return pieces
  }
  function surface(x,z){
    if(!clear(x,z))return 'blocked'
    if(paved(x,z))return 'pavement'
    for(const {poly,kind} of streets(x,z)){
      let gutter=false,inside=true
      for(let i=0;i<4;i++){
        const a=poly[i],b=poly[(i+1)%4],d=(b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0])
        if(d<0){inside=false;break}
        if(!(i%2)&&d<.42*dist(a,b))gutter=true
      }
      if(inside)return gutter&&kind==='road'?'gutter':kind
    }
    return 'open'
  }
  function tile(i,j){
    queries?.tile(i,j,size)
    if(index.revision!==revision){
      tiles.clear()
      masks=null
      revision=index.revision
    }
    const key=i+65536*j
    if(tiles.has(key))return tiles.get(key)
    const x=i*size,z=j*size,triangles=[]
    if(!masks||Math.abs(x-centreX)+size>=reach||Math.abs(z-centreZ)+size>=reach){
      centreX=x
      centreZ=z
      masks=spatialIndex(size)
      walls(blocks,true);walls(siteBlocks,false);walls(yardBlocks,false);walls(southBlocks,false)
      if(queries)for(const rows of queries.districts)walls(rows,false)
      const v=index.surfaces
      for(let k=0;k<v.length;k+=10){
        const l=Math.min(v[k],v[k+2],v[k+4],v[k+6]),r=Math.max(v[k],v[k+2],v[k+4],v[k+6])
        if(l>centreX+reach||r<centreX-reach)continue
        const t=Math.min(v[k+1],v[k+3],v[k+5],v[k+7]),b=Math.max(v[k+1],v[k+3],v[k+5],v[k+7])
        if(t>centreZ+reach||b<centreZ-reach)continue
        masks.add(k,l,t,r,b)
      }
    }
    let open=[[[x,z],[x+size,z],[x+size,z+size],[x,z+size]]]
    function triangulate(p,kind){
      for(let k=2;k<p.length;k++){
        const a=p[0],b=p[k-1],c=p[k]
        if(side(a,b,c)<eps)continue
        const centre=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3]
        if(clear(...centre))triangles.push({poly:[a,b,c],centre,kind})
      }
    }
    // Solids are subtracted first. Flags take precedence over the road
    // paint at junctions, just as they do in the player's ground query.
    for(const row of [index.space&&fittings(x,z),polygons(x,z),streets(x,z)])for(const {poly,kind} of row??[]){
      const next=[]
      for(const piece of open){
        const outside=[],inside=cut(piece,poly,outside)
        if(!inside)next.push(piece)
        else{
          next.push(...outside)
          if(kind!=='blocked')triangulate(inside,kind)
        }
      }
      open=next
    }
    for(const poly of open)triangulate(poly,'open')
    if(tiles.size>=160)tiles.delete(tiles.keys().next().value)
    tiles.set(key,triangles)
    return triangles
  }
  function straight(x,z,a,b){
    const n=Math.max(1,Math.ceil(Math.hypot(a-x,b-z)/.23))
    let y=elevation(x,z)
    for(let k=1;k<=n;k++){
      const u=x+(a-x)*k/n,v=z+(b-z)*k/n
      if(!clear(u,v))return false
      const h=elevation(u,v)
      if(Math.abs(h-y)>.23)return false
      y=h
    }
    return true
  }
  function connect(x,z,a,b){
    if(!clear(x,z)||!clear(a,b))return
    const start=[x,z],goal=[a,b]
    if(straight(x,z,a,b))return [start,goal]
    const faces=[]
    let first,last
    const contains=(p,v)=>side(p[0],p[1],v)>=-eps&&side(p[1],p[2],v)>=-eps&&side(p[2],p[0],v)>=-eps
    for(let i=Math.floor((Math.min(x,a)-3)/size);i<=Math.floor((Math.max(x,a)+3)/size);i++)
      for(let j=Math.floor((Math.min(z,b)-3)/size);j<=Math.floor((Math.max(z,b)+3)/size);j++)
        for(const f of tile(i,j)){
          const q={...f,links:[],cost:Infinity}
          faces.push(q)
          if(contains(f.poly,start))first=q
          if(contains(f.poly,goal))last=q
        }
    if(!first||!last)return
    portals(faces)
    const queue=[first]
    first.cost=first.rank=0;first.p=start
    while(queue.length){
      let k=0
      for(let j=1;j<queue.length;j++)if(queue[j].rank<queue[k].rank)k=j
      const q=queue[k]
      queue[k]=queue.at(-1);queue.pop()
      if(q===last){
        const path=[goal]
        for(let r=q;r;r=r.from)path.push(r.p)
        const result=[start]
        for(let i=path.length-1;i>0;){
          let j=0
          while(j<i&&!straight(...path[i],...path[j]))j++
          if(i===j)return
          result.push(path[j]);i=j
        }
        return result
      }
      q.closed=true
      for(const {p,to} of q.links){
        if(to.closed)continue
        const cost=q.cost+dist(q.p,p)*(q.kind==='road'?1.85:q.kind==='open'?1.16:1)
        if(cost>=to.cost||!clear(...p))continue
        if(to.cost===Infinity)queue.push(to)
        to.cost=cost;to.rank=cost+dist(p,goal);to.from=q;to.p=p
      }
    }
  }
  return {connect,straight,surface,tile,clear(){tiles.clear();masks=null}}
}
