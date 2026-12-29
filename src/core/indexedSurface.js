import * as T from 'three'

// Match Three's indexed normals exactly. The cross product is double
// precision, but every addition rounds into the Float32 accumulator.
function accumulate(p,indices,n){
  for(let i=0;i<indices.length;i+=3){
    const a=3*indices[i],b=3*indices[i+1],c=3*indices[i+2]
    const ux=p[c]-p[b],uy=p[c+1]-p[b+1],uz=p[c+2]-p[b+2]
    const vx=p[a]-p[b],vy=p[a+1]-p[b+1],vz=p[a+2]-p[b+2]
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
    n[a]+=x;n[a+1]+=y;n[a+2]+=z
    n[b]+=x;n[b+1]+=y;n[b+2]+=z
    n[c]+=x;n[c+1]+=y;n[c+2]+=z
  }
}
function normalise(n,i){
  const x=n[i],y=n[i+1],z=n[i+2]
  const scale=1/(Math.sqrt(x*x+y*y+z*z)||1)
  n[i]=x*scale;n[i+1]=y*scale;n[i+2]=z*scale
}

// Animated skins keep their topology. Reuse their tightly packed xyz
// accumulator and leave culling to the existing bounds of the rig.
export function indexedNormals(g){
  const p=g.attributes.position.array
  let normal=g.attributes.normal
  if(normal)normal.array.fill(0)
  else{
    normal=new T.BufferAttribute(new Float32Array(p.length),3)
    g.setAttribute('normal',normal)
  }
  const n=normal.array
  accumulate(p,g.index.array,n)
  for(let i=0;i<n.length;i+=3)normalise(n,i)
  normal.needsUpdate=true
}

// Finish a new indexed triangle mesh with tightly packed xyz positions.
// The same pass supplies normals for shading and bounds for partitioning.
export function indexedSurface(g){
  const p=g.attributes.position.array,n=new Float32Array(p.length)
  accumulate(p,g.index.array,n)
  // The compiler needs the sphere for spatial partitioning. Find the
  // same box centre as computeBoundingSphere during the normal pass.
  let left=Infinity,low=Infinity,back=Infinity,right=-Infinity,high=-Infinity,front=-Infinity
  for(let i=0;i<n.length;i+=3){
    normalise(n,i)
    left=Math.min(left,p[i]);right=Math.max(right,p[i])
    low=Math.min(low,p[i+1]);high=Math.max(high,p[i+1])
    back=Math.min(back,p[i+2]);front=Math.max(front,p[i+2])
  }
  const normal=new T.BufferAttribute(n,3)
  normal.needsUpdate=true
  g.setAttribute('normal',normal)
  const sphere=g.boundingSphere=new T.Sphere()
  if(!p.length){sphere.radius=0;return}
  if(import.meta.worldCompiler){
    const box=g.boundingBox=new T.Box3()
    box.min.set(left,low,back)
    box.max.set(right,high,front)
  }
  sphere.center.set((left+right)*.5,(low+high)*.5,(back+front)*.5)
  const {x,y,z}=sphere.center
  let radius2=0
  for(let i=0;i<p.length;i+=3){
    const dx=x-p[i],dy=y-p[i+1],dz=z-p[i+2]
    radius2=Math.max(radius2,dx*dx+dy*dy+dz*dz)
  }
  sphere.radius=Math.sqrt(radius2)
}
