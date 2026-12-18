import {valleyBed,basin,berth,reaches,worcesterLake,hinkseyLake,coolingPond} from '../water/valley.js'
import {pound,lower,sheepwash} from '../survey/canalSurvey.js'
import {streamLine} from '../survey/castleSurvey.js'
import {grid,world} from '../survey/southRoads.js'
import {fetchRaster} from '../core/raster.js'
import {mobile} from '../core/device.js'
import * as T from 'three'
import {extent} from '../data/heights.js'

// One extent for the land mesh, street surfaces, plot outlines and walking.
const [west,north,step,n,rows]=extent
const width=(n-1)*step,depth=(rows-1)*step,east=west+width,south=north+depth
export function projectAtlas(ctx){
  const sx=ctx.canvas.width/width,sz=ctx.canvas.height/depth
  ctx.setTransform(sx,0,0,sz,-west*sx,-north*sz)
}
export const atlasUV=`vec2 atlasUV(vec2 p){
  return (p-vec2(${west}.,${north}.))/vec2(${width}.,${depth}.);
}`

const field=new Float32Array(n*rows)
const smooth=T.MathUtils.smoothstep
let valley
function valleyHeight(x,z){
  const u=T.MathUtils.clamp((x+6200)/20,0,599.99999)
  const v=T.MathUtils.clamp((z+5600)/20,0,599.99999)
  const i=Math.floor(u)+601*Math.floor(v)
  // All surveyed banks are inside the finer grid, clear of its 80 m seam.
  const a=T.MathUtils.lerp(valley[i],valley[i+1],u%1)
  const b=T.MathUtils.lerp(valley[i+601],valley[i+602],u%1)
  return T.MathUtils.lerp(a,b,v%1)/100-24
}
const channels=[]
function levelWater(points,width,height){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z
    channels.push({x,z,dx,dz,width,height})
  }
}
levelWater(basin,11,-6.7)
levelWater(berth,11,-6.7)
levelWater(lower,9,-7.18)
levelWater(sheepwash,7,-7.18)
levelWater(pound,5.4,-6.7)
levelWater(streamLine,8,-7.18)
function buildField(samples){
  // Only grade near the surveyed water and quays. Mark 16×16 sample
  // tiles once, avoiding millions of coordinate conversions on dry land.
  const cols=Math.ceil(n/16),size=16*step
  const wet=new Uint8Array(cols*Math.ceil(rows/16))
  function mark(x,z,X,Z,pad){
    const left=Math.max(0,Math.floor((Math.min(x,X)-pad-west)/size))
    const right=Math.min(cols-1,Math.floor((Math.max(x,X)+pad-west)/size))
    const top=Math.max(0,Math.floor((Math.min(z,Z)-pad-north)/size))
    const bottom=Math.min(Math.ceil(rows/16)-1,Math.floor((Math.max(z,Z)+pad-north)/size))
    for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++)wet[j*cols+i]=1
  }
  for(const {points,width} of reaches){
    for(let i=1;i<points.length;i++){
      const [a,b,w=width]=points[i-1],[c,d,W=width]=points[i]
      mark(...world(a,b),...world(c,d),Math.max(w,W)/2+10)
    }
  }
  for(const lake of [worcesterLake,hinkseyLake,coolingPond]){
    const points=lake.map(([a,b])=>world(a,b))
    const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
    mark(Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),10)
  }
  for(const {x,z,dx,dz} of channels)mark(...world(x,z),...world(x+dx,z+dz),24)
  const [quayX,quayZ]=world(0,340)
  mark(quayX,quayZ,quayX,quayZ,120)
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    const k=j*n+i
    let h=samples[k]/16-24
    if(!wet[(j>>4)*cols+(i>>4)]&&i*step>=80&&j*step>=80&&width-i*step>=80&&depth-j*step>=80){
      field[k]=h
      continue
    }
    const x=west+i*step,z=north+j*step
    // Preserve level water, the bridge decks and the plinths on the steep
    // approach from New Road. The intervening streets retain the measured fall.
    const [a,b]=grid(x,z)
    function platform(u,v,w,d,level,blend){
      const dist=Math.max(Math.abs(a-u)-w,Math.abs(b-v)-d)
      h=T.MathUtils.lerp(level,h,smooth(dist,0,blend))
    }
    if(a> -90&&a<90&&b>270&&b<415){
      platform(2,376,31,20,-4.3,18)
      platform(51,347,18,12,-3.5,14)
      platform(-44,361,26,9,-5.83,19)
      platform(-33,303,17,17,-5.35,14)
    }
    let floor=Infinity
    if(a<35&&a> -710&&b> -965&&b<520)for(const {x,z,dx,dz,width,height} of channels){
      if(Math.abs(a-x)>Math.abs(dx)+22||Math.abs(b-z)>Math.abs(dz)+22)continue
      const t=T.MathUtils.clamp(((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz),0,1)
      const dist=Math.hypot(a-x-t*dx,b-z-t*dz)
      if(dist<=width)floor=Math.min(floor,height)
      h=T.MathUtils.lerp(height,h,smooth(dist,width,width+12))
    }
    h=Math.min(floor,valleyBed(a,b,h))
    // Blend once at the sample points, before either CPU or GPU interpolation.
    const edge=Math.min(x-west,east-x,z-north,south-z)
    field[k]=edge<80?T.MathUtils.lerp(valleyHeight(x,z),h,smooth(edge,0,80)):h
  }
}
// The same preloaded stream contains the town grid in sixteenths of
// a metre and the surrounding valley in centimetres. Keep only the
// valley samples once the town grid has been graded.
async function readTerrain(){
  const response=await fetchRaster(document.getElementById('terrain').href)
  const stream=response.body.pipeThrough(new DecompressionStream('gzip'))
  const samples=new Uint16Array(await new Response(stream).arrayBuffer())
  valley=samples.slice(n*rows)
  buildField(samples)
}
await readTerrain()
export const terrain=new T.DataTexture(field,n,rows,T.RedFormat,T.FloatType)
terrain.needsUpdate=true

// Project the four survey corners before iterating the rotated height field.
export function gradeTerrain(a,b,A,B,adjust){
  const corners=[world(a,b),world(A,b),world(A,B),world(a,B)]
  const xs=corners.map(([x])=>(x-west)/step),zs=corners.map(([,z])=>(z-north)/step)
  const left=Math.max(0,Math.floor(Math.min(...xs))),right=Math.min(n-1,Math.ceil(Math.max(...xs)))
  const top=Math.max(0,Math.floor(Math.min(...zs))),bottom=Math.min(rows-1,Math.ceil(Math.max(...zs)))
  for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
    const k=j*n+i
    field[k]=adjust(west+i*step,north+j*step,field[k])
  }
  terrain.needsUpdate=true
}

// PlaneGeometry splits each cell along the NE–SW diagonal. Use those same
// two planes for the camera, sills, moving figures, paving and their shadows.
export function heightAt(x,z){
  if(x<west||x>east||z<north||z>south)return valleyHeight(x,z)
  const a=(x-west)/step,b=(z-north)/step
  const i=Math.min(n-2,Math.floor(a)),j=Math.min(rows-2,Math.floor(b))
  const k=i+n*j,u=a-i,v=b-j
  if(u+v<=1)return (1-u-v)*field[k]+u*field[k+1]+v*field[k+n]
  return (u+v-1)*field[k+n+1]+(1-v)*field[k+1]+(1-u)*field[k+n]
}
// Include every sample which could contribute to a terrain-following
// batch. The shader interpolates within the same triangles.
export function groundRange({center,radius}){
  const start=T.MathUtils.clamp(Math.floor((center.x-radius-west)/step),0,n-1)
  const end=T.MathUtils.clamp(Math.ceil((center.x+radius-west)/step),0,n-1)
  const top=T.MathUtils.clamp(Math.floor((center.z-radius-north)/step),0,rows-1)
  const bottom=T.MathUtils.clamp(Math.ceil((center.z+radius-north)/step),0,rows-1)
  let low=Infinity,high=-Infinity
  for(let j=top;j<=bottom;j++)for(let i=start;i<=end;i++){
    const h=field[j*n+i]
    low=Math.min(low,h)
    high=Math.max(high,h)
  }
  return [low,high]
}
export const terrainShader=`
  uniform highp sampler2D terrain;
  float heightAt(vec2 p){
    ivec2 last=textureSize(terrain,0)-1;
    vec2 q=clamp((p-vec2(${west}.,${north}.))/${step}.,vec2(0.),vec2(last));
    ivec2 cell=min(ivec2(q),last-1);
    vec2 f=q-vec2(cell);
    float ne=texelFetch(terrain,cell+ivec2(1,0),0).r;
    float sw=texelFetch(terrain,cell+ivec2(0,1),0).r;
    if(f.x+f.y<=1.)return (1.-f.x-f.y)*texelFetch(terrain,cell,0).r+f.x*ne+f.y*sw;
    return (f.x+f.y-1.)*texelFetch(terrain,cell+ivec2(1),0).r+(1.-f.y)*ne+(1.-f.x)*sw;
  }
`
export function surveyPoint(x,z){return [x,z,heightAt(x,z)]}

// Share a single set of triangle indices across equal-sized tiles. Keep
// every perimeter vertex at every scale to meet finer neighbours exactly.
function tileIndices(w,d){
  const all=[],levels=[]
  const at=(x,z)=>z*(w+1)+x
  for(const stride of [1,2,4,8]){
    const start=all.length
    const blocks=Array.from({length:16},()=>[])
    for(let z=0;z<d;z+=stride)for(let x=0;x<w;x+=stride){
      const indices=blocks[(z>>4)*4+(x>>4)]
      const u=Math.min(w,x+stride),v=Math.min(d,z+stride)
      const a=at(x,z),b=at(u,z),c=at(x,v),e=at(u,v)
      if(stride===1||x&&z&&u<w&&v<d){
        indices.push(a,c,b,c,e,b)
        continue
      }
      // A fan per boundary cell bridges the sparse interior to the full
      // edge. In the last partial row or column the centre can lie on it.
      const mid=at((x+u)>>1,(z+v)>>1)
      if(x===0)for(let j=z;j<v;j++)indices.push(mid,at(x,j),at(x,j+1))
      else indices.push(mid,a,c)
      if(u===w)for(let j=z;j<v;j++)indices.push(mid,at(u,j+1),at(u,j))
      else indices.push(mid,e,b)
      if(z===0)for(let i=x;i<u;i++)indices.push(mid,at(i+1,z),at(i,z))
      else indices.push(mid,b,a)
      if(v===d)for(let i=x;i<u;i++)indices.push(mid,at(i,v),at(i+1,v))
      else indices.push(mid,c,e)
    }
    // Both orders let a narrow street cut across a tile in either axis
    // using one contiguous draw range, with no per-frame index uploads.
    function order(columns){
      const offsets=[all.length]
      for(let i=0;i<16;i++){
        all.push(...blocks[columns?(i%4)*4+(i>>2):i])
        offsets.push(all.length)
      }
      return offsets
    }
    const rows=order(false),columns=mobile?order(true):rows
    levels.push({start,count:rows[16]-start,rows,columns})
  }
  return {index:new T.Uint16BufferAttribute(all,1),levels}
}

// Equal tile grids share their eastings and northings. Only heights vary
// per tile. Expose full XYZ to Three's bounds and triangle ray tests.
class GroundPosition extends T.BufferAttribute{
  constructor(plan){
    super(new Int16Array(plan.count),1)
    this.plan=plan
  }
  getX(i){return this.plan.getX(i)}
  getY(i){return this.array[i]}
  getZ(i){return this.plan.getY(i)}
}

function terrainBlocks(geo,w,d,x0,z0,horizontal,vertical){
  const blocks=[]
  const pos=geo.attributes.position,stride=w+1
  // The plan is a regular grid in increasing X and Z. Only the height
  // needs a scan. Keep the tile bounds too, in local (packed) units.
  const bounds=new T.Box3()
  for(let v=0;v<d;v+=16)for(let u=0;u<w;u+=16){
    const right=Math.min(u+16,w),bottom=Math.min(v+16,d)
    let low=Infinity,high=-Infinity
    for(let j=v;j<=bottom;j++)for(let k=j*stride+u,end=j*stride+right;k<=end;k++){
      const y=pos.array[k]
      if(y<low)low=y
      if(y>high)high=y
    }
    const a=v*stride+u,b=bottom*stride+right
    const box=new T.Box3(new T.Vector3(pos.getX(a),low,pos.getZ(a)),new T.Vector3(pos.getX(b),high,pos.getZ(b)))
    bounds.union(box)
    for(const p of [box.min,box.max])p.set(x0+p.x/horizontal,p.y/vertical,z0+p.z/horizontal)
    blocks.push({row:(v>>4)*4+(u>>4),column:(u>>4)*4+(v>>4),box,sphere:box.getBoundingSphere(new T.Sphere())})
  }
  geo.boundingBox=bounds
  geo.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
  return blocks
}

// Orbit's double-click ray can target ground behind a wall.
const pickBounds=new T.Box3()
function groundRaycast(ray,hits){
  if(this.userData.prepare){
    pickBounds.copy(this.geometry.boundingBox).applyMatrix4(this.matrixWorld)
    if(!ray.ray.intersectsBox(pickBounds))return
    this.userData.prepare()
  }
  const {start,count}=this.geometry.drawRange
  this.geometry.setDrawRange(0,this.userData.groundLevels[0].count)
  T.Mesh.prototype.raycast.call(this,ray,hits)
  this.geometry.setDrawRange(start,count)
}

export function groundDetail(mesh,levels,index,view,walls,eye){
  const {start,count,rows,columns}=levels[index]
  mesh.userData.prepare?.()
  const blocks=mesh.userData.terrain
  mesh.visible=true
  if(!blocks||!view){
    mesh.geometry.setDrawRange(start,count)
    return
  }
  let r0=16,r1=0,c0=16,c1=0
  for(const {box,sphere,row,column} of blocks){
    if(!view.intersectsBox(box)||walls&&walls.hidden(eye,sphere,box.min.y,box.max.y))continue
    r0=Math.min(r0,row)
    r1=Math.max(r1,row+1)
    c0=Math.min(c0,column)
    c1=Math.max(c1,column+1)
  }
  if(!r1){mesh.visible=false;return}
  const across=rows[r1]-rows[r0],along=columns[c1]-columns[c0]
  if(across<along)mesh.geometry.setDrawRange(rows[r0],across)
  else mesh.geometry.setDrawRange(columns[c0],along)
}

// Follow the same four-metre triangles as the land. Cull distant parts of
// large pitches independently and omit tiles outside the painted sheet.
export function playingSurface(s,canvas,[x,z,cols,rows],[a,b,width,depth],lift,alphaTest,repaint){
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  // One immutable turf sheet serves every tile. Once uploaded, only
  // context restoration needs the full-resolution canvas again.
  if(mobile)map.onUpdate=texture=>{texture.image.width=0}
  function restore(){
    map.image=repaint()
    map.needsUpdate=true
  }
  function bind(renderer){
    renderer.domElement.addEventListener('webglcontextrestored',restore)
    delete this.onBeforeRender
  }
  const material=new T.MeshLambertMaterial({map,alphaTest})
  const span=48
  for(let j=0;j<rows;j+=span)for(let i=0;i<cols;i+=span){
    const w=Math.min(span,cols-i),d=Math.min(span,rows-j)
    const geometry=new T.PlaneGeometry(1,1,w,d)
    const {position,uv}=geometry.attributes
    let inside=false
    for(let v=0;v<=d;v++)for(let u=0;u<=w;u++){
      const k=v*(w+1)+u,px=x+step*(i+u),pz=z+step*(j+v)
      const [east,south]=grid(px,pz)
      position.setXYZ(k,px,lift,pz)
      uv.setXY(k,(east-a)/width,1-(south-b)/depth)
      if(east>=a&&east<=a+width&&south>=b&&south<=b+depth)inside=true
    }
    if(!inside)continue
    geometry.computeVertexNormals()
    const tile=new T.Mesh(geometry,material)
    tile.receiveShadow=true
    if(mobile)tile.onBeforeRender=bind
    s.add(tile)
  }
}

export function ground(s){
  // Shared rows and columns at every resolution change keep tile edges closed.
  function axis(lo,hi,count,start,end){
    const points=Array.from({length:count},(_,i)=>lo+i*step)
    for(let q=10;lo-q>start||hi+q<end;q+=q<400?10:30){
      if(lo-q>start)points.unshift(lo-q)
      if(hi+q<end)points.push(hi+q)
    }
    points.unshift(start)
    points.push(end)
    return points
  }
  const xs=axis(west,east,n,-6200,5800),zs=axis(north,south,rows,-5600,6400)
  const mat=new T.MeshLambertMaterial()
  mat.name='Oxford ground'
  // A tile needs one neighbouring sample on each side for the normals.
  // Reuse the scratch space even when tiles are requested out of order.
  const cols=xs.length,pitch=67,heights=new Float32Array(pitch*pitch)
  const left=xs.indexOf(west),top=zs.indexOf(north)
  function sample(i,j,w,d){
    const first=Math.max(0,i-1),end=Math.min(cols,i+w+2)
    for(let row=Math.max(0,j-1);row<Math.min(zs.length,j+d+2);row++){
      const offset=(row-j+1)*pitch+1-i,z=row-top
      const start=Math.max(first,left),stop=Math.min(end,left+n)
      if(z>=0&&z<rows&&start<stop){
        heights.set(field.subarray(z*n+start-left,z*n+stop-left),offset+start)
        for(let a=first;a<start;a++)heights[offset+a]=valleyHeight(xs[a],zs[row])
        for(let a=stop;a<end;a++)heights[offset+a]=valleyHeight(xs[a],zs[row])
      }else for(let a=first;a<end;a++)heights[offset+a]=valleyHeight(xs[a],zs[row])
    }
  }
  const grids=new Map(),plans=new Map()
  // A tile spans at most 64 × 30 m. Signed shorts centred on the tile
  // leave room for the widest valley grid and preserve 1/128 m heights.
  const horizontal=mobile?32:1,vertical=mobile?128:1
  // Reuse the same differences across every row. The outermost vertices
  // use a one-sided difference because the strip ends at the valley edge.
  const span=xs.map((x,i)=>(xs[i+1]??x)-(xs[i-1]??x))
  const up=horizontal/vertical
  function plan(i,j,w,d,x0,z0){
    const x=xs.slice(i,i+w+1).map(a=>(a-x0)*horizontal)
    const z=zs.slice(j,j+d+1).map(b=>(b-z0)*horizontal)
    const key=x+'|'+z
    if(!plans.has(key)){
      const points=new T.BufferAttribute(new Int16Array((w+1)*(d+1)*2),2)
      let k=0
      for(const b of z)for(const a of x)points.setXY(k++,a,b)
      plans.set(key,points)
    }
    return plans.get(key)
  }
  function populate(tile,i,j,w,d){
    const {geometry:geo,position:{x:x0,z:z0}}=tile
    sample(i,j,w,d)
    const count=(w+1)*(d+1),norm=new Int8Array(count*3)
    const pos=mobile?new GroundPosition(plan(i,j,w,d,x0,z0)):new T.BufferAttribute(new Float32Array(count*3),3)
    let k=0
    for(let b=j;b<=j+d;b++){
      const row=(b-j+1)*pitch+1-i
      const u=Math.max(0,b-1),v=Math.min(zs.length-1,b+1)
      const prev=row+(u-b)*pitch,next=row+(v-b)*pitch,depth=zs[v]-zs[u]
      for(let a=i;a<=i+w;a++,k++){
        const p=row+a
        const dx=(heights[a?p-1:p]-heights[a<cols-1?p+1:p])/span[a]
        const dz=(heights[prev+a]-heights[next+a])/depth
        // Compensate for the normal matrix's inverse scale.
        const scale=127/Math.sqrt(dx*dx+up*up+dz*dz)
        if(mobile)pos.array[k]=Math.round(heights[p]*vertical)
        else pos.setXYZ(k,xs[a],heights[p],zs[b])
        norm[3*k]=Math.round(dx*scale)
        norm[3*k+1]=Math.round(up*scale)
        norm[3*k+2]=Math.round(dz*scale)
      }
    }
    geo.setAttribute('position',pos)
    if(mobile)geo.setAttribute('groundXZ',pos.plan)
    geo.setAttribute('normal',new T.BufferAttribute(norm,3,true))
    if(mobile){
      tile.userData.terrain=terrainBlocks(geo,w,d,x0,z0,horizontal,vertical)
      delete tile.userData.prepare
    }
  }
  for(let j=0;j<zs.length-1;j+=64)for(let i=0;i<cols-1;i+=64){
    const w=Math.min(64,cols-1-i),d=Math.min(64,zs.length-1-j)
    const key=w*100+d
    if(!grids.has(key))grids.set(key,tileIndices(w,d))
    const {index,levels}=grids.get(key)
    const geo=new T.BufferGeometry()
    const x0=mobile?(xs[i]+xs[i+w])*.5:0,z0=mobile?(zs[j]+zs[j+d])*.5:0
    geo.setIndex(index)
    geo.setDrawRange(0,levels[0].count)
    const tile=new T.Mesh(geo,mat)
    tile.position.set(x0,0,z0)
    tile.scale.set(1/horizontal,1/vertical,1/horizontal)
    tile.userData.level=true
    tile.userData.groundLevels=levels
    if(mobile){
      // Only meshes that enter the view need vertex buffers. Start
      // with a conservative box for the full relief of the valley.
      const x=(xs[i+w]-xs[i])*.5*horizontal,z=(zs[j+d]-zs[j])*.5*horizontal
      geo.boundingBox=new T.Box3(new T.Vector3(-x,-24*vertical,-z),new T.Vector3(x,160*vertical,z))
      geo.boundingSphere=geo.boundingBox.getBoundingSphere(new T.Sphere())
      tile.userData.prepare=()=>populate(tile,i,j,w,d)
      tile.raycast=groundRaycast
    }else populate(tile,i,j,w,d)
    tile.receiveShadow=true
    s.add(tile)
  }
}
